// ============ صفحات المنتجات لجوجل (SEO) ============
// بيتشغل في GitHub Actions وقت النشر (ومرة كل يوم): بيجيب المنتجات من Firestore
// ويعمل لكل منتج صفحة ثابتة p/<رقم>.html فيها الاسم والسعر والصورة والوصف مكتوبين جاهزين
// (عشان جوجل وفيسبوك وواتساب يقروها من غير JavaScript) + sitemap.xml.
// الصفحة نفسها هي product.html بالظبط، فالعميل بيشوف نفس الصفحة ونفس المميزات.
//
// التشغيل: node tools/build-seo.mjs <فولدر الموقع> <رابط الموقع>
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { COMPARISONS, GUIDES } from "./content.mjs";

const OUT = process.argv[2] || "_site";
const DEFAULT_SITE = "https://gtechmasr.com/";
const SITE = (process.argv[3] || DEFAULT_SITE).replace(/\/?$/, "/");

const cfg = readFileSync("firebase-config.js", "utf8").split(/^const FIREBASE_CONFIG = /m)[1] || ""; // مش المثال المتعلّق
const projectId = cfg.match(/projectId:\s*"([^"]+)"/)?.[1];
const apiKey = cfg.match(/apiKey:\s*"([^"]+)"/)?.[1];
const FS = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;

// نفس عرض القسم اللي في data.js (CATEGORY_SALES) عشان السعر في جوجل يطابق المتجر
const CATEGORY_SALES = JSON.parse(readFileSync("data.js", "utf8").match(/const CATEGORY_SALES = (\{[^}]*\});/)?.[1] || "{}");
// عروض بعداد (PRODUCT_DEALS في data.js): بعد آخر يوم السعر في جوجل بيبقى "after" زي المتجر، وقبلها priceValidUntil = آخر العرض
const PRODUCT_DEALS = JSON.parse(readFileSync("data.js", "utf8").match(/const PRODUCT_DEALS = (\{[\s\S]*?\n\});/)?.[1] || "{}");
const dealPrice = (p) => {
  const d = PRODUCT_DEALS[p.id];
  if (!d || p.price !== d.price) return p;
  if (Date.now() < Date.parse(d.until)) return { ...p, dealUntil: d.until };
  return { ...p, price: d.after, old: p.old > d.after ? p.old : null };
};
const CATEGORIES = Object.fromEntries(
  [...readFileSync("data.js", "utf8").match(/const categories = \{([\s\S]*?)\};/)[1].matchAll(/(\w+):\s*"([^"]+)"/g)].map((m) => [m[1], m[2]]));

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
// نفس warrantyText في catalog.js: «12» ← «12 شهر»، «شهر 18» ← «18 شهر»
const warrantyText = (p) => {
  const w = String(p.warranty || "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).trim().replace(/\s+/g, " ");
  const n = +(/^(?:(?:شهر|شهور|أشهر) )?(\d{1,2})$/.exec(w)?.[1] || 0);
  if (!n || (n < 6 && /^\d/.test(w))) return w;
  return n === 1 ? "شهر" : n === 2 ? "شهرين" : n <= 10 ? `${n} شهور` : `${n} شهر`;
};
const docToObject = (doc) => fromFirestore({ mapValue: { fields: doc.fields || {} } });

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url.replace(/key=.*/, "")}`);
  return res.json();
}

// الشحن والاسترجاع في بيانات المنتج (جوجل بيعرضهم تحت المنتج في البحث)
// التوصيل للقاهرة والجيزة بس، وسعر كل محافظة من اللوحة (settings/shipping) ولو مش متظبط بالافتراضي
const SHIP_GOVS = [["القاهرة", "C"], ["الجيزة", "GZ"]]; // كود المحافظة ISO 3166-2 من غير EG-
let shipRates = { "القاهرة": 80, "الجيزة": 80 };
const shippingDetails = () => SHIP_GOVS.filter(([g]) => shipRates[g] != null).map(([g, code]) => ({
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: shipRates[g], currency: "EGP" },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: "EG", addressRegion: code },
  deliveryTime: {
    "@type": "ShippingDeliveryTime",
    handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
    transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 3, unitCode: "DAY" },
  },
}));
// زي policies.html: 14 يوم، مصاريف شحن الإرجاع على العميل لو غيّر رأيه (وعلينا لو عيب صناعة)
const RETURN_POLICY = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "EG",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 14,
  returnMethod: "https://schema.org/ReturnByMail",
  returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
  refundType: "https://schema.org/FullRefund",
  merchantReturnLink: `${SITE}policies.html#returns`,
};

// Google Merchant Center: ملف منتجات (merchant-feed.xml) بيتعمل مع كل نشر
// الشحن مش في الملف — بيتظبط من Merchant Center (القاهرة والجيزة بس)
const FEED = [];
const feedItem = (p, url, images, inStock, descText) => {
  const money = (n) => `${Number(n).toFixed(2)} EGP`;
  const sale = p.old && p.old > p.price;
  FEED.push(`    <item>
      <g:id>${p.id}</g:id>
      <g:title>${esc(clip(p.name, 150))}</g:title>
      <g:description>${esc(clip(descText, 4900))}</g:description>
      <g:link>${esc(url)}</g:link>
${images.length ? `      <g:image_link>${esc(images[0])}</g:image_link>\n${images.slice(1, 10).map((u) => `      <g:additional_image_link>${esc(u)}</g:additional_image_link>`).join("\n")}` : ""}
      <g:availability>${inStock ? "in_stock" : "out_of_stock"}</g:availability>
      <g:price>${money(sale ? p.old : p.price)}</g:price>
${sale ? `      <g:sale_price>${money(p.price)}</g:sale_price>` : ""}
      <g:condition>new</g:condition>
${p.brand ? `      <g:brand>${esc(p.brand)}</g:brand>` : ""}
      <g:identifier_exists>no</g:identifier_exists>
      <g:product_type>${esc(CATEGORIES[p.cat] || "منتجات")}</g:product_type>
    </item>`.replace(/\n\s*\n/g, "\n"));
};

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s);
const price = (n) => Number(n).toLocaleString("en-US");
const jsonLd = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;

// الصور المرفوعة من اللوحة متخزنة جوه Firestore، فبنطلعها ملفات عادية (p/img/) عشان جوجل يقدر يفهرسها،
// والمتجر نفسه بيعرضها من الملفات دي (p/img/map.json) بدل ما كل صورة تبقى قراءة من Firestore
// (الخطة المجانية 50 ألف قراءة في اليوم، والصور كانت أغلب الاستهلاك).
// الصورة اللي اتحولت قبل كده بننزلها من الموقع المنشور نفسه، فـ Firestore بيتقري للصور الجديدة بس.
const IMG_MAP = {};       // fs key ← اسم الملف في p/img
let PREV_MAP = {};        // نفس الخريطة من آخر نشر
let fatalReads = 0;       // Firestore رافض (429 = الحصة خلصت / 5xx) ← مانشرش نسخة ناقصة
const isFatal = (err) => /^(429|5\d\d)\b/.test(String(err?.message || ""));
async function loadPrevMap() {
  try {
    const res = await fetch(`${SITE}p/img/map.json`, { cache: "no-store" });
    if (res.ok) PREV_MAP = await res.json();
  } catch {}
}
async function fromPublished(key) {
  const file = PREV_MAP[key];
  if (!file) return null;
  try {
    const res = await fetch(`${SITE}p/img/${file}`);
    if (!res.ok) return null;
    writeFileSync(join(OUT, "p/img", file), Buffer.from(await res.arrayBuffer()));
    return file;
  } catch {
    return null;
  }
}
async function imageUrls(p) {
  const urls = [];
  for (const [i, src] of (p.images || []).entries()) {
    try {
      if (src.startsWith("fs:")) {
        const key = src.slice(3);
        let file = await fromPublished(key);
        if (!file) {
          const data = docToObject(await getJson(`${FS}/productImages/${encodeURIComponent(key)}?key=${apiKey}`)).data;
          const m = data?.match(/^data:image\/(\w+);base64,(.+)$/);
          if (!m) continue;
          // الاسم القديم (رقم المنتج-ترتيب الصورة) لو مش محجوز لصورة تانية، وإلا اسم فيه رقم الصورة نفسها
          const ext = m[1] === "jpeg" ? "jpg" : m[1];
          const taken = new Set([...Object.values(PREV_MAP), ...Object.values(IMG_MAP)]);
          file = taken.has(`${p.id}-${i + 1}.${ext}`) ? `${p.id}-${key}.${ext}` : `${p.id}-${i + 1}.${ext}`;
          writeFileSync(join(OUT, "p/img", file), Buffer.from(m[2], "base64"));
        }
        IMG_MAP[key] = file;
        if (urls.length < 4) urls.push(`${SITE}p/img/${file}`);
      } else if (urls.length >= 4) {
        continue;
      } else if (/^https?:/.test(src)) {
        urls.push(src);
      } else if (!src.startsWith("data:")) {
        urls.push(SITE + src.replace(/^\.?\//, ""));
      }
    } catch (err) {
      if (isFatal(err)) fatalReads++;
      console.warn(`image ${p.id}#${i + 1}:`, err.message);
    }
  }
  return urls;
}

// نفس تخمين القسم اللي في catalog.js للمنتجات اللي اتسجلت قبل الأقسام الجديدة
const CATEGORY_GUESS = [
  ["controllers", /دراع|ذراع|يد تحكم|controller|gamepad|جيم ?باد/i],
  ["speakers", /سبيكر|سماعة (?:محمولة|بلوتوث محمولة)|speaker|soundbar|ساوند ?بار/i],
  ["mice", /ماوس|mouse/i], ["keyboards", /كيبورد|keyboard/i], ["gpus", /كارت شاشة|كروت شاشة|rtx|gtx|radeon|graphics card/i],
  ["monitors", /شاشة|شاشه|monitor/i], ["storage", /هارد|ssd|hdd|nvme|فلاشة|flash/i],
  ["earphones", /إيربودز|ايربودز|إيربدز|earbud|earphone|airpods|buds|tws|in-ear|سماعة (?:سلك|أذن|اذن|بلوتوث)/i],
  ["audio", /سماع|headset|headphone/i],
];
// الباقات والباندلات ليها قسم «باندل» (نفس قاعدة catalog.js)
const productCategory = (p) => (/^(?:باقة|باندل)\s/.test(String(p.name || "").trim()) && CATEGORIES.bundles ? "bundles" : CATEGORIES[p.cat] ? p.cat
  : CATEGORY_GUESS.find(([, re]) => re.test(`${p.name || ""} ${p.specs?.["النوع"] || ""}`))?.[0] || p.cat || "");

const TITLE_MAX = 65;
let DUP_NAMES = new Set(); // أسماء منتجات متكررة (نفس الموديل بألوان مختلفة)

function productPage(template, p, images, reviews = []) {
  const url = `${SITE}p/${p.id}.html`;
  p = dealPrice({ ...p, cat: productCategory(p) });
  const sale = Number(CATEGORY_SALES[p.cat]) || 0;
  if (sale && p.price > 0) p = { ...p, old: p.price, price: Math.round(p.price * (1 - sale / 100)) };
  const cat = CATEGORIES[p.cat] || "منتجات";
  const inStock = (p.stock ?? 1) > 0;
  const specs = Object.entries(p.specs || {}).filter(([, v]) => v);
  const highlights = (p.highlights || []).filter(Boolean);
  const descText = (p.desc || highlights.join("، ") || p.name).replace(/\s+/g, " ").trim();
  // العنوان من غير اللون (جوجل بيقص العناوين الطويلة)، إلا لو منتج تاني بنفس الاسم (ألوان مختلفة) عشان مايتكررش.
  // وبنشيل اسم المتجر أو نقصّه لو العنوان طويل، عشان الاسم والسعر يفضلوا باينين في نتيجة البحث
  const base = p.name.split(" – ")[0];
  const color = DUP_NAMES.has(base) ? p.name.split(" – ").slice(1).join(" ") : "";
  const shown = color ? `${base} ${color}` : base;
  const forPrice = `بسعر ${price(p.price)} ج.م`;
  const title = [`${shown} ${forPrice} | GTECH MASR`, `${shown} ${forPrice} | GTECH`, `${shown} ${forPrice}`]
    .find((t) => t.length <= TITLE_MAX)
    || [clip(base, TITLE_MAX - forPrice.length - (color ? color.length + 2 : 1)), color, forPrice].filter(Boolean).join(" "); // اللون مايتقصش
  const description = clip(`${p.name} — ${descText}`, 160);
  const model = specs.find(([k]) => /موديل/.test(k))?.[1];
  if (images.length && p.price > 0) feedItem(p, url, images, inStock, descText);

  const product = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: String(p.id),
    ...(model && { mpn: model }),
    ...(images.length && { image: images }),
    description: descText,
    ...(p.brand && { brand: { "@type": "Brand", name: p.brand } }),
    category: cat,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "EGP",
      price: p.price,
      ...(p.dealUntil && { priceValidUntil: p.dealUntil.slice(0, 10) }),
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "GTECH MASR" },
      shippingDetails: shippingDetails(),
      hasMerchantReturnPolicy: RETURN_POLICY,
    },
  };
  // تقييمات العملاء الحقيقية بس (لو مفيش، مفيش نجوم)
  if (reviews.length) {
    product.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number((reviews.reduce((s, r) => s + r.stars, 0) / reviews.length).toFixed(1)),
      reviewCount: reviews.length,
      bestRating: 5,
      worstRating: 1,
    };
    product.review = reviews.slice(0, 5).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.name },
      datePublished: String(r.createdAt).slice(0, 10),
      reviewRating: { "@type": "Rating", ratingValue: r.stars, bestRating: 5 },
      ...(r.text && { reviewBody: r.text }),
    }));
  }
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "الرئيسية", item: SITE },
      { "@type": "ListItem", position: 2, name: cat, item: CATEGORIES[p.cat] ? `${SITE}c/${p.cat}.html` : SITE },
      { "@type": "ListItem", position: 3, name: p.name, item: url },
    ],
  };

  const head = `
  <link rel="canonical" href="${url}" />
  <meta property="og:type" content="product" />
  <meta property="og:site_name" content="GTECH MASR" />
  <meta property="og:locale" content="ar_EG" />
  <meta property="og:title" content="${esc(p.name)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${esc(images[0] || SITE + "images/og-cover.jpg?v=3")}" />
  <meta property="product:price:amount" content="${p.price}" />
  <meta property="product:price:currency" content="EGP" />
  <meta name="twitter:card" content="summary_large_image" />
  ${jsonLd(product)}
  ${jsonLd(crumbs)}`;

  // نسخة مكتوبة من المنتج بتظهر لحد ما الصفحة تحمّل (وهي اللي جوجل بيقراها)
  const body = `
    <div class="container seo-pd">
      ${images[0] ? `<img src="${esc(images[0])}" alt="${esc(p.name)}" width="600" height="600" data-for="${esc(p.images?.[0] || "")}" />` : ""}
      <div>
        <p class="seo-pd__crumbs"><a href="./">الرئيسية</a> › <a href="${CATEGORIES[p.cat] ? `c/${esc(p.cat)}.html` : `./?cat=${esc(p.cat)}`}#products">${esc(cat)}</a></p>
        <h1>${esc(p.name)}</h1>
        <p class="seo-pd__price"><b>${price(p.price)} ج.م</b>${p.old ? ` <s>${price(p.old)} ج.م</s>` : ""} — ${inStock ? "متوفر" : "نفد من المخزون"}</p>
        ${p.brand ? `<p>الماركة: ${esc(p.brand)}</p>` : ""}
        ${warrantyText(p) ? `<p>الضمان: ${esc(/^0/.test(warrantyText(p)) ? "بدون ضمان" : warrantyText(p))}</p>` : ""}
        ${p.desc ? `<p>${esc(p.desc)}</p>` : ""}
        ${highlights.length ? `<ul>${highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>` : ""}
        ${specs.length ? `<table>${specs.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</table>` : ""}
        ${COMPARISONS.filter((c) => c.a === p.id || c.b === p.id).map((c) => `<p>⚖️ <a href="compare/${c.slug}.html">${esc(c.title)}</a></p>`).join("")}
      </div>
    </div>`;

  return template
    .replace('<html lang="ar" dir="rtl">', `<html lang="ar" dir="rtl" data-product="${p.id}">`)
    .replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n  <base href="../" />')
    .replace('  <meta name="robots" content="noindex" />\n', "") // ده لـ product.html?id= بس
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(description)}" />${head}`)
    .replace('<section class="pd" id="productDetail"></section>', `<section class="pd" id="productDetail">${body}</section>`);
}

function sitemap(entries) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.map((e) => `  <url>
    <loc>${esc(e.url)}</loc>${e.lastmod ? `\n    <lastmod>${e.lastmod.slice(0, 10)}</lastmod>` : ""}${(e.images || []).map((i) => `\n    <image:image><image:loc>${esc(i)}</image:loc></image:image>`).join("")}
  </url>`).join("\n")}
</urlset>
`;
}

// روابط عادية لكل المنتجات في الصفحة الرئيسية، متقسمة بالأقسام،
// عشان جوجل يلاقي صفحات المنتجات من غير ما يستنى الـ JavaScript
function productLinks(list) {
  const index = join(OUT, "index.html");
  const groups = {};
  for (const p of list) (groups[productCategory(p)] ||= []).push(p);
  const cats = [...Object.keys(CATEGORIES).filter((c) => groups[c]), ...Object.keys(groups).filter((c) => !CATEGORIES[c])];
  const html = `<section class="container all-links" aria-label="كل المنتجات">
    <details>
      <summary>كل منتجات GTECH MASR (${list.length})</summary>
      ${cats.map((c) => `<div class="all-links__cat">
        <h3><a href="${CATEGORIES[c] ? `c/${esc(c)}.html` : `./?cat=${esc(c)}`}#products">${esc(CATEGORIES[c] || "منتجات تانية")}</a></h3>
        <ul>${groups[c].map((p) => `<li><a href="p/${p.id}.html">${esc(p.name)}</a></li>`).join("")}</ul>
      </div>`).join("\n      ")}
    </details>
  </section>`;
  writeFileSync(index, readFileSync(index, "utf8").replace("<!--SEO-PRODUCT-LINKS-->", html));
}

// ============ صفحات الأقسام c/<قسم>.html ============
// صفحة ثابتة لكل قسم (ماوسات، كيبوردات…) بعنوان ووصف خاص بيها عشان تظهر في بحث
// "ماوسات جيمنج" مثلاً. الصفحة نفسها هي الرئيسية بالظبط ومفلترة على القسم (data-cat في home.js)
const CATEGORY_SEO = {
  mice: "ماوسات جيمنج ولاسلكي",
  keyboards: "كيبوردات ميكانيكال وجيمنج",
  audio: "سماعات هيدسيت جيمنج وبلوتوث",
  earphones: "إيربودز وسماعات سلك",
  speakers: "سبيكرات بلوتوث",
  storage: "هاردات خارجية وSSD",
  controllers: "دراعات جيمنج",
  consoles: "أجهزة بلايستيشن وأجهزة ألعاب",
  games: "ألعاب بلايستيشن",
  monitors: "شاشات كمبيوتر",
  gpus: "كروت شاشة",
  pcparts: "قطع كمبيوتر: بروسيسور ومازربورد",
  accessories: "إكسسوارات جيمنج وإضاءة سيت أب",
};
const BRAND_NAMES = { HYPERX: "HyperX", "WESTERN DIGITAL": "WD", GAMESIR: "GameSir", "T-DAGGER": "T-Dagger", JBL: "JBL", AULA: "AULA", SODO: "SODO", JEDEL: "JeDEL", "COUGAR-EGY": "Cougar" };
const brandName = (b) => BRAND_NAMES[b] || b.toLowerCase().replace(/(^|[\s-])\S/g, (m) => m.toUpperCase());
const salePrice = (p) => {
  p = dealPrice(p);
  const sale = Number(CATEGORY_SALES[productCategory(p)]) || 0;
  return sale && p.price > 0 ? Math.round(p.price * (1 - sale / 100)) : p.price;
};
function categoryPages(indexTemplate, list) {
  const groups = {};
  for (const p of list) (groups[productCategory(p)] ||= []).push(p);
  const cats = Object.keys(CATEGORIES).filter((c) => groups[c]?.length);
  mkdirSync(join(OUT, "c"), { recursive: true });
  for (const c of cats) {
    const items = groups[c].filter((p) => p.price > 0).sort((a, b) => ((b.stock ?? 1) > 0) - ((a.stock ?? 1) > 0) || salePrice(a) - salePrice(b));
    if (!items.length) continue;
    const url = `${SITE}c/${c}.html`;
    const name = CATEGORY_SEO[c] || CATEGORIES[c];
    const min = price(salePrice(items[0]));
    const brands = [...new Set(items.map((p) => p.brand).filter(Boolean))].slice(0, 6)
      .map(brandName);
    const title = `${name} في مصر | أسعار تبدأ من ${min} ج.م | GTECH MASR`;
    let intro = `${items.length} منتج${brands.length ? ` من ${brands.join(" و")}` : ""}، والأسعار تبدأ من ${min} ج.م. الدفع عند الاستلام وتوصيل القاهرة والجيزة.`;
    if (intro.length < 120) intro = intro.replace(" ج.م. ", " ج.م، كلها منتجات أصلية وأسعارها واضحة. "); // وصف قصير ← جوجل بيكمّله من الصفحة
    const itemList = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name,
      numberOfItems: items.length,
      itemListElement: items.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}p/${p.id}.html`, name: p.name })),
    };
    const crumbs = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "الرئيسية", item: SITE },
        { "@type": "ListItem", position: 2, name: CATEGORIES[c], item: url },
      ],
    };
    const others = cats.filter((x) => x !== c).map((x) => `<a href="c/${x}.html">${esc(CATEGORIES[x])}</a>`).join(" · ");
    const listHtml = `<section class="container all-links" aria-label="${esc(name)}">
    <h2>كل ${esc(name)} (${items.length})</h2>
    <p>${esc(intro)}</p>
    <div class="all-links__cat"><ul>${items.map((p) => `<li><a href="p/${p.id}.html">${esc(p.name)} — ${price(salePrice(p))} ج.م</a></li>`).join("")}</ul></div>
    ${relatedLinks(c)}
    <p>أقسام تانية: ${others}</p>
  </section>`;
    const html = indexTemplate
      .replace('<html lang="ar" dir="rtl">', `<html lang="ar" dir="rtl" data-cat="${c}">`)
      .replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n  <base href="../" />')
      .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
      .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(intro)}" />\n  ${jsonLd(itemList)}\n  ${jsonLd(crumbs)}`)
      .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`)
      .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(name)} | GTECH MASR" />`)
      .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(intro)}" />`)
      .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`)
      .replace(/<h1 class="hb__h1" id="hbTitle">[\s\S]*?<\/h1>/, `<h1 class="hb__h1" id="hbTitle">${esc(name)} <span class="gradient-text">بأسعار واضحة</span></h1>`)
      .replace("<!--SEO-PRODUCT-LINKS-->", listHtml);
    writeFileSync(join(OUT, `c/${c}.html`), html);
    entries.push({ url, lastmod: items.map((p) => p.updatedAt || "").sort().pop() || undefined });
  }
  console.log(`📂 ${cats.length} صفحة قسم`);
}

// ============ صفحات المقارنة وأدلة الشراء (tools/content.mjs) ============
const contentFor = (cat) => [
  ...COMPARISONS.filter((c) => c.cat === cat).map((c) => ({ href: `compare/${c.slug}.html`, title: c.title })),
  ...GUIDES.filter((g) => g.cat === cat).map((g) => ({ href: `guides/${g.slug}.html`, title: g.title })),
];
const relatedLinks = (cat, self = "") => {
  const l = contentFor(cat).filter((x) => x.href !== self);
  return l.length ? `<p>📖 قبل ما تختار: ${l.map((x) => `<a href="${x.href}">${esc(x.title)}</a>`).join(" · ")}</p>` : "";
};

function contentPages(pageTemplate, list, imagesById) {
  const byId = Object.fromEntries(list.map((p) => [p.id, p]));
  const live = (id) => (byId[id] && byId[id].price > 0 ? byId[id] : null);
  const warranty = (p) => {
    const w = warrantyText(p);
    return !w ? "الضمان: اسألنا" : /^(لا|بدون|مفيش|0)/.test(w) ? "بدون ضمان" : `ضمان ${w}`;
  };
  const card = (p) => `<a class="cp-card" href="p/${p.id}.html">
      ${imagesById[p.id]?.[0] ? `<img src="${esc(imagesById[p.id][0])}" alt="${esc(p.name)}" width="300" height="300" loading="lazy" />` : ""}
      <b>${esc(p.name)}</b>
      <span class="cp-card__price">${price(salePrice(p))} ج.م</span>
      <small>${esc(warranty(p))}</small>
    </a>`;
  // "وR50i" بتتعرض مقلوبة جنب الكلام الإنجليزي ← مسافة بعد واو العطف قبل أي حرف لاتيني أو رقم
  const fill = (html) => html.replace(/(^|[\s>(])و(?=[A-Za-z0-9])/g, "$1و ")
    .replace(/\{\{price:(\d+)\}\}/g, (_, id) => (live(+id) ? `${price(salePrice(live(+id)))} ج.م` : "—"))
    .replace(/\{\{warranty:(\d+)\}\}/g, (_, id) => (live(+id) ? esc(warranty(live(+id))) : "—"))
    .replace(/\{\{link:(\d+)\}\}/g, (_, id) => (live(+id) ? `<a href="p/${id}.html">${esc(live(+id).name)}</a>` : ""))
    .replace(/\{\{cat:(\w+)\}\}/g, (_, c) => `<a href="c/${c}.html">${esc(CATEGORIES[c] || "المنتجات")}</a>`)
    .replace(/\{\{min:(\w+)\}\}/g, (_, c) => {
      const ps = list.filter((p) => productCategory(p) === c && p.price > 0 && (p.stock ?? 1) > 0).map(salePrice);
      return ps.length ? `${price(Math.min(...ps))} ج.م` : "";
    })
    .replace(/\{\{cards:([\d,]+)\}\}/g, (_, ids) => {
      const ps = ids.split(",").map(Number).map(live).filter(Boolean);
      return ps.length ? `<div class="cp-cards">${ps.map(card).join("")}</div>` : "";
    });

  const page = ({ url, title, description, h1, crumb, body, ld = [] }) => {
    const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "الرئيسية", item: SITE },
      { "@type": "ListItem", position: 2, name: crumb, item: url },
    ] };
    const head = `<link rel="canonical" href="${url}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="GTECH MASR" />
  <meta property="og:locale" content="ar_EG" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${SITE}images/og-cover.jpg?v=3" />
  ${[crumbs, ...ld].map(jsonLd).join("\n  ")}`;
    const main = `<main id="main" tabindex="-1">
    <div class="container">
      <nav class="breadcrumb" aria-label="مسار التصفح"><a href="./">الرئيسية</a><span>›</span><b>${esc(crumb)}</b></nav>
    </div>
    <section class="section section--page">
      <article class="container cp" data-no-i18n>
        <h1>${esc(h1)}</h1>
        ${body}
        <div class="cp-cta"><a class="btn btn--primary" href="setup.html">🧮 جهّز سيتك بميزانيتك</a><a class="btn btn--ghost" href="https://wa.me/201555541018" target="_blank" rel="noopener">💬 اسألنا على واتساب</a></div>
        <p class="cp-note">💵 الدفع عند الاستلام · 🚚 توصيل القاهرة والجيزة · الأسعار من الموقع وبتتحدث تلقائي</p>
      </article>
    </section>
  </main>`;
    return pageTemplate
      .replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n  <base href="../" />')
      .replace('  <meta name="robots" content="noindex" />\n', "")
      .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
      .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(description)}" />\n  ${head}`)
      .replace(/<main[^>]*>[\s\S]*?<\/main>/, main)
      .replace(/\s*<script src="wishlist\.js"><\/script>/, "");
  };

  mkdirSync(join(OUT, "compare"), { recursive: true });
  mkdirSync(join(OUT, "guides"), { recursive: true });
  let n = 0;
  for (const c of COMPARISONS) {
    const A = live(c.a), B = live(c.b);
    if (!A || !B) { console.warn(`مقارنة ${c.slug}: منتج مش متاح، اتشالت`); continue; }
    const short = (p) => (p === A ? c.names?.[0] : c.names?.[1]) || p.name.split(" – ")[0];
    const keys = [...new Set([...Object.keys(A.specs || {}), ...Object.keys(B.specs || {})])]
      .filter((k) => !/اللون|الموديل|الضمان|أنظمة التشغيل|المتطلبات/.test(k) && (A.specs?.[k] || B.specs?.[k]));
    const row = (label, a, b) => `<tr><th scope="row">${esc(label)}</th><td>${a}</td><td>${b}</td></tr>`;
    const table = `<div class="cp-table-wrap"><table class="cp-table">
      <thead><tr><th scope="col"></th><th scope="col"><a href="p/${A.id}.html">${esc(short(A))}</a></th><th scope="col"><a href="p/${B.id}.html">${esc(short(B))}</a></th></tr></thead>
      <tbody>
        ${row("السعر", `<b>${price(salePrice(A))} ج.م</b>`, `<b>${price(salePrice(B))} ج.م</b>`)}
        ${row("الضمان", esc(warranty(A)), esc(warranty(B)))}
        ${row("الماركة", esc(brandName(A.brand || "")), esc(brandName(B.brand || "")))}
        ${keys.map((k) => row(k, esc(A.specs?.[k] || "—"), esc(B.specs?.[k] || "—"))).join("\n        ")}
      </tbody></table></div>`;
    const body = fill(`<p class="cp-lead">${c.intro}</p>
        {{cards:${c.a},${c.b}}}
        <h2>أهم الفروق</h2>
        <ul>${c.points.map((x) => `<li>${x}</li>`).join("")}</ul>
        <h2>تختار مين؟</h2>
        <div class="cp-verdict">${c.verdict.map(([who, why]) => `<div><b>${who}</b><p>${why}</p></div>`).join("")}</div>
        <h2>المواصفات جنب بعض</h2>
        ${table}
        ${c.note ? `<p class="cp-lead">${c.note}</p>` : ""}
        ${relatedLinks(c.cat, `compare/${c.slug}.html`)}`);
    const url = `${SITE}compare/${c.slug}.html`;
    writeFileSync(join(OUT, `compare/${c.slug}.html`), page({
      url, h1: `${c.title} مقارنة بالمواصفات والسعر`, crumb: "مقارنة",
      title: `${c.title} مقارنة المواصفات والسعر | GTECH MASR`,
      description: clip(`${c.intro} الأسعار الحالية: ${short(A)} بـ ${price(salePrice(A))} ج.م و${short(B)} بـ ${price(salePrice(B))} ج.م.`, 160),
      body,
      ld: [{ "@context": "https://schema.org", "@type": "ItemList", name: c.title, itemListElement: [A, B].map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}p/${p.id}.html`, name: p.name })) }],
    }));
    entries.push({ url, lastmod: [A.updatedAt, B.updatedAt].filter(Boolean).sort().pop() });
    n++;
  }
  for (const g of GUIDES) {
    const url = `${SITE}guides/${g.slug}.html`;
    writeFileSync(join(OUT, `guides/${g.slug}.html`), page({
      url, h1: g.title, crumb: "دليل الشراء", title: `${g.title} | GTECH MASR`, description: g.description,
      body: fill(g.body + relatedLinks(g.cat, `guides/${g.slug}.html`)),
      ld: [{ "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description, inLanguage: "ar", author: { "@type": "Organization", name: "GTECH MASR" }, publisher: { "@type": "Organization", name: "GTECH MASR" }, mainEntityOfPage: url }],
    }));
    entries.push({ url });
    n++;
  }
  // قايمة «اقرا قبل ما تشتري» للرئيسية (home-extras.js ← p/reads.json)
  mkdirSync(join(OUT, "p"), { recursive: true });
  writeFileSync(join(OUT, "p/reads.json"), JSON.stringify([
    ...COMPARISONS.map((c) => ({ type: "cmp", href: `compare/${c.slug}.html`, title: c.title, desc: c.intro, cat: c.cat, ids: [c.a, c.b] })),
    ...GUIDES.map((g) => ({ type: "guide", href: `guides/${g.slug}.html`, title: g.title, desc: g.description, cat: g.cat })),
  ]));
  console.log(`📖 ${n} صفحة مقارنة ودليل`);
}

// ============ عدّاد المشاهدات p/views.json ============
// مجموع productViews لكل منتج (أرقام حقيقية: زائر واحد في اليوم لكل منتج). استعلام SUM واحد لكل منتج
// = قراءة واحدة تقريباً لكل منتج في النشر، والصفحة نفسها بتقرا الملف الثابت بس.
// لو Firestore ماردّش بنرجع لنسخة النشر اللي فات، ولو مفيش بنكتب {} (العدّاد بيستخبى) — من غير ما نوقف النشر.
async function productViews(list) {
  const views = {};
  let failed = 0;
  const one = async (p) => {
    try {
      const res = await fetch(`${FS}:runAggregationQuery?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ structuredAggregationQuery: {
          structuredQuery: { from: [{ collectionId: "productViews" }], where: { fieldFilter: { field: { fieldPath: "productId" }, op: "EQUAL", value: { integerValue: String(p.id) } } } },
          aggregations: [{ alias: "v", sum: { field: { fieldPath: "count" } } }],
        } }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const v = (await res.json())?.[0]?.result?.aggregateFields?.v;
      const n = Number(v?.integerValue ?? v?.doubleValue ?? 0);
      if (n > 0) views[p.id] = n;
    } catch (err) {
      failed++;
      if (failed === 1) console.warn("views:", err.message);
    }
  };
  for (let i = 0; i < list.length; i += 8) await Promise.all(list.slice(i, i + 8).map(one));
  let out = views;
  if (failed) {
    try {
      const prev = await (await fetch(`${SITE}p/views.json`)).json();
      out = { ...prev, ...views };
    } catch {}
  }
  writeFileSync(join(OUT, "p/views.json"), JSON.stringify(out));
  console.log(`👁 مشاهدات ${Object.keys(out).length} منتج${failed ? ` (${failed} استعلام فشل، رجعنا للنسخة اللي فاتت)` : ""}`);
}

const template = readFileSync("product.html", "utf8");
mkdirSync(join(OUT, "p/img"), { recursive: true });
const entries = [{ url: SITE }, { url: `${SITE}setup.html` }, { url: `${SITE}fit.html` }, { url: `${SITE}test.html` }, { url: `${SITE}original.html` }, { url: `${SITE}typing.html` }, { url: `${SITE}business.html` }, { url: `${SITE}free-games.html` }, { url: `${SITE}arena.html` }, { url: `${SITE}policies.html` }];
try {
  const s = docToObject(await getJson(`${FS}/settings/shipping?key=${apiKey}`));
  for (const [g] of SHIP_GOVS) if (s.rates && g in s.rates) shipRates[g] = s.rates[g] == null ? null : Number(s.rates[g]);
  // السعر الافتراضي في نسخة المتجر المنشورة = سعر اللوحة دلوقتي (اللي بيظهر لحد ما الإعدادات تتحمّل، أو لو اتأخرت)
  const shipFile = join(OUT, "shipping.js");
  if (existsSync(shipFile)) {
    let js = readFileSync(shipFile, "utf8");
    for (const [g] of SHIP_GOVS) if (shipRates[g] > 0) js = js.replace(new RegExp(`(\\["${g}", "EG-\\d+", )\\d+`), `$1${shipRates[g]}`);
    writeFileSync(shipFile, js);
  }
} catch (err) {
  console.warn("shipping settings (بنستخدم الافتراضي):", err.message);
}
await loadPrevMap();
try {
  const docs = (await getJson(`${FS}/products?pageSize=300&key=${apiKey}`)).documents || [];
  const all = docs.map(docToObject);
  const list = all.filter((p) => p.active !== false && p.id).sort((a, b) => a.id - b.id);
  const baseCount = {};
  for (const p of list) { const b = String(p.name || "").split(" – ")[0]; baseCount[b] = (baseCount[b] || 0) + 1; }
  DUP_NAMES = new Set(Object.keys(baseCount).filter((b) => baseCount[b] > 1));
  // نسخة ثابتة من الكتالوج: المتجر بيرجعلها لو Firestore مردّش (الحصة خلصت أو مفيش نت)
  writeFileSync(join(OUT, "catalog.json"), JSON.stringify({ at: new Date().toISOString(), items: all }));
  // سجل الأسعار (p/prices.json): لكل منتج [[تاريخ, سعر], ...] وبيتضاف سطر مع أي تغيير في السعر.
  // بنكمّل على النسخة المنشورة، ولو مش موجودة بنبدأ من tools/price-history-seed.json (نسخ يومية حقيقية).
  // قسم «نزل سعره» في الرئيسية بيقرا منه: تخفيض حقيقي بتاريخه، مش «سعر قبل الخصم» مكتوب بإيد.
  {
    let hist = null;
    for (let i = 0; i < 3 && !hist; i++) {
      try {
        const r = await fetch(`${SITE}p/prices.json`, { cache: "no-store" });
        if (r.status === 404) break;
        if (r.ok) hist = await r.json();
      } catch {}
    }
    if (!hist?.items) {
      try { hist = JSON.parse(readFileSync("tools/price-history-seed.json", "utf8")); } catch { hist = { items: {} }; }
    }
    const today = new Date().toISOString().slice(0, 10);
    for (const p of list) {
      const now = Number(p.price);
      if (!(now > 0)) continue;
      const h = (hist.items[p.id] ||= []);
      if (!h.length || h[h.length - 1][1] !== now) h.push([today, now]);
      if (h.length > 12) h.splice(0, h.length - 12);
    }
    delete hist.note;
    hist.at = new Date().toISOString();
    writeFileSync(join(OUT, "p/prices.json"), JSON.stringify(hist));
    console.log(`📉 سجل أسعار ${Object.keys(hist.items).length} منتج`);
  }
  let reviews = [];
  try {
    let token = "";
    do {
      const body = await getJson(`${FS}/reviews?pageSize=300&key=${apiKey}${token ? `&pageToken=${token}` : ""}`);
      reviews.push(...(body.documents || []).map(docToObject));
      token = body.nextPageToken || "";
    } while (token);
  } catch (err) {
    if (isFatal(err)) fatalReads++;
    console.warn("reviews:", err.message);
  }
  const imagesById = {};
  for (const p of list) {
    const images = await imageUrls(p);
    imagesById[p.id] = images;
    const mine = reviews.filter((r) => r.productId === p.id && r.stars >= 1 && r.stars <= 5)
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    writeFileSync(join(OUT, `p/${p.id}.html`), productPage(template, p, images, mine));
    entries.push({ url: `${SITE}p/${p.id}.html`, lastmod: p.updatedAt, images });
  }
  if (fatalReads) throw new Error(`Firestore رفض ${fatalReads} قراءة (غالباً الحصة اليومية خلصت)`);
  writeFileSync(join(OUT, "p/img/map.json"), JSON.stringify(IMG_MAP));
  await productViews(list);
  console.log(`✅ ${list.length} صفحة منتج · ${Object.keys(IMG_MAP).length} صورة (${Object.keys(IMG_MAP).filter((k) => PREV_MAP[k]).length} من النشر اللي فات)`);
  categoryPages(readFileSync("index.html", "utf8"), list);
  contentPages(readFileSync("wishlist.html", "utf8"), list, imagesById);
  productLinks(list);
} catch (err) {
  // لو Firestore مردّش بنوقف النشر خالص (exit 1) ← GitHub Pages بيفضل على آخر نسخة كاملة،
  // بدل ما ننشر موقع من غير صفحات منتجات ولا Merchant feed ولا سايت ماب
  console.error("⛔ وقفنا النشر: مقدرناش نجيب المنتجات أو صورها من Firestore:", err.message);
  process.exit(1);
}
writeFileSync(join(OUT, "sitemap.xml"), sitemap(entries));
// robots.txt بيشتغل من جذر الدومين بس، فبنعمله لما الموقع على دومين لوحده (مش فولدر جوه github.io)
if (new URL(SITE).pathname === "/") {
  writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${SITE}sitemap.xml\n`);
}
writeFileSync(join(OUT, "merchant-feed.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>GTECH MASR</title>
    <link>${SITE}</link>
    <description>إكسسوارات جيمنج وكمبيوتر أصلية — توصيل القاهرة والجيزة</description>
${FEED.join("\n")}
  </channel>
</rss>
`);
console.log(`🛒 merchant-feed.xml: ${FEED.length} منتج`);

// لو الموقع اتنقل على دومين تاني، روابط الصفحة الرئيسية بتتظبط لوحدها
if (SITE !== DEFAULT_SITE) {
  const index = join(OUT, "index.html");
  writeFileSync(index, readFileSync(index, "utf8").replaceAll(DEFAULT_SITE, SITE));
}
