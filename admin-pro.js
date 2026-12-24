// ============ لوحة التحكم: طبقة الشكل الموحّد ============
// مظهر وتنقّل بس (صفر تعديل في البيانات): أيقونات خطية موحّدة بدل الإيموجي، بحث سريع، وشريط أقسام تحت على الموبايل.
(function () {
  const P = {
    new: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>', cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 2.8v4M16 2.8v4"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1.2-1.7-1.8-3-1.8-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4.4 0 1.3-1.3 2.2-3 2.2-1.4 0-2.6-.7-3-1.9M12 6v1.7M12 16.3V18"/>',
    receipt: '<path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2zM9 8.5h6M9 12.5h6"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8.5M15.5 6.5H21V12"/>', phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M10.8 18.3h2.4"/>',
    cart: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1"/><circle cx="17" cy="20" r="1"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18"/>', ok: '<path d="m5.5 12.5 4.5 4.5 9-10"/>', horn: '<path d="M4 10v4h3l9 4.5v-13L7 10zM19 9.5c1.3 1.5 1.3 3.5 0 5M7.5 14l1.5 5h2.5"/>',
    chart: '<path d="M4 20.5V10M9.3 20.5V4M14.7 20.5V13M20 20.5V7.5"/>', box: '<path d="M12 2.8 20.5 7.4v9.2L12 21.2 3.5 16.6V7.4z"/><path d="M3.5 7.4 12 12l8.5-4.6M12 12v9.2"/>',
    truck: '<path d="M2.5 6H14v11H2.5zM14 10h4.2l3.3 3.5V17H14z"/><circle cx="7" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>', bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
    cup: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.5 5M17 6h3c0 3-1 5-3.5 5M12 14v3M8.5 20.5h7M10 17h4"/>', bell: '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10zM10 20a2.2 2.2 0 0 0 4 0"/>',
    mute: '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10zM10 20a2.2 2.2 0 0 0 4 0M4 3l16 18"/>', star: '<path d="m12 3.2 2.7 5.7 6.2.8-4.6 4.3 1.2 6.2L12 17.1 6.5 20.2l1.2-6.2L3.1 9.7l6.2-.8z"/>',
    warn: '<path d="M12 4 2.8 19.5h18.4zM12 10v4.5M12 17v.3"/>', mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m4 7.5 8 6 8-6"/>', down: '<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M4.5 20h15"/>', up: '<path d="M12 16V5M7.5 9 12 4.5 16.5 9M4.5 20h15"/>',
    cam: '<path d="M4 7.5h3.5L9 5h6l1.5 2.5H20v11.5H4z"/><circle cx="12" cy="13" r="3.5"/>', plus: '<path d="M12 5v14M5 12h14"/>', chat: '<path d="M4 5h16v11H11l-5 4v-4H4z"/>', trash: '<path d="M4.5 7h15M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
    pen: '<path d="M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19z"/>', copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/>',
    art: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2.2-.6-1.5.3-2.8 2-2.8H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10z"/><path d="M7.5 12v.1M9.5 8v.1M14.5 7.5v.1"/>', ban: '<circle cx="12" cy="12" r="9"/><path d="m5.7 5.7 12.6 12.6"/>',
    save: '<path d="M4 4h12l4 4v12H4zM8 4v5h7V4M8 20v-6h8v6"/>', lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>', bag: '<path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
    inbox: '<path d="M3.5 13 6 5h12l2.5 8v6h-17zM3.5 13H9c0 2 1 3 3 3s3-1 3-3h5.5"/>', ext: '<path d="M9 6h9v9M18 6 6.5 17.5"/>', x: '<path d="M7 7l10 10M17 7 7 17"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6.8V12l3.5 2.2"/>',
    call: '<path d="M5 4h4l1.5 5L8 10.5a12 12 0 0 0 5.5 5.5l1.5-2.5 5 1.5v4c0 1-1 2-2 2C10 20.5 3.5 14 3 6c0-1 1-2 2-2z"/>', print: '<path d="M7 8V3.5h10V8M7 17H4V8.5h16V17h-3M7 13.5h10v7H7z"/>', tag: '<path d="M3.5 12V4.5H11l9.5 9.5-7 7z"/><circle cx="7.8" cy="8.5" r="1.2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.5-4.5 3.5-6.5 7.5-6.5s7 2 7.5 6.5"/>', pin: '<path d="M12 21.5S5 15.5 5 10a7 7 0 0 1 14 0c0 5.5-7 11.5-7 11.5z"/><circle cx="12" cy="10" r="2.5"/>', back: '<path d="M9 7 4.5 11.5 9 16M4.5 11.5H15a5 5 0 0 1 0 8.5h-3"/>', list: '<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3h6v1.5M8.5 13.5l2.5 2.5 4.5-5"/>',
  };
  const E = { "🆕": "new", "📅": "cal", "💰": "coin", "💵": "coin", "🧾": "receipt", "👀": "eye", "👁": "eye", "📈": "trend", "📉": "trend", "📱": "phone", "📲": "down", "🛒": "cart", "🔎": "search", "💳": "card", "✅": "ok", "📣": "horn", "📊": "chart", "📦": "box", "🚚": "truck", "⚡": "bolt", "🏆": "cup",
    "🔔": "bell", "🔕": "mute", "⭐": "star", "⚠": "warn", "📧": "mail", "⬇": "down", "⬆": "up", "📷": "cam", "🖼": "cam", "➕": "plus", "＋": "plus", "💬": "chat", "📨": "mail", "🗑": "trash", "✏": "pen", "📋": "copy", "☑": "list", "🎨": "art", "🚫": "ban", "⛔": "ban", "🚩": "warn", "💾": "save", "🔐": "lock", "🔒": "lock", "🔑": "lock", "🛍": "bag", "📭": "inbox", "📥": "inbox",
    "↗": "ext", "✖": "x", "✕": "x", "⏳": "clock", "🕒": "clock", "📞": "call", "🖨": "print", "🏷": "tag", "👤": "user", "👥": "user", "📍": "pin", "↩": "back", "🔁": "back" };
  const DOT = { "🟢": "ok", "🟡": "warn", "🟠": "warn", "🔴": "bad", "⚪": "off" };
  const icon = (n) => `<svg class="pi" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
  const RX = new RegExp(`^\\s*(${[...Object.keys(E), ...Object.keys(DOT)].join("|")})\\uFE0F?\\s*`, "u");
  // الأماكن اللي الإيموجي فيها أيقونة للواجهة بس. الرسايل والردود الجاهزة ومعاينات واتساب مالهاش دعوة (الإيموجي جزء من الرسالة نفسها)
  const WHERE = [".stat__icon", ".vchart__title", ".pf-h", ".funnel__label span", ".btn", ".tab", ".mk-tabbtn", ".pill-status", ".pay-pill", ".pill", ".risk-chip", ".risk-box p", ".ov-ship__box > span", ".dash-empty > span", ".dash-help__icon", ".modal__icon", ".icon-btn", ".od-del", ".od-step", ".od-sec h4", ".vis-toggle", ".pt-addimg",
    ".sendnew__mode span", ".sendnew__check", ".hl-issue em", ".hl-summary", ".an-links b", ".rp-cat", ".ov-note", ".ov-dates", ".ov-empty", ".pf-tag", ".mk-tag", ".an-note", ".od-pay", ".od-profit", ".sms-meter b", ".ship-top small", ".ship-table small", ".bosta-status", ".fu-sub", ".mk-warn", "#mkUpdated", ".carts-table small", ".fu-row small", ".demo-note b", ".import-note b", ".alerts-panel h3", ".alerts-panel b"].map((s) => `body.admin ${s}`).join(",");
  function dress(el) {
    for (const n of [...el.childNodes]) {
      if (n.nodeType !== 3) continue;
      const m = n.nodeValue.match(RX);
      if (!m) continue;
      const box = document.createElement("span");
      box.className = DOT[m[1]] ? `pi-dot pi-dot--${DOT[m[1]]}` : "pi-wrap";
      if (E[m[1]]) box.innerHTML = icon(E[m[1]]);
      n.nodeValue = n.nodeValue.slice(m[0].length);
      el.insertBefore(box, n);
    }
  }
  function sweep(root) {
    if (root.nodeType === 3) root = root.parentElement;
    if (!root || root.nodeType !== 1) return;
    if (root.matches(WHERE)) dress(root);
    root.querySelectorAll(WHERE).forEach(dress);
    const inputs = root.matches("input") ? [root] : root.querySelectorAll("input[placeholder]");
    inputs.forEach((i) => { if (RX.test(i.placeholder)) i.placeholder = i.placeholder.replace(RX, ""); });
  }
  // الطلبات اترسمت قبل ما صور المنتجات تكون جاهزة ← ارسمها تاني مرة واحدة
  if (typeof knownIds !== "undefined" && knownIds) render();
  sweep(document.body);
  new MutationObserver((list) => list.forEach((m) => (m.type === "characterData" ? sweep(m.target) : m.addedNodes.forEach(sweep))))
    .observe(document.body, { subtree: true, childList: true, characterData: true });

  // ============ شريط الأقسام على الموبايل ============
  const tabs = $("#proTabs");
  const mark = (name) => tabs.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
  tabs.addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) showSection(b.dataset.tab); });
  document.addEventListener("sectionchange", (e) => mark(e.detail));
  mark((location.hash || "#overview").slice(1));

  // ============ بحث سريع: طلب أو منتج أو عميل أو قسم ============
  const input = $("#proSearchIn"), pop = $("#proSearchPop");
  let hits = [];
  function find(q) {
    const t = toLatinDigits(q.trim().toLowerCase()), has = (...v) => v.some((x) => String(x || "").toLowerCase().includes(t));
    const sec = [...document.querySelectorAll("#dashSections [data-section]")].filter((b) => has(b.querySelector("span").textContent)).slice(0, 3)
      .map((b) => ({ k: "قسم", t: b.querySelector("span").textContent, s: "", go: () => showSection(b.dataset.section) }));
    const ord = orders.filter((o) => has(o.id, o.customer.name, o.customer.phone, ...o.items.map((i) => i.name))).slice(0, 5)
      .map((o) => ({ k: "طلب", t: o.id, s: `${o.customer.name} · ${fmt(o.totals.total)} · ${ORDER_STATUSES[o.status]}`, go: () => { showSection("orders"); openOrder(o.id); } }));
    const pro = adminProducts.filter((p) => has(p.name, p.brand, `#${p.id}`) || String(p.id) === t).slice(0, 6)
      .map((p) => ({ k: "منتج", t: p.name, s: `${fmt(p.price)} · الكمية ${num(p.stock ?? 0)}`, go: () => { showSection("products"); openEditor(p); } }));
    return [...sec, ...ord, ...pro];
  }
  function draw() {
    const q = input.value;
    hits = q.trim().length < 2 ? [] : find(q);
    pop.hidden = q.trim().length < 2;
    if (!pop.hidden) pop.innerHTML = hits.map((h, i) => `<button type="button" data-hit="${i}"><i>${h.k}</i><span><b>${escapeHtml(h.t)}</b>${h.s ? `<small>${escapeHtml(h.s)}</small>` : ""}</span></button>`).join("") || `<p class="muted">مفيش نتايج</p>`;
  }
  const pick = (i) => { const h = hits[i]; if (!h) return; input.value = ""; pop.hidden = true; input.blur(); document.body.classList.remove("pro-search-open"); h.go(); };
  input.addEventListener("input", draw);
  input.addEventListener("focus", draw);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); pick(0); } if (e.key === "Escape") { input.value = ""; pop.hidden = true; input.blur(); } });
  pop.addEventListener("click", (e) => { const b = e.target.closest("[data-hit]"); if (b) pick(+b.dataset.hit); });
  document.addEventListener("click", (e) => { if (!e.target.closest("#proSearch")) pop.hidden = true; });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || /^(input|textarea|select)$/i.test(document.activeElement?.tagName || "") || $("#dashboard").hidden) return;
    e.preventDefault();
    input.focus();
  });

  // ---------- ساعة فوق: ساعات ودقايق وثواني بتوقيت القاهرة، وتحتها اليوم والتاريخ ----------
  const clock = $("#proClock");
  if (clock) {
    const lang = typeof IS_EN !== "undefined" && IS_EN ? "en-GB" : "ar-EG-u-nu-latn", tz = "Africa/Cairo";
    const time = new Intl.DateTimeFormat(lang, { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true, timeZone: tz });
    const day = new Intl.DateTimeFormat(lang, { weekday: "long", day: "numeric", month: "long", timeZone: tz });
    const [hm, sec, ampm, label] = ["span", "i", "em", "small"].map((s) => clock.querySelector(s));
    let timer;
    const tick = () => {
      const now = new Date(), part = Object.fromEntries(time.formatToParts(now).map((x) => [x.type, x.value]));
      hm.textContent = `${part.hour}:${part.minute}`; sec.textContent = part.second;
      ampm.textContent = part.dayPeriod;
      const l = day.format(now);
      if (label.textContent !== l) label.textContent = l;
      clearTimeout(timer);
      if (!document.hidden) timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 5); // مع أول كل ثانية بالظبط
    };
    document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });
    tick();
  }
})();
