// ============ بيدوّروا على إيه: كلمات السيرش الذكي (searches) ============
// كل كلمة مستند واحد في الشهر (الكلمة، اتلقى ليها رد ولا لأ، والعدد)، فالقراءة قليلة: شهر واحد بس كل مرة
const SR_LIMIT = 300;
const srCache = {}; // { "2026-12": [{ q, kind, count }] }
const srMonths = () => [0, 1, 2, 3, 4, 5].map((n) => { const [y, m] = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" }).split("-").map(Number); return new Date(Date.UTC(y, m - 1 - n, 1)).toISOString().slice(0, 7); });

async function srLoad(month) {
  if (srCache[month]) return srCache[month];
  let list = [];
  try {
    if (USE_FIREBASE) {
      await loadFirebase(["auth", "firestore"]);
      list = (await firebase.firestore().collection("searches").where("month", "==", month).limit(SR_LIMIT).get()).docs.map((d) => d.data());
    } else list = store.get("gtech-searches-local", []).filter((x) => x.month === month);
    srCache[month] = list;
  } catch (err) {
    console.warn("searches", err);
    return { error: /permission/i.test(String(err.code || err.message)) ? "rules" : "net" };
  }
  return list;
}

const srRows = (list, miss) => (list.length ? `<ol class="sr-list">${list.slice(0, 25).map((x) => `
  <li><b dir="auto">${escapeHtml(x.q)}</b><i style="--w:${Math.max(4, Math.round(x.count / list[0].count * 100))}%"></i><span>${num(x.count)}</span></li>`).join("")}</ol>`
  : `<p class="muted sr-empty">${miss ? "مفيش حاجة لسه. أول ما حد يدوّر على حاجة مش عندك هتظهر هنا." : "لسه مفيش بحث في الشهر ده."}</p>`);

async function renderSearches() {
  const sel = $("#srMonth");
  if (!sel.options.length) sel.innerHTML = srMonths().map((m) => `<option value="${m}">${new Date(m + "-15").toLocaleDateString(LOCALE, { month: "long", year: "numeric" })}</option>`).join("");
  const month = sel.value, list = await srLoad(month);
  if (sel.value !== month || $("#searchesSection").hidden) return;
  if (list.error) {
    $("#srStats").innerHTML = "";
    $("#srMiss").innerHTML = `<p class="sr-empty">${list.error === "rules" ? "القسم محتاج تنشر قواعد الأمان الجديدة (firestore.rules) من Firebase Console مرة واحدة." : "مقدرناش نحمّل الأرقام، جرّب تاني كمان شوية."}</p>`;
    $("#srHit").innerHTML = "";
    return;
  }
  const by = (k) => list.filter((x) => x.kind === k && x.count > 0).sort((a, b) => b.count - a.count), miss = by("miss"), hit = by("hit"), sum = (l) => l.reduce((s, x) => s + x.count, 0), all = sum(list);
  $("#srStats").innerHTML = [
    { icon: "🔎", label: "مرات البحث", value: num(all), hint: `${num(list.length)} كلمة مختلفة` },
    { icon: "🛒", label: "مالقوش طلبهم", value: num(sum(miss)), hint: all ? `${num(Math.round(sum(miss) / all * 100))}% من البحث` : "—" },
    { icon: "⭐", label: "أكتر حاجة ناقصاك", value: miss[0] ? escapeHtml(miss[0].q) : "—", hint: miss[0] ? `${num(miss[0].count)} مرة` : "لسه مفيش", small: true },
  ].map((s) => `<div class="stat card-box"><span class="stat__icon">${s.icon}</span><div><small>${s.label}</small><b class="${s.small ? "vl-best" : ""}">${s.value}</b><em>${s.hint}</em></div></div>`).join("");
  $("#srMiss").innerHTML = srRows(miss, true);
  $("#srHit").innerHTML = srRows(hit, false);
}
$("#srMonth").addEventListener("change", renderSearches);
document.addEventListener("sectionchange", (e) => { if (e.detail === "searches") renderSearches(); });
