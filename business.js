// ============ طلبات الكميات (business.html) ============
// الأسعار والمنتجات من المتجر على طول، والطلب بيتبعت رسالة واتساب من عند العميل. مفيش أي بيانات بتتسجّل عندنا.
(() => {
  const PARTS = [
    ["keyboards", "كيبورد", (p) => p.cat === "keyboards" && !/كيبورد وماوس/.test(p.name)],
    ["mice", "ماوس", (p) => p.cat === "mice"],
    ["audio", "سماعة", (p) => p.cat === "audio"],
    ["pads", "ماوس باد", (p) => p.cat === "accessories" && /ماوس باد/.test(p.name)],
  ];
  const TIER_AT = [.18, .5, .82]; // مكان المنتج في ترتيب السعر: اقتصادي، متوسط، عالي
  const MIN = 5, MAX = 60;
  const state = { n: 10, tier: 0, on: { keyboards: true, mice: true, audio: true, pads: true }, pick: {} };
  const list = (test) => shopProducts().filter((p) => test(p) && inStock(p) && p.price).sort((a, b) => a.price - b.price);
  const chosen = () => PARTS.filter(([k]) => state.on[k]).map(([k, label, test]) => ({ k, label, p: findProduct(state.pick[k]) })).filter((x) => x.p);
  const one = () => chosen().reduce((s, x) => s + x.p.price, 0);

  // اللي متوفر منه عدد أكبر أولى، عشان القايمة الجاهزة تبقى قريبة من اللي نقدر نوفّره
  function autoPick() {
    for (const [k, , test] of PARTS) {
      const l = list(test);
      if (!l.length) { delete state.pick[k]; continue; }
      const at = Math.round((l.length - 1) * TIER_AT[state.tier]);
      const near = l.map((p, i) => ({ p, d: Math.abs(i - at) - (p.stock >= state.n ? 1.6 : 0) + (/بينك|بنفسجي/.test(p.name) ? 1.5 : 0) })).sort((a, b) => a.d - b.d);
      state.pick[k] = near[0].p.id;
    }
  }

  function room() {
    const on = PARTS.map(([k]) => state.on[k]), w = innerWidth <= 980 ? 2.6 : 1.9;
    $("#bzRoom").style.setProperty("--cols", Math.max(3, Math.ceil(Math.sqrt(state.n * w))));
    $("#bzRoom").innerHTML = Array.from({ length: state.n }, (_, i) => `<svg viewBox="0 0 60 52"><rect class="s" x="8" y="2" width="44" height="27" rx="3.5"/><path class="st" d="M30 29v5M21 35h18"/>${on[2] ? '<path class="h" d="M22 19v-3a8 8 0 0 1 16 0v3"/><rect class="hc" x="19" y="16" width="5" height="8" rx="2.5"/><rect class="hc" x="36" y="16" width="5" height="8" rx="2.5"/>' : ""}${on[3] ? '<rect class="p" x="4" y="38" width="52" height="12" rx="2.5"/>' : ""}${on[0] ? '<rect class="k" x="8" y="40.5" width="31" height="7" rx="2"/>' : ""}${on[1] ? '<rect class="m" x="44.5" y="40" width="6" height="8" rx="3"/>' : ""}</svg>`).join("");
  }
  function rows() {
    $("#bzRows").innerHTML = PARTS.map(([k, label, test]) => {
      const l = list(test), p = findProduct(state.pick[k]), on = state.on[k] && p;
      if (!l.length) return "";
      return `<div class="bz-row${on ? "" : " is-off"}">
        <label class="bz-tog"><input type="checkbox" data-on="${k}" ${on ? "checked" : ""}><b>${label}</b></label>
        <a class="bz-img" href="${productUrl(p.id)}" tabindex="-1" aria-hidden="true">${productVisual(p)}</a>
        <select data-pick="${k}" aria-label="اختار ${label}" ${on ? "" : "disabled"}>${l.map((x) => `<option value="${x.id}" ${x.id === p.id ? "selected" : ""}>${escapeHtml(tr(x.name))} — ${fmt(x.price)}</option>`).join("")}</select>
        <span class="bz-line">${on ? `${num(state.n)} × ${fmt(p.price)} = <b>${fmt(p.price * state.n)}</b>` : "من غيره"}</span>
        ${on && p.stock < state.n ? '<small class="bz-late">الكمية دي محتاجة نأكدلك ميعادها</small>' : ""}
      </div>`;
    }).join("");
  }
  function sums() {
    $("#bzOne").textContent = fmt(one());
    $("#bzAll").textContent = fmt(one() * state.n);
    $("#bzForm [type=submit]").disabled = !chosen().length;
  }
  const paint = () => { room(); rows(); sums(); };
  function setN(v, from) {
    state.n = Math.min(MAX, Math.max(MIN, Math.round(+v) || MIN));
    if (from !== "n") $("#bzN").value = state.n;
    $("#bzRange").value = state.n;
    paint();
  }

  function message() {
    const L = chosen(), area = $("#bzArea").value.trim(), more = $("#bzMore").value.trim();
    return [`أهلاً GTECH، عايز سعر كمية لـ ${state.n} جهاز.`, `المكان: ${$("#bzType").value}${area ? `، ${area}` : ""}`, "",
      ...L.map((x) => `• ${state.n} × ${x.p.name} (سعر الموقع ${x.p.price.toLocaleString("en-US")})`), "",
      `الإجمالي بسعر الموقع: ${(one() * state.n).toLocaleString("en-US")} ج.م`, ...(more ? [`ملاحظات: ${more}`] : []), ...($("#bzInv").checked ? ["محتاج فاتورة باسم المكان"] : [])].join("\n");
  }
  const ev = (name) => { if (typeof gtag === "function") gtag("event", name, { devices: state.n, value: one() * state.n, currency: "EGP" }); };

  $("#bzMinus").addEventListener("click", () => setN(state.n - 1));
  $("#bzPlus").addEventListener("click", () => setN(state.n + 1));
  $("#bzRange").addEventListener("input", (e) => setN(e.target.value));
  $("#bzN").addEventListener("input", (e) => { if (+e.target.value >= MIN) setN(e.target.value, "n"); });
  $("#bzN").addEventListener("change", (e) => setN(e.target.value));
  $("#bzTier").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    state.tier = +b.dataset.v;
    $$("#bzTier button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    autoPick(); paint();
  });
  $("#bzRows").addEventListener("change", (e) => {
    const { on, pick } = e.target.dataset;
    if (on) state.on[on] = e.target.checked;
    if (pick) state.pick[pick] = +e.target.value;
    paint();
    $(`#bzRows [data-${on ? `on="${on}"` : `pick="${pick}"`}]`)?.focus();
  });
  $("#bzForm").addEventListener("submit", (e) => { e.preventDefault(); ev("b2b_request"); open(waLink(message()), "_blank", "noopener"); });
  $("#bzCopy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(message()); toast("القايمة اتنسخت"); } catch { toast("المتصفح منع النسخ، ابعتها على واتساب"); }
  });

  // لو المنتجات اتحدّثت من المتجر نفضل على اختيار العميل، ونغيّر اللي مابقاش متوفر بس
  const refresh = () => {
    const old = { ...state.pick };
    autoPick();
    for (const [k] of PARTS) { const p = findProduct(old[k]); if (p && inStock(p) && touched) state.pick[k] = old[k]; }
    paint();
  };
  let touched = false;
  $("#bz").addEventListener("change", () => { touched = true; });
  ["productschange", "catalogloaded"].forEach((x) => document.addEventListener(x, refresh));
  autoPick(); paint();
})();
