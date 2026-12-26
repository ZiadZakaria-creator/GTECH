// ============ طلب من واتساب ============
// العميل بيبعت طلبه على واتساب ← الأدمن يسجّله هنا، فيظهر في الطلبات والإحصائيات زي طلبات الموقع.
// الطلب بيتربط بحساب الأدمن (قواعد الأمان)، فالعميل مش هيشوفه في "طلباتي" — الأدمن بيبلّغه بالحالة على واتساب.
// • «الصق رسالة العميل»: قواعد ثابتة بتطلّع الموبايل والاسم والعنوان والمنتجات. مفيش حاجة بتتبعت لأي حد.
// • الباقات (BUNDLES): بتتسجّل بقطعها والخصم بتاعها، زي الموقع بالظبط، عشان المخزون يتخصم من القطع نفسها.
// • السعر المتفق عليه بيتكتب في price، وسعر الموقع بيتحفظ في listPrice عشان يبان الفرق.
const MO_MAX = 500; // أكبر كمية للمنتج الواحد في طلب واحد
const moShipLabel = "شحن عادي (2-4 أيام)";
const moQtyOk = (n) => Number.isInteger(n) && n >= 1 && n <= MO_MAX;
const moInt = (v) => { const s = toLatinDigits(String(v ?? "")).replace(/[,٬\s]/g, ""); return /^\d{1,7}$/.test(s) ? Number(s) : NaN; };
const moNorm = (s) => toLatinDigits(String(s || "")).toLowerCase().replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[\u064B-\u0652\u0640]/g, "").replace(/\s+/g, " ").trim();
const moEgp = (n) => `${Number(n).toLocaleString("en-US")} ج.م`;

let moRows = [];        // [{ id, qty, price, opts }] — qty و price نص زي ما اتكتب، ومابيتغيّروش من وراك
let moPay = "cod";      // cod | deposit | full
let moSaved = null;     // آخر طلب اتسجّل (شاشة «اتسجّل»)
let moBusy = false;
let moSeen = new Set(); // منتجات نزلت من الرسالة قبل كده: لو شلتها بإيدك مابترجعش
const moF = () => $("#moForm");

// ---------- المنتجات والباقات ----------
function moInfo(p) {
  const b = typeof BUNDLES !== "undefined" && BUNDLES.find((x) => x.product === p.id);
  if (!b) return { price: p.price, stock: Math.max(0, p.stock ?? 0) };
  const parts = b.items.map((id) => adminProducts.find((x) => x.id === id));
  if (parts.some((q) => !q || q.active === false)) return { b, parts: [], price: p.price, stock: 0 };
  const full = parts.reduce((s, q) => s + q.price, 0);
  const cut = b.price > 0 && b.price < full ? full - b.price : Math.round((full * (b.off || 0)) / 100);
  return { b, parts, full, price: full - cut, stock: Math.max(0, Math.min(...parts.map((q) => q.stock ?? 0))) };
}
const moProduct = (id) => adminProducts.find((x) => x.id === +id);
const moList = () => adminProducts.filter((p) => p.active !== false).map((p) => ({ p, i: moInfo(p) }))
  .sort((a, b) => (b.i.stock > 0) - (a.i.stock > 0) || a.p.name.localeCompare(b.p.name, "ar"));

function moAdd(id, qty = 1) {
  const p = moProduct(id);
  if (!p) return;
  const r = moRows.find((x) => x.id === p.id);
  if (r) r.qty = String((moInt(r.qty) || 0) + qty);
  else moRows.push({ id: p.id, qty: String(qty), price: String(moInfo(p).price), opts: {} });
  moDrawRows();
}

function moDrawRows() {
  $("#moRows").innerHTML = moRows.map((r, n) => {
    const p = moProduct(r.id);
    if (!p) return "";
    const i = moInfo(p);
    const opts = Object.entries(p.options || {}).filter(([, v]) => v.length > 1);
    return `<div class="mo-row" data-n="${n}">
      <span class="mo-thumb">${productVisual(p)}</span>
      <div class="mo-row__name"><b>${escapeHtml(p.name)}</b>${i.b ? `<small>${num(i.parts.length)} قطع، والمخزون بيتخصم من كل قطعة</small>` : ""}</div>
      <button type="button" class="mo-x" data-mo-del aria-label="شيل ${escapeHtml(p.name)}">✕</button>
      ${opts.length ? `<div class="mo-opts">${opts.map(([k, v]) => `<select data-mo-opt="${escapeHtml(k)}" aria-label="${escapeHtml(k)}"><option value="">${escapeHtml(k)}…</option>${v.map((x) => `<option ${r.opts[k] === x ? "selected" : ""}>${escapeHtml(x)}</option>`).join("")}</select>`).join("")}</div>` : ""}
      <div class="mo-row__nums">
        <div class="mo-step"><button type="button" data-mo-step="-1" aria-label="قلل">−</button><input data-mo-k="qty" inputmode="numeric" value="${escapeHtml(r.qty)}" aria-label="الكمية" /><button type="button" data-mo-step="1" aria-label="زوّد">+</button></div>
        <label class="mo-price"><span>سعر القطعة</span><input data-mo-k="price" inputmode="numeric" value="${escapeHtml(r.price)}" aria-label="سعر القطعة" /></label>
        <b class="mo-row__sum"></b>
      </div>
      <small class="mo-note" hidden></small>
      <small class="mo-site" hidden></small>
    </div>`;
  }).join("");
  moPaint();
}

// ---------- الحساب ----------
// كل الأرقام بتتحسب هنا مرة واحدة: للعرض، ولرسالة السعر، وللطلب اللي بيتسجّل
function moCalc() {
  const f = moF(), items = [], bundles = [];
  let bad = "", special = false;
  const push = (p, price, qty, options = "") => {
    const hit = items.find((x) => x.id === p.id && x.price === price && x.options === options);
    if (hit) hit.qty += qty;
    else items.push({ id: p.id, name: p.name, options, price, qty, ...(price !== p.price ? { listPrice: p.price } : {}) });
  };
  const rows = moRows.map((r) => {
    const p = moProduct(r.id), qty = moInt(r.qty), price = moInt(r.price);
    if (!p) return { err: "المنتج ده اتشال من الموقع" };
    const i = moInfo(p);
    const err = !moQtyOk(qty) ? `الكمية لازم تكون رقم من 1 لـ ${MO_MAX}`
      : !(price > 0) ? "اكتب السعر أرقام بس"
      : i.b && !i.parts.length ? "قطعة من الباقة مش موجودة على الموقع"
      : i.b && price > i.full ? `سعر الباقة أكبر من سعر قطعها لوحدها (${fmt(i.full)})` : "";
    if (err) { bad = bad || `${p.name}: ${err}`; return { p, i, err }; }
    if (price !== i.price) special = true;
    if (i.b) {
      i.parts.forEach((q) => push(q, q.price, qty));
      bundles.push({ id: i.b.id, name: i.b.name, sets: qty, amount: (i.full - price) * qty });
    } else push(p, price, qty, Object.entries(r.opts).map(([, v]) => v).filter(Boolean).join(" · "));
    return { p, i, qty, price, sum: price * qty };
  });
  const goods = rows.reduce((s, r) => s + (r.sum || 0), 0); // بعد خصم الباقات
  const bundleOff = bundles.reduce((s, b) => s + b.amount, 0);
  const discRaw = f.discount.value.trim(), disc = discRaw ? moInt(discRaw) : 0;
  if (!(disc >= 0 && disc <= goods)) bad = bad || "الخصم لازم يكون رقم، ومايزيدش عن سعر المنتجات";
  const extra = disc >= 0 && disc <= goods ? disc : 0;
  const auto = shipCost(f.gov.value, "standard", goods);
  const shipRaw = f.ship.value.trim(), ship = shipRaw ? moInt(shipRaw) : auto;
  if (shipRaw && !(ship >= 0)) bad = bad || "سعر الشحن لازم يكون رقم";
  const total = goods - extra + (ship >= 0 ? ship || 0 : 0);
  const depRaw = moInt(f.deposit.value);
  const deposit = moPay === "deposit" && depRaw > 0 && depRaw < total ? depRaw : 0;
  const now = moPay === "full" ? total : deposit;
  return { f, rows, items, bundles, goods, extra, auto, ship, total, deposit, now, rest: total - now, sub: goods + bundleOff, off: bundleOff + extra, special: special || extra > 0, bad, short: stockShort({ items }) };
}

function moPaint() {
  const c = moCalc(), f = c.f;
  $("#moRows").querySelectorAll(".mo-row").forEach((el) => {
    const r = c.rows[+el.dataset.n], note = el.querySelector(".mo-note"), site = el.querySelector(".mo-site");
    if (!r?.p) return;
    const mine = r.i.b ? r.i.parts.map((q) => q.name) : [r.p.name];
    const s = c.short.filter((x) => mine.includes(x.name));
    note.hidden = !r.err && !s.length;
    note.classList.toggle("is-err", !!r.err);
    note.textContent = r.err || s.map((x) => `${r.i.b ? `${x.name}: ` : ""}المتاح ${Math.max(0, x.have)} بس، والمطلوب ${x.need}`).join(" · ");
    const diff = r.err ? 0 : r.i.price - r.price;
    site.hidden = !diff;
    site.innerHTML = diff ? `سعر الموقع ${fmt(r.i.price)} <button type="button" data-mo-reset>رجّعه</button>` : "";
    el.querySelector(".mo-row__sum").textContent = r.err ? "—" : fmt(r.sum);
  });
  $("#moEmpty").hidden = moRows.length > 0;
  f.ship.placeholder = c.auto === null ? "—" : String(c.auto);
  // المكسب: ليك إنت بس، وبيبان لو تكلفة كل المنتجات مكتوبة
  const pr = c.items.length && typeof orderProfit === "function" ? orderProfit({ items: c.items, totals: { subtotal: c.sub, discount: c.off, shipping: c.ship || 0 } }) : null;
  const profit = $("#moProfit");
  profit.hidden = !pr?.complete || !!c.bad;
  profit.classList.toggle("is-loss", !!pr && pr.profit < 0);
  if (!profit.hidden) profit.textContent = pr.profit < 0 ? `خسارة ${fmt(Math.abs(Math.round(pr.profit)))} بالسعر ده` : `مكسبك ${fmt(Math.round(pr.profit))} (ليك إنت بس)`;
  // الدفع
  document.querySelectorAll("[data-mo-pay]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.moPay === moPay)));
  $("#moTransfer").hidden = moPay === "cod";
  $("#moDepositBox").hidden = moPay !== "deposit";
  const to = transferTarget(f.method.value);
  $("#moTo").textContent = to ? `هيحوّل على ${to}` : "رقم التحويل مش مكتوب في «الشحن والدفع»، ابعته للعميل بنفسك";
  $("#moArrivedTxt").textContent = moPay === "deposit" ? "العربون وصلني" : "الفلوس وصلتني";
  // الشريط اللي تحت
  $("#moTotal").textContent = c.items.length ? fmt(c.total) : "—";
  $("#moTotalSub").textContent = !c.items.length ? "ضيف منتج عشان الإجمالي يبان"
    : c.ship === null ? "من غير الشحن، اختار المحافظة"
    : moPay === "cod" ? `شامل ${fmt(c.ship || 0)} شحن · كاش عند الاستلام`
    : moPay === "full" ? "العميل بيحوّله كله، والمندوب مش هيحصّل حاجة"
    : c.deposit ? `عربون ${fmt(c.deposit)} · والمندوب يحصّل ${fmt(c.rest)}` : "اكتب قيمة العربون";
}

// ---------- البحث عن المنتج ----------
function moSearch() {
  const q = moNorm($("#moFind").value), box = $("#moHits");
  const words = q.split(" ").filter(Boolean);
  const all = moList().filter(({ p }) => { const t = moNorm(`${p.name} ${p.brand} ${categories[p.cat] || ""}`); return words.every((w) => t.includes(w)); });
  box.hidden = false;
  box.innerHTML = !productsLoaded ? `<p class="mo-hint">المنتجات لسه بتتحمّل…</p>`
    : all.length ? all.slice(0, q ? 12 : 8).map(({ p, i }) => `<button type="button" class="mo-hit" data-mo-add="${p.id}" ${i.stock ? "" : "disabled"}>
        <span class="mo-thumb">${productVisual(p)}</span><span class="mo-hit__name">${escapeHtml(p.name)}</span>
        <span class="mo-hit__side"><b>${fmt(i.price)}</b><small>${i.stock ? `المتاح ${num(i.stock)}` : "خلص"}</small></span></button>`).join("")
    : `<p class="mo-hint">مفيش منتج بالاسم ده</p>`;
}
const moHideHits = () => { $("#moHits").hidden = true; };

// ---------- قراءة رسالة العميل ----------
const MO_AREAS = {
  "القاهرة": ["مدينة نصر", "مصر الجديدة", "المعادي", "التجمع الخامس", "التجمع الأول", "التجمع التالت", "التجمع", "القاهرة الجديدة", "الرحاب", "مدينتي", "الشروق", "مدينة بدر", "شبرا", "روض الفرج", "الزمالك", "وسط البلد", "عين شمس", "المطرية", "الزيتون", "حدائق القبة", "العباسية", "المقطم", "حلوان", "المعصرة", "دار السلام", "البساتين", "السيدة زينب", "المنيل", "النزهة", "مدينة السلام", "المرج", "جسر السويس", "الزاوية الحمراء", "الساحل", "عابدين", "مصر القديمة", "طرة", "الأميرية"],
  "الجيزة": ["الهرم", "فيصل", "حدائق الأهرام", "الدقي", "المهندسين", "العجوزة", "إمبابة", "الشيخ زايد", "6 أكتوبر", "السادس من أكتوبر", "أكتوبر", "حدائق أكتوبر", "الوراق", "بولاق الدكرور", "العمرانية", "المنيب", "الحوامدية", "البدرشين", "الصف", "أبو النمرس", "كرداسة", "أوسيم", "ميت عقبة", "أرض اللواء"],
};
const MO_FAR = ["الإسكندرية", "اسكندرية", "المنصورة", "الدقهلية", "طنطا", "الغربية", "الزقازيق", "الشرقية", "المنوفية", "بنها", "القليوبية", "شبرا الخيمة", "العبور", "دمياط", "بورسعيد", "الإسماعيلية", "السويس", "البحيرة", "دمنهور", "كفر الشيخ", "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان", "الغردقة", "مطروح", "شرم الشيخ"];
const MO_STREET = /(^|\s)(شارع|ش|عماره|عمارات|برج|الدور|دور|شقه|ميدان|بجوار|جنب|امام|قدام|خلف|ورا|تقاطع|كمبوند|بلوك|فيلا|مجاوره|الحي|حي|عقار|محطه|متفرع|ناصيه|منطقه)(\s|$|\.|\d|:)/;
const MO_CHAT = /(السلام|سلام عليكم|صباح|مساء|اهلا|عايز|عاوز|محتاج|اطلب|طلب|اوردر|سعر|لو سمحت|من فضلك|شكرا|متوفر|ممكن|الكميه|تمام|ازاي|بكام|توصيل|http|الاجمالي|كاش|انستاباي)/;
const moHas = (text, name) => new RegExp(`(^|[^\\u0621-\\u064A0-9])(?:ال|في|ب)?${moNorm(name).replace(/^ال/, "(?:ال)?")}(?=$|[^\\u0621-\\u064A0-9])`).test(text);

function moParse(raw) {
  const text = toLatinDigits(raw).replace(/[\u200e\u200f\u202a-\u202e]/g, ""), flat = moNorm(text), out = { adds: [], maybe: [] };
  const ph = text.match(/(?<!\d)(?:(?:\+|00)?2[\s-]?)?0?1[\s-]?[0125](?:[\s-]?\d){8}(?!\d)/);
  if (ph) { const d = ph[0].replace(/\D/g, "").replace(/^(00)?20?(?=1\d{9}$)/, ""); const n = d.startsWith("0") ? d : "0" + d; if (isValidPhone(n)) out.phone = n; }
  // المنتجات: لينك المنتج أو اسمه كامل ← بينزل على طول. رقم الموديل بس ← بنسأل الأول
  const line1 = (s) => moInt((s.match(/(?:الكميه|عدد)\s*:?\s*(\d{1,3})/) || [])[1]);
  const ids = [...new Set([...text.matchAll(/\/p\/(\d+)(?:\.html)?/g)].map((m) => +m[1]))].filter((id) => moProduct(id)?.active !== false && moProduct(id));
  adminProducts.filter((p) => p.active !== false).forEach((p) => {
    const nm = moNorm(p.name), at = flat.indexOf(nm);
    if (at < 0 && !ids.includes(p.id)) return;
    if (at >= 0 && adminProducts.some((q) => q.id !== p.id && q.active !== false && moNorm(q.name).length > nm.length && moNorm(q.name).includes(nm) && flat.includes(moNorm(q.name)))) return;
    const before = at < 0 ? NaN : moInt((flat.slice(Math.max(0, at - 10), at).match(/(\d{1,3})\s*[×x*]\s*$/) || [])[1]);
    const after = at < 0 ? NaN : moInt((flat.slice(at + nm.length).match(/^\s*[×x*]\s*(\d{1,3})/) || [])[1]);
    out.adds.push({ id: p.id, qty: before || after || 0 });
  });
  if (out.adds.length === 1 && !out.adds[0].qty) out.adds[0].qty = line1(flat) || 1;
  out.adds.forEach((a) => { a.qty = Math.min(MO_MAX, a.qty || 1); });
  if (!out.adds.length) {
    const models = (s) => (moNorm(s).match(/[a-z0-9][a-z0-9-]*/g) || []).filter((t) => t.length > 2 && /\d/.test(t) && /[a-z]/.test(t) && !/^(\d+(gb|tb|g|k|mm|hz|khz|dpi|w|mah|ghz)|ps[345]|usb\d|ddr\d|v\d+)$/.test(t));
    const said = new Set(models(text));
    if (said.size) out.maybe = moList().filter(({ p, i }) => i.stock > 0 && models(p.name).some((t) => said.has(t))).sort((a, b) => !!a.i.b - !!b.i.b).slice(0, 4).map(({ p }) => p.id);
  }
  const vid = text.match(/\(V(\d+)\)/i);
  if (vid && videoList().some((v) => String(v.id) === vid[1])) out.video = vid[1];
  // المكان
  const govs = GOVERNORATES.filter((g) => deliversTo(g.name)).map((g) => g.name);
  for (const g of govs) for (const a of MO_AREAS[g] || []) if (!out.city && moHas(flat, a) && !(a === "شبرا" && /شبرا الخيمه/.test(flat))) { out.city = a; out.gov = g; }
  out.gov = govs.find((g) => moHas(flat, g) && !(g === "القاهرة" && /القاهره الجديده/.test(flat) && out.gov)) || out.gov;
  out.far = !out.gov && MO_FAR.find((g) => moHas(flat, g));
  // الاسم والعنوان: سطر سطر، وكل فاصلة بتتعامل زي سطر جديد
  const names = new Set(out.adds.map((a) => moNorm(moProduct(a.id).name)));
  const parts = text.replace(/^\[[^\]\n]+\]\s*[^:\n]{1,40}:\s*/gm, "").split(/[\n،,]+/).map((s) => (ph ? s.replace(ph[0], " ") : s).replace(/\s+/g, " ").trim()).filter(Boolean);
  const addr = [];
  let inAddr = false;
  parts.forEach((s) => {
    const n = moNorm(s), lab = s.match(/^\s*(?:ال)?(اسم|إسم|عنوان|منطقة|منطقه|مدينة|مدينه|محافظة|محافظه|موبايل|تليفون|تلفون|رقم|ملاحظات)(?:\s+(?:بالكامل|بالتفصيل|العميل|التليفون|الموبايل))?\s*[:\-–]\s*(.*)$/);
    const key = lab ? moNorm(lab[1]) : "", val = (lab ? lab[2] : s).trim();
    if (key === "اسم") { if (val) out.name = val; inAddr = false; return; }
    if (key === "ملاحظات") { if (val) out.notes = val; return; }
    if (["موبايل", "تليفون", "تلفون", "رقم"].includes(key)) return;
    if (["منطقه", "مدينه"].includes(key)) { if (val) out.city = val; return; }
    if (key === "محافظه") return;
    if (key === "عنوان") { if (val) addr.push(val); inAddr = true; return; }
    if (/^[•🛒🔢💰]/u.test(s) || /http/.test(n) || [...names].some((x) => n.includes(x))) return;
    const isArea = govs.some((g) => moHas(n, g)) || (out.city && moHas(n, out.city));
    if (MO_STREET.test(n) || isArea || (inAddr && !MO_CHAT.test(n)) || (addr.length && /^\d+\s*\S*$/.test(n))) {
      if (!govs.some((g) => moNorm(g) === n)) addr.push(s);
      return;
    }
    const bare = s.replace(/^(?:أنا|انا|اسمي|إسمي|معاك|معاكي)\s+/, "");
    if (!out.name && /^[\u0621-\u064Aa-zA-Z.\s]+$/.test(bare) && !MO_CHAT.test(n)) {
      const w = bare.split(" ").filter(Boolean).length;
      if (w >= 2 && w <= 4 && bare.length <= 40 && !adminProducts.some((p) => p.brand && n.includes(moNorm(p.brand)))) out.name = bare;
    }
  });
  if (addr.length) out.address = addr.join("، ").slice(0, 300);
  return out;
}

// بيملا الخانة الفاضية بس، أو اللي هو نفسه كان ماليها قبل كده. اللي إنت كتبته مابيتلمسش
function moFill(el, value) {
  if (!value || (el.value.trim() && el.value !== el.dataset.auto)) return false;
  el.value = value;
  el.dataset.auto = value;
  return true;
}

function moReadMessage() {
  const f = moF(), raw = f.msg.value, out = $("#moGot");
  if (raw.trim().length < 6) { out.hidden = true; $("#moMaybe").innerHTML = ""; return; }
  const r = moParse(raw), got = [];
  if (moFill(f.phone, r.phone)) got.push("الموبايل");
  if (moFill(f.name, r.name)) got.push("الاسم");
  if (r.gov && !f.gov.value) f.gov.value = r.gov;
  if (r.gov && f.gov.value === r.gov) got.push("المحافظة");
  if (moFill(f.city, r.city)) got.push("المنطقة");
  if (moFill(f.address, r.address)) got.push("العنوان");
  if (moFill(f.notes, r.notes)) got.push("الملاحظات");
  if (r.video && !f.video.value) { f.video.value = r.video; got.push("الفيديو"); }
  r.adds.filter((a) => !moSeen.has(a.id)).forEach((a) => { moSeen.add(a.id); if (!moRows.some((x) => x.id === a.id)) moAdd(a.id, a.qty); });
  const put = r.adds.filter((a) => moRows.some((x) => x.id === a.id)).length;
  if (put) got.push(put === 1 ? "المنتج" : "المنتجات");
  const left = [[f.phone, "الموبايل"], [f.name, "الاسم"], [f.city, "المنطقة"], [f.address, "العنوان"]].filter(([el]) => !el.value.trim()).map(([, t]) => t);
  if (!f.gov.value) left.push("المحافظة");
  out.hidden = false;
  out.innerHTML = [
    got.length ? `<span class="is-ok">اتملى: ${got.join("، ")}. راجعهم بعينك.</span>` : "",
    left.length ? `<span>لسه ناقص: ${left.join("، ")}</span>` : "",
    r.far ? `<span class="is-bad">العميل كاتب «${escapeHtml(r.far)}»، والتوصيل للقاهرة والجيزة بس</span>` : "",
  ].join("");
  const maybe = r.maybe.filter((id) => !moRows.some((x) => x.id === id));
  $("#moMaybe").innerHTML = maybe.length ? `<span>يقصد أنهي؟</span>${maybe.map((id) => `<button type="button" data-mo-add="${id}">+ ${escapeHtml(moProduct(id).name)}</button>`).join("")}` : "";
  moKnown();
  moPaint();
}

// ---------- عميل سابق ----------
function moKnown() {
  const f = moF(), box = $("#moKnown"), ph = normalizePhone(f.phone.value);
  const old = isValidPhone(ph) ? orders.filter((o) => o.customer.phone === ph).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)) : [];
  const flag = isValidPhone(ph) ? privGet("customers")[ph]?.flag : "";
  box.hidden = !old.length && flag !== "bad";
  if (box.hidden) return;
  const last = old[0], lost = old.filter((o) => o.status === "cancelled").length, open = old.find((o) => o.status === "new");
  box.innerHTML = [
    flag === "bad" ? `<span class="is-bad">🚩 إنت معلّم عليه إنه مش جاد</span>` : "",
    last ? `<span>عميل سابق: ${num(old.length)} ${old.length > 10 || old.length === 1 ? "طلب" : "طلبات"}${lost ? `، منهم ${num(lost)} ملغي` : ""}</span>` : "",
    open ? `<span class="is-bad">عنده طلب جديد متسجّل: ${escapeHtml(open.id)}. اتأكد إنه مش نفس الطلب</span>` : "",
  ].join("");
  if (last) {
    moFill(f.name, last.customer.name);
    const same = !f.city.value.trim() && !f.address.value.trim(); // عنوانه القديم بينزل كله مع بعضه، أو مابينزلش خالص
    if (same && deliversTo(last.address.gov) && (!f.gov.value || f.gov.value === last.address.gov)) {
      f.gov.value = last.address.gov;
      moFill(f.city, last.address.city);
      moFill(f.address, last.address.street);
      box.insertAdjacentHTML("beforeend", `<span>حطينا آخر عنوان ليه، اتأكد إنه لسه عليه</span>`);
    }
  }
}

// ---------- رسالة السعر (قبل التسجيل) ----------
function moQuote(c) {
  const to = moPay === "cod" ? "" : transferTarget(c.f.method.value);
  const by = TRANSFER_METHODS[c.f.method.value]?.label;
  return [
    `تفاصيل طلبك من GTECH MASR 👇`, ``,
    ...c.rows.map((r) => `• ${r.p.name}${r.qty > 1 ? ` × ${r.qty}` : ""}: ${moEgp(r.sum)}`), ``,
    c.extra ? `الخصم: ${moEgp(c.extra)}` : null,
    c.ship === null ? `الشحن بيتحدد حسب المحافظة` : `الشحن: ${c.ship ? moEgp(c.ship) : "مجاناً"}`,
    `*الإجمالي: ${moEgp(c.total)}*`, ``,
    moPay === "cod" ? `الدفع كاش عند الاستلام، والتوصيل خلال 2 لـ 4 أيام عمل.`
      : moPay === "full" ? `الدفع بـ${by}${to ? ` على ${to}` : ""}، والتوصيل خلال 2 لـ 4 أيام عمل.`
      : `عربون ${moEgp(c.deposit)} بـ${by}${to ? ` على ${to}` : ""}، والباقي ${moEgp(c.rest)} كاش عند الاستلام. التوصيل خلال 2 لـ 4 أيام عمل.`,
    `لو تمام، ابعتلنا الاسم والموبايل والعنوان بالتفصيل ونسجّل الطلب 🙏`,
  ].filter((l) => l !== null).join("\n");
}

// ---------- فتح وقفل ----------
function moReset() {
  const f = moF();
  f.reset();
  f.querySelectorAll("[data-auto]").forEach((el) => delete el.dataset.auto);
  moRows = []; moPay = "cod"; moSaved = null; moSeen = new Set();
  ["#moGot", "#moKnown", "#moErr"].forEach((s) => { $(s).hidden = true; });
  $("#moMaybe").innerHTML = "";
  $("#moMore").open = false;
  $("#moDone").hidden = true;
  $("#moWork").hidden = $("#moClear").hidden = false;
  moHideHits();
  moDrawRows();
}

function openManualOrder() {
  const f = moF(), first = !$("#moGov").children.length;
  if (first) {
    $("#moGov").innerHTML = GOVERNORATES.filter((g) => deliversTo(g.name)).map((g) => `<label class="mo-chip"><input type="radio" name="gov" value="${escapeHtml(g.name)}" /><span>${escapeHtml(g.name)}</span></label>`).join("");
    $("#moMethods").innerHTML = Object.entries(TRANSFER_METHODS).map(([k, m], n) => `<label class="mo-chip"><input type="radio" name="method" value="${k}" ${n ? "" : "checked"} /><span>${m.label}</span></label>`).join("");
    loadPaymentSettings().then(moPaint);
  }
  if (first || moSaved) moReset(); // لو قفلت من غير ما تسجّل، اللي كتبته بيفضل مكانه
  const fillVideos = () => { const v = f.video.value; f.video.innerHTML = `<option value="">مش من فيديو / مش عارف</option>` + videoList().map((x) => `<option value="${x.id}">V${x.id} — ${escapeHtml(x.name)}</option>`).join(""); f.video.value = v; };
  fillVideos();
  privLoad("videos").then(fillVideos);
  moDrawRows();
  $("#moModal").hidden = false;
  if (matchMedia("(pointer: fine)").matches) f.msg.focus(); // على الموبايل الكيبورد بيغطي نص الشاشة
}
function closeManualOrder() {
  if (moBusy || $("#moModal").hidden) return;
  const f = moF(), draft = !moSaved && (moRows.length || f.phone.value.trim() || f.name.value.trim() || f.address.value.trim());
  $("#moModal").hidden = true;
  $("#manualOrderBtn").focus();
  if (draft) toast("الطلب لسه ماتسجّلش، واللي كتبته محفوظ لحد ما تقفل اللوحة");
}

$("#manualOrderBtn").addEventListener("click", openManualOrder);
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || $("#moModal").hidden) return;
  if (!$("#moHits").hidden) moHideHits(); else closeManualOrder();
});

moF().addEventListener("click", async (e) => {
  const t = e.target, on = (s) => t.closest(s);
  if (!on(".mo-find")) moHideHits();
  const add = on("[data-mo-add]"), row = on(".mo-row"), r = row && moRows[+row.dataset.n];
  if (add) {
    moAdd(+add.dataset.moAdd);
    if (add.closest("#moMaybe")) add.remove();
    else { $("#moFind").value = ""; moHideHits(); }
    if ($("#moMaybe").children.length === 1) $("#moMaybe").innerHTML = "";
    return;
  }
  if (r && on("[data-mo-del]")) { moRows.splice(+row.dataset.n, 1); return moDrawRows(); }
  if (r && on("[data-mo-step]")) {
    r.qty = String(Math.max(1, Math.min(MO_MAX, (moInt(r.qty) || 0) + +on("[data-mo-step]").dataset.moStep)));
    row.querySelector('[data-mo-k="qty"]').value = r.qty;
    return moPaint();
  }
  if (r && on("[data-mo-reset]")) { r.price = String(moInfo(moProduct(r.id)).price); row.querySelector('[data-mo-k="price"]').value = r.price; return moPaint(); }
  if (on("[data-mo-pay]")) { moPay = on("[data-mo-pay]").dataset.moPay; moPaint(); if (moPay === "deposit") moF().deposit.focus(); return; }
  if (on("[data-close-mo]")) return closeManualOrder();
  if (on("#moPasteBtn")) {
    try { moF().msg.value = await navigator.clipboard.readText(); moReadMessage(); }
    catch { moF().msg.focus(); toast("المتصفح منع القراءة، الصق الرسالة بإيدك"); }
    return;
  }
  if (on("#moClear")) { if (confirm("تمسح اللي مكتوب وتبدأ من الأول؟")) moReset(); return; }
  if (on("#moCopy")) {
    const c = moCalc();
    if (!c.items.length || c.bad) return toast("⚠️ " + (c.bad || "ضيف منتج الأول"));
    if (moPay === "deposit" && !c.deposit) return toast("⚠️ اكتب قيمة العربون الأول");
    try { await navigator.clipboard.writeText(moQuote(c)); toast("رسالة السعر اتنسخت، الصقها للعميل"); }
    catch { toast("المتصفح منع النسخ"); }
    return;
  }
  // شاشة «اتسجّل»
  if (on("#moNew")) { moReset(); return; }
  if (on("#moOpen")) { const id = moSaved.id; $("#moModal").hidden = true; return openOrder(id); }
  if (on("#moConfirm")) {
    const btn = $("#moConfirm"), o = orders.find((x) => x.id === moSaved.id);
    if (!o) return toast("الطلب لسه بيوصل، ثانية وجرّب تاني");
    btn.disabled = true;
    if (await setOrderStatus(o, "confirmed")) { moSaved = { ...moSaved, status: "confirmed" }; moDrawDone(); } else btn.disabled = false;
  }
});

moF().addEventListener("input", (e) => {
  const t = e.target, row = t.closest(".mo-row");
  $("#moErr").hidden = true;
  t.closest(".field")?.classList.remove("invalid");
  if (row && t.dataset.moK) moRows[+row.dataset.n][t.dataset.moK] = t.value;
  if (row && t.dataset.moOpt !== undefined) moRows[+row.dataset.n].opts[t.dataset.moOpt] = t.value;
  if (t.name === "msg") return moReadMessage();
  if (t.name === "phone") moKnown();
  if (t.id === "moFind") return moSearch();
  moPaint();
});
$("#moFind").addEventListener("focus", moSearch);
$("#moFind").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  e.preventDefault(); // Enter بيضيف أول نتيجة، مش بيسجّل الطلب
  $("#moHits").querySelector("[data-mo-add]:not([disabled])")?.click();
  moF().querySelector("#moFind").focus();
});
$("#moRows").addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("input")) e.preventDefault(); });

// ---------- التسجيل ----------
function moDrawDone() {
  const o = moSaved, ok = o.status === "confirmed";
  $("#moDoneBody").innerHTML = `
    <h4>${ok ? "الطلب اتأكد والمخزون اتحجز" : "الطلب اتسجّل"}</h4>
    <p><b dir="ltr">${escapeHtml(o.id)}</b> · ${escapeHtml(o.customer.name)} · ${fmt(o.totals.total)}</p>
    ${ok ? "" : `<button type="button" class="btn btn--primary" id="moConfirm">أكّد الطلب واحجز المخزون</button>`}
    <a class="btn btn--wa" target="_blank" rel="noopener" href="${waLink(confirmMessage(o), "2" + o.customer.phone)}">ابعت الملخص للعميل</a>
    <div class="mo-done__two"><button type="button" class="btn btn--ghost" id="moOpen">افتح الطلب</button><button type="button" class="btn btn--ghost" id="moNew">سجّل طلب تاني</button></div>`;
}

moF().addEventListener("submit", async (e) => {
  e.preventDefault();
  if (moBusy || moSaved) return;
  const c = moCalc(), f = c.f, name = f.name.value.trim().replace(/\s+/g, " ");
  const [el, err] = !isValidPhone(f.phone.value) ? [f.phone, "رقم الموبايل غلط (11 رقم يبدأ بـ 01)"]
    : name.length < 3 ? [f.name, "اكتب اسم العميل"]
    : !f.gov.value || c.auto === null ? [$("#moGov input"), "اختار المحافظة"]
    : f.city.value.trim().length < 2 ? [f.city, "اكتب المنطقة"]
    : f.address.value.trim().length < 8 ? [f.address, "اكتب العنوان بالتفصيل"]
    : !moRows.length ? [$("#moFind"), "ضيف منتج على الأقل"]
    : c.bad ? [$(".mo-note.is-err")?.closest(".mo-row")?.querySelector("input") || f.discount, c.bad]
    : moPay === "deposit" && !c.deposit ? [f.deposit, `العربون لازم يكون رقم أقل من الإجمالي (${fmt(c.total)})`] : [];
  if (err) {
    $("#moErr").textContent = err;
    $("#moErr").hidden = false;
    if (el === f.discount) $("#moMore").open = true;
    el?.closest(".field")?.classList.add("invalid");
    el?.focus();
    return;
  }
  if (c.short.length && !confirm(`⚠️ الكمية أكبر من المتاح:\n\n${shortLines(c.short)}\n\nتسجّل الطلب برضه؟`)) return;

  const now = new Date().toISOString(), method = f.method.value, got = f.arrived.checked;
  const order = {
    id: newOrderId(),
    createdAt: now,
    status: "new",
    customer: { name, phone: normalizePhone(f.phone.value), email: "" },
    address: { gov: f.gov.value, city: f.city.value.trim(), street: f.address.value.trim(), notes: f.notes.value.trim() },
    items: c.items,
    shipping: { method: "standard", label: moShipLabel, cost: c.ship },
    payment: moPay === "cod" ? { method: "cod", label: "الدفع عند الاستلام" }
      : { method, label: TRANSFER_METHODS[method].label, to: transferTarget(method), status: got ? "paid" : "pending", ...(got ? { paidAt: now } : {}), ...(c.deposit ? { deposit: c.deposit } : {}) },
    promo: "",
    source: "whatsapp",
    video: f.video.value || "", // من كود الفيديو اللي في آخر رسالة العميل (V3)
    enteredBy: "admin", // اتسجّل من اللوحة مش من الموقع
    ...(c.special ? { agreedPrice: true } : {}), // السعر متفق عليه مع العميل، مش غلطة
    totals: { subtotal: c.sub, shipping: c.ship, discount: c.off, total: c.total },
    bundles: c.bundles,
  };
  const btn = $("#moSave");
  moBusy = btn.disabled = true;
  try {
    await submitOrder(order);
    moSaved = order;
    $("#moWork").hidden = $("#moClear").hidden = true;
    $("#moDone").hidden = false;
    moDrawDone();
    $("#moDone").focus();
  } catch (err2) {
    console.error(err2);
    $("#moErr").textContent = "الطلب مااتسجّلش، اللي كتبته لسه مكانه. جرّب تاني";
    $("#moErr").hidden = false;
  } finally {
    moBusy = btn.disabled = false;
  }
});
document.addEventListener("adminproducts", () => { if (!$("#moModal").hidden && !moSaved) moPaint(); });
