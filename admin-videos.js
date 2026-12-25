// ============ لوحة التحكم: لينكات الفيديوهات ============
// كل فيديو ليه رقم، ولكل منصة لينك (?v=3t). visits.js بيعدّ الزيارات ودوسات واتساب، والطلب بيتسجّل فيه video: "3t".
// أسماء الفيديوهات في adminData/videos: { "3": { name, target, createdAt } }. الفيديو اللي بيتشال رقمه مابيتكررش (deleted: true).
// العدّاد مستند واحد في الشهر لكل فيديو ومنصة، وبيتقري لما القسم يتفتح بس.
const VL_PLATS = [
  ["t", "تيك توك", "#13C2D2"], ["i", "إنستجرام", "#D98ED2"], ["f", "فيسبوك", "#49BAED"], ["y", "يوتيوب", "#F0808A"], ["w", "واتساب", "#54D5AB"],
];
const VL_BASE = 900000, VL_WA = 9, VL_MIN = 30; // أقل من 30 زيارة = لسه بدري نحكم على النسبة
const VL_STARTERS = [
  { name: "هايبر إكس Cloud III S", target: "p:95" },
  { name: "فيلم الـ 3 ماوسات", target: "cat:mice" },
  { name: "أنكر: دوشة ← سكوت", target: "cat:earphones" },
  { name: "أنكر: يومك كله", target: "cat:earphones" },
];
let vlCounts = null; // { "3": { t: 12, wa: 2 } }
let vlReadAt = 0;
const vlStatic = {}; // المنتجات اللي ليها صفحة ثابتة p/رقم.html (بتتعمل مع النشر)

const videoAll = () => privGet("videos");
const videoList = () => Object.entries(videoAll()).filter(([, v]) => v && !v.deleted)
  .map(([id, v]) => ({ id: +id, ...v })).sort((a, b) => b.id - a.id);
const videoPlat = (code) => VL_PLATS.find(([k]) => k === String(code).replace(/^\d+/, ""))?.[1] || "";
// اسم الفيديو من الكود اللي في الطلب: "3t" ← «فيلم الماوسات · تيك توك»
function videoLabel(code) {
  const id = parseInt(code, 10), v = videoAll()[id];
  return [v?.name || `V${id}`, videoPlat(code)].filter(Boolean).join(" · ");
}

function vlTargetLabel(t) {
  if (t === "home") return "الصفحة الرئيسية";
  if (t === "offers") return "العروض";
  if (t.startsWith("cat:")) return `قسم ${categories[t.slice(4)] || t.slice(4)}`;
  const p = adminProducts.find((x) => x.id === +t.slice(2));
  return p ? p.name : `منتج #${t.slice(2)}`;
}
function vlUrl(v, plat) {
  const code = `v=${v.id}${plat}`, t = v.target || "home";
  if (t === "offers") return siteUrl(`?${code}#offers`);
  if (t.startsWith("cat:")) return siteUrl(`?cat=${t.slice(4)}&${code}#products`);
  if (t.startsWith("p:")) return vlStatic[t.slice(2)] ? siteUrl(`p/${t.slice(2)}.html?${code}`) : siteUrl(`product.html?id=${t.slice(2)}&${code}`);
  return siteUrl(`?${code}`);
}
// منتج جديد صفحته الثابتة بتتعمل مع أول نشر، فبنتأكد إنها موجودة قبل ما نحطها في اللينك
function vlCheckPages() {
  const ids = [...new Set(videoList().filter((v) => v.target?.startsWith("p:")).map((v) => v.target.slice(2)))].filter((id) => !(id in vlStatic));
  ids.forEach((id) => {
    vlStatic[id] = false;
    fetch(`p/${id}.html`, { method: "HEAD" }).then((r) => { if (r.ok) { vlStatic[id] = true; renderVideos(); } }).catch(() => {});
  });
}

async function vlLoadCounts() {
  if (vlCounts && Date.now() - vlReadAt < 5 * 60000) return;
  vlReadAt = Date.now();
  let docs = [];
  try {
    if (USE_FIREBASE) {
      await loadFirebase(["auth", "firestore"]);
      docs = (await firebase.firestore().collection("productViews").where("productId", ">=", VL_BASE).get()).docs.map((d) => d.data());
    } else docs = Object.values(store.get("gtech-visits-local", { products: {} }).products || {}).filter((d) => d.productId >= VL_BASE);
  } catch (err) {
    console.warn("videos", err);
    vlReadAt = 0;
    toast("❌ مقدرناش نحمّل زيارات الفيديوهات، جرّب تاني");
  }
  vlCounts = {};
  docs.forEach((d) => {
    const n = d.productId - VL_BASE, id = Math.floor(n / 10), slot = n % 10;
    const k = slot === VL_WA ? "wa" : VL_PLATS[slot]?.[0] || "x"; // x = لينك من غير حرف منصة
    (vlCounts[id] ||= {})[k] = (vlCounts[id][k] || 0) + (d.count || 0);
  });
  renderVideos();
}

function vlStat(v) {
  const c = vlCounts?.[v.id] || {};
  const mine = orders.filter((o) => parseInt(o.video, 10) === v.id && o.status !== "cancelled");
  const visits = Object.entries(c).reduce((s, [k, n]) => s + (k === "wa" ? 0 : n), 0);
  return { c, mine, visits, wa: c.wa || 0, orders: mine.length, money: mine.reduce((s, o) => s + (o.totals?.total || 0), 0) };
}

function renderVideos() {
  if ($("#videosSection").hidden) return;
  const list = videoList().map((v) => ({ ...v, s: vlStat(v) }));
  const sum = (k) => list.reduce((t, v) => t + v.s[k], 0);
  const best = [...list].filter((v) => v.s.orders).sort((a, b) => b.s.money - a.s.money)[0];
  $("#vlStats").innerHTML = [
    { icon: "👀", label: "زيارات من الفيديوهات", value: num(sum("visits")), hint: `${num(sum("wa"))} داسوا واتساب` },
    { icon: "🛒", label: "طلبات من الفيديوهات", value: num(sum("orders")), hint: "من غير الملغي" },
    { icon: "💰", label: "مبيعات الفيديوهات", value: fmt(sum("money")), hint: "بالشحن" },
    { icon: "🏆", label: "أكتر فيديو بيبيع", value: best ? escapeHtml(best.name) : "—", hint: best ? fmt(best.s.money) : "لسه مفيش طلبات من فيديو", small: true },
  ].map((s) => `
    <div class="stat card-box">
      <span class="stat__icon">${s.icon}</span>
      <div><small>${s.label}</small><b class="${s.small ? "vl-best" : ""}">${s.value}</b><em>${s.hint}</em></div>
    </div>`).join("");

  $("#vlNote").innerHTML = privNote();
  $("#vlStarters").hidden = list.length > 0;
  if (!list.length) $("#vlStarters").innerHTML = `<span>أو ابدأ بفيديوهاتك الحالية:</span><button type="button" class="btn btn--ghost btn--sm" id="vlAddStarters">ضيف الـ ${num(VL_STARTERS.length)} مرة واحدة</button>`;

  $("#vlList").innerHTML = list.length ? list.sort((a, b) => b.s.money - a.s.money || b.s.visits - a.s.visits || b.id - a.id).map((v) => {
    const rate = !v.s.visits ? "—" : v.s.visits < VL_MIN ? "لسه بدري" : pct(v.s.orders, v.s.visits);
    return `
      <article class="vl-card">
        <header>
          <div><b>${escapeHtml(v.name)}</b><small>V${num(v.id)} · بيفتح على: ${escapeHtml(vlTargetLabel(v.target || "home"))}</small></div>
          <button type="button" class="icon-btn" data-vl-del="${v.id}" aria-label="شيل ${escapeHtml(v.name)}" title="شيل الفيديو">🗑</button>
        </header>
        <dl class="vl-nums">
          <div><dt>زيارات</dt><dd>${num(v.s.visits)}</dd></div>
          <div><dt>داسوا واتساب</dt><dd>${num(v.s.wa)}</dd></div>
          <div><dt>طلبات</dt><dd>${num(v.s.orders)}</dd></div>
          <div><dt>مبيعات</dt><dd>${fmt(v.s.money)}</dd></div>
          <div><dt>نسبة اللي طلبوا</dt><dd>${rate}</dd></div>
        </dl>
        <p class="vl-cap">انسخ لينك المنصة اللي هتنزل عليها:</p>
        <div class="vl-links">
          ${VL_PLATS.map(([k, label, color]) => {
            const n = v.s.c[k] || 0, o = v.s.mine.filter((x) => String(x.video).endsWith(k)).length;
            return `<button type="button" class="vl-link" data-vl-copy="${v.id}${k}" title="انسخ لينك ${label}">
              <i style="background:${color}"></i><span>${label}</span><small>${n || o ? `${num(n)} زيارة${o ? ` · ${num(o)} طلب` : ""}` : "0 زيارة"}</small><em class="btn btn--ghost btn--sm">📋<span>انسخ</span></em></button>`;
          }).join("")}
        </div>
      </article>`;
  }).join("") : `<div class="dash-empty"><span>📈</span><p>لسه مفيش فيديوهات. اكتب اسم الفيديو فوق ودوس «اعمل اللينك».</p></div>`;
}

function vlTargets() {
  const sel = $("#vlTarget"), was = sel.value || "home";
  const live = adminProducts.filter((p) => p.active !== false).sort((a, b) => (inStock(b) - inStock(a)) || a.name.localeCompare(b.name, "ar"));
  sel.innerHTML = `<option value="home">الصفحة الرئيسية</option><option value="offers">العروض</option>
    <optgroup label="قسم كامل">${Object.entries(categories).map(([k, v]) => `<option value="cat:${k}">${escapeHtml(v)}</option>`).join("")}</optgroup>
    <optgroup label="منتج واحد">${live.map((p) => `<option value="p:${p.id}">${escapeHtml(p.name)}${inStock(p) ? "" : " (خلصان)"}</option>`).join("")}</optgroup>`;
  sel.value = was;
}

const vlNextId = () => Math.max(0, ...Object.keys(videoAll()).map(Number).filter(Number.isFinite)) + 1;
async function vlAdd(list) {
  await privLoad("videos"); // نتأكد من آخر رقم قبل ما ندّي رقم جديد
  let id = vlNextId();
  const patch = {};
  list.forEach((v) => { patch[id++] = { name: v.name, target: v.target, createdAt: new Date().toISOString() }; });
  await privPatch("videos", patch);
  vlCheckPages();
  renderVideos();
}

$("#vlForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, name = f.vname.value.trim().replace(/\s+/g, " ");
  if (name.length < 2) return toast("⚠️ اكتب اسم الفيديو");
  if (videoList().some((v) => v.name === name)) return toast("⚠️ فيه فيديو بنفس الاسم");
  await vlAdd([{ name, target: f.target.value }]);
  f.vname.value = "";
  f.target.value = "home";
  toast("✅ اللينكات جاهزة، انسخ لينك المنصة اللي هتنزل عليها");
});
$("#videosSection").addEventListener("click", async (e) => {
  if (e.target.closest("#vlAddStarters")) { await vlAdd(VL_STARTERS); return toast("✅ الفيديوهات اتضافت"); }
  const copy = e.target.closest("[data-vl-copy]");
  if (copy) {
    const code = copy.dataset.vlCopy, v = videoList().find((x) => x.id === parseInt(code, 10));
    if (!v) return;
    const url = vlUrl(v, code.replace(/^\d+/, ""));
    try { await navigator.clipboard.writeText(url); toast(`📋 لينك ${videoPlat(code)} اتنسخ`); } catch { prompt("انسخ اللينك:", url); }
    return;
  }
  const del = e.target.closest("[data-vl-del]");
  if (del) {
    const id = del.dataset.vlDel, v = videoAll()[id];
    if (!v || !confirm(`تشيل «${v.name}» من القائمة؟ اللينكات القديمة هتفضل تفتح المتجر عادي.`)) return;
    await privPatch("videos", { [id]: { ...v, deleted: true } });
    renderVideos();
    toast("🗑 الفيديو اتشال");
  }
});

document.addEventListener("sectionchange", (e) => {
  if (e.detail !== "videos") return;
  watchProducts();
  vlTargets();
  renderVideos();
  privLoad("videos").then(() => { vlCheckPages(); renderVideos(); });
  vlLoadCounts();
});
document.addEventListener("adminproducts", () => { if (!$("#videosSection").hidden) { vlTargets(); renderVideos(); } });
document.addEventListener("dashboardready", () => privLoad("videos")); // اسم الفيديو بيظهر جوه الطلب
