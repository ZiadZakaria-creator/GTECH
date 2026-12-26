// ============ «اختبر جهازك»: كيبورد، ماوس، دراع، مايك وسماعة ============
// كله شغال جوه المتصفح: مفيش تسجيل ولا إرسال لأي بيانات. لو الاختبار لقى عيب بنعرض البديل المتوفر تحت.
const ttPanel = $("#ttPanel"), ttFix = $("#ttFix");
let ttStop = () => {}; // بيقفل الاختبار اللي شغال قبل ما نفتح غيره
const ttOn = (off, el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); off.push(() => el.removeEventListener(ev, fn, opt)); };
const ttVerdict = (v, title, text) => `<div class="tt-v tt-v--${v}"><b>${title}</b><p>${text}</p></div>`;

// البديل: منتجات متوفرة من نفس النوع (الأرخص، والمتوسط، واللي عليه تجربتنا لو موجود)
function ttSuggest(test, title, more) {
  const pool = shopProducts().filter((p) => inStock(p) && p.brand !== "GTECH" && test(p)).sort((a, b) => a.price - b.price);
  if (!pool.length) return;
  const rv = pool.find((p) => REVIEW_VIDEOS[p.id]);
  const list = [...new Set([pool[0], pool[Math.floor(pool.length / 2)], rv || pool[pool.length - 1]])];
  ttFix.hidden = false;
  ttFix.innerHTML = `<h2>${title}</h2><div class="products">${list.map((p) => productCard(p)).join("")}</div><a class="ask-more" href="./?cat=${more}#products">شوف الكل</a>`;
}

// ---------- الكيبورد ----------
const KB = [
  "Escape:Esc|_:.5|F1|F2|F3|F4|_:.25|F5|F6|F7|F8|_:.25|F9|F10|F11|F12",
  "Backquote:`|Digit1:1|Digit2:2|Digit3:3|Digit4:4|Digit5:5|Digit6:6|Digit7:7|Digit8:8|Digit9:9|Digit0:0|Minus:-|Equal:=|Backspace:⌫:2",
  "Tab:Tab:1.5|KeyQ:Q|KeyW:W|KeyE:E|KeyR:R|KeyT:T|KeyY:Y|KeyU:U|KeyI:I|KeyO:O|KeyP:P|BracketLeft:[|BracketRight:]|Backslash:\\:1.5",
  "CapsLock:Caps:1.75|KeyA:A|KeyS:S|KeyD:D|KeyF:F|KeyG:G|KeyH:H|KeyJ:J|KeyK:K|KeyL:L|Semicolon:;|Quote:'|Enter:Enter:2.25",
  "ShiftLeft:Shift:2.25|KeyZ:Z|KeyX:X|KeyC:C|KeyV:V|KeyB:B|KeyN:N|KeyM:M|Comma:,|Period:.|Slash:/|ShiftRight:Shift:2.75",
  "ControlLeft:Ctrl:1.25|MetaLeft:Win:1.25|AltLeft:Alt:1.25|Space:Space:6.25|AltRight:Alt:1.25|MetaRight:Win:1.25|ContextMenu:☰:1.25|ControlRight:Ctrl:1.25",
];
const KB2 = ["PrintScreen:Prt|ScrollLock:Scr|Pause:Pau", "Insert:Ins|Home:Home|PageUp:PgUp", "Delete:Del|End:End|PageDown:PgDn", "", "_:1|ArrowUp:↑|_:1", "ArrowLeft:←|ArrowDown:↓|ArrowRight:→"];
const KB3 = ["_:4", "NumLock:Num|NumpadDivide:/|NumpadMultiply:*|NumpadSubtract:-", "Numpad7:7|Numpad8:8|Numpad9:9|NumpadAdd:+", "Numpad4:4|Numpad5:5|Numpad6:6|_:1", "Numpad1:1|Numpad2:2|Numpad3:3|NumpadEnter:↵", "Numpad0:0:2|NumpadDecimal:.|_:1"];
function ttKeyboard() {
  const off = [], done = new Set(), down = new Map(), up = new Map(), dbl = new Map();
  const block = (rows) => `<div class="kb__b">${rows.map((r) => `<div class="kb__r">${r.split("|").filter(Boolean).map((k) => { const m = k.match(/^(\w+)(?::(.+?))?(?::([\d.]+))?$/); if (m[1] === "_") return `<i style="--w:${m[2]}"></i>`; const w = m[3] || 1; return `<kbd data-k="${m[1]}" style="--w:${w}">${escapeHtml(m[2] || m[1])}</kbd>`; }).join("")}</div>`).join("")}</div>`;
  ttPanel.innerHTML = `
    <div class="tt-top"><p id="kbHint">دوس على كل زرار في الكيبورد. اللي يشتغل بينوّر أزرق.</p><button type="button" class="btn btn--ghost btn--sm" id="kbReset">ابدأ من الأول</button></div>
    <div class="kb" dir="ltr" id="kb" tabindex="0" role="group" aria-label="رسمة الكيبورد">${block(KB)}${block(KB2)}${block(KB3)}</div>
    <dl class="tt-nums"><div><dt>زراير اتجربت</dt><dd id="kbN">0</dd></div><div><dt>أكتر عدد مع بعض</dt><dd id="kbMax">0</dd></div><div><dt>آخر زرار</dt><dd id="kbLast" dir="ltr">—</dd></div></dl>
    <div id="kbOut" aria-live="polite"></div>
    ${matchMedia("(pointer: coarse)").matches ? `<p class="tt-note">إنت على موبايل. وصّل كيبورد بلوتوث أو OTG، أو افتح الصفحة دي من الكمبيوتر.</p>` : ""}
    <p class="tt-note">الأكتر مع بعض: دوس كذا زرار في نفس الوقت (زي W و A و Shift و Space). كيبورد الجيمنج المفروض يقرا 6 أو أكتر. وزرار Fn وبعض زراير الصوت المتصفح مابيشوفهاش، فمش عيب.</p>`;
  let max = 0;
  const key = (c) => ttPanel.querySelector(`[data-k="${c}"]`);
  const out = () => {
    $("#kbN").textContent = num(done.size); $("#kbMax").textContent = num(max);
    const bad = [...dbl].filter(([, n]) => n >= 2).map(([c]) => key(c)?.textContent || c);
    $("#kbOut").innerHTML = bad.length ? ttVerdict("bad", "فيه زرار بيكتب مرتين", `الزرار <bdi>${bad.map(escapeHtml).join("، ")}</bdi> سجّل ضغطتين ورا بعض أسرع من إن حد يدوسهم. ده غالباً سويتش تعبان. جرّب تنضّفه بهوا مضغوط، ولو فضل كده يبقى محتاج يتغير.`)
      : done.size >= 60 ? ttVerdict("ok", "الزراير اللي دوست عليها كلها شغالة", "لو فيه زرار فضل من غير نور بعد ما دوست عليه كذا مرة، يبقى هو اللي فيه المشكلة.") : "";
    if (bad.length) ttSuggest((p) => p.cat === "keyboards", "كيبوردات متوفرة لو عايز تغيّره", "keyboards");
  };
  ttOn(off, window, "keydown", (e) => {
    if (e.target.matches?.("input, textarea") || (e.ctrlKey && e.shiftKey) || (e.metaKey && !/^Meta/.test(e.code))) return;
    if (!e.code || (e.code === "Tab" && !done.size)) return; // Tab أول حاجة: سيبه للتنقل
    e.preventDefault();
    if (e.repeat) return;
    const now = performance.now();
    if (up.has(e.code) && now - up.get(e.code) < 35) { dbl.set(e.code, (dbl.get(e.code) || 0) + 1); key(e.code)?.classList.add("is-dbl"); }
    down.set(e.code, now); done.add(e.code); max = Math.max(max, down.size);
    key(e.code)?.classList.add("is-on", "is-down"); $("#kbLast").textContent = key(e.code)?.textContent || e.code;
    out();
  }, true);
  ttOn(off, window, "keyup", (e) => { down.delete(e.code); up.set(e.code, performance.now()); key(e.code)?.classList.remove("is-down"); if (e.code === "PrintScreen" && !done.has(e.code)) { done.add(e.code); key(e.code)?.classList.add("is-on"); out(); } }, true);
  ttOn(off, window, "blur", () => { down.clear(); $$("#kb .is-down").forEach((k) => k.classList.remove("is-down")); });
  $("#kbReset").addEventListener("click", (e) => { e.currentTarget.blur(); ttStop(); ttFix.hidden = true; ttStop = ttKeyboard(); });
  return () => off.forEach((f) => f());
}

// ---------- الماوس ----------
function ttMouse() {
  const off = [], n = [0, 0, 0, 0, 0], last = {}, B = ["الشمال", "العجلة", "اليمين", "الجنب (رجوع)", "الجنب (قدام)"];
  let dbl = 0, wheel = 0, stamps = [], hzBest = 0, cps = [];
  ttPanel.innerHTML = `
    <div class="ms" id="msPad" tabindex="0" aria-label="منطقة اختبار الماوس">
      <svg viewBox="0 0 220 340" aria-hidden="true"><rect x="10" y="10" width="200" height="320" rx="100" class="ms-body"/><path data-b="0" d="M107 10A97 97 0 0 0 10 110v40h97z"/><path data-b="2" d="M113 10a97 97 0 0 1 97 100v40h-97z"/><rect data-b="1" x="96" y="52" width="28" height="66" rx="14"/><rect data-b="4" x="2" y="172" width="16" height="42" rx="8"/><rect data-b="3" x="2" y="222" width="16" height="42" rx="8"/></svg>
      <div><b>دوس وحرّك الماوس هنا</b><p>جرّب الشمال واليمين والعجلة وزراير الجنب. وعشان تكشف الدبل كليك، دوس دوسات منفصلة وعلى مهلك 15 مرة.</p></div>
    </div>
    <dl class="tt-nums"><div><dt>كليك شمال</dt><dd id="ms0">0</dd></div><div><dt>كليك يمين</dt><dd id="ms2">0</dd></div><div><dt>العجلة</dt><dd id="msW">0</dd></div><div><dt>دبل كليك غريب</dt><dd id="msD">0</dd></div><div><dt>سرعة التحديث</dt><dd id="msHz" dir="ltr">—</dd></div></dl>
    <div id="msOut" aria-live="polite"></div>
    <p class="tt-note">سرعة التحديث: حرّك الماوس بسرعة في دواير. الرقم تقريبي، ومتأثر بالمتصفح وبسرعة جهازك، فممكن يطلع أقل من المكتوب على العلبة.</p>`;
  const pad = $("#msPad"), hit = (b, on) => pad.querySelector(`[data-b="${b}"]`)?.classList.toggle("is-down", on);
  const show = () => {
    $("#ms0").textContent = num(n[0]); $("#ms2").textContent = num(n[2]); $("#msW").textContent = num(wheel); $("#msD").textContent = num(dbl);
    $("#msOut").innerHTML = dbl >= 2 ? ttVerdict("bad", "الماوس بيدوس مرتين لوحده", "سجّلنا ضغطتين الفرق بينهم أقل من 70 مللي ثانية، ودي أسرع من إيد أي حد. ده عيب سويتش مشهور، وبيبوّظ السحب والتصويب في الألعاب.")
      : n[0] >= 15 && n[2] >= 1 && wheel >= 1 ? ttVerdict("ok", "الماوس شغال تمام", "الزراير والعجلة بيسجّلوا صح، ومفيش دبل كليك غريب.") : "";
    if (dbl >= 2) ttSuggest((p) => p.cat === "mice", "ماوسات متوفرة لو عايز تغيّره", "mice");
  };
  ttOn(off, pad, "pointerdown", (e) => { if (e.pointerType !== "mouse") { $("#msOut").innerHTML = ttVerdict("ask", "دي لمسة مش ماوس", "افتح الصفحة من الكمبيوتر، أو وصّل ماوس بالموبايل."); return; } });
  ttOn(off, pad, "mousedown", (e) => {
    e.preventDefault(); pad.focus({ preventScroll: true });
    const t = performance.now(), b = e.button;
    if (last[b] && t - last[b] < 70) dbl++;
    last[b] = t; n[b] = (n[b] || 0) + 1; hit(b, true); show();
  });
  ttOn(off, window, "mouseup", (e) => { if ([3, 4].includes(e.button) && pad.contains(e.target)) e.preventDefault(); hit(e.button, false); });
  ttOn(off, pad, "contextmenu", (e) => e.preventDefault());
  ttOn(off, pad, "wheel", (e) => { e.preventDefault(); wheel++; hit(1, true); setTimeout(() => hit(1, false), 90); show(); }, { passive: false });
  const ev = "onpointerrawupdate" in window ? "pointerrawupdate" : "pointermove";
  ttOn(off, pad, ev, (e) => { if (e.pointerType !== "mouse") return; const list = e.getCoalescedEvents?.() || []; (list.length ? list : [e]).forEach((x) => stamps.push(x.timeStamp)); });
  const iv = setInterval(() => {
    const t = performance.now(); stamps = stamps.filter((s) => t - s < 500);
    if (stamps.length > 25) { const span = stamps[stamps.length - 1] - stamps[0]; if (span > 250) { hzBest = Math.max(hzBest, Math.round((stamps.length - 1) / span * 1000)); const near = [125, 250, 500, 1000, 2000, 4000, 8000].reduce((a, b) => (Math.abs(b - hzBest) < Math.abs(a - hzBest) ? b : a)); $("#msHz").textContent = `~${near}Hz`; } }
  }, 250);
  return () => { clearInterval(iv); off.forEach((f) => f()); };
}

// ---------- الدراع ----------
function ttGamepad() {
  const L = ["A / ✕", "B / ○", "X / □", "Y / △", "L1", "R1", "L2", "R2", "Share", "Options", "L3", "R3", "↑", "↓", "←", "→", "Home", "Touch"];
  let raf = 0, rest = null, t0 = 0, live = false, seen = new Set(), flagged = false;
  ttPanel.innerHTML = `
    <div class="gp" id="gpWait"><svg viewBox="0 0 120 84" aria-hidden="true"><path d="M34 16h52c14 0 22 12 25 30 2 13 1 26-8 28-8 1-13-9-20-15H37c-7 6-12 16-20 15-9-2-10-15-8-28 3-18 11-30 25-30z"/></svg><b>وصّل الدراع ودوس أي زرار فيه</b><p>USB أو بلوتوث. بيشتغل مع دراع بلايستيشن وإكس بوكس وأي دراع كمبيوتر.</p></div>
    <div id="gpLive" hidden>
      <p class="gp-name" id="gpName" dir="ltr"></p>
      <div class="gp-grid"><div class="gp-sticks" dir="ltr">${["الشمال", "اليمين"].map((s, i) => `<figure><div class="gp-stick"><i id="gpS${i}"></i></div><figcaption dir="rtl">أنالوج ${s} <b id="gpT${i}" dir="ltr">0%</b></figcaption></figure>`).join("")}</div>
      <div class="gp-trig">${["L2", "R2"].map((s, i) => `<label dir="ltr"><span>${s}</span><progress id="gpR${i}" max="1" value="0"></progress></label>`).join("")}<button type="button" class="btn btn--ghost btn--sm" id="gpVib">جرّب الاهتزاز</button></div></div>
      <div class="gp-btns" id="gpBtns" dir="ltr"></div>
      <div id="gpOut" aria-live="polite"></div></div>
    <p class="tt-note">عشان تكشف الانحراف (drift): سيب الأنالوج من إيدك خالص 3 ثواني.</p>`;
  const loop = () => {
    raf = requestAnimationFrame(loop);
    const g = [...(navigator.getGamepads?.() || [])].find(Boolean);
    if (!g) { if (live) { live = false; $("#gpWait").hidden = false; $("#gpLive").hidden = true; rest = null; } return; }
    if (!live) { live = true; $("#gpWait").hidden = true; $("#gpLive").hidden = false; $("#gpName").textContent = g.id.replace(/\(.*vendor.*\)/i, "").trim() || g.id; $("#gpBtns").innerHTML = g.buttons.map((_, i) => `<span data-g="${i}">${L[i] || i + 1}</span>`).join(""); rest = null; t0 = performance.now(); }
    [[0, 1], [2, 3]].forEach(([x, y], i) => { const X = g.axes[x] || 0, Y = g.axes[y] || 0; $(`#gpS${i}`).style.transform = `translate(${X * 100}%, ${Y * 100}%)`; $(`#gpT${i}`).textContent = `${Math.round(Math.min(1, Math.hypot(X, Y)) * 100)}%`; });
    g.buttons.forEach((b, i) => { const el = $(`#gpBtns [data-g="${i}"]`); if (!el) return; el.classList.toggle("is-down", b.pressed); if (b.pressed) { seen.add(i); el.classList.add("is-on"); } });
    $("#gpR0").value = g.buttons[6]?.value || 0; $("#gpR1").value = g.buttons[7]?.value || 0;
    // الانحراف: ثابتين في نفس المكان 3 ثواني بعيد عن النص
    const now = performance.now(), pos = g.axes.slice(0, 4);
    if (!rest || pos.some((v, k) => Math.abs(v - rest.p[k]) > .03)) rest = { p: pos, t: now };
    else if (now - rest.t > 3000 && now - t0 > 1500) {
      const d = [Math.hypot(pos[0], pos[1]), Math.hypot(pos[2] || 0, pos[3] || 0)], w = Math.max(...d), side = d[0] >= d[1] ? "الشمال" : "اليمين";
      const v = w > .15 ? "bad" : w > .08 ? "ask" : "ok";
      if ($("#gpOut").dataset.v !== v + side) {
        $("#gpOut").dataset.v = v + side;
        $("#gpOut").innerHTML = v === "ok" ? ttVerdict("ok", "مفيش انحراف", `الأنالوج بيرجع للنص مظبوط (${Math.round(w * 100)}%).`) : ttVerdict(v, v === "bad" ? `الأنالوج ${side} بينحرف` : `انحراف بسيط في الأنالوج ${side}`, `واقف على ${Math.round(w * 100)}% وإنت سايبه. ${v === "bad" ? "ده اللي بيخلّي الشخصية تمشي لوحدها. جرّب تزوّد الـ Deadzone من إعدادات اللعبة، ولو فضل يبقى الأنالوج خلص." : "عادي في دراعات مستعملة، وتقدر تخفيه بالـ Deadzone من إعدادات اللعبة."}`);
      }
      if (v === "bad" && !flagged) { flagged = true; ttSuggest((p) => p.cat === "controllers", "دراعات متوفرة، ومنها Hall Effect اللي مابينحرفش بسهولة", "controllers"); }
    }
  };
  $("#gpVib").addEventListener("click", () => { const g = [...(navigator.getGamepads?.() || [])].find(Boolean), a = g?.vibrationActuator; if (a?.playEffect) a.playEffect("dual-rumble", { duration: 600, strongMagnitude: 1, weakMagnitude: 1 }).catch(() => {}); else toast("المتصفح أو الدراع مابيدعمش الاهتزاز هنا"); });
  loop();
  return () => cancelAnimationFrame(raf);
}

// ---------- المايك والسماعة ----------
function ttAudio() {
  let ctx = null, stream = null, raf = 0, rec = null, timer = 0, url = "";
  ttPanel.innerHTML = `
    <div class="au"><section><h2>السماعة</h2><p>البس السماعة ودوس، واسمع الصوت جاي منين.</p>
      <div class="au-lr"><button type="button" data-au="1">يمين</button><button type="button" data-au="0">الاتنين</button><button type="button" data-au="-1">شمال</button></div>
      <button type="button" class="btn btn--ghost btn--sm" id="auSweep">جرّب من البيس للحاد</button><p class="tt-note" id="auHz" dir="ltr" aria-live="off"></p></section>
    <section><h2>المايك</h2><p id="auHint">المتصفح هيطلب إذن المايك. الصوت بيفضل على جهازك ومابيتبعتش لحد.</p>
      <div class="au-meter" aria-hidden="true">${"<i></i>".repeat(24)}</div>
      <div class="ask-act"><button type="button" class="btn btn--primary btn--sm" id="auMic">شغّل المايك</button><button type="button" class="btn btn--ghost btn--sm" id="auRec" hidden>سجّل 4 ثواني واسمع نفسك</button></div>
      <audio id="auPlay" controls hidden></audio><div id="auOut" aria-live="polite"></div></section></div>`;
  const AC = () => { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); return ctx; };
  const tone = (pan, f0, f1, d) => {
    const c = AC(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime, p = c.createStereoPanner ? c.createStereoPanner() : null;
    o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .03); g.gain.setValueAtTime(.22, t + d - .06); g.gain.linearRampToValueAtTime(0, t + d);
    if (p) { p.pan.value = pan; o.connect(g).connect(p).connect(c.destination); } else o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + d);
  };
  ttPanel.querySelector(".au-lr").addEventListener("click", (e) => { const b = e.target.closest("[data-au]"); if (!b) return; tone(+b.dataset.au, 440, 0, .5); setTimeout(() => ctx && tone(+b.dataset.au, 660, 0, .5), 520); b.classList.add("is-on"); setTimeout(() => b.classList.remove("is-on"), 1050); });
  $("#auSweep").addEventListener("click", () => { clearInterval(timer); const d = 6, t0 = performance.now(); tone(0, 40, 14000, d); timer = setInterval(() => { const u = (performance.now() - t0) / 1000 / d; if (u >= 1) { clearInterval(timer); $("#auHz").textContent = ""; return; } $("#auHz").textContent = `${Math.round(40 * (14000 / 40) ** u)} Hz`; }, 60); });
  const bars = ttPanel.querySelectorAll(".au-meter i");
  $("#auMic").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    if (!navigator.mediaDevices?.getUserMedia) return ($("#auOut").innerHTML = ttVerdict("ask", "المتصفح ده مابيدعمش المايك", "افتح الصفحة من كروم أو سفاري. متصفح تيك توك وإنستجرام غالباً بيمنعوه."));
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
    catch (err) { $("#auOut").innerHTML = err.name === "NotFoundError" ? ttVerdict("bad", "الجهاز مش شايف مايك خالص", "اتأكد إن الفيشة داخلة في مدخل المايك، أو إن السماعة متوصلة كـ Headset مش كـ Headphones بس.") : ttVerdict("ask", "الإذن مرفوض", "افتح القفل جنب اللينك فوق، واسمح بالمايك، وجرّب تاني."); return; }
    if (!btn.isConnected) return stream.getTracks().forEach((t) => t.stop()); // العميل غيّر الاختبار وهو مستني الإذن
    btn.hidden = true; $("#auRec").hidden = !window.MediaRecorder; $("#auHint").textContent = `اتكلم عادي. المايك: ${stream.getAudioTracks()[0]?.label || "الافتراضي"}`;
    const an = AC().createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(stream).connect(an);
    const buf = new Float32Array(an.fftSize); let peak = 0, heard = 0; const t0 = performance.now();
    const loop = () => {
      raf = requestAnimationFrame(loop); an.getFloatTimeDomainData(buf);
      const rms = Math.sqrt(buf.reduce((s, v) => s + v * v, 0) / buf.length), lv = Math.min(1, Math.max(0, (20 * Math.log10(rms + 1e-6) + 60) / 50));
      peak = Math.max(peak * .96, lv); bars.forEach((b, i) => b.classList.toggle("is-on", i < peak * bars.length));
      if (lv > .35) heard++;
      const v = heard > 25 ? "ok" : performance.now() - t0 > 7000 && heard < 3 ? "bad" : "";
      if (v && $("#auOut").dataset.v !== v) { $("#auOut").dataset.v = v; $("#auOut").innerHTML = v === "ok" ? ttVerdict("ok", "المايك شغال", "صوتك واصل واضح. سجّل واسمع نفسك عشان تحكم على النقاء.") : ttVerdict("bad", "المايك مش بيلقط صوت", "اتأكد إن زرار الكتم في السماعة مفتوح، وإن المايك المختار في ويندوز هو الصح."); if (v === "bad") ttSuggest((p) => p.cat === "audio" || /^مايك/.test(p.name), "سماعات بمايك متوفرة لو المايك خلص", "audio"); }
    };
    loop();
  });
  $("#auRec").addEventListener("click", (e) => {
    const b = e.currentTarget, ch = []; rec = new MediaRecorder(stream); b.disabled = true; b.textContent = "بيسجّل…";
    rec.ondataavailable = (x) => ch.push(x.data);
    rec.onstop = () => { if (!b.isConnected) return; URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob(ch, { type: rec.mimeType })); const a = $("#auPlay"); a.src = url; a.hidden = false; a.play().catch(() => {}); b.disabled = false; b.textContent = "سجّل تاني"; };
    rec.start(); setTimeout(() => rec.state === "recording" && rec.stop(), 4000);
  });
  return () => { cancelAnimationFrame(raf); clearInterval(timer); if (rec?.state === "recording") rec.stop(); stream?.getTracks().forEach((t) => t.stop()); ctx?.close(); URL.revokeObjectURL(url); };
}

const TT = { keyboard: ttKeyboard, mouse: ttMouse, gamepad: ttGamepad, audio: ttAudio };
function ttOpen(k, focus) {
  ttStop(); ttFix.hidden = true; ttFix.innerHTML = "";
  $$("#ttTabs [data-tt]").forEach((b) => { const on = b.dataset.tt === k; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
  ttPanel.setAttribute("aria-labelledby", `tab-${k}`);
  ttStop = TT[k]();
  if (typeof gtag === "function") gtag("event", "device_test", { test: k });
}
$("#ttTabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tt]"); if (b) { history.replaceState(null, "", `#${b.dataset.tt}`); b.blur(); ttOpen(b.dataset.tt); } });
$("#ttTabs").addEventListener("keydown", (e) => { if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return; e.preventDefault(); e.stopPropagation(); const ks = Object.keys(TT), i = ks.indexOf(e.target.dataset.tt); const k = ks[(i + (e.key === "ArrowLeft" ? 1 : -1) + ks.length) % ks.length]; history.replaceState(null, "", `#${k}`); ttOpen(k, true); });
addEventListener("hashchange", () => { const k = location.hash.slice(1); if (TT[k]) ttOpen(k); });
addEventListener("pagehide", () => ttStop());
ttOpen(TT[location.hash.slice(1)] ? location.hash.slice(1) : "keyboard");
