// ============ لوحة التحكم ============
const STATUS_ORDER = ["new", "confirmed", "shipped", "delivered", "cancelled"];
const STATUS_ICONS = { new: "🆕", confirmed: "✅", shipped: "🚚", delivered: "📦", cancelled: "✖" };

let orders = [];
let statusFilter = "all";
let range = "all";
let query = "";
let openId = null;
let knownIds = null; // لمعرفة الطلبات الجديدة اللي وصلت بعد فتح الصفحة
let soundOn = store.get("gtech-admin-sound", true);
let stopWatching = () => {};

const dateFmt = (iso, opts) => new Date(iso).toLocaleString("ar-EG", opts);
const shortDate = (iso) => dateFmt(iso, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const isToday = (iso) => new Date(iso).toDateString() === new Date().toDateString();
const itemsCount = (o) => o.items.reduce((s, i) => s + i.qty, 0);
const statusPill = (s) => `<span class="pill-status pill-status--${s}">${STATUS_ICONS[s]} ${ORDER_STATUSES[s]}</span>`;

const payShort = (l) => String(l || "عند الاستلام").replace(/^الدفع (?=عند)/, "");

// ============ سبب الإلغاء ============
// بيتسجل في adminData/cancels (بيانات الأدمن الخاصة)، فمش محتاج تعديل في قواعد الأمان ولا بيظهر للعميل
const CANCEL_REASONS = ["العميل مارّدش", "غيّر رأيه", "السعر", "الشحن", "المنتج نفد", "خارج نطاق التوصيل", "طلب تجريبي", "سبب تاني"];
const cancelReason = (o) => (typeof privGet === "function" && privGet("cancels")[o.id]) || (o.cancelledBy === "customer" ? "العميل لغاه من الموقع" : "");
function reasonSelect(o) {
  const cur = cancelReason(o), list = cur && !CANCEL_REASONS.includes(cur) ? [cur, ...CANCEL_REASONS] : CANCEL_REASONS;
  return `<select class="pro-reason ${cur ? "is-set" : ""}" data-reason="${escapeHtml(o.id)}" aria-label="سبب إلغاء الطلب ${escapeHtml(o.id)}">
    <option value="">سجّل السبب</option>${list.map((r) => `<option value="${escapeHtml(r)}" ${r === cur ? "selected" : ""}>${escapeHtml(r)}</option>`).join("")}</select>`;
}
function renderCancelSummary(list) {
  const off = list.filter((o) => o.status === "cancelled"), by = {};
  off.forEach((o) => { const r = cancelReason(o) || "من غير سبب"; by[r] = (by[r] || 0) + 1; });
  const box = $("#cancelSummary");
  box.hidden = statusFilter !== "cancelled" || !off.length;
  if (!box.hidden) box.innerHTML = `<b>اتلغوا ليه؟</b>${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([r, n]) => `<span>${escapeHtml(r)} <i>${num(n)}</i></span>`).join("")}`;
}
$("#ordersBody").addEventListener("change", async (e) => {
  const sel = e.target.closest("[data-reason]");
  if (!sel) return;
  await privPatch("cancels", { [sel.dataset.reason]: sel.value || null });
  toast(sel.value ? "✅ سبب الإلغاء اتسجل" : "اتشال سبب الإلغاء");
});
["privchange", "adminproducts", "catalogloaded"].forEach((ev) => document.addEventListener(ev, () => { if (knownIds) render(); }));
document.addEventListener("dashboardready", () => { if (typeof privLoad === "function") privLoad("cancels"); });

// ============ البداية ============
$("#modeBadge").textContent = USE_FIREBASE ? "النظام متصل" : "وضع تجريبي";
$("#modeBadge").classList.add(USE_FIREBASE ? "mode-badge--live" : "mode-badge--demo");

if (USE_FIREBASE) initFirebaseAdmin();
else {
  $("#demoNote").hidden = false;
  startDashboard();
}

function startDashboard() {
  $("#adminGate").hidden = true;
  $("#dashboard").hidden = false;
  startSmsMeter();
  store.set("gtech-admin-browser", true); // زياراتك للمتجر من المتصفح ده ماتتحسبش في عدد الزوار
  document.dispatchEvent(new Event("dashboardready"));
  stopWatching = watchOrders(onOrders, (err) => {
    console.error(err);
    const denied = err?.code === "permission-denied";
    toast(denied ? "⛔ الحساب ده مش مسموح له يشوف الطلبات" : "❌ مشكلة في الاتصال بقاعدة البيانات");
  });
}

// ============ دخول الأدمن (Firebase) ============
async function initFirebaseAdmin() {
  try {
    await loadFirebase(["auth", "firestore"]);
  } catch {
    return toast("❌ مقدرناش نحمّل Firebase، اتأكد من الإنترنت");
  }
  firebase.auth().onAuthStateChanged(async (u) => {
    let isAdmin = u && !u.isAnonymous && u.email;
    // نفس تسجيل الدخول متشارك مع المتجر: لو دخلت كعميل (Google) من المتجر، الحساب ده مش أدمن
    // فبنتأكد إن له مستند في admins قبل ما نفتح اللوحة، بدل ما تفتح فاضية وكل حاجة مرفوضة
    $("#gateWarn").hidden = true;
    if (isAdmin) {
      try {
        isAdmin = (await firebase.firestore().collection("admins").doc(u.uid).get()).exists;
      } catch (err) {
        isAdmin = err?.code !== "permission-denied"; // مشكلة نت مؤقتة: نكمّل زي الأول
      }
      if (!isAdmin) {
        $("#gateWarn").textContent = `⚠️ إنت داخل دلوقتي بحساب ${u.email} (حساب عميل من المتجر) — ده مش حساب الأدمن. ادخل بإيميل وباسورد الأدمن تحت.`;
        $("#gateWarn").hidden = false;
      }
    }
    $("#adminLogout").hidden = !isAdmin;
    // اسم الأدمن فوق (من الإيميل)
    $("#dashUser").hidden = !isAdmin;
    if (isAdmin) {
      const nm = u.displayName || u.email.split("@")[0];
      $("#dashUserName").textContent = nm;
      $("#dashUserAv").textContent = nm.slice(0, 2).toUpperCase();
      $("#dashUser").title = u.email;
    }
    if (isAdmin) startDashboard();
    else {
      stopWatching();
      $("#dashboard").hidden = true;
      $("#adminGate").hidden = false;
    }
  });
}

$("#adminLoginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  const btn = f.querySelector("button");
  btn.disabled = true;
  try {
    await firebase.auth().signInWithEmailAndPassword(f.email.value.trim(), f.password.value);
    f.reset();
  } catch {
    toast("❌ الإيميل أو كلمة المرور غلط");
  } finally {
    btn.disabled = false;
  }
});
$("#adminLogout").addEventListener("click", () => firebase.auth().signOut());

// ============ استقبال الطلبات ============
function onOrders(list) {
  orders = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const ids = new Set(orders.map((o) => o.id));
  if (knownIds) {
    const fresh = orders.filter((o) => !knownIds.has(o.id));
    if (fresh.length) notifyNew(fresh);
  }
  knownIds = ids;
  try { handleCustomerCancels(); } catch (err) { console.warn("cancels", err); } // admin-products.js لسه بيتحمّل
  render();
  if (openId) openOrder(openId, false);
  document.dispatchEvent(new Event("adminorders")); // قايمة العملاء بتتحدث منها
}

// العميل لغى طلب كان متأكد (والمخزون اتخصم) ← المخزون يرجع مرة واحدة بس
const cancelSeen = new Set();
let cancelsReady = false;
function handleCustomerCancels() {
  orders.filter((o) => o.status === "cancelled" && o.cancelledBy === "customer").forEach((o) => {
    if (cancelSeen.has(o.id)) return;
    cancelSeen.add(o.id);
    if (cancelsReady) {
      toast(`✖ ${o.customer.name} لغى الطلب ${o.id}`);
      if (soundOn) beep();
    }
    if (HOLDS_STOCK(o.cancelledFrom) && !o.stockReleased) {
      syncStockForStatus(o, o.cancelledFrom, "cancelled")
        .then(() => updateOrder(o.id, { stockReleased: true }))
        .catch((err) => console.warn("cancel stock", err));
    }
  });
  cancelsReady = true;
}

function notifyNew(fresh) {
  const bad = typeof priceIssues === "function" ? fresh.filter((o) => priceIssues(o).length) : [];
  toast(bad.length ? `⚠️ طلب جديد أسعاره مش مطابقة للموقع: ${bad[0].id} — راجعه قبل ما تأكده`
    : fresh.length === 1 ? `🔔 طلب جديد من ${fresh[0].customer.name} — ${fmt(fresh[0].totals.total)}` : `🔔 وصل ${num(fresh.length)} طلبات جديدة`);
  if (soundOn) beep();
}

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [880, 1320].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.18 + 0.25);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.18);
      o.stop(ctx.currentTime + i * 0.18 + 0.25);
    });
  } catch {}
}

function renderSoundBtn() {
  $("#soundBtn").textContent = soundOn ? "🔔" : "🔕";
}
$("#soundBtn").addEventListener("click", () => {
  soundOn = !soundOn;
  store.set("gtech-admin-sound", soundOn);
  renderSoundBtn();
  toast(soundOn ? "🔔 صوت الإشعارات شغال" : "🔕 صوت الإشعارات مقفول");
});
renderSoundBtn();

// ============ الفلترة ============
function inRange(o) {
  if (range === "all") return true;
  if (range === "today") return isToday(o.createdAt);
  return Date.now() - new Date(o.createdAt) <= +range * 86400000;
}

function matches(o) {
  if (!query) return true;
  const q = toLatinDigits(query.trim().toLowerCase());
  return [o.id, o.customer.name, o.customer.phone, o.address.gov, o.address.city].some((v) => String(v).toLowerCase().includes(q));
}

function visibleOrders() {
  return orders.filter((o) => inRange(o) && matches(o) && (statusFilter === "all" || o.status === statusFilter));
}

// ============ العرض ============
function render() {
  const pending = orders.filter((o) => o.status === "new").length;
  document.title = (pending ? `(${pending}) ` : "") + "GTECH MASR | لوحة التحكم";
  $("#newCountBadge").hidden = !pending;
  $("#newCountBadge").textContent = num(pending);

  renderStats();
  renderTabs();

  const list = visibleOrders();
  renderCancelSummary(list);
  $("#ordersBody").innerHTML = list.map((o) => `
    <tr data-id="${escapeHtml(o.id)}" class="${o.status === "new" ? "is-new" : ""}">
      <td data-label="المنتجات">${typeof proProduct === "function" ? proProduct(o) : `${num(itemsCount(o))} منتج`}</td>
      <td data-label="رقم الطلب"><b class="mono ov-id">${escapeHtml(o.id)}</b><small>${shortDate(o.createdAt)}</small></td>
      <td data-label="العميل"><b>${escapeHtml(o.customer.name)}</b><small class="mono" dir="ltr">${escapeHtml(o.customer.phone)}</small><small>${escapeHtml(o.address.gov)}</small>${["new", "confirmed", "shipped"].includes(o.status) && typeof riskChip === "function" ? riskChip(o) : ""}${typeof priceChip === "function" ? priceChip(o) : ""}</td>
      <td data-label="الدفع"><span class="ov-pp">${escapeHtml(payShort(o.payment.label))}</span>${o.preorder ? ` <span class="pay-pill pay-pill--pre">حجز مسبق</span>` : ""}${o.payment.status === "pending" ? ` <span class="pay-pill">⏳ مستني ${o.preorder ? "العربون" : "التحويل"}</span>` : o.payment.status === "paid" ? ` <span class="pay-pill pay-pill--ok">✅ ${o.preorder ? "العربون وصل" : "اتدفع"}</span>` : ""}</td>
      <td data-label="الإجمالي"><b class="pro-money">${fmt(o.totals.total)}</b><small class="pro-pay2">${escapeHtml(payShort(o.payment.label))}</small></td>
      <td data-label="الحالة"><span class="od-status-cell">${statusPill(o.status)}<button type="button" class="od-del" data-del="${escapeHtml(o.id)}" aria-label="حذف الطلب ${escapeHtml(o.id)}" title="حذف الطلب نهائياً">🗑</button></span></td>
      <td data-label="سبب الإلغاء">${o.status === "cancelled" ? reasonSelect(o) : `<small class="muted">—</small>`}</td>
    </tr>`).join("");

  const empty = !list.length;
  $("#ordersEmpty").hidden = !empty;
  $("#emptyText").textContent = orders.length ? "مفيش طلبات مطابقة للفلتر ده" : "مفيش طلبات لسه — أول ما عميل يبعت طلب هيظهر هنا";
}

function renderStats() {
  const scoped = orders.filter(inRange);
  const valid = scoped.filter((o) => o.status !== "cancelled");
  const revenue = valid.reduce((s, o) => s + o.totals.total, 0);
  const today = orders.filter((o) => isToday(o.createdAt));
  const pending = orders.filter((o) => o.status === "new").length;
  const rangeLabel = $("#rangeSel").selectedOptions[0].textContent;

  $("#stats").innerHTML = [
    { icon: "🆕", label: "طلبات محتاجة تأكيد", value: num(pending), hint: pending ? "راجعها وأكّد مع العملاء" : "مفيش حاجة مستنية", accent: pending ? "warn" : "" },
    { icon: "📅", label: "طلبات النهارده", value: num(today.length), hint: fmt(today.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.totals.total, 0)) },
    { icon: "💰", label: "إجمالي المبيعات", value: fmt(revenue), hint: `${rangeLabel} · من غير الملغي` },
    { icon: "🧾", label: "متوسط قيمة الطلب", value: fmt(valid.length ? Math.round(revenue / valid.length) : 0), hint: `${num(valid.length)} طلب` },
  ].map((s) => `
    <div class="stat card-box ${s.accent ? "stat--" + s.accent : ""}">
      <span class="stat__icon">${s.icon}</span>
      <div><small>${s.label}</small><b>${s.value}</b><em>${s.hint}</em></div>
    </div>`).join("");
}

function renderTabs() {
  const scoped = orders.filter((o) => inRange(o) && matches(o));
  const count = (s) => scoped.filter((o) => s === "all" || o.status === s).length;
  $("#statusTabs").innerHTML = ["all", ...STATUS_ORDER].map((s) => `
    <button class="tab ${statusFilter === s ? "active" : ""}" data-status="${s}">
      ${s === "all" ? "الكل" : ORDER_STATUSES[s]} <span class="tab__count">${num(count(s))}</span>
    </button>`).join("");
}

$("#statusTabs").addEventListener("click", (e) => {
  const t = e.target.closest("[data-status]");
  if (!t) return;
  statusFilter = t.dataset.status;
  render();
});
$("#rangeSel").addEventListener("change", (e) => { range = e.target.value; render(); });
$("#searchBox").addEventListener("input", (e) => { query = e.target.value; render(); });

// ============ تفاصيل الطلب ============
$("#ordersBody").addEventListener("click", (e) => {
  if (e.target.closest("[data-reason]")) return;
  const del = e.target.closest("[data-del]");
  if (del) return removeOrder(del.dataset.del, del);
  const row = e.target.closest("tr[data-id]");
  if (row) openOrder(row.dataset.id);
});

// حذف طلب نهائي (طلبات التجربة والوهمية): لو الطلب لسه مش ملغي، المخزون اللي اتخصم بيرجع الأول
async function removeOrder(id, btn) {
  const o = orders.find((x) => x.id === id);
  if (!o) return;
  const msg = `حذف الطلب ${o.id} (${o.customer.name} — ${fmt(o.totals.total)}) نهائياً؟\n\nالحذف مش بيترجع، والطلب هيختفي من اللوحة والتقارير ومن "طلباتي" عند العميل.` +
    (o.status !== "cancelled" ? "\nولو كان مخصوم من المخزون، الكمية هترجع." : "");
  if (!confirm(msg)) return;
  btn.disabled = true;
  try {
    if (o.status !== "cancelled") await syncStockForStatus(o, o.status, "cancelled");
    await deleteOrder(o.id);
    if (openId === o.id) closeOrder();
    toast(`🗑 الطلب ${o.id} اتحذف`);
  } catch (err) {
    console.warn("delete order", err);
    btn.disabled = false;
    toast(/permission/i.test(String(err?.code || err?.message))
      ? "❌ قواعد الأمان في Firebase لسه مش سامحة بالحذف — انشر القواعد الجديدة (firestore.rules) وجرّب تاني"
      : "❌ مقدرناش نحذف الطلب، جرّب تاني");
  }
}

// ============ رسايل تأكيد الطلب اللي اتبعتت ============
// بتتسجل في الطلب (confirmSent) عشان تبان من أي جهاز، ونسخة في المتصفح لو قواعد الأمان لسه قديمة
const CONFIRM_LOCAL = "gtech-confirm-sent";
function confirmSends(o) {
  const local = store.get(CONFIRM_LOCAL, {})[o.id] || [];
  return [...new Set([...(Array.isArray(o.confirmSent) ? o.confirmSent : []), ...local])].sort();
}
function agoTxt(iso) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000));
  if (m < 60) return m <= 1 ? "من دقيقة" : `من ${num(m)} دقيقة`;
  const h = Math.round(m / 60);
  if (h < 24) return h === 1 ? "من ساعة" : `من ${num(h)} ساعات`;
  const d = Math.round(h / 24);
  return d === 1 ? "من يوم" : `من ${num(d)} أيام`;
}
async function markConfirmSent(o) {
  const list = [...confirmSends(o), new Date().toISOString()].slice(-5);
  const all = store.get(CONFIRM_LOCAL, {});
  all[o.id] = list;
  // نشيل طلبات قديمة من المتصفح عشان مايتملاش
  for (const [k, v] of Object.entries(all)) if (!v.length || Date.now() - new Date(v[v.length - 1]) > 30 * 864e5) delete all[k];
  store.set(CONFIRM_LOCAL, all);
  try { await updateOrder(o.id, { confirmSent: list }); }
  catch (err) { console.warn("confirmSent", err); } // قواعد قديمة: متسجلة في المتصفح ده بس
  if (openId === o.id) openOrder(o.id, false);
}

// طلب متسجّل من اللوحة مربوط بحساب الأدمن، فالعميل مش هيلاقيه في «طلباتي» ولا يقدر يقيّم من هناك ← مانبعتلوش اللينك
const canTrack = (o) => o.enteredBy !== "admin" && !(USE_FIREBASE && o.customer.uid && o.customer.uid === firebase.auth().currentUser?.uid);

// طلب واتساب متسجّل من حسابك إنت: السعر المتفق عليه فيه مقصود. أي حد تاني كاتب enteredBy بإيده مش بيتصدّق
const isMyEntry = (o) => o.enteredBy === "admin" && (!USE_FIREBASE || o.customer.uid === firebase.auth().currentUser?.uid);

// المتاح من منتج في طلب لسه ماحجزش من المخزون، وكام طلب جديد تاني عايزه
function itemStock(o, i) {
  if (o.preorder || o.status !== "new" || typeof productsLoaded === "undefined" || !productsLoaded) return "";
  const p = adminProducts.find((x) => x.id === +i.id);
  if (!p) return "";
  const have = Math.max(0, p.stock ?? 0), others = orders.filter((x) => x.id !== o.id && x.status === "new" && !x.preorder && x.items.some((k) => +k.id === p.id)).length;
  const need = o.items.reduce((s, k) => s + (+k.id === p.id ? k.qty : 0), 0);
  return `<small class="od-stock ${need > have ? "is-short" : ""}">${need > have ? "⚠️ " : ""}المتاح ${num(have)}${others ? ` · ${others === 1 ? "طلب جديد تاني عايزه" : `${num(others)} طلبات جديدة تانية عايزاه`}` : ""}</small>`;
}

const egpTxt = (n) => `${Number(n).toLocaleString("en-US")} ج.م`;
const payTail = (o) => (o.payment?.label && !(o.payment.deposit > 0) ? ` — ${o.payment.label}` : "");
// العربون أو التحويل في الطلب المتسجّل من واتساب (الحجز المسبق له كلامه لوحده)
function depositLines(o) {
  const p = o.payment || {}, part = p.deposit > 0;
  if (o.preorder || !isTransfer(p.method) || (!part && o.enteredBy !== "admin")) return [];
  const what = part ? "العربون" : "المبلغ", rest = part ? `، والباقي ${egpTxt(o.totals.total - transferAmount(o))} تدفعه للمندوب عند الاستلام.` : ".";
  return [p.status === "paid" ? `✅ ${what} ${egpTxt(transferAmount(o))} وصل${rest}`
    : `💳 ${what}: ${egpTxt(transferAmount(o))} بـ${p.label}${p.to ? ` على ${p.to}` : ""}، وابعتلنا صورة التحويل هنا${rest}`];
}
// رسالة واتساب جاهزة لتأكيد الطلب: المنتجات والسعر والعنوان وميعاد الإرسال
function confirmMessage(o) {
  const c = o.customer, a = o.address, t = o.totals;
  return [
    `أهلاً ${c.name} 👋`,
    `معاك GTECH MASR، بنأكد طلبك رقم ${o.id} ✅`,
    ``,
    `🛒 الطلب:`,
    ...o.items.map((i) => `• ${i.name}${i.options ? ` (${i.options})` : ""}${i.qty > 1 ? ` × ${i.qty}` : ""} — ${egpTxt(i.price * i.qty)}`),
    t.discount ? `🎁 الخصم: − ${egpTxt(t.discount)}` : null,
    `🚚 الشحن: ${t.shipping ? egpTxt(t.shipping) : "مجاناً"}`,
    `💰 الإجمالي: ${egpTxt(t.total)}${payTail(o)}`,
    ``,
    `📍 العنوان: ${[a.street, a.city, a.gov].filter(Boolean).join("، ")}`,
    ``,
    ...(o.preorder ? [
      `📦 ده حجز مسبق، والمنتج بيوصلك خلال ${daysTxt(o.preorder.days)} من ساعة ما العربون يوصلنا.`,
      o.payment?.status === "paid"
        ? `✅ العربون ${egpTxt(transferAmount(o))} وصل، والباقي ${egpTxt(dueAtDoor(o))} تدفعه للمندوب عند الاستلام.`
        : `💳 العربون: ${egpTxt(transferAmount(o))}${o.payment?.to ? ` على ${o.payment.label}: ${o.payment.to}` : ""}، وابعتلنا صورة التحويل هنا. والباقي ${egpTxt(t.total - transferAmount(o))} عند الاستلام.`,
      `↩️ لو اتأخرنا عن الميعاد أو ماقدرناش نجيبه، العربون بيرجعلك كامل.`,
    ] : [...depositLines(o), `📦 طلبك هيتم إرساله خلال 4 أيام عمل.`]),
    canTrack(o) ? `🔎 تابع حالة طلبك من هنا: ${siteUrl("myorders.html")}` : `🔎 لو حبيت تعرف طلبك وصل لفين، ابعتلنا هنا في أي وقت.`,
    o.status === "new"
      ? `📲 ردّ علينا بكلمة «تمام» عشان نأكد الطلب ونجهّزه، ولو في أي تعديل في الطلب أو العنوان قولنا 🙏`
      : `لو في أي تعديل في الطلب أو العنوان رد علينا هنا 🙏`,
  ].filter((l) => l !== null).join("\n");
}

function openOrder(id, show = true) {
  const o = orders.find((x) => x.id === id);
  if (!o) return closeOrder();
  openId = id;
  const c = o.customer, a = o.address, t = o.totals;
  const intlPhone = "2" + c.phone;
  const greet = confirmMessage(o);
  // تأكيد الطلب: بنبعت مرتين بالكتير، ولو العميل مارّدش الطلب يتلغي بدل ما يتشحن على الفاضي
  const sends = confirmSends(o);
  const waiting = o.status === "new" && sends.length > 0;
  const remindMsg = [
    `أهلاً ${c.name} 👋`,
    `معاك GTECH MASR تاني بخصوص طلبك رقم ${o.id}`,
    ``,
    ...o.items.map((i) => `• ${i.name}${i.qty > 1 ? ` × ${i.qty}` : ""}`),
    `💰 الإجمالي: ${egpTxt(t.total)}${payTail(o)}`,
    ``,
    `بعتنالك رسالة تأكيد قبل كده ولسه ماوصلناش ردك.`,
    `محتاجين نتأكد إنك لسه عايز الطلب قبل ما نجهّزه ونبعته 📦`,
    ``,
    `ردّ بـ «تمام» عشان نكمّل، أو «إلغاء» لو مش محتاجه، ومن غير أي مشكلة 🙏`,
  ].join("\n");
  const confirmBox = waiting ? `
      <div class="od-confirm ${sends.length >= 2 ? "is-last" : ""}">
        <p>📨 اتبعت تأكيد الطلب ${sends.length >= 2 ? "<b>مرتين</b>" : "<b>مرة</b>"} — آخر مرة ${agoTxt(sends[sends.length - 1])}، ومستنيين رد العميل</p>
        ${sends.length >= 2 ? `<small>لو مارّدش، الغي الطلب عشان مايتشحنش على الفاضي.</small>` : `<small>لو مارّدش خلال يوم، ابعتله التأكيد تاني.</small>`}
        <div class="od-contact">
          <button class="btn btn--primary btn--sm" data-set-status="confirmed" title="العميل رد ووافق ← الطلب يبقى متأكد">✅ العميل أكّد</button>
          ${sends.length < 2
            ? `<a class="btn btn--warn btn--sm" href="${waLink(remindMsg, intlPhone)}" target="_blank" rel="noopener" data-confirm-send title="رسالة تانية للعميل يأكد أو يلغي">🔁 إعادة إرسال التأكيد</a>`
            : `<button class="btn btn--danger btn--sm" data-set-status="cancelled" title="العميل مارّدش على التأكيد مرتين">✖ إلغاء — العميل مارّدش</button>`}
        </div>
      </div>` : "";
  // رسالة "طلبك اتشحن" برقم التتبع (بتظهر بعد ما تحط رقم التتبع)
  const sh = o.shipment;
  const shipMsg = sh?.trackingNumber ? [
    `أهلاً ${c.name} 👋`,
    `طلبك رقم ${o.id} اتشحن 🚚`,
    ``,
    `شركة الشحن: ${carrierName(sh)}`,
    `رقم التتبع: ${sh.trackingNumber}`,
    shipmentTrackUrl(sh) ? `تتبع الشحنة: ${shipmentTrackUrl(sh)}` : null,
    ``,
    o.payment?.status === "paid" && !dueAtDoor(o) ? `✅ الطلب مدفوع، مش هتدفع حاجة للمندوب.` : `💵 جهّز ${egpTxt(hasDeposit(o) ? dueAtDoor(o) : t.total)} للمندوب عند الاستلام${hasDeposit(o) && o.payment?.status === "paid" ? " (بعد خصم العربون)" : ""}.`,
    `المندوب هيكلمك قبل ما يوصل، ولو في أي حاجة كلمنا هنا 🙏`,
  ].filter((l) => l !== null).join("\n") : "";
  const rateMsg = o.status === "delivered" ? rateMessage(o) : "";
  // تنبيه مشكلة توصيل: منطقة العميل خارج نطاق شركة الشحن + اختيارات يرد بيها
  const paid = o.payment?.status === "paid";
  // المندوب كلّم العميل كذا مرة ومحدش رد: يا نعيد التوصيل خلال 4 أيام عمل، يا نلغي
  const noAnswerMsg = [
    `أهلاً ${c.name} 👋`,
    `معاك GTECH MASR بخصوص طلبك رقم ${o.id} 📦`,
    ``,
    `مندوب التوصيل حاول يتواصل مع حضرتك أكتر من مرة على رقم ${c.phone} عشان يسلّمك الطلب، وللأسف ماقدرش يوصل لحضرتك.`,
    ``,
    `عشان نكمّل، من فضلك اختار اللي يناسبك:`,
    `1️⃣ نعيد التوصيل: هنبعتلك الطلب تاني خلال 4 أيام عمل، ويا ريت تقولنا أنسب وقت المندوب يكلمك فيه، أو رقم تاني نتواصل عليه.`,
    `2️⃣ إلغاء الطلب.`,
    ``,
    paid && !dueAtDoor(o) ? null : `💵 المبلغ المطلوب عند الاستلام: ${egpTxt(hasDeposit(o) ? dueAtDoor(o) : t.total)}.`,
    `رد علينا هنا برقم الاختيار، وشكراً لتفهّم حضرتك 🙏`,
  ].filter((l) => l !== null).join("\n");
  // العميل اختار يلغي (بعد رسالة "مابيردش" أو في أي وقت قبل التسليم)
  const cancelMsg = [
    `أهلاً ${c.name} 👋`,
    `معاك GTECH MASR. تم إلغاء طلبك رقم ${o.id} بناءً على طلب حضرتك ✅`,
    paid ? `وهنرجّعلك ${hasDeposit(o) ? `العربون (${egpTxt(transferAmount(o))})` : "المبلغ"} كامل خلال 3 لـ 7 أيام عمل.` : `ومفيش أي مصاريف على حضرتك.`,
    ``,
    `لو حبيت تطلب تاني في أي وقت، كل المنتجات على ${siteUrl("")}`,
    `شكراً لحضرتك، ونتمنى نخدمك قريب 🙏`,
  ].join("\n");
  const zoneMsg = [
    `أهلاً ${c.name} 👋`,
    `معاك GTECH MASR بخصوص طلبك رقم ${o.id} ⚠️`,
    ``,
    `للأسف شركة الشحن بلّغتنا إن منطقتك (${[a.city, a.gov].filter(Boolean).join("، ")}) خارج نطاق التوصيل بتاعها حالياً، فمش هنقدر نوصّل الطلب على العنوان ده.`,
    ``,
    `عشان نكمّل طلبك، اختار اللي يناسبك:`,
    `1️⃣ تبعتلنا عنوان تاني قريب منك (شغل، قرايب، أو أقرب مدينة)`,
    `2️⃣ تستلم الطلب من أقرب فرع لشركة الشحن`,
    `3️⃣ نلغي الطلب${paid ? " ونرجعلك المبلغ كامل" : " من غير أي مصاريف"}`,
    ``,
    `رد علينا برقم الاختيار، ونعتذر جداً عن الإزعاج 🙏`,
  ].join("\n");

  // تأكيد العنوان: العميل يأكد العنوان أو يصححه، ويبعت اللوكيشن من واتساب عشان المندوب يوصل بسهولة
  const addrMsg = [
    `أهلاً ${c.name} 👋`,
    `معاك GTECH MASR بخصوص طلبك رقم ${o.id} 📦`,
    ``,
    `عشان المندوب يوصلك بسهولة، من فضلك أكّدلنا العنوان ده:`,
    `📍 ${[a.street, a.city, a.gov].filter(Boolean).join("، ")}`,
    a.notes ? `📝 ${a.notes}` : null,
    ``,
    `✅ لو العنوان صح: رد علينا بكلمة «تمام»`,
    `✏️ لو فيه تعديل: اكتبلنا العنوان بالتفصيل (رقم العمارة، الدور، الشقة، وعلامة مميزة جنبك)`,
    ``,
    `📌 ويا ريت تبعتلنا اللوكيشن بتاعك هنا على واتساب:`,
    `اضغط على 📎 ← «الموقع» (Location) ← «إرسال موقعك الحالي»`,
    ``,
    `شكراً لحضرتك 🙏`,
  ].filter((l) => l !== null).join("\n");

  // المنتج نفد قبل ما نجهّز الطلب: اعتذار + اختيارات (بديل، يستنى، إلغاء)
  // لو الطلب فيه أكتر من منتج، امسح من الرسالة في واتساب المنتجات اللي متوفرة
  const multi = o.items.length > 1;
  const outMsg = [
    `أهلاً ${c.name} 👋`,
    `معاك GTECH MASR بخصوص طلبك رقم ${o.id} 📦`,
    ``,
    `للأسف ${multi ? "المنتج ده" : "المنتج اللي طلبته"} نفد من المخزون قبل ما نلحق نجهّز طلبك 😔`,
    ...o.items.map((i) => `• ${i.name}${i.options ? ` (${i.options})` : ""}`),
    ``,
    `وإحنا آسفين جداً على ده. عشان نكمّل، اختار اللي يناسبك:`,
    `1️⃣ نرشّحلك منتج بديل قريب منه في المواصفات والسعر`,
    `2️⃣ تستنى لحد ما يرجع، ونبلّغك أول ما يتوفر`,
    `3️⃣ نلغي ${multi ? "المنتج ده من الطلب" : "الطلب"}${paid ? " ونرجّعلك المبلغ كامل خلال 3 لـ 7 أيام عمل" : " من غير أي مصاريف"}`,
    ``,
    `رد علينا برقم الاختيار، وشكراً لتفهّم حضرتك 🙏`,
  ].join("\n");

  // العميل اختار شحن سريع ومش متاح دلوقتي: نعرض عليه الشحن العادي بسعره والإجمالي الجديد، أو الإلغاء.
  // لو وافق: «✏️ تعديل» جنب الشحن تحت بيحوّل الطلب لشحن عادي ويحسب الإجمالي لوحده
  const isExpress = o.shipping?.method === "express";
  const stdFee = typeof shipCost === "function" ? shipCost(a.gov, "standard", t.subtotal) : null;
  const stdTotal = stdFee == null ? null : t.subtotal - (t.discount || 0) + stdFee;
  const expressMsg = isExpress ? [
    `أهلاً ${c.name} 👋`,
    `معاك GTECH MASR بخصوص طلبك رقم ${o.id} 📦`,
    ``,
    `حضرتك اخترت الشحن السريع (24 ساعة)، وللأسف الشحن السريع مش متاح حالياً على طلبك 😔`,
    `المتاح دلوقتي الشحن العادي، وبيوصل خلال 2 لـ 4 أيام عمل.`,
    stdFee == null ? null : ``,
    stdFee == null ? null : `🚚 الشحن العادي: ${stdFee ? egpTxt(stdFee) : "مجاناً"} بدل ${egpTxt(t.shipping || 0)}`,
    stdTotal == null ? null : `💵 الإجمالي الجديد: ${egpTxt(stdTotal)}${paid ? "" : " (بتدفعه للمندوب عند الاستلام)"}`,
    ``,
    `اختار اللي يناسبك:`,
    `1️⃣ نكمّل بالشحن العادي`,
    `2️⃣ نلغي الطلب${paid ? " ونرجّعلك المبلغ كامل خلال 3 لـ 7 أيام عمل" : " من غير أي مصاريف"}`,
    ``,
    `رد علينا برقم الاختيار، ونعتذر عن الإزعاج 🙏`,
  ].filter((l) => l !== null).join("\n") : "";

  $("#drawerTitle").innerHTML = `طلب <span class="mono">${escapeHtml(o.id)}</span>`;
  $("#drawerBody").innerHTML = `
    <div class="od-status">
      ${statusPill(o.status)}
      <small>${dateFmt(o.createdAt, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })}</small>
    </div>

    <div class="od-steps">
      ${STATUS_ORDER.map((s) => `<button class="od-step ${o.status === s ? "active" : ""} od-step--${s}" data-set-status="${s}">${STATUS_ICONS[s]} ${ORDER_STATUSES[s]}</button>`).join("")}
    </div>

    <section class="od-sec">
      <h4>👤 العميل</h4>
      <p><b>${escapeHtml(c.name)}</b></p>
      <p class="mono" dir="ltr">${escapeHtml(c.phone)}</p>
      ${c.email ? `<p class="mono" dir="ltr">${escapeHtml(c.email)}</p>` : ""}
      <div class="od-contact">
        <a class="btn btn--ghost btn--sm" href="tel:${escapeHtml(c.phone)}">📞 اتصال</a>
        <a class="btn ${waiting ? "btn--ghost" : "btn--primary"} btn--sm" href="${waLink(greet, intlPhone)}" target="_blank" rel="noopener" ${o.status === "new" ? "data-confirm-send" : ""} title="رسالة جاهزة فيها المنتجات والإجمالي والعنوان ولينك التتبع">✅ ${waiting ? "تأكيد الطلب (الرسالة الأولى)" : "ابعت تأكيد الطلب"}</a>
        ${["new", "confirmed", "shipped"].includes(o.status) ? `<a class="btn btn--ghost btn--sm" href="${waLink(addrMsg, intlPhone)}" target="_blank" rel="noopener" title="رسالة للعميل يأكد فيها العنوان أو يصححه ويبعت اللوكيشن بتاعه">📍 تأكيد العنوان واللوكيشن</a>` : ""}
        ${shipMsg ? `<a class="btn btn--ghost btn--sm" href="${waLink(shipMsg, intlPhone)}" target="_blank" rel="noopener">🚚 ابعت إنه اتشحن</a>` : ""}
        ${rateMsg ? `<a class="btn btn--ghost btn--sm" href="${waLink(rateMsg, intlPhone)}" target="_blank" rel="noopener" title="رسالة للعميل يقول رأيه في المنتج">⭐ اطلب رأيه</a>` : ""}
        <a class="btn btn--sm btn--warn" href="${waLink(zoneMsg, intlPhone)}" target="_blank" rel="noopener" title="ابعت للعميل إن منطقته خارج نطاق التوصيل">⚠️ مشكلة توصيل</a>
        ${isExpress && ["new", "confirmed"].includes(o.status) ? `<a class="btn btn--sm btn--warn" href="${waLink(expressMsg, intlPhone)}" target="_blank" rel="noopener" title="ابعت للعميل إن الشحن السريع مش متاح والمتاح العادي بسعره والإجمالي الجديد. لو وافق، دوس «✏️ تعديل» جنب الشحن تحت">⏱️ السريع مش متاح</a>` : ""}
        ${["new", "confirmed"].includes(o.status) && !o.preorder ? `<a class="btn btn--sm btn--warn" href="${waLink(outMsg, intlPhone)}" target="_blank" rel="noopener" title="ابعت للعميل إن المنتج نفد، ويختار: بديل، يستنى، أو إلغاء${multi ? " — امسح من الرسالة المنتجات المتوفرة" : ""}">🚫 الكمية نفدت</a>` : ""}
        ${["confirmed", "shipped"].includes(o.status) ? `<a class="btn btn--sm btn--warn" href="${waLink(noAnswerMsg, intlPhone)}" target="_blank" rel="noopener" data-no-answer title="المندوب كلّم العميل أكتر من مرة ومحدش رد: يختار يعيد التوصيل خلال 4 أيام عمل أو يلغي">📵 العميل مابيردش</a>
          <a class="btn btn--sm btn--danger" href="${waLink(cancelMsg, intlPhone)}" target="_blank" rel="noopener" data-cancel-notify title="بيلغي الطلب (والمخزون يرجع) ويفتح واتساب برسالة الإلغاء للعميل">✖ العميل اختار الإلغاء</a>` : ""}
      </div>
      ${o.preorder && typeof preorderBox === "function" ? preorderBox(o) : ""}
      ${confirmBox}
      ${typeof priceBox === "function" ? priceBox(o) : ""}
      ${typeof riskBox === "function" && ["new", "confirmed", "shipped"].includes(o.status) ? riskBox(o) : ""}
    </section>

    <section class="od-sec">
      <h4>📍 العنوان</h4>
      <p>${escapeHtml(a.gov)} — ${escapeHtml(a.city)}</p>
      <p>${escapeHtml(a.street)}</p>
      ${a.notes ? `<p class="od-note">📝 ${escapeHtml(a.notes)}</p>` : ""}
      ${o.video && typeof videoLabel === "function" ? `<p class="muted">🎬 جه من فيديو: <b>${escapeHtml(videoLabel(o.video))}</b></p>` : ""}
      ${o.heardFrom ? `<p class="muted">🔎 عرفنا من: <b>${escapeHtml(o.heardFrom)}</b></p>` : ""}
    </section>

    ${shipmentSection(o)}

    <section class="od-sec">
      <h4>📦 المنتجات (${num(itemsCount(o))})</h4>
      ${o.items.map((i) => `
        <div class="od-item">
          <div>${Number.isInteger(+i.id) && +i.id > 0
            ? `<a class="od-item__link" href="product.html?id=${+i.id}" target="_blank" rel="noopener" title="افتح صفحة المنتج في المتجر"><b>${escapeHtml(i.name)}</b> ↗</a>`
            : `<b>${escapeHtml(i.name)}</b>`}${i.options ? `<small>${escapeHtml(i.options)}</small>` : ""}${i.listPrice > 0 && isMyEntry(o) ? `<small>سعر متفق عليه · سعر الموقع ${fmt(i.listPrice)}</small>` : ""}${itemStock(o, i)}</div>
          <span>${num(i.qty)} × ${fmt(i.price)}</span>
          <strong>${fmt(i.qty * i.price)}</strong>
        </div>`).join("")}
    </section>

    <section class="od-sec">
      <dl class="totals">
        <div><dt>المجموع الفرعي</dt><dd>${fmt(t.subtotal)}</dd></div>
        <div><dt>الشحن <small>· ${escapeHtml(o.shipping.label)}</small>${["new", "confirmed", "shipped"].includes(o.status) ? ` <button class="btn btn--ghost btn--sm" data-edit-ship title="غيّر سعر الشحن (مثلاً العميل حوّل من السريع للعادي) والإجمالي بيتحسب لوحده">✏️ تعديل</button>` : ""}</dt><dd>${t.shipping ? fmt(t.shipping) : "مجاناً"}</dd></div>
        ${t.discount ? `<div class="totals__discount"><dt>الخصم ${o.promo ? `(${escapeHtml(promoLabel(o.promo))})` : ""}</dt><dd>− ${fmt(t.discount)}</dd></div>` : ""}
        <div class="totals__grand"><dt>الإجمالي</dt><dd>${fmt(t.total)}</dd></div>
      </dl>
      ${profitLine(o)}
      ${paymentBlock(o)}
    </section>

    <div class="od-print">
      <button class="btn btn--ghost btn--block" id="printBtn">🖨 طباعة الفاتورة</button>
      <button class="btn btn--ghost btn--block" id="labelBtn" title="ملصق فيه اسم المستلم ورقمه وعنوانه ومبلغ التحصيل، تلزقه على الكيس من برّه للمندوب">🏷 ملصق الشحنة</button>
    </div>`;

  if (isTransfer(o.payment.method)) loadProof(o.id);

  if (show) {
    $("#drawer").classList.add("open");
    $("#overlay").classList.add("show");
  }
}

// بعد التسليم: نطلب رأي العميل الحقيقي (اللينك بيفتح نافذة "شاركنا رأيك" في طلباتي على الطلب ده)
// (بتتبعت من تفاصيل الطلب، أو من قسم "متابعات" بعد التسليم بكام يوم)
function rateMessage(o) {
  if (!canTrack(o)) return [
    `أهلاً ${o.customer.name} 👋`,
    `معاك GTECH MASR، طلبك رقم ${o.id} وصلك؟ نتمنى يكون عجبك 💙`,
    ``,
    `لو عندك دقيقة، رد علينا هنا برأيك في المنتج وتقييمك من 5 نجوم ⭐`,
    ``,
    `ولو في أي مشكلة في الطلب قولنا وهنحلها 🙏`,
  ].join("\n");
  return [
    `أهلاً ${o.customer.name} 👋`,
    `معاك GTECH MASR، طلبك رقم ${o.id} وصلك؟ نتمنى يكون عجبك 💙`,
    ``,
    `لو عندك دقيقة، قولنا رأيك في المنتج بالنجوم من هنا:`,
    siteUrl(`myorders.html?rate=${encodeURIComponent(o.id)}`),
    ``,
    `رأيك بيساعد غيرك يختار، ولو في أي مشكلة في الطلب رد علينا هنا وهنحلها 🙏`,
  ].join("\n");
}

// مكسبك في الأوردر (من صفحة "المكسب")
function profitLine(o) {
  if (typeof orderProfit !== "function") return "";
  const r = orderProfit(o);
  if (!r.cost && r.missing.length) return `<p class="od-profit muted">💰 اكتب تكلفة المنتجات في «المكسب» عشان تشوف مكسبك في الأوردر ده</p>`;
  return `<p class="od-profit ${r.profit < 0 ? "is-loss" : ""}">💰 مكسبك: <b>${fmt(Math.round(r.profit))}</b>${r.missing.length ? ` <small>(من غير ${escapeHtml(r.missing.join("، "))} — تكلفته مش مكتوبة)</small>` : ""}</p>`;
}

// ============ الدفع بالتحويل في تفاصيل الطلب ============
function paymentBlock(o) {
  const p = o.payment;
  if (!isTransfer(p.method)) return `<p class="od-pay">💳 ${escapeHtml(p.label)}</p>`;
  const paid = p.status === "paid";
  return `
    <div class="od-paybox ${paid ? "is-paid" : ""}">
      <p class="od-pay">💳 ${escapeHtml(p.label)}${p.to ? ` على <b class="mono" dir="ltr">${escapeHtml(p.to)}</b>` : ""}</p>
      ${hasDeposit(o) ? `<p>${o.preorder ? "حجز مسبق: " : ""}العربون <b>${fmt(transferAmount(o))}</b> والباقي عند الاستلام <b>${fmt(o.totals.total - transferAmount(o))}</b></p>` : ""}
      <p><b>${paid ? (hasDeposit(o) ? "✅ العربون وصل" : "✅ الفلوس وصلت") : (hasDeposit(o) ? "⏳ مستني العربون" : "⏳ مستني التحويل")}</b>${paid && p.paidAt ? ` <small class="muted">${shortDate(p.paidAt)}</small>` : ""}</p>
      <div class="od-proof" id="odProof"><small class="muted">بندوّر على صورة التحويل...</small></div>
      <button class="btn ${paid ? "btn--ghost" : "btn--primary"} btn--sm" data-pay="${paid ? "pending" : "paid"}">${paid ? "↩️ لسه موصلتش" : hasDeposit(o) ? "✅ العربون وصل" : "✅ الفلوس وصلت"}</button>
    </div>`;
}

async function loadProof(orderId) {
  const box = $("#odProof");
  if (!box) return;
  try {
    let proof = null;
    if (USE_FIREBASE) {
      const snap = await firebase.firestore().collection("paymentProofs").doc(orderId).get();
      proof = snap.exists ? snap.data() : null;
    } else {
      proof = store.get("gtech-proofs-local", {})[orderId] || null;
    }
    if (openId !== orderId || !$("#odProof")) return;
    $("#odProof").innerHTML = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(proof?.data || "")
      ? `<small class="muted">صورة التحويل (${shortDate(proof.createdAt)}) — دوس عليها تكبر</small><img src="${proof.data}" alt="صورة التحويل" data-zoom />`
      : `<small class="muted">العميل لسه مارفعش صورة التحويل — ممكن يكون بعتها واتساب</small>`;
  } catch (err) {
    console.warn("proof", err);
    if ($("#odProof")) $("#odProof").innerHTML = `<small class="muted">${err?.code === "permission-denied" ? "⛔ حدّث قواعد الأمان عشان صورة التحويل تظهر" : "مقدرناش نجيب صورة التحويل"}</small>`;
  }
}

$("#drawerBody").addEventListener("click", async (e) => {
  const z = e.target.closest("[data-zoom]");
  if (z) return z.classList.toggle("is-zoomed");
  // اللينك بيفتح واتساب عادي، وإحنا بنسجل إن رسالة التأكيد اتبعتت (بعد ما الضغطة تكمّل)
  const cn = e.target.closest("[data-cancel-notify]");
  if (cn && openId) {
    const o = orders.find((x) => x.id === openId);
    const tracked = o?.shipment?.trackingNumber;
    if (!o || !confirm(`هنلغي الطلب ${o.id} ونفتح واتساب برسالة الإلغاء للعميل.${tracked ? `\n\n⚠️ الطلب عليه رقم تتبع (${tracked}): الغي الشحنة عند شركة الشحن كمان.` : ""}\n\nمتأكد؟`)) { e.preventDefault(); return; }
    setTimeout(() => setOrderStatus(o, "cancelled"), 400);
    return;
  }
  const cs = e.target.closest("[data-confirm-send]");
  if (cs && openId) {
    const o = orders.find((x) => x.id === openId);
    if (o) setTimeout(() => markConfirmSent(o), 400);
    return;
  }
  const b = e.target.closest("[data-pay]");
  if (!b || !openId) return;
  const o = orders.find((x) => x.id === openId);
  const paid = b.dataset.pay === "paid";
  try {
    await updateOrder(o.id, { payment: { ...o.payment, status: paid ? "paid" : "pending", paidAt: paid ? new Date().toISOString() : null } });
    toast(paid ? "✅ اتسجل إن الطلب اتدفع" : "↩️ الطلب رجع مستني التحويل");
  } catch (err) {
    console.error(err);
    toast(err?.code === "permission-denied" ? "⛔ محتاج تحدّث قواعد الأمان في Firebase" : "❌ مقدرناش نحدّث الطلب");
  }
});

function closeOrder() {
  openId = null;
  $("#drawer").classList.remove("open");
  $("#overlay").classList.remove("show");
}
$("#drawerClose").addEventListener("click", closeOrder);
$("#overlay").addEventListener("click", closeOrder);
document.addEventListener("keydown", (e) => e.key === "Escape" && closeOrder());

$("#drawerBody").addEventListener("click", async (e) => {
  if (e.target.id === "printBtn") return printInvoice(orders.find((x) => x.id === openId));
  if (e.target.id === "labelBtn") return printLabel(orders.find((x) => x.id === openId));
  if (e.target.closest("[data-edit-ship]") && openId) return editShipping(orders.find((x) => x.id === openId));
  const b = e.target.closest("[data-set-status]");
  if (!b || !openId) return;
  const o = orders.find((x) => x.id === openId);
  const status = b.dataset.setStatus;
  if (o.status === status) return;
  if (status === "cancelled" && !confirm(`متأكد إنك عايز تلغي الطلب ${o.id}؟`)) return;
  await setOrderStatus(o, status);
});

// تعديل سعر الشحن على طلب موجود (مثلاً العميل اختار السريع وبعدين اتفقنا على العادي).
// المنتجات والخصم مابيتغيروش، والإجمالي = المجموع − الخصم + الشحن الجديد (وقواعد الأمان بتتأكد من ده)،
// فرسالة التأكيد والفاتورة ومبلغ التحصيل في بوسطة كلهم بياخدوا الرقم الجديد
async function editShipping(o) {
  const t = o.totals || {};
  const std = typeof shipCost === "function" ? shipCost(o.address?.gov, "standard", t.subtotal) : null;
  const typed = prompt(`سعر الشحن الجديد للطلب ${o.id} (ج.م)\nالحالي: ${t.shipping || 0} ج.م · ${o.shipping?.label || ""}`, String(std ?? t.shipping ?? 0));
  if (typed === null) return;
  const fee = Number(String(typed).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^\d.]/g, ""));
  if (String(typed).trim() === "" || !Number.isFinite(fee) || fee < 0 || fee > 1000) return toast("⚠️ اكتب سعر شحن صح (من 0 لـ 1000)");
  const shipping = Math.round(fee);
  // فحص السعر (admin-risk.js) بيعرف إن سعر الشحن ده موافقتك إنت مش العميل اللي كاتبه
  const approve = () => privPatch("shipOk", { [o.id]: shipping });
  if (shipping === (t.shipping || 0)) {
    if (shipping >= (std ?? 0)) return toast("نفس سعر الشحن الحالي");
    await approve();
    render();
    openOrder(o.id, false);
    return toast(`✅ اتسجّل إنك موافق على شحن ${fmt(shipping)} للطلب ده`);
  }
  const total = t.subtotal - (t.discount || 0) + shipping;
  // لو كان سريع واتغير سعره، بيتحوّل لشحن عادي
  const toStandard = o.shipping?.method === "express";
  if (!confirm(`الشحن: ${fmt(t.shipping || 0)} ← ${fmt(shipping)}\nالإجمالي: ${fmt(t.total)} ← ${fmt(total)}${toStandard ? "\nوطريقة الشحن هتبقى: شحن عادي" : ""}`)) return;
  try {
    await approve();
    await updateOrder(o.id, {
      totals: { subtotal: t.subtotal, shipping, discount: t.discount || 0, total },
      shipping: { ...o.shipping, cost: shipping, ...(toStandard ? { method: "standard", label: "شحن عادي (2-4 أيام)" } : {}) },
    });
    toast(`✅ الشحن بقى ${fmt(shipping)} والإجمالي ${fmt(total)}`);
  } catch (err) {
    console.error(err);
    toast(err?.code === "permission-denied" ? "⛔ لازم تنشر قواعد الأمان الجديدة في Firebase الأول" : "❌ مقدرناش نعدّل الشحن");
  }
}

// تغيير حالة الطلب: المخزون، ومكافآت "صاحبك عليا"، وإيميل العميل
async function setOrderStatus(o, status) {
  if (!confirmStock(o, o.status, status)) return false;
  try {
    const from = o.status;
    await updateOrder(o.id, { status });
    await syncStockForStatus(o, from, status);
    handleReferral(o, status).catch((err) => console.warn("referral", err));
    if (o.customer.email && EMAIL_ON) {
      sendOrderEmail({ ...o, status }, status)
        .then((sent) => sent && toast(`📧 اتبعت إيميل "${EMAIL_STAGES[status].subject}" للعميل`))
        .catch((err) => { console.warn("status email", err); toast("⚠️ الحالة اتغيرت بس الإيميل ماتبعتش"); });
    }
    toast(`${STATUS_ICONS[status]} الطلب ${o.id} بقى "${ORDER_STATUSES[status]}"`);
    if (status === "confirmed" && !confirmSends(o).length) setTimeout(() => toast("💬 متنساش: دوس \"✅ ابعت تأكيد الطلب\" عشان العميل يطمّن"), 1800);
    return true;
  } catch {
    toast("❌ مقدرناش نحدّث الطلب، جرّب تاني");
    return false;
  }
}

// ============ صاحبك عليا: المكافآت ============
// أوردر جه من لينك صاحب (promo = REF-الكود) واتسلّم ← صاحب اللينك ياخد مكافأة (rewards/الكود: credits + 1)
// أوردر استخدم مكافأة (promo = REWARD-الكود) واتأكد ← بتتخصم مكافأة. كل أوردر بيتحسب مرة واحدة بس.
async function handleReferral(o, status) {
  const [kind, code] = String(o.promo || "").split("-");
  if (!USE_FIREBASE || !code || !["REF", "REWARD"].includes(kind)) return;
  const db = firebase.firestore();
  const ref = db.collection("rewards").doc(code);
  if (kind === "REF" && status === "delivered") {
    const added = await db.runTransaction(async (tx) => {
      const d = (await tx.get(ref)).data() || {};
      if ((d.credited || []).includes(o.id)) return false;
      tx.set(ref, { credits: (d.credits || 0) + 1, credited: [...(d.credited || []), o.id].slice(-300), redeemed: d.redeemed || [], updatedAt: new Date().toISOString() });
      return true;
    });
    if (added) toast(`🤝 صاحب اللينك خد مكافأة خصم 10% على أوردره الجاي`);
  }
  if (kind === "REWARD" && ["confirmed", "shipped", "delivered"].includes(status)) {
    const res = await db.runTransaction(async (tx) => {
      const d = (await tx.get(ref)).data() || {};
      if ((d.redeemed || []).includes(o.id)) return "done";
      if (!(d.credits > 0)) return "none";
      tx.set(ref, { credits: d.credits - 1, credited: d.credited || [], redeemed: [...(d.redeemed || []), o.id].slice(-300), updatedAt: new Date().toISOString() });
      return "used";
    });
    if (res === "none") toast("⚠️ الأوردر ده خد خصم مكافأة صاحبك عليا، بس العميل مكانش عنده مكافأة متاحة — راجع الخصم قبل الشحن");
  }
}
const promoLabel = (p) => /^REF-/.test(p) ? "🤝 من لينك صاحب" : /^REWARD-/.test(p) ? "🎁 مكافأة صاحبك عليا" : p;

// ============ تصدير ============
$("#exportBtn").addEventListener("click", () => {
  const list = visibleOrders();
  if (!list.length) return toast("مفيش طلبات للتصدير");
  const head = ["رقم الطلب", "التاريخ", "الحالة", "العميل", "الموبايل", "الإيميل", "المحافظة", "المدينة", "العنوان", "ملاحظات", "المنتجات", "عدد القطع", "المجموع الفرعي", "الشحن", "الخصم", "الإجمالي", "الدفع", "طريقة الشحن", "عرفنا منين"];
  const rows = list.map((o) => [
    o.id, new Date(o.createdAt).toLocaleString("en-GB"), ORDER_STATUSES[o.status], o.customer.name, o.customer.phone, o.customer.email,
    o.address.gov, o.address.city, o.address.street, o.address.notes,
    o.items.map((i) => `${i.name}${i.options ? ` (${i.options})` : ""} x${i.qty}`).join(" | "), itemsCount(o),
    o.totals.subtotal, o.totals.shipping, o.totals.discount, o.totals.total, o.payment.label, o.shipping.label, o.heardFrom || "",
  ]);
  const csv = [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  a.download = `gtech-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast(`⬇ تم تصدير ${num(list.length)} طلب`);
});

// ============ الوضع التجريبي ============
const demoNames = ["أحمد محمود", "سارة علي", "محمد حسن", "نورهان سامي", "كريم عادل", "ياسمين خالد", "عمر فاروق", "منة الله طارق", "يوسف إبراهيم", "هبة مصطفى"];
const demoPlaces = [["القاهرة", "مدينة نصر"], ["الجيزة", "الدقي"], ["الإسكندرية", "سموحة"], ["الدقهلية", "المنصورة"], ["القاهرة", "المعادي"], ["الشرقية", "الزقازيق"], ["الغربية", "طنطا"], ["أسيوط", "أسيوط الجديدة"]];
const demoPays = [["cod", "الدفع عند الاستلام"], ["card", "بطاقة بنكية"], ["install", "تقسيط بدون فوائد"], ["wallet", "محفظة إلكترونية"]];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function demoOrder(hoursAgo) {
  const items = Array.from({ length: 1 + Math.floor(Math.random() * 2) }, () => {
    const p = pick(products);
    const opts = Object.values(p.options || {}).map((v) => pick(v)).join(" · ");
    return { id: p.id, name: p.name, options: opts, price: p.price, qty: Math.random() < 0.8 ? 1 : 2 };
  });
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const express = Math.random() < 0.3;
  const shipping = express ? 150 : subtotal >= 1000 ? 0 : 60;
  const discount = Math.random() < 0.2 ? Math.round(subtotal * 0.1) : 0;
  const [gov, city] = pick(demoPlaces);
  const [pm, pl] = pick(demoPays);
  const created = new Date(Date.now() - hoursAgo * 3600000);
  const status = hoursAgo < 6 ? "new" : hoursAgo < 30 ? pick(["new", "confirmed", "confirmed"]) : pick(["confirmed", "shipped", "delivered", "delivered", "cancelled"]);
  return {
    id: `GT-${created.toISOString().slice(2, 10).replace(/-/g, "")}-${String(Math.floor(Math.random() * 1e4)).padStart(4, "0")}`,
    createdAt: created.toISOString(),
    status,
    customer: { name: pick(demoNames), phone: "01" + pick(["0", "1", "2", "5"]) + String(Math.floor(Math.random() * 1e8)).padStart(8, "0"), email: "" },
    address: { gov, city, street: `شارع ${num(1 + Math.floor(Math.random() * 90))}، عمارة ${num(1 + Math.floor(Math.random() * 40))}`, notes: Math.random() < 0.3 ? "اتصل قبل ما توصل" : "" },
    items,
    shipping: { method: express ? "express" : "standard", label: express ? "شحن سريع (24 ساعة)" : "شحن عادي (2-4 أيام)", cost: shipping },
    payment: { method: pm, label: pl },
    promo: discount ? "GTECH10" : null,
    totals: { subtotal, shipping, discount, total: subtotal + shipping - discount },
    demo: true,
  };
}

$("#seedBtn").addEventListener("click", () => {
  const existing = store.get(ORDERS_KEY, []);
  const demo = Array.from({ length: 14 }, (_, i) => demoOrder(i * 17 + Math.random() * 10));
  store.set(ORDERS_KEY, [...existing, ...demo]);
  knownIds = new Set([...knownIds, ...demo.map((o) => o.id)]); // من غير إشعار للطلبات التجريبية
  document.dispatchEvent(new Event("orderschange"));
  toast("🧪 اتضافت 14 طلب تجريبي");
});

$("#clearBtn").addEventListener("click", () => {
  if (!confirm("هيتمسح كل الطلبات المحفوظة في المتصفح ده. متأكد؟")) return;
  store.set(ORDERS_KEY, []);
  closeOrder();
  document.dispatchEvent(new Event("orderschange"));
  toast("🗑 تم مسح الطلبات");
});

// ============ عدّاد رسايل SMS ============
// رقم تقريبي: الموقع بيزوّده مع كل كود بيتبعت (الرقم الرسمي في Firebase ← Authentication ← Usage)
let smsDay = null;
let stopSms = () => {};

function startSmsMeter() {
  if (!USE_FIREBASE || !PHONE_VERIFICATION || smsDay === cairoDay()) return;
  stopSms();
  smsDay = cairoDay();
  loadFirebase(["auth", "firestore"]).then(() => {
    stopSms = firebase.firestore().collection("smsStats").doc(smsDay)
      .onSnapshot((d) => renderSmsMeter(d.exists ? d.data() : {}), (err) => {
        console.warn("sms stats", err);
        $("#smsMeter").hidden = true;
      });
  });
}

function renderSmsMeter({ sent = 0, quotaHits = 0 }) {
  const limit = SMS_DAILY_LIMIT;
  const left = limit ? Math.max(0, limit - sent) : null;
  const pct = limit ? Math.min(100, (sent / limit) * 100) : 0;
  const level = !limit ? "ok" : sent >= limit || quotaHits ? "full" : sent >= limit * 0.7 ? "warn" : "ok";
  const box = $("#smsMeter");
  box.hidden = false;
  box.className = `sms-meter card-box sms-meter--${level}`;
  box.innerHTML = `
    <span class="sms-meter__icon">📲</span>
    <div class="sms-meter__body">
      <div class="sms-meter__head">
        <b>رسايل كود التأكيد النهارده</b>
        <span>${limit ? `${num(sent)} من ${num(limit)} · ${left ? `فاضل ${num(left)}` : "خلصت"}` : `${num(sent)} رسالة`}</span>
      </div>
      ${limit ? `<div class="sms-meter__bar"><i style="width:${pct}%"></i></div>` : ""}
      <small>${quotaHits
        ? `⚠️ ${num(quotaHits)} محاولة ماوصلهاش كود عشان الحد خلص — العملاء دول ممكن يكلموك على واتساب`
        : "رقم تقريبي من الموقع، والعدد بيرجع من الأول كل يوم. الرقم الرسمي في Firebase ← Authentication ← Usage"}</small>
    </div>`;
}

// لو الصفحة فضلت مفتوحة لحد اليوم اللي بعده
setInterval(() => !$("#dashboard").hidden && startSmsMeter(), 60000);

// ============ تجربة الإيميل ============
// بتبعت إيميل تجريبي لإيميل المتجر وتعرض رد EmailJS بالظبط لو فيه مشكلة
if (EMAIL_ON && EMAIL_CONFIG.storeEmail) {
  $("#testEmailBtn").hidden = false;
  $("#testEmailBtn").addEventListener("click", async () => {
    const btn = $("#testEmailBtn");
    btn.disabled = true;
    btn.textContent = "📧 جاري الإرسال...";
    const sample = orders[0] || {
      id: "GT-TEST-0001", status: "shipped",
      customer: { name: "تجربة", phone: "01000000000", email: EMAIL_CONFIG.storeEmail },
      address: { gov: "القاهرة", city: "مدينة نصر", street: "عنوان تجريبي", notes: "" },
      items: [{ id: 1, name: "منتج تجريبي", options: "", price: 1000, qty: 1 }],
      shipping: { label: "شحن عادي (2-4 أيام)" }, payment: { label: "الدفع عند الاستلام" },
      totals: { subtotal: 1000, shipping: 0, discount: 0, total: 1000 },
    };
    try {
      await sendOrderEmail({ ...sample, customer: { ...sample.customer, email: EMAIL_CONFIG.storeEmail } }, "shipped");
      alert(`✅ الإيميل اتبعت بنجاح على ${EMAIL_CONFIG.storeEmail}\nلو موصلش خلال دقيقة دوّر في Spam.`);
    } catch (err) {
      alert(`❌ الإيميل ماتبعتش\n\nرد EmailJS:\n${err.message}\n\nالبيانات المستخدمة:\nService ID: ${EMAIL_CONFIG.serviceId}\nTemplate ID: ${EMAIL_CONFIG.templateId}\nPublic Key: ${EMAIL_CONFIG.publicKey}\n\nابعت صورة الرسالة دي.`);
    } finally {
      btn.disabled = false;
      btn.textContent = "📧 تجربة الإيميل";
    }
  });
}
