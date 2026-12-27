// ============ صفحة المنتج ============
// الصفحات الثابتة p/<رقم>.html (بتاعة جوجل) فيها رقم المنتج في <html data-product>
const productId = +(document.documentElement.dataset.product || new URLSearchParams(location.search).get("id"));

const views = [
  { label: "أمامي", style: "" },
  { label: "جانبي", style: "transform: rotate(-18deg) scale(.95)" },
  { label: "خلفي", style: "transform: scaleX(-1)" },
  { label: "العلبة", icon: "📦", style: "" },
];

let qty = 1;

let trackedView = null;
function notFound() {
  // الصفحة الثابتة فيها نسخة مكتوبة من المنتج، بتفضل ظاهرة لحد ما المنتجات تحمّل (أو لو التحميل فشل)
  if ((!catalogLoaded || catalogFailed) && $(".seo-pd")) return;
  $("#pdTabs").parentElement.hidden = true;
  $("#breadcrumb").innerHTML = "";
  if (!catalogLoaded) {
    $("#productDetail").innerHTML = `<div class="container pd-missing"><span class="spinner"></span><p>جاري تحميل المنتج…</p></div>`;
    return;
  }
  document.title = "GTECH MASR | المنتج غير موجود";
  $("#productDetail").innerHTML = `
    <div class="container pd-missing">
      <span>🔍</span>
      <h1>المنتج ده مش موجود</h1>
      <p>ممكن يكون الرابط غلط أو المنتج اتشال من المتجر.</p>
      <a href="./#products" class="btn btn--primary">تصفح المنتجات</a>
    </div>`;
  renderRelated(shopProducts().slice(0, 4));
}

let gallery = views;
// الصفحة الثابتة p/<رقم>.html فيها صورة المنتج الأولى بلينك ثابت (p/img/...). بنستخدمه للصورة الكبيرة على طول
// بدل ما تستنى خريطة الصور: الصورة بتظهر أسرع، وجوجل بيشوف صورة المنتج نفسه مش صور المنتجات المقترحة
const seoMainImg = document.querySelector(".seo-pd img[data-for]");
const SEO_MAIN = seoMainImg ? { key: seoMainImg.dataset.for, src: seoMainImg.getAttribute("src") } : null;

const WA_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5A11 11 0 0 0 3.4 17.2L2 22l4.9-1.3A11 11 0 0 0 20.5 3.5Zm-8.4 17a9 9 0 0 1-4.6-1.3l-.3-.2-2.9.8.8-2.8-.2-.3a9 9 0 1 1 7.2 3.8Zm5-6.7c-.3-.1-1.6-.8-1.9-.9s-.4-.1-.6.1-.7.9-.8 1-.3.2-.6.1a7.4 7.4 0 0 1-3.7-3.2c-.3-.5.3-.4.8-1.4a.5.5 0 0 0 0-.5l-.8-2c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z"/></svg>`;
// ============ «إيه الفرق؟»: مقارنة سريعة مع أقرب منتج ============
// العملاء بيتلخبطوا بين المنتجات الشبه بعض (زي R60i NC و R50i NC). بنختار أقرب منتج متوفر في نفس القسم
// (سعر قريب، ويفضّل نفس الماركة، ومش مجرد لون تاني من نفس الموديل) ونعرض الفروقات الحقيقية من المواصفات بس.
const COMPARE_KEYS = {
  earphones: ["عزل الضوضاء", "البطارية", "الصوت", "مقاومة المية", "المايك", "الشحن السريع", "التوصيل"],
  audio: ["التوصيل", "التوافق", "الصوت", "السماعة", "المايك", "البطارية", "الإضاءة"],
  mice: ["التوصيل", "الدقة (DPI)", "المستشعر", "الوزن", "البطارية", "الأزرار", "الإضاءة"],
  keyboards: ["التوصيل", "السويتشات", "الحجم", "الإضاءة", "البطارية", "اللغة"],
  storage: ["السعة", "سرعة القراءة", "سرعة الكتابة", "التوصيل", "الحجم", "النوع"],
  speakers: ["القدرة", "البطارية", "مقاومة المية", "الوزن", "تشغيل أكتر من سبيكر"],
  controllers: ["التوصيل", "التوافق", "البطارية", "الستيكات", "Polling Rate", "الاهتزاز"],
  consoles: ["الموديل", "النسخة", "التخزين", "الدقة", "معدل الإطارات", "الدراع"],
  games: ["المنصة", "النسخة", "المنطقة", "النوع", "التصنيف العمري"],
  accessories: ["المقاس", "الإضاءة", "الخامة"],
  pcparts: ["المعالج", "الأنوية / الثريدز", "السوكت", "الرامات", "التخزين", "الواي فاي والبلوتوث", "مخارج الشاشة", "الشبكة", "كارت الشاشة المدمج"],
};
const baseName = (n) => String(n).split(/\s[–-]\s/)[0].trim();
const modelName = (p) => {
  const m = String(p.specs?.["الموديل"] || "").split(/\s[–-]\s/)[0].trim();
  return m && m.length <= 26 ? m : baseName(p.name).slice(0, 26);
};
const specDiffs = (a, b) => (COMPARE_KEYS[a.cat] || [])
  .filter((k) => a.specs?.[k] && b.specs?.[k] && String(a.specs[k]).trim() !== String(b.specs[k]).trim());
function compareTwin(p) {
  if (!COMPARE_KEYS[p.cat] || !p.price) return null;
  let best = null;
  for (const q of shopProducts()) {
    if (q.id === p.id || q.cat !== p.cat || !inStock(q) || !q.price || baseName(q.name) === baseName(p.name)) continue;
    const ratio = q.price / p.price;
    if (ratio < 0.6 || ratio > 1.6) continue;
    const diffs = specDiffs(p, q);
    if (!diffs.length) continue;
    const score = Math.abs(Math.log(ratio)) + (q.brand === p.brand ? 0 : 0.35) - Math.min(diffs.length, 4) * 0.02;
    if (!best || score < best.score) best = { q, score, diffs };
  }
  return best;
}
function compareBoxHtml(p) {
  const t = compareTwin(p);
  if (!t) return "";
  const { q } = t;
  const esc = escapeHtml;
  const rows = t.diffs.slice(0, 4).map((k) => `<tr><th>${esc(k)}</th><td>${esc(p.specs[k])}</td><td>${esc(q.specs[k])}</td></tr>`).join("");
  const w = (x) => (hasWarranty(x) ? esc(warrantyText(x)) : warrantyText(x) ? "بدون ضمان" : "اسألنا");
  const diff = Math.abs(p.price - q.price);
  const cheaper = (x) => (diff && x.price < (x === p ? q : p).price ? `<small class="pd-cmp__tag">أرخص بـ ${fmt(diff)}</small>` : "");
  return `
    <div class="container">
      <section class="pd-cmp" aria-labelledby="pdCmpTitle">
        <h2 id="pdCmpTitle">🤔 محتار بينه وبين <bdi>${esc(modelName(q))}</bdi>؟</h2>
        <p class="muted">الفرق باختصار من مواصفات المنتجين:</p>
        <div class="pd-cmp__wrap">
          <table class="pd-cmp__table">
            <thead><tr><th></th><th><bdi>${esc(modelName(p))}</bdi><small>المنتج ده</small></th><th><a href="${productUrl(q.id)}"><bdi>${esc(modelName(q))}</bdi></a></th></tr></thead>
            <tbody>
              <tr class="pd-cmp__price"><th>السعر</th><td><b>${fmt(p.price)}</b>${cheaper(p)}</td><td><b>${fmt(q.price)}</b>${cheaper(q)}</td></tr>
              ${rows}
              <tr><th>الضمان</th><td>${w(p)}</td><td>${w(q)}</td></tr>
            </tbody>
          </table>
        </div>
        <div class="pd-cmp__actions">
          <a class="btn btn--ghost btn--sm" href="${productUrl(q.id)}">شوف <bdi>${esc(modelName(q))}</bdi></a>
          <a class="link-btn" href="compare.html?ids=${p.id},${q.id}">قارن كل المواصفات ←</a>
        </div>
      </section>
    </div>`;
}

// ============ المنتج خلص؟ أقرب حاجة ليه ومتوفرة ============
// بنقارن من الاسم والمواصفات المكتوبة بس، وبنقول للعميل إيه الزيّ وإيه المختلف بصراحة.
const ALT_TB = (n) => { const m = n.match(/([\d.]+)\s*(تيرا|جيجا)/); return m ? +m[1] * (m[2] === "تيرا" ? 1000 : 1) : 0; };
function altTraits(p) {
  const n = p.name, all = `${n} ${Object.values(p.specs || {}).join(" ")}`;
  const kind = p.cat === "storage" ? (/خارجي/.test(n) ? "هارد خارجي" : /NVMe/i.test(n) ? "NVMe" : "SATA")
    : p.cat === "accessories" ? (/ماوس باد/.test(n) ? "pad" : /مايك/.test(n) ? "mic" : "bundle")
    : p.cat === "controllers" ? (/DualSense/.test(n) ? "ps5" : "pad")
    : p.cat === "earphones" ? (/إيربودز/.test(n) ? "tws" : "wire") : "";
  const size = `${n} ${p.specs?.["المقاس"] || ""} ${p.specs?.["الحجم"] || ""}`.match(/\b(60|65|75|98)%/)?.[0] || (/TKL/.test(all) ? "TKL" : /فول سايز|مقاس كامل|كامل بالأرقام/.test(all) ? "مقاس كامل" : "");
  return { kind, wireless: /لاسلكي|إيربودز|بلوتوث/.test(n), size: p.cat === "keyboards" ? size : "",
    key: p.cat !== "keyboards" ? "" : /مغناطيسي/.test(n) ? "مغناطيسي" : /ميكانيكال/.test(n) ? "ميكانيكال" : "عادي",
    sw: (n.match(/(Red|Blue|Brown) Switch/) || [])[1] || "", cap: p.cat === "storage" || p.cat === "consoles" ? ALT_TB(n) : 0,
    plug: p.cat === "audio" && !/لاسلكي/.test(n) ? (/3\.5/.test(p.specs?.["التوصيل"] || "") ? "3.5 مم" : "USB") : "",
    hall: /Hall Effect/i.test(n), anc: /عزل ضوضاء/.test(n), modes: /3 أوضاع/.test(all) || /Bluetooth.*سلك|بلوتوث.*سلك/.test(p.specs?.["التوصيل"] || "") };
}
const capTxt = (c) => (c >= 1000 ? `${num(c / 1000)} تيرا` : `${num(c)} جيجا`);
function altProducts(p) {
  if (!p.price) return [];
  const a = altTraits(p);
  return shopProducts().filter((q) => q.id !== p.id && q.cat === p.cat && inStock(q) && q.price).map((q) => {
    const b = altTraits(q), r = q.price / p.price, twin = baseName(q.name) === baseName(p.name);
    if (a.kind !== b.kind || r < .4 || r > 2.2) return null;
    let score = -3 * Math.abs(Math.log(r)) + (twin ? 9 : 0);
    const same = [], diff = [];
    if (twin) same.push("نفس الموديل بلون تاني");
    if (a.kind !== "" && p.cat === "storage") same.push(a.kind === "هارد خارجي" ? "هارد خارجي زيه" : `${a.kind} زيه`);
    if (!["storage", "speakers", "consoles", "accessories"].includes(p.cat) && a.kind !== "tws") {
      if (a.wireless === b.wireless) same.push(a.wireless ? "لاسلكي زيه" : "سلكي زيه"); else { score -= 3; diff.push(b.wireless ? "لاسلكي" : "سلكي مش لاسلكي"); }
    }
    if (a.key) { if (a.key === b.key) { if (a.key !== "عادي") same.push(`${a.key} زيه`); } else { score -= a.key === "مغناطيسي" && b.key === "ميكانيكال" ? 1.2 : 3; diff.push(b.key === "عادي" ? "مش ميكانيكال" : `${b.key} مش ${a.key}`); } }
    if (a.sw && b.sw) { if (a.sw === b.sw) { score += .8; same.push(`نفس السويتش ${a.sw}`); } else { score -= .5; diff.push(`سويتش ${b.sw} بدل ${a.sw}`); } }
    if (a.size && b.size) { if (a.size === b.size) { score += .8; same.push(a.size === "مقاس كامل" ? "مقاس كامل زيه" : `نفس الحجم ${a.size}`); } else { score -= .5; diff.push(b.size === "مقاس كامل" ? "حجمه أكبر" : `حجم ${b.size}`); } }
    if (a.cap && b.cap) { if (a.cap === b.cap) { score += 2; same.push(`نفس السعة ${capTxt(a.cap)}`); } else { score -= b.cap < a.cap ? 2 : .6; diff.push(`${capTxt(b.cap)} بدل ${capTxt(a.cap)}`); } }
    if (a.plug && b.plug) { if (a.plug === b.plug) { score += .4; same.push(a.plug === "USB" ? "فيشة USB زيه" : "فيشة 3.5 مم زيه"); } else { score -= .6; diff.push(`فيشة ${b.plug} بدل ${a.plug}`); } }
    if (/كيبورد وماوس/.test(q.name) && !/كيبورد وماوس/.test(p.name)) diff.push("ومعاه ماوس");
    if (p.cat === "consoles") { if (/ديجيتال/.test(p.name) && /ديجيتال/.test(q.name)) same.push("ديجيتال زيه"); if (/ Pro /.test(p.name) && / Slim /.test(q.name)) diff.unshift("Slim مش Pro"); }
    if (a.hall && b.hall) { score += .8; same.push("Hall Effect زيه"); } else if (a.hall) { score -= 1; diff.push("من غير Hall Effect"); }
    if (a.anc && b.anc) { score += .8; same.push("عزل ضوضاء زيه"); } else if (a.anc) { score -= 1; diff.push("من غير عزل ضوضاء"); }
    if (a.modes && b.modes && p.cat !== "earphones") { score += .6; same.push("لاسلكي وبلوتوث وسلك"); }
    if (p.brand && q.brand === p.brand) { score += .7; if (!twin) same.push("نفس الماركة"); }
    return score < -5.6 ? null : { q, score, same, diff, gap: q.price - p.price };
  }).filter(Boolean).sort((x, y) => y.score - x.score)
    .filter((x, i, l) => x.score > l[0].score - 3.6 && l.findIndex((z) => baseName(z.q.name) === baseName(x.q.name)) === i).slice(0, 3);
}
const gapTxt = (g) => (g ? `${g > 0 ? "أغلى" : "أوفر"} بـ ${fmt(Math.abs(g))}` : "بنفس السعر");
function altHtml(p, reserve) {
  const list = altProducts(p);
  if (!list.length) return "";
  const [m, ...rest] = list, esc = escapeHtml, cut = cutout(m.q);
  return `
    <div class="container">
      <section class="pd-alt" aria-labelledby="pdAltT" style="${posterColors(m.q)}">
        <div class="pd-alt__head"><h2 id="pdAltT">${reserve ? "مش عايز تستنى الحجز؟" : "خلص، وده أقرب بديل متوفر"}</h2><p>بدل ${esc(baseName(p.name))}</p></div>
        <div class="pd-alt__main">
          <a class="pd-alt__img" href="${productUrl(m.q.id)}" tabindex="-1" aria-hidden="true">${cut ? `<img src="${cut}" alt="">` : productVisual(m.q)}</a>
          <div class="pd-alt__txt">
            <h3><a href="${productUrl(m.q.id)}">${esc(m.q.name)}</a></h3>
            <ul class="pd-alt__why">${m.same.slice(0, 4).map((x) => `<li>${esc(x)}</li>`).join("")}${m.diff.slice(0, 2).map((x) => `<li class="is-diff">${esc(x)}</li>`).join("")}</ul>
            <p class="pd-alt__price"><b>${fmt(m.q.price)}</b> <span>${gapTxt(m.gap)}</span></p>
          </div>
          <div class="pd-alt__act">
            <button class="btn btn--primary" data-add="${m.q.id}">${cartPlusIcon} أضف للسلة</button>
            <a class="btn btn--ghost" href="${productUrl(m.q.id)}">شوف تفاصيله</a>
            <a class="link-btn" href="compare.html?ids=${p.id},${m.q.id}">قارنهم ببعض</a>
          </div>
        </div>
        ${rest.length ? `<div class="pd-alt__more">${rest.map((x) => `<a href="${productUrl(x.q.id)}"><span>${productVisual(x.q)}</span><b>${esc(x.q.name)}</b><small>${fmt(x.q.price)} · ${esc(x.diff[0] || gapTxt(x.gap))}</small></a>`).join("")}</div>` : ""}
      </section>
    </div>`;
}

// «رأيي بصراحة»: فيديو تجربة حقيقية (REVIEW_VIDEOS في data.js) فوق الوصف والمواصفات
function reviewVideoHtml(p) {
  const v = typeof REVIEW_VIDEOS !== "undefined" && REVIEW_VIDEOS[p.id];
  if (!v) return "";
  return `
    <div class="container">
      <section class="pd-review" aria-labelledby="pdReviewTitle">
        <div class="pd-review__video">
          <video playsinline preload="none" poster="${v.poster}" src="${v.src}"></video>
          <button type="button" class="pd-review__play${v.icon ? " pd-review__play--icon" : ""}" id="pdReviewPlay" aria-label="شغّل فيديو رأيي بصراحة"></button>
          <span class="pd-review__badge">جربناه بنفسنا 🎥</span>
        </div>
        <div class="pd-review__txt">
          <span class="eyebrow">رأيي بصراحة · ${escapeHtml(v.by)}</span>
          <h2 id="pdReviewTitle">شوف المنتج ده في إيدينا قبل ما تطلبه</h2>
          <p class="muted">فيديو قصير صوّرناه بنفسنا: المميزات والعيوب من غير تجميل.</p>
          ${v.tiktok ? `<a class="btn btn--ghost btn--sm" href="${v.tiktok}" target="_blank" rel="noopener">شوف الفيديو كامل على تيك توك ←</a>` : ""}
        </div>
      </section>
    </div>`;
}

function renderDetail(p) {
  gallery = p.images?.length ? p.images.map((src, i) => ({ label: `صورة ${num(i + 1)}`, src })) : views;
  $("#pdTabs").parentElement.hidden = false;
  const esc = escapeHtml;
  const reserve = canReserve(p);
  const tag = inStock(p) ? productTag(p) : reserve ? "احجزه" : "نفد";
  const off = discount(p);
  const lowStock = p.stock <= 5;
  const soldOut = !inStock(p);
  const delivery = new Date(Date.now() + 2 * 86400000).toLocaleDateString(LOCALE, { weekday: "long", day: "numeric", month: "long" });
  // تكلفة الشحن للمحافظات اللي بنوصّلها (القاهرة والجيزة) — بتظهر في صفحة المنتج عشان مفيش مفاجآت في الطلب
  const shipRates = Object.entries((typeof shippingSettings !== "undefined" && shippingSettings.rates) || {})
    .filter(([g, r]) => (typeof DELIVERY_ONLY === "undefined" || !DELIVERY_ONLY.length || DELIVERY_ONLY.includes(g)) && r != null)
    .map(([, r]) => Number(r));
  const shipText = shipRates.length
    ? (Math.min(...shipRates) === Math.max(...shipRates) ? `شحن ${fmt(shipRates[0])}` : `الشحن من ${fmt(Math.min(...shipRates))}`)
    : "الشحن بيتحسب وقت الطلب";

  document.title = `${p.name} | GTECH MASR`;
  setWhatsAppProduct(p);
  if (typeof track === "function" && trackedView !== p.id) { trackedView = p.id; track("view_item", { items: [{ id: p.id, name: p.name, price: p.price }] }); }
  qty = 1;
  $('meta[name="description"]').setAttribute("content", p.desc);
  if (!$('link[rel="canonical"]')) {
    document.head.insertAdjacentHTML("beforeend", `<link rel="canonical" href="${new URL(productUrl(p.id), document.baseURI).href}" />`);
  }

  $("#breadcrumb").innerHTML = `
    <a href="./">الرئيسية</a><span>›</span>
    <a href="./?cat=${p.cat}#products">${categoryLabel(p.cat)}</a><span>›</span>
    <b>${esc(p.name)}</b>`;

  const optionsHtml = Object.entries(p.options).filter(([, values]) => values?.length).map(([label, values]) => `
    <div class="pd-option">
      <span class="pd-option__label">${esc(label)}: <b data-opt-value="${esc(label)}">${esc(values[0])}</b></span>
      <div class="chips" data-opt="${esc(label)}">
        ${values.map((v, i) => `<button class="chip ${i === 0 ? "active" : ""}" data-value="${esc(v)}">${esc(v)}</button>`).join("")}
      </div>
    </div>`).join("");

  const alt = soldOut ? altHtml(p, reserve) : "";
  $("#productDetail").innerHTML = `
    ${alt}
    <div class="container pd__grid">
      <div class="gallery">
        <div class="gallery__stage" id="stage" style="--tint:${p.tint}">
          ${tag ? `<span class="product__tag ${tag === "جديد" ? "product__tag--new" : tag === "نفد" ? "product__tag--out" : reserve ? "product__tag--reserve" : ""}">${esc(tag)}</span>` : ""}
          ${productVisual(p, SEO_MAIN && SEO_MAIN.key === gallery[0].src ? SEO_MAIN.src : gallery[0].src, 'class="gallery__main" id="mainView" fetchpriority="high"')}
        </div>
        <div class="gallery__thumbs">
          ${gallery.map((v, i) => `
            <button class="thumb ${v.src ? "thumb--img" : ""} ${i === 0 ? "active" : ""}" data-view="${i}" style="--tint:${p.tint}" aria-label="${v.label}">
              ${v.src ? productVisual(p, v.src) : `<span style="${v.style}">${v.icon || p.icon}</span><small>${v.label}</small>`}
            </button>`).join("")}
        </div>
      </div>

      <div class="pd__info">
        <a href="./?q=${encodeURIComponent(p.brand)}" class="product__brand">${esc(p.brand)}</a>
        <h1>${esc(p.name)}</h1>
        <div class="pd__meta">
          <span id="pdRating"></span>
          <span id="pdViews" class="pd__views" hidden></span>
          <span class="stock ${reserve ? "stock--reserve" : soldOut ? "stock--out" : lowStock ? "stock--low" : ""}">${reserve ? `بالحجز · يوصلك خلال ${daysTxt(p.preorder.days)}` : soldOut ? "خلص 😕" : lowStock ? `⚠️ باقي ${num(p.stock)} قطع بس` : "✔ متوفر في المخزون"}</span>
        </div>

        <div class="pd__price">
          <b>${fmt(p.price)}</b>
          ${p.old ? `<del>${fmt(p.old)}</del><span class="save">وفّر ${fmt(p.old - p.price)} (${num(off)}%)</span>` : ""}
        </div>
        ${soldOut ? "" : dealTimer(p, true)}
        <p class="pd__terms">${reserve ? "عربون دلوقتي والباقي عند الاستلام" : "💵 الدفع عند الاستلام"} · 🚚 توصيل القاهرة والجيزة</p>
        ${(() => {
          const b = typeof BUNDLES !== "undefined" && BUNDLES.find((x) => x.items.includes(p.id) && bundleAvailable(x));
          return b ? `<a class="pd__bundle" href="./#bundles">🎁 موجود في <b>${b.name}</b> — اشتريه مع السيت أب ووفّر ${fmt(bundleFull(b) - bundlePrice(b))}</a>` : "";
        })()}

        <ul class="pd__highlights">
          ${p.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}
        </ul>

        ${optionsHtml}

        ${reserve ? `
        <section class="pd-reserve" aria-labelledby="pdReserveT">
          <h2 id="pdReserveT">احجزه وإحنا نجيبهولك</h2>
          <ol>
            <li><b>${fmt(reserveDeposit(p))}</b><span>عربون بتحوّله دلوقتي</span></li>
            <li><b>${daysTxt(p.preorder.days)}</b><span>أقصى ميعاد لحد ما يوصلك</span></li>
            <li><b>${fmt(p.price - reserveDeposit(p))}</b><span>الباقي (غير الشحن) للمندوب لما تستلم</span></li>
          </ol>
          <p>لو اتأخر عن الميعاد أو ماقدرناش نجيبه، العربون بيرجعلك كامل.</p>
        </section>` : ""}

        <div class="pd__buy">
          <div class="stepper">
            <button id="qtyPlus" aria-label="زيادة">+</button>
            <span id="qtyVal">${num(qty)}</span>
            <button id="qtyMinus" aria-label="نقص">−</button>
          </div>
          <button class="btn btn--primary pd__buynow" id="buyNow" ${soldOut && !reserve ? "disabled" : ""}>${reserve ? "احجزه دلوقتي" : soldOut ? "خلص 😕" : "اطلبه دلوقتي"}</button>
          <button ${reserve ? "hidden" : ""} class="btn btn--ghost pd__addcart" id="addMain" ${soldOut ? "disabled" : ""}>${cartPlusIcon} ${soldOut ? "مش متاح" : "أضف للسلة"}</button>
          <button class="icon-btn pd__wish ${wishlist.includes(p.id) ? "active" : ""}" data-wish="${p.id}" aria-label="أضف للمفضلة">${heartIcon}</button>
          <button class="icon-btn pd__compare ${compareList.includes(p.id) ? "active" : ""}" data-compare="${p.id}" aria-label="قارن" title="قارن بمنتج تاني">⚖️</button>
          <button class="icon-btn" id="shareBtn" aria-label="مشاركة">
            <svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>
          </button>
        </div>

        <p class="pd__bulk" id="pdBulk" hidden>محتاج 5 أو أكتر؟ <a href="business.html">اطلب سعر الكمية</a></p>

        ${soldOut ? "" : `<ul class="pd__assure">
          <li>💵 الدفع عند الاستلام</li>
          <li>🔄 مش عاجبك؟ رجّعه خلال 14 يوم</li>
          <li>🚚 توصيل القاهرة والجيزة</li>
        </ul>`}

        ${soldOut ? "" : `<a class="btn pd__wa" id="waOrder" href="#" target="_blank" rel="noopener">
          ${WA_ICON}
          اطلب أو اسأل على واتساب</a>`}

        ${typeof fitProduct === "function" && fitProduct(p) && fitProduct(p).t !== "usb" ? `
        <section class="pd-fit" aria-labelledby="pdFitT">
          <h2 id="pdFitT">يركب عندك؟</h2>
          <div id="pdFit"></div>
        </section>` : ""}

        <div class="pd__alerts" id="pdAlerts">${alertButtonsHtml(p)}</div>

        ${soldOut ? "" : setupRecsHtml([p])}

        <div class="pd__perks">
          <div><span>💵</span><p>${reserve ? `عربون <b>${fmt(reserveDeposit(p))}</b> والباقي عند الاستلام` : "الدفع <b>عند الاستلام</b> — ادفع لما يوصلك"}</p></div>
          <div><span>🚚</span><p><b>${shipText}</b> للقاهرة والجيزة${reserve ? "" : ` · متوقع ${delivery}`}</p></div>
          <div><span>🛡️</span><p>${hasWarranty(p) ? `ضمان لمدة <b>${esc(warrantyText(p))}</b>` : warrantyText(p) ? "المنتج ده <b>من غير ضمان</b>" : `الضمان: <b>${WARRANTY_ASK}</b>`}</p></div>
          <div><span>🔄</span><p><a href="policies.html#returns">استرجاع أو استبدال خلال <b>14 يوم</b></a></p></div>
        </div>
      </div>
    </div>

    ${compareBoxHtml(p)}

    ${reviewVideoHtml(p)}

    <div class="buybar" id="buybar">
      <div class="buybar__info">${productVisual(p)}<div><small>${esc(p.name)}</small><b>${fmt(p.price)}</b></div></div>
      ${soldOut ? "" : `<a class="buybar__wa" id="waBar" href="#" target="_blank" rel="noopener" aria-label="اطلب على واتساب">${WA_ICON}</a>`}
      ${alt && !reserve ? '<a class="btn btn--primary" href="#pdAltT" data-goalt>شوف البديل</a>' : ""}
      <button class="btn btn--primary" id="addBar" ${alt && !reserve ? "hidden" : ""} ${soldOut && !reserve ? "disabled" : ""}>${reserve ? "احجزه" : soldOut ? "خلص 😕" : "اطلبه"}</button>
    </div>`;

  $("#panel-desc").innerHTML = `
    <div class="desc">
      <div>
        <h3>عن المنتج</h3>
        <p>${esc(p.desc)}</p>
      </div>
      <div class="desc__grid">
        ${p.highlights.map((h, i) => `<div class="desc__card"><span>${["⚡", "✨", "🔋", "🛡️"][i % 4]}</span><p>${esc(h)}</p></div>`).join("")}
      </div>
    </div>`;

  $("#panel-specs").innerHTML = `
    <table class="specs">
      <tbody>
        <tr><th>الماركة</th><td>${esc(p.brand)}</td></tr>
        <tr><th>القسم</th><td>${categoryLabel(p.cat)}</td></tr>
        ${Object.entries(p.specs).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}
        <tr><th>الضمان</th><td>${hasWarranty(p) ? `ضمان ${esc(warrantyText(p))}` : warrantyText(p) ? "من غير ضمان" : WARRANTY_ASK}</td></tr>
      </tbody>
    </table>`;

  renderReviews(p);
  bindDetail(p);
  showViews(p.id);
}

// ============ عدّاد المشاهدات ============
// أرقام حقيقية من عدّاد الزوار (productViews: كل زائر بيتعد مرة واحدة في اليوم لكل منتج، ومتصفح صاحب المتجر مش بيتعد).
// tools/build-seo.mjs بيجمعها وقت النشر في p/views.json، فالصفحة مش بتقرا من Firestore خالص.
// بنخبي العدّاد لو الرقم أقل من VIEWS_MIN عشان المنتجات الجديدة ماتبانش فاضية.
const VIEWS_MIN = 20;
let viewsJob = null;
function showViews(id) {
  viewsJob ||= fetch("p/views.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  viewsJob.then((all) => {
    const n = Number(all?.[id]) || 0;
    const el = $("#pdViews");
    if (!el || n < VIEWS_MIN) return;
    el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>${num(n)} مشاهدة`;
    el.hidden = false;
  });
}

// ============ التقييمات (من العملاء بس) ============
let reviewFormOpen = false;
function renderReviews(p) {
  const list = reviewsFor(p.id);
  const { count, avg } = reviewSummary(p.id);
  const mine = myReviewFor(p.id);
  $("#reviewsCount").textContent = count ? `(${num(count)})` : "";
  $("#pdRating").innerHTML = count
    ? `<span class="product__rating">${stars(avg)}</span> <b>${num(Number(avg.toFixed(1)))}</b> <a href="#pdTabs" data-goto="reviews">(${num(count)} تقييم)</a><span class="dot"></span>`
    : `<a href="#pdTabs" data-goto="reviews" class="pd-rate-first">⭐ قيّم المنتج ده</a><span class="dot"></span>`;

  const dist = [5, 4, 3, 2, 1].map((s) => {
    const n = list.filter((r) => r.stars === s).length;
    return { s, pct: count ? Math.round((n / count) * 100) : 0 };
  });
  const pickValue = mine?.stars || 5;
  const form = `
    <form class="rv__form" id="reviewForm" ${reviewFormOpen ? "" : "hidden"}>
      <h3>${mine ? "عدّل تقييمك" : "اكتب تقييمك"}</h3>
      <div class="rv__stars" id="starPick" data-value="${pickValue}">
        ${[1, 2, 3, 4, 5].map((s) => `<button type="button" data-star="${s}" class="${s <= pickValue ? "on" : ""}" aria-label="${num(s)} نجوم">★</button>`).join("")}
      </div>
      <textarea name="text" placeholder="إيه رأيك في المنتج؟ (اختياري)" rows="3" maxlength="500">${escapeHtml(mine?.text || "")}</textarea>
      <button class="btn btn--primary" type="submit">${mine ? "حفظ التعديل" : "نشر التقييم"}</button>
    </form>`;

  $("#panel-reviews").innerHTML = `
    <div class="rv ${count ? "" : "rv--empty"}">
      ${count ? `
        <div class="rv__summary">
          <b>${num(Number(avg.toFixed(1)))}</b>
          <span class="product__rating">${stars(avg)}</span>
          <small>من ${num(count)} تقييم</small>
          <div class="rv__bars">
            ${dist.map((d) => `<div class="rv__bar"><span>${num(d.s)} ★</span><i><em style="width:${d.pct}%"></em></i><small>${num(d.pct)}%</small></div>`).join("")}
          </div>
        </div>` : ""}
      <div class="rv__list">
        ${count ? "" : `<div class="rv__none"><span>⭐</span><b>لسه محدش قيّم المنتج ده</b><p class="muted">جرّبته؟ كن أول واحد يقول رأيه ويساعد غيره يختار.</p></div>`}
        <button class="btn ${count ? "btn--ghost" : "btn--primary"}" id="writeReview" ${reviewFormOpen ? "hidden" : ""}>✍️ ${mine ? "عدّل تقييمك" : "قيّم المنتج"}</button>
        ${form}
        ${list.map((r) => `
          <article class="review">
            <div class="stars">${stars(r.stars)}</div>
            ${r.text ? `<p>${escapeHtml(r.text)}</p>` : ""}
            <div class="review__author"><span class="avatar">${escapeHtml(r.name.trim()[0] || "؟")}</span><div><b>${escapeHtml(r.name)}</b><small>${new Date(r.createdAt).toLocaleDateString(LOCALE, { day: "numeric", month: "long", year: "numeric" })}</small></div></div>
          </article>`).join("")}
      </div>
    </div>`;

  $("#writeReview").addEventListener("click", () => requireLogin(() => {
    reviewFormOpen = true;
    renderReviews(p);
    $("#reviewForm textarea").focus();
  }, "سجّل دخولك عشان تقيّم المنتج"));

  const pick = $("#starPick");
  pick.addEventListener("click", (e) => {
    const b = e.target.closest("[data-star]");
    if (!b) return;
    pick.dataset.value = b.dataset.star;
    pick.querySelectorAll("button").forEach((x) => x.classList.toggle("on", +x.dataset.star <= +b.dataset.star));
  });
  $("#reviewForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("[type=submit]");
    btn.disabled = true;
    btn.textContent = "جاري الحفظ…";
    const starsValue = +pick.dataset.value;
    const text = e.target.text.value.trim().slice(0, 500);
    reviewFormOpen = false; // الصفحة بتترسم تاني أول ما التقييم يتحفظ
    try {
      await saveReview(p.id, starsValue, text);
      renderReviews(p);
      toast("⭐ شكراً! تقييمك اتنشر");
    } catch (err) {
      console.error(err);
      reviewFormOpen = true;
      btn.disabled = false;
      btn.textContent = "جرّب تاني";
      toast(err.code === "not-buyer" ? "⭐ التقييم متاح للي اشترى المنتج واستلمه بس، من نفس الجهاز اللي طلب منه" : "❌ التقييم ماتحفظش، جرّب تاني");
    }
  });
}
document.addEventListener("reviewschange", () => {
  const p = findProduct(productId);
  if (p && $("#panel-reviews")) renderReviews(p);
});

function selectedOptions() {
  return [...$$("[data-opt]")].map((g) => g.querySelector(".chip.active").dataset.value).join(" · ");
}

function bindDetail(p) {
  // المعرض
  $$(".thumb").forEach((t) =>
    t.addEventListener("click", () => {
      const v = gallery[+t.dataset.view];
      $$(".thumb").forEach((x) => x.classList.toggle("active", x === t));
      let main = $("#mainView");
      if (v.src) {
        main.outerHTML = productVisual(p, v.src, 'class="gallery__main" id="mainView"');
        main = $("#mainView");
      } else {
        main.textContent = v.icon || p.icon;
        main.style.cssText = v.style;
      }
      main.classList.remove("swap");
      void main.offsetWidth;
      main.classList.add("swap");
    })
  );
  const stage = $("#stage");
  stage.addEventListener("mousemove", (e) => {
    const r = stage.getBoundingClientRect();
    stage.style.setProperty("--x", ((e.clientX - r.left) / r.width - 0.5) * 20 + "deg");
    stage.style.setProperty("--y", ((e.clientY - r.top) / r.height - 0.5) * -20 + "deg");
  });
  stage.addEventListener("mouseleave", () => { stage.style.setProperty("--x", "0deg"); stage.style.setProperty("--y", "0deg"); });

  // الخيارات
  $$("[data-opt]").forEach((group) =>
    group.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      group.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === chip));
      $(`[data-opt-value="${group.dataset.opt}"]`).textContent = chip.dataset.value;
    })
  );

  // الكمية
  const maxQty = canReserve(p) ? RESERVE_MAX : p.stock;
  const setQty = (n) => { qty = Math.max(1, Math.min(Math.max(maxQty, 1), n)); $("#qtyVal").textContent = num(qty); $("#pdBulk").hidden = qty < 5; };
  $("#qtyPlus").addEventListener("click", () => {
    if (qty >= maxQty) toast(`أقصى كمية متاحة ${num(maxQty)}`);
    setQty(qty + 1);
  });
  $("#qtyMinus").addEventListener("click", () => setQty(qty - 1));

  if ($("#pdFit")) fitMount($("#pdFit"), { product: p });

  const add = () => addToCart(p.id, qty, selectedOptions());
  $("#addMain").addEventListener("click", add);
  $("#pdReviewPlay")?.addEventListener("click", (e) => {
    const video = e.currentTarget.previousElementSibling;
    e.currentTarget.remove();
    video.controls = true;
    video.play().catch(() => {});
  });

  const buy = () => {
    const opts = selectedOptions();
    if (canReserve(p)) return void (location.href = `reserve.html?id=${p.id}&q=${qty}${opts ? `&o=${encodeURIComponent(opts)}` : ""}`);
    const b = p.bundle && BUNDLES.find((x) => x.id === p.bundle);
    const has = () => (b ? bundleInCart(b) : cart.some((i) => i.id === p.id && (i.opts || "") === opts));
    // بيضيف للسلة بس، والعميل هو اللي بيفتح السلة ويأكد طلبه (طلب صاحب المتجر). الباقة ليها رسالتها وبتفتح السلة لوحدها
    if (has()) { // موجود قبل كده: مانزوّدش الكمية من غير ما نقول
      const n = b ? 0 : cart.find((i) => i.id === p.id && (i.opts || "") === opts).qty;
      return toast(b ? "الباقة دي موجودة في السلة. افتح السلة وأكّد طلبك" : `المنتج ده موجود في السلة (الكمية ${num(n)}). افتح السلة وأكّد طلبك`);
    }
    add();
    if (!b && has()) toast(`✅ "${p.name}" اتضاف للسلة. افتح السلة وأكّد طلبك`);
  };
  $("#addBar").addEventListener("click", buy);
  $("#buyNow").addEventListener("click", buy);

  // طلب سريع على واتساب: رسالة جاهزة باسم المنتج والسعر والكمية والخيارات
  const waOrder = (e) => {
    const opts = selectedOptions();
    const text = [
      "السلام عليكم، عايز أطلب:",
      `🛒 ${p.name}${opts ? ` (${opts})` : ""}`,
      `🔢 الكمية: ${qty}`,
      `💰 السعر: ${(p.price * qty).toLocaleString("en-US")} ج.م`,
      new URL(productUrl(p.id), document.baseURI).href,
    ].join("\n");
    e.currentTarget.href = waLink(text);
    if (typeof track === "function") track("whatsapp_order", { items: [{ id: p.id, name: p.name, price: p.price, qty }] });
  };
  $("#waOrder")?.addEventListener("click", waOrder);
  $("#waBar")?.addEventListener("click", waOrder);

  $("#shareBtn").addEventListener("click", async () => {
    try {
      if (navigator.share) await navigator.share({ title: p.name, url: location.href });
      else { await navigator.clipboard.writeText(location.href); toast("🔗 تم نسخ رابط المنتج"); }
    } catch {}
  });

  // شريط الشراء السفلي للموبايل
  new IntersectionObserver(([e]) => $("#buybar").classList.toggle("show", !e.isIntersecting && e.boundingClientRect.top < 0))
    .observe($("#buyNow"));
}

function showPanel(name) {
  $$(".pd-tab").forEach((t) => t.classList.toggle("active", t.dataset.panel === name));
  $$(".pd-panel").forEach((p) => p.classList.toggle("active", p.id === "panel-" + name));
}
document.addEventListener("click", (e) => {
  if (!e.target.closest("[data-goalt]")) return;
  e.preventDefault(); // <base> في صفحات p/
  $(".pd-alt").scrollIntoView({ behavior: "smooth", block: "start" });
});
// "قيّم المنتج" / "(٣ تقييم)" تحت اسم المنتج ← تاب التقييمات في نفس الصفحة
document.addEventListener("click", (e) => {
  const go = e.target.closest("[data-goto]");
  if (!go) return;
  e.preventDefault(); // من غير ده صفحات p/ (اللي فيها <base>) كانت بتروح للرئيسية
  showPanel(go.dataset.goto);
  $("#pdTabs").scrollIntoView({ behavior: "smooth", block: "start" });
});
$("#pdTabs")?.addEventListener("click", (e) => {
  const t = e.target.closest(".pd-tab");
  if (t) showPanel(t.dataset.panel);
});

function renderRelated(list) {
  $("#relatedGrid").innerHTML = list.map(productCard).join("");
}

// بيعرض المنتج، وبيتعاد لو بياناته اتغيرت من لوحة التحكم
let shownVersion = null;
function initPage() {
  const product = findProduct(productId);
  const visible = product && isForSale(product);
  const version = visible ? JSON.stringify(product) : `missing:${catalogLoaded}`;
  if (version === shownVersion) return;
  shownVersion = version;
  if (!visible) return notFound();
  renderDetail(product);
  if (location.hash === "#notify" && !inStock(product) && typeof openAlert === "function" && !hasMyAlert(product.id, "stock")) {
    history.replaceState(null, "", location.pathname + location.search);
    openAlert(product, "stock");
  }
  const avail = (a, b) => inStock(b) - inStock(a);
  const same = shopProducts().filter((x) => x.cat === product.cat && x.id !== product.id).sort(avail);
  const others = shopProducts().filter((x) => x.cat !== product.cat).sort(avail);
  renderRelated([...same, ...others].slice(0, 4));
}

document.addEventListener("productschange", initPage);
document.addEventListener("alertschange", () => {
  const p = findProduct(productId);
  if (p && $("#pdAlerts")) $("#pdAlerts").innerHTML = alertButtonsHtml(p);
});
document.addEventListener("catalogloaded", initPage);
initPage();
reveal(".pd-tabs, #related .section__head");
