// ============ GTECH Arena ============
// 3 تحديات: سرعة الكليك (5 ثواني)، رد الفعل (5 محاولات)، التصويب (20 هدف).
// أحسن رقم بيتحفظ في المتصفح بس (localStorage) — مفيش قراءة ولا كتابة في Firestore.
// الماوسات المقترحة من catalog.json (نسخة ثابتة بتتحدّث مع كل نشر) والصور من p/img/map.json.

const BEST_KEY = "gtech-arena-best";
const en = (n, d = 0) => Number(n).toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const GAMES = {
  cps: { title: "🖱️ سرعة الكليك", test: "CLICK SPEED", unit: "كليك/ثانية", better: "high", dec: 1,
    tiers: [[11, "👑 أسطورة الكليك"], [9, "⚡ ماكينة كليك"], [7, "🔥 إيد سريعة"], [5, "🙂 إيد كويسة"], [0, "🐢 لسه بتسخّن"]] },
  react: { title: "⚡ رد الفعل", test: "REACTION TIME", unit: "ms", better: "low", dec: 0,
    tiers: [[190, "👑 رد فعل برو"], [230, "⚡ سريع جداً"], [280, "🔥 سريع"], [350, "🙂 عادي"], [1e9, "🐢 محتاج قهوة"]] },
  aim: { title: "🎯 التصويب", test: "AIM TRAINER", unit: "ms / هدف", better: "low", dec: 0,
    tiers: [[420, "👑 قنّاص"], [550, "⚡ تصويب محترف"], [700, "🔥 تصويب كويس"], [900, "🙂 بيتمرّن"], [1e9, "🐢 الأهداف بتهرب منك"]] },
};
const tierOf = (g, v) => GAMES[g].tiers.find(([t]) => (GAMES[g].better === "high" ? v >= t : v <= t))[1];
const bests = () => store.get(BEST_KEY, {});
const isBetter = (g, v, old) => old == null || (GAMES[g].better === "high" ? v > old : v < old);
const ev = (name, params) => { try { if (typeof gtag === "function") gtag("event", name, params); } catch {} };

const stage = $("#stage");
let current = null;   // اللعبة الحالية
let cleanup = () => {};
let last = null;      // آخر نتيجة { g, v, extra }

function show(id) {
  for (const s of ["hero", "play", "result"]) $("#" + s).hidden = s !== id;
  scrollTo({ top: 0, behavior: "smooth" });
}
function renderBests() {
  const b = bests();
  for (const g of Object.keys(GAMES)) {
    const el = $("#best-" + g);
    if (el) el.textContent = b[g] != null ? `أحسن رقم ليك: ${en(b[g], GAMES[g].dec)} ${GAMES[g].unit}` : "";
  }
}
function setStage(cls, html) {
  stage.className = "ar-stage " + cls;
  stage.innerHTML = html;
}
const msg = (big, small = "") => `<div class="ar-stage__msg"><b>${big}</b>${small ? `<small>${small}</small>` : ""}</div>`;

function start(g) {
  cleanup();
  current = g;
  $("#gTitle").textContent = GAMES[g].title;
  $("#gStat").textContent = "";
  show("play");
  ev("arena_start", { game: g });
  ({ cps: playCps, react: playReact, aim: playAim })[g]();
}

// ---------- سرعة الكليك ----------
function playCps() {
  const DUR = 5000;
  let clicks = 0, t0 = 0, timer = 0, done = false;
  setStage("ar-stage--cps", msg("دوس هنا عشان تبدأ", "عندك 5 ثواني… اضغط بأسرع ما تقدر"));
  const tick = () => {
    const left = Math.max(0, DUR - (performance.now() - t0));
    $("#gStat").textContent = (left / 1000).toFixed(1) + "s";
    if (left <= 0) return finish();
    timer = requestAnimationFrame(tick);
  };
  const finish = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(timer);
    stage.removeEventListener("pointerdown", onDown);
    setTimeout(() => result("cps", clicks / (DUR / 1000), `${clicks} كليك في 5 ثواني`), 350);
  };
  const onDown = (e) => {
    e.preventDefault();
    if (done) return;
    if (!t0) { t0 = performance.now(); timer = requestAnimationFrame(tick); }
    clicks++;
    stage.innerHTML = `<div class="ar-stage__msg"><span class="ar-stage__big">${clicks}</span><small>كمّل!</small></div>`;
    stage.classList.add("hit");
    setTimeout(() => stage.classList.remove("hit"), 60);
  };
  stage.addEventListener("pointerdown", onDown);
  cleanup = () => { done = true; cancelAnimationFrame(timer); stage.removeEventListener("pointerdown", onDown); };
}

// ---------- رد الفعل ----------
function playReact() {
  const ROUNDS = 5;
  const times = [];
  let state = "idle", goAt = 0, wait = 0;
  const intro = () => { state = "idle"; setStage("ar-stage--wait", msg("دوس عشان تبدأ", `${ROUNDS} محاولات · استنى لما الشاشة تخضرّ وبعدين دوس على طول`)); };
  const arm = () => {
    state = "wait";
    setStage("ar-stage--wait", msg("استنى…", "لما تخضرّ دوس"));
    wait = setTimeout(() => { state = "go"; goAt = performance.now(); setStage("ar-stage--go", msg("دوس دلوقتي!")); }, 1200 + Math.random() * 2600);
  };
  const onDown = (e) => {
    e.preventDefault();
    if (state === "idle" || state === "early" || state === "shown") return arm();
    if (state === "wait") {
      clearTimeout(wait);
      state = "early";
      return setStage("ar-stage--early", msg("بدري! 😅", "استنى لحد ما تخضرّ · دوس عشان تعيد المحاولة"));
    }
    if (state === "go") {
      const ms = performance.now() - goAt;
      times.push(ms);
      $("#gStat").textContent = `${times.length}/${ROUNDS}`;
      if (times.length >= ROUNDS) {
        state = "done";
        stage.removeEventListener("pointerdown", onDown);
        const avg = times.reduce((a, b) => a + b, 0) / times.length;
        setStage("ar-stage--wait", msg(`${en(ms)} ms`, "خلصت!"));
        return setTimeout(() => result("react", avg, `متوسط ${ROUNDS} محاولات · أسرع واحدة ${en(Math.min(...times))} ms`), 600);
      }
      state = "shown";
      setStage("ar-stage--wait", `<div class="ar-stage__msg"><span class="ar-stage__big">${en(ms)}</span><small>ms · دوس للمحاولة الجاية</small></div>`);
    }
  };
  intro();
  stage.addEventListener("pointerdown", onDown);
  cleanup = () => { clearTimeout(wait); stage.removeEventListener("pointerdown", onDown); };
}

// ---------- التصويب ----------
function playAim() {
  const TARGETS = 20;
  let hits = 0, misses = 0, t0 = 0, timer = 0, done = false;
  setStage("ar-stage--aim", msg("اضرب الهدف عشان تبدأ", `${TARGETS} هدف · الوقت بيبدأ من أول هدف`));
  const place = () => {
    const r = stage.getBoundingClientRect();
    const pad = 44;
    const x = pad + Math.random() * Math.max(1, r.width - pad * 2);
    const y = pad + Math.random() * Math.max(1, r.height - pad * 2);
    stage.querySelector(".ar-target")?.remove();
    stage.insertAdjacentHTML("beforeend", `<button class="ar-target" aria-label="هدف" style="left:${x}px;top:${y}px"></button>`);
  };
  const tick = () => { $("#gStat").textContent = ((performance.now() - t0) / 1000).toFixed(1) + "s"; timer = requestAnimationFrame(tick); };
  const onDown = (e) => {
    e.preventDefault();
    if (done) return;
    if (e.target.classList.contains("ar-target")) {
      if (!t0) { t0 = performance.now(); stage.querySelector(".ar-stage__msg")?.remove(); timer = requestAnimationFrame(tick); }
      else hits++;
      if (hits >= TARGETS) {
        done = true;
        cancelAnimationFrame(timer);
        stage.removeEventListener("pointerdown", onDown);
        const total = performance.now() - t0;
        const acc = Math.round((hits / (hits + misses)) * 100);
        // كل ضربة غلط بتزوّد 100ms على المتوسط عشان الرقم يحسب الدقة كمان
        const score = (total + misses * 100 * 1) / TARGETS;
        stage.querySelector(".ar-target")?.remove();
        return setTimeout(() => result("aim", score, `${(total / 1000).toFixed(2)} ثانية · الدقة ${acc}%`), 300);
      }
      $("#gStat").textContent = `${hits}/${TARGETS}`;
      place();
    } else if (t0) {
      misses++;
      const r = stage.getBoundingClientRect();
      stage.insertAdjacentHTML("beforeend", `<i class="ar-miss" style="left:${e.clientX - r.left}px;top:${e.clientY - r.top}px"></i>`);
      setTimeout(() => stage.querySelector(".ar-miss")?.remove(), 500);
    }
  };
  place();
  stage.addEventListener("pointerdown", onDown);
  cleanup = () => { done = true; cancelAnimationFrame(timer); stage.removeEventListener("pointerdown", onDown); };
}

// ---------- النتيجة ----------
function result(g, v, extra) {
  cleanup();
  cleanup = () => {};
  const G = GAMES[g];
  const b = bests();
  const record = isBetter(g, v, b[g]);
  if (record) { b[g] = Number(v.toFixed(G.dec)); store.set(BEST_KEY, b); }
  last = { g, v, extra };
  $("#rTest").textContent = G.test;
  $("#rScore").textContent = en(v, G.dec);
  $("#rUnit").textContent = G.unit;
  $("#rTier").textContent = tierOf(g, v);
  $("#rNote").textContent = `${extra}${record && b[g] != null ? " · 🏆 رقم جديد ليك!" : ` · أحسن رقم ليك ${en(b[g], G.dec)}`}`;
  renderBests();
  show("result");
  ev("arena_result", { game: g, score: Math.round(v * 10) / 10 });
  showReco();
}

// ---------- كارت المشاركة ----------
async function shareCard() {
  if (!last) return;
  const { g, v, extra } = last;
  const G = GAMES[g];
  const W = 1080, H = 1350;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d");
  try { await Promise.all(["900 120px Outfit", "900 64px Alexandria", "700 36px Alexandria"].map((f) => document.fonts.load(f))); } catch {}
  const bg = x.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#0A1430"); bg.addColorStop(1, "#05070F");
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const glow = x.createRadialGradient(W / 2, 560, 40, W / 2, 560, 620);
  glow.addColorStop(0, "rgba(10,132,255,.45)"); glow.addColorStop(1, "rgba(10,132,255,0)");
  x.fillStyle = glow; x.fillRect(0, 0, W, H);
  x.strokeStyle = "rgba(59,155,255,.08)"; x.lineWidth = 1;
  for (let i = 0; i < W; i += 54) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
  for (let i = 0; i < H; i += 54) { x.beginPath(); x.moveTo(0, i); x.lineTo(W, i); x.stroke(); }
  const logo = await new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = "icons/icon-192.png"; });
  if (logo) x.drawImage(logo, W / 2 - 150, 90, 64, 64);
  x.textAlign = "left"; x.fillStyle = "#fff"; x.font = "800 40px Outfit, sans-serif";
  x.fillText("GTECH MASR", W / 2 - 70, 136);
  x.textAlign = "center";
  x.fillStyle = "#3B9BFF"; x.font = "800 34px Outfit, sans-serif"; x.fillText("GTECH ARENA · " + G.test, W / 2, 270);
  const sg = x.createLinearGradient(200, 0, 880, 0);
  sg.addColorStop(0, "#00D4FF"); sg.addColorStop(.5, "#3B9BFF"); sg.addColorStop(1, "#7C5CFF");
  x.fillStyle = sg; x.font = "900 230px Outfit, sans-serif"; x.fillText(en(v, G.dec), W / 2, 560);
  x.fillStyle = "#AFC3E8"; x.font = "800 50px Alexandria, sans-serif"; x.direction = "rtl"; x.fillText(G.unit, W / 2, 650);
  x.fillStyle = "#fff"; x.font = "900 76px Alexandria, sans-serif"; x.fillText(tierOf(g, v), W / 2, 790);
  x.fillStyle = "#AFC3E8"; x.font = "700 36px Alexandria, sans-serif"; x.fillText(extra, W / 2, 860);
  x.fillStyle = "#FFC24A"; x.font = "900 64px Alexandria, sans-serif"; x.fillText("1v1 في الـ Arena؟ 🔥", W / 2, 1040);
  x.fillStyle = "#fff"; x.font = "800 44px Outfit, sans-serif"; x.direction = "ltr"; x.fillText("gtechmasr.com/arena.html", W / 2, 1130);
  const blob = await new Promise((ok) => c.toBlob(ok, "image/png"));
  const file = new File([blob], `gtech-arena-${g}.png`, { type: "image/png" });
  const text = `${tierOf(g, v)} — ${en(v, G.dec)} ${G.unit} في GTECH Arena 🎮 1v1؟ ورّيني رقمك 🔥`;
  const url = new URL("arena.html", location.href).href + "?utm_source=share";
  ev("arena_share", { game: g });
  try {
    if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], text: `${text}\n${url}` });
    if (navigator.share) return await navigator.share({ text, url });
  } catch (err) { if (err?.name === "AbortError") return; }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast("📥 الكارت اتحمّل… شيّره ستوري وتحدّى صحابك");
}

// ---------- ماوسات من المتجر ----------
let recoJob = null;
function showReco() {
  recoJob ||= Promise.all([
    fetch("catalog.json", { cache: "no-cache" }).then((r) => r.json()),
    fetch("p/img/map.json", { cache: "no-cache" }).then((r) => r.json()).catch(() => ({})),
    fetch("p/views.json", { cache: "no-cache" }).then((r) => r.json()).catch(() => ({})),
  ]).then(([cat, map, views]) => {
    const src = (p) => {
      const s = (p.images || [])[0] || "";
      if (s.startsWith("fs:")) { const f = map[s.slice(3)]; return f ? "p/img/" + f : ""; }
      return /^(https?:\/\/|images\/)/.test(s) ? s : "";
    };
    return (cat.items || [])
      .filter((p) => p.cat === "mice" && p.active !== false && (p.stock ?? 0) > 0 && p.price > 0 && src(p))
      .sort((a, b) => (views[b.id] || 0) - (views[a.id] || 0))
      .slice(0, 3)
      .map((p) => ({ id: p.id, name: p.name, price: p.price, img: src(p) }));
  }).catch(() => []);
  recoJob.then((list) => {
    if (!list.length) return;
    $("#recoList").innerHTML = list.map((p) => `<a class="ar-mouse" href="p/${p.id}.html?utm_source=arena">
      <img src="${escapeHtml(p.img)}" alt="${escapeHtml(p.name)}" loading="lazy" />
      <span>${escapeHtml(p.name)}</span><b>${fmt(p.price)}</b></a>`).join("");
    $("#reco").hidden = false;
  });
}

// ---------- الأزرار ----------
$$(".ar-card").forEach((b) => b.addEventListener("click", () => start(b.dataset.game)));
$("#quit").addEventListener("click", () => { cleanup(); cleanup = () => {}; renderBests(); show("hero"); });
$("#again").addEventListener("click", () => start(current));
$("#other").addEventListener("click", () => { renderBests(); show("hero"); });
$("#share").addEventListener("click", shareCard);
renderBests();
const q = new URLSearchParams(location.search).get("game");
if (GAMES[q]) start(q);
