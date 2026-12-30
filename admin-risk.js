// ============ لوحة التحكم: تقييم العميل قبل الشحن ============
// من تاريخ طلبات نفس الرقم: 🟢 استلم قبل كده · 🟡 جديد أو متذبذب · 🔴 لغى قبل كده أو المندوب ماقدرش يوصله ومااستلمش ولا مرة.
// "المندوب ماقدرش يوصله" بيتسجل لما تدوس "📵 العميل مابيردش"، وتقدر تعلّم العميل بإيدك (موثوق / مش جاد).
// العلامات في adminData/customers: { "01xxxxxxxxx": { noAnswer, lastNoAnswer, flag: "good"|"bad" } }

const RISK_BIG = 3000; // أوردر أكبر من كده من عميل جديد ← كلّمه قبل الشحن
const RISK_INFO = {
  green: { icon: "🟢", label: "عميل موثوق" },
  yellow: { icon: "🟡", label: "عميل جديد" },
  red: { icon: "🔴", label: "خلي بالك" },
};

function customerRisk(o) {
  const ph = privPhone(o.customer?.phone);
  const past = orders.filter((x) => x.id !== o.id && privPhone(x.customer?.phone) === ph);
  const delivered = past.filter((x) => x.status === "delivered").length;
  const cancelled = past.filter((x) => x.status === "cancelled").length;
  const open = past.filter((x) => ["new", "confirmed", "shipped"].includes(x.status)).length;
  const mark = privGet("customers")[ph] || {};
  const noAnswer = mark.noAnswer || 0;
  const reasons = [];
  if (delivered) reasons.push(`استلم ${num(delivered)} ${delivered === 1 ? "أوردر" : "أوردرات"} قبل كده`);
  if (cancelled) reasons.push(`${num(cancelled)} ${cancelled === 1 ? "أوردر اتلغى" : "أوردرات اتلغت"} قبل كده`);
  if (noAnswer) reasons.push(`المندوب ماقدرش يوصله ${noAnswer === 1 ? "مرة" : `${num(noAnswer)} مرات`}`);
  if (open) reasons.push(`عنده ${num(open)} ${open === 1 ? "أوردر تاني مفتوح" : "أوردرات تانية مفتوحة"}`);
  if (!past.length && !noAnswer) reasons.push("أول أوردر ليه");

  let level;
  if (mark.flag === "bad") { level = "red"; reasons.unshift("إنت علّمته إنه مش جاد"); }
  else if (mark.flag === "good") { level = "green"; reasons.unshift("إنت علّمته إنه موثوق"); }
  else if (!delivered && (cancelled || noAnswer)) level = "red";
  else if (delivered && cancelled < delivered && noAnswer < delivered) level = "green";
  else level = "yellow";

  const total = o.totals?.total || 0;
  const express = o.shipping?.method === "express";
  let advice = "";
  if (level === "red") advice = "كلّمه تليفون بنفسك قبل ما المندوب يتحرك، أو اطلب عربون قبل الشحن.";
  else if (level === "yellow" && (total >= RISK_BIG || express)) advice = `${total >= RISK_BIG ? "أوردر كبير" : "شحن سريع"} من عميل ${delivered ? "متذبذب" : "جديد"}: كلّمه تليفون وأكّد العنوان والميعاد قبل ما المندوب يتحرك.`;
  return { level, reasons, advice, phone: ph, mark, info: RISK_INFO[level] };
}

const riskChip = (o) => {
  const r = customerRisk(o);
  return `<span class="risk-chip risk-chip--${r.level}" title="${escapeHtml(r.reasons.join(" · "))}">${r.info.icon} ${r.info.label}</span>`;
};

// العربون: 10% مقرّب لأقرب 50، وأقل حاجة 200 ج.م
const riskDeposit = (total) => Math.min(total, Math.max(200, Math.round((total * 0.1) / 50) * 50));

function riskBox(o) {
  const r = customerRisk(o);
  const active = ["new", "confirmed"].includes(o.status);
  const ip = transferTarget("instapay"), vf = transferTarget("vodafone");
  const dep = riskDeposit(o.totals?.total || 0);
  const egpTxt = (n) => `${Number(n).toLocaleString("en-US")} ج.م`;
  const depositMsg = [
    `أهلاً ${o.customer.name} 👋`,
    `معاك GTECH MASR بخصوص طلبك رقم ${o.id}`,
    ``,
    `عشان نجهّز الطلب ونحجزله المندوب، محتاجين عربون ${egpTxt(dep)} بيتخصم من الإجمالي (${egpTxt(o.totals.total)})، والباقي ${egpTxt(o.totals.total - dep)} تدفعه عند الاستلام.`,
    ``,
    `تقدر تحوّل على:`,
    ip ? `⚡ إنستاباي: ${ip}` : null,
    vf ? `📱 فودافون كاش: ${vf}` : null,
    ``,
    `وابعتلنا صورة التحويل هنا، وأول ما توصل هنجهّز طلبك على طول 🙏`,
  ].filter((l) => l !== null).join("\n");
  return `
    <div class="risk-box risk-box--${r.level}">
      <p><b>${r.info.icon} ${r.info.label}</b> <small>${escapeHtml(r.reasons.join(" · "))}</small></p>
      ${r.advice && active ? `<p class="risk-advice">💡 ${escapeHtml(r.advice)}</p>` : ""}
      <div class="od-contact">
        ${active && r.level !== "green" && (ip || vf) ? `<a class="btn btn--ghost btn--sm" href="${waLink(depositMsg, "2" + o.customer.phone)}" target="_blank" rel="noopener" title="رسالة بعربون ${egpTxt(dep)} على بيانات التحويل اللي في «الشحن والدفع»">💵 اطلب عربون ${num(dep)}</a>` : ""}
        <button type="button" class="btn btn--ghost btn--sm ${r.mark.flag === "good" ? "is-on" : ""}" data-risk-flag="good">${r.mark.flag === "good" ? "✔ موثوق" : "⭐ علّمه موثوق"}</button>
        <button type="button" class="btn btn--ghost btn--sm ${r.mark.flag === "bad" ? "is-on" : ""}" data-risk-flag="bad">${r.mark.flag === "bad" ? "✔ مش جاد" : "🚩 علّمه مش جاد"}</button>
      </div>
    </div>`;
}

document.addEventListener("click", async (e) => {
  const body = e.target.closest("#drawerBody");
  if (!body || !openId) return;
  const o = orders.find((x) => x.id === openId);
  if (!o) return;
  const ph = privPhone(o.customer.phone);
  const cur = privGet("customers")[ph] || {};
  // "📵 العميل مابيردش": بنسجّل المحاولة على رقم العميل (مرة واحدة لكل أوردر)
  if (e.target.closest("[data-no-answer]")) {
    const seen = cur.noAnswerOrders || [];
    if (!seen.includes(o.id)) {
      await privPatch("customers", { [ph]: { ...cur, noAnswer: (cur.noAnswer || 0) + 1, lastNoAnswer: new Date().toISOString(), noAnswerOrders: [...seen, o.id].slice(-10) } });
    }
    return;
  }
  const f = e.target.closest("[data-risk-flag]");
  if (f) {
    const flag = cur.flag === f.dataset.riskFlag ? null : f.dataset.riskFlag;
    const next = { ...cur };
    if (flag) next.flag = flag; else delete next.flag;
    await privPatch("customers", { [ph]: Object.keys(next).length ? next : null });
    toast(flag === "bad" ? "🚩 اتعلّم إنه مش جاد — هيبان على أي أوردر جاي من الرقم ده" : flag === "good" ? "⭐ اتعلّم إنه موثوق" : "اتشالت العلامة");
  }
});

document.addEventListener("privchange", () => {
  if (typeof render === "function" && orders.length) render();
  if (openId) openOrder(openId, false);
});
document.addEventListener("dashboardready", () => privLoad("customers"));
if (!$("#dashboard").hidden) privLoad("customers");

// ============ فحص أسعار الطلب ============
// الطلب بيتبني في متصفح العميل، فبنعيد حسابه هنا من الأول: سعر كل منتج، والخصم، والشحن، والعربون.
// أي حاجة أقل من اللي الموقع كان بيعرضه وقت الطلب بتتعلّم بالأحمر.
// الطلب اللي متسجّل من حسابك (واتساب) بيتصدّق في الشحن، وفي السعر والخصم لو سعر متفق عليه.

// سجل الأسعار بتاريخها (ملف ثابت بيتحدّث مع كل نشر، مش Firestore): عشان لو غيّرت السعر بعد الطلب مايطلعش تنبيه غلط
let priceHist = null;
const RISK_DAY = 864e5;
const riskDay = (d) => Date.parse(d + "T00:00:00Z");

// أقل سعر كان ظاهر على الموقع للمنتج يوم الطلب (أو دلوقتي)
function lowestSitePrice(p, o) {
  const at = Date.parse(o.createdAt);
  // طلب «جديد» بتاريخ قديم: التاريخ بيكتبه متصفح العميل، فبنقارنه بسعر النهارده بس
  const h = o.status === "new" && Date.now() - at > 3 * RISK_DAY ? [] : priceHist?.[p.id] || [];
  const seen = h.filter(([d], i) => at >= riskDay(d) - RISK_DAY && (!h[i + 1] || at <= riskDay(h[i + 1][0]) + RISK_DAY)).map(([, v]) => v);
  const deal = typeof PRODUCT_DEALS !== "undefined" && PRODUCT_DEALS[p.id];
  const now = [p.price, ...(deal && p.price === deal.price ? [deal.after] : [])];
  const pct = (typeof CATEGORY_SALES !== "undefined" && Number(CATEGORY_SALES[p.cat])) || 0;
  const low = Math.min(...[...now.map((v) => Math.round(v * (1 - pct / 100))), ...seen].filter((v) => v > 0));
  // السجل لسه ماتحمّلش والمنتج اتعدّل بعد الطلب: ممكن السعر هو اللي اتغيّر
  return !priceHist?.[p.id] && p.updatedAt > o.createdAt ? low * 0.9 : low;
}

// نسبة الكود يوم الطلب (0 لو مش شغال). خصم التطبيق متوقف: لو رجع (APP_FIRST_ON في checkout.js) ضيف كوده هنا
function promoRate(code, o) {
  if (!code) return 0;
  const day = new Date(o.createdAt).toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  const partner = Object.hasOwn(PARTNER_CODES, code) ? PARTNER_CODES[code] : null;
  if (partner) return day <= partner.last ? partner.rate : 0;
  if (PROMO_CODES_ON && ["GTECH10", "SHUKRAN10"].includes(code)) return 0.1;
  return REFERRAL_ON && /^(REF|REWARD)-/.test(code) ? REF_RATE : 0;
}

// الخصم المفروض: الباقات الكاملة في الطلب (بنفس حساب السلة) + الكود لو شغال
function expectedDiscount(o, items) {
  const qty = (id) => items.filter((i) => i.id === id).reduce((s, i) => s + i.qty, 0);
  const price = (id) => items.find((i) => i.id === id)?.price || 0;
  const bundle = (typeof BUNDLES === "undefined" ? [] : BUNDLES).reduce((s, b) => {
    const sets = Math.min(...b.items.map(qty));
    if (!(sets > 0)) return s;
    const full = b.items.reduce((x, id) => x + price(id), 0);
    return s + sets * (b.price > 0 && b.price < full ? full - b.price : Math.round((full * (b.off || 0)) / 100));
  }, 0);
  return bundle + Math.round((o.totals.subtotal - bundle) * promoRate(o.promo, o));
}

// اسم المنتج في الطلب بتاع الرقم ده فعلاً؟ (لو الاسم اتعدّل بعد الطلب: يكفي نص الكلمات)
function sameProduct(i, p, o, catalog) {
  if (i.name === p.name) return true;
  if (catalog.some((x) => x.id !== p.id && x.name === i.name) || !(p.updatedAt > o.createdAt)) return false;
  const words = (t) => new Set(searchNorm(t).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1));
  const a = words(i.name), b = words(p.name);
  return [...a].filter((w) => b.has(w)).length >= Math.max(a.size, b.size) / 2;
}

function priceIssues(o) {
  const issues = [];
  const t = o.totals || {};
  const items = Array.isArray(o.items) ? o.items : [];
  if (o.incomplete) issues.push("بيانات الطلب ناقصة أو مش مكتوبة صح، راجعه مع العميل قبل ما تأكده");
  const n = (v) => (typeof v === "number" && isFinite(v) ? v : NaN);
  const sum = items.reduce((s, i) => s + n(i.price) * n(i.qty), 0);
  if (items.some((i) => !Number.isInteger(i.qty) || i.qty < 1 || !(n(i.price) > 0))) issues.push("فيه منتج كميته أو سعره مش منطقي");
  if (!(Math.abs(sum - n(t.subtotal)) <= 1)) issues.push(`مجموع المنتجات ${fmt(sum)} مش زي المجموع المكتوب ${fmt(t.subtotal || 0)}`);
  if (!(Math.abs(n(t.subtotal) + n(t.shipping) - n(t.discount || 0) - n(t.total)) <= 1)) issues.push("الإجمالي مش مطابق للمجموع + الشحن − الخصم");
  if (n(t.shipping) < 0 || n(t.discount) < 0) issues.push("شحن أو خصم بالسالب");
  const mine = typeof isMyEntry === "function" && isMyEntry(o);
  const agreed = !!o.agreedPrice && mine; // سعر متفق عليه على واتساب
  // المقارنة بالموقع: بس للطلبات اللي لسه ماتشحنتش
  const catalog = typeof productsLoaded !== "undefined" && productsLoaded && adminProducts.length ? adminProducts : null;
  if (["new", "confirmed"].includes(o.status)) {
    if (catalog) items.forEach((i) => {
      const p = catalog.find((x) => x.id === i.id);
      if (!p) return issues.push(`«${i.name}» مش موجود في منتجات الموقع`);
      if (!sameProduct(i, p, o, catalog)) issues.push(`مكتوب «${i.name}»، بس رقم المنتج بتاع «${p.name}»`);
      if (!agreed && n(i.price) < lowestSitePrice(p, o) - 0.5) issues.push(`«${p.name}» في الطلب بـ ${fmt(i.price)} وسعره على الموقع ${fmt(p.price)}`);
    });
    if (!agreed) {
      const due = expectedDiscount(o, items);
      if (n(t.discount) > due + 1) issues.push(`فيه خصم ${fmt(t.discount)}، والمفروض ${due > 0 ? fmt(due) : "مفيش خصم"}${o.promo && !promoRate(o.promo, o) ? ` (الكود «${o.promo}» مش شغال)` : ""}`);
    }
    if (!mine) {
      const fee = shipCost(o.address?.gov, "standard", t.subtotal);
      if (fee === null) issues.push(`العنوان في «${o.address?.gov || "محافظة مش مكتوبة"}»، ودي مش من المحافظات اللي بنوصّلها`);
      else if (n(t.shipping) < fee && privGet("shipOk")[o.id] !== t.shipping) issues.push(`الشحن في الطلب ${fmt(t.shipping)}، وسعره على الموقع ${fmt(fee)}. لو ده اتفاقك مع العميل، دوس «تعديل» جنب الشحن واكتب نفس الرقم`);
    }
    if (o.preorder && catalog) {
      const i = items[0], p = i && catalog.find((x) => x.id === i.id), rule = p?.preorder;
      if (items.length !== 1 || !(rule?.pct > 0)) issues.push("ده مكتوب حجز مسبق، والمنتج مش مفتوح للحجز");
      else {
        const dep = reserveDeposit({ price: i.price, preorder: rule }, i.qty);
        if (n(o.preorder.deposit) < dep) issues.push(`العربون في الطلب ${fmt(o.preorder.deposit)}، والمفروض ${fmt(dep)}`);
        if (o.preorder.days < rule.days) issues.push(`الحجز مكتوب إنه هيوصل خلال ${daysTxt(o.preorder.days)}، والمكتوب على الموقع ${daysTxt(rule.days)}`);
      }
    }
  }
  if (issues.length && !mine && (o.agreedPrice || o.enteredBy === "admin")) issues.push("الطلب متسجّل كطلب واتساب من حساب غير حسابك، راجعه مع اللي سجّله");
  return issues;
}

const priceChip = (o) => {
  const issues = priceIssues(o);
  return issues.length ? `<span class="risk-chip risk-chip--red" title="${escapeHtml(issues.join(" · "))}">⚠️ السعر مش مطابق</span>` : "";
};

function priceBox(o) {
  const issues = priceIssues(o);
  if (!issues.length) return "";
  return `
    <div class="risk-box risk-box--red">
      <p><b>⚠️ أسعار الطلب ده مش مطابقة للموقع</b></p>
      <ul class="price-issues">${issues.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>
      <p class="risk-advice">💡 ماتأكدش الطلب بالسعر ده. كلّم العميل بالسعر الصح، أو الغي الطلب لو شكله متلاعب فيه.</p>
    </div>`;
}

// أول ما المنتجات أو سجل الأسعار أو أسعار الشحن تتحمّل نعيد رسم الطلبات عشان المقارنة تظهر
const redrawChecks = () => { if (typeof render === "function" && typeof orders !== "undefined" && orders.length) render(); };
["adminproducts", "shippingchange"].forEach((e) => document.addEventListener(e, redrawChecks));
fetch("p/prices.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d?.items) { priceHist = d.items; redrawChecks(); } }).catch(() => {});
document.addEventListener("dashboardready", () => privLoad("shipOk").then(redrawChecks));
if (!$("#dashboard").hidden) privLoad("shipOk").then(redrawChecks);
