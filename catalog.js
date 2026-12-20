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
const warrantyText = (p) => String(p.warranty || "").trim();
const hasWarranty = (p) => !!warrantyText(p) && !/^(لا|بدون|مفيش|no|none|0)/i.test(warrantyText(p));
