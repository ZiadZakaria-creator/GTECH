// ============ لوحة التحكم: جدول الأسعار (زي الإكسل) ============
// بدل تنزيل ملف إكسل ورفعه: اكتب في الخانة ودوس Enter، والتعديل بيتحفظ على طول.
// السعر والخصم والكمية بيتحفظوا في المنتج. سعر الشراء بيتحفظ في adminData/costs (الأدمن بس) زي قسم "المكسب".
(function () {
  const VIEW_KEY = "gtech-market-view";
  const BIG = 0.3; // تغيير أكبر من 30% في السعر ← نسأل الأول (غالباً رقم ناقص أو زايد)
  const COLS = [ // الخانات اللي بتتعدّل، بترتيب ظهورها
    { k: "price", label: "السعر" }, { k: "cost", label: "سعر الشراء" }, { k: "stock", label: "الكمية" }, { k: "old", label: "قبل الخصم" },
  ];
  const wrap = $("#sheetView"), body = $("#shBody"), chips = $("#shCats"), search = $("#shSearch"), stateEl = $("#shState"), undoBtn = $("#shUndo");
  let cat = "all", built = "", busy = 0, failed = false;
  const undo = [];

  const catOf = (p) => (typeof productCategory === "function" ? productCategory(p) : p.cat);
  const byId = (id) => adminProducts.find((p) => p.id === id);
  const val = (p, k) => (k === "cost" ? costOf(p.id) || null : k === "stock" ? p.stock ?? 0 : p[k] || null);
  const show = (v) => (v === null || v === undefined ? "" : num(v));
  // "2,399 ج.م" أو "٢٣٩٩" ← 2399، والفاضي ← null، والكلام ← NaN
  const parse = (s) => {
    const t = toLatinDigits(String(s)).replace(/٫/g, ".").replace(/[,٬\s]|ج\.?م\.?|EGP/gi, "");
    return t === "" ? null : /^\d+(\.\d+)?$/.test(t) ? Math.round(Number(t)) : NaN;
  };
  const market = (p) => (typeof mkRows !== "undefined" ? mkRows.find((r) => r.p.id === p.id)?.ref : 0) || 0;

  // ---------- الرسم ----------
  function list() {
    const words = mkNorm(toLatinDigits(search.value || "")).split(/\s+/).filter(Boolean);
    const order = Object.keys(categories);
    return adminProducts
      .filter((p) => (cat === "all" || catOf(p) === cat) && (!words.length || words.every((w) => mkHay(p).includes(w) || String(p.id) === w)))
      .sort((a, b) => order.indexOf(catOf(a)) - order.indexOf(catOf(b)) || a.price - b.price || a.id - b.id);
  }
  function renderCats() {
    const n = {};
    adminProducts.forEach((p) => { const c = catOf(p); n[c] = (n[c] || 0) + 1; });
    if (cat !== "all" && !n[cat]) cat = "all";
    const chip = (k, label, c) => `<button class="mk-tabbtn ${cat === k ? "active" : ""}" data-sh-cat="${k}">${escapeHtml(label)} <b>${num(c)}</b></button>`;
    chips.innerHTML = chip("all", "الكل", adminProducts.length) + Object.keys(categories).filter((c) => n[c]).map((c) => chip(c, categories[c], n[c])).join("");
  }
  const marginCell = (p) => pfMarginTag(p.price, costOf(p.id)) || `<small class="muted">—</small>`;
  function marketCell(p) {
    const m = market(p);
    if (!m) return `<small class="muted">—</small>`;
    const d = (p.price - m) / m;
    return `<span class="${d > 0.1 ? "sh-hi" : d < 0 ? "sh-lo" : ""}">${num(m)}</span>`;
  }
  function render(force) {
    if (wrap.hidden) return;
    if (!productsLoaded) { body.innerHTML = `<tr><td colspan="7" class="sh-empty">بنحمّل المنتجات...</td></tr>`; return; }
    renderCats();
    // الترتيب بيتحسب لما الفلتر يتغير بس، عشان الصف مايهربش منك وإنت بتكتب
    const sig = cat + "|" + search.value + "|" + adminProducts.map((p) => p.id).join();
    if (!force && sig === built) return refresh();
    built = sig;
    let last = null;
    const rows = list().map((p) => {
      const c = catOf(p);
      const head = cat === "all" && c !== last ? `<tr class="sh-group"><th colspan="7"><span>${escapeHtml(categories[c] || "—")}</span></th></tr>` : "";
      last = c;
      return head + `<tr data-sh="${p.id}">
        <th scope="row"><span class="ov-thumb">${productVisual(p)}</span><span><b></b><small></small></span></th>
        ${COLS.slice(0, 2).map((x) => cell(p, x)).join("")}<td class="sh-ro" data-ro="margin"></td>${COLS.slice(2).map((x) => cell(p, x)).join("")}<td class="sh-ro" data-ro="market"></td></tr>`;
    });
    body.innerHTML = rows.join("") || `<tr><td colspan="7" class="sh-empty">مفيش منتجات بالاسم ده</td></tr>`;
    refresh();
  }
  const cell = (p, x) => `<td><input data-k="${x.k}" inputmode="numeric" autocomplete="off" aria-label="${x.label}: ${escapeHtml(p.name)}" /></td>`;
  function refresh() {
    body.querySelectorAll("tr[data-sh]").forEach((tr) => {
      const p = byId(+tr.dataset.sh);
      if (!p) return;
      tr.classList.toggle("is-hidden", p.active === false);
      tr.querySelector("th b").textContent = p.name;
      tr.querySelector("th small").textContent = `#${p.id}${p.active === false ? " · مخفي" : ""}`;
      tr.querySelectorAll("input").forEach((i) => { if (i !== document.activeElement && !i.dataset.saving) i.value = show(val(p, i.dataset.k)); });
      tr.querySelector('[data-k="stock"]').classList.toggle("is-out", (p.stock ?? 0) <= 0);
      tr.querySelector('[data-ro="margin"]').innerHTML = marginCell(p);
      tr.querySelector('[data-ro="market"]').innerHTML = marketCell(p);
    });
  }

  // ---------- الحفظ ----------
  function state() {
    stateEl.className = "sh-state " + (busy ? "is-busy" : failed ? "is-bad" : "is-ok");
    stateEl.textContent = busy ? "بيتحفظ..." : failed ? "فيه تعديل ماتحفظش" : "كل التعديلات محفوظة";
    undoBtn.disabled = !undo.length || !!busy;
  }
  const inputOf = (id, k) => body.querySelector(`tr[data-sh="${id}"] input[data-k="${k}"]`);
  function flash(id, k, ok) {
    const i = inputOf(id, k);
    if (!i) return;
    i.classList.remove("is-saved", "is-fail");
    void i.offsetWidth;
    i.classList.add(ok ? "is-saved" : "is-fail");
  }
  // تعديل واحد جاهز للحفظ، أو نص الغلط لو القيمة ماتنفعش
  function check(p, k, v) {
    if (Number.isNaN(v)) return "اكتب رقم بس";
    if (k === "price" && !(v > 0)) return "السعر لازم يكون أكبر من صفر";
    if (k === "stock" && v === null) return "اكتب الكمية (0 لو خلص)";
    if (k === "old" && v !== null && v <= p.price) return `«قبل الخصم» لازم يكون أعلى من السعر (${num(p.price)})`;
    return "";
  }
  function risks(p, v) { // تحذيرات تغيير السعر
    const c = costOf(p.id), out = [];
    if (Math.abs(v - p.price) / p.price > BIG) out.push(`تغيير كبير: من ${num(p.price)} لـ ${num(v)}`);
    if (c && v < c) out.push(`أقل من سعر الشراء (${num(c)})، يعني خسارة ${num(c - v)}`);
    return out;
  }
  async function write(id, k, v) {
    if (k === "cost") { await privPatch("costs", { [id]: v }); return null; }
    const p = byId(id), changes = { [k]: v }, before = { [k]: val(p, k) };
    // «قبل الخصم» بيتمسح لو السعر الجديد عدّاه أو ساواه (خصم بالسالب مالوش معنى)
    if (k === "price" && p.old && p.old <= v) { changes.old = null; before.old = p.old; }
    await productsStore.update(id, changes);
    Object.assign(byId(id) || {}, changes); // يبان فوراً من غير ما نستنى الرد من السيرفر
    return before;
  }
  async function save(edits, isUndo) { // [{ id, k, v }]
    busy++; state();
    const back = [];
    let bad = 0;
    for (const e of edits) {
      const i = inputOf(e.id, e.k), was = val(byId(e.id), e.k);
      if (i) i.dataset.saving = "1";
      try {
        const before = await write(e.id, e.k, e.v);
        back.push({ id: e.id, k: e.k, v: was });
        if (before && "old" in before && e.k !== "old") { back.push({ id: e.id, k: "old", v: before.old }); toast("«قبل الخصم» اتمسح لأنه بقى أقل من السعر الجديد"); }
        flash(e.id, e.k, true);
      } catch (err) {
        console.warn("sheet", e, err);
        bad++; flash(e.id, e.k, false);
        toast(err?.code === "permission-denied" ? "⛔ محتاج تحدّث قواعد الأمان في Firebase" : "❌ التعديل ماتحفظش، اكتبه تاني");
      }
      if (i) delete i.dataset.saving;
    }
    if (!isUndo && back.length) { undo.push(back); if (undo.length > 30) undo.shift(); }
    busy--; failed = bad > 0; state(); refresh();
    return !bad;
  }
  function commit(i) {
    const id = +i.closest("tr").dataset.sh, k = i.dataset.k, p = byId(id);
    if (!p || i.dataset.saving) return;
    const v = parse(i.value), was = val(p, k);
    if (v === was) { i.value = show(was); return; }
    const err = check(p, k, v);
    if (err) { toast("⚠️ " + err); i.value = show(was); flash(id, k, false); return; }
    if (k === "price") {
      const r = risks(p, v);
      if (r.length && !confirm(`${p.name}\n\n• ${r.join("\n• ")}\n\nأحفظ السعر ده؟`)) { i.value = show(was); return; }
    }
    i.value = show(v);
    save([{ id, k, v }]);
  }

  // ---------- الكيبورد زي الإكسل ----------
  function move(i, dr, dc) {
    const rows = [...body.querySelectorAll("tr[data-sh]")], r = rows.indexOf(i.closest("tr")) + dr;
    const c = COLS.findIndex((x) => x.k === i.dataset.k) + dc;
    const next = rows[r]?.querySelector(`input[data-k="${COLS[c]?.k}"]`);
    if (next) next.focus(); else i.blur();
    next?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  body.addEventListener("focusin", (e) => {
    const i = e.target.closest("input[data-k]");
    if (!i) return;
    const p = byId(+i.closest("tr").dataset.sh), v = p && val(p, i.dataset.k);
    i.value = v === null || v === undefined ? "" : String(v); // من غير فواصل وإنت بتكتب
    i.select();
  });
  body.addEventListener("focusout", (e) => { if (e.target.matches("input[data-k]")) commit(e.target); });
  body.addEventListener("keydown", (e) => {
    const i = e.target.closest("input[data-k]");
    if (!i) return;
    const rtl = document.documentElement.dir !== "ltr", all = i.selectionStart === 0 && i.selectionEnd === i.value.length;
    const go = { Enter: [e.shiftKey ? -1 : 1, 0], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key]
      || (all && { ArrowLeft: [0, rtl ? 1 : -1], ArrowRight: [0, rtl ? -1 : 1] }[e.key]);
    if (go) { e.preventDefault(); move(i, ...go); }
    if (e.key === "Escape") { i.value = String(val(byId(+i.closest("tr").dataset.sh), i.dataset.k) ?? ""); i.blur(); }
  });
  // لصق عمود (أو كذا عمود) منسوخ من إكسل: بيتوزع على الصفوف اللي تحت، بعد تأكيد واحد
  body.addEventListener("paste", (e) => {
    const i = e.target.closest("input[data-k]"), text = e.clipboardData?.getData("text/plain") || "";
    const grid = text.replace(/\r/g, "").replace(/\n+$/, "").split("\n").map((l) => l.split("\t"));
    if (!i || (grid.length < 2 && grid[0].length < 2)) return;
    e.preventDefault();
    const rows = [...body.querySelectorAll("tr[data-sh]")], r0 = rows.indexOf(i.closest("tr")), c0 = COLS.findIndex((x) => x.k === i.dataset.k);
    const edits = [], skipped = [], warn = [];
    grid.forEach((line, r) => line.forEach((raw, c) => {
      const tr = rows[r0 + r], col = COLS[c0 + c];
      if (!tr || !col) return;
      const p = byId(+tr.dataset.sh), v = parse(raw);
      if (v === val(p, col.k)) return;
      const err = check(p, col.k, v);
      if (err) return skipped.push(`${p.name.slice(0, 34)}: ${err}`);
      if (col.k === "price") risks(p, v).forEach((x) => warn.push(`${p.name.slice(0, 34)}: ${x}`));
      edits.push({ id: p.id, k: col.k, v });
    }));
    i.value = String(val(byId(+i.closest("tr").dataset.sh), i.dataset.k) ?? "");
    if (!edits.length) return toast(skipped.length ? "⚠️ مفيش أرقام تنفع تتحفظ" : "مفيش فرق عن الأرقام الموجودة");
    const short = (a) => a.slice(0, 8).map((x) => "• " + x).join("\n") + (a.length > 8 ? `\nو${num(a.length - 8)} كمان` : "");
    if (!confirm(`هيتغيّر ${num(edits.length)} رقم.${warn.length ? `\n\nراجع دول:\n${short(warn)}` : ""}${skipped.length ? `\n\nمش هيتحفظوا:\n${short(skipped)}` : ""}\n\nأحفظ؟`)) return;
    i.blur();
    save(edits).then((ok) => ok && toast(`✅ اتحفظ ${num(edits.length)} تعديل`));
  });
  undoBtn.addEventListener("click", async () => {
    const last = undo.pop();
    if (last && await save(last, true)) toast("↩ رجع زي ما كان");
    state();
  });

  // ---------- الفلتر والتبديل بين الجدول ومقارنة السوق ----------
  chips.addEventListener("click", (e) => { const b = e.target.closest("[data-sh-cat]"); if (b) { cat = b.dataset.shCat; $("#shScroll").scrollTop = 0; render(true); } });
  search.addEventListener("input", () => render(true));
  function setView(v) {
    $$("#mkViews [data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === v));
    wrap.hidden = v !== "sheet"; $("#compareView").hidden = v === "sheet";
    store.set(VIEW_KEY, v);
    render();
  }
  $("#mkViews").addEventListener("click", (e) => { const b = e.target.closest("[data-view]"); if (b) setView(b.dataset.view); });
  const open = () => !$("#marketSection").hidden;
  document.addEventListener("sectionchange", (e) => { if (e.detail === "market") { setView(store.get(VIEW_KEY, "sheet")); mkLoad().then(() => { mkRender(); refresh(); }).catch(() => {}); } });
  ["adminproducts", "privchange"].forEach((ev) => document.addEventListener(ev, () => { if (open()) render(); }));
  window.addEventListener("beforeunload", (e) => { if (busy) e.preventDefault(); });
  state();
})();
