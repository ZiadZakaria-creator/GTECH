// ============ اختبار سرعة الكتابة (typing.html) ============
// كل حاجة على جهاز اللاعب: مفيش نتيجة بتتبعت لحد. لينك التحدي فيه الرقم بس (?vs=).
(() => {
  const TEXTS = {
    ar: ["صاحبي قال هيلعب جيم واحد بس والساعة دلوقتي بقت أربعة الفجر", "القهوة بردت وأنا لسه بحاول أكسب آخر جولة في اليوم", "أول ما فتحت الشباك لقيت القطة نايمة على الكيبورد", "الدنيا زحمة على الدائري والسواق مشغل أغاني قديمة", "نفسي مرة واحدة ألاقي الشاحن في المكان اللي سبته فيه", "أمي بتنادي عليا للأكل وأنا في نص الماتش", "الماوس الجديد وصل النهارده ومش عارف أنام من الفرحة", "كل ما أقول هنام بدري ألاقي حلقة جديدة نزلت", "المكتب بقى مرتب لمدة ساعة وبعدها رجع زي الأول", "الجو النهارده حلو وينفع نقعد على النيل ونشرب شاي", "أخويا الصغير كسب عليا وبيحكي للعيلة كلها", "الامتحان بكرة وأنا لسه بكتب جدول المذاكرة", "السماعة وقعت مني في المترو ولحقتها قبل الباب ما يقفل", "بدأت أتعلم أكتب من غير ما أبص على الحروف", "الراجل بتاع الكشري حفظ طلبي من كتر ما بروح", "النت فصل في أهم لحظة وكل الفريق بيسأل أنا فين", "حطيت المنبه خمس مرات وبرضه صحيت متأخر", "الشغل من البيت حلو لحد ما الجيران يبدأوا تكسير", "اشتريت نبات صغير للمكتب وسميته باسم اللعبة المفضلة", "جدتي بتبعت صباح الخير كل يوم قبل ما الشمس تطلع", "المصعد عطلان وأنا ساكن في الدور السابع", "لقيت خمسين جنيه في جيب الجاكيت من السنة اللي فاتت", "كل الناس بتتكلم في نفس الوقت ومحدش سامع حد", "الفيلم كان طويل بس النهاية تستاهل الانتظار", "نزلت أجيب عيش ورجعت بشنطة كاملة من غير العيش", "المدرب قال آخر عدة وبعدها عد عشرة كمان", "الصورة طلعت حلوة رغم إن محدش كان مستعد", "بحب ريحة المطر على التراب في أول الشتا", "صاحب المحل قال السعر ده عشانك إنت بس", "وصلت بدري لأول مرة في حياتي ولقيت المكان مقفول", "حاولت أصلح الحنفية ودلوقتي عندي حمام سباحة", "الكورة دخلت بيت الجيران ومحدش عايز يروح يجيبها", "لو كل يوم كتبت دقيقة واحدة هتلاقي الفرق بعد شهر", "السلك اتلخبط لوحده في الدرج ومحدش عارف إزاي"],
    en: ["my friend said one more game and now the sun is coming up", "the coffee went cold while i was trying to win the last round", "every time i clean my desk it stays that way for an hour", "the new mouse arrived today and i can not wait to try it", "she types without looking and it still feels like magic", "the train was late so i listened to the same song five times", "practice for a few minutes every day and you will see the change", "my little brother won the match and told the whole family", "the internet went down at the worst possible moment", "there is always one cable that nobody knows what it does", "we walked along the river and talked about nothing at all", "the cat decided that the keyboard is the best place to sleep", "i set five alarms and still woke up late this morning", "good tools do not make you faster but they make it more fun", "the last page of the book was better than the first", "they built the whole setup in one night with music and pizza", "he found some money in an old jacket and bought lunch", "keep your eyes on the screen and let your hands learn"],
  };
  // ترتيب كيبورد العربي (101) على أماكن الزراير الحقيقية: [كود الزرار، عربي، إنجليزي]
  const ROWS = [
    "KeyQ ض q,KeyW ص w,KeyE ث e,KeyR ق r,KeyT ف t,KeyY غ y,KeyU ع u,KeyI ه i,KeyO خ o,KeyP ح p,BracketLeft ج [,BracketRight د ]",
    "KeyA ش a,KeyS س s,KeyD ي d,KeyF ب f,KeyG ل g,KeyH ا h,KeyJ ت j,KeyK ن k,KeyL م l,Semicolon ك ;,Quote ط '",
    "KeyZ ئ z,KeyX ء x,KeyC ؤ c,KeyV ر v,KeyB لا b,KeyN ى n,KeyM ة m,Comma و ,,Period ز .,Slash ظ /",
  ].map((r) => r.split(/,(?=[A-Z])/).map((k) => k.split(" ")));
  const EXTRA = { "ذ": "Backquote", "أ": "KeyH", "إ": "KeyH", "آ": "KeyH", " ": "Space" };
  const TIERS = [[75, "👑 أسطورة الكيبورد"], [55, "⚡ إيدك أسرع من تفكيرك"], [40, "🔥 سريع"], [27, "✍️ إيدك حافظة الطريق"], [14, "🙂 ماشي الحال"], [0, "🐢 لسه بتدوّر على الحرف"]];
  const KEY = "gtech-typing";
  const input = $("#tyInput"), wordsBox = $("#tyWords"), stage = $("#tyStage"), res = $("#tyRes"), hint = $("#tyHint");
  const phone = matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches;
  const n = (x) => String(Math.round(x)); // أرقام إنجليزي عشان الشير والمقارنة
  const norm = (s) => s.toLowerCase().replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/[\u064B-\u0652\u0640]/g, "");
  const ev = (name, p) => { if (typeof gtag === "function") gtag("event", name, p); };
  const params = new URLSearchParams(location.search);
  const vs = Math.min(250, Math.max(0, parseInt(params.get("vs"), 10) || 0));
  const T = (ar, en) => (IS_EN ? en : ar);
  let lang = params.get("l") === "en" || (IS_EN && !vs) ? "en" : "ar", secs = params.get("s") === "30" ? 30 : 60;
  let words, at, t0, timer, keys, bad, okChars, okWords, missed, prev, last;

  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hist = () => store.get(KEY, {})[lang + secs] || { best: 0, list: [] };

  // ---------- الكيبورد المرسوم ----------
  const kb = $("#tyKb");
  function drawKb() {
    if (phone) { kb.hidden = true; return; }
    kb.innerHTML = ROWS.map((r) => `<div>${r.map(([c, a, e]) => `<i data-c="${c}">${escapeHtml(lang === "ar" ? a : e)}</i>`).join("")}</div>`).join("") + '<div><i data-c="Space" class="ty-sp"></i></div>';
  }
  const codeOf = (ch) => {
    if (EXTRA[ch]) return EXTRA[ch];
    for (const r of ROWS) for (const [c, a, e] of r) if ((lang === "ar" ? a : e) === ch) return c;
    return "";
  };
  function nextKey() {
    if (phone) return;
    kb.querySelectorAll(".is-next").forEach((k) => k.classList.remove("is-next"));
    const w = words[at] || "", v = input.value, right = norm(w).startsWith(norm(v));
    const c = right ? codeOf(v.length < w.length ? w[v.length] : " ") : "";
    if (c) kb.querySelector(`[data-c="${c}"]`)?.classList.add("is-next");
  }
  const press = (e, on) => { if (!phone && res.hidden) kb.querySelector(`[data-c="${e.code}"]`)?.classList.toggle("is-down", on); };
  addEventListener("keydown", (e) => press(e, true));
  addEventListener("keyup", (e) => press(e, false));

  // يجيب الجزء ده تحت الهيدر على طول، عشان الكلام والكيبورد أو النتيجة يبانوا كاملين
  const show = (el) => el.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

  // ---------- الاختبار ----------
  const stats = () => {
    const min = Math.max(1, t0 ? Math.min(secs, (performance.now() - t0) / 1000) : 1) / 60;
    const w = norm(words[at] || ""), v = norm(input.value);
    let live = 0;
    while (live < v.length && v[live] === w[live]) live++;
    return { wpm: (okChars + (v.length === live ? live : 0)) / 5 / min, acc: keys ? 100 * (keys - bad) / keys : 100 };
  };
  function paint() {
    const el = wordsBox.children[at];
    if (!el) return;
    wordsBox.querySelector(".is-now")?.classList.remove("is-now", "is-off");
    el.classList.add("is-now");
    el.classList.toggle("is-off", !norm(words[at]).startsWith(norm(input.value)));
    const line = el.offsetTop, h = el.offsetHeight;
    wordsBox.style.transform = `translateY(${-Math.max(0, line - h - (parseFloat(getComputedStyle(wordsBox).rowGap) || 0))}px)`;
    nextKey();
  }
  function tick() {
    const left = Math.max(0, secs - (performance.now() - t0) / 1000), s = stats();
    $("#tyLeft").textContent = n(Math.ceil(left));
    $("#tyWpm").textContent = n(s.wpm);
    $("#tyAcc").textContent = n(s.acc) + "%";
    if (left <= 0) finish();
  }
  function reset(focus) {
    clearInterval(timer);
    document.body.classList.remove("is-typing");
    t0 = 0; at = 0; keys = bad = okChars = okWords = 0; missed = {}; prev = "";
    words = shuffle(TEXTS[lang]).join(" ").split(" ");
    wordsBox.innerHTML = words.map((w) => `<span>${escapeHtml(w)}</span>`).join("");
    $("#tyText").dir = lang === "ar" ? "rtl" : "ltr";
    input.dir = lang === "ar" ? "rtl" : "ltr"; input.lang = lang;
    input.placeholder = lang === "ar" ? "ابدأ الكتابة هنا…" : "Start typing here…";
    input.value = ""; input.disabled = false; hint.textContent = "";
    $("#tyLeft").textContent = secs; $("#tyWpm").textContent = "0"; $("#tyAcc").textContent = "100%";
    res.hidden = true; stage.hidden = false;
    $$("#tyLang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === lang)));
    $$("#tyTime button").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.v === secs)));
    drawKb(); paint();
    if (focus) input.focus({ preventScroll: phone });
  }
  function commit(typed) {
    const w = norm(words[at]), v = norm(typed), ok = v === w;
    wordsBox.children[at].classList.add(ok ? "is-ok" : "is-bad");
    if (ok) { okChars += w.length + 1; okWords++; }
    at++;
  }
  input.addEventListener("input", () => {
    if (stage.hidden) return;
    let v = input.value;
    if (!t0) {
      if (!v.trim()) { input.value = ""; return; }
      t0 = performance.now(); timer = setInterval(tick, 200);
      input.placeholder = "";
      document.body.classList.add("is-typing");
      show(stage);
      ev("typing_start", { lang, secs });
    }
    // كل حرف جديد بيتقارن بالحرف اللي مكانه (الاقتراحات في الموبايل ممكن تكتب كذا حرف مرة واحدة)
    const w = norm(words[at] || ""), nv = norm(v.replace(/\s+$/, ""));
    for (let i = norm(prev).length; i < nv.length; i++) {
      keys++;
      if (nv[i] !== w[i]) { bad++; if (nv.slice(0, i) === w.slice(0, i) && w[i]) missed[w[i]] = (missed[w[i]] || 0) + 1; }
    }
    hint.textContent = lang === "ar" && /[a-z]/i.test(v) ? "الكيبورد على الإنجليزي. حوّله لعربي: Alt + Shift أو Windows + مسطرة."
      : lang === "en" && /[\u0600-\u06FF]/.test(v) ? "الكيبورد على العربي. حوّله لإنجليزي: Alt + Shift أو Windows + مسطرة." : "";
    if (/\s/.test(v)) {
      const parts = v.split(/\s+/), rest = parts.pop();
      parts.filter(Boolean).slice(0, 3).forEach((p) => { if (words[at]) { keys++; commit(p); } });
      input.value = v = rest;
      if (at > words.length - 30) { const more = shuffle(TEXTS[lang]).join(" ").split(" "); words.push(...more); wordsBox.insertAdjacentHTML("beforeend", more.map((x) => `<span>${escapeHtml(x)}</span>`).join("")); }
    }
    prev = v;
    paint();
  });
  ["paste", "drop"].forEach((k) => input.addEventListener(k, (e) => { e.preventDefault(); hint.textContent = "اللصق مقفول. وريني إيدك إنت."; }));
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && input.value.trim()) { input.value += " "; input.dispatchEvent(new Event("input")); }
    if (e.key === "Escape") reset(true);
  });
  $("#tyText").addEventListener("click", () => input.focus());

  // ---------- النتيجة ----------
  function finish() {
    const s = stats();
    clearInterval(timer);
    input.disabled = true; input.blur();
    document.body.classList.remove("is-typing");
    const wpm = Math.round(s.wpm), acc = Math.round(s.acc), h = hist(), record = wpm > h.best && h.list.length > 0;
    const all = store.get(KEY, {});
    if (keys > 10) { all[lang + secs] = { best: Math.max(h.best, wpm), list: [...h.list, wpm].slice(-12) }; store.set(KEY, all); }
    last = { wpm, acc };
    last.tier = TIERS.find(([v]) => wpm >= v)[1];
    stage.hidden = true; res.hidden = false;
    $("#rWpm").textContent = n(wpm);
    $("#rTier").textContent = last.tier;
    $("#rNote").textContent = record ? `رقم جديد ليك! اللي قبله كان ${h.best}.` : acc < 85 && wpm > 0 ? "إيدك سابقة عينك. بطّأ حبة، والرقم هيعلى لوحده." : h.list.length ? `أحسن رقم ليك ${Math.max(h.best, wpm)}.` : phone ? "وده على الموبايل. جرّبها على كيبورد وشوف الفرق." : "دي أول محاولة، والتانية دايماً أسرع.";
    const v = $("#rVs");
    v.hidden = !vs;
    if (vs) v.textContent = wpm > vs ? `كسبت! صاحبك عمل ${vs} وإنت ${wpm}. ابعتله الرد.` : wpm === vs ? `تعادل على ${vs}. لازم ماتش فاصل.` : `صاحبك لسه سابقك بـ ${vs - wpm}. مرة كمان؟`;
    const weak = Object.entries(missed).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => c);
    $("#rFacts").innerHTML = [["الدقة", acc + "%"], ["كلمات صح", okWords], ["حروف محتاجة تمرين", weak.length ? weak.join(" ") : "ولا حرف"]].map(([k, x]) => `<div><dt>${k}</dt><dd>${escapeHtml(String(x))}</dd></div>`).join("");
    const list = hist().list, top = Math.max(...list, 1);
    $("#rHist").hidden = list.length < 2;
    $("#rHist").innerHTML = `<h3>آخر ${list.length} محاولات ليك</h3><div>${list.map((x, i) => `<span class="${i === list.length - 1 ? "is-last" : ""}"><b>${x}</b><i style="height:${Math.max(4, 90 * x / top)}px"></i></span>`).join("")}</div>`;
    drawShop();
    show(res);
    ev("typing_result", { lang, secs, wpm, acc, phone: phone ? 1 : 0 });
  }
  // كيبوردات عليها حروف عربي (مكتوب في مواصفاتها) ومتوفرة
  function drawShop() {
    if (res.hidden) return;
    const list = shopProducts().filter((p) => p.cat === "keyboards" && inStock(p) && /عربي/.test(p.name + JSON.stringify(p.specs || {}))).sort((a, b) => a.price - b.price).filter((p, i, a) => i < (a.length > 3 ? 4 : 2));
    $("#rShop").innerHTML = list.length ? `<h3>كيبوردات ميكانيكال عليها حروف عربي</h3><div class="products">${list.map((p) => productCard(p)).join("")}</div>` : "";
  }
  ["productschange", "catalogloaded"].forEach((e) => document.addEventListener(e, drawShop));

  const duelUrl = () => `${new URL("typing.html", location.href).href}?vs=${last.wpm}&s=${secs}${lang === "en" ? "&l=en" : ""}&utm_source=duel`;
  $("#rDuel").addEventListener("click", async () => {
    const text = T(`أنا كتبت ${last.wpm} كلمة في الدقيقة ⌨️ تقدر تكسرها؟`, `I typed ${last.wpm} words per minute ⌨️ Can you beat it?`), url = duelUrl();
    ev("typing_duel", { wpm: last.wpm });
    if (navigator.share) { try { return await navigator.share({ text, url }); } catch (e) { if (e?.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); toast("لينك التحدي اتنسخ، ابعته لصاحبك"); } catch { open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, "_blank", "noopener"); }
  });
  $("#rAgain").addEventListener("click", () => reset(true));
  $("#rShare").addEventListener("click", async () => {
    const blob = await card(), file = new File([blob], "gtech-typing.png", { type: "image/png" }), text = `${T(`كتبت ${last.wpm} كلمة في الدقيقة ⌨️ تقدر تكسرها؟`, `I typed ${last.wpm} words per minute ⌨️ Can you beat it?`)}\n${duelUrl()}`;
    ev("typing_share", { wpm: last.wpm });
    try { if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], text }); } catch (e) { if (e?.name === "AbortError") return; }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast("الكارت اتحمّل، شيّره ستوري");
  });
  // كارت الشير: زراير كيبورد مكتوب عليها الرقم
  async function card() {
    const W = 1080, H = 1350, c = document.createElement("canvas");
    c.width = W; c.height = H;
    const x = c.getContext("2d");
    try { await Promise.all(["900 64px Alexandria", "700 40px Cairo"].map((f) => document.fonts.load(f, "سرعة 12"))); } catch {}
    x.fillStyle = "#1f4fe0"; x.fillRect(0, 0, W, H);
    const cap = (cx, cy, w, h, t, size, top, side, ink) => {
      x.fillStyle = "rgba(6,14,50,.28)"; x.beginPath(); x.roundRect(cx - w / 2 + 10, cy - h / 2 + 30, w, h, 40); x.fill();
      x.fillStyle = side; x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h + 14, 40); x.fill();
      x.fillStyle = top; x.beginPath(); x.roundRect(cx - w / 2 + 18, cy - h / 2 + 10, w - 36, h - 36, 30); x.fill();
      x.fillStyle = ink; x.font = `900 ${size}px Alexandria, Cairo, sans-serif`; x.textBaseline = "alphabetic";
      const m = x.measureText(t); x.fillText(t, cx, cy - 8 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    };
    x.textAlign = "center"; x.direction = T("rtl", "ltr");
    x.fillStyle = "#fff"; x.font = "900 66px Alexandria, Cairo, sans-serif"; x.fillText(T("بكتب كام كلمة", "How many words"), W / 2, 160); x.fillText(T("في الدقيقة؟", "per minute?"), W / 2, 262);
    const d = String(last.wpm), w = 260, gap = 24, x0 = W / 2 - ((d.length - 1) * (w + gap)) / 2;
    [...d].forEach((ch, i) => cap(x0 + i * (w + gap), 520, w, 300, ch, 190, "#ffffff", "#c9d4f3", "#101a33"));
    x.fillStyle = "#ffd23f"; x.font = "900 60px Alexandria, Cairo, sans-serif"; x.fillText(tr(last.tier), W / 2, 820);
    x.fillStyle = "#fff"; x.font = "700 42px Cairo, sans-serif"; x.fillText(T(`دقة ${last.acc}%، ${secs === 60 ? "في دقيقة" : "في 30 ثانية"}${phone ? "، على الموبايل" : ""}`, `${last.acc}% accuracy, ${secs} seconds${phone ? ", on a phone" : ""}`), W / 2, 905);
    cap(W / 2, 1070, 760, 150, T("تقدر تكسرها؟", "Can you beat it?"), 62, "#ffd23f", "#c9981d", "#1a1307");
    x.direction = "ltr"; x.fillStyle = "#fff"; x.font = "800 44px Cairo, sans-serif"; x.fillText("gtechmasr.com/typing.html", W / 2, 1255);
    return new Promise((ok) => c.toBlob(ok, "image/png"));
  }

  $("#tyLang").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { lang = b.dataset.v; reset(true); } });
  $("#tyTime").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { secs = +b.dataset.v; reset(true); } });
  if (vs) { const v = $("#tyVs"); v.hidden = false; v.textContent = `صاحبك كتب ${vs} كلمة في الدقيقة. وريه مين الأسرع.`; }
  addEventListener("resize", () => { if (!stage.hidden) paint(); });
  reset(!phone);
  document.fonts?.ready.then(() => { if (!t0 && !stage.hidden) paint(); });
})();
