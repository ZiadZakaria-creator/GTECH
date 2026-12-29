// ============ السيرش الذكي: «عايز تعرف إيه؟» ============
// بيفهم السؤال ويرد من بياناتنا بس (المنتجات، ومواصفات اللابتوبات في fit-data.js، وGAME_PICKS). وإجابات تيكنيكال مكتوبة ومتراجعة في tech-data.js.
// مفيش ذكاء اصطناعي، فمابيخترعش معلومة. أنواع الرد: لابتوب/جهاز، مقارنة، منتج واحد، ترشيح بميزانية، سؤال خدمة، سؤال تيكنيكال، أو «مش عندنا» ومعاه بديل.
const ASK_CATS = [
  ["pad", /ماوس ?باد|mouse ?pad/, "ماوس باد", (p) => /ماوس باد/.test(p.name)],
  ["mic", /مايك|ميكروفون|microphone/, "مايك", (p) => /^مايك/.test(p.name)],
  ["storage", /هارد|ssd|اس ?اس ?دي|تخزين|hdd|nvme|m\.?2/, "هارد أو SSD", (p) => p.cat === "storage"],
  ["earphones", /ايربود|earbud|airpod|buds|سماعه بلوتوث/, "إيربودز", (p) => p.cat === "earphones"],
  ["audio", /سماع|هيدسيت|هيد ?فون|headset|headphone/, "سماعة", (p) => p.cat === "audio" || p.cat === "earphones"],
  ["mice", /ماوس|mouse|فاره/, "ماوس", (p) => p.cat === "mice"],
  ["keyboards", /كيبورد|كي ?بورد|keyboard|لوحه مفاتيح/, "كيبورد", (p) => p.cat === "keyboards"],
  ["controllers", /دراع|دراعات|كونترولر|controller|gamepad|dualsense/, "دراع", (p) => p.cat === "controllers"],
  ["speakers", /سبيكر|speaker/, "سبيكر", (p) => p.cat === "speakers"],
  ["board", /مازر ?بورد|مذر ?بورد|motherboard|بورده/, "مازربورد", (p) => p.cat === "pcparts"],
];
// حاجات الناس بتسأل عليها ومش بنبيعها دلوقتي (لو اتضافت في الكتالوج، السيرش بيلاقي المنتج نفسه الأول)
const ASK_NOT_SOLD = [[/كارت ?(ال)?شاشه|كروت ?(ال)?شاشه|\b(rtx|gtx|rx) ?\d{3,4}/, "كروت شاشة"], [/شاشه|شاشات|monitor/, "شاشات"], [/رامات|(^|\s)رام(\s|$)|\bram\b/, "رامات"], [/كرسي|chair/, "كراسي جيمنج"], [/موبايل|ايفون|iphone|سامسونج s\d/, "موبايلات"], [/بروسيسور|معالج|ryzen|core i\d/, "بروسيسورات لوحدها"], [/كيسه|case\b/, "كيسات"], [/راوتر|router/, "راوترات"]];
const ASK_LAPTOP = /لابتوب|لاب توب|(^|\s)(ال)?لاب(\s|$)|laptop|legion|loq|ideapad|yoga|thinkpad|victus|omen|pavilion|inspiron|latitude|vostro|alienware|\btuf\b|\brog\b|zephyrus|vivobook|zenbook|katana|gf63|cyborg|nitro|predator|aspire|macbook|ماك ?بوك|\bg15\b|\bv15\b/;
const ASK_GAMES = [["fps", /فالورانت|فالو|valorant|\bcs ?2?\b|كاونتر|ببجي|بابجي|pubg|شوتر|call of duty|\bcod\b|(كول|كود) (اوف|اف)/], ["fc", /فيفا|fifa|\bfc\b|كوره/], ["fortnite", /فورت ?نايت|fortnite/], ["gta", /\bgta\b/]];
const ASK_ATTRS = [
  ["لاسلكي", /لاسلك|وايرلس|wireless|من غير سلك/, (h) => /لاسلكي/.test(h)],
  ["سلكي", /(^|\s)سلكي|wired|بسلك/, (h) => /(^|\s)سلكي/.test(h) && !/لاسلكي/.test(h)],
  ["ميكانيكال", /ميكانيك|mechanical/, (h) => /ميكانيكال/.test(h)],
  ["هادي", /هادي|صامت|من غير صوت|silent/, (h) => /صامت|هادي/.test(h)],
  ["بعزل ضوضاء", /عزل|\banc\b/, (h) => /عزل ضوضاء/.test(h)],
  ["خفيف", /خفيف|light/, (h) => /خفيف/.test(h)],
  ["أبيض", /ابيض|بيضا|white/, (h) => /ابيض/.test(h)], ["أسود", /اسود|سودا|black/, (h) => /اسود/.test(h)],
  ["بينك", /بينك|وردي|pink/, (h) => /بينك|وردي/.test(h)], ["أزرق", /ازرق|زرقا|blue/, (h) => /ازرق/.test(h)], ["أحمر", /احمر|حمرا|\bred\b/, (h) => /احمر/.test(h)],
  ["خارجي", /خارجي|external/, (h) => /خارجي/.test(h)], ["داخلي", /داخلي|internal/, (h) => /داخلي|nvme|sata/.test(h)],
  ["2 تيرا", /2 ?تيرا|2 ?tb/, (h) => /2 تيرا/.test(h)], ["4 تيرا", /4 ?تيرا|4 ?tb/, (h) => /4 تيرا/.test(h)], ["1 تيرا", /(^|\s)1 ?(تيرا|tb)|(^|[^\d\s])\s*تيرا/, (h) => /1 تيرا/.test(h)],
];
const ASK_FAQ = [
  [/جمله|بالجمل|كميه|كميات|سايبر|نت كافيه|قاعه|معمل|لشركه|لشركات|للشركات|لمدرسه|(1[0-9]|[2-9][0-9]) (جهاز|قطعه|اجهزه)/, "طلبات الكميات", () => `لو محتاج 5 قطع أو أكتر، اختار القايمة من <a href="business.html">صفحة طلبات الكميات</a> وابعتها واتساب، ونرد عليك بسعر الكمية والميعاد.`],
  [/توصيل|شحن.*(كام|فين|لحد)|بتوصلوا|المحافظات|اسكندري|المنصوره|طنطا/, "التوصيل", () => `بنوصّل القاهرة والجيزة بس دلوقتي، خلال 2–4 أيام. وسعر الشحن بيظهرلك في صفحة الدفع قبل ما تأكد.`],
  [/ادفع|الدفع|كاش|فيزا|انستاباي|instapay/, "الدفع", () => `الدفع كاش لما الطلب يوصلك لحد باب البيت. ولو عايز تحوّل، الطرق المتاحة بتظهرلك في صفحة الدفع.`],
  [/استرجاع|ارجع|استبدال|مرتجع/, "الاسترجاع", () => `تقدر ترجّع المنتج خلال 14 يوم لو مش مناسبك. الشروط كلها في <a href="policies.html">صفحة السياسات</a>.`],
  [/كود|كوبون|برومو|promo|coupon/, "أكواد الخصم", () => `مفيش كود خصم عام شغال دلوقتي. لو معاك كود من صانع محتوى، اكتبه في صفحة الدفع. والمنتجات اللي نازل سعرها فعلاً هتلاقيها في <a href="./#offers">عليها خصم دلوقتي</a>.`],
  [/(^|\s)(ال)?ضمان/, "الضمان", () => `الضمان مختلف من منتج للتاني، ومكتوب في صفحة كل منتج. اكتب اسم المنتج هنا وهقولك ضمانه.`],
  [/تقسيط|قسط/, "التقسيط", () => `مفيش تقسيط على الموقع دلوقتي. الدفع كاش عند الاستلام أو تحويل.`],
];
const ASK_STOP = new Set("انا عايز عاوز عايزه عاوزه محتاج محتاجه نفسي في مثلا ممكن لو سمحت حاجه بتاع بتاعه بتاعت اي ايه هو هي ده دي كل تفاصيل التفاصيل مواصفات سعر بكام كام عندكم عندك فيه من على ل عن الي اللي يكون تكون كويس كويسه حلو حلوه احسن افضل ارخص اغلي رشحلي ترشيح مناسب مناسبه لعبه العاب جيمنج gaming للجيمنج the a for best price تحت لحد اقل في حدود ميزانيه ميزانيتي معايا جنيه جم ج م الف و او ولا يركب بيركب بيقبل يقبل بياخد ينفع جهاز جهازي لابتوب لاب توب laptop".split(" "));

// أسماء بتتكتب بالعربي أو بأرقام رومانية: بنوحّدها في السؤال وفي اسم المنتج
const ASK_WORDS = { "كلاود": "cloud", "ستينجر": "stinger", "ستنجر": "stinger", "هيرو": "hero", "برو": "pro", "ليبرتي": "liberty", "اولا": "aula", "كليب": "clip", "سليم": "slim", "باسبورت": "passport", "سامسونج": "samsung", "كروشيال": "crucial", "كروشال": "crucial", "سيجيت": "seagate", "iii": "3", "ii": "2" };
const askNorm = (s) => searchNorm(toLatinDigits(String(s || ""))).replace(/[؟?!،,.:;"'()\[\]{}|\\/–—+-]/g, " ").replace(/(^|\s)جي ?(\d{3})/g, "$1g$2").replace(/(^|\s)كي ?(\d{3})/g, "$1k$2").replace(/(جي تي (ايه|اي)|جاتا|\bgta) ?(6|vi\b|سته)/g, "gta vi").replace(/جي تي (ايه|اي)(?=\s|$)|جاتا/g, "gta").replace(/جي بي ال/g, "jbl").split(/\s+/).map(brandWord).map((w) => ASK_WORDS[w] || w).join(" ").trim();
const askHay = (p) => askNorm(`${p.name} ${p.brand || ""} ${p.specs?.["الموديل"] || ""}`);
const askFull = (p) => askNorm(`${p.name} ${p.brand || ""} ${Object.values(p.specs || {}).join(" ")} ${(p.highlights || []).join(" ")}`);

function askEdit(a, b) { // فرق حرف واحد بس (غلطة كتابة)
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, miss = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++miss > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return miss + (a.length - i) + (b.length - j) <= 1;
}

// الميزانية: «تحت 1500»، «ألف ونص»، «3 آلاف»، أو رقم لوحده مع اسم قسم
function askBudget(q, hasCat) {
  const t = q.replace(/الفين/g, "2000").replace(/(^|\s)(ب|بـ)?الف ونص/g, " 1500").replace(/(\d+)\s*(الف|الاف|k\b)(\s*ونص)?/g, (_, n, __, h) => String(n * 1000 + (h ? 500 : 0))).replace(/(^|\s)(ب|بـ)?الف(\s|$)/g, " 1000 ");
  const kw = t.match(/(?:تحت|لحد|اقل من|في حدود|ميزاني\S*|معايا|معاك|بحوالي|حوالي|under)\s*(\d{3,6})/) || t.match(/(\d{3,6})\s*(?:جنيه|ج\b|egp|le\b)/);
  if (kw) return +kw[1];
  const lone = t.match(/(?:^|\s)ب?(\d{3,6})(?:\s|$)/);
  return lone && hasCat && +lone[1] % 10 === 0 && +lone[1] >= 150 && !/\b(rtx|gtx|rx)\b/.test(t) ? +lone[1] : 0;
}

// أقرب منتج للكلام: رقم الموديل أهم من اسم البراند، واسم القسم لوحده مايكفيش
function askProducts(q) {
  q = q.replace(/(^|\s)(?:ps|playstation|بلاي ستيشن) ?(\d)?(?=\s|$)/g, (_, a, n) => `${a}بلايستيشن${n ? ` ${n}` : ""}`);
  const words = q.split(" ").filter((w) => (w.length > 1 || /\d/.test(w)) && !ASK_STOP.has(w) && !ASK_CATS.some(([k, re]) => re.test(w) && !/\d/.test(w)));
  if (!words.length) return { hits: [], words };
  const W = (w) => (/^\d$/.test(w) ? 1.4 : /\d/.test(w) ? 3 : /[a-z]/.test(w) ? 1.6 : 1.2), all = words.reduce((s, w) => s + W(w), 0);
  const hits = shopProducts().map((p) => {
    const hay = askHay(p), parts = hay.split(" ");
    let s = 0, strong = false;
    words.forEach((w) => {
      const exact = parts.includes(w), inc = !exact && (w.length > 1 && !/^\d+$/.test(w) && hay.includes(w));
      const fuzzy = !exact && !inc && w.length > 4 && /^[a-z]+$/.test(w) && parts.some((x) => x.length > 3 && askEdit(w, x));
      if (exact || inc || fuzzy) { s += W(w) * (exact ? 1 : inc ? .8 : .65); if ((/\d/.test(w) && w.length > (/^\d+%?$/.test(w) ? 3 - !/%/.test(w) : 1)) || (/[a-z]/.test(w) && w.length > 3 && w !== (p.brand || "").toLowerCase())) strong = true; }
    });
    return { p, s: s / all, strong };
  }).filter((x) => x.s >= .45).sort((a, b) => b.s - a.s || inStock(b.p) - inStock(a.p) || a.p.price - b.p.price);
  return { hits, words };
}

// سؤال تيكنيكال: كل شروط الإجابة لازم تتحقق، واللي بيغطي كلام أكتر من السؤال بيكسب
// مسار إعدادات بالإنجليزي وسط العربي: «Settings ← Sound» بيتقلب ترتيبه، فبنثبّته من الشمال لليمين
const askPath = (s) => s.replace(/[A-Za-z][\w&+()-]*(?: [\w&+()-]+)*(?: ← [A-Za-z][\w&+()-]*(?: [\w&+()-]+)*)+/g, (m) => `<bdi dir="ltr" class="ask-path">${m.replace(/&/g, "&amp;").replace(/ ← /g, " › ")}</bdi>`);
const askTechNorm = (raw) => askNorm(raw).replace(/%/g, " % ").replace(/(^|\s)ال (?=[a-z0-9])/g, "$1").replace(/\s+/g, " ");
const ASK_ISSUE = /مش |ما ?بي|مبي|مشكل|عطل|بيفصل|بيقطع|بيهنج|بيسخن|بيعلق|بطيء|بطي(\s|$)|بتخلص|اختفي|بايظ|خرب|مرتين|لوحده|وقع|بيطفي|بتوجع|بياخر|تاخير/;
const ASK_QUES = /يعني ايه|ايه الفرق|الفرق بين|^فرق|ازاي|(^|\s)(ليه|لماذا|امتي)(\s|$)|ايه (هو|هي)|اعمل ايه|ينفع|يستاهل|محتاج|قد ايه|اعرف|ايه فايد|بيفرق|بتفرق|يفرق|(^|\s)ولا(\s|$)|تكفي|يكفي|كفايه|يشتغل|تشتغل|بيشغل|يشغل|بيحمل|\sبس$|انهي|احسن/;
function askTechFind(raw, all) {
  if (typeof TECH === "undefined") return null;
  const q = askTechNorm(raw), hits = [];
  TECH.forEach((t) => {
    let len = 0;
    for (const re of t[2]) { const m = q.match(re); if (!m) return; if (m[0]) len += Math.min(m[0].length, 20) + 2; }
    hits.push({ t, len: len + (t[2].length === 1 ? 3 : 0), full: t[2].length === 1 && q.match(t[2][0])[0].length >= q.length - 2 });
  });
  hits.sort((a, b) => b.len - a.len);
  return all ? hits.map((h) => h.t) : hits[0] || null;
}

// ============ الفهم ============
function askAnswer(raw) {
  const q = askNorm(raw);
  if (q.length < 2) return null;
  const cat = ASK_CATS.find(([, re]) => re.test(q));
  const faq = ASK_FAQ.find(([re]) => re.test(q));
  const { hits, words } = askProducts(q);
  const top = hits[0];

  // مقارنة: «G305 ولا G309»
  const sides = askNorm(String(raw).replace(/\bvs\.?\b/gi, " ولا ")).split(/\s(?:ولا|ضد|والا|versus)\s/);
  if (sides.length < 2 && /فرق|مقارن/.test(q)) sides.splice(0, 1, ...q.split(/\sو\s?(?=\S)/));
  if (sides.length === 2) {
    const [a, b] = sides.map((x) => askProducts(x.replace(/^.*(مقارنه|فرق)\S*\s(بين\s)?/, "")).hits.find((h) => h.strong)?.p);
    if (a && b && a.id !== b.id) return { type: "compare", a, b };
  }
  // سؤال تيكنيكال: مشكلة أو «يعني إيه/إزاي»، أو مصطلح لوحده زي «DPI»
  const tech = askBudget(q, !!cat) ? null : askTechFind(raw);
  if (tech && (tech.full || ASK_ISSUE.test(q) || ASK_QUES.test(q) || (q.split(" ").length <= 5 && !(cat && ASK_ATTRS.some(([, re]) => re.test(q))) && !(top?.strong && top.s > .7) && !/^(ماوس|كيبورد|سماع\S*|هارد|دراع|سبيكر|مايك)\s\S+$/.test(q)))) return { type: "tech", t: tech.t };
  // لابتوب أو جهاز ألعاب (وممكن معاه «هارد لـ…»)
  const fitWords = fitNorm(raw).split(" ").map((w) => w.replace(/^لل|^ل(?=[a-z])/, "")).filter((w) => w && !ASK_STOP.has(searchNorm(w)) && !ASK_CATS.some(([, re]) => re.test(searchNorm(w))));
  const lapHits = fitWords.length ? fitSearch(fitWords.join(" ")) : [];
  if (lapHits.length && lapHits.length <= 12 && !(top?.strong && top.s > .85)) return { type: "laptop", list: lapHits };
  const con = /ps ?5|بلايستيشن ?5|بلاي ?ستيشن ?5|سوني ?5/.test(q) ? "ps5" : /ps ?4|بلايستيشن ?4|بلاي ?ستيشن ?4/.test(q) ? "ps4" : /xbox|اكس ?بوكس/.test(q) ? "xbox" : "";
  // الجهاز أو اللعبة نفسها: «PS5 Pro»، «GTA 6 بكام»
  if (!cat && !askBudget(q, false)) {
    const units = con === "ps5" && /جهاز|\bslim\b|\bpro\b/.test(q) ? shopProducts().filter((p) => p.cat === "consoles") : [];
    const unit = units.find((p) => (/\bpro\b/.test(q) ? /pro/i : /slim/i).test(p.name)) || units[0];
    if (unit) return { type: "product", p: unit, more: units.filter((p) => p !== unit) };
    const gta = /\bgta( vi)?\b/.test(q) && shopProducts().find((p) => p.cat === "games" && /gta vi/i.test(p.name));
    if (gta) return { type: "product", p: gta, more: (GAME_PICKS.find((g) => g.key === "gta")?.items || []).map(findProduct).filter((p) => p && p !== gta && isForSale(p) && inStock(p)) };
  }
  if (con && (!cat || cat[0] === "storage") && !/جهاز|\bslim\b|\bpro\b/.test(q)) return { type: "console", kind: con };
  if (faq && !(top?.strong)) return { type: "faq", title: faq[1], html: faq[2]() };
  // منتج بعينه
  const budget = askBudget(q, !!cat);
  if (!budget && (ASK_ISSUE.test(`${q} `) || /يعني ايه|ازاي|(^|\s)ليه(\s|$)/.test(q))) return { type: "techmiss", q: raw };
  if (top?.strong && top.s >= .5 && !budget) return { type: "product", p: top.p, more: hits.slice(1, 5).filter((h) => h.s > top.s - .25).map((h) => h.p) };
  if (ASK_LAPTOP.test(q) || ASK_LAPTOP.test(fitNorm(raw))) return { type: "nolaptop", q: raw };
  const none = ASK_NOT_SOLD.find(([re]) => re.test(q));
  if (none && !cat) return { type: "none", what: none[1], q: raw };
  // ترشيح: قسم أو ميزانية أو لعبة أو براند
  const game = ASK_GAMES.find(([, re]) => re.test(q)), attrs = ASK_ATTRS.filter(([, re]) => re.test(q));
  const brand = !game && !top?.strong && hits.length ? hits.filter((h) => h.s >= .6).map((h) => h.p) : [];
  if (cat || budget || game || brand.length) return askPick({ cat, budget, game, attrs, brand, raw });
  if (hits.length && top.s >= .6) return { type: "product", p: top.p, more: hits.slice(1, 5).map((h) => h.p) };
  return { type: "none", what: "", q: raw };
}

function askPick({ cat, budget, game, attrs, brand, raw }) {
  const picks = game ? GAME_PICKS.find((g) => g.key === game[0]) : null;
  let pool = shopProducts().filter((p) => inStock(p) && p.brand !== "GTECH" && (!cat || cat[3](p)) && (!brand.length || brand.includes(p)));
  if (!cat && picks) pool = pool.filter((p) => picks.items.includes(p.id));
  if (picks) { const g = pool.filter((p) => GAMING_RE.test(p.name) || picks.items.includes(p.id)); if (g.length) pool = g; }
  // «سماعة جيمنج»: الجيمنج بس، مش أي إيربودز رخيص
  const gaming = /جيمنج|gaming/.test(askNorm(raw)) && pool.some((p) => GAMING_RE.test(p.name));
  if (gaming) pool = pool.filter((p) => GAMING_RE.test(p.name));
  const got = attrs.filter(([, , t]) => pool.some((p) => t(askFull(p)))), missed = attrs.filter((a) => !got.includes(a)).map((a) => a[0]);
  const strict = pool.filter((p) => got.every(([, , t]) => t(askFull(p))));
  const base = strict.length ? strict : pool;
  const fits = budget ? base.filter((p) => p.price <= budget) : base;
  if (!base.length) return { type: "none", what: cat?.[2] || "", q: raw };
  const rank = (p) => (picks?.items.includes(p.id) ? 2 : 0) + (budget ? p.price / budget : 0) * 1.4 + (REVIEW_VIDEOS[p.id] ? .5 : 0) + (typeof viewsOf === "function" ? Math.min(.6, viewsOf(p) / 200) : 0);
  if (!fits.length) return { type: "pick", over: true, budget, cat, list: [...base].sort((a, b) => a.price - b.price).slice(0, 3), ids: base.map((p) => p.id), gaming, missed };
  const best = [...fits].sort((a, b) => rank(b) - rank(a)).slice(0, 3);
  const cheap = [...fits].sort((a, b) => a.price - b.price)[0];
  if (best.length === 3 && !best.includes(cheap) && !budget && !picks) best[2] = cheap;
  return { type: "pick", budget, cat, game: picks, list: best, cheap: cheap.id, ids: fits.map((p) => p.id), gaming, attrs: got.map((a) => a[0]), missed };
}

// ============ الرد ============
const askIco = { yes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>', no: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>' };
const askPic = (p) => (cutout(p) ? `<img src="${cutout(p)}" alt="" loading="lazy">` : `<span class="ask-photo">${productVisual(p)}</span>`);
const askStock = (p) => (inStock(p) ? `<span class="ask-st ask-st--yes">${askIco.yes}متوفر عندنا</span>` : `<span class="ask-st">خلص دلوقتي</span>`);
const askRow = (p, why = "", badge = "") => `
  <a class="ask-p" href="${productUrl(p.id)}" style="${posterColors(p)}">
    <span class="ask-p__pic">${askPic(p)}</span>
    <span class="ask-p__txt">${badge ? `<i>${badge}</i>` : ""}<b>${escapeHtml(p.name)}</b>${why ? `<small>${escapeHtml(why)}</small>` : ""}</span>
    <span class="ask-p__end"><b>${fmt(p.price)}</b>${askStock(p)}</span>
  </a>`;
const askFacts = (rows) => `<dl class="ask-facts">${rows.filter((r) => r[1]).map(([k, v]) => `<div><dt>${k}</dt><dd dir="${/[\u0600-\u06FF]/.test(v) ? "rtl" : "ltr"}">${v}</dd></div>`).join("")}</dl>`;
const askWa = (text, label = "اسألنا على واتساب") => `<a class="btn btn--wa btn--sm" href="${waLink(text)}" target="_blank" rel="noopener">${label}</a>`;
// المواصفات اللي بتفرق في كل قسم، بالترتيب
const ASK_KEYS = ["التوصيل", "الدقة (DPI)", "الدقة", "DPI", "الحساس", "المستشعر", "الوزن", "البطارية", "السويتش", "السويتشات", "الحجم", "عدد الأزرار", "الأزرار", "الدرايفرز", "المايك", "عزل الضوضاء", "السعة", "سرعة القراءة", "سرعة الكتابة", "الشكل", "معدل الاستجابة", "Polling Rate", "مقاومة المية", "التوافق", "المقاس", "الإضاءة"];
const askSpecs = (p, n = 6) => { const s = p.specs || {}, keys = [...ASK_KEYS.filter((k) => s[k]), ...Object.keys(s).filter((k) => !ASK_KEYS.includes(k) && !["النوع", "الموديل", "اللون"].includes(k))]; return keys.slice(0, n).map((k) => [k, escapeHtml(s[k])]); };

function askStorageFor(d) { // هاردات تركب على الجهاز، المتوفر الأول
  return shopProducts().filter((p) => p.cat === "storage" && inStock(p)).map((p) => ({ p, r: fitCheck(p, d) })).filter((x) => x.r && x.r.v !== "no")
    .sort((a, b) => (a.r.v === "yes" ? 0 : 1) - (b.r.v === "yes" ? 0 : 1) || (fitProduct(a.p).t === "usb") - (fitProduct(b.p).t === "usb") || a.p.price - b.p.price);
}
const askStorageBlock = (d, name) => {
  const all = askStorageFor(d), inner = all.filter((x) => fitProduct(x.p).t !== "usb").slice(0, 2), usb = all.filter((x) => fitProduct(x.p).t === "usb").slice(0, inner.length ? 1 : 3);
  const list = [...inner, ...usb];
  return list.length ? `<h4>يركب عليه من عندنا</h4><div class="ask-list">${list.map(({ p, r }) => askRow(p, r.title + (r.v === "yes" ? "" : "، والتفاصيل في صفحته"))).join("")}</div><a class="ask-more" href="fit.html">شوف كل اللي يركب واللي مايركبش وليه</a>` : askWa(`أهلاً GTECH، عايز هارد يركب على ${name}`);
};

const ASK_VIEW = {
  laptop({ list, at = 0 }) {
    const { l, i } = list[at], s = l.s || {}, m = l.m2;
    const slots = `${m.length > 1 ? "مدخلين" : "مدخل واحد"} M.2 NVMe، ${m.every((g) => g === m[0]) ? `جيل ${m[0]}` : `جيل ${m.join(" وجيل ")}`}`;
    const bay = l.bay === true ? "فيه مكان" : l.bay === false ? "مفيش مكان" : l.bay;
    return `<header><span class="ask-kind">لابتوب</span><h3 dir="ltr">${escapeHtml(l.b)} ${escapeHtml(l.n)}</h3></header>
      ${list.length > 1 ? `<div class="ask-alts" role="group" aria-label="أنهي نسخة؟"><span>أنهي نسخة؟</span>${list.slice(0, 6).map((x, k) => `<button type="button" data-ask-lap="${k}" aria-pressed="${k === at}" dir="ltr">${escapeHtml(x.l.n)}</button>`).join("")}</div>` : ""}
      ${askFacts([["البروسيسور", s.cpu], ["كارت الشاشة", s.gpu], ["الرامات", s.ram], ["الشاشة", s.scr], ["تزويد SSD", slots], ["هارد 2.5 بوصة", bay]])}
      ${l.note ? `<p class="ask-note">${l.note}</p>` : ""}
      <p class="ask-src">المصدر: ${escapeHtml(l.src)}. المواصفات بتفرق من نسخة للتانية، فراجع الموديل المكتوب تحت جهازك.</p>
      ${askStorageBlock({ kind: "laptop", i }, `${l.b} ${l.n}`)}
      <p class="ask-note">اللابتوب نفسه مش بنبيعه، بس بنبيع اللي يطوّره.</p>`;
  },
  console({ kind }) {
    const n = { ps5: "PlayStation 5", ps4: "PlayStation 4", xbox: "Xbox" }[kind];
    const f = { ps5: [["المساحة الداخلية", "تقدر تزوّدها بـ SSD داخلي M.2 NVMe جيل رابع (PCIe 4.0) ومعاه هيت سينك"], ["السرعة", "سوني بتنصح بـ 5500 ميجا في الثانية أو أكتر"], ["هارد خارجي", "بيشغّل ألعاب PS4 مباشرة، وألعاب PS5 بتتخزن عليه بس"]], ps4: [["الهارد الداخلي", "2.5 بوصة SATA، والحد 9.5 مم سُمك"], ["هارد خارجي", "بيخزّن ويشغّل ألعاب PS4 مباشرة"]], xbox: [["SSD داخلي عادي", "مابيقبلوش"], ["هارد خارجي", "بيشغّل ألعاب Xbox One، وألعاب Series بتتخزن عليه بس"]] }[kind];
    const ctrl = shopProducts().filter((p) => inStock(p) && p.cat === "controllers" && (kind === "xbox" ? /اكس ?بوكس|xbox/i : kind === "ps5" ? /بلايستيشن 5|dualsense/i : /ps4|بلايستيشن 4/i).test(askFull(p) + p.name)).slice(0, 2);
    const unit = kind === "ps5" ? shopProducts().filter((p) => inStock(p) && p.cat === "consoles") : [];
    return `<header><span class="ask-kind">جهاز ألعاب</span><h3 dir="ltr">${n}</h3></header>${unit.length ? `<h4>الجهاز نفسه</h4><div class="ask-list">${unit.map((p) => askRow(p)).join("")}</div>` : ""}${askFacts(f)}${askStorageBlock({ kind }, n)}${ctrl.length ? `<h4>ودراع ليه</h4><div class="ask-list">${ctrl.map((p) => askRow(p)).join("")}</div>` : ""}`;
  },
  product({ p, more }) {
    const alt = shopProducts().filter((x) => x.cat === p.cat && x.id !== p.id && inStock(x) && x.brand !== "GTECH" && !more.includes(x)).sort((a, b) => Math.abs(a.price - p.price) - Math.abs(b.price - p.price))[0];
    const list = more.length ? more : alt ? [alt] : [], rv = REVIEW_VIDEOS[p.id];
    return `<div class="ask-one" style="${posterColors(p)}">
        <a class="ask-one__pic" href="${productUrl(p.id)}" tabindex="-1">${askPic(p)}</a>
        <div class="ask-one__txt"><header><span class="ask-kind">${escapeHtml(categories[p.cat] || "")}</span><h3><a href="${productUrl(p.id)}">${escapeHtml(p.name)}</a></h3></header>
          <div class="ask-buy">${askStock(p)}<b>${fmt(p.price)}</b>${p.old ? `<del>${fmt(p.old)}</del>` : ""}</div>
          <p class="ask-desc">${escapeHtml(String(p.desc || "").split(/(?<=[.!؟])\s/).slice(0, 2).join(" "))}</p>
          <div class="ask-act">${inStock(p) ? `<button type="button" class="btn btn--primary btn--sm" data-add="${p.id}">أضف للسلة</button>` : `<a class="btn btn--primary btn--sm" href="${productUrl(p.id)}#notify">نبّهني لما يرجع</a>`}<a class="btn btn--ghost btn--sm" href="${productUrl(p.id)}">كل التفاصيل</a>${rv ? `<a class="btn btn--ghost btn--sm" href="${productUrl(p.id)}">▶ رأيي بصراحة</a>` : ""}</div>
        </div></div>
      ${askFacts([...askSpecs(p), ["الضمان", typeof warrantyText === "function" ? escapeHtml(warrantyText(p) || "") : ""]])}
      ${list.length ? `<h4>${!inStock(p) ? "المتوفر وقريب منه" : more.length ? "قصدك واحد من دول؟" : "قارنه بـ"}</h4><div class="ask-list">${(inStock(p) ? list : [...list].sort((a, b) => inStock(b) - inStock(a))).slice(0, 3).map((x) => askRow(x)).join("")}</div>` : ""}`;
  },
  compare({ a, b }) {
    const ks = [...ASK_KEYS, ...Object.keys(a.specs || {})].filter((k, i, r) => r.indexOf(k) === i && a.specs?.[k] && b.specs?.[k] && k !== "الموديل" && k !== "النوع"), diff = ks.filter((k) => a.specs[k] !== b.specs[k]).slice(0, 6);
    const [lo, hi] = a.price <= b.price ? [a, b] : [b, a], d = hi.price - lo.price;
    const col = (p) => `<a class="ask-vs__p" href="${productUrl(p.id)}" style="${posterColors(p)}">${askPic(p)}<b>${escapeHtml(p.name)}</b><span>${fmt(p.price)}</span>${askStock(p)}</a>`;
    return `<header><span class="ask-kind">مقارنة</span></header>
      <div class="ask-vs">${col(a)}<i aria-hidden="true">VS</i>${col(b)}</div>
      ${diff.length ? `<table class="ask-tb"><tbody>${diff.map((k) => `<tr><td>${escapeHtml(a.specs[k])}</td><th>${escapeHtml(k)}</th><td>${escapeHtml(b.specs[k])}</td></tr>`).join("")}</tbody></table>` : ""}
      <p class="ask-note">${d ? `الأوفر: ${escapeHtml(lo.name.split(" – ")[0])}، أقل بـ ${fmt(d)}.` : "الاتنين بنفس السعر، فاختار على حسب المواصفات."}</p>
      <a class="ask-more" href="compare.html?ids=${a.id},${b.id}">المقارنة الكاملة</a>`;
  },
  pick({ list, budget, cat, game, cheap, ids, over, gaming, attrs = [], missed = [] }) {
    const what = cat?.[2] || "اختيارات", t = [what, gaming ? "جيمنج" : "", ...attrs, game ? `لـ ${game.name}` : "", budget && !over ? `لحد ${fmt(budget)}` : ""].filter(Boolean).join(" ");
    return `<header><span class="ask-kind">ترشيح</span><h3>${escapeHtml(t)}</h3></header>
      ${over ? `<p class="ask-note">مفيش عندنا ${escapeHtml(what)} في حدود ${fmt(budget)} دلوقتي. دي أقرب حاجة:</p>` : missed.length ? `<p class="ask-note">مالقيناش ${escapeHtml(missed.join(" و"))} بالظبط، ودي أقرب اختيارات:</p>` : ""}
      <div class="ask-list">${list.map((p, i) => askRow(p, cardSpecs(p).join(" · "), over ? "" : i === 0 ? "ترشيحنا" : p.id === cheap ? "الأوفر" : "")).join("")}</div>
      ${ids.length > list.length ? `<a class="ask-more" href="./?ids=${ids.join(".")}#products">شوفهم كلهم (${num(ids.length)})</a>` : ""}`;
  },
  tech({ t }) {
    const [, title, , ans, o = {}] = t, A = typeof ans === "string" ? { t: ans } : ans;
    const cat = o.c && categories[o.c], base = o.c ? shopProducts().filter((p) => p.cat === o.c && inStock(p) && p.brand !== "GTECH" && (!o.f || o.f.test(`${p.name} ${Object.values(p.specs || {}).join(" ")}`))) : [];
    const score = (p) => (REVIEW_VIDEOS[p.id] ? .5 : 0) + (typeof viewsOf === "function" ? Math.min(1, viewsOf(p) / 100) : 0);
    const list = [...base].sort((a, b) => score(b) - score(a) || a.price - b.price).slice(0, 2);
    const near = (o.r || []).map((id) => TECH.find((x) => x[0] === id)).filter(Boolean);
    return `<header><span class="ask-kind">سؤال تيكنيكال</span><h3>${title}</h3></header>
      ${A.t ? `<p class="ask-desc">${askPath(A.t)}</p>` : ""}${A.s ? `<ol class="ask-steps">${A.s.map((x) => `<li>${askPath(x)}</li>`).join("")}</ol>` : ""}${A.e ? `<p class="ask-desc">${askPath(A.e)}</p>` : ""}
      ${o.l ? `<div class="ask-act"><a class="btn btn--primary btn--sm" href="${o.l[0]}">${o.l[1]}</a></div>` : ""}
      ${near.length ? `<h4>أسئلة قريبة</h4><div class="ask-near">${near.map((x) => `<button type="button" data-ask-tech="${x[0]}">${x[1]}</button>`).join("")}</div>` : ""}
      ${list.length ? `<h4>من عندنا في نفس الموضوع</h4><div class="ask-list">${list.map((p) => askRow(p, cardSpecs(p).join(" · "))).join("")}</div>` : ""}
      ${A.s ? askWa(`أهلاً GTECH، عندي مشكلة: ${title}`, "لسه المشكلة موجودة؟ كلّمنا") : ""}`;
  },
  techmiss: ({ q }) => `<header><span class="ask-kind">سؤال تيكنيكال</span><h3>السؤال ده لسه ماكتبناش إجابته</h3></header>
      <p class="ask-desc">مش هنقولك حاجة مش متأكدين منها. ابعته على واتساب وحد فاهم هيرد عليك، وهنضيف الإجابة هنا.</p>${askWa(`أهلاً GTECH، عندي سؤال: ${q}`, "اسأله على واتساب")}
      <h4>أو جرّب</h4><div class="ask-near">${["fps", "hot", "nvme", "hsmic", "drift", "ping"].map((id) => TECH.find((x) => x[0] === id)).filter(Boolean).map((x) => `<button type="button" data-ask-tech="${x[0]}">${x[1]}</button>`).join("")}</div>`,
  faq: ({ title, html }) => `<header><span class="ask-kind">سؤال</span><h3>${title}</h3></header><p class="ask-desc">${html}</p>${askWa("أهلاً GTECH، عندي سؤال")}`,
  nolaptop: ({ q }) => `<header><span class="ask-kind">لابتوب</span><h3>الموديل ده لسه مش في القايمة عندنا</h3></header>
      <p class="ask-desc">مش هنديك مواصفة مش متأكدين منها. ابعتلنا الموديل ونقولك اللي يركب عليه بالظبط، أو اكتب رقم الموديل كامل زي <bdi>Legion 5 15ACH6H</bdi>.</p>
      <p class="ask-note">مش عارف الموديل؟ دوس زرار ويندوز واكتب <bdi>msinfo32</bdi>، وهتلاقيه قدام <bdi>System Model</bdi>.</p>${askWa(`أهلاً GTECH، عايز أعرف اللي يركب على جهازي: ${q}`, "ابعت الموديل على واتساب")}
      <h4>ودي تشتغل على أي لابتوب</h4><div class="ask-list">${shopProducts().filter((p) => inStock(p) && fitProduct(p)?.t === "usb").sort((a, b) => a.price - b.price).slice(0, 2).map((p) => askRow(p, "بيتوصل USB من غير ما تفك الجهاز")).join("")}</div>`,
  none: ({ what, q }) => `<header><span class="ask-kind">مش متوفر</span><h3>${what ? `${escapeHtml(what)} مش عندنا دلوقتي` : `مالقيناش «${escapeHtml(q)}»`}</h3></header>
      <p class="ask-desc">${what ? "قولنا عليها، والطلب الكتير بيخلّينا نجيبها." : "جرّب تكتب رقم الموديل، أو القسم والميزانية زي «ماوس لاسلكي تحت 1500»."}</p>${askWa(`أهلاً GTECH، بدوّر على: ${q}`, "قولنا على واتساب ونحاول نجيبهولك")}`,
};

// ============ الناس بتدوّر على إيه (للوحة التحكم) ============
// عدّاد لكل كلمة في الشهر، من غير أي بيانات عن العميل. كل جهاز بيتعد مرة في اليوم لنفس الكلمة
function askLog(raw, type) {
  try {
    if (typeof gtag === "function") gtag("event", "smart_search", { search_term: String(raw).slice(0, 60), result: type });
    const q = askNorm(raw).slice(0, 40).trim();
    if (navigator.webdriver || typeof FIREBASE_CONFIG === "undefined" || !FIREBASE_CONFIG || store.get("gtech-admin-browser", false)) return;
    if (q.length < 2 || /\d{8}|@/.test(q)) return; // رقم موبايل أو إيميل: مايتسجّلش
    const day = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" }), month = day.slice(0, 7), seen = store.get("gtech-ask-log", null);
    const list = seen?.day === day ? seen.q : [];
    if (list.includes(q) || list.length >= 15) return;
    store.set("gtech-ask-log", { day, q: [...list, q] });
    const root = `projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents`, kind = ["none", "nolaptop", "techmiss"].includes(type) ? "miss" : "hit";
    fetch(`https://firestore.googleapis.com/v1/${root}:commit?key=${FIREBASE_CONFIG.apiKey}`, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ writes: [{ update: { name: `${root}/searches/${month}_${q}`, fields: { month: { stringValue: month }, q: { stringValue: q }, kind: { stringValue: kind } } }, updateMask: { fieldPaths: ["month", "q", "kind"] }, updateTransforms: [{ fieldPath: "count", increment: { integerValue: "1" } }] }] }) }).catch(() => {});
  } catch (err) { console.warn("ask", err); }
}

// ============ الواجهة ============
(function askMount() {
  const form = $("#askForm"), out = $("#askOut"), input = $("#askInput");
  if (!form) return;
  let last = null, shown = "";
  const draw = () => { out.hidden = !last; out.innerHTML = last ? `<div class="ask-card ask-card--${last.type}">${ASK_VIEW[last.type](last)}<button type="button" class="ask-x" data-ask-x aria-label="اقفل الإجابة">${askIco.no}</button></div>` : ""; };
  // بنك الإجابات بيتحمّل أول ما العميل يقرّب من الخانة، مش مع الصفحة
  let bank = null;
  const loadBank = () => (bank ||= new Promise((ok) => { const s = document.createElement("script"); s.src = "tech-data.js"; s.onload = s.onerror = ok; document.head.append(s); }));
  ["focus", "pointerenter", "touchstart"].forEach((e) => form.addEventListener(e, loadBank, { once: true, capture: true, passive: true }));
  const run = async (text) => {
    text = String(text || "").trim();
    if (text.length < 2) return input.focus();
    input.value = shown = text;
    await loadBank();
    if (shown !== text) return;
    last = askAnswer(text);
    draw();
    if (last) askLog(text, last.type);
    if (last && out.getBoundingClientRect().top > innerHeight * .55) form.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  form.addEventListener("submit", (e) => { e.preventDefault(); input.blur(); run(input.value); });
  $("#askChips")?.addEventListener("click", (e) => { const b = e.target.closest("[data-ask]"); if (b) run(b.dataset.ask); });
  out.addEventListener("click", (e) => {
    if (e.target.closest("[data-ask-x]")) { last = null; input.value = ""; return draw(); }
    const n = e.target.closest("[data-ask-tech]");
    if (n) { const t = TECH.find((x) => x[0] === n.dataset.askTech); last = { type: "tech", t }; input.value = shown = t[1]; draw(); return form.scrollIntoView({ behavior: "smooth", block: "start" }); }
    const v = e.target.closest("[data-ask-lap]");
    if (v && last?.type === "laptop") { last.at = +v.dataset.askLap; draw(); out.querySelector(`[data-ask-lap="${last.at}"]`)?.focus(); }
  });
  // المنتجات اتحمّلت أو السعر اتغير بعد ما الإجابة ظهرت: نعيدها بالبيانات الجديدة
  document.addEventListener("productschange", () => { if (last && shown && last.type !== "tech") { const at = last.at; last = askAnswer(shown); if (last && at) last.at = at; draw(); } });
  // أمثلة بتتبدّل في الخانة طول ما العميل ماكتبش
  const EX = ["الألعاب بتقطّع عندي", "ماوس لاسلكي تحت 1500", "إيه الفرق بين SATA وNVMe؟", "لينوفو ليجون 5", "المايك مش شغال", "G305 ولا G309"];
  let k = 0;
  // على الموبايل بنعرض الأمثلة اللي بتكمّل في الخانة بس (من غير «مثلاً» ومن غير كلمة مقطوعة)
  const pen = document.createElement("canvas").getContext("2d"), css = getComputedStyle(input);
  pen.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
  const room = input.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight) - 6;
  const fits = (s) => pen.measureText(s).width <= room;
  const pre = EX.every((x) => fits(`مثلاً: ${x}`)) ? "مثلاً: " : "";
  const good = EX.filter((x) => fits(pre + x)), hints = good.length ? good : EX.slice(0, 1);
  input.placeholder = pre + hints[0];
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => { if (!input.value && document.activeElement !== input && !document.hidden) input.placeholder = pre + hints[++k % hints.length]; }, 2800);
  // لينك مباشر: ./?ask=ليجون 5
  const deep = new URLSearchParams(location.search).get("ask");
  if (deep) document.addEventListener("catalogloaded", () => run(deep), { once: true });
})();
