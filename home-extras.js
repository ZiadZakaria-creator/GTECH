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
function renderMostViewed() {
  const box = $("#mostViewed");
  if (!box || !viewsMap) return;
  const list = shopProducts().filter((p) => inStock(p) && viewsOf(p) >= VIEWS_SHOW_MIN).sort((a, b) => viewsOf(b) - viewsOf(a)).slice(0, 6);
  box.hidden = list.length < 4;
  $("#mostViewedRow").innerHTML = list.map((p, i) => `
    <a class="mvc" href="${productUrl(p.id)}"><i>${num(i + 1)}</i>
      <span class="mvc__img">${cutout(p) ? `<img src="${cutout(p)}" alt="" loading="lazy">` : productVisual(p)}</span>
      <b dir="rtl">${escapeHtml(p.name)}</b><span class="mvc__price">${fmt(p.price)}</span>
    </a>`).join("");
}

// ---------- 3) عوالم الألعاب (GAME_PICKS في data.js): اللعبة المختارة بتتفرد وتعرض عدّتها ----------
// الرسومات من عندنا (من غير لوجوهات أو صور ألعاب)
const GAME_SCENES = {
  fps: `<g fill="none" stroke="#fff" stroke-width="3"><circle cx="200" cy="130" r="58" opacity=".3"/><circle cx="200" cy="130" r="104" opacity=".16"/><path d="M200 0v96M200 164v136M0 130h166M234 130h166" opacity=".28"/></g><circle cx="200" cy="130" r="5" fill="#fff"/>`,
  fc: `<path d="M0 0h50v300H0zM100 0h50v300h-50zM200 0h50v300h-50zM300 0h50v300h-50z" fill="#fff" opacity=".06"/><g fill="none" stroke="#fff" stroke-width="3" opacity=".38"><path d="M0 150h400M130 300v-62h140v62"/><circle cx="200" cy="150" r="56"/></g>`,
  fortnite: `<g fill="#fff">${[[20, 210, 1], [92, 170, .8], [300, 150, 1.1], [340, 220, .8], [60, 250, .9], [250, 238, .8]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" opacity=".2"><path d="M0 14l30-14 30 14-30 14z"/><path d="M0 14v34l30 14V28z" opacity=".7"/><path d="M60 14v34L30 62V28z" opacity=".45"/></g>`).join("")}<ellipse cx="90" cy="70" rx="60" ry="16" opacity=".16"/><ellipse cx="318" cy="94" rx="72" ry="18" opacity=".12"/></g>`,
  gta: `<circle cx="200" cy="165" r="70" fill="#ffd98a" opacity=".8"/><g fill="#3f0c4a" opacity=".6"><path d="M0 215h30v-60h34v40h26v-76h36v90h30v-40h30v50h28v-70h40v70h30v-44h36v56h30v-80h30v60h50v110H0z"/></g><g fill="#2a0733"><path d="M52 300c4-60 2-110-4-150l8-1c8 44 10 96 6 151z"/><path d="M52 150c-20-18-40-14-52 2 18-6 34-6 48 2-20 2-30 14-32 32 8-16 20-24 36-26 0 14 6 24 20 32-6-14-8-22-6-32 14 4 24 14 28 30 4-22-6-36-26-40 14-8 28-6 40 4-8-20-32-24-56-4z"/></g>`,
};
let gameKey = null;
const gamePic = (p) => (cutout(p) ? `<img src="${cutout(p)}" alt="" loading="lazy">` : `<span class="gw__photo">${productVisual(p)}</span>`);
function renderGamePicks() {
  const box = $("#gamePicks");
  if (!box || typeof GAME_PICKS === "undefined") return;
  const live = (ids) => ids.map(findProduct).filter((p) => p && isForSale(p) && inStock(p));
  const games = GAME_PICKS.map((g) => {
    const kit = g.kit.map((slot) => live(slot)[0]).filter(Boolean);
    return { ...g, kit, rest: live(g.items).filter((p) => !kit.includes(p)) };
  }).filter((g) => g.kit.length >= 2);
  box.hidden = !games.length;
  if (!games.length) return;
  if (!games.some((g) => g.key === gameKey)) gameKey = games[0].key;
  $("#gamePicksRow").innerHTML = games.map((g) => {
    const on = g.key === gameKey;
    return `
    <article class="gw ${on ? "is-on" : ""}" data-gw="${g.key}" style="--ga:${g.a};--gb:${g.b}">
      <svg class="gw__scene" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${GAME_SCENES[g.key] || ""}</svg>
      <button type="button" class="gw__head" data-game="${g.key}" aria-expanded="${on}" aria-controls="gw-${g.key}"><b dir="auto">${escapeHtml(g.name)}</b><small>${escapeHtml(g.sub)}</small><span class="gw__peek">${gamePic(g.kit[0])}</span></button>
      <div class="gw__body" id="gw-${g.key}">
        <div class="gw__kit">${g.kit.map((p) => `
          <a href="${productUrl(p.id)}"><span>${gamePic(p)}</span><b dir="rtl">${escapeHtml(p.name)}</b><i>${fmt(p.price)}</i></a>`).join("")}
        </div>
        ${g.note && g.kit.some((p) => p.cat === "games") ? `<p class="gw__note">${escapeHtml(g.note)}</p>` : ""}
        <div class="gw__buy">
          <button type="button" class="gw__add" data-kit="${g.kit.map((p) => p.id).join(",")}">${g.kit.length === 3 ? "ضيف الـ 3 للسلة" : "ضيف الاتنين للسلة"}</button>
          <span class="gw__sum"><small>العدّة كلها</small><b>${fmt(g.kit.reduce((s, p) => s + p.price, 0))}</b></span>
          ${g.rest.length ? `<span class="gw__rest"><small>وكمان</small>${g.rest.slice(0, 4).map((p) => `<a href="${productUrl(p.id)}" title="${escapeHtml(p.name)}" aria-label="${escapeHtml(p.name)}">${gamePic(p)}</a>`).join("")}</span>` : ""}
        </div>
      </div>
    </article>`;
  }).join("");
}
$("#gamePicksRow")?.addEventListener("click", (e) => {
  const head = e.target.closest("[data-game]");
  if (head) {
    gameKey = head.dataset.game;
    const top = head.getBoundingClientRect().top;
    $$("#gamePicksRow [data-gw]").forEach((g) => {
      const on = g.dataset.gw === gameKey;
      g.classList.toggle("is-on", on);
      g.querySelector("[data-game]").setAttribute("aria-expanded", String(on));
    });
    // على الموبايل اللوحة اللي فوق بتتقفل، فبنثبّت مكان اللوحة اللي العميل داس عليها
    const shift = head.getBoundingClientRect().top - top;
    if (Math.abs(shift) > 1) scrollBy({ top: shift, behavior: "instant" });
    return;
  }
  const add = e.target.closest("[data-kit]");
  if (!add) return;
  addKit(add.dataset.kit.split(",").map(Number), "العدّة نزلت");
});

// ---------- 4) تحدي الكليك: 5 ثواني (نفس مستويات وأرقام GTECH Arena) ----------
const MA_KEY = "gtech-arena-best";
const MA_TIERS = [[11, "👑 أسطورة الكليك"], [9, "⚡ ماكينة كليك"], [7, "🔥 إيد سريعة"], [5, "🙂 إيد كويسة"], [0, "🐢 لسه بتسخّن"]];
const MA_MS = 5000;
let maState = "idle", maClicks = 0, maStart = 0, maTimer = null, maUp = null;
const oneDec = (v) => Number(v).toLocaleString(LOCALE === "ar-EG" ? "ar-EG" : "en-US", { maximumFractionDigits: 1, minimumFractionDigits: 1 });

function maSet(big, small) { $("#maBig").textContent = big; $("#maSmall").textContent = small; }
function maTick() {
  const left = Math.max(0, MA_MS - (performance.now() - maStart));
  maSet(num(maClicks), `فاضل ${oneDec(left / 1000)} ثانية`);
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
  maSet(oneDec(cps), "كليك/ثانية · دوس وعيد");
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
  pad.classList.add("hit"); // الزرار بينزل مع كل ضغطة ويرجع
  clearTimeout(maUp); maUp = setTimeout(() => pad.classList.remove("hit"), 70);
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
  $("#priceDropsRow").innerHTML = list.map(({ p, d }) => productCard(p).replace('<div class="pc__price">',
    `<span class="drop-pill">⬇ كان ${fmt(d.was)} · ${dropWhen(d.days)}</span><div class="pc__price">`)).join("");
}

// ---------- 7) تسوّق بالبراند: الأرقام من الكتالوج نفسه (عدد المنتجات والمتوفر) ----------
// براندات الجيمنج الأول، وبعدها الباقي بعدد المتوفر
const BRAND_ORDER = ["LOGITECH", "ATTACK SHARK", "REDRAGON", "HYPERX", "AULA", "GAMESIR", "RAZER", "ONIKUMA", "SONY", "ANKER"];
const BRAND_ALIAS = { "WESTERN DIGITAL": "WD", "COUGAR-EGY": "COUGAR" };
const brandKey = (p) => { const b = String(p.brand || "").trim().toUpperCase(); return BRAND_ALIAS[b] || b; };
const brandLabel = (k) => (typeof brandName === "function" ? brandName(k) : k);
// لون كل براند على المسرح: [فاتح، غامق]
const BRAND_COLORS = {
  LOGITECH: ["#1fa9b8", "#064650"], "ATTACK SHARK": ["#4f86e8", "#17357f"], REDRAGON: ["#ee4f4a", "#6e0f1b"], HYPERX: ["#f0683c", "#7a1f12"], AULA: ["#9272fb", "#38208f"],
  GAMESIR: ["#cf9839", "#5f3a0a"], RAZER: ["#35b75c", "#0b4a22"], ONIKUMA: ["#ec66a5", "#801a52"], SONY: ["#6d82f5", "#1f2a82"], ANKER: ["#3aa0e0", "#0d416b"],
};
const BRAND_SHOWN = 8; // الكمبيوتر بيعرض 4 (CSS) والموبايل بيسحب الباقي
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
  const colors = (k) => { const [a, b] = BRAND_COLORS[k] || ["#4f86e8", "#17357f"]; return `--ba:${a};--bb:${b}`; };
  $("#shopBrandsTabs").innerHTML = brands.map(([k, g]) =>
    `<button type="button" class="bx__tab" data-brand="${escapeHtml(k)}" aria-pressed="${k === brandSel}" style="${colors(k)}"><b dir="ltr">${escapeHtml(brandLabel(k))}</b><small>${num(g.live.length)} متوفر</small></button>`).join("");
  // اللي ليه صورة مقصوصة الأول، وبعدها الأكتر مشاهدة، ومن كل نوع حاجة
  const live = varied(groups[brandSel].live.sort((a, b) => !!cutout(b) - !!cutout(a) || viewsOf(b) - viewsOf(a) || b.price - a.price)).slice(0, BRAND_SHOWN);
  const stage = $("#shopBrandsStage"), name = brandLabel(brandSel);
  stage.style.cssText = `${colors(brandSel)};--len:${Math.max(6, name.length)}`;
  $("#shopBrandsName").textContent = name;
  $("#shopBrandsRow").innerHTML = live.map((p, i) => `
    <a class="bxp" href="${productUrl(p.id)}" style="--i:${i}">
      <span class="bxp__img">${cutout(p) ? `<img src="${cutout(p)}" alt="" loading="lazy">` : `<span class="bxp__photo">${productVisual(p)}</span>`}</span>
      <b dir="rtl">${escapeHtml(p.name)}</b><i>${fmt(p.price)}</i>
    </a>`).join("");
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
  $("#shopBrandsTabs [aria-pressed=\"true\"]")?.focus({ preventScroll: true }); // الأزرار بتترسم من جديد
});

// ---------- 9) المعادلة: ماوس + كيبورد + سماعة = سعر واحد، على قد الميزانية ----------
const EQ_BUDGETS = [1500, 2000, 3000, 5000];
const EQ_SLOTS = SETUP_SLOTS.slice(0, 3);
let eqBudget = EQ_BUDGETS[0], eqCombo = null;
const eqTotal = () => EQ_SLOTS.reduce((s, x) => s + findProduct(eqCombo[x.key]).price, 0);
// البدايل اللي تنفع مكان قطعة من غير ما الإجمالي يعدّي الميزانية
const eqFits = (s) => { const rest = eqTotal() - findProduct(eqCombo[s.key]).price; return setupPool(s).filter((p) => p.price + rest <= eqBudget); };
function renderEq(keep = false) {
  const box = $("#setupEq");
  if (!box || !products.length) return;
  // لو قطعة خلصت أو سعرها اتغيّر بنحسب السيت من جديد
  const still = keep && eqCombo && EQ_SLOTS.every((s) => setupPool(s).some((p) => p.id === eqCombo[s.key])) && eqTotal() <= eqBudget;
  const usable = EQ_BUDGETS.filter((b) => bestSetup(EQ_SLOTS, b));
  box.hidden = !usable.length;
  if (!usable.length) return;
  if (!usable.includes(eqBudget)) eqBudget = usable[0];
  if (!still) eqCombo = bestSetup(EQ_SLOTS, eqBudget);
  const ids = EQ_SLOTS.map((s) => eqCombo[s.key]);
  $("#setupEqRow").innerHTML = EQ_SLOTS.map((s, i) => {
    const p = findProduct(eqCombo[s.key]);
    return `
      <div class="eq__item" style="${posterColors(p)}">
        <a href="${productUrl(p.id)}"><span class="eq__img">${cutout(p) ? `<img src="${cutout(p)}" alt="" loading="lazy">` : `<span class="gw__photo">${productVisual(p)}</span>`}</span><b dir="rtl">${escapeHtml(p.name)}</b><em>${fmt(p.price)}</em></a>
        ${eqFits(s).length > 1 ? `<button type="button" data-eq-swap="${s.key}" aria-label="بدّل ${s.label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h13l-3.5-3.5M20 15H7l3.5 3.5"/></svg>بدّل</button>` : ""}
      </div><i class="eq__op" aria-hidden="true">${i < 2 ? "+" : "="}</i>`;
  }).join("") + `
      <div class="eq__sum"><small>السيت كامل</small><b>${fmt(eqTotal())}</b>
        <button type="button" class="eq__add" data-eq-add="${ids.join(",")}">ضيف السيت للسلة</button>
        <a href="setup.html?b=${eqBudget}&p=mkh&s=${ids.join("-")}">عدّله بنفسك</a></div>`;
  $("#setupEqChips").innerHTML = usable.map((b) => `<button type="button" data-eq-budget="${b}" aria-pressed="${b === eqBudget}">${fmt(b)}</button>`).join("");
}
$("#setupEq")?.addEventListener("click", (e) => {
  const chip = e.target.closest("[data-eq-budget]"), sw = e.target.closest("[data-eq-swap]"), add = e.target.closest("[data-eq-add]");
  if (add) return addKit(add.dataset.eqAdd.split(",").map(Number), "السيت نزل");
  if (chip) { eqBudget = +chip.dataset.eqBudget; renderEq(); $(`#setupEqChips [data-eq-budget="${eqBudget}"]`)?.focus({ preventScroll: true }); }
  if (sw) {
    const s = EQ_SLOTS.find((x) => x.key === sw.dataset.eqSwap), fits = eqFits(s);
    eqCombo[s.key] = fits[(fits.findIndex((p) => p.id === eqCombo[s.key]) + 1) % fits.length].id;
    renderEq(true);
    $(`#setupEqRow [data-eq-swap="${s.key}"]`)?.focus({ preventScroll: true });
  }
});

// ---------- 10) شاشة العرض: فيديو شغال وجنبه المنتج بسعره (PRODUCT_VIDEOS في data.js) ----------
let vidAt = 0;
function renderVideo() {
  const box = $("#videos");
  if (!box || !products.length || typeof PRODUCT_VIDEOS === "undefined") return;
  const list = PRODUCT_VIDEOS.map((v) => ({ ...v, p: findProduct(v.id) })).filter((v) => v.p);
  box.hidden = !list.length;
  if (!list.length) return;
  vidAt = Math.min(vidAt, list.length - 1);
  const v = list[vidAt], p = v.p, live = inStock(p) && isForSale(p);
  $("#vidStage").style.cssText = posterColors(p);
  $("#vidInfo").innerHTML = `
    <small>تجربة حقيقية · زياد</small><h3 dir="auto">${escapeHtml(v.title)}</h3><p>${escapeHtml(v.line)}</p>
    <a class="vid__img" href="${productUrl(p.id)}" aria-label="${escapeHtml(p.name)}">${cutout(p) ? `<img src="${cutout(p)}" alt="" loading="lazy">` : `<span class="gw__photo">${productVisual(p)}</span>`}</a>
    <div class="vid__buy"><b>${live ? fmt(p.price) : "نفد"}</b>${live ? `<button type="button" data-add="${p.id}">أضف للسلة</button>` : `<a href="${productUrl(p.id)}#notify">نبّهني لما يرجع</a>`}</div>
    <a class="vid__tt" href="${v.url}" target="_blank" rel="noopener">شوفه بالصوت على تيك توك ←</a>`;
  $("#vidList").innerHTML = list.map((x, i) => `
    <button type="button" data-vid="${i}" aria-pressed="${i === vidAt}"><img src="${x.cover}" alt="" loading="lazy"><span><b dir="auto">${escapeHtml(x.title)}</b><small>${escapeHtml(x.line)}</small></span></button>`).join("");
  const el = $("#vidPlayer");
  if (el.dataset.src !== v.src) {
    el.dataset.src = v.src; el.poster = v.cover; el.removeAttribute("src"); el.load();
    if (vidSeen) playVideo();
  }
}
// الفيديو مابيتحمّلش غير لما يقرب من الشاشة، وبيقف لما يختفي (توفير نت وبطارية)
let vidSeen = false;
function playVideo() { const el = $("#vidPlayer"); if (!el.src) el.src = el.dataset.src; el.play().catch(() => {}); }
{
  const el = $("#vidPlayer"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (el && "IntersectionObserver" in window) new IntersectionObserver(([e]) => { vidSeen = e.isIntersecting && !calm; vidSeen ? playVideo() : el.pause(); }, { threshold: 0.3 }).observe(el);
  el?.addEventListener("click", () => (el.paused ? playVideo() : el.pause()));
  for (const ev of ["play", "pause"]) el?.addEventListener(ev, () => $("#vidStage").classList.toggle("is-playing", !el.paused));
  $("#vidList")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-vid]");
    if (!b || +b.dataset.vid === vidAt) return;
    vidAt = +b.dataset.vid;
    renderVideo();
    playVideo();
    $(`#vidList [data-vid="${vidAt}"]`)?.focus({ preventScroll: true });
  });
}

// ---------- 8) اقرا قبل ما تشتري: المقارنات والأدلة (p/reads.json — tools/build-seo.mjs) ----------
let reads = null;
fetch("p/reads.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
  .then((d) => { reads = Array.isArray(d) ? d : []; renderReads(); });
// [فاتح، غامق]: المنتج التاني على النص الفاتح والأول على الغامق
const READ_COLORS = [["#1fa9b8", "#064650"], ["#ee4f4a", "#6e0f1b"], ["#9272fb", "#38208f"]];
const GUIDE_COLORS = [["#2cb37e", "#0b5a3b"], ["#e39a35", "#7a4304"], ["#ec66a5", "#801a52"]];
function renderReads() {
  const box = $("#reads");
  if (!box || !reads || !products.length) return;
  const live = shopProducts().filter(inStock);
  // المقارنات اللي منتجاتها الاتنين متوفرين بس، 3 مقارنات و3 أدلة
  const cmps = reads.filter((r) => r.type === "cmp" && r.ids.every((id) => live.some((p) => p.id === id))).slice(0, 3);
  const guides = reads.filter((r) => r.type === "guide").slice(0, 3);
  box.hidden = cmps.length + guides.length < 2;
  const pic = (p) => (cutout(p) ? `<img src="${cutout(p)}" alt="" loading="lazy">` : `<span class="rd__photo">${productVisual(p)}</span>`);
  const colors = ([a, b]) => `--ra:${a};--rb:${b}`;
  $("#readsCmp").innerHTML = cmps.map((r, i) => {
    const pair = r.ids.map(findProduct);
    const names = r.title.replace(/؟.*$/, "").split(" ولا "); // "لوجيتك G305 ولا G309؟"
    return `
    <a class="vs" href="${escapeHtml(r.href)}" aria-label="مقارنة: ${escapeHtml(r.title)}" style="${colors(READ_COLORS[i])}">
      <span class="vs__tag">مين يكسب؟</span><i class="vs__vs" aria-hidden="true">VS</i>
      ${pair.map((p, k) => `<span class="vs__side"><span class="vs__img">${pic(p)}</span><b dir="auto">${escapeHtml(names[k] || p.name)}</b><small>${fmt(p.price)}</small></span>`).join("")}
    </a>`;
  }).join("");
  const used = new Set(cmps.flatMap((r) => r.ids));
  $("#readsGuides").innerHTML = guides.map((r, i) => {
    // صورة من نفس القسم، مش مستعملة في مقارنة فوق
    const rep = live.filter((p) => p.cat === r.cat && cutout(p) && !used.has(p.id)).sort((a, b) => b.price - a.price)[0];
    if (rep) used.add(rep.id);
    const [, head, rest] = r.title.match(/^(.*?؟)\s*(.*)$/) || [, r.title, ""];
    return `
    <a class="gd" href="${escapeHtml(r.href)}" style="${colors(GUIDE_COLORS[i])}"><span class="gd__txt"><small>دليل شراء</small><b>${escapeHtml(head)}</b>${rest ? `<em>${escapeHtml(rest)}</em>` : ""}</span>${rep ? `<span class="gd__img">${pic(rep)}</span>` : ""}</a>`;
  }).join("");
}

function renderExtras() { renderDealWeek(); renderMostViewed(); renderGamePicks(); renderPriceDrops(); renderBrands(); renderReads(); renderEq(true); renderVideo(); }
renderExtras();
viewsReady.then(() => { renderMostViewed(); renderBrands(); });
document.addEventListener("productschange", renderExtras);
document.addEventListener("catalogloaded", renderExtras);

// ---------- ألعاب ببلاش من Epic Games (p/epic.json بيتبني مع كل نشر) ----------
// العرض بيختفي لوحده أول ما ميعاده يخلص، ولو اللعبة اللي بعدها بدأت ولسه الملف ماتحدّثش بنقول إن فيه لعبة جديدة من غير اسم
(async () => {
  const box = $("#freeGames");
  if (!box) return;
  const list = await fetch("p/epic.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).then((d) => d?.games || []).catch(() => []);
  const T = (s) => Date.parse(s), EPIC = "https://store.epicgames.com/en-US/free-games";
  const day = (s) => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date(s));
  const when = (s) => {
    const d = new Date(s), time = new Intl.DateTimeFormat(LOCALE, { timeZone: "Africa/Cairo", hour: "numeric", minute: d.getMinutes() ? "2-digit" : undefined }).format(d);
    const diff = Math.round((Date.parse(day(s)) - Date.parse(day(Date.now()))) / 86400000);
    const w = diff === 0 ? "النهارده" : diff === 1 ? "بكرة" : `يوم ${new Intl.DateTimeFormat(LOCALE, { timeZone: "Africa/Cairo", weekday: "long", day: "numeric", month: "long" }).format(d)}`;
    return `${w} الساعة ${time}`;
  };
  const left = (ms) => { const m = Math.max(0, Math.floor(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor(m / 60) % 24; return d ? `${num(d)} يوم و${num(h)} ساعة` : h ? `${num(h)} ساعة و${num(m % 60)} دقيقة` : `${num(m)} دقيقة`; };
  const draw = () => {
    const now = Date.now();
    const live = list.filter((g) => T(g.start) <= now && T(g.end) > now), known = live.filter((g) => !g.mystery), next = list.filter((g) => T(g.start) > now).sort((a, b) => T(a.start) - T(b.start))[0];
    box.hidden = !live.length;
    if (!live.length) { box.innerHTML = ""; return; }
    const card = (g) => `
      <article class="fg__card ${g.img ? "" : "fg__card--plain"}">
        ${g.img ? `<img src="${escapeHtml(g.img)}" alt="" loading="lazy" width="1280" height="720">` : ""}
        <div class="fg__txt">
          <span class="fg__free">ببلاش</span>
          <h3 dir="${g.mystery ? "rtl" : "ltr"}">${g.mystery ? "لعبة جديدة نزلت دلوقتي" : escapeHtml(g.title)}</h3>
          <p>خدها ${escapeHtml(when(g.end).replace(/^/, "قبل "))}، وتفضل في مكتبتك على طول</p>
          <a class="btn btn--primary" href="${escapeHtml(g.mystery ? EPIC : g.url)}" target="_blank" rel="noopener">خدها من Epic Games</a>
        </div>
        <span class="fg__left"><small>فاضل</small><b>${left(T(g.end) - now)}</b></span>
      </article>`;
    box.innerHTML = `<div class="container">
      <div class="fg__head"><h2 id="freeGamesTitle">${known.some((g) => T(g.end) - T(g.start) < 3 * 86400000) || !known.length ? "لعبة ببلاش النهارده" : live.length > 1 ? "ألعاب ببلاش الأسبوع ده" : "لعبة ببلاش الأسبوع ده"}</h2>
      ${next ? `<p>اللي بعدها: <b dir="auto">${next.mystery ? "لعبة سر" : escapeHtml(next.title)}</b>، ${when(next.start)}</p>` : ""}</div>
      <div class="fg__row fg__row--${Math.min(2, live.length)}">${(known.length ? known : live).slice(0, 2).map(card).join("")}</div>
      <p class="fg__note">العرض من متجر Epic Games نفسه، وبيشتغل على الكمبيوتر بحساب مجاني. إحنا بنجمعهولك بس.</p>
    </div>`;
  };
  draw();
  setInterval(draw, 60000);
})();
