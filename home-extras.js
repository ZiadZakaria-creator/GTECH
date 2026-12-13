// ============ الرئيسية: أقسام بتشد العين (ديسمبر 2026) ============
// 1) عرض الأسبوع  2) الأكتر مشاهدة  3) اختار على حسب لعبتك  4) تحدي الكليك (من GTECH Arena)
// (الباكدجات في home.js ← renderBundles). مفيش قراءة إضافية من Firestore: المشاهدات من p/views.json (ملف ثابت بيتبني مع كل نشر).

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

// ---------- تشغيل ----------
function renderExtras() { renderDealWeek(); renderMostViewed(); renderGamePicks(); }
renderExtras();
viewsReady.then(renderMostViewed);
document.addEventListener("productschange", renderExtras);
document.addEventListener("catalogloaded", renderExtras);
