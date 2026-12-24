// ============ «يركب عندي؟» ============
// بيشتغل في مكانين: صفحة fit.html (كل الهاردات)، وصندوق صغير في صفحة أي هارد أو مازربورد.
// الحكم 3 حالات: yes يركب، ask يركب بشرط أو محتاج نتأكد، no مايركبش (ومعاه السبب والبديل).
const FIT_KEY = "gtech-fit"; // آخر جهاز اختاره العميل على الجهاز ده

const FIT_KINDS = [["laptop", "لابتوب"], ["desktop", "كمبيوتر"], ["ps5", "PS5"], ["ps4", "PS4"], ["xbox", "Xbox"]];
const FIT_DESK = [["m2", "البوردة فيها مدخل M.2 بيدعم NVMe"], ["nom2", "مفيش مدخل M.2"], ["idk", "مش عارف"]];
const FIT_CPU = [["i1214", "إنتل جيل 12"], ["i1314", "إنتل جيل 13 أو 14"], ["iold", "إنتل جيل 11 أو أقدم"], ["amd", "AMD رايزن"], ["none", "لسه ماشتريتش"]];

// نوع المنتج من مواصفاته: خارجي USB، أو SATA 2.5، أو NVMe بجيله وسرعته
function fitProduct(p) {
  if (FIT_BOARDS[p.id]) return { t: "board", ram: FIT_BOARDS[p.id], cpu: p.id === 115 };
  if (p.cat !== "storage") return null;
  const con = `${p.specs?.["التوصيل"] || ""} ${p.specs?.["النوع"] || ""}`;
  if (/خارجي/.test(con)) return { t: "usb" };
  if (/NVMe/i.test(con)) return { t: "nvme", gen: Number(con.match(/PCIe\s*(\d)/i)?.[1]) || 3, read: Number(String(p.specs?.["سرعة القراءة"] || "").match(/\d{3,5}/)?.[0]) || 0 };
  if (/SATA/i.test(con)) return { t: "sata" };
  return null;
}

// d = { kind, i (رقم اللابتوب), desk, cpu, ram }  ←  { v, title, text }
function fitCheck(p, d) {
  const f = fitProduct(p);
  if (!f || !d) return null;
  const V = (v, title, text) => ({ v, title, text });
  if (f.t === "board") return fitBoard(f, d, V);
  if (f.t === "usb") {
    if (d.kind === "ps5") return V("ask", "يشتغل، بس اعرف حدوده", "بتشغّل عليه ألعاب PS4 مباشرة. ألعاب PS5 بتتخزن عليه بس، ولازم تنقلها للجهاز عشان تلعبها.");
    if (d.kind === "xbox") return V("ask", "يشتغل، بس اعرف حدوده", "ألعاب Xbox One بتشتغل من عليه. ألعاب Series X|S المحسّنة بتتخزن عليه بس، وتنقلها للجهاز عشان تلعبها.");
    if (d.kind === "ps4") return V("yes", "يشتغل", "بتوصّله USB وتخزّن وتشغّل عليه ألعاب PS4 مباشرة. الجهاز بيعمله فورمات أول مرة، فانقل ملفاتك الأول.");
    return V("yes", "يشتغل", "بيتوصل USB من غير ما تفك الجهاز.");
  }
  if (d.kind === "xbox") return V("no", "مايركبش", "Xbox مابيقبلش SSD داخلي عادي. الأنسب ليك هارد خارجي USB.");
  if (d.kind === "ps5") {
    if (f.t === "sata") return V("no", "مايركبش", "مدخل PS5 بيقبل NVMe الجيل الرابع بس. دور على SSD من نوع M.2 PCIe 4.0.");
    if (f.gen < 4) return V("no", "مايركبش", "ده PCIe 3.0، وسوني طالبة الجيل الرابع (PCIe 4.0).");
    return f.read >= 5500
      ? V("ask", "يركب، ومحتاج هيت سينك", `جيل رابع وسرعته لحد ${f.read} ميجا في الثانية، وسوني بتنصح بـ 5500 أو أكتر. لازم تركّب معاه هيت سينك (مش جاي معاه).`)
      : V("ask", "كلمنا قبل ما تطلب", "جيل رابع، بس سرعته أقل من الـ 5500 اللي سوني بتنصح بيها.");
  }
  if (d.kind === "ps4") return f.t === "sata"
    ? V("yes", "يركب مكان الهارد الأصلي", "مقاسه 2.5 بوصة وسُمكه 7 مم (الحد في PS4 هو 9.5 مم). هتحتاج تنزّل سوفتوير الجهاز من جديد على فلاشة.")
    : V("no", "مايركبش", "PS4 مفيهوش مدخل M.2. الأنسب ليك SSD من نوع SATA 2.5 بوصة، أو هارد خارجي.");
  if (d.kind === "desktop") {
    if (f.t === "sata") return V("yes", "يركب", "أي كمبيوتر فيه مدخل SATA. اتأكد إن عندك كابل SATA وسلك باور فاضي من الباور سبلاي.");
    if (d.desk === "m2") return V("yes", "يركب", f.gen > 3 ? "لو مدخل البوردة جيل تالت هيشتغل عادي، بس بسرعة الجيل التالت." : "هيشتغل على مدخل جيل تالت أو رابع.");
    if (d.desk === "nom2") return V("no", "مايركبش", "محتاج مدخل M.2 في البوردة. الأنسب ليك SSD من نوع SATA 2.5 بوصة.");
    if (d.desk === "idk") return V("ask", "محتاجين نعرف البوردة", "ابعتلنا موديل البوردة ونقولك في دقيقة.");
    return null;
  }
  const L = FIT_LAPTOPS[d.i];
  if (d.kind !== "laptop" || !L) return null;
  if (f.t === "sata") {
    if (L.bay === true) return V("yes", "يركب", "جهازك فيه مكان هارد 2.5 بوصة.");
    if (L.bay === false) return V("no", "مايركبش", "جهازك مفيهوش مكان هارد 2.5 بوصة. الأنسب ليك SSD من نوع M.2 NVMe.");
    return V("ask", "على حسب نسختك", L.bay + ".");
  }
  const best = Math.max(...L.m2), n = L.m2.length;
  const speed = f.gen > best ? "مدخل جهازك جيل تالت، فهيشتغل عادي بس بسرعة الجيل التالت، يعني مش هتاخد سرعته كاملة. "
    : f.gen > Math.min(...L.m2) ? "فيه مدخل جيل رابع ومدخل جيل تالت، والسرعة الكاملة على مدخل الجيل الرابع. " : "";
  const slots = L.note || (n > 1 ? "جهازك فيه مدخلين M.2، فغالباً فيه واحد فاضي وتقدر تزوّد من غير ما تشيل القديم." : "جهازك فيه مدخل M.2 واحد، فهتركّبه مكان الهارد الحالي. انقل ملفاتك الأول.");
  if (L.single) return V("ask", "كلمنا قبل ما تطلب", `المقاس والمدخل مظبوطين، بس ASUS كاتبة إن الجهاز بيقبل SSD من وش واحد بس. نتأكدلك من القطعة قبل الشحن.`);
  return V(L.note ? "ask" : "yes", L.note ? "يركب، بس اتأكد من حاجة" : "يركب", speed + slots);
}

function fitBoard(f, d, V) {
  if (d.kind !== "desktop") return V("no", "دي لكمبيوتر مكتبي", "المازربورد بتركب في كيسة كمبيوتر، مش في لابتوب أو جهاز ألعاب.");
  if (f.cpu) { // باندل: البروسيسور جاي معاها
    if (!d.ram) return null;
    return d.ram === f.ram ? V("yes", "راماتك تركب", `البوردة ${f.ram}، والبروسيسور جاي معاها. محتاج مبرّد، ولازم كارت شاشة منفصل لأن البروسيسور من غير كارت مدمج.`)
      : d.ram === "none" ? V("yes", "تمام", `هات رامات ${f.ram}. والبروسيسور محتاج مبرّد وكارت شاشة منفصل.`) : V("no", "راماتك مش هتركب", `البوردة دي ${f.ram} بس، ورامات ${d.ram} مابتدخلش فيها.`);
  }
  if (!d.cpu || !d.ram) return null;
  if (d.cpu === "amd") return V("no", "مايركبش", "البوردة دي لبروسيسورات إنتل (LGA 1700) بس.");
  if (d.cpu === "iold") return V("no", "مايركبش", "البوردة دي لإنتل الجيل 12 و13 و14 بس، والأقدم سوكت مختلف.");
  if (d.ram !== "none" && d.ram !== f.ram) return V("no", "راماتك مش هتركب", `البوردة دي ${f.ram} بس، ورامات ${d.ram} مابتدخلش فيها.`);
  if (d.cpu === "i1314") return V("ask", "يركب، وممكن يحتاج تحديث", "السوكت صح، بس بوردات H610 ممكن تحتاج تحديث BIOS عشان تشوف الجيل 13 و14. كلمنا نتأكدلك من النسخة.");
  return V("yes", "يركب", `${d.cpu === "none" ? "هات بروسيسور إنتل جيل 12 سوكت LGA 1700" : "بروسيسورك سوكت LGA 1700 زي البوردة"}، ورامات ${f.ram}.`);
}

// ============ البحث عن اللابتوب ============
const fitNorm = (s) => FIT_ALIASES.reduce((t, [rx, en]) => t.replace(rx, en), toLatinDigits(String(s || "")).toLowerCase()).replace(/[()\/,،-]/g, " ").replace(/\s+/g, " ").trim();
function fitSearch(q) {
  const words = fitNorm(q).split(" ").filter(Boolean);
  if (!words.length) return [];
  return FIT_LAPTOPS.map((l, i) => ({ l, i, hay: fitNorm(`${l.b} ${l.n} ${l.k}`) })).filter((x) => words.every((w) => x.hay.includes(w)));
}

// ============ الواجهة ============
// root = مكان الأداة، onChange = بيتنادى مع كل اختيار، product = منتج واحد (صفحة المنتج) أو null (صفحة كل الهاردات)
function fitMount(root, { product = null, onChange }) {
  const board = product && fitProduct(product)?.t === "board";
  const saved = store.get(FIT_KEY, null);
  let d = board ? { kind: "desktop" } : saved && FIT_KINDS.some(([k]) => k === saved.kind) && (saved.kind !== "laptop" || FIT_LAPTOPS[saved.i]?.n === saved.n) ? saved : {};
  const seg = (name, opts, cur, label) => `<div class="fit-seg" role="group" aria-label="${label}">${opts.map(([k, t]) => `<button type="button" data-fit-${name}="${k}" aria-pressed="${k === cur}">${t}</button>`).join("")}</div>`;
  const askLink = () => waLink(`أهلاً GTECH، عايز أعرف ${product ? `«${product.name}» يركب عندي ولا لأ` : "أنهي هارد يركب على جهازي"}.\nموديل جهازي: ${root.querySelector("[data-fit-q]")?.value.trim() || ""}`);

  root.innerHTML = `<div class="fit">
    ${board ? "" : seg("kind", FIT_KINDS, d.kind, "نوع جهازك")}
    <div data-fit-more></div>
    <div data-fit-out aria-live="polite"></div>
  </div>`;
  const more = root.querySelector("[data-fit-more]"), out = root.querySelector("[data-fit-out]");

  function step() {
    if (d.kind === "laptop") {
      more.innerHTML = `
        <label class="fit-find"><span>موديل اللابتوب</span>
          <input type="search" data-fit-q autocomplete="off" dir="auto" placeholder="مثال: Victus 15 أو G15 5520" value="${d.i >= 0 && FIT_LAPTOPS[d.i] ? escapeHtml(`${FIT_LAPTOPS[d.i].b} ${FIT_LAPTOPS[d.i].n}`) : ""}" /></label>
        <div class="fit-list" data-fit-list></div>
        <details class="fit-how"><summary>مش عارف الموديل؟</summary><p>دوس على زرار ويندوز واكتب <b dir="ltr">msinfo32</b> وافتحه، وهتلاقي الموديل قدام <b dir="ltr">System Model</b>. أو بص على الاستيكر اللي تحت الجهاز.</p></details>`;
    } else if (board) {
      const cpu = !fitProduct(product).cpu;
      more.innerHTML = `${cpu ? `<p class="fit-q">البروسيسور عندك إيه؟</p>${seg("cpu", FIT_CPU, d.cpu, "البروسيسور")}` : ""}
        <p class="fit-q">والرامات؟</p>${seg("ram", [["DDR4", "DDR4"], ["DDR5", "DDR5"], ["none", "لسه ماشتريتش"]], d.ram, "الرامات")}`;
    } else if (d.kind === "desktop") {
      more.innerHTML = `${seg("desk", FIT_DESK, d.desk, "مدخل M.2")}
        <details class="fit-how"><summary>أعرف منين؟</summary><p>دوس على زرار ويندوز واكتب <b dir="ltr">msinfo32</b> وافتحه، وهتلاقي موديل البوردة قدام <b dir="ltr">BaseBoard Product</b>. ابعته لنا وهنقولك.</p></details>`;
    } else more.innerHTML = "";
    result();
  }

  function result() {
    if (!board) store.set(FIT_KEY, { ...d, n: FIT_LAPTOPS[d.i]?.n });
    const r = product && fitCheck(product, d);
    const src = d.kind === "laptop" && FIT_LAPTOPS[d.i] ? `<small>المصدر: ${FIT_LAPTOPS[d.i].src}</small>` : "";
    out.innerHTML = r ? `
      <div class="fit-res fit-res--${r.v}">
        <b>${r.title}</b><p>${r.text}</p>${src}
        ${r.v === "yes" ? "" : `<div class="fit-act">${r.v === "no" && !board ? `<a class="btn btn--ghost btn--sm" href="fit.html">شوف اللي يركب على جهازك</a>` : ""}<a class="btn btn--ghost btn--sm" href="${waLink(`أهلاً GTECH، عايز أتأكد إن «${product.name}» يركب عندي.\nالجهاز: ${fitName(d)}`)}" target="_blank" rel="noopener">اسألنا على واتساب</a></div>`}
      </div>` : "";
    onChange?.(d);
  }

  root.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const pick = (attr, key) => {
      if (!(attr in b.dataset)) return false;
      d = key === "kind" ? { kind: b.dataset[attr] } : { ...d, [key]: b.dataset[attr] };
      b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      key === "kind" ? step() : result();
      if (key === "kind" && d.kind === "laptop") more.querySelector("[data-fit-q]").focus({ preventScroll: true });
      return true;
    };
    if (pick("fitKind", "kind") || pick("fitDesk", "desk") || pick("fitCpu", "cpu") || pick("fitRam", "ram")) return;
    if ("fitI" in b.dataset) {
      d = { kind: "laptop", i: +b.dataset.fitI };
      const L = FIT_LAPTOPS[d.i];
      more.querySelector("[data-fit-q]").value = `${L.b} ${L.n}`;
      more.querySelector("[data-fit-list]").innerHTML = "";
      result();
      if (typeof gtag === "function") gtag("event", "fit_check", { device: `${L.b} ${L.n}` });
    }
  });
  root.addEventListener("input", (e) => {
    if (!("fitQ" in e.target.dataset)) return;
    d = { kind: "laptop" };
    result();
    const q = e.target.value.trim(), hits = fitSearch(q);
    more.querySelector("[data-fit-list]").innerHTML = q.length < 2 ? "" : hits.length
      ? hits.slice(0, 7).map(({ l, i }) => `<button type="button" data-fit-i="${i}"><b dir="ltr">${escapeHtml(l.b)}</b><span dir="ltr">${escapeHtml(l.n)}</span></button>`).join("")
      : `<p class="fit-none">الموديل ده لسه مش عندنا في القايمة. <a href="${askLink()}" target="_blank" rel="noopener">ابعتهولنا واتساب</a> ونقولك اللي يركب عليه.</p>`;
  });
  step();
}
const fitName = (d) => (d.kind === "laptop" ? (FIT_LAPTOPS[d.i] ? `${FIT_LAPTOPS[d.i].b} ${FIT_LAPTOPS[d.i].n}` : "لابتوب") : d.kind === "desktop" ? [`كمبيوتر`, FIT_DESK.find(([k]) => k === d.desk)?.[1], FIT_CPU.find(([k]) => k === d.cpu)?.[1], d.ram && d.ram !== "none" ? "رامات " + d.ram : ""].filter(Boolean).join("، ") : FIT_KINDS.find(([k]) => k === d.kind)?.[1] || "");

// ============ صفحة fit.html ============
(function fitPage() {
  const tool = $("#fitTool"), res = $("#fitResults");
  if (!tool || !res) return;
  let cur = {};
  const draw = () => {
    const list = shopProducts().filter((p) => p.cat === "storage").map((p) => ({ p, r: fitCheck(p, cur) })).filter((x) => x.r)
      .sort((a, b) => (inStock(b.p) - inStock(a.p)) || a.p.price - b.p.price);
    const group = (v, title) => {
      const g = list.filter((x) => x.r.v === v);
      if (!g.length) return "";
      // نفس السبب لكذا منتج بيتكتب مرة واحدة
      const by = new Map();
      g.forEach((x) => { const k = x.r.title + "|" + x.r.text; by.set(k, [...(by.get(k) || []), x]); });
      return `<section class="fit-group fit-group--${v}"><h2>${title}</h2>${[...by.values()].map((xs) => `
        <p class="fit-why">${v === "no" ? "" : `<b>${xs[0].r.title}.</b> `}${xs[0].r.text}</p>
        ${v === "no" ? `<ul class="fit-no">${xs.map(({ p }) => `<li>${escapeHtml(p.name)}</li>`).join("")}</ul>` : `<div class="products">${xs.map(({ p }) => productCard(p)).join("")}</div>`}`).join("")}</section>`;
    };
    res.innerHTML = list.length ? group("yes", "يركب عندك") + group("ask", "يركب بشرط") + group("no", "مايركبش") : "";
  };
  fitMount(tool, { onChange: (d) => { cur = d; draw(); } });
  ["productschange", "catalogloaded"].forEach((ev) => document.addEventListener(ev, draw));
})();
