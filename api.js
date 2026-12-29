// ============ الطلبات ============
// كل التعامل مع الطلبات بيعدّي من هنا، والمتجر والداشبورد بيستخدموا نفس الدوال:
//   submitOrder(order)          العميل بيبعت طلب
//   watchOrders(onData, onErr)  الداشبورد بيتابع الطلبات لحظة بلحظة
//   updateOrder(id, changes)    الداشبورد بيغيّر حالة الطلب
//   watchMyOrders(phone, ...)   العميل بيتابع طلباته في صفحة "طلباتي"
//   cancelMyOrder(order)        العميل بيلغي طلبه بنفسه (قبل الشحن بس)
//
// لو FIREBASE_CONFIG فاضي: الطلبات بتتحفظ في المتصفح بس (وضع تجريبي).
// لو متحط: الطلبات بتتحفظ في Firestore وتوصل للداشبورد من أي جهاز.

const ORDER_STATUSES = {
  new: "جديد",
  confirmed: "تم التأكيد",
  shipped: "تم الشحن",
  delivered: "تم التوصيل",
  cancelled: "ملغي",
};

// ============ فلوس الطلب: المطلوب تحويله دلوقتي، والباقي عند الاستلام ============
// الحجز المسبق (order.preorder) وطلب واتساب بعربون (payment.deposit): العميل بيحوّل العربون بس، والباقي كاش للمندوب.
const hasDeposit = (o) => !!o.preorder || Number(o.payment?.deposit) > 0;
const transferAmount = (o) => (o.preorder ? Number(o.preorder.deposit) || 0 : Number(o.payment?.deposit) || Number(o.totals?.total) || 0);
function dueAtDoor(o) {
  const total = Number(o.totals?.total) || 0;
  const paid = o.payment?.status === "paid";
  if (hasDeposit(o)) return Math.max(0, total - (paid ? transferAmount(o) : 0));
  if (paid) return 0;
  return o.payment?.method === "cod" || /الاستلام/.test(o.payment?.label || "") ? total : 0;
}

const ORDERS_KEY = "gtech-orders";
const USE_FIREBASE = !!FIREBASE_CONFIG;

const localOrders = {
  async submit(order) {
    const orders = store.get(ORDERS_KEY, []);
    orders.unshift(order);
    store.set(ORDERS_KEY, orders.slice(0, 500));
    document.dispatchEvent(new Event("orderschange"));
  },
  watch(onData) {
    const emit = () => onData(store.get(ORDERS_KEY, []));
    const onStorage = (e) => e.key === ORDERS_KEY && emit();
    addEventListener("storage", onStorage); // طلبات من تاب تاني في نفس المتصفح
    document.addEventListener("orderschange", emit);
    emit();
    return () => {
      removeEventListener("storage", onStorage);
      document.removeEventListener("orderschange", emit);
    };
  },
  watchMine(phone, onData) {
    return this.watch((all) => onData(all.filter((o) => !phone || o.customer.phone === phone)));
  },
  async update(id, changes) {
    const orders = store.get(ORDERS_KEY, []);
    const order = orders.find((o) => o.id === id);
    if (!order) throw new Error("not found");
    Object.assign(order, changes, { updatedAt: new Date().toISOString() });
    store.set(ORDERS_KEY, orders);
    document.dispatchEvent(new Event("orderschange"));
  },
  async remove(id) {
    store.set(ORDERS_KEY, store.get(ORDERS_KEY, []).filter((o) => o.id !== id));
    document.dispatchEvent(new Event("orderschange"));
  },
};

// ---------- توحيد شكل البيانات اللي جاية من قاعدة البيانات ----------
// كل خانة بتوصل للوحة بنوعها (رقم أو نص أو تاريخ)، ولو حاجة ناقصة بتتحط بقيمة فاضية عشان سجل واحد مايوقفش القسم كله
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const asText = (v) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
const textFields = (v, keys) => { const src = isObj(v) ? v : {}; return { ...src, ...Object.fromEntries(keys.map((k) => [k, asText(src[k])])) }; };
const numFields = (v, keys) => Object.fromEntries(keys.filter((k) => v[k] !== undefined && v[k] !== null).map((k) => [k, safeNum(v[k])]));
const phoneText = (v) => asText(v).replace(/[^\d+ ]/g, ""); // رقم الموبايل بيدخل في لينكات واتساب
const EPOCH = new Date(0).toISOString();
// تاريخ سليم ومش في المستقبل، وإلا وقت السيرفر لو موجود
function asDate(v, fallback) {
  const t = typeof v === "string" ? Date.parse(v) : NaN;
  if (t >= 0 && t < Date.now() + 864e5) return v;
  try { return fallback?.toDate?.().toISOString() || EPOCH; } catch { return EPOCH; }
}
const itemList = (v) => (Array.isArray(v) ? v : []).filter(isObj).slice(0, 100).map((i) => ({ ...textFields(i, ["name"]), id: safeNum(i.id), price: safeNum(i.price), qty: safeNum(i.qty), ...numFields(i, ["listPrice"]) }));

function cleanOrder(d, id) {
  const { serverTime, ...o } = d;
  const t = isObj(o.totals) ? o.totals : {};
  const items = itemList(o.items).map((i) => ({ ...i, options: asText(i.options) }));
  const out = {
    ...o, items,
    id: asText(id || o.id),
    createdAt: asDate(o.createdAt, serverTime),
    status: Object.keys(ORDER_STATUSES).includes(o.status) ? o.status : "new",
    customer: { ...textFields(o.customer, ["name", "email", "uid"]), phone: phoneText(o.customer?.phone) },
    address: textFields(o.address, ["gov", "city", "street", "notes"]),
    shipping: { ...textFields(o.shipping, ["method", "label"]), cost: safeNum(o.shipping?.cost) },
    payment: textFields(o.payment, ["method", "label"]),
    totals: { ...t, ...Object.fromEntries(["subtotal", "shipping", "discount", "total"].map((k) => [k, safeNum(t[k])])) },
  };
  if (o.updatedAt !== undefined) out.updatedAt = asDate(o.updatedAt, serverTime);
  if (o.bundles !== undefined) out.bundles = (Array.isArray(o.bundles) ? o.bundles : []).filter(isObj).map((b) => ({ ...textFields(b, ["name"]), ...numFields(b, ["id", "sets", "amount"]) }));
  if (o.preorder) out.preorder = isObj(o.preorder) ? { ...o.preorder, ...numFields(o.preorder, ["days", "pct", "deposit"]) } : null;
  if (out.payment.deposit !== undefined) out.payment.deposit = safeNum(out.payment.deposit);
  ["promo", "source", "video", "heardFrom"].forEach((k) => { if (o[k] !== undefined && o[k] !== null) out[k] = asText(o[k]); });
  // ناقصه حاجة أساسية: يفضل ظاهر، وفحص الطلب بينبّه عليه
  if (!Array.isArray(o.items) || !items.length || items.length !== o.items.length || !isObj(o.address) || !isObj(o.shipping) || !isObj(o.payment)) out.incomplete = true;
  return out;
}
// سجل واحد فيه حاجة غريبة مايوقفش الباقي
const cleanAll = (docs, clean) => docs.flatMap((d) => { try { return [clean(d.data(), d.id)]; } catch (err) { console.warn("skipped record", d.id, err); return []; } });

const firebaseOrders = {
  async col() {
    await loadFirebase(["auth", "firestore"]);
    return firebase.firestore().collection("orders");
  },
  async submit(order) {
    const col = await this.col();
    // الطلب بيتربط بحساب Firebase بتاع العميل عشان يقدر يتابعه في "طلباتي"
    try {
      order.customer.uid = (await ensureCustomerAuth()).uid;
    } catch (err) {
      console.warn("customer auth unavailable", err);
    }
    await col.doc(order.id).set({ ...order, serverTime: firebase.firestore.FieldValue.serverTimestamp() });
  },
  watchMine(phone, onData, onError) {
    let stop = () => {};
    Promise.all([this.col(), ensureCustomerAuth()]).then(([col, u]) => {
      stop = col.where("customer.uid", "==", u.uid).onSnapshot(
        (snap) => onData(cleanAll(snap.docs, cleanOrder).filter((o) => !phone || o.customer.phone === phone)),
        onError
      );
    }, onError);
    return () => stop();
  },
  watch(onData, onError) {
    let stop = () => {};
    this.col().then((col) => {
      stop = col.orderBy("createdAt", "desc").limit(500).onSnapshot(
        (snap) => onData(cleanAll(snap.docs, cleanOrder)),
        onError
      );
    }, onError);
    return () => stop();
  },
  async update(id, changes) {
    const col = await this.col();
    await col.doc(id).update({ ...changes, updatedAt: new Date().toISOString() });
  },
  // حذف نهائي (الأدمن بس — قواعد الأمان) لطلبات التجربة والطلبات الوهمية
  async remove(id) {
    const col = await this.col();
    await col.doc(id).delete();
  },
};

// حساب Firebase للعميل: لو داخل بـ Google يبقى هو، وإلا حساب مجهول (Anonymous)
// محفوظ في المتصفح، وبيفضل ثابت عشان العميل يلاقي طلباته لما يرجع
function firebaseAuthReady() {
  return new Promise((resolve) => {
    const stop = firebase.auth().onAuthStateChanged((u) => { stop(); resolve(u); });
  });
}
async function ensureCustomerAuth() {
  await loadFirebase(["auth", "firestore"]);
  const current = await firebaseAuthReady();
  if (current) return current;
  return (await firebase.auth().signInAnonymously()).user;
}

const ordersBackend = USE_FIREBASE ? firebaseOrders : localOrders;
const submitOrder = (order) => ordersBackend.submit(order);
const watchOrders = (onData, onError) => ordersBackend.watch(onData, onError);
const updateOrder = (id, changes) => ordersBackend.update(id, changes);
const deleteOrder = (id) => ordersBackend.remove(id);
const watchMyOrders = (phone, onData, onError) => ordersBackend.watchMine(phone, onData, onError);

// العميل يقدر يلغي طلبه طول ما لسه ماتشحنش (جديد أو متأكد ومفيش رقم تتبع)
const canCustomerCancel = (o) => ["new", "confirmed"].includes(o.status) && !o.shipment?.trackingNumber;
const cancelMyOrder = (o) => ordersBackend.update(o.id, { status: "cancelled", cancelledBy: "customer", cancelledFrom: o.status });

// رقم طلب مقروء وصعب يتكرر: GT-يوم الشهر-4 أرقام عشوائية
function newOrderId() {
  const d = new Date();
  const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
  return `GT-${ymd}-${String(Math.floor(Math.random() * 1e4)).padStart(4, "0")}`;
}
