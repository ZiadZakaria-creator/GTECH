// ============ جهّز سيتك بميزانيتك ============
// العميل يختار الميزانية والقطع (ماوس، كيبورد، سماعة، دراع) ← بنختار له أحسن تشكيلة من المتاح فعلاً
// بأسعار الموقع الحالية. "أحسن" = أعلى مجموع لـ log(السعر): بيصرف الميزانية بتوازن بدل ما يحطها كلها في قطعة.
// كل قطعة ليها زرارين يبدّلوها بغيرها من نفس القسم من غير ما الإجمالي يعدّي الميزانية.
// الحالة في اللينك (setup.html?b=1500&p=mkh) عشان الإعلانات والمشاركة.

// gaming: في الماوسات والسماعات بناخد موديلات الجيمنج بس (مش ماوس مكتب ولا سماعة بلوتوث عادية)
const GAMING = /جيمنج|gaming/i;
const SLOTS = [
  { key: "m", cat: "mice", label: "ماوس", icon: "🖱️", gaming: true },
  { key: "k", cat: "keyboards", label: "كيبورد", icon: "⌨️" },
  { key: "h", cat: "audio", label: "سماعة", icon: "🎧", gaming: true },
  { key: "c", cat: "controllers", label: "دراع", icon: "🎮" },
];
const BUDGETS = [1000, 1500, 2000, 3000, 5000];
const sp = new URLSearchParams(location.search);
let budget = Math.max(0, Math.round(Number(toLatinDigits(sp.get("b") || "")) || 1500));
let picked = new Set((sp.get("p") || "mkh").split("").filter((k) => SLOTS.some((s) => s.key === k)));
if (!picked.size) picked = new Set(["m", "k", "h"]);
let combo = {}; // key ← رقم المنتج
// s=14-34-55: القطع اللي العميل اختارها بالظبط (لينك المشاركة بيفتح نفس السيت عند صاحبه)
let sharedIds = (sp.get("s") || "").split("-").map(Number).filter(Boolean);

const pool = (s) => shopProducts()
  .filter((p) => inStock(p) && p.price > 0 && productCategory(p) === s.cat && (!s.gaming || GAMING.test(p.name)))
  .sort((a, b) => a.price - b.price);
const activeSlots = () => SLOTS.filter((s) => picked.has(s.key));
const total = () => activeSlots().reduce((s, x) => s + (findProduct(combo[x.key])?.price || 0), 0);

// أحسن تشكيلة في الميزانية (القوائم صغيرة، فبنجرب كل الاحتمالات)
function bestCombo() {
  const lists = activeSlots().map((s) => pool(s));
  if (lists.some((l) => !l.length)) return null;
  let best = null;
  let bestScore = -Infinity;
  const walk = (i, sum, score, chosen) => {
    if (sum > budget) return;
    if (i === lists.length) {
      if (score > bestScore) { bestScore = score; best = [...chosen]; }
      return;
    }
    for (const p of lists[i]) {
      if (sum + p.price > budget) break; // مترتبين بالسعر
      chosen.push(p.id);
      walk(i + 1, sum + p.price, score + Math.log(p.price), chosen);
      chosen.pop();
    }
  };
  walk(0, 0, 0, []);
  return best && Object.fromEntries(activeSlots().map((s, i) => [s.key, best[i]]));
}
const minNeeded = () => activeSlots().reduce((s, x) => s + (pool(x)[0]?.price || 0), 0);

function syncUrl() {
  const p = SLOTS.filter((s) => picked.has(s.key)).map((s) => s.key).join("");
  const s = activeSlots().map((x) => combo[x.key]).filter(Boolean).join("-");
  history.replaceState(null, "", `${location.pathname}?b=${budget}&p=${p}${s ? `&s=${s}` : ""}`);
}

function renderControls() {
  $("#budgetChips").innerHTML = BUDGETS.map((b) => `<button type="button" class="chip ${b === budget ? "active" : ""}" data-budget="${b}" aria-pressed="${b === budget}">${fmt(b)}</button>`).join("");
  $("#budgetInput").value = budget;
  $("#slotChips").innerHTML = SLOTS.map((s) => {
    const on = picked.has(s.key);
    return `<button type="button" class="chip ${on ? "active" : ""}" data-slot="${s.key}" aria-pressed="${on}">${s.icon} ${s.label}</button>`;
  }).join("");
}

function slotCard(s) {
  const p = findProduct(combo[s.key]);
  if (!p) return "";
  const others = total() - p.price;
  const fits = pool(s).filter((x) => x.price + others <= budget); // نفس قايمة swap()
  const i = fits.findIndex((x) => x.id === p.id);
  return `
    <article class="setup-item card-box">
      <span class="setup-item__label">${s.icon} ${s.label}</span>
      <a class="setup-item__img" href="${productUrl(p.id)}">${productVisual(p)}</a>
      <a class="setup-item__name" href="${productUrl(p.id)}">${escapeHtml(p.name)}</a>
      <div class="setup-item__meta">
        <b class="setup-item__price">${fmt(p.price)}</b>
        <small>${hasWarranty(p) ? `🛡️ ضمان ${escapeHtml(warrantyText(p))}` : "بدون ضمان"}</small>
      </div>
      <div class="setup-item__swap">
        <button type="button" class="btn btn--ghost btn--sm" data-swap="${s.key}" data-dir="-1" ${i > 0 ? "" : "disabled"} aria-label="بديل أرخص">↓ أرخص</button>
        <button type="button" class="btn btn--ghost btn--sm" data-swap="${s.key}" data-dir="1" ${i < fits.length - 1 ? "" : "disabled"} aria-label="بديل أغلى">أغلى ↑</button>
      </div>
    </article>`;
}

function render() {
  renderControls();
  if (!products.length) return;
  const slots = activeSlots();
  const ok = slots.length && slots.every((s) => findProduct(combo[s.key]));
  $("#setupGrid").innerHTML = ok ? slots.map(slotCard).join("") : "";
  $("#setupEmpty").hidden = ok;
  $("#setupBar").hidden = !ok;
  if (!ok) {
    const need = minNeeded();
    $("#setupEmptyText").textContent = need > budget
      ? `أقل سيت بالقطع دي بيبدأ من ${fmt(need)}. زوّد الميزانية أو شيل قطعة.`
      : "اختار قطعة واحدة على الأقل.";
    return;
  }
  const t = total();
  $("#setupTotal").textContent = fmt(t);
  $("#setupLeft").textContent = budget - t > 0 ? `باقي من ميزانيتك ${fmt(budget - t)}` : "على قد ميزانيتك بالظبط";
}

// السيت اللي جاي من لينك مشاركة: كل قطعة لازم تكون لسه متوفرة وفي القسم الصح، وإلا بنرجع لأحسن تشكيلة
function sharedCombo() {
  const slots = activeSlots();
  if (sharedIds.length !== slots.length) return null;
  const c = {};
  for (const [i, s] of slots.entries()) {
    if (!pool(s).some((p) => p.id === sharedIds[i])) return null;
    c[s.key] = sharedIds[i];
  }
  return c;
}

function rebuild() {
  const shared = products.length && sharedIds.length ? sharedCombo() : null;
  if (products.length) sharedIds = [];
  if (shared) {
    combo = shared;
    budget = Math.max(budget, total());
  } else combo = bestCombo() || {};
  syncUrl();
  render();
}

function swap(key, dir) {
  const s = SLOTS.find((x) => x.key === key);
  const cur = findProduct(combo[key]);
  if (!s || !cur) return;
  const others = total() - cur.price;
  const list = pool(s).filter((x) => x.price + others <= budget);
  const i = list.findIndex((x) => x.id === cur.id);
  const next = list[i + dir];
  if (!next) return;
  combo[key] = next.id;
  syncUrl();
  render();
}

$("#budgetChips").addEventListener("click", (e) => {
  const b = e.target.closest("[data-budget]");
  if (!b) return;
  budget = +b.dataset.budget;
  rebuild();
});
$("#budgetForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = Math.round(Number(toLatinDigits($("#budgetInput").value)));
  if (!(v > 0)) return toast("اكتب الميزانية بالأرقام");
  budget = Math.min(v, 100000);
  rebuild();
});
$("#slotChips").addEventListener("click", (e) => {
  const b = e.target.closest("[data-slot]");
  if (!b) return;
  picked.has(b.dataset.slot) ? picked.delete(b.dataset.slot) : picked.add(b.dataset.slot);
  rebuild();
});
$("#setupGrid").addEventListener("click", (e) => {
  const b = e.target.closest("[data-swap]");
  if (b) swap(b.dataset.swap, +b.dataset.dir);
});
$("#setupAdd").addEventListener("click", () => {
  const ids = activeSlots().map((s) => combo[s.key]).filter(Boolean);
  ids.forEach((id) => {
    const item = cart.find((i) => i.id === id && !i.opts);
    item ? item.qty++ : cart.push({ id, qty: 1, opts: "" });
  });
  renderCart();
  if (typeof track === "function") track("add_to_cart", { items: ids.map((id) => ({ ...findProduct(id), qty: 1 })) });
  toast(`🛒 السيت (${num(ids.length)} قطع) اتضاف للسلة`);
  openCart(true);
});

// ============ شيّر السيت: صورة 1080×1350 بالقطع والأسعار + لينك بيفتح نفس السيت ============
const FONT = "Alexandria, Cairo, system-ui, sans-serif";
function loadImg(src) {
  return new Promise((ok) => {
    if (!src) return ok(null);
    const im = new Image();
    const t = setTimeout(() => ok(null), 5000);
    im.onload = () => { clearTimeout(t); ok(im); };
    im.onerror = () => { clearTimeout(t); ok(null); };
    im.src = src;
  });
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
// سطرين بالكتير، والباقي "…"
function lines(ctx, text, max, n = 2) {
  const words = String(text).split(/\s+/); const out = []; let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (ctx.measureText(t).width <= max || !cur) cur = t; else { out.push(cur); cur = w; }
  }
  if (cur) out.push(cur);
  if (out.length > n) { out.length = n; out[n - 1] = out[n - 1].replace(/\s*\S*$/, "") + "…"; }
  return out;
}
async function drawSetup() {
  const W = 1080, H = 1350, M = 60;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  await Promise.all(["900 60px Alexandria", "700 30px Alexandria", "600 24px Cairo"].map((f) => document.fonts?.load(f).catch(() => {})));
  const slots = activeSlots();
  const imgs = $$(".setup-item__img img");
  const pics = await Promise.all(slots.map((s, i) => loadImg(imgs[i] && (imgs[i].dataset.full || imgs[i].currentSrc || imgs[i].src))));
  const logo = await loadImg("icons/icon-192.png");

  // الخلفية
  ctx.fillStyle = "#070B14"; ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(540, 620, 40, 540, 620, 760);
  g.addColorStop(0, "rgba(10,132,255,.30)"); g.addColorStop(1, "rgba(10,132,255,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(W - 80, 60, 10, W - 80, 60, 420);
  g.addColorStop(0, "rgba(124,92,255,.22)"); g.addColorStop(1, "rgba(124,92,255,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  ctx.direction = "rtl"; ctx.textBaseline = "middle";
  // الهيدر: اللوجو يمين واللينك شمال
  if (logo) { rr(ctx, W - M - 56, 46, 56, 56, 14); ctx.save(); ctx.clip(); ctx.drawImage(logo, W - M - 56, 46, 56, 56); ctx.restore(); }
  ctx.fillStyle = "#EAF1FF"; ctx.font = `900 30px ${FONT}`; ctx.textAlign = "right"; ctx.direction = "ltr";
  ctx.fillText("GTECH MASR", W - M - 72, 75);
  ctx.font = `800 22px ${FONT}`; const url = "gtechmasr.com"; const uw = ctx.measureText(url).width + 36;
  rr(ctx, M, 54, uw, 42, 21); ctx.fillStyle = "rgba(10,132,255,.14)"; ctx.fill(); ctx.strokeStyle = "rgba(77,184,255,.5)"; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = "#7CC8FF"; ctx.textAlign = "center"; ctx.fillText(url, M + uw / 2, 76);
  ctx.direction = "rtl";

  // العنوان
  ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.font = `900 70px ${FONT}`;
  ctx.fillText("السيت أب بتاعي 🎮", W / 2, 190);
  ctx.fillStyle = "rgba(234,241,255,.75)"; ctx.font = `600 28px ${FONT}`;
  ctx.fillText(`${num(slots.length)} ${slots.length > 2 ? "قطع" : slots.length === 2 ? "قطعتين" : "قطعة"} · اتجمّع بميزانية ${fmt(budget)}`, W / 2, 262);

  // الكروت
  const cols = slots.length === 1 ? 1 : 2, rows = Math.ceil(slots.length / cols), gap = 24;
  const top = 320, bottom = 1060;
  const cw = slots.length === 1 ? 620 : (W - 2 * M - gap) / 2;
  const ch = (bottom - top - gap * (rows - 1)) / rows;
  slots.forEach((s, i) => {
    const p = findProduct(combo[s.key]);
    const r = Math.floor(i / cols), lastAlone = slots.length % 2 && i === slots.length - 1 && cols === 2;
    const col = i % cols;
    const x = lastAlone || cols === 1 ? (W - cw) / 2 : W - M - cw - col * (cw + gap); // RTL: الأول يمين
    const y = top + r * (ch + gap);
    rr(ctx, x, y, cw, ch, 28); ctx.fillStyle = "rgba(17,26,46,.96)"; ctx.fill(); ctx.strokeStyle = "rgba(77,184,255,.28)"; ctx.lineWidth = 2; ctx.stroke();
    const pad = 18, ih = ch * 0.52;
    rr(ctx, x + pad, y + pad, cw - 2 * pad, ih, 20); ctx.fillStyle = "#fff"; ctx.fill();
    const im = pics[i];
    if (im) {
      const bw = cw - 2 * pad - 24, bh = ih - 24, k = Math.min(bw / im.width, bh / im.height);
      ctx.drawImage(im, x + pad + 12 + (bw - im.width * k) / 2, y + pad + 12 + (bh - im.height * k) / 2, im.width * k, im.height * k);
    } else { ctx.font = `${Math.round(ih * .45)}px ${FONT}`; ctx.textAlign = "center"; ctx.fillText(p.icon || s.icon, x + cw / 2, y + pad + ih / 2); }
    // شارة القسم فوق الصورة
    ctx.font = `800 20px ${FONT}`; const lab = `${s.icon} ${s.label}`; const lw = ctx.measureText(lab).width + 28;
    rr(ctx, x + cw - pad - 10 - lw, y + pad + 10, lw, 38, 19); ctx.fillStyle = "rgba(7,11,20,.85)"; ctx.fill();
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText(lab, x + cw - pad - 10 - lw / 2, y + pad + 30);
    // الاسم والسعر
    ctx.textAlign = "right"; ctx.fillStyle = "#EAF1FF"; ctx.font = `700 ${ch > 400 ? 28 : 24}px ${FONT}`;
    const nl = lines(ctx, p.name, cw - 2 * pad - 8);
    const lh = ch > 400 ? 40 : 34;
    nl.forEach((t, k) => ctx.fillText(t, x + cw - pad - 4, y + pad + ih + 34 + k * lh));
    ctx.fillStyle = "#FFC24A"; ctx.font = `900 ${ch > 400 ? 40 : 34}px ${FONT}`;
    ctx.fillText(fmt(p.price), x + cw - pad - 4, y + ch - 36);
  });

  // الإجمالي
  rr(ctx, M, 1090, W - 2 * M, 120, 28);
  g = ctx.createLinearGradient(0, 1090, 0, 1210); g.addColorStop(0, "rgba(17,26,46,.98)"); g.addColorStop(1, "rgba(10,16,30,.98)");
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = "rgba(255,194,74,.45)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = "right"; ctx.fillStyle = "rgba(234,241,255,.8)"; ctx.font = `700 28px ${FONT}`;
  ctx.fillText("إجمالي السيت", W - M - 34, 1150);
  ctx.textAlign = "left"; ctx.fillStyle = "#FFC24A"; ctx.font = `900 62px ${FONT}`;
  ctx.fillText(fmt(total()), M + 34, 1152);

  // الفوتر
  ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.font = `800 30px ${FONT}`;
  ctx.fillText("اعمل سيتك بميزانيتك على gtechmasr.com", W / 2, 1258);
  ctx.fillStyle = "rgba(234,241,255,.7)"; ctx.font = `600 23px ${FONT}`;
  ctx.fillText("💵 الدفع عند الاستلام · 🚚 توصيل القاهرة والجيزة", W / 2, 1306);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("blob"))), "image/png"));
}

let shareUrl = "";
function closeShare() {
  $("#shareModal").hidden = true;
  document.body.classList.remove("no-scroll");
}
$("#setupShare").addEventListener("click", async () => {
  const btn = $("#setupShare");
  if (btn.disabled || !activeSlots().every((s) => findProduct(combo[s.key]))) return;
  btn.disabled = true;
  try {
    syncUrl();
    const blob = await drawSetup();
    const link = location.origin + location.pathname + location.search;
    const text = `السيت أب بتاعي من GTECH MASR بـ ${fmt(total())} 🎮\nاعمل سيتك بميزانيتك: ${link}`;
    const file = new File([blob], "gtech-setup.png", { type: "image/png" });
    if (shareUrl) URL.revokeObjectURL(shareUrl);
    shareUrl = URL.createObjectURL(blob);
    $("#shareImg").src = shareUrl;
    $("#shareDownload").href = shareUrl;
    $("#shareWa").href = "https://wa.me/?text=" + encodeURIComponent(text);
    const canFiles = !!(navigator.canShare && navigator.canShare({ files: [file] }));
    $("#shareNative").hidden = !canFiles;
    $("#shareNative").onclick = () => navigator.share({ files: [file], text }).catch(() => {});
    $("#shareModal").hidden = false;
    document.body.classList.add("no-scroll");
  } catch {
    toast("معرفناش نعمل الصورة، جرّب تاني");
  } finally {
    btn.disabled = false;
  }
});
$("#shareClose").addEventListener("click", closeShare);
$("#shareModal").addEventListener("click", (e) => { if (e.target.id === "shareModal") closeShare(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#shareModal").hidden) closeShare(); });

document.addEventListener("productschange", rebuild);
rebuild();
