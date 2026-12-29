// ============ المنتجات (الكتالوج) ============
// المنتجات بتتقري من Firestore (اللي صاحب المتجر بيعدّلها من لوحة التحكم).
// - أول ما الصفحة تفتح بنعرض آخر نسخة محفوظة في المتصفح عشان السرعة
// - وبعدين بنجيب أحدث نسخة، ولو فيه تغيير الصفحة بتتحدث لوحدها (حدث productschange)
// - لو لسه مفيش منتجات في Firestore بنستخدم المنتجات الافتراضية اللي في data.js
//
// الصور: إما مسار عادي (images/1-1.jpg) أو "fs:<id>" = صورة مرفوعة ومتخزنة في Firestore

const CATALOG_CACHE = "gtech-catalog";
const LOCAL_PRODUCTS = "gtech-products-local"; // الوضع التجريبي من غير Firebase
const LOCAL_IMAGES = "gtech-product-images-local";

const CATEGORY_TINTS = {
  storage: "rgba(224,177,90,.22)", keyboards: "rgba(111,156,242,.3)", mice: "rgba(79,191,143,.24)",
  audio: "rgba(164,147,232,.3)", earphones: "rgba(217,120,168,.26)", speakers: "rgba(76,195,181,.26)", monitors: "rgba(111,192,224,.3)", gpus: "rgba(232,112,127,.26)", pcparts: "rgba(183,192,208,.24)", controllers: "rgba(229,154,82,.26)", consoles: "rgba(143,151,230,.28)", games: "rgba(207,139,224,.26)", bundles: "rgba(240,138,93,.26)",
};
// لون كل قسم (أيقونات الأقسام وإضاءة كروت المنتجات)
const CATEGORY_COLORS = { storage: "#e0b15a", keyboards: "#6f9cf2", mice: "#4fbf8f", audio: "#a493e8", earphones: "#d978a8", speakers: "#4cc3b5", monitors: "#6fc0e0", gpus: "#e8707f", pcparts: "#b7c0d0", controllers: "#e59a52", consoles: "#8f97e6", games: "#cf8be0", accessories: "#a9c766", bundles: "#f08a5d" };
// أيقونات SVG بنفس الستايل ولون لكل قسم (بدل الإيموجي اللي شكله بيختلف من جهاز للتاني)
const CATEGORY_SVG = {
  storage: ["#fbbf24", '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7 9h10M7 15h5"/><circle cx="16.5" cy="15" r="1.2"/>'],
  keyboards: ["#3b9bff", '<rect x="2" y="6" width="20" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9.5 14h5"/>'],
  mice: ["#22c55e", '<rect x="6" y="2.5" width="12" height="19" rx="6"/><path d="M12 2.5v6.5M6 9h12"/>'],
  audio: ["#a78bfa", '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="2.5" y="14" width="5" height="7" rx="2"/><rect x="16.5" y="14" width="5" height="7" rx="2"/>'],
  earphones: ["#ec4899", '<circle cx="7" cy="8" r="3.5"/><path d="M9.2 10.8 10.5 20"/><circle cx="17" cy="8" r="3.5"/><path d="M14.8 10.8 13.5 20"/>'],
  monitors: ["#00d4ff", '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'],
  gpus: ["#ff4d6d", '<rect x="2" y="6" width="20" height="11" rx="2"/><circle cx="8.5" cy="11.5" r="2.8"/><circle cx="15.5" cy="11.5" r="2.8"/><path d="M5 17v2.5M9 17v2.5M13 17v2.5"/>'],
  pcparts: ["#cbd5e1", '<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5" rx=".8"/><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>'],
  speakers: ["#2dd4bf", '<rect x="6" y="2.5" width="12" height="19" rx="3"/><circle cx="12" cy="14.5" r="3.5"/><circle cx="12" cy="7" r="1.3"/>'],
  controllers: ["#ff9f0a", '<path d="M6.5 7.5h11a4 4 0 0 1 3.9 3.1l1 4.6a2.6 2.6 0 0 1-4.5 2.2L16 15.5H8l-1.9 1.9a2.6 2.6 0 0 1-4.5-2.2l1-4.6a4 4 0 0 1 3.9-3.1z"/><path d="M7.5 10.5v3M6 12h3"/><path d="M15.5 11h.01M17.5 13h.01"/>'],
  consoles: ["#818cf8", '<path d="M9 2.5h6l1.5 1.5v15.5L15 21H9l-1.5-1.5V4z"/><path d="M9.5 7.5l5-2"/><path d="M7 21.5h10"/>'],
  games: ["#e879f9", '<rect x="5" y="2.5" width="14" height="19" rx="2"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>'],
  accessories: ["#a3e635", '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'],
};
const CATEGORY_ICONS = { storage: "💾", keyboards: "⌨️", mice: "🖱️", audio: "🎧", earphones: "🎵", speakers: "🔊", monitors: "🖥️", gpus: "🎮", pcparts: "🧩", controllers: "🕹️", consoles: "🎮", games: "💿", accessories: "✨", bundles: "🎁" };

// المنتجات القديمة (قبل الأقسام الجديدة) بيتعرف قسمها من اسمها لحد ما تتعدّل من اللوحة
const CATEGORY_GUESS = [
  ["controllers", /دراع|ذراع|يد تحكم|controller|gamepad|جيم ?باد/i],
  ["speakers", /سبيكر|سماعة (?:محمولة|بلوتوث محمولة)|speaker|soundbar|ساوند ?بار/i],
  ["mice", /ماوس|mouse/i], ["keyboards", /كيبورد|keyboard/i], ["gpus", /كارت شاشة|كروت شاشة|rtx|gtx|radeon|graphics card/i],
  ["monitors", /شاشة|شاشه|monitor/i], ["storage", /هارد|ssd|hdd|nvme|فلاشة|flash/i],
  ["earphones", /إيربودز|ايربودز|إيربدز|earbud|earphone|airpods|buds|tws|in-ear|سماعة (?:سلك|أذن|اذن|بلوتوث)/i],
  ["audio", /سماع|headset|headphone/i],
];
// الباقات والباندلات (الاسم بيبدأ بـ «باقة» أو «باندل») ليها قسم لوحدها «باندل»، مهما كان قسمها في اللوحة
const BUNDLE_NAME = /^(?:باقة|باندل)\s/;
function productCategory(p) {
  if (BUNDLE_NAME.test(String(p.name || "").trim()) && categories.bundles) return "bundles";
  if (categories[p.cat]) return p.cat;
  const text = `${p.name || ""} ${p.specs?.["النوع"] || ""}`;
  return CATEGORY_GUESS.find(([, re]) => re.test(text))?.[0] || p.cat || "";
}
const categoryLabel = (cat) => categories[cat] || "منتجات";

const discount = (p) => (p.old ? Math.round((1 - p.price / p.old) * 100) : 0);
const isForSale = (p) => p.active !== false;
const inStock = (p) => (p.stock ?? 1) > 0;
const shopProducts = () => products.filter(isForSale);

// ============ الحجز المسبق («احجزه وإحنا نجيبهولك») ============
// المنتج الخلصان اللي صاحب المتجر فتحه للحجز من اللوحة (قسم «الحجز المسبق»): preorder = { on, days, pct }
//   days = أقصى عدد أيام لحد ما يوصل للعميل من ساعة ما العربون يوصل، pct = نسبة العربون من سعر المنتج
// أول ما المخزون يرجع أكبر من صفر، المنتج بيتباع عادي والحجز بيختفي لوحده.
const canReserve = (p) => !!p && isForSale(p) && !inStock(p) && !p.bundle && p.preorder?.on === true && p.preorder.days > 0 && p.preorder.pct > 0 && p.preorder.pct <= 100;
// العربون مقرّب لفوق لأقرب 10 جنيه
const reserveDeposit = (p, qty = 1) => Math.min(p.price * qty, Math.ceil((p.price * qty * p.preorder.pct) / 1000) * 10);
const RESERVE_MAX = 3; // أقصى كمية في الحجز الواحد
const daysTxt = (n) => (n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n <= 10 ? `${num(n)} أيام` : `${num(n)} يوم`);

// ============ البحث: نفس المنطق في اقتراحات الهيدر وفي قايمة المنتجات ============
// كل كلمة بيكتبها العميل لازم تكون موجودة (بأي ترتيب) في الاسم أو الماركة أو القسم، ومن غير حساسية للهمزات والتاء المربوطة
const searchNorm = (s) => String(s || "").toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[\u064B-\u0652ـ]/g, "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
const SEARCH_ALIASES = [[/^(هيدفون|هدفون|هيد فون|headset|headphones?)$/, "سماع"], [/^(سماعه|سماعات)$/, "سماع"], [/^(كونترولر|controller|دراعات)$/, "دراع"], [/^(ايربودز|اير|earbuds?|airpods?)$/, "ايربودز"], [/^(كيبوردات|keyboards?|لوحه)$/, "كيبورد"], [/^(ماوسات|mouse|mice|موس)$/, "ماوس"], [/^(هاردات|hard|hdd)$/, "هارد"], [/^(speakers?|سبيكرات)$/, "سبيكر"], [/^(مايكات|microphone|mic|ميكروفون)$/, "مايك"],
  // الكلمة نفسها أو معناها (أسماء زي "Red Switch" مكتوبة إنجليزي)
  [/^(wireless|وايرلس)$/, ["wireless", "لاسلك"]], [/^white$/, ["white", "ابيض"]], [/^black$/, ["black", "اسود"]], [/^red$/, ["red ", "احمر"]], [/^blue$/, ["blue", "ازرق"]], [/^pink$/, ["pink", "بينك"]], [/^mechanical$/, ["mechanical", "ميكانيكال"]], [/^bluetooth$/, ["bluetooth", "بلوتوث"]]];
// أسماء تانية بيكتبها الناس لنفس الحاجة
const SEARCH_MORE = [[/بلايستيشن 5/, "ps5 ps 5"], [/بلايستيشن 4/, "ps4 ps 4"], [/بلايستيشن/, "playstation بلاي ستيشن"], [/gta vi/, "gta 6 gta6 جي تي ايه جاتا"], [/اكس بوكس/, "xbox"]];
// نفس الماركة بكذا كتابة («لوجيتيك»، «ريدراغون»، «رايزر») ← الكتابة اللي في أسماء المنتجات. بيستخدمها السيرش اللي فوق والسيرش الذكي (ask.js)
const BRAND_SPELLINGS = [[/^(لوجي?تي?[كش]|logite[ck]|logtech)$/, "لوجيتك"], [/^(ريد|رد)را[جغق]و?ن$/, "ريدراجون"], [/^ر(ا|ي|اي)ز[اي]?ر$/, "ريزر"], [/^ها?يبر ?ا?كس$/, "هايبر اكس"],
  [/^(ا?ونيك[وا]ما)$/, "اونيكوما"], [/^اورا?ي?مو$/, "اورايمو"], [/^س(ا|او)?وند ?كور$/, "ساوندكور"], [/^(اتك|اتاك)$/, "اتاك"], [/^فانتي?ك$/, "فانتك"], [/^(هافت|هفيت)$/, "هافيت"], [/^(اولا|اولي|عولا)$/, "aula"],
  [/^(جيم|جايم)سي?ر$/, "جيمسير"], [/^(بلادي|بلودى)$/, "بلودي"], [/^كروشيال$/, "كروشال"], [/^(سيجت|سيجايت)$/, "سيجيت"], [/^سامسونغ$/, "سامسونج"], [/^كو[جغ]ا?ر$/, "كوجر"], [/^[اع]سوس$/, "asus"], [/^و[اي]*سترن$/, "western"]];
const brandWord = (w) => BRAND_SPELLINGS.find(([re]) => re.test(w))?.[1] || w;
const PS4_RE = /PS ?4|بلايستيشن 4/i; // سماعات مكتوب في مواصفاتها إنها بتشتغل على PS4
const searchHay = (p) => {
  const en = typeof IS_EN !== "undefined" && IS_EN && typeof tr === "function" ? `${tr(p.name)} ${tr(categories[p.cat] || "")}` : "";
  const hay = searchNorm(`${p.name} ${p.brand || ""} ${categories[p.cat] || ""} ${en}`);
  return `${hay} ${SEARCH_MORE.filter(([re]) => re.test(hay)).map((x) => x[1]).join(" ")} ${PS4_RE.test(`${Object.values(p.specs || {}).join(" ")} ${(p.highlights || []).join(" ")}`) ? "ps4 ps 4 بلايستيشن 4 " : ""}`;
};
function productMatcher(query) {
  const words = searchNorm(query).replace(/جي بي ال/g, "jbl").split(/\s+/).filter(Boolean).map(brandWord).map((w) => SEARCH_ALIASES.find(([re]) => re.test(w))?.[1] || w);
  return (p) => { if (!words.length) return true; const hay = searchHay(p); return words.every((w) => (Array.isArray(w) ? w.some((x) => hay.includes(x)) : hay.includes(w))); };
}
// الخصم بيتكتب بالجنيه ("وفّر 350 ج.م") مش بالنسبة: أوضح للعميل وأصدق من نسبة كبيرة
const productTag = (p) => p.tag || (discount(p) ? (typeof IS_EN !== "undefined" && IS_EN ? `Save ${num(p.old - p.price)} EGP` : `وفّر ${num(p.old - p.price)} ج.م`) : "");

// بيكمّل أي بيانات ناقصة عشان باقي الموقع يشتغل من غير مشاكل
// عرض القسم (CATEGORY_SALES في data.js) بيتطبق على المتجر بس — اللوحة لازم تشوف وتحفظ السعر الأصلي
const IN_ADMIN = /\/admin\//.test(location.pathname);
const categorySale = (cat) => (IN_ADMIN ? 0 : Number(CATEGORY_SALES[cat]) || 0);
function applyCategorySale(p) {
  const pct = categorySale(p.cat);
  if (!pct || !(p.price > 0)) return p;
  return { ...p, price: Math.round(p.price * (1 - pct / 100)), old: p.price, tag: `-${pct}%`, sale: pct };
}

// عرض بعداد (PRODUCT_DEALS في data.js): قبل "until" السعر زي اللوحة + عداد، وبعده السعر بيبقى "after".
// بيتطبق بس لو سعر اللوحة لسه = سعر العرض (لو اتغيّر من اللوحة، اللوحة هي اللي بتمشي). المتجر بس، مش اللوحة.
function applyDeal(p) {
  const { dealUntil, dealAfter, ...q } = p;
  const d = !IN_ADMIN && typeof PRODUCT_DEALS !== "undefined" && PRODUCT_DEALS[q.id];
  if (!d || q.price !== d.price) return q;
  if (Date.now() < Date.parse(d.until)) return { ...q, dealUntil: d.until, dealAfter: d.after };
  return { ...q, price: d.after, old: q.old > d.after ? q.old : null };
}

function normalizeProduct(p) {
  return applyCategorySale(applyDeal({
    brand: "", desc: "", highlights: [], options: {}, specs: {}, images: [], old: null, tag: "",
    rating: 5, reviews: 0, stock: 0, active: true,
    ...p,
    id: Number(p.id),
    cat: productCategory(p),
    icon: p.icon || CATEGORY_ICONS[productCategory(p)] || "📦",
    tint: p.tint || CATEGORY_TINTS[productCategory(p)] || "rgba(39,104,216,.3)",
  }));
}

// منتج الباقة في اللوحة (BUNDLES[].product): سعره = سعر الباقة، ومخزونه = أقل قطعة فيها، وبيتقفل لو أي قطعة خلصت أو اتخفت.
// كده المخزون الحقيقي هو بتاع القطع، والسلة بتاخد القطع نفسها (addToCart ← addBundle). المتجر بس، مش اللوحة.
function linkBundleProducts(list) {
  if (IN_ADMIN || typeof BUNDLES === "undefined") return list;
  const byId = new Map(list.map((p) => [p.id, p]));
  return list.map((p) => {
    const b = BUNDLES.find((x) => x.product === p.id);
    if (!b) return p;
    const parts = b.items.map((id) => byId.get(id));
    if (parts.some((q) => !q || q.active === false)) return { ...p, bundle: b.id, stock: 0 };
    const full = parts.reduce((s, q) => s + q.price, 0);
    const cut = b.price > 0 && b.price < full ? full - b.price : Math.round(full * (b.off || 0) / 100);
    return { ...p, bundle: b.id, price: full - cut, old: cut > 0 ? full : null, stock: Math.min(...parts.map((q) => q.stock ?? 0)) };
  });
}

function setProducts(list) {
  const next = linkBundleProducts(list.map(normalizeProduct)).sort((a, b) => a.id - b.id);
  if (JSON.stringify(next) === JSON.stringify(products)) return false;
  products = next;
  return true;
}

// ============ قراءة Firestore عن طريق REST (خفيف ومش محتاج SDK) ============
const FS_BASE = FIREBASE_CONFIG
  ? `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents`
  : null;

function fromFirestore(v) {
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("nullValue" in v) return null;
  if ("timestampValue" in v) return v.timestampValue;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(fromFirestore);
  if ("mapValue" in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, fromFirestore(x)]));
  return null;
}
const docToObject = (doc) => fromFirestore({ mapValue: { fields: doc.fields || {} } });

async function fetchRemoteProducts() {
  const res = await fetch(`${FS_BASE}/products?pageSize=300&key=${FIREBASE_CONFIG.apiKey}`);
  if (!res.ok) throw new Error("products " + res.status);
  return ((await res.json()).documents || []).map(docToObject);
}

// ============ تحميل الكتالوج ============
(function initCatalog() {
  if (USE_FIREBASE_CATALOG()) {
    const cached = store.get(CATALOG_CACHE, null);
    if (cached?.items?.length) setProducts(cached.items);
  } else {
    const local = store.get(LOCAL_PRODUCTS, null);
    if (local?.length) setProducts(local);
  }
  // المتجر الحقيقي (Firebase) مايعرضش المنتجات التجريبية أبداً، حتى لو التحميل اتأخر أو فشل
  if (products === DEFAULT_PRODUCTS) setProducts(USE_FIREBASE_CATALOG() ? [] : DEFAULT_PRODUCTS);
})();

function USE_FIREBASE_CATALOG() {
  return !!FIREBASE_CONFIG;
}

let catalogLoaded = false; // اتجابت أحدث نسخة (أو فشلت) ولا لسه
let catalogFailed = false; // مفيش نت أو Firestore مردّش
async function refreshCatalog() {
  try {
    await loadLatestCatalog();
  } finally {
    catalogLoaded = true;
    document.dispatchEvent(new Event("catalogloaded"));
  }
}

// الكتالوج المتحفظ لسه طازة (أقل من 5 دقايق) ← مش بنقرا 70 منتج من Firestore تاني مع كل صفحة
const CATALOG_FRESH_MS = 5 * 60 * 1000;
async function loadLatestCatalog() {
  let list = null;
  if (USE_FIREBASE_CATALOG()) {
    const cached = store.get(CATALOG_CACHE, null);
    if (!IN_ADMIN && cached?.items?.length && Date.now() - (cached.at || 0) < CATALOG_FRESH_MS) return;
    try {
      list = await fetchRemoteProducts();
      store.set(CATALOG_CACHE, { at: Date.now(), items: list });
    } catch (err) {
      console.warn("catalog", err);
      // Firestore مردّش (الحصة خلصت مثلاً) ← النسخة الثابتة اللي اتعملت وقت النشر (catalog.json)
      try {
        const res = await fetch("catalog.json", { cache: "no-cache" });
        if (!res.ok) throw new Error("catalog.json " + res.status);
        list = (await res.json()).items;
        // بنحفظها كنسخة قديمة (at: 0): الصفحة الجاية تبدأ بيها فالسلة ماتتمسحش وهي بتتنقل بين الصفحات،
        // وفي نفس الوقت تحاول Firestore تاني أول ما يرجع
        if (list?.length) store.set(CATALOG_CACHE, { at: 0, items: list });
      } catch (err2) {
        console.warn("catalog fallback", err2);
        catalogFailed = true;
        return;
      }
    }
  } else {
    list = store.get(LOCAL_PRODUCTS, null);
  }
  const changed = list?.length ? setProducts(list) : setProducts(USE_FIREBASE_CATALOG() ? [] : DEFAULT_PRODUCTS);
  if (changed) document.dispatchEvent(new Event("productschange"));
}

// ============ الصور المرفوعة (fs:...) ============
const TRANSPARENT = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const imageCache = new Map();

// خريطة الصور اللي اتحولت ملفات ثابتة وقت النشر (tools/build-seo.mjs ← p/img/map.json):
// الصورة بتتحمّل من GitHub Pages ومش بتبقى قراءة من Firestore (الحصة المجانية 50 ألف قراءة في اليوم)
let staticImagesJob = null;
const staticImages = () => (staticImagesJob ||= fetch("p/img/map.json", { cache: "no-cache" })
  .then((r) => (r.ok ? r.json() : {})).catch(() => ({})));

function fetchStoredImage(key) {
  if (imageCache.has(key)) return imageCache.get(key);
  const job = (async () => {
    if (!IN_ADMIN) {
      const file = (await staticImages())[key];
      if (file) return "p/img/" + file;
    }
    try {
      const hit = sessionStorage.getItem("img:" + key);
      if (hit) return hit;
    } catch {}
    let data;
    if (USE_FIREBASE_CATALOG()) {
      const res = await fetch(`${FS_BASE}/productImages/${encodeURIComponent(key)}?key=${FIREBASE_CONFIG.apiKey}`);
      if (!res.ok) throw new Error("image " + res.status);
      data = docToObject(await res.json()).data;
    } else {
      data = store.get(LOCAL_IMAGES, {})[key];
    }
    if (!data) throw new Error("missing image");
    try { sessionStorage.setItem("img:" + key, data); } catch {}
    return data;
  })();
  imageCache.set(key, job);
  job.catch(() => imageCache.delete(key));
  return job;
}

// لو أركان الصورة كلها بنفس اللون (صورة منتج على خلفية سادة) بنرجّع اللون ده،
// عشان الصورة تتعرض كاملة من غير قص حتى لو اترفعت قبل ما اللوحة تظبطها
const plainBgCache = new Map();
function detectPlainBackground(src) {
  if (plainBgCache.has(src)) return plainBgCache.get(src);
  const job = new Promise((resolve) => {
    const im = new Image();
    im.onload = () => {
      try {
        const n = 24, c = document.createElement("canvas");
        c.width = c.height = n;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(im, 0, 0, n, n);
        const d = ctx.getImageData(0, 0, n, n).data;
        const px = (x, y) => { const i = (y * n + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
        const pts = [px(0, 0), px(1, 1), px(n - 1, 0), px(n - 2, 1), px(0, n - 1), px(1, n - 2), px(n - 1, n - 1), px(n - 2, n - 2)]; // الأركان بس (السلك ممكن يوصل لنص الحافة)
        const [r, g, b] = pts[0];
        const same = pts.every(([r2, g2, b2]) => Math.abs(r2 - r) + Math.abs(g2 - g) + Math.abs(b2 - b) <= 36);
        resolve(same ? `rgb(${r},${g},${b})` : null);
      } catch {
        resolve(null);
      }
    };
    im.onerror = () => resolve(null);
    im.src = src;
  });
  plainBgCache.set(src, job);
  return job;
}

// أي <img data-fs="..."> بيظهر في الصفحة بيتحمّل لوحده
function hydrateImage(img) {
  if (img.dataset.loading) return;
  img.dataset.loading = "1";
  fetchStoredImage(img.dataset.fs)
    .then((src) => {
      // صور المنتجات على خلفية سادة (متجهزة في اللوحة) بتظهر كاملة على نفس لون خلفيتها
      const fit = /^cfit-([0-9a-f]{6})-/.exec(img.dataset.fs);
      // الكروت والسلة والقوائم بتاخد النسخة الصغيرة (p/img/t/*.webp — tools/thumbs.py)، وصورة المنتج الكبيرة بتاخد الأصلية.
      // لو المصغرة مش موجودة (صورة لسه جديدة) بنرجع للأصلية من غير ما نبيّن الإيموجي
      const full = src;
      if (src.startsWith("p/img/") && !img.classList.contains("gallery__main")) {
        src = src.replace(/^p\/img\/([^/]+)\.\w+$/, "p/img/t/$1.webp");
        img.onerror = () => { img.onerror = () => imgFallback(img); img.src = full; };
      }
      if (fit) Object.assign(img.style, { objectFit: "contain", background: "#" + fit[1] });
      else detectPlainBackground(src).then((bg) => { if (bg) Object.assign(img.style, { objectFit: "contain", background: bg }); });
      img.src = src;
      img.classList.add("is-loaded");
    })
    .catch(() => imgFallback(img));
}
function hydrateAll(root = document) {
  root.querySelectorAll?.("img[data-fs]").forEach(hydrateImage);
}
new MutationObserver((muts) => muts.forEach((m) => m.addedNodes.forEach((n) => {
  if (n.nodeType !== 1) return;
  if (n.matches("img[data-fs]")) hydrateImage(n);
  hydrateAll(n);
}))).observe(document.documentElement, { childList: true, subtree: true });

// src للصورة: مسار عادي أو صورة مرفوعة بتتحمّل بعدين
function imageAttrs(src) {
  return src?.startsWith("fs:") ? `src="${TRANSPARENT}" data-fs="${escapeHtml(src.slice(3))}"` : `src="${escapeHtml(src)}"`;
}

// صور المنتجات المرفوعة مع الريبو (images/<منتج>/<اسم>) ليها نسخة صغيرة وقت النشر: images/<منتج>/t/<اسم>.webp
// (tools/thumbs.py). الكروت والسلة بتاخدها، وصورة المنتج الكبيرة (gallery__main) بتاخد الأصلية.
const REPO_IMG_RE = /^images\/([^/]+)\/([^/]+)\.(?:jpe?g|png|webp)$/i;

// صورة المنتج: أول صورة، ولو مفيش (أو الصورة مفتحتش) بيظهر الإيموجي
function productVisual(p, src = p.images?.[0], attrs = "") {
  if (!src) return `<span ${attrs}>${p.icon}</span>`;
  const m = !attrs.includes("gallery__main") && REPO_IMG_RE.exec(src);
  if (m && m[1] !== "float") {
    return `<img src="${escapeHtml(`images/${m[1]}/t/${m[2]}.webp`)}" data-full="${escapeHtml(src)}" alt="${escapeHtml(p.name)}" loading="lazy" data-icon="${p.icon}" onerror="thumbFallback(this)" ${attrs}>`;
  }
  return `<img ${imageAttrs(src)} alt="${escapeHtml(p.name)}" loading="lazy" data-icon="${p.icon}" onerror="imgFallback(this)" ${attrs}>`;
}
// المصغرة مش موجودة (صورة لسه جديدة أو تشغيل محلي) ← الأصلية، ولو هي كمان مفتحتش ← الإيموجي
function thumbFallback(img) {
  const full = img.dataset.full;
  if (!full) return imgFallback(img);
  delete img.dataset.full;
  img.src = full;
}
function imgFallback(img) {
  const span = document.createElement("span");
  span.textContent = img.dataset.icon || "📦";
  if (img.id) span.id = img.id;
  span.className = img.className;
  img.replaceWith(span);
}

document.addEventListener("DOMContentLoaded", () => hydrateAll());
refreshCatalog();

// مدة الضمان: اللي صاحب المتجر كتبه للمنتج بس. لو الخانة فاضية مانوعدش بضمان من عندنا
// (زي صفحات جوجل في build-seo.mjs) — املاها من اللوحة
// بنظبط اللي اتكتب من غير وحدة أو بالمقلوب: «12» ← «12 شهر»، «شهر 18» ← «18 شهر» (رقم أقل من 6 من غير وحدة بيفضل زي ما هو: شهور ولا سنين؟)
const warrantyMonths = (n) => (n === 1 ? "شهر" : n === 2 ? "شهرين" : n <= 10 ? `${n} شهور` : `${n} شهر`);
const warrantyText = (p) => {
  const w = toLatinDigits(String(p.warranty || "")).trim().replace(/\s+/g, " ");
  const n = +(/^(?:(?:شهر|شهور|أشهر) )?(\d{1,2})$/.exec(w)?.[1] || 0);
  return n && (n >= 6 || /^[^\d]/.test(w)) ? warrantyMonths(n) : w;
};
// الخانة فاضية = مش عارفين، فمانقولش «من غير ضمان»: العميل يسأل
const WARRANTY_ASK = "اسألنا قبل ما تطلب";
const hasWarranty = (p) => !!warrantyText(p) && !/^(لا|بدون|مفيش|no|none|0)/i.test(warrantyText(p));

// ============ ألوان الأقسام والصور المقصوصة (كارت المنتج، بوسترات الأقسام، المحفظة...) — الصور في float-images.js ============
const floatsFor = (p) => typeof FLOAT_IMAGES !== "undefined" && p.images?.[0] === `fs:${FLOAT_IMAGES[p.id]}`;
// بوسترات الأقسام الصغيرة تحت البانر: [لون فاتح، لون غامق ورا الكلام، اسم قصير، بالإنجليزي] — نفس ألوان البانر (HERO_POSTERS)
const CATEGORY_POSTERS = {
  mice: ["#2cc98a", "#0b7a4f"], keyboards: ["#5f9bff", "#1f4fc4"], audio: ["#a284ff", "#5b35d6", "سماعات", "Headsets"], storage: ["#ffc64a", "#9c6200", "هاردات", "Storage"],
  earphones: ["#ff7ab8", "#b02673", "إيربودز", "Earbuds"], controllers: ["#ff9a3d", "#b9480c", "دراعات", "Controllers"], speakers: ["#25c9b8", "#0b6f67", "سبيكرات", "Speakers"],
  bundles: ["#ff8a65", "#bd370f", "باندل", "Bundles"], accessories: ["#b5d64a", "#58740b", "إكسسوارات", "Accessories"], pcparts: ["#a9b5cb", "#47536c", "قطع كمبيوتر", "PC parts"],
  consoles: ["#8f97ff", "#3a3fc0", "أجهزة ألعاب", "Consoles"], games: ["#e07bff", "#8b1fb0"], monitors: ["#5cc8ee", "#0f6a92"], gpus: ["#ff7d8c", "#b3263a"],
};
// منتجات ليها صورة مقصوصة في images/hero، وغيرها بياخد images/float لو موجودة
const POSTER_PHOTOS = new Set([113, 118]); // صور مربعة كاملة (مش مقصوصة) فبتتعرض أصغر جوه البوستر
const POSTER_CUTS = new Set([51, 68, 82, 29, 75, 109, 111, 113, 118, 121, 125]);
const cutout = (p) => {
  if (POSTER_CUTS.has(p.id)) return `images/hero/${p.id}.webp`;
  if (floatsFor(p)) return `images/float/${p.id}.webp`;
  // images/cut: صورة مقصوصة من أول صورة للمنتج. لو الصورة اتغيرت من الأدمن بنرجع للصورة العادية لوحدنا
  return typeof CUT_IMAGES !== "undefined" && CUT_IMAGES[p.id] && CUT_IMAGES[p.id] === p.images?.[0] ? `images/cut/${p.id}.webp` : "";
};
const posterColors = (p) => { const [a, b] = CATEGORY_POSTERS[p.cat] || ["#4f86e8", "#1d4fae"]; return `--pa:${a};--pb:${b}`; };
