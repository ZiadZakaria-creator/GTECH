// ============ «أصلي ولا مضروب؟» (original.html) ============
// الكلام كله مكتوب في الصفحة نفسها (عشان جوجل يقراه). هنا اختيار الماركة، والخانة اللي بتتكشط، ومنتجاتنا من نفس الماركة.
// أي ماركة جديدة لازم طريقتها تكون من موقع الشركة نفسها، ومعاها لينك المصدر.
(() => {
  const chips = $("#ogChips"), arts = [...$$(".og-brand")];
  const BRANDS = { anker: /anker|soundcore/i, samsung: /samsung/i, seagate: /seagate/i, wd: /^wd$|western digital/i, jbl: /jbl/i, razer: /razer/i, logitech: /logitech/i };
  const shopOf = (id) => shopProducts().filter((p) => inStock(p) && (id === "sony" ? p.cat === "controllers" && /sony/i.test(p.brand || "") : BRANDS[id]?.test(p.brand || "")))
    .sort((a, b) => a.price - b.price).slice(0, 2);
  let cur = "";
  const drawShop = () => {
    const box = $(`#${cur} .og-shop`), list = shopOf(cur);
    const art = arts.find((a) => a.id === cur);
    box.innerHTML = list.length ? `<h3>${escapeHtml(art.dataset.chip)} عندنا</h3><div class="products">${list.map((p) => productCard(p)).join("")}</div>` : "";
  };
  const show = (id, push) => {
    if (!arts.some((a) => a.id === id)) id = arts[0].id;
    cur = id;
    arts.forEach((a) => { a.hidden = a.id !== id; });
    chips.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === id)));
    if (push) history.replaceState(null, "", "#" + id);
    drawShop();
  };
  chips.innerHTML = arts.map((a) => `<button type="button" data-id="${a.id}" aria-pressed="false">${escapeHtml(a.dataset.chip)}</button>`).join("");
  chips.hidden = false;
  chips.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    show(b.dataset.id, true);
    if (typeof gtag === "function") gtag("event", "original_check", { brand: b.dataset.id });
  });
  addEventListener("hashchange", () => show(location.hash.slice(1)));
  ["productschange", "catalogloaded"].forEach((ev) => document.addEventListener(ev, drawShop));
  show(location.hash.slice(1));

  // الرسالة الجاهزة
  const msg = $("#ogMsg").textContent;
  $("#ogAsk").href = waLink(msg);
  $("#ogCopy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(msg); toast("الرسالة اتنسخت"); }
    catch { getSelection().selectAllChildren($("#ogMsg")); toast("الرسالة متعلّمة، انسخها"); }
  });

  // الخانة اللي بتتكشط: بالصباع أو الماوس، أو بالزرار
  const label = $("#ogLabel"), cv = label.querySelector("canvas"), ctx = cv.getContext("2d");
  let last = null, moves = 0;
  const cover = () => {
    const r = cv.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2);
    if (!r.width || label.classList.contains("is-open")) return;
    cv.width = r.width * k; cv.height = r.height * k; ctx.scale(k, k);
    const g = ctx.createLinearGradient(0, 0, r.width, r.height);
    g.addColorStop(0, "#b9c0cc"); g.addColorStop(.5, "#e3e7ee"); g.addColorStop(1, "#a7aebb");
    ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
    ctx.fillStyle = "rgba(70,80,100,.28)";
    for (let y = 5; y < r.height; y += 9) for (let x = (y % 2) * 5 + 4; x < r.width; x += 11) ctx.fillRect(x, y, 5, 1.5);
    ctx.globalCompositeOperation = "destination-out"; ctx.lineCap = "round"; ctx.lineWidth = 30;
  };
  const open = () => { label.classList.add("is-open"); $("#ogReveal").hidden = true; };
  const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const cleared = () => {
    const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
    let n = 0, t = 0;
    for (let i = 3; i < d.length; i += 160) { t++; if (d[i] < 60) n++; }
    return n / t;
  };
  cv.addEventListener("pointerdown", (e) => { last = at(e); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", (e) => {
    if (!last && !e.buttons) return;
    const p = at(e);
    last ||= p; // بدأ السحب من برّه الخانة
    ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p); ctx.stroke();
    last = p;
    if (++moves % 8 === 0 && cleared() > .5) open();
  });
  ["pointerup", "pointercancel"].forEach((ev) => cv.addEventListener(ev, () => { last = null; if (moves && cleared() > .4) open(); }));
  $("#ogReveal").addEventListener("click", open);
  cover();
  let w = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== w) { w = innerWidth; cover(); } });
})();
