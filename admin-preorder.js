// ============ لوحة التحكم: الحجز المسبق («احجزه وإحنا نجيبهولك») ============
// كل المنتجات الظاهرة اللي مخزونها صفر: افتح الحجز، واكتب أقصى ميعاد ونسبة العربون.
// بيتحفظ في المنتج نفسه: preorder = { on, days, pct }. المتجر بيعرض «احجزه» بدل «خلص»، ولما المخزون يرجع بيتباع عادي لوحده.
// الحجز بيوصل كطلب عادي في «الطلبات» وعليه علامة «حجز مسبق»، ومابيخصمش من المخزون.
const PRE_DEFAULT = "gtech-pre-default"; // آخر ميعاد ونسبة كتبتهم، بيتملوا لوحدهم للمنتج اللي بعده
const PRE_LIMITS = { days: [1, 60, "الميعاد لازم يكون من يوم لـ 60 يوم"], pct: [5, 100, "نسبة العربون من 5 لـ 100"] };

const preOrders = () => (typeof orders === "undefined" ? [] : orders.filter((o) => o.preorder && !["cancelled", "delivered"].includes(o.status)));
const prePaid = (o) => o.payment?.status === "paid";
// آخر ميعاد وعدنا بيه العميل: من ساعة ما العربون اتأكد
const preDue = (o) => (prePaid(o) && o.payment.paidAt ? new Date(new Date(o.payment.paidAt).getTime() + o.preorder.days * 864e5) : null);
const preLeft = (o) => { const d = preDue(o); return d ? Math.ceil((d - Date.now()) / 864e5) : null; };
const preDate = (d) => d.toLocaleDateString("ar-EG-u-nu-latn", { weekday: "long", day: "numeric", month: "long" });

// العملاء اللي داسوا «نبّهني لما يرجع»: مؤشر على أنهي منتج يستاهل تفتحله الحجز الأول
function preWaiting() {
  const n = new Map();
  try { fuAlertLeads().forEach((a) => { if (a.type === "stock") n.set(a.pid, (n.get(a.pid) || 0) + 1); }); } catch { /* الأرقام لسه ماتحملتش */ }
  return n;
}

function renderPreorder() {
  const open = preOrders();
  const late = open.filter((o) => { const l = preLeft(o); return l !== null && l <= 1 && o.status !== "shipped"; });
  $("#preBadge").hidden = !late.length;
  $("#preBadge").textContent = num(late.length);
  if ($("#preorderSection").hidden) return;

  $("#preOrdersList").innerHTML = open.length ? open.map((o) => {
    const left = preLeft(o);
    const when = left === null ? "مستني العربون"
      : left < 0 ? `متأخر ${daysTxt(-left)}` : left === 0 ? "آخر يوم النهارده" : `باقي ${daysTxt(left)}`;
    return `
      <button type="button" class="pre-order ${left !== null && left <= 1 ? "is-late" : ""}" data-pre-open="${escapeHtml(o.id)}">
        <span><b>${escapeHtml(o.items.map((i) => i.name).join("، "))}</b><small>${escapeHtml(o.customer.name)} · ${escapeHtml(o.id)}</small></span>
        <span><small>العربون</small><b>${fmt(transferAmount(o))}</b></span>
        <span><small>الباقي</small><b>${fmt(o.totals.total - transferAmount(o))}</b></span>
        <em>${when}</em>
      </button>`;
  }).join("") : `<p class="muted">مفيش حجوزات مفتوحة. أول ما عميل يحجز هيظهر هنا وفي «الطلبات».</p>`;

  if (!productsLoaded) { $("#preBody").innerHTML = `<tr><td colspan="6">بنحمّل المنتجات…</td></tr>`; return; }
  // وإنت بتكتب في خانة مانرسمش الجدول من تحت إيدك
  if ($("#preBody").contains(document.activeElement) && document.activeElement.tagName === "INPUT" && document.activeElement.type === "number") return;
  const wait = preWaiting(), def = store.get(PRE_DEFAULT, { days: 7, pct: 20 });
  const list = adminProducts
    .filter((p) => p.active !== false && (p.stock ?? 0) <= 0 && !(typeof BUNDLES !== "undefined" && BUNDLES.some((b) => b.product === p.id)))
    .sort((a, b) => (b.preorder?.on === true) - (a.preorder?.on === true) || (wait.get(b.id) || 0) - (wait.get(a.id) || 0) || b.price - a.price);
  $("#preCount").textContent = `${num(list.filter((p) => p.preorder?.on).length)} مفتوح من ${num(list.length)} خلصان`;
  $("#preBody").innerHTML = list.map((p) => {
    const on = p.preorder?.on === true, days = p.preorder?.days || def.days, pct = p.preorder?.pct || def.pct;
    return `
      <tr data-pre="${p.id}" class="${on ? "is-on" : ""}">
        <td data-label="المنتج"><b>${escapeHtml(p.name)}</b><small>#${p.id} · ${fmt(p.price)}</small></td>
        <td data-label="مستنيينه">${wait.get(p.id) ? `<b>${num(wait.get(p.id))}</b>` : `<span class="muted">—</span>`}</td>
        <td data-label="أقصى ميعاد"><label class="pre-in"><input type="number" inputmode="numeric" min="1" max="60" value="${days}" data-k="days" aria-label="أقصى ميعاد بالأيام لـ ${escapeHtml(p.name)}" /><span>يوم</span></label></td>
        <td data-label="العربون"><label class="pre-in"><input type="number" inputmode="numeric" min="5" max="100" value="${pct}" data-k="pct" aria-label="نسبة العربون لـ ${escapeHtml(p.name)}" /><span>%</span></label></td>
        <td data-label="العميل يحوّل"><b data-dep>${fmt(reserveDeposit({ price: p.price, preorder: { pct } }))}</b></td>
        <td data-label="الحجز"><button type="button" class="vis-toggle ${on ? "on" : ""}" data-pre-toggle aria-pressed="${on}">${on ? "مفتوح" : "افتح الحجز"}</button></td>
      </tr>`;
  }).join("") || `<tr><td colspan="6">مفيش منتجات خلصانة دلوقتي 🎉</td></tr>`;
}

function preRead(tr) {
  const out = {};
  for (const k of ["days", "pct"]) {
    const el = tr.querySelector(`[data-k="${k}"]`), v = Number(toLatinDigits(el.value)), [min, max, msg] = PRE_LIMITS[k];
    if (!Number.isInteger(v) || v < min || v > max) { el.focus(); toast("⚠️ " + msg); return null; }
    out[k] = v;
  }
  return out;
}
async function preSave(tr, on) {
  const p = adminProducts.find((x) => x.id === +tr.dataset.pre), v = preRead(tr);
  if (!p || !v) return;
  const btn = tr.querySelector("[data-pre-toggle]");
  btn.disabled = true;
  try {
    await productsStore.update(p.id, { preorder: { on, ...v } });
    store.set(PRE_DEFAULT, v);
    toast(on ? `✅ «${p.name}» مفتوح للحجز: ${daysTxt(v.days)} وعربون ${fmt(reserveDeposit({ price: p.price, preorder: v }))}` : `«${p.name}» اتقفل حجزه`);
  } catch (err) {
    console.error(err);
    toast(err?.code === "permission-denied" ? "⛔ الحساب ده مش مسموح له يعدّل" : "❌ الحفظ فشل، جرّب تاني");
  }
  btn.disabled = false;
}

$("#preBody").addEventListener("click", (e) => {
  const b = e.target.closest("[data-pre-toggle]");
  if (b) preSave(b.closest("tr"), b.getAttribute("aria-pressed") !== "true");
});
$("#preBody").addEventListener("input", (e) => {
  const tr = e.target.closest("tr[data-pre]"), p = adminProducts.find((x) => x.id === +tr?.dataset.pre);
  const pct = Number(toLatinDigits(tr?.querySelector('[data-k="pct"]').value || ""));
  if (p && pct > 0 && pct <= 100) tr.querySelector("[data-dep]").textContent = fmt(reserveDeposit({ price: p.price, preorder: { pct } }));
});
// منتج حجزه مفتوح: تغيير الميعاد أو النسبة بيتحفظ لوحده لما تخرج من الخانة
$("#preBody").addEventListener("change", (e) => {
  const tr = e.target.closest("tr[data-pre]");
  if (tr?.classList.contains("is-on")) preSave(tr, true);
});
$("#preOrdersList").addEventListener("click", (e) => {
  const b = e.target.closest("[data-pre-open]");
  if (b) { showSection("orders"); openOrder(b.dataset.preOpen); }
});

// ============ جوه تفاصيل الطلب: ميعاد الحجز ورسايل واتساب جاهزة ============
function preorderBox(o) {
  const paid = prePaid(o), due = preDue(o), left = preLeft(o), phone = "2" + o.customer.phone;
  const egpTxt = (n) => `${Number(n).toLocaleString("en-US")} ج.م`;
  const head = [`أهلاً ${o.customer.name} 👋`, `معاك GTECH MASR بخصوص حجزك رقم ${o.id}`, ...o.items.map((i) => `• ${i.name}${i.qty > 1 ? ` × ${i.qty}` : ""}`), ``];
  const askMsg = [...head,
    `عشان نطلب المنتج من المورد، محتاجين العربون ${egpTxt(transferAmount(o))}${o.payment?.to ? ` على ${o.payment.label}: ${o.payment.to}` : ""}.`,
    `المنتج بيوصلك خلال ${daysTxt(o.preorder.days)} من ساعة ما العربون يوصلنا، ولو اتأخرنا أو ماقدرناش نجيبه العربون بيرجعلك كامل.`,
    ``, `ابعتلنا صورة التحويل هنا 🙏`].join("\n");
  const gotMsg = [...head, `العربون ${egpTxt(transferAmount(o))} وصل، وطلبك اتحجز ✅`, due ? `بيوصلك بحد أقصى ${preDate(due)}.` : null,
    `والباقي ${egpTxt(dueAtDoor(o))} تدفعه للمندوب عند الاستلام.`].filter((l) => l !== null).join("\n");
  const readyMsg = [...head, `المنتج وصلنا وهنبعتهولك 📦`, `جهّز ${egpTxt(dueAtDoor(o))} للمندوب عند الاستلام (بعد خصم العربون).`, `العنوان لسه زي ما هو؟ رد علينا بـ«تمام» عشان نبعته.`].join("\n");
  const lateMsg = [...head, `للأسف المنتج هيتأخر عن الميعاد اللي قولنالك عليه، وإحنا آسفين جداً.`, ``, `اختار اللي يناسبك:`,
    `1️⃣ تستنى، وهنبلّغك بالميعاد الجديد`, `2️⃣ نرشّحلك بديل قريب منه في المواصفات والسعر`, `3️⃣ نرجّعلك العربون ${egpTxt(transferAmount(o))} كامل`].join("\n");
  const btn = (msg, label, cls = "btn--ghost") => `<a class="btn btn--sm ${cls}" href="${waLink(msg, phone)}" target="_blank" rel="noopener">${label}</a>`;
  return `
    <div class="pre-box ${left !== null && left <= 1 ? "is-late" : ""}">
      <p><b>حجز مسبق</b> · ${paid && due ? `آخر ميعاد ${preDate(due)}${left < 0 ? ` (متأخر ${daysTxt(-left)})` : ""}` : `العدّ بيبدأ أول ما تأكد إن العربون وصل (${daysTxt(o.preorder.days)})`}</p>
      <small>مابيخصمش من المخزون. لما القطعة توصلك من المورد ماتضيفهاش للكمية، دي بتاعة العميل ده.</small>
      <div class="od-contact">
        ${paid ? btn(gotMsg, "✅ بلّغه إن العربون وصل") + btn(readyMsg, "📦 المنتج وصل", "btn--primary") + btn(lateMsg, "⏳ هيتأخر", "btn--warn") : btn(askMsg, "💳 اطلب العربون", "btn--primary")}
      </div>
    </div>`;
}

["adminproducts", "adminorders", "dashboardready"].forEach((ev) => document.addEventListener(ev, renderPreorder));
document.addEventListener("sectionchange", (e) => { if (e.detail === "preorder") renderPreorder(); });
renderPreorder();
