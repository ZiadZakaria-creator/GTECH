// ============ عدّاد الزوار ============
// كل زائر بيتعد مرة واحدة في اليوم (visits/{اليوم})، وكل منتج بيتعد مرة واحدة لكل زائر في اليوم
// (productViews/{اليوم_رقم المنتج}). من غير أي بيانات شخصية، ومن غير تحميل Firebase SDK.
// لوحة التحكم بتقرا الأرقام دي في تاب "الزوار" (admin-visits.js)

const VISIT_LOG = "gtech-visit-log";   // { day, seen: [أرقام المنتجات اللي اتعدّت النهارده] }
const FIRST_SEEN = "gtech-first-seen";  // أول مرة الزائر ده دخل
const IS_ADMIN_BROWSER = "gtech-admin-browser"; // متصفح صاحب المتجر مايتعدّش
const VISITS_LOCAL = "gtech-visits-local"; // الوضع التجريبي
const SOURCE_KEY = "gtech-source"; // آخر مصدر جه منه الزائر (فيسبوك، تيك توك…) — بيتربط بالطلب لو طلب خلال 30 يوم

// ============ لينك خاص لكل فيديو (?v=3t) ============
// 3 = رقم الفيديو في اللوحة (adminData/videos)، والحرف = المنصة. اللينكات بتتعمل من «لينكات الفيديوهات» (admin-videos.js).
// العدّاد متخزّن في productViews برقم محجوز (900000 + رقم الفيديو × 10 + المنصة) ومستند واحد في الشهر،
// فمش محتاج تعديل في قواعد الأمان، والقراءات قليلة. أرقام المنتجات الحقيقية أصغر من كده بكتير.
const VIDEO_KEY = "gtech-video"; // آخر فيديو جه منه الزائر، بيتربط بالطلب لو طلب خلال 30 يوم
const VIDEO_PLATS = { t: "tiktok", i: "instagram", f: "facebook", y: "youtube", w: "whatsapp" };
const videoDocId = (id, slot) => 900000 + id * 10 + slot; // slot: مكان المنصة في VIDEO_PLATS، و8 = من غير منصة، و9 = داس واتساب
function videoParam() {
  const m = /^(\d{1,4})([tifyw])?$/i.exec(new URLSearchParams(location.search).get("v") || "");
  return m && +m[1] > 0 ? { id: +m[1], plat: (m[2] || "").toLowerCase() } : null;
}
// الفيديو اللي بيتكتب في الطلب: "3t"
function orderVideo() {
  const v = store.get(VIDEO_KEY, null);
  return v && Date.now() - v.at < 30 * 86400000 ? String(v.v) : "";
}

// ============ الزائر جاي منين؟ ============
// من لينك فيه utm_source أو من علامات الإعلانات (fbclid / ttclid / gclid) أو من الصفحة اللي جه منها
const SOURCES = ["facebook", "instagram", "tiktok", "google", "whatsapp", "direct", "other"];
function detectSource() {
  const q = new URLSearchParams(location.search);
  const video = videoParam();
  if (video?.plat) return SOURCES.includes(VIDEO_PLATS[video.plat]) ? VIDEO_PLATS[video.plat] : "other";
  const utm = (q.get("utm_source") || "").toLowerCase();
  const pick = (s) => (/^(fb|facebook|meta)/.test(s) ? "facebook" : /^(ig|insta)/.test(s) ? "instagram" : /tiktok|^tt$/.test(s) ? "tiktok"
    : /google|^gg$/.test(s) ? "google" : /whats|^wa$/.test(s) ? "whatsapp" : s ? "other" : "");
  if (utm) return pick(utm);
  if (q.has("fbclid")) return /instagram/i.test(navigator.userAgent) ? "instagram" : "facebook";
  if (q.has("ttclid")) return "tiktok";
  if (q.has("gclid")) return "google";
  if (/Instagram/i.test(navigator.userAgent)) return "instagram";
  if (/FBAN|FBAV|FB_IAB/i.test(navigator.userAgent)) return "facebook";
  if (/musical_ly|BytedanceWebview|TikTok/i.test(navigator.userAgent)) return "tiktok";
  let host = "";
  try { host = document.referrer ? new URL(document.referrer).hostname : ""; } catch {}
  if (!host || host === location.hostname) return "direct";
  return /facebook|fb\.me|fb\.com/.test(host) ? "facebook" : /instagram/.test(host) ? "instagram" : /tiktok/.test(host) ? "tiktok"
    : /google\./.test(host) ? "google" : /whatsapp|wa\.me/.test(host) ? "whatsapp" : /tinyurl/.test(host) ? "direct" : "other";
}
// المصدر اللي بيتكتب في الطلب: آخر مصدر مش "مباشر" خلال 30 يوم
function orderSource() {
  const s = store.get(SOURCE_KEY, null);
  return s && Date.now() - s.at < 30 * 86400000 ? s.src : "direct";
}

const NEW_FIELDS = new Set(["viewers", "carts", "checkouts", ...SOURCES.map((s) => "src_" + s)]);
function countVisit(allFields, productId, videoSlot) {
  const fields = allFields.filter((f) => !NEW_FIELDS.has(f));
  const extra = allFields.filter((f) => NEW_FIELDS.has(f));
  const day = cairoDay();
  if (!FIREBASE_CONFIG) {
    const all = store.get(VISITS_LOCAL, { days: {}, products: {} });
    const d = (all.days[day] ||= {});
    allFields.forEach((f) => { d[f] = (d[f] || 0) + 1; });
    if (productId) {
      const key = `${day}_${productId}`;
      all.products[key] = { day, productId, count: (all.products[key]?.count || 0) + 1 };
    }
    if (videoSlot) {
      const m = day.slice(0, 8) + "01", key = `${m}_${videoSlot}`;
      all.products[key] = { day: m, productId: videoSlot, count: (all.products[key]?.count || 0) + 1 };
    }
    store.set(VISITS_LOCAL, all);
    return Promise.resolve();
  }
  const root = `projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents`;
  const inc = (fieldPath) => ({ fieldPath, increment: { integerValue: "1" } });
  const writes = [];
  if (fields.length) writes.push({ transform: { document: `${root}/visits/${day}`, fieldTransforms: fields.map(inc) } });
  if (productId) {
    writes.push({
      update: { name: `${root}/productViews/${day}_${productId}`, fields: { day: { stringValue: day }, productId: { integerValue: String(productId) } } },
      updateMask: { fieldPaths: ["day", "productId"] },
      updateTransforms: [inc("count")],
    });
  }
  const videoWrite = (id) => {
    const month = day.slice(0, 8) + "01";
    return {
      update: { name: `${root}/productViews/${month}_${id}`, fields: { day: { stringValue: month }, productId: { integerValue: String(id) } } },
      updateMask: { fieldPaths: ["day", "productId"] },
      updateTransforms: [inc("count")],
    };
  };
  const commit = (w) => fetch(`https://firestore.googleapis.com/v1/${root}:commit?key=${FIREBASE_CONFIG.apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ writes: w }),
    keepalive: true,
  });
  const jobs = [];
  if (videoSlot) jobs.push(commit([videoWrite(videoSlot)]));
  if (writes.length) jobs.push(commit(writes));
  if (extra.length) jobs.push(commit([{ transform: { document: `${root}/visits/${day}`, fieldTransforms: extra.map(inc) } }]));
  return Promise.all(jobs);
}

// مسار الشراء: كل زائر بيتعد مرة واحدة في اليوم لكل خطوة (ضاف للسلة، دخل صفحة الدفع)
function countFunnel(event) {
  try {
    const step = { add_to_cart: "carts", begin_checkout: "checkouts" }[event];
    if (!step || navigator.webdriver || store.get(IS_ADMIN_BROWSER, false)) return;
    const log = store.get(VISIT_LOG, null);
    if (!log || log.day !== cairoDay()) return; // trackVisit بيسجّل اليوم الأول
    log.steps = log.steps || [];
    if (log.steps.includes(step)) return;
    log.steps.push(step);
    store.set(VISIT_LOG, log);
    countVisit([step], null).catch((err) => console.warn("funnel", err));
  } catch (err) {
    console.warn("funnel", err);
  }
}

(function trackVisit() {
  try {
    if (navigator.webdriver || store.get(IS_ADMIN_BROWSER, false)) return;
    const day = cairoDay();
    let log = store.get(VISIT_LOG, null);
    const fields = [];
    const src = detectSource();
    if (src !== "direct") store.set(SOURCE_KEY, { src, at: Date.now() });
    if (log?.day !== day) {
      log = { day, seen: [] };
      fields.push("visitors", "src_" + src);
      if (!store.get(FIRST_SEEN, null)) {
        store.set(FIRST_SEEN, day);
        fields.push("newVisitors");
      }
      fields.push(matchMedia("(max-width: 900px)").matches ? "mobile" : "desktop");
    }
    const pid = document.documentElement.dataset.product ? Number(document.documentElement.dataset.product)
      : /product\.html$/.test(location.pathname) ? Number(new URLSearchParams(location.search).get("id")) : null;
    const productId = pid > 0 && !log.seen.includes(pid) ? pid : null;
    if (productId) {
      if (!log.seen.length) fields.push("viewers"); // أول منتج يشوفه النهارده
      log.seen.push(productId);
    }
    // جاي من لينك فيديو: بيتعد مرة في اليوم لكل فيديو من كل منصة
    let videoSlot = null;
    const video = videoParam();
    if (video) {
      store.set(VIDEO_KEY, { v: video.id + video.plat, at: Date.now() });
      const slot = videoDocId(video.id, video.plat ? Object.keys(VIDEO_PLATS).indexOf(video.plat) : 8);
      log.vids = log.vids || [];
      if (!log.vids.includes(slot)) { log.vids.push(slot); videoSlot = slot; }
    }
    if (!fields.length && !productId && !videoSlot) return;
    // بنسجّل إنه اتعد الأول، عشان لو الطلب فشل مانعدّش مرتين
    store.set(VISIT_LOG, log);
    countVisit(fields, productId, videoSlot).catch((err) => console.warn("visit", err));
  } catch (err) {
    console.warn("visit", err);
  }
})();

// اللي جاي من فيديو وداس واتساب: بنعدّه، وبنزوّد كود الفيديو في آخر الرسالة عشان الطلب يتحسب للفيديو الصح
addEventListener("click", (e) => {
  try {
    const a = e.target.closest?.(`a[href*="wa.me/${WHATSAPP}"]`);
    const v = a && parseInt(orderVideo(), 10);
    if (!v) return;
    const text = new URL(a.href).searchParams.get("text") || "أهلاً، عايز أسأل عن منتج";
    if (!/\(V\d+\)$/.test(text)) a.href = waLink(`${text}\n(V${v})`);
    if (navigator.webdriver || store.get(IS_ADMIN_BROWSER, false)) return;
    const log = store.get(VISIT_LOG, null), slot = videoDocId(v, 9);
    if (!log || log.day !== cairoDay() || log.vids?.includes(slot)) return;
    log.vids = [...(log.vids || []), slot];
    store.set(VISIT_LOG, log);
    countVisit([], null, slot).catch((err) => console.warn("video wa", err));
  } catch (err) {
    console.warn("video wa", err);
  }
}, true);
