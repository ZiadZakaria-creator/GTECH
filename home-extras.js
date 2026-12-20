// ============ الرئيسية: أقسام بتشد العين (ديسمبر 2026) ============
// 1) عرض الأسبوع  2) الأكتر مشاهدة  3) اختار على حسب لعبتك  4) تحدي الكليك (من GTECH Arena)  5) امسكني لو تقدر
// مفيش قراءة إضافية من Firestore: المشاهدات من p/views.json (ملف ثابت بيتبني مع كل نشر).

// ---------- 1) عرض الأسبوع: أول منتج عليه عرض بعداد حقيقي (PRODUCT_DEALS في data.js) ----------
function renderDealWeek() {
  const box = $("#dealWeek");
  if (!box) return;
  const p = shopProducts().find((x) => x.dealUntil && inStock(x));
  box.hidden = !p;
  if (!p) { box.innerHTML = ""; return; }
  const url = productUrl(p.id);
  box.innerHTML = `
    <div class="container">
      <div class="dw" style="--cc:${CATEGORY_COLORS[p.cat] || "#f59e0b"}">
        <a class="dw__img" href="${url}" aria-label="${escapeHtml(p.name)}">${productVisual(p)}</a>
        <div class="dw__txt">
          <span class="dw__kick">⏳ عرض الأسبوع</span>
          <h2 id="dealWeekTitle"><a href="${url}">${escapeHtml(p.name)}</a></h2>
          <div class="dw__price"><b>${fmt(p.price)}</b>${p.old ? `<del>${fmt(p.old)}</del>` : ""}</div>
          ${dealTimer(p, true)}
          <div class="dw__cta">
            <button class="btn btn--primary" data-add="${p.id}">🛒 أضف للسلة</button>
            <a class="btn btn--ghost" href="${url}">التفاصيل</a>
          </div>
        </div>
      </div>
    </div>`;
}

// ---------- 2) الأكتر مشاهدة: بعدد المشاهدات الحقيقي ----------
const VIEWS_SHOW_MIN = 20;   // نفس حد عداد صفحة المنتج
let viewsMap = null;
const viewsReady = fetch("p/views.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}))
  .then((v) => { viewsMap = v || {}; return viewsMap; });
const viewsOf = (p) => Number(viewsMap?.[p.id]) || 0;
const eyeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
const withViews = (p) => {
  const v = viewsOf(p);
  const html = productCard(p);
  return v >= VIEWS_SHOW_MIN ? html.replace('<div class="product__body">', `<div class="product__body"><span class="views-pill">${eyeIcon}${num(v)} مشاهدة</span>`) : html;
};

function renderMostViewed() {
  const box = $("#mostViewed");
  if (!box || !viewsMap) return;
  const list = shopProducts().filter((p) => inStock(p) && viewsOf(p) >= VIEWS_SHOW_MIN).sort((a, b) => viewsOf(b) - viewsOf(a)).slice(0, 10);
  box.hidden = list.length < 4;
  $("#mostViewedRow").innerHTML = list.map(withViews).join("");
}

// ---------- 3) اختار على حسب لعبتك (GAME_PICKS في data.js) ----------
let gameKey = null;
function renderGamePicks() {
  const box = $("#gamePicks");
  if (!box || typeof GAME_PICKS === "undefined") return;
  const games = GAME_PICKS.map((g) => ({ ...g, list: g.items.map(findProduct).filter((p) => p && isForSale(p) && inStock(p)) }))
    .filter((g) => g.list.length >= 2);
  box.hidden = !games.length;
  if (!games.length) return;
  if (!games.some((g) => g.key === gameKey)) gameKey = games[0].key;
  const cur = games.find((g) => g.key === gameKey);
  $("#gamePicksChips").innerHTML = games.map((g) =>
    `<button type="button" class="chip ${g.key === gameKey ? "active" : ""}" data-game="${g.key}" aria-pressed="${g.key === gameKey}">${g.icon} ${escapeHtml(g.name)}</button>`).join("");
  $("#gamePicksSub").textContent = cur.sub;
  $("#gamePicksRow").innerHTML = cur.list.map(productCard).join("");
  $("#gamePicksRow").scrollLeft = 0;
}
$("#gamePicksChips")?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-game]");
  if (!b || b.dataset.game === gameKey) return;
  gameKey = b.dataset.game;
  renderGamePicks();
});

// ---------- 4) تحدي الكليك: 5 ثواني (نفس مستويات وأرقام GTECH Arena) ----------
const MA_KEY = "gtech-arena-best";
const MA_TIERS = [[11, "👑 أسطورة الكليك"], [9, "⚡ ماكينة كليك"], [7, "🔥 إيد سريعة"], [5, "🙂 إيد كويسة"], [0, "🐢 لسه بتسخّن"]];
const MA_MS = 5000;
let maState = "idle", maClicks = 0, maStart = 0, maTimer = null;
const oneDec = (v) => Number(v).toLocaleString(LOCALE === "ar-EG" ? "ar-EG" : "en-US", { maximumFractionDigits: 1, minimumFractionDigits: 1 });

function maSet(big, small) { $("#maBig").textContent = big; $("#maSmall").textContent = small; }
function maTick() {
  const left = Math.max(0, MA_MS - (performance.now() - maStart));
  maSet(num(maClicks), `كليك · فاضل ${oneDec(left / 1000)} ثانية`);
  if (left <= 0) return maEnd();
  maTimer = requestAnimationFrame(maTick);
}
function maEnd() {
  cancelAnimationFrame(maTimer);
  maState = "done";
  const cps = maClicks / (MA_MS / 1000);
  const best = store.get(MA_KEY, {});
  const record = best.cps == null || cps > best.cps;
  if (record) { best.cps = Number(cps.toFixed(1)); store.set(MA_KEY, best); }
  const tier = MA_TIERS.find(([t]) => cps >= t)[1];
  const pad = $("#maPad");
  pad.classList.remove("is-on");
  pad.disabled = true;
  setTimeout(() => { pad.disabled = false; }, 900); // عشان آخر ضغطة ماتبدأش جولة جديدة بالغلط
  maSet(`${oneDec(cps)} كليك/ثانية`, "دوس تاني عشان تعيد");
  const mice = shopProducts().filter((p) => p.cat === "mice" && inStock(p)).sort((a, b) => viewsOf(b) - viewsOf(a) || b.price - a.price).slice(0, 3);
  const res = $("#maRes");
  res.hidden = false;
  res.innerHTML = `
    <div class="marena__score"><b>${tier}</b><span>${num(maClicks)} كليك في 5 ثواني${record ? " · 🏆 أحسن رقم ليك" : ` · أحسن رقم ليك ${oneDec(best.cps)}`}</span></div>
    <div class="marena__links"><a class="btn btn--primary btn--sm" href="arena.html">🎯 جرّب رد الفعل والتصويب في الـ Arena</a></div>
    ${mice.length ? `<h3 class="marena__reco">🖱️ ماوسات تكسر بيها رقمك</h3><div class="quick__row">${mice.map(productCard).join("")}</div>` : ""}`;
  try { if (typeof gtag === "function") gtag("event", "arena_result", { game: "cps_home", score: Math.round(cps * 10) / 10 }); } catch {}
}
$("#maPad")?.addEventListener("pointerdown", (e) => {
  if (e.button > 0) return;
  e.preventDefault();
  const pad = e.currentTarget;
  if (maState !== "run") {
    maState = "run"; maClicks = 0; maStart = performance.now();
    $("#maRes").hidden = true;
    pad.classList.add("is-on");
  }
  maClicks++;
  pad.classList.remove("hit"); void pad.offsetWidth; pad.classList.add("hit");
  if (maClicks === 1) maTimer = requestAnimationFrame(maTick);
});
// الكيبورد (Enter / Space) بيتحسب كليك برضه — للوصول من غير ماوس
$("#maPad")?.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  e.currentTarget.dispatchEvent(new PointerEvent("pointerdown", { button: 0, bubbles: true }));
});

// ---------- 5) امسكني لو تقدر: الزرار بيهرب من الماوس كام مرة وبعدين بيتعب ----------
// على الكمبيوتر بيهرب 12 مرة (كل 4 مرات بيعمل نطة تمويه)، وعلى الموبايل 5 لمسات. بالكيبورد (Enter) أو مع «تقليل الحركة» بيتمسك على طول.
// أسرع وقت مسكته فيه بيتحفظ على الجهاز، عشان يبقى فيه رقم تكسره.
// المفاجأة هزار صريح: مفيش حاجة ببلاش، بس فيه الدفع عند الاستلام + أرخص منتجات متوفرة.
const CM_MOUSE_ESC = 12, CM_TOUCH_ESC = 5, CM_KEY = "gtech-catchme-best";
const CM_TEASE = ["قرّبت 😏", "تؤ تؤ 😜", "إيدك تقيلة النهارده؟", "ماوسك محتاج ترقية 🖱️😂", "كنت فاكر إنها سهلة؟ 😎", "يا عم ركّز شوية", "شمال… لا يمين 🤸",
  "هو انت بتلعب بالكيبورد؟ 😂", "شوية كمان…", "قرّبت تزهق؟ أنا لأ 😏", "هانت… يمكن 😅", "خلاص خلاص تعبت 😮‍💨"];
const cmBest = () => Number(store.get(CM_KEY, 0)) || 0;
const cmIdleHint = () => (cmBest() ? `أسرع مرة مسكته فيها: ${oneDec(cmBest())} ثانية… تقدر تكسرها؟ 🏆` : "الزرار ده بيهرب… حاول تدوس عليه");
if ($("#cmHint")) $("#cmHint").textContent = cmIdleHint();
let cmEsc = 0, cmStart = 0, cmLastJump = 0, cmDone = false;
const cmReduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function cmLimit(type) { return type === "mouse" ? CM_MOUSE_ESC : CM_TOUCH_ESC; }
function cmMove(x, y) {
  const btn = $("#cmBtn");
  btn.style.setProperty("--x", `${Math.round(x)}px`);
  btn.style.setProperty("--y", `${Math.round(y)}px`);
}
function cmJump(px, py) {
  const field = $("#cmField"), btn = $("#cmBtn");
  const fw = field.clientWidth, fh = field.clientHeight, bw = btn.offsetWidth, bh = btn.offsetHeight;
  // مكان عشوائي جوه المساحة، بعيد عن الماوس/الصباع
  let x = 0, y = 0;
  for (let i = 0; i < 12; i++) {
    x = Math.random() * (fw - bw); y = Math.random() * (fh - bh);
    if (Math.hypot(x + bw / 2 - px, y + bh / 2 - py) > Math.min(fw, 260) * 0.55) break;
  }
  // نطة تمويه كل 4 مرات: يتحرك حتة صغيرة كأنه وقف… وبعدين يطير بعيد
  if (cmEsc % 4 === 3 && btn.classList.contains("is-free")) {
    const cx = parseFloat(btn.style.getPropertyValue("--x")) || 0, cy = parseFloat(btn.style.getPropertyValue("--y")) || 0;
    cmMove(Math.min(Math.max(0, cx + (cx > fw / 2 ? -50 : 50)), fw - bw), Math.min(Math.max(0, cy + (cy > fh / 2 ? -30 : 30)), fh - bh));
    setTimeout(() => { if (!cmDone) cmMove(x, y); }, 230);
  } else cmMove(x, y);
  btn.classList.add("is-free");
  if (!cmStart) cmStart = performance.now();
  cmLastJump = Date.now();
  $("#cmHint").textContent = CM_TEASE[Math.min(cmEsc, CM_TEASE.length - 1)];
  cmEsc++;
}
function cmTired(type) {
  if (cmEsc < cmLimit(type)) return false;
  const btn = $("#cmBtn");
  if (!btn.classList.contains("is-tired")) { btn.classList.add("is-tired"); btn.textContent = "طيب طيب… مسكتني 😮‍💨"; cmClamp(); }
  return true;
}
// النص بيطول لما الزرار يتعب أو يتمسك، فنرجّعه جوه المساحة
function cmClamp() {
  const field = $("#cmField"), btn = $("#cmBtn");
  if (!btn.classList.contains("is-free")) return;
  const x = Math.min(parseFloat(btn.style.getPropertyValue("--x")) || 0, field.clientWidth - btn.offsetWidth - 8);
  const y = Math.min(parseFloat(btn.style.getPropertyValue("--y")) || 0, field.clientHeight - btn.offsetHeight - 8);
  btn.style.setProperty("--x", `${Math.max(8, Math.round(x))}px`);
  btn.style.setProperty("--y", `${Math.max(8, Math.round(y))}px`);
}
const cmTimes = (n) => (n === 1 ? "مرة" : n === 2 ? "مرتين" : `${num(n)} ${n <= 10 ? "مرات" : "مرة"}`);
$("#cmField")?.addEventListener("pointermove", (e) => {
  if (cmDone || e.pointerType !== "mouse" || cmReduced() || cmTired("mouse")) return;
  const btn = $("#cmBtn"), f = e.currentTarget.getBoundingClientRect(), b = btn.getBoundingClientRect();
  const d = Math.hypot(e.clientX - (b.left + b.width / 2), e.clientY - (b.top + b.height / 2));
  if (d < Math.max(b.width, b.height) / 2 + 64) cmJump(e.clientX - f.left, e.clientY - f.top);
});
$("#cmBtn")?.addEventListener("pointerdown", (e) => {
  if (cmDone || e.pointerType === "mouse" || cmReduced() || cmTired(e.pointerType)) return;
  const f = $("#cmField").getBoundingClientRect();
  cmJump(e.clientX - f.left, e.clientY - f.top);
});
$("#cmBtn")?.addEventListener("click", () => {
  if (cmDone || Date.now() - cmLastJump < 450) return; // اللمسة اللي خلّته يهرب ماتتحسبش
  cmDone = true;
  const secs = cmStart ? (performance.now() - cmStart) / 1000 : 0;
  const cheap = shopProducts().filter(inStock).sort((a, b) => a.price - b.price).slice(0, 6);
  const btn = $("#cmBtn");
  btn.classList.add("is-caught");
  btn.textContent = "🎉 مسكتني!";
  cmClamp();
  // الرقم القياسي: أقل وقت (بس لو الزرار لحق يهرب مرة على الأقل)
  const prev = cmBest(), record = secs > 0 && (!prev || secs < prev);
  if (record) store.set(CM_KEY, Number(secs.toFixed(1)));
  const tail = record ? (prev ? ` · 🏆 كسرت رقمك (${oneDec(prev)} ث)!` : " · 🏆 ده رقمك القياسي… اكسره") : prev && secs ? ` · رقمك القياسي ${oneDec(prev)} ثانية` : "";
  $("#cmHint").textContent = (cmEsc ? `هرب منك ${cmTimes(cmEsc)}${secs ? ` في ${oneDec(secs)} ثانية` : ""}… بس مسكته 💪` : "إيدك سريعة… مسكته من أول مرة ⚡") + tail;
  const res = $("#cmRes");
  res.hidden = false;
  res.innerHTML = `
    <div class="cm__joke"><b>مفيش حاجة ببلاش يا صاحبي 😂</b><span>بس عندنا الدفع عند الاستلام، وده أرخص ${num(cheap.length)} حاجات متوفرة دلوقتي 👇</span></div>
    ${cheap.length ? `<div class="quick__row">${cheap.map(productCard).join("")}</div>` : ""}
    <div><button type="button" class="btn btn--ghost btn--sm" id="cmAgain">🔁 العب تاني</button></div>`;
  try { if (typeof gtag === "function") gtag("event", "catch_me", { escapes: cmEsc, seconds: Math.round(secs * 10) / 10 }); } catch {}
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("#cmAgain")) return;
  cmEsc = 0; cmStart = 0; cmDone = false;
  const btn = $("#cmBtn");
  btn.className = "cm__btn"; btn.style.removeProperty("--x"); btn.style.removeProperty("--y");
  btn.textContent = "🎁 جوايا مفاجأة";
  $("#cmHint").textContent = cmIdleHint();
  $("#cmRes").hidden = true;
});

// ---------- تشغيل ----------
// ---------- 6) نزل سعره: من سجل الأسعار الحقيقي (p/prices.json — tools/build-seo.mjs) ----------
// بيظهر المنتج بس لو سعره الحالي هو آخر سعر متسجّل، وأقل سعر في الـ 30 يوم اللي قبل النزول كان أعلى بـ 2% على الأقل، والنزول حصل في آخر 30 يوم.
const DROP_DAYS = 30;
let priceHist = null;
fetch("p/prices.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
  .then((h) => { priceHist = h?.items || {}; renderPriceDrops(); });
const daysAgo = (d) => Math.max(0, Math.round((Date.now() - Date.parse(d + "T12:00:00Z")) / 864e5));
function priceDrop(p) {
  const h = priceHist?.[p.id];
  if (!h || h.length < 2 || p.brand === "GTECH") return null;
  const [date, now] = h[h.length - 1];
  // «كان» = أقل سعر اتباع بيه في الـ 30 يوم اللي قبل النزول (مش آخر سعر بس)، عشان لو السعر طلع ونزل
  // مايبانش تخفيض مش حقيقي. السعر اللي كان شغال أول الفترة بيتحسب هو كمان.
  const start = Date.parse(date + "T12:00:00Z") - DROP_DAYS * 864e5;
  const before = h.slice(0, -1);
  const inWin = before.filter(([d]) => Date.parse(d + "T12:00:00Z") > start).map(([, v]) => v);
  const atStart = before.filter(([d]) => Date.parse(d + "T12:00:00Z") <= start).pop();
  const prices = atStart ? [atStart[1], ...inWin] : inWin;
  if (!prices.length) return null;
  const was = Math.min(...prices);
  if (now !== p.price || was < now * 1.02 || daysAgo(date) > DROP_DAYS) return null;
  return { was, now, days: daysAgo(date) };
}
const dropWhen = (n) => (n === 0 ? "النهارده" : n === 1 ? "من امبارح" : `من ${num(n)} ${n <= 10 ? "أيام" : "يوم"}`);
function renderPriceDrops() {
  const box = $("#priceDrops");
  if (!box || !priceHist || !products.length) return;
  const list = shopProducts().filter(inStock).map((p) => ({ p, d: priceDrop(p) })).filter((x) => x.d)
    .sort((a, b) => (b.d.was - b.d.now) / b.d.was - (a.d.was - a.d.now) / a.d.was).slice(0, 10);
  box.hidden = !list.length; // بيظهر حتى بمنتج واحد (طلب زياد)
  $("#priceDropsRow").innerHTML = list.map(({ p, d }) => productCard(p).replace('<div class="product__body">',
    `<div class="product__body"><span class="drop-pill">⬇ كان ${fmt(d.was)} · ${dropWhen(d.days)}</span>`)).join("");
}

// ---------- 7) تسوّق بالبراند: الأرقام من الكتالوج نفسه (عدد المنتجات والمتوفر) ----------
// براندات الجيمنج الأول، وبعدها الباقي بعدد المتوفر
const BRAND_ORDER = ["LOGITECH", "ATTACK SHARK", "REDRAGON", "HYPERX", "AULA", "GAMESIR", "RAZER", "ONIKUMA", "SONY", "ANKER"];
const BRAND_ALIAS = { "WESTERN DIGITAL": "WD", "COUGAR-EGY": "COUGAR" };
const brandKey = (p) => { const b = String(p.brand || "").trim().toUpperCase(); return BRAND_ALIAS[b] || b; };
const brandLabel = (k) => (typeof brandName === "function" ? brandName(k) : k);
let brandSel = null;
function renderBrands() {
  const box = $("#shopBrands");
  if (!box || !products.length) return;
  const groups = {};
  for (const p of shopProducts()) {
    const k = brandKey(p);
    if (!k || k === "GTECH") continue;
    (groups[k] ||= { all: 0, live: [] }).all++;
    if (inStock(p)) groups[k].live.push(p);
  }
  const rank = (k) => { const i = BRAND_ORDER.indexOf(k); return i < 0 ? 99 : i; };
  const brands = Object.entries(groups).filter(([, g]) => g.live.length >= 2)
    .sort((a, b) => rank(a[0]) - rank(b[0]) || b[1].live.length - a[1].live.length).slice(0, 8);
  box.hidden = brands.length < 2;
  if (box.hidden) return;
  if (!brands.some(([k]) => k === brandSel)) brandSel = brands[0][0];
  $("#shopBrandsTabs").innerHTML = brands.map(([k, g]) =>
    `<button type="button" class="sb__tab" data-brand="${escapeHtml(k)}" aria-pressed="${k === brandSel}"><b dir="ltr">${escapeHtml(brandLabel(k))}</b><small>${num(g.live.length)} متوفر · ${num(g.all)} منتج</small></button>`).join("");
  const live = groups[brandSel].live.sort((a, b) => viewsOf(b) - viewsOf(a) || b.price - a.price).slice(0, 10);
  $("#shopBrandsRow").innerHTML = live.map(productCard).join("");
  $("#shopBrandsRow").scrollLeft = 0;
  const all = $("#shopBrandsAll");
  all.href = `./?q=${encodeURIComponent(brandSel.toLowerCase())}#products`;
  all.textContent = `كل منتجات ${brandLabel(brandSel)} ←`;
}
$("#shopBrandsTabs")?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-brand]");
  if (!b || b.dataset.brand === brandSel) return;
  brandSel = b.dataset.brand;
  renderBrands();
});

// ---------- 8) اقرا قبل ما تشتري: المقارنات والأدلة (p/reads.json — tools/build-seo.mjs) ----------
let reads = null;
fetch("p/reads.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
  .then((d) => { reads = Array.isArray(d) ? d : []; renderReads(); });
function renderReads() {
  const box = $("#reads");
  if (!box || !reads || !products.length) return;
  // المقارنات اللي منتجاتها متوفرة الأول، وبعدها الأدلة — 6 بس
  const ok = (r) => r.type !== "cmp" || r.ids.every((id) => { const p = findProduct(id); return p && isForSale(p) && inStock(p); });
  const list = [...reads.filter((r) => r.type === "cmp" && ok(r)).slice(0, 3), ...reads.filter((r) => r.type === "guide").slice(0, 3)];
  box.hidden = list.length < 2;
  $("#readsGrid").innerHTML = list.map((r) => {
    const pics = r.type === "cmp"
      ? `<span class="rd__pics">${r.ids.map((id) => `<span class="rd__pic">${productVisual(findProduct(id))}</span>`).join('<i>VS</i>')}</span>`
      : `<span class="rd__pics rd__pics--icon">${CATEGORY_ICONS[r.cat] || "📘"}</span>`;
    return `<a class="rd__card card-box" href="${escapeHtml(r.href)}">${pics}
      <span class="rd__tag">${r.type === "cmp" ? "⚖️ مقارنة" : "📘 دليل شراء"}</span>
      <b>${escapeHtml(r.title)}</b><small>${escapeHtml(r.desc)}</small><span class="rd__go">اقرا ←</span></a>`;
  }).join("");
}

function renderExtras() { renderDealWeek(); renderMostViewed(); renderGamePicks(); renderPriceDrops(); renderBrands(); renderReads(); }
renderExtras();
viewsReady.then(() => { renderMostViewed(); renderBrands(); });
document.addEventListener("productschange", renderExtras);
document.addEventListener("catalogloaded", renderExtras);
