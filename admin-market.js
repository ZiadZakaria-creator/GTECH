// ============ لوحة التحكم: أسعار السوق ============
// بيقرا market-prices.json (ملف ثابت في الموقع، مش Firestore) وبيقترح سعر لكل منتج على أساس أرخص منافس موثوق.
// مفيش حاجة بتتغير لوحدها: الأدمن بيراجع ويختار ويدوس "طبّق".
const MK_FLOOR_KEY = "gtech-market-floor"; // أقل سعر يقبله لكل منتج (على الجهاز ده بس، عشان التكلفة ماتبقاش في ملف عام)
const MK_TRUST_KEY = "gtech-market-trust"; // المنافسين اللي الاقتراح بيتحسب عليهم (الأدمن بيختارهم)
const MK_KEEP_PCT = 0.02; // الفرق أقل من 2% ← سيبه زي ما هو
let mkData = null;
let mkRows = []; // { p, ref, sugg, floor, on, newPrice, clearOld }

// أقرب سعر ينتهي بـ 49 أو 99 تحت الرقم (4,454 ← 4,449)
const mkRound = (v) => Math.max(49, Math.floor((v + 1) / 50) * 50 - 1);
const mkFloors = () => store.get(MK_FLOOR_KEY, {});

// اختيار الأدمن محفوظ على الجهاز { on, known }. أي منافس جديد بيتضاف للقايمة الافتراضية بيتعلّم عليه لوحده،
// وأي منافس الأدمن شال علامته بيفضل مشال.
function mkTrusted() {
  const def = mkData.trusted || [];
  let saved = store.get(MK_TRUST_KEY, null);
  if (!saved) return def;
  if (Array.isArray(saved)) saved = { on: saved, known: saved }; // الشكل القديم
  const fresh = def.filter((st) => !saved.known.includes(st));
  return [...new Set([...saved.on, ...fresh])];
}
// المنافس اللي المنتج خلص عنده مابيتحسبش في الاقتراح (سعر قديم غالباً)
const mkUsable = (s) => s.price > 0 && s.stock !== "out";
// السعر اللي عدّى عليه أكتر من 14 يوم من غير تأكيد (أو مالوش تاريخ) بيتعلّم «قديم» ومابيدخلش في «أرخص منافس»
// طول ما فيه سعر أحدث. سيجما و2B (Qarenly) قافلين القراءة الأوتوماتيك من 11 نوفمبر 2026، فأسعارهم بتقدم لوحدها.
const MK_STALE_DAYS = 14;
const mkAge = (s) => { const t = Date.parse(s.checked || ""); return Number.isNaN(t) ? Infinity : (Date.now() - t) / 864e5; };
const mkFresh = (s) => mkAge(s) <= MK_STALE_DAYS;

function mkSuggest(p, sources) {
  const trusted = mkTrusted();
  const usable = sources.filter(mkUsable);
  const fresh = usable.filter(mkFresh);
  const base = fresh.length ? fresh : usable; // لو كل الأسعار قديمة، الاقتراح منها بس بتحذير
  const tr = base.filter((s) => trusted.includes(s.store));
  const pool = tr.length ? tr : base;
  if (!pool.length) return null;
  const ref = Math.min(...pool.map((s) => s.price));
  let sugg = mkRound(ref - Math.max(20, ref * 0.01)); // أرخص من أرخص منافس بحاجة بسيطة
  const floor = Number(mkFloors()[p.id]) || 0;
  const floored = floor && sugg < floor;
  if (floored) sugg = floor;
  const keep = Math.abs(sugg - p.price) / p.price < MK_KEEP_PCT;
  return { ref, refTrusted: tr.length > 0, stale: !fresh.length, sugg: keep ? p.price : sugg, keep, floor, floored };
}

async function mkLoad() {
  if (mkData) return mkData;
  const res = await fetch("market-prices.json", { cache: "no-cache" });
  if (!res.ok) throw new Error("market-prices.json " + res.status);
  mkData = await res.json();
  return mkData;
}

function mkRender() {
  const box = $("#mkList");
  if (!mkData) return;
  $("#mkUpdated").textContent = (mkData.updated ? dateFmt(mkData.updated, { day: "numeric", month: "long" }) : "—")
    // sigmaUpdated = آخر قراءة أوتوماتيك ناجحة مع النشر (Compu Science حالياً؛ سيجما و2B قافلين القراءة وبيتحدّثوا بالبحث)
    + (mkData.sigmaUpdated ? ` · القراءة الأوتوماتيك: ${dateFmt(mkData.sigmaUpdated, { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })}`
      + (Date.now() - Date.parse(mkData.sigmaUpdated) > 2 * 864e5 ? " ⚠️ واقفة" : "") : "");
  const byId = new Map(adminProducts.map((p) => [p.id, p]));
  const prev = new Map(mkRows.map((r) => [r.p.id, r]));
  mkRows = adminProducts.filter((p) => p.active !== false).map((p) => {
    const sources = (mkData.items || {})[p.id] || [];
    const old = prev.get(p.id);
    const s = sources.length ? mkSuggest(p, sources) : null;
    if (!s) {
      // منتج لسه مالقيناش له سعر في السوق: بيظهر عشان تقدر تعدّل سعره بإيدك من نفس الصفحة
      const floor = Number(mkFloors()[p.id]) || 0;
      const newPrice = old?.edited ? old.newPrice : p.price;
      return { p, sources, nodata: true, keep: true, floor, newPrice, edited: !!old?.edited, on: old ? old.on : false,
        oldBad: (np) => !!p.old && (np > p.price || p.old <= np), clearOld: old ? old.clearOld : false };
    }
    const maxMarket = Math.max(...sources.filter(mkUsable).map((x) => x.price), 0) || Math.max(...sources.map((x) => x.price || 0));
    // السعر قبل الخصم بيتمسح لو: السعر هيزيد (يبقى الخصم خلص)، أو بقى أقل من الجديد، أو أعلى من السوق كله بكتير
    const oldBad = (np) => !!p.old && (np > p.price || p.old <= np || p.old > maxMarket * 1.15);
    const newPrice = old?.edited ? old.newPrice : s.sugg;
    return { p, sources, ...s, maxMarket, oldBad, newPrice, edited: !!old?.edited,
      // فرق أكبر من 10% مش متعلّم من الأول: غالباً سعر عرض أو منتج مختلف، فلازم تتأكد بنفسك
      big: Math.abs(newPrice - p.price) / p.price > 0.10,
      // مفيش حاجة متعلّم عليها من الأول: إنت بتختار بنفسك اللي هيتطبّق
      on: old ? old.on : false, clearOld: old ? old.clearOld : oldBad(newPrice) };
  }).sort((a, b) => (a.nodata - b.nodata)
    || Math.abs(b.newPrice - b.p.price) / b.p.price - Math.abs(a.newPrice - a.p.price) / a.p.price
    || a.p.id - b.p.id);

  if (!productsLoaded) { box.innerHTML = `<p class="muted">بنحمّل المنتجات...</p>`; return; }
  // القسم المختار: التبويبات وأعدادها والبحث كلهم جوه القسم ده بس
  mkRenderCats();
  const inCat = mkRows.filter((r) => mkCat === "all" || mkCatOf(r.p) === mkCat);
  const cnt = { all: inCat.length, diff: 0, ok: 0, none: 0 };
  inCat.forEach((r) => { cnt[mkKind(r)]++; });
  $$("#mkTabs [data-mk-tab]").forEach((b) => {
    b.classList.toggle("active", b.dataset.mkTab === mkTab);
    b.querySelector("b").textContent = num(cnt[b.dataset.mkTab]);
  });
  // البحث بالكلمات: كل كلمة لازم تبقى في الاسم أو الماركة أو الموديل (Anker Liberty / انكر ليبرتي / 56)
  const words = mkNorm(toLatinDigits($("#mkSearch").value || "")).split(/\s+/).filter(Boolean);
  const shown = inCat.filter((r) => (mkTab === "all" || mkKind(r) === mkTab)
    && (!words.length || words.every((w) => mkHay(r.p).includes(w) || String(r.p.id) === w)));
  mkShown = shown;
  if (!shown.length) { box.innerHTML = `<p class="muted">مفيش منتجات هنا.</p>`; mkCount(); return; }
  box.innerHTML = shown.map((r) => {
    if (r.nodata) return `
      <div class="mk-row mk-row--none ${r.on ? "is-on" : ""}" data-mk="${r.p.id}">
        <label class="mk-pick"><input type="checkbox" data-mk-on ${r.on ? "checked" : ""} /></label>
        <div class="mk-main">
          <div class="mk-name"><b>${escapeHtml(r.p.name)}</b><small>#${r.p.id} · الضمان: ${escapeHtml(r.p.warranty || "—")} · المخزون: ${num(r.p.stock ?? 0)}</small></div>
          ${r.sources.length
            ? `<div class="mk-srcs">${r.sources.map((x) => `${x.url ? `<a class="mk-src mk-src--out" href="${escapeHtml(x.url)}" target="_blank" rel="noopener">` : `<span class="mk-src mk-src--out">`}${escapeHtml(x.store)} <b>${num(x.price)}</b> <small>مش متوفر عندهم</small>${x.url ? " ↗</a>" : "</span>"}`).join("")}</div>
               <small class="muted">المنافسين عندهم خلصان، فمفيش اقتراح. تقدر تعدّل سعره بإيدك من هنا.</small>`
            : `<small class="muted">لسه مالقيناش سعره عند المنافسين. تقدر تعدّل سعره بإيدك من هنا.</small>`}
          ${r.p.old ? `<label class="mk-old"><input type="checkbox" data-mk-clear ${r.clearOld ? "checked" : ""} /> امسح «السعر قبل الخصم» (${num(r.p.old)})</label>` : ""}
        </div>
        <div class="mk-prices">
          <div><small>سعرك</small><b>${num(r.p.price)}</b></div>
          <div><small>أرخص منافس</small><b>—</b></div>
          <div class="mk-new"><small>الجديد</small><input type="number" inputmode="numeric" min="1" step="1" value="${r.newPrice}" data-mk-price /></div>
          <div class="mk-floor"><small>أقل سعر ليك</small><input type="number" inputmode="numeric" min="0" step="1" value="${r.floor || ""}" placeholder="اختياري" data-mk-floor /></div>
          ${mkCostTag(r)}
          ${r.newPrice !== r.p.price ? `<span class="mk-tag ${r.newPrice > r.p.price ? "mk-tag--up" : "mk-tag--down"}">${r.newPrice > r.p.price ? "⬆ +" : "⬇ "}${num(r.newPrice - r.p.price)}</span>` : ""}
        </div>
      </div>`;
    const d = r.newPrice - r.p.price, pct = Math.round((d / r.p.price) * 100);
    const tag = r.keep && !r.edited ? `<span class="mk-tag">⚪ مظبوط</span>`
      : d > 0 ? `<span class="mk-tag mk-tag--up">⬆ +${num(d)} (${pct}%)</span>`
      : d < 0 ? `<span class="mk-tag mk-tag--down">⬇ ${num(d)} (${pct}%)</span>` : `<span class="mk-tag">⚪ زي ما هو</span>`;
    const src = r.sources.map((s) => {
      const out = s.stock === "out";
      const stale = !out && !mkFresh(s), age = mkAge(s);
      const t = `${escapeHtml(s.store)} <b>${num(s.price)}</b>${out ? ` <small>مش متوفر عندهم</small>` : ""}`
        + `${stale ? ` <small>قديم${Number.isFinite(age) ? ` (${num(Math.floor(age))} يوم)` : ""}</small>` : ""}${s.note ? ` <small>${escapeHtml(s.note)}</small>` : ""}`;
      const cls = "mk-src" + (mkTrusted().includes(s.store) ? " mk-src--trusted" : "") + (out ? " mk-src--out" : "") + (stale ? " mk-src--stale" : "");
      return s.url ? `<a class="${cls}" href="${escapeHtml(s.url)}" target="_blank" rel="noopener">${t} ↗</a>` : `<span class="${cls}">${t}</span>`;
    }).join("");
    return `
      <div class="mk-row ${r.on ? "is-on" : ""}" data-mk="${r.p.id}">
        <label class="mk-pick"><input type="checkbox" data-mk-on ${r.on ? "checked" : ""} /></label>
        <div class="mk-main">
          <div class="mk-name"><b>${escapeHtml(r.p.name)}</b><small>#${r.p.id} · الضمان: ${escapeHtml(r.p.warranty || "—")} · المخزون: ${num(r.p.stock ?? 0)}</small></div>
          <div class="mk-srcs">${src}</div>
          ${r.big ? `<small class="mk-warn">⚠️ فرق كبير (أكتر من 10%): افتح لينك المنافس واتأكد إنه نفس المنتج ومش عرض مؤقت قبل ما تعلّم عليه</small>` : ""}
          ${r.floored ? `<small class="mk-warn">السعر المقترح كان أقل من «أقل سعر» بتاعك، فوقفناه عنده</small>` : ""}
          ${r.stale ? `<small class="mk-warn">كل أسعار المنافسين هنا قديمة (أكتر من ${MK_STALE_DAYS} يوم)، فالاقتراح ممكن يكون غلط: اتأكد من اللينك الأول</small>` : ""}
          ${!r.refTrusted ? `<small class="mk-warn">مفيش سعر متوفر من المنافسين اللي اخترتهم، فالاقتراح من باقي المحلات</small>` : ""}
          ${r.p.old ? `<label class="mk-old"><input type="checkbox" data-mk-clear ${r.clearOld ? "checked" : ""} /> امسح «السعر قبل الخصم» (${num(r.p.old)})${r.p.old > r.maxMarket * 1.15 ? ` <small class="mk-warn">أعلى من السوق كله</small>` : ""}</label>` : ""}
        </div>
        <div class="mk-prices">
          <div><small>سعرك</small><b>${num(r.p.price)}</b></div>
          <div><small>أرخص منافس</small><b>${num(r.ref)}</b></div>
          <div class="mk-new"><small>الجديد</small><input type="number" inputmode="numeric" min="1" step="1" value="${r.newPrice}" data-mk-price /></div>
          <div class="mk-floor"><small>أقل سعر ليك</small><input type="number" inputmode="numeric" min="0" step="1" value="${r.floor || ""}" placeholder="اختياري" data-mk-floor /></div>
          ${mkCostTag(r)}
          ${tag}
        </div>
      </div>`;
  }).join("");
  mkCount();
}

// المكسب على السعر الجديد (لو سعر الشراء مكتوب في "المكسب")
const mkCost = (r) => (typeof costOf === "function" ? costOf(r.p.id) : 0);
const mkCostTag = (r) => (mkCost(r) ? pfMarginTag(r.newPrice, mkCost(r)) : "");

const mkNorm = (t) => String(t).toLowerCase().replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[–—\-_/]+/g, " ");
const mkHay = (p) => mkNorm([p.name, p.brand, p.specs?.["الموديل"], p.id].filter(Boolean).join(" "));

// تبويب القايمة: كله / محتاج تعديل / مظبوط / من غير أسعار سوق
let mkTab = "all";
const mkKind = (r) => (r.nodata ? "none" : r.keep && !r.edited ? "ok" : "diff");
$("#mkTabs").addEventListener("click", (e) => {
  const b = e.target.closest("[data-mk-tab]");
  if (!b) return;
  mkTab = b.dataset.mkTab;
  mkRender();
});
$("#mkSearch").addEventListener("input", () => mkRender());

// فلتر القسم: بيظهر بس الأقسام اللي فيها منتجات، وجنب كل قسم عدد منتجاته
let mkCat = "all";
const mkCatOf = (p) => (typeof productCategory === "function" ? productCategory(p) : p.cat);
function mkRenderCats() {
  const n = {};
  mkRows.forEach((r) => { const c = mkCatOf(r.p); n[c] = (n[c] || 0) + 1; });
  if (mkCat !== "all" && !n[mkCat]) mkCat = "all";
  $("#mkCat").innerHTML = `<option value="all">كل الأقسام (${num(mkRows.length)})</option>`
    + Object.keys(categories).filter((c) => n[c]).map((c) => `<option value="${c}">${escapeHtml(categories[c])} (${num(n[c])})</option>`).join("");
  $("#mkCat").value = mkCat;
}
$("#mkCat").addEventListener("change", (e) => { mkCat = e.target.value; mkRender(); });

function mkRenderTrust() {
  const stores = [...new Set(Object.values(mkData.items || {}).flat().map((s) => s.store))];
  const on = mkTrusted();
  $("#mkTrust").innerHTML = `<span class="muted">الاقتراح على أساس:</span> ` + stores.map((st) =>
    `<label class="mk-chip ${on.includes(st) ? "is-on" : ""}"><input type="checkbox" value="${escapeHtml(st)}" ${on.includes(st) ? "checked" : ""} />${escapeHtml(st)}</label>`).join("");
}
$("#mkTrust").addEventListener("change", (e) => {
  if (!e.target.matches("input")) return;
  const on = [...$$("#mkTrust input:checked")].map((i) => i.value);
  const known = [...new Set([...(mkData.trusted || []), ...[...$$("#mkTrust input")].map((i) => i.value)])];
  store.set(MK_TRUST_KEY, { on, known });
  mkRows.forEach((r) => { r.edited = false; });
  mkRenderTrust();
  mkRender();
});

function mkCount() {
  const n = mkRows.filter((r) => r.on && (r.newPrice !== r.p.price || (r.clearOld && r.p.old))).length;
  $("#mkApply").disabled = !n;
  $("#mkApply").textContent = n ? `✅ طبّق على ${num(n)} منتج` : "✅ طبّق";
}

$("#mkList").addEventListener("change", (e) => {
  const row = e.target.closest("[data-mk]");
  if (!row) return;
  const r = mkRows.find((x) => x.p.id === Number(row.dataset.mk));
  if (e.target.matches("[data-mk-on]")) { r.on = e.target.checked; row.classList.toggle("is-on", r.on); }
  if (e.target.matches("[data-mk-clear]")) r.clearOld = e.target.checked;
  if (e.target.matches("[data-mk-price]")) {
    const v = Math.round(Number(toLatinDigits(e.target.value)));
    if (v > 0) {
      r.newPrice = v; r.edited = true; r.on = true;
      if (r.p.old) r.clearOld = r.oldBad(v);
      if (r.floor && v < r.floor) toast(`⚠️ ${num(v)} أقل من «أقل سعر» اللي كتبته (${num(r.floor)})`);
      mkRender();
      return;
    }
  }
  if (e.target.matches("[data-mk-floor]")) {
    const v = Math.round(Number(toLatinDigits(e.target.value))) || 0;
    const all = mkFloors();
    if (v > 0) all[r.p.id] = v; else delete all[r.p.id];
    store.set(MK_FLOOR_KEY, all);
    r.edited = false; // الاقتراح يتحسب تاني على الحد الجديد
    mkRender();
    return;
  }
  mkCount();
});

// «تحديد / إلغاء الكل» على المنتجات الظاهرة بس (القسم والتبويب والبحث اللي إنت فيهم)
let mkShown = [];
$("#mkAll").addEventListener("click", () => {
  const all = mkShown.every((r) => r.on);
  mkShown.forEach((r) => { r.on = !all; });
  mkRender();
});

$("#mkApply").addEventListener("click", async () => {
  const list = mkRows.filter((r) => r.on && (r.newPrice !== r.p.price || (r.clearOld && r.p.old)));
  if (!list.length) return;
  const below = list.filter((r) => r.floor && r.newPrice < r.floor);
  const loss = list.filter((r) => mkCost(r) && r.newPrice < mkCost(r));
  const lines = list.map((r) => `• ${r.p.name.slice(0, 40)}: ${num(r.p.price)} ← ${num(r.newPrice)}${r.clearOld && r.p.old ? " (والسعر قبل الخصم يتمسح)" : ""}`);
  if (!confirm(`هتتغير أسعار ${num(list.length)} منتج في المتجر:\n\n${lines.join("\n")}${below.length ? `\n\n⚠️ ${num(below.length)} منهم أقل من «أقل سعر» بتاعك.` : ""}${loss.length ? `\n\n⛔ ${num(loss.length)} منهم هيتباعوا بخسارة (أقل من سعر الشراء): ${loss.map((r) => r.p.name.slice(0, 25)).join("، ")}` : ""}\n\nمتأكد؟`)) return;
  const btn = $("#mkApply");
  btn.disabled = true;
  let ok = 0;
  for (const r of list) {
    const changes = { price: r.newPrice };
    if (r.clearOld && r.p.old) changes.old = null;
    else if (r.p.old && r.p.old <= r.newPrice) changes.old = null; // خصم بالسالب مالوش معنى
    try { await productsStore.update(r.p.id, changes); ok++; }
    catch (err) { console.warn("market price", r.p.id, err); }
  }
  mkRows.forEach((r) => { r.edited = false; });
  toast(ok === list.length
    ? `✅ اتغيرت أسعار ${num(ok)} منتج، والمتجر هيعرضها خلال دقايق`
    : `⚠️ اتغير ${num(ok)} من ${num(list.length)} بس، جرّب الباقي تاني`);
  btn.disabled = false;
});

document.addEventListener("sectionchange", async (e) => {
  if (e.detail !== "market") return;
  try { await Promise.all([mkLoad(), privLoad("costs")]); mkRenderTrust(); mkRender(); }
  catch (err) { console.warn("market", err); $("#mkList").innerHTML = `<p class="muted">مقدرناش نجيب ملف أسعار السوق، جرّب تاني.</p>`; }
});
document.addEventListener("adminproducts", () => { if (!$("#marketSection").hidden && mkData) mkRender(); });
