// ============ الصفحة الرئيسية ============
const params = new URLSearchParams(location.search);
let filter = params.get("cat") || document.documentElement.dataset.cat || "all";
let query = params.get("q") || "";
const grid = $("#productsGrid");

// ============ الفلاتر المتقدمة ============
// السعر، الماركة، الرام، المساحة، المتوفر بس، والترتيب
const filters = { min: "", max: "", brands: new Set(), ram: new Set(), storage: new Set(), inStockOnly: false, onSale: false, sort: "" };
// منتجات مختارة بالرقم (./?ids=88.83): «شوف الباقي» في السيرش الذكي بيفتح نفس اللي عدّه بالظبط
let pickIds = params.has("ids") ? new Set(params.get("ids").split(".").map(Number).filter(Boolean)) : null;

const lastNumber = (str) => { const m = String(str).match(/[\d.]+(?!.*[\d.])/); return m ? Number(m[0]) : null; };
// "12 جيجا رام" ← 12 جيجا
function ramValues(p) {
  const spec = p.specs["الرام"] || p.specs["الذاكرة"] || "";
  const n = parseFloat(toLatinDigits(String(spec)));
  const fromOpts = (p.options["السعة"] || []).map((o) => /رام/.test(o) ? parseFloat(toLatinDigits(o)) : null);
  return [...new Set([n, ...fromOpts].filter((x) => x > 0 && x <= 128))].map((x) => `${x} جيجا`);
}
// "256 جيجا" / "1 تيرا" / "16 رام / 512 SSD" ← المساحة
function storageValues(p) {
  const raw = [...(p.options["السعة"] || p.options["المساحة"] || []), p.specs["التخزين"] || p.specs["المساحة"] || ""].filter(Boolean);
  return [...new Set(raw.map((v) => {
    const s = toLatinDigits(String(v));
    const n = lastNumber(s);
    if (!n) return null;
    return /تيرا|TB/i.test(s) ? `${n} تيرا` : `${n} جيجا`;
  }).filter(Boolean))];
}
const sizeRank = (v) => parseFloat(v) * (v.includes("تيرا") ? 1024 : 1);

// مجموعات أقسام (شرايط الصفحة الرئيسية بتفتحها بـ "عرض الكل")
const CAT_GROUPS = { gaming: ["mice", "keyboards", "controllers"], sound: ["audio", "earphones", "speakers"] };
// تسوّق حسب الاستخدام: العميل بيدوّر على حل لاحتياجه مش على اسم قسم (فلتر "use:<key>")
const usesText = (p) => `${p.name} ${Object.values(p.specs || {}).join(" ")} ${(p.highlights || []).join(" ")}`;
const GAMING_RE = /جيمنج|ميكانيكال|مغناطيسي|Rapid Trigger/i;
const USES = [
  { key: "ps", icon: "🎮", title: "لاعب بلايستيشن", sub: "دراعات وسماعات للـ PS",
    test: (p) => ["controllers", "audio"].includes(p.cat) && /بلايستيشن|PS5|PS4|DualSense/i.test(usesText(p)) },
  { key: "pc", icon: "💻", title: "جيمنج على الكمبيوتر", sub: "ماوس وكيبورد وهيدسيت",
    test: (p) => p.cat === "accessories" || (["mice", "keyboards", "audio"].includes(p.cat) && GAMING_RE.test(p.name)) },
  { key: "out", icon: "🏖️", title: "للخروجة", sub: "سبيكرات وإيربودز",
    test: (p) => ["speakers", "earphones"].includes(p.cat) },
  { key: "work", icon: "🎧", title: "للمذاكرة والشغل", sub: "تخزين وإيربودز وكيبورد عادي",
    test: (p) => p.cat === "storage" || p.cat === "earphones" || (["mice", "keyboards"].includes(p.cat) && !GAMING_RE.test(p.name)) },
];
const useOf = (f) => String(f).startsWith("use:") ? USES.find((u) => `use:${u.key}` === f) : null;
const inFilter = (p) => filter === "all" || p.cat === filter || (CAT_GROUPS[filter] || []).includes(p.cat) || !!useOf(filter)?.test(p);

function baseList() {
  const hit = productMatcher(query);
  return shopProducts().filter((p) => inFilter(p) && hit(p) && (!pickIds || pickIds.has(p.id)));
}

// skip: خانة واحدة مانطبّقهاش (عشان نعرف اختياراتها اللي ليها منتجات فعلاً)
function applyFilters(list, skip = "") {
  const min = Number(toLatinDigits(filters.min)) || 0;
  const max = Number(toLatinDigits(filters.max)) || Infinity;
  const out = list.filter((p) =>
    p.price >= min && p.price <= max &&
    (skip === "brands" || !filters.brands.size || filters.brands.has(p.brand.toUpperCase())) &&
    (skip === "ram" || !filters.ram.size || ramValues(p).some((v) => filters.ram.has(v))) &&
    (skip === "storage" || !filters.storage.size || storageValues(p).some((v) => filters.storage.has(v))) &&
    (!filters.inStockOnly || inStock(p)) && (!filters.onSale || discount(p) > 0)
  );
  const sorters = {
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    discount: (a, b) => discount(b) - discount(a),
    newest: (a, b) => b.id - a.id,
  };
  // المتوفر الأول دايماً، واللي خلص بيفضل ظاهر بعلامة "نفد" في آخر القسم
  return [...out].sort((a, b) => (inStock(b) - inStock(a)) || (filters.sort ? sorters[filters.sort](a, b) : 0));
}

const activeFilterCount = () =>
  (filters.min ? 1 : 0) + (filters.max ? 1 : 0) + filters.brands.size + filters.ram.size + filters.storage.size + (filters.inStockOnly ? 1 : 0) + (filters.onSale ? 1 : 0);

function chipGroup(title, key, values) {
  if (values.length < 2 && !filters[key].size) return "";
  return `
    <fieldset class="fp-group">
      <legend>${title}</legend>
      <div class="fp-chips">${values.map((v) => `
        <label class="fp-chip"><input type="checkbox" data-facet="${key}" value="${escapeHtml(v)}" ${filters[key].has(v) ? "checked" : ""}/><span>${escapeHtml(v)}</span></label>`).join("")}
      </div>
    </fieldset>`;
}

function renderFilterPanel(list) {
  // كل خانة بتعرض اللي ليه منتجات بعد باقي الفلاتر (السعر والمتوفر…)، عشان مفيش اختيار نتيجته صفر
  const brands = [...new Set(applyFilters(list, "brands").map((p) => p.brand.toUpperCase()).filter(Boolean))].sort();
  const rams = [...new Set(applyFilters(list, "ram").flatMap(ramValues))].sort((a, b) => sizeRank(a) - sizeRank(b));
  const storages = [...new Set(applyFilters(list, "storage").flatMap(storageValues))].sort((a, b) => sizeRank(a) - sizeRank(b));
  // اللي متعلّم ومش موجود في القسم ده يفضل ظاهر عشان يتشال
  filters.brands.forEach((v) => brands.includes(v) || brands.push(v));
  filters.ram.forEach((v) => rams.includes(v) || rams.push(v));
  filters.storage.forEach((v) => storages.includes(v) || storages.push(v));
  const prices = list.map((p) => p.price);
  const lo = prices.length ? Math.min(...prices) : 0;
  const hi = prices.length ? Math.max(...prices) : 0;
  const focused = document.activeElement?.id;
  $("#filterPanel").innerHTML = `
    <fieldset class="fp-group">
      <legend>السعر (ج.م)</legend>
      <div class="fp-price">
        <input type="text" inputmode="numeric" id="fpMin" placeholder="من ${num(lo)}" value="${escapeHtml(filters.min)}" aria-label="أقل سعر" />
        <span>—</span>
        <input type="text" inputmode="numeric" id="fpMax" placeholder="لحد ${num(hi)}" value="${escapeHtml(filters.max)}" aria-label="أعلى سعر" />
      </div>
    </fieldset>
    ${chipGroup("الماركة", "brands", brands)}
    ${chipGroup("الرام", "ram", rams)}
    ${chipGroup("المساحة", "storage", storages)}
    <div class="fp-foot">
      <label class="fp-switch"><input type="checkbox" id="fpStock" ${filters.inStockOnly ? "checked" : ""}/> <span>المتوفر بس</span></label>
      <label class="fp-switch"><input type="checkbox" id="fpSale" ${filters.onSale ? "checked" : ""}/> <span>عليها خصم</span></label>
      <button type="button" class="link-btn" data-clear-filters ${activeFilterCount() ? "" : "hidden"}>امسح الفلاتر</button>
    </div>`;
  if (focused === "fpMin" || focused === "fpMax") {
    const el = $("#" + focused);
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }
}

// ============ شرايط المنتجات ============
// أول ما الصفحة تفتح (من غير قسم ولا بحث ولا فلتر) بتظهر شرايط بتتسحب بدل شبكة كل المنتجات
let showAll = params.has("cat") || params.has("q") || params.has("max") || !!pickIds;
// لينك مباشر لصفحة "تحت سعر معين": ./?max=500#products
const BUDGET = 500;
if (params.has("max")) { filters.max = String(Number(toLatinDigits(params.get("max"))) || BUDGET); filters.sort = "price-asc"; }
const SHELVES = [
  { key: "deals", icon: "🔥", title: "أقوى الخصومات", sub: "أكبر نسبة خصم حقيقية دلوقتي",
    pick: (all) => all.filter((p) => discount(p) > 0).sort((a, b) => discount(b) - discount(a)) },
  { key: "budget", icon: "💸", title: `تحت ${num(BUDGET)} جنيه`, sub: "أرخص اختيارات في المحل",
    pick: (all) => all.filter((p) => p.price <= BUDGET).sort((a, b) => (inStock(b) - inStock(a)) || a.price - b.price) },
  { key: "gaming", icon: "🎮", title: "للجيمرز", sub: "ماوسات وكيبوردات ودراعات", pick: (all) => all.filter((p) => CAT_GROUPS.gaming.includes(p.cat)) },
  { key: "sound", icon: "🎧", title: "صوت", sub: "سماعات هيدسيت وإيربودز", pick: (all) => all.filter((p) => CAT_GROUPS.sound.includes(p.cat)) },
  { key: "storage", icon: "💾", title: "تخزين", sub: "هاردات SSD وخارجية", pick: (all) => all.filter((p) => p.cat === "storage") },
];
const shelfMode = () => !showAll && filter === "all" && !query.trim() && !activeFilterCount() && !filters.sort;

// الصفحة الرئيسية: قسمين شبكة (وصل جديد، وعليها خصم) وبينهم أزرار "تسوّق حسب احتياجك" — من غير شرايط بتتسحب
const GRID_MAX = 8;
function gridShelf(key, title, sub, list, count = false) {
  if (list.length < 2) return "";
  return `
    <section class="hs"${key === "deals" ? ' id="offers"' : ""} aria-labelledby="hs-${key}">
      <div class="hs__head">
        <div><h3 id="hs-${key}">${title}</h3><small class="muted">${sub}</small></div>
        <button type="button" class="hs__all" data-shelf-all="${key}">عرض الكل${count ? ` <span>${num(list.length)}</span>` : ""}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>
      </div>
      <div class="products hs__grid">${list.slice(0, GRID_MAX).map(productCard).join("")}</div>
    </section>`;
}
// وصل جديد: منصة دوّارة — الأحدث في النص والباقي حواليه (الأحدث = رقم المنتج الأكبر)
const NEW_MAX = 9;
let newAt = 0;
function newShelf(fresh) {
  const top = fresh.slice(0, NEW_MAX);
  if (top.length < 3) return "";
  newAt = Math.min(newAt, top.length - 1);
  return `
    <section class="hs nw" aria-labelledby="hs-new" aria-roledescription="carousel">
      <div class="hs__head">
        <div><h3 id="hs-new">وصل جديد</h3><small class="muted">آخر المنتجات اللي نزلت عندنا</small></div>
        <button type="button" class="hs__all" data-shelf-all="new">عرض الكل<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>
      </div>
      <div class="nw__stage" id="nwStage">${top.map((p, i) => `
        <article class="nw__card" data-nw="${i}" style="${posterColors(p)}">
          <a class="nw__link" href="${productUrl(p.id)}"><span class="nw__img">${cutout(p) ? `<img src="${cutout(p)}" alt="" loading="lazy" draggable="false">` : `<span class="nw__photo">${productVisual(p)}</span>`}</span><b dir="${NAME_DIR}">${escapeHtml(p.name)}</b></a>
          <span class="nw__buy"><em>${fmt(p.price)}</em><button type="button" class="nw__add" data-add="${p.id}">أضف للسلة</button></span>
        </article>`).join("")}
      </div>
      <div class="nw__nav"><button type="button" data-nw-go="-1" aria-label="السابق"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button><span id="nwDots" aria-hidden="true">${top.map(() => "<i></i>").join("")}</span><button type="button" data-nw-go="1" aria-label="التالي"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button></div>
    </section>`;
}
function placeNew() {
  const cards = [...document.querySelectorAll("#nwStage [data-nw]")];
  const n = cards.length;
  cards.forEach((c, i) => {
    let d = (i - newAt + n) % n;          // بيلف: بعد آخر منتج يرجع الأول
    if (d > n / 2) d -= n;
    const on = d === 0;
    c.style.setProperty("--d", d);
    c.style.setProperty("--ad", Math.abs(d));
    c.classList.toggle("is-on", on);
    c.classList.toggle("is-far", Math.abs(d) > 2);
    c.toggleAttribute("inert", Math.abs(d) > 2);
    c.querySelector("a").tabIndex = on ? 0 : -1;
    c.querySelector("button").tabIndex = on ? 0 : -1;
  });
  document.querySelectorAll("#nwDots i").forEach((x, i) => x.classList.toggle("on", i === newAt));
}
function goNew(step) {
  const n = document.querySelectorAll("#nwStage [data-nw]").length;
  if (!n) return;
  newAt = (newAt + step + n) % n;
  placeNew();
}
{ // سحب بالصباع أو بالماوس
  let x0 = null, moved = false;
  const box = $("#shelves");
  box.addEventListener("pointerdown", (e) => { moved = false; x0 = e.target.closest("#nwStage") ? e.clientX : null; });
  addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) < 36) return;
    moved = true;
    goNew((dx > 0 ? 1 : -1) * (document.documentElement.dir === "ltr" ? -1 : 1));
  });
  // الكارت اللي على الجنب: أول ضغطة تجيبه في النص بدل ما تفتح صفحته
  box.addEventListener("click", (e) => {
    const card = e.target.closest("[data-nw]");
    if (!card) return;
    if (moved) { e.preventDefault(); e.stopPropagation(); return; }
    if (card.classList.contains("is-on")) return;
    e.preventDefault(); e.stopPropagation();
    goNew(Number(card.style.getPropertyValue("--d")));
  }, true);
}

// «تسوّق حسب احتياجك»: مخفي بطلب زياد (ديسمبر 2026) لحد ما يقول يرجع — خليها true عشان يظهر تاني
const SHOW_NEEDS = false;
function renderShelves() {
  const all = shopProducts();
  const live = all.filter(inStock);
  const fresh = live.filter((p) => p.brand !== "GTECH").sort((a, b) => b.id - a.id); // الباقات ليها قسمها
  const deals = live.filter((p) => discount(p) > 0).sort((a, b) => discount(b) - discount(a));
  const needs = SHOW_NEEDS ? SHELVES.filter((sh) => sh.key !== "deals" && sh.pick(all).length >= 2) : [];
  $("#shelves").innerHTML = newShelf(fresh)
    + (needs.length ? `
    <div class="needs" role="group" aria-label="تسوّق حسب احتياجك">
      <span class="needs__label">تسوّق حسب احتياجك</span>
      <div class="needs__chips">${needs.map((sh) => `<button type="button" class="needs__chip" data-shelf-all="${sh.key}">${sh.icon} ${sh.title}</button>`).join("")}</div>
    </div>` : "")
    + gridShelf("deals", "عليها خصم دلوقتي", "مترتبة من الخصم الأكبر", deals, true);
  $("#showAllCount").textContent = `(${num(all.length)})`;
}

// «العروض» وإحنا فاتحين قايمة منتجات: قسم "عليها خصم" بيبقى مخفي، فبنرجّع الأقسام الأول وبعدها اللينك بينزل له عادي
document.addEventListener("click", (e) => {
  const a = e.target.closest?.('a[href$="#offers"]');
  if (!a || a.pathname !== location.pathname || !$("#shelves").hidden || !products.length) return;
  freshStart();
  showAll = false;
  setFilter("all");
  // بعد ما الصفحة تترسم، عشان لو لسه بتنزل من ضغطة قبلها تروح للعروض برضه
  requestAnimationFrame(() => ($("#offers") || $("#products")).scrollIntoView({ behavior: "smooth" }));
}, true);
// لينك "العروض" في الهيدر (./#offers) بيوصل لقسم "عليها خصم" بعد ما يترسم
document.addEventListener("catalogloaded", () => {
  if (location.hash === "#offers") requestAnimationFrame(() => $("#offers")?.scrollIntoView());
});

$("#shelves").addEventListener("click", (e) => {
  const go = e.target.closest("[data-nw-go]");
  if (go) return goNew(Number(go.dataset.nwGo));
  const allBtn = e.target.closest("[data-shelf-all]");
  if (!allBtn) return;
  const key = allBtn.dataset.shelfAll;
  showAll = true;
  freshStart();
  if (key === "deals") { showDeals(); }
  else if (key === "new") { filters.sort = "newest"; $("#sortSel").value = "newest"; setFilter("all"); }
  else if (key === "budget") { filters.max = String(BUDGET); filters.sort = "price-asc"; $("#sortSel").value = "price-asc"; setFilter("all"); }
  else setFilter(key);
  $("#products").scrollIntoView({ behavior: "smooth" });
});
// نفس العدد المكتوب على الزرار: المتوفر اللي عليه خصم بس
function showDeals() {
  freshStart();
  Object.assign(filters, { onSale: true, inStockOnly: true, sort: "discount" });
  $("#sortSel").value = "discount";
  setFilter(QUICK_CAT && categories[QUICK_CAT] ? QUICK_CAT : "all");
}
$("#showAllBtn").addEventListener("click", () => {
  showAll = true;
  renderProducts();
  grid.scrollIntoView({ behavior: "smooth", block: "start" });
});

function renderProducts() {
  const base = baseList();
  const list = applyFilters(base);
  const shelves = shelfMode() && products.length > 0;
  $("#shelves").hidden = !shelves;
  $("#products").classList.toggle("is-shelves", shelves);
  $("#showAllWrap").hidden = !shelves;
  grid.hidden = shelves;
  if (shelves) { renderShelves(); placeNew(); }
  grid.innerHTML = shelves ? "" : list.map(productCard).join("");
  $("#emptyState").hidden = shelves || list.length > 0;
  // قسم لسه مفيهوش منتجات خالص (مش فلتر أو بحث)
  const soonCat = !list.length && filter !== "all" && !useOf(filter) && !shopProducts().some((p) => p.cat === filter);
  $("#emptyText").textContent = !catalogLoaded && !products.length ? "⏳ جاري تحميل المنتجات…" : catalogFailed && !products.length ? "📡 مقدرناش نحمّل المنتجات — اتأكد من النت وجرّب تاني" : soonCat ? `📦 قسم ${categoryLabel(filter)} هينزل فيه منتجات قريب جداً — تابعنا!` : "لا توجد منتجات مطابقة لبحثك 🔍";
  const count = activeFilterCount();
  $("#filterCount").hidden = !count;
  $("#filterCount").textContent = num(count);
  const use = useOf(filter);
  $("#filterResult").innerHTML = shelves ? "" : `${pickIds ? "<b>اختيارات السيرش الذكي</b> · " : ""}${use ? `<b>${use.icon} ${use.title}</b> · ` : ""}<span>${itemsTxt(list.length)}</span>`;
  $$("[data-clear-filters]").forEach((b) => { b.hidden = !count; });
  renderFilterPanel(base);
}

$("#filterToggle").addEventListener("click", () => {
  const panel = $("#filterPanel");
  panel.hidden = !panel.hidden;
  $("#filterToggle").setAttribute("aria-expanded", String(!panel.hidden));
  $("#filterToggle").classList.toggle("active", !panel.hidden);
});
$("#sortSel").addEventListener("change", (e) => { filters.sort = e.target.value; renderProducts(); });
if (filters.sort) $("#sortSel").value = filters.sort;
$("#filterPanel").addEventListener("change", (e) => {
  const t = e.target;
  if (t.dataset.facet) filters[t.dataset.facet][t.checked ? "add" : "delete"](t.value);
  else if (t.id === "fpStock") filters.inStockOnly = t.checked;
  else if (t.id === "fpSale") filters.onSale = t.checked;
  else return;
  renderProducts();
});
let priceTimer = null;
$("#filterPanel").addEventListener("input", (e) => {
  if (e.target.id !== "fpMin" && e.target.id !== "fpMax") return;
  filters[e.target.id === "fpMin" ? "min" : "max"] = e.target.value.replace(/[^\d٠-٩]/g, "");
  clearTimeout(priceTimer);
  priceTimer = setTimeout(renderProducts, 350);
});
function clearFilters() {
  Object.assign(filters, { min: "", max: "", inStockOnly: false, onSale: false });
  ["brands", "ram", "storage"].forEach((k) => filters[k].clear());
}
// أي زرار بيفتح قايمة جديدة («عرض الكل»، كارت قسم، ماركة): مفيش فلتر أو بحث قديم يفضل شغال فوقه، عشان العدد المكتوب يساوي اللي بيفتح
function freshStart() {
  clearFilters();
  filters.sort = $("#sortSel").value = "";
  query = $("#searchInput").value = "";
}
document.addEventListener("click", (e) => {
  if (!e.target.closest("[data-clear-filters]")) return;
  clearFilters();
  renderProducts();
});

function setFilter(value, first = false) {
  filter = value;
  if (!first) pickIds = null;
  syncTabs();
  renderProducts();
}

$("#tabs").addEventListener("click", (e) => {
  const tab = e.target.closest(".tab");
  if (!tab) return;
  showAll = true;
  filter = tab.dataset.filter;
  pickIds = null;
  // الفلتر بيكمّل مع العميل من قسم لقسم، إلا لو مالوش ولا منتج في القسم الجديد (زي ماركة مش موجودة فيه): بيتمسح بدل صفحة فاضية
  if (activeFilterCount() && baseList().length && !applyFilters(baseList()).length) clearFilters();
  setFilter(filter);
  // النتايج بتظهر تحت الفلتر — بننزل لها عشان العميل يشوف إن القسم اتغيّر
  const target = grid.hidden || !grid.children.length ? $("#emptyState") : grid;
  const top = target.getBoundingClientRect().top;
  if (top > innerHeight * 0.6 || top < 0) {
    const header = headerSpace();
    scrollTo({ top: scrollY + $("#products .section__head").getBoundingClientRect().bottom - header - 10, behavior: "smooth" });
  }
});

// ============ الأقسام: عدد المنتجات الحقيقي في كل قسم ============
const categoryIconHtml = (k) => CATEGORY_SVG[k]
  ? `<span class="category__icon"><svg viewBox="0 0 24 24" aria-hidden="true">${CATEGORY_SVG[k][1]}</svg></span>`
  : `<span class="category__icon">${CATEGORY_ICONS[k] || "📦"}</span>`;
function renderCategories() {
  const counts = {};
  shopProducts().forEach((p) => { counts[p.cat] = (counts[p.cat] || 0) + 1; });
  // مربع صغير لكل قسم فيه منتجات: صورة منتج حقيقي من القسم + الاسم + أقل سعر. المربع = رابط حقيقي لصفحة القسم
  // (c/<قسم>.html) عشان جوجل يزحف منها، والـ JS بيعمل preventDefault وبيفلتر على الصفحة فوراً.
  const tiles = Object.entries(categories).filter(([k]) => counts[k]).sort((a, b) => counts[b[0]] - counts[a[0]]);
  $("#categoryCards").innerHTML = tiles.map(([k, label]) => {
    const list = shopProducts().filter((p) => p.cat === k);
    const live = list.filter(inStock);
    const pool = live.length ? live : list;
    const from = Math.min(...pool.map((p) => p.price));
    // أشيك منتج في القسم، ويفضّل اللي ليه صورة مقصوصة عشان تطلع بره البوستر
    const rep = [...pool].filter((p) => p.images?.length).sort((x, y) => !!cutout(y) - !!cutout(x) || y.price - x.price)[0];
    const [ca, cb, short, shortEn] = CATEGORY_POSTERS[k] || ["#4f86e8", "#1d4fae"];
    const en = typeof IS_EN !== "undefined" && IS_EN;
    return `
    <a class="cpost" data-jump="${k}" href="c/${k}.html#products" style="--pa:${ca};--pb:${cb}">
      <span class="cpost__img${rep && POSTER_PHOTOS.has(rep.id) ? " cpost__img--photo" : ""}">${rep && cutout(rep) ? `<img src="${cutout(rep)}" alt="" loading="lazy">` : rep ? `<span class="cpost__photo">${productVisual(rep)}</span>` : categoryIconHtml(k)}</span>
      <b>${(en ? shortEn : short) || label}</b><small>من ${fmt(from)}</small>
    </a>`;
  }).join("");
  const total = shopProducts().length;
  const tabIcon = (k) => `<svg class="tab__icon" viewBox="0 0 24 24" aria-hidden="true">${k === "all" ? '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>' : CATEGORY_SVG[k]?.[1] || ""}</svg>`;
  const tab = (k, label, n) => `
    <button type="button" class="tab" role="tab" data-filter="${k}" style="--tc:${k === "all" ? "#3b9bff" : CATEGORY_SVG[k]?.[0] || "#3b9bff"}">
      ${tabIcon(k)}<span>${label}</span><span class="tab__count">${num(n)}</span>
    </button>`;
  // الأقسام الفاضية مش بتظهر في الشريط (بتفضل ظاهرة "قريباً" في كروت الأقسام فوق)
  const shown = Object.entries(categories).filter(([k]) => counts[k] || k === filter);
  $("#tabs").innerHTML = `<span class="cat-bar__ink no-anim" aria-hidden="true"></span>` + tab("all", "الكل", total) + shown.map(([k, label]) => tab(k, label, counts[k] || 0)).join("");
  syncTabs(false);
}

// ============ شريط الأقسام: المؤشر اللي بيتزحلق + الأسهم + الثبات تحت الهيدر ============
const catBar = $("#catBar");
const tabsTrack = $("#tabs");
function moveInk(animate = true) {
  const ink = tabsTrack.querySelector(".cat-bar__ink");
  const t = tabsTrack.querySelector(".tab.active");
  if (!ink) return;
  ink.style.opacity = t ? "1" : "0";
  if (!t) return;
  ink.classList.toggle("no-anim", !animate);
  ink.style.width = `${t.offsetWidth}px`;
  ink.style.transform = `translateX(${t.offsetLeft}px)`;
  const color = t.style.getPropertyValue("--tc");
  ink.style.setProperty("--tc", color);
  catBar.style.setProperty("--tc", color);
  if (!animate) requestAnimationFrame(() => ink.classList.remove("no-anim"));
}
function scrollActiveTab(animate) {
  const t = tabsTrack.querySelector(".tab.active");
  if (!t || tabsTrack.scrollWidth <= tabsTrack.clientWidth) return;
  tabsTrack.scrollTo({ left: t.offsetLeft - (tabsTrack.clientWidth - t.offsetWidth) / 2, behavior: animate ? "smooth" : "instant" });
}
function updateCatArrows() {
  const over = tabsTrack.scrollWidth > tabsTrack.clientWidth + 2;
  catBar.classList.toggle("has-overflow", over);
  const max = tabsTrack.scrollWidth - tabsTrack.clientWidth;
  const pos = Math.abs(tabsTrack.scrollLeft); // في العربي scrollLeft بيبقى سالب
  catBar.querySelector(".cat-bar__arrow--start").hidden = !over || pos < 4;
  catBar.querySelector(".cat-bar__arrow--end").hidden = !over || pos > max - 4;
}
function syncTabs(animate = true) {
  $$(".tab").forEach((t) => { t.classList.toggle("active", t.dataset.filter === filter); t.setAttribute("aria-selected", String(t.dataset.filter === filter)); });
  $$("#hcats .hcat").forEach((c) => c.classList.toggle("is-on", c.dataset.jump === filter));
  moveInk(animate);
  updateCatArrows(); // الأسهم بتغيّر عرض الشريط، فلازم تظهر قبل ما نحسب المكان
  scrollActiveTab(animate);
  updateCatArrows();
}
tabsTrack.addEventListener("scroll", updateCatArrows, { passive: true });
catBar.addEventListener("click", (e) => {
  const a = e.target.closest("[data-catbar-dir]");
  if (!a) return;
  const dir = Number(a.dataset.catbarDir) * (getComputedStyle(tabsTrack).direction === "rtl" ? -1 : 1);
  tabsTrack.scrollBy({ left: dir * tabsTrack.clientWidth * 0.7, behavior: "smooth" });
});
// ارتفاع الهيدر الحقيقي (بيختلف بين الموبايل والكمبيوتر) عشان الشريط يثبت تحته بالظبط
function syncHeaderHeight() { document.documentElement.style.setProperty("--hdr", `${headerSpace()}px`); }
syncHeaderHeight();
addEventListener("resize", () => { syncHeaderHeight(); moveInk(false); updateCatArrows(); }, { passive: true });
document.fonts?.ready.then(() => moveInk(false));
// المؤشر لازم يفضل فوق التاب بالظبط: عرض التاب بيتغير لما خط الأرقام يحمّل متأخر أو العدد يتحدّث،
// ومكانه بيتزحزح لما أسهم الشريط تظهر أو تختفي (عرض الشريط نفسه بيتغير)
if ("ResizeObserver" in window) {
  const tabSizes = new ResizeObserver(() => moveInk(false));
  const watch = () => { tabSizes.disconnect(); tabSizes.observe(tabsTrack); tabsTrack.querySelectorAll(".tab").forEach((t) => tabSizes.observe(t)); };
  new MutationObserver(watch).observe(tabsTrack, { childList: true });
  watch();
}
// لما الشريط يثبت فوق بياخد شكل أوضح
addEventListener("scroll", () => {
  const stuck = catBar.getBoundingClientRect().top <= parseFloat(getComputedStyle(catBar).top) + 1 && scrollY > 200;
  catBar.classList.toggle("is-stuck", stuck);
}, { passive: true });
renderCategories();
document.addEventListener("productschange", renderCategories);

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-filter].category, [data-jump]");
  if (!el) return;
  e.preventDefault();
  showAll = true;
  freshStart();
  setFilter(el.dataset.filter || el.dataset.jump);
  $("#products").scrollIntoView({ behavior: "smooth" });
});

$("#searchInput").addEventListener("input", (e) => {
  query = e.target.value;
  pickIds = null;
  if (query) setFilter("all");
  else renderProducts();
});
$(".search").addEventListener("submit", () => $("#products").scrollIntoView({ behavior: "smooth" }));

nav.addEventListener("click", (e) => {
  if (e.target.tagName !== "A" || e.target.closest(".hcats")) return;
  $$(".nav a").forEach((a) => a.classList.remove("active"));
  e.target.classList.add("active");
});

// ============ بانر العرض: الماوسات (CATEGORY_SALES في data.js) ============
const OFFER_CAT = "mice";

function renderOffer() {
  if (!$("#offerTag")) return; // بانر العرض اتشال من الرئيسية v2
  const pct = categorySale(OFFER_CAT);
  const list = shopProducts().filter((p) => p.cat === OFFER_CAT && inStock(p));
  // لو فيه خصم على القسم (CATEGORY_SALES) البانر بيعلن عنه، ولو مفيش بيفضل بانر عادي للإيربودز
  $("#offerTag").hidden = !pct;
  if (pct) {
    $("#offerTag").textContent = `-${num(pct)}%`;
    $("#offerPill").textContent = "🖱️ عرض GTECH MASR على الماوسات";
    $("#offerTitle").innerHTML = `خصم <span class="gradient-text">${num(pct)}%</span> على أي ماوس<br />في المتجر`;
  }
  if (!list.length) { $("#offerPrice").hidden = true; return; }
  const cheapest = list.reduce((a, b) => (b.price < a.price ? b : a));
  $("#offerPrice").hidden = false;
  $("#offerPrice").innerHTML = `<small>تبدأ من</small> <b>${fmt(cheapest.price)}</b>${cheapest.old ? ` <del>${fmt(cheapest.old)}</del>` : ""}`;
}
renderOffer();
document.addEventListener("productschange", renderOffer);
document.addEventListener("catalogloaded", renderOffer);

// ============ «معاك كام؟»: محفظة فيها كروت الميزانيات، ومنتجات الكارت المختار بتتفرش جنبها ============
// العروض: أكبر خصم الأول. الميزانية: أغلى حاجة تحت الرقم الأول، ومن كل قسم حاجة عشان الاختيار يبان متنوع
let quickMax = "2500";
let quickTouched = false; // العميل اختار كارت بنفسه؟
const FAN_MAX = 8; // الكمبيوتر بيعرض 4 (CSS) والموبايل بيسحب الباقي
// في صفحة قسم (c/mice.html) المحفظة بتعرض منتجات القسم ده بس
const QUICK_CAT = document.documentElement.dataset.cat || params.get("cat") || "";
function quickList(max = quickMax) {
  const live = shopProducts().filter((p) => inStock(p) && (!QUICK_CAT || p.cat === QUICK_CAT));
  if (max) return live.filter((p) => p.price <= Number(max)).sort((a, b) => b.price - a.price);
  return live.filter((p) => discount(p) > 0).sort((a, b) => discount(b) - discount(a));
}
function varied(list) {
  const cats = new Set();
  const first = list.filter((p) => !cats.has(p.cat) && cats.add(p.cat));
  return [...first, ...list.filter((p) => !first.includes(p))];
}
function renderQuick() {
  const row = $("#quickRow");
  if (!row) return;
  if (!products.length) { row.innerHTML = ""; $("#quick").hidden = catalogFailed; return; }
  const cards = [...$$("#quickChips [data-quick]")];
  // كارت مفيهوش منتجات (زي «لحد 500» في صفحة الأجهزة) مابيظهرش
  cards.forEach((c) => {
    const n = quickList(c.dataset.quick).length;
    c.hidden = !n;
    c.querySelector("small").textContent = itemsTxt(n);
  });
  const usable = cards.filter((c) => !c.hidden);
  $("#quick").hidden = !usable.length;
  if (!usable.length) return;
  if (!usable.some((c) => c.dataset.quick === quickMax) || (!quickTouched && quickList().length < 4))
    quickMax = usable.reduce((a, b) => (quickList(b.dataset.quick).length > quickList(a.dataset.quick).length ? b : a)).dataset.quick;
  const on = cards.find((c) => c.dataset.quick === quickMax);
  cards.forEach((c) => c.setAttribute("aria-pressed", String(c === on)));
  const list = quickList();
  row.style.cssText = on.style.cssText;
  row.innerHTML = varied(list).slice(0, FAN_MAX).map((p, i) => `
    <a class="fcard" href="${productUrl(p.id)}" style="--i:${i}">
      <span class="fcard__img">${cutout(p) ? `<img src="${cutout(p)}" alt="" loading="lazy">` : `<span class="fcard__photo">${productVisual(p)}</span>`}</span>
      <b dir="${NAME_DIR}">${escapeHtml(p.name)}</b>
      <span class="fcard__price">${fmt(p.price)}</span>
    </a>`).join("");
  row.scrollLeft = 0;
  $("#quickCount").textContent = `(${num(list.length)})`;
  $("#quickWa").href = waLink(quickMax ? `أهلاً GTECH MASR، معايا لحد ${fmt(Number(quickMax))} وعايز ترشيح` : "أهلاً GTECH MASR، عايز أطلب");
}
$("#quickChips")?.addEventListener("click", (e) => {
  const card = e.target.closest("[data-quick]");
  if (!card) return;
  quickMax = card.dataset.quick;
  quickTouched = true;
  renderQuick();
});
$("#quickAll")?.addEventListener("click", () => {
  showAll = true;
  if (quickMax) {
    freshStart();
    Object.assign(filters, { max: quickMax, inStockOnly: true, sort: "price-desc" });
    $("#sortSel").value = filters.sort;
    setFilter(QUICK_CAT && categories[QUICK_CAT] ? QUICK_CAT : "all");
  } else showDeals();
  $("#products").scrollIntoView({ behavior: "smooth" });
});
renderQuick();
document.addEventListener("productschange", renderQuick);
document.addEventListener("catalogloaded", renderQuick);

// ============ تسوّق حسب الاستخدام ============
// «إنت بتدوّر على إيه؟»: مخفي بطلب زياد (ديسمبر 2026) — خليها true عشان يرجع
const SHOW_USES = false;
function renderUses() {
  const box = $("#useTiles");
  if (!SHOW_USES || !box) return;
  $("#uses").hidden = false;
  const all = shopProducts();
  box.innerHTML = USES.map((u) => {
    const list = all.filter(u.test);
    if (list.length < 2) return "";
    const live = list.filter(inStock);
    const from = Math.min(...(live.length ? live : list).map((p) => p.price));
    // صور عايمة بس (من غير خلفية) عشان المربع يفضل شكله موحّد
    const pics = (live.length ? live : list).filter(floatsFor).sort((a, b) => b.price - a.price).slice(0, 2);
    return `
      <a class="use-tile" data-jump="use:${u.key}" href="#products">
        <span class="use-tile__icon" aria-hidden="true">${u.icon}</span>
        <span class="use-tile__txt"><b>${u.title}</b><small>${u.sub}</small><em>من ${fmt(from)}</em></span>
        <span class="use-tile__pics" aria-hidden="true">${pics.map((p) => `<img src="images/float/${p.id}.webp" alt="" loading="lazy">`).join("")}</span>
      </a>`;
  }).join("");
}
renderUses();
document.addEventListener("productschange", renderUses);
document.addEventListener("catalogloaded", renderUses);

// ============ المربعين اللي تحت العرض ============
// 1) عرض التطبيق (حقيقي: بيتحسب في صفحة الدفع) — 2) أرخص سعر في الماوسات والكيبوردات من المنتجات نفسها
function renderMiniOffers() {
  if (!$("#appPromo")) return;
  if (isStandalone()) {
    $("#appPromoText").textContent = "إنت فاتح من التطبيق ✅";
    $("#appPromoBtn").hidden = true;
  }
  const from = (cat) => {
    const prices = shopProducts().filter((p) => p.cat === cat && inStock(p)).map((p) => p.price);
    return prices.length ? Math.min(...prices) : 0;
  };
  const mice = from("mice"), kb = from("keyboards");
  const parts = [mice && `ماوسات من <b>${fmt(mice)}</b>`, kb && `كيبوردات من <b>${fmt(kb)}</b>`].filter(Boolean);
  if (parts.length) $("#setupPromoText").innerHTML = parts.join(" · ");
  $("#setupPromo").dataset.jump = mice || !kb ? "mice" : "keyboards";
}
renderMiniOffers();
document.addEventListener("productschange", renderMiniOffers);

if (query) {
  $("#searchInput").value = query;
  requestAnimationFrame(() => $("#products").scrollIntoView());
}

// لينك داخل على المنتجات (زي c/mice.html#products أو لينك فيديو): الأقسام اللي فوقها بتترسم بعد التحميل وبتزقّها لتحت،
// فبنفضل واقفين عند المنتجات لحد ما الصفحة تثبت أو العميل يحرّكها بنفسه
if (location.hash === "#products" && "ResizeObserver" in window) {
  const target = $("#products");
  const hold = new ResizeObserver(() => target.scrollIntoView({ behavior: "instant", block: "start" }));
  const EVENTS = ["touchstart", "pointerdown", "wheel", "keydown"];
  const stop = (e) => {
    if (e?.target?.closest?.(".modal") && !e.target.closest("a")) return; // بيقفل بوب أب، لسه مادخلش الصفحة
    hold.disconnect();
    EVENTS.forEach((n) => removeEventListener(n, stop, true));
  };
  EVENTS.forEach((n) => addEventListener(n, stop, { capture: true, passive: true }));
  hold.observe(document.querySelector("main"));
  setTimeout(stop, 8000);
}

document.addEventListener("productschange", renderProducts);

reveal(".section__head, .offer, .mini-offer, .newsletter, .feature");
setFilter(filter, true);

// ============ شريط تتبع الطلب ============
// بيظهر للعميل اللي داخل وعنده طلب شغال، وبيتحدث لوحده لما حالته تتغير
const DISMISSED_KEY = "gtech-strip-dismissed"; // { orderId: الحالة اللي اتقفل عليها }
const RECENT_MS = 2 * 86400000; // الطلب اللي اتوصّل أو اتلغى بيفضل ظاهر يومين
let stopStrip = () => {};
let stripNotify = statusChangeNotifier();

function isActive(o) {
  if (["new", "confirmed", "shipped"].includes(o.status)) return true;
  return Date.now() - new Date(o.updatedAt || o.createdAt) < RECENT_MS;
}

function startOrderStrip() {
  stopStrip();
  stripNotify = statusChangeNotifier();
  $("#orderStrip").hidden = true;
  if (!user || !store.get(HAS_ORDERS_KEY, false)) return;
  stopStrip = watchMyOrders(myOrdersPhone(), renderOrderStrip, (err) => console.warn("order strip", err));
}

function renderOrderStrip(list) {
  const orders = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  stripNotify(orders);
  const dismissed = store.get(DISMISSED_KEY, {});
  const active = orders.filter((o) => isActive(o) && dismissed[o.id] !== o.status);
  const strip = $("#orderStrip");
  if (!active.length) return (strip.hidden = true);

  const o = active[0];
  const more = active.length - 1;
  strip.hidden = false;
  strip.innerHTML = `
    <div class="container order-strip__inner status-${o.status}">
      <div class="order-strip__info">
        <small>طلبك <b class="mono">${escapeHtml(o.id)}</b> · ${fmt(o.totals.total)}</small>
        <div class="order-strip__status">${trackPill(o.status)}</div>
        <p>${STATUS_HINTS[o.status]}</p>
      </div>
      <div class="order-strip__track">${trackBar(o.status)}</div>
      <div class="order-strip__actions">
        <a href="myorders.html" class="btn btn--primary btn--sm">تفاصيل الطلب${more ? ` <span class="order-strip__more">+${num(more)}</span>` : ""}</a>
        <button class="icon-btn order-strip__close" data-dismiss="${escapeHtml(o.id)}" data-status="${o.status}" aria-label="إخفاء">✕</button>
      </div>
    </div>`;
}

$("#orderStrip").addEventListener("click", (e) => {
  const b = e.target.closest("[data-dismiss]");
  if (!b) {
    if (e.target.closest(".order-strip__info")) location.href = "myorders.html";
    return;
  }
  // بيتخفى لحد ما حالة الطلب تتغير
  const dismissed = store.get(DISMISSED_KEY, {});
  dismissed[b.dataset.dismiss] = b.dataset.status;
  store.set(DISMISSED_KEY, dismissed);
  startOrderStrip();
});

document.addEventListener("userchange", startOrderStrip);
startOrderStrip();

// ============ زوار إعلان تيك توك ============
// الإعلان بيقول "سيت أب الجيمنج اللاسلكي كامل، اختار اللي يناسبك" ولينكه على الرئيسية،
// فاللي جاي منه بيلاقي منتجات الإعلان نفسها أول حاجة بدل ما يدوّر عليها
// G309 أول واحد عشان الإعلان الممول عليه هو، وبعده G305 بتاع فيديو "رأيي بصراحة"
const TIKTOK_PICKS = [18, 27, 19, 49]; // G309 · G305 · Pulsefire Fuse · Cloud II Core
// لينك إعلان بيحدد منتجه: gtechmasr.com/?ad=99&utm_source=tiktok ← المنتج ده فوق، وتحته الرئيسية كلها
const AD_PICKS = (() => {
  try {
    const q = params.get("ad");
    if (q) sessionStorage.setItem("gtech-tt-ad", q);
    return (sessionStorage.getItem("gtech-tt-ad") || "").split(",").map((x) => Number(toLatinDigits(x))).filter(Boolean);
  } catch { return []; }
})();
const fromTikTok = (() => {
  try {
    if (detectSource() === "tiktok") sessionStorage.setItem("gtech-tt-land", "1");
    return sessionStorage.getItem("gtech-tt-land") === "1";
  } catch { return false; }
})();

function renderTikTokLanding() {
  const box = $("#ttLand");
  if (!box || !fromTikTok) return;
  const items = (AD_PICKS.length ? AD_PICKS : TIKTOK_PICKS).map((id) => shopProducts().find((p) => p.id === id)).filter((p) => p && inStock(p));
  box.hidden = !items.length;
  if (!items.length) return;
  box.innerHTML = `
    <div class="container">
      <div class="tt-land__head">
        <span class="tt-land__eyebrow">🎬 من تيك توك</span>
        <h2 id="ttLandTitle">${AD_PICKS.length ? "اللي شفته في الفيديو 👇" : "من فيديوهاتنا على تيك توك 👇"}</h2>
        <p>${AD_PICKS.length ? "وتحت هتلاقي كل منتجاتنا" : "اختار اللي يناسبك"} · الدفع عند الاستلام · توصيل القاهرة والجيزة</p>
      </div>
      <div class="tt-land__grid ${items.length === 1 ? "tt-land__grid--one" : ""}">${items.map((p) => {
        const off = discount(p);
        return `
        <article class="tt-card" style="--cc:${CATEGORY_COLORS[p.cat] || "#0a84ff"}">
          <a class="tt-card__img" href="${productUrl(p.id)}" aria-label="${escapeHtml(p.name)}">
            ${floatsFor(p) ? `<img src="images/float/${p.id}.webp" alt="${escapeHtml(p.name)}">` : productVisual(p)}
            ${off ? `<em class="tt-card__off" dir="ltr">-${num(off)}%</em>` : ""}
          </a>
          <small>${escapeHtml(p.brand)}</small>
          <h3><a href="${productUrl(p.id)}">${escapeHtml(p.name)}</a></h3>
          ${p.highlights?.[0] ? `<p class="tt-card__hl">${escapeHtml(p.highlights[0])}</p>` : ""}
          <div class="tt-card__price"><b>${fmt(p.price)}</b>${p.old ? `<s>${fmt(p.old)}</s>` : ""}</div>
          <div class="tt-card__cta"><button type="button" class="btn btn--primary" data-add="${p.id}">🛒 أضف للسلة</button><a class="btn btn--ghost" href="${productUrl(p.id)}">التفاصيل</a></div>
        </article>`;
      }).join("")}</div>
    </div>`;
}
document.addEventListener("productschange", renderTikTokLanding);
document.addEventListener("catalogloaded", renderTikTokLanding);
renderTikTokLanding();

// ============ البانر الرئيسي: بوستر ملوّن ============
// بوستر لكل قسم: لونه (a فاتح ورا المنتج، b غامق ورا الكلام)، واسم القسم ضخم، وجملة. السعر من المتجر على طول.
// id: المنتج وصورته المقصوصة في images/hero/<id>.webp. لو خلص، بيدخل مكانه أغلى منتج متاح من نفس القسم ليه صورة في images/float،
// ومعاه الجملة العامة (any) بدل جملة المنتج. لو مفيش، البوستر بيتشال لحد ما المنتج يرجع.
const HERO_POSTERS = [
  { cat: "audio", id: 51, name: "Razer Kraken Kitty V2", a: "#a284ff", b: "#5b35d6", word: ["سماعات", "Headsets"], title: ["البسها", "ونوّر الأوضة"], en: ["Put it on,", "light up the room"], any: ["اسمع", "كل خطوة"], anyEn: ["Hear", "every step"] },
  { cat: "mice", id: 68, name: "Logitech G502 HERO", a: "#2cc98a", b: "#0b7a4f", word: ["ماوسات", "Mice"], title: ["ظبّط وزنه", "بإيدك"], en: ["Tune its weight", "your way"], any: ["سيطر", "على اللعبة"], anyEn: ["Control", "the game"] },
  { cat: "controllers", id: 82, name: "COUGAR K22", a: "#ff9a3d", b: "#b9480c", word: ["دراعات", "Controllers"], title: ["الوحش", "صاحي"], en: ["The beast", "is awake"], any: ["امسك", "اللعبة صح"], anyEn: ["Get a grip", "on the game"] },
  { cat: "keyboards", id: 29, name: "Attack Shark M86", a: "#5f9bff", b: "#1f4fc4", word: ["كيبوردات", "Keyboards"], title: ["مكتبك", "محتاج لون"], en: ["Your desk", "needs color"], any: ["اكتب والعب", "على مزاجك"], anyEn: ["Type and play", "your way"] },
  { cat: "earphones", id: 75, name: "soundcore R60i NC", a: "#ff7ab8", b: "#b02673", word: ["إيربودز", "Earbuds"], title: ["هسسس…", "اعزل الدوشة"], en: ["Shhh…", "block the noise"], any: ["مزيكتك", "في ودنك"], anyEn: ["Your music,", "in your ears"] },
  { cat: "speakers", id: 109, name: "JBL Clip 5", a: "#25c9b8", b: "#0b6f67", word: ["سبيكرات", "Speakers"], title: ["ماتخافش عليه", "من المية"], en: ["Never mind", "the water"], any: ["علّي الصوت", "في أي مكان"], anyEn: ["Turn it up", "anywhere"] },
];
const POSTER_MS = 5200;
let posters = [], posterIndex = 0, posterTimer = null, posterPaused = false, posterSig = "";

function renderPosters() {
  if (!$("#heroPoster")) return;
  const en = typeof IS_EN !== "undefined" && IS_EN;
  const live = shopProducts().filter(inStock);
  const next = HERO_POSTERS.map((h) => {
    const own = live.find((p) => p.id === h.id);
    const p = own || live.filter((x) => x.cat === h.cat && floatsFor(x)).sort((x, y) => y.price - x.price)[0];
    return p && { ...h, p, img: own ? `images/hero/${h.id}.webp` : `images/float/${p.id}.webp`, label: own ? h.name : p.name, dir: own ? "ltr" : "auto", lines: own ? (en ? h.en : h.title) : en ? h.anyEn : h.any, big: h.word[en ? 1 : 0] };
  }).filter(Boolean);
  const sig = next.map((x) => `${x.p.id}:${x.p.price}`).join("|");
  if (!next.length || sig === posterSig) return;
  posterSig = sig;
  posters = next;
  $("#hpBgs").innerHTML = posters.map((x) => `<i class="hp__bg" style="--pa:${x.a};--pb:${x.b}"></i>`).join("");
  $("#hpImgs").innerHTML = posters.map((x, i) => `<img class="hp__img" src="${x.img}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join("");
  $("#hpDots").innerHTML = posters.map((x, i) => `<button type="button" class="hp__dot" data-poster="${i}" aria-label="${x.big}" style="--dc:${x.a}"></button>`).join("");
  showPoster(Math.min(posterIndex, posters.length - 1));
}

function showPoster(i) {
  if (!posters.length) return;
  posterIndex = (i + posters.length) % posters.length;
  const x = posters[posterIndex], card = $("#heroPoster"), copy = $("#hpCopy");
  card.style.setProperty("--pa", x.a);
  card.style.setProperty("--pb", x.b);
  [".hp__bg", ".hp__img"].forEach((s) => card.querySelectorAll(s).forEach((el, n) => el.classList.toggle("is-active", n === posterIndex)));
  card.querySelectorAll(".hp__dot").forEach((d, n) => d.setAttribute("aria-pressed", n === posterIndex));
  $("#hpWord").textContent = x.big;
  $("#hpName").textContent = x.label;
  $("#hpName").dir = x.dir;
  $("#hpTitleLines").innerHTML = x.lines.map((l) => `<span>${escapeHtml(l)}</span>`).join("");
  $("#hpPrice").textContent = fmt(x.p.price);
  $("#hpBuy").href = productUrl(x.p.id);
  copy.classList.remove("is-in"); void copy.offsetWidth; copy.classList.add("is-in");
  clearTimeout(posterTimer);
  if (!posterPaused && !document.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches) posterTimer = setTimeout(() => showPoster(posterIndex + 1), POSTER_MS);
}
{
  const card = $("#heroPoster");
  const pause = () => { posterPaused = true; clearTimeout(posterTimer); };
  const resume = () => { posterPaused = false; clearTimeout(posterTimer); posterTimer = setTimeout(() => showPoster(posterIndex + 1), POSTER_MS); };
  card?.addEventListener("click", (e) => { const d = e.target.closest("[data-poster]"); if (d) showPoster(+d.dataset.poster); });
  card?.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") pause(); });
  card?.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") resume(); });
  card?.addEventListener("focusin", pause);
  card?.addEventListener("focusout", resume);
  // سحب بالصباع على الموبايل
  let x0 = null;
  card?.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  card?.addEventListener("touchend", (e) => {
    const dx = x0 === null ? 0 : e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 40) showPoster(posterIndex + (dx > 0 ? 1 : -1) * (document.dir === "ltr" ? -1 : 1));
  }, { passive: true });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !posterPaused) showPoster(posterIndex); });
}

document.addEventListener("productschange", renderPosters);
document.addEventListener("catalogloaded", renderPosters);
renderPosters();

// لو تحميل المنتجات فشل (من غير ما تتغير) نحدّث الرسالة بدل "جاري التحميل"
document.addEventListener("catalogloaded", () => { renderProducts(); renderCategories(); renderMiniOffers(); });

// ============ شريط الماركات: الماركات اللي في المتجر فعلاً ============
// بالترتيب حسب عدد المنتجات، والضغط على أي ماركة بيفلتر المنتجات بيها
function renderBrands() {
  if (!$("#brandsTrack")) return;
  const counts = {};
  shopProducts().forEach((p) => { const b = String(p.brand || "").trim().toUpperCase(); if (b) counts[b] = (counts[b] || 0) + 1; });
  const list = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  if (list.length < 3) return;
  const item = (b, dup) => `<button type="button" class="brands__item" data-brand="${escapeHtml(b)}" ${dup ? 'aria-hidden="true" tabindex="-1"' : ""}>${escapeHtml(b)}</button>`;
  // نسختين ورا بعض عشان الحركة تلف من غير ما تقطع
  $("#brandsTrack").innerHTML = list.map((b) => item(b)).join("") + list.map((b) => item(b, true)).join("");
}
renderBrands();
document.addEventListener("productschange", renderBrands);
document.addEventListener("catalogloaded", renderBrands);

$("#brandsTrack")?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-brand]");
  if (!b) return;
  freshStart();
  filters.brands.add(b.dataset.brand);
  showAll = true;
  setFilter("all");
  $("#products").scrollIntoView({ behavior: "smooth" });
});
