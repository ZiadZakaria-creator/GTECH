// ============ صفحة الحجز المسبق (reserve.html?id=رقم المنتج&q=الكمية&o=الاختيارات) ============
// منتج واحد في الحجز، ومنفصل عن السلة: العربون بيتحوّل دلوقتي والباقي للمندوب.
// بيتبعت كطلب عادي (submitOrder) وفيه preorder = { deposit, days, pct }، فبيظهر في «الطلبات» و«طلباتي».
const rsForm = $("#rsForm");
const rsParams = new URLSearchParams(location.search);
const rsId = Number(rsParams.get("id")), rsOpts = (rsParams.get("o") || "").slice(0, 120);
let rsQty = Math.min(RESERVE_MAX, Math.max(1, parseInt(rsParams.get("q"), 10) || 1));
let rsPlaced = false, rsShown = false;

const rsProduct = () => { const p = findProduct(rsId); return canReserve(p) ? p : null; };
const rsMethods = () => Object.keys(TRANSFER_METHODS).filter((m) => transferTarget(m));

function rsTotals(p) {
  const sub = p.price * rsQty, gov = rsForm.elements.gov.value;
  const ship = gov ? shipCost(gov, "standard", sub) : defaultShipCost(sub);
  const deposit = reserveDeposit(p, rsQty);
  return { sub, ship, deposit, total: sub + (ship || 0) };
}

function rsRender() {
  if (rsPlaced) return;
  const p = rsProduct();
  $("#rsView").hidden = !p;
  $("#rsNone").hidden = !!p || !catalogLoaded;
  if (!p) {
    const q = findProduct(rsId);
    if (q && isForSale(q) && inStock(q)) { // رجع المخزون: يشتريه عادي من غير عربون
      $("#rsNoneT").textContent = "خبر حلو: المنتج ده بقى متوفر";
      $("#rsNoneP").textContent = "مش محتاج تحجز ولا تدفع عربون، اطلبه عادي والدفع عند الاستلام.";
      $("#rsNoneA").href = productUrl(q.id);
      $("#rsNoneA").textContent = "اطلبه دلوقتي";
    }
    return;
  }
  if (!rsShown) {
    rsShown = true;
    if (user?.name) rsForm.elements.name.value ||= user.name;
    if (user?.phone) rsForm.elements.phone.value ||= user.phone;
    const addr = store.get(ADDR_KEY, null);
    if (addr) { rsForm.elements.city.value ||= addr.city || ""; rsForm.elements.address.value ||= addr.street || ""; if (deliversTo(addr.gov)) rsForm.elements.gov.value = addr.gov; }
    if (typeof track === "function") track("begin_checkout", { items: [{ id: p.id, name: p.name, price: p.price, qty: rsQty }] });
  }
  const t = rsTotals(p);
  $("#rsItem").innerHTML = `
    <div class="rs-item">${productVisual(p)}
      <div><a href="${productUrl(p.id)}">${escapeHtml(p.name)}</a>${rsOpts ? `<small>${escapeHtml(rsOpts)}</small>` : ""}
        <div class="stepper"><button type="button" data-q="1" aria-label="زيادة">+</button><span>${num(rsQty)}</span><button type="button" data-q="-1" aria-label="نقص">−</button></div></div>
    </div>`;
  $("#rsSub").textContent = fmt(t.sub);
  $("#rsShip").textContent = t.ship ? fmt(t.ship) : "حسب المحافظة";
  $("#rsTotal").textContent = fmt(t.total);
  $("#rsDep").textContent = fmt(t.deposit);
  $("#rsRest").textContent = fmt(t.total - t.deposit);
  $("#rsEta").innerHTML = `يوصلك خلال <b>${daysTxt(p.preorder.days)}</b> من ساعة ما العربون يوصلنا`;
}

function rsRenderPay() {
  const cur = rsForm.elements.pay?.value, list = rsMethods();
  $("#rsPay").innerHTML = list.map((m, i) => `
    <label class="choice"><input type="radio" name="pay" value="${m}" ${m === cur || (!list.includes(cur) && !i) ? "checked" : ""} /><div><b>${TRANSFER_METHODS[m].label}</b><small>${m === "instapay" ? "من تطبيق InstaPay أو تطبيق البنك بتاعك" : "أو أي محفظة إلكترونية"}</small></div></label>`).join("")
    || `<p class="muted">بيانات التحويل مش ظاهرة دلوقتي، ابعت الحجز وهنبعتهالك على واتساب.</p>`;
}

function rsRenderGov() {
  const cur = rsForm.elements.gov.value;
  rsForm.elements.gov.innerHTML = `<option value="">اختار المحافظة</option>` + GOVERNORATES.filter((g) => deliversTo(g.name)).map((g) => `<option value="${g.name}">${g.name}</option>`).join("");
  rsForm.elements.gov.value = cur;
}

const rsRules = {
  name: (v) => v.trim().length >= 3 || "اكتب اسمك بالكامل",
  phone: (v) => isValidPhone(v) || "رقم موبايل غير صحيح (11 رقم يبدأ بـ 01)",
  gov: (v) => (!v ? "اختار المحافظة" : deliversTo(v) || "للأسف مش بنوصّل للمحافظة دي لسه، كلمنا واتساب"),
  city: (v) => v.trim().length >= 2 || "اكتب المدينة أو المنطقة",
  address: (v) => v.trim().length >= 8 || "اكتب العنوان بالتفصيل",
};
function rsCheck(el) {
  const res = rsRules[el.name]?.(el.value) ?? true;
  const field = el.closest(".field");
  field.classList.toggle("invalid", res !== true);
  field.querySelector("em").textContent = res === true ? "" : res;
  return res === true;
}
rsForm.addEventListener("focusout", (e) => { if (e.target.name in rsRules && e.target.value) rsCheck(e.target); });
rsForm.addEventListener("input", (e) => {
  if (e.target.closest(".field.invalid")) rsCheck(e.target);
  if (e.target.name === "gov") rsRender();
});
$("#rsItem").addEventListener("click", (e) => {
  const b = e.target.closest("[data-q]");
  if (!b) return;
  const next = rsQty + Number(b.dataset.q);
  if (next > RESERVE_MAX) return toast(`أقصى كمية في الحجز ${num(RESERVE_MAX)}، لو محتاج أكتر كلمنا واتساب`);
  rsQty = Math.max(1, next);
  rsRender();
});

rsForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const bad = Object.keys(rsRules).map((n) => rsForm.elements[n]).filter((el) => !rsCheck(el));
  if (bad.length) {
    bad[0].focus();
    bad[0].scrollIntoView({ behavior: "smooth", block: "center" });
    return toast("⚠️ راجع البيانات المطلوبة");
  }
  const p = rsProduct();
  if (!p) return rsRender();
  const d = Object.fromEntries(new FormData(rsForm)), t = rsTotals(p), method = d.pay || "instapay";
  const order = {
    id: newOrderId(), createdAt: new Date().toISOString(), status: "new",
    customer: { name: d.name.trim().replace(/\s+/g, " "), phone: normalizePhone(d.phone), email: user?.email || "" },
    address: { gov: d.gov, city: d.city.trim(), street: d.address.trim(), notes: "" },
    items: [{ id: p.id, name: p.name, options: rsOpts, price: p.price, qty: rsQty }],
    shipping: { method: "standard", label: "شحن عادي (2-4 أيام)", cost: t.ship || 0 },
    payment: { method, label: TRANSFER_METHODS[method].label, status: "pending", to: transferTarget(method) },
    preorder: { deposit: t.deposit, days: p.preorder.days, pct: p.preorder.pct },
    promo: null,
    source: typeof orderSource === "function" ? orderSource() : "direct",
    video: typeof orderVideo === "function" ? orderVideo() : "",
    heardFrom: "",
    totals: { subtotal: t.sub, shipping: t.ship || 0, discount: 0, total: t.total },
    bundles: [],
  };
  const btn = $("#rsSend");
  btn.disabled = true;
  btn.textContent = "جاري إرسال الحجز…";
  try {
    await submitOrder(order);
  } catch (err) {
    console.error(err);
    btn.disabled = false;
    btn.textContent = "ابعت الحجز";
    return toast("❌ حصلت مشكلة في الإرسال، جرّب تاني أو كلمنا واتساب");
  }
  rsPlaced = true;
  if (typeof track === "function") track("purchase", { items: order.items, value: order.totals.total, orderId: order.id });
  store.set(HAS_ORDERS_KEY, true);
  store.set(ADDR_KEY, { gov: order.address.gov, city: order.address.city.slice(0, 80), street: order.address.street.slice(0, 200) });
  user = user ? { ...user, phone: user.phone || order.customer.phone } : { name: order.customer.name, phone: order.customer.phone };
  store.set("gtech-user", user);
  sendOrderEmail(order, "new").catch((err) => console.warn("order email", err));
  notifyStoreOfOrder(order).catch((err) => console.warn("store email", err));
  pushStoreOfOrder(order).catch((err) => console.warn("store push", err));
  rsDone(order);
});

function rsDone(o) {
  $("#okDep").textContent = fmt(transferAmount(o));
  $("#okMethod").textContent = o.payment.label;
  $("#okTo").textContent = o.payment.to || "هنبعتهولك واتساب";
  $("#okCopy").hidden = !o.payment.to;
  $("#okHolder").hidden = !paymentSettings.holder;
  $("#okHolder").textContent = `باسم: ${paymentSettings.holder || ""}`;
  $("#okId").textContent = o.id;
  $("#okName").textContent = o.items[0].name;
  $("#okRest").textContent = fmt(o.totals.total - transferAmount(o));
  $("#okEta").textContent = daysTxt(o.preorder.days);
  $("#okWa").href = proofWhatsApp(o);
  $("#okCopy").onclick = async () => { try { await navigator.clipboard.writeText(o.payment.to); toast("📋 اتنسخ"); } catch { toast(o.payment.to); } };
  $("#okFile").onchange = async (e) => {
    const file = e.target.files[0], st = $("#okStatus");
    e.target.value = "";
    if (!file) return;
    st.hidden = false;
    st.className = "pay-box__status";
    st.textContent = "⏳ بنرفع الصورة…";
    try {
      await uploadProof(o.id, file);
      st.classList.add("is-ok");
      st.textContent = "✅ صورة التحويل وصلتنا، هنأكد حجزك أول ما نراجعها";
    } catch (err) {
      console.error(err);
      st.classList.add("is-bad");
      st.textContent = "⚠️ الصورة مارفعتش، ابعتها واتساب من الزرار اللي جنبها";
    }
  };
  $("#rsView").hidden = true;
  $("#rsDone").hidden = false;
  document.title = "GTECH MASR | حجزك وصلنا";
  scrollTo({ top: 0, behavior: "smooth" });
}

["productschange", "catalogloaded", "shippingchange"].forEach((ev) => document.addEventListener(ev, rsRender));
document.addEventListener("shippingchange", rsRenderGov);
document.addEventListener("paymentchange", rsRenderPay);
rsRenderGov();
rsRenderPay();
rsRender();
loadShippingSettings();
