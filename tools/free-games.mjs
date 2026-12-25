// ============ ألعاب ببلاش من Epic Games ============
// بيتشغل مع كل نشر: بيقرا عروض Epic المجانية (نفس الملف اللي متجرهم بيستخدمه) ويكتب p/epic.json،
// وبينزّل صورة العرض عندنا عشان الصفحة الرئيسية ماتحمّلش من موقع تاني. لو Epic مارديتش، القسم بيستخبى والنشر يكمّل.
// التشغيل: node tools/free-games.mjs <فولدر الموقع>
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const OUT = process.argv[2] || "_site";
const FEED = "https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=en-US&country=EG&allowCountries=EG";
const free = (list) => (list || []).flatMap((g) => g.promotionalOffers || []).filter((o) => o.discountSetting?.discountPercentage === 0);
// لينك صفحة اللعبة: من mappings الأول، والـ productSlug ممكن يكون مصفوفة أو آخره /home
const slugOf = (e) => [e.offerMappings?.[0]?.pageSlug, e.catalogNs?.mappings?.[0]?.pageSlug, e.productSlug].map((s) => (typeof s === "string" ? s.replace(/\/home$/, "") : "")).find((s) => /^[a-z0-9][a-z0-9-]*$/i.test(s));

export function pickGames(data, now = Date.now()) {
  const out = [];
  for (const e of data?.data?.Catalog?.searchStore?.elements || []) {
    const p = e.promotions || {};
    for (const o of [...free(p.promotionalOffers), ...free(p.upcomingPromotionalOffers)]) {
      if (!(Date.parse(o.endDate) > now)) continue;
      const slug = slugOf(e), mystery = /^mystery game/i.test(e.title || "");
      out.push({ title: String(e.title || "").slice(0, 80), mystery, start: o.startDate, end: o.endDate,
        url: slug && !mystery ? `https://store.epicgames.com/en-US/p/${slug}` : "https://store.epicgames.com/en-US/free-games",
        src: (e.keyImages || []).find((i) => i.type === "OfferImageWide" || i.type === "DieselStoreFrontWide")?.url || "" });
    }
  }
  return out.sort((a, b) => Date.parse(a.start) - Date.parse(b.start)).slice(0, 6);
}

if (process.argv[1]?.endsWith("free-games.mjs")) {
  mkdirSync(join(OUT, "p/epic"), { recursive: true });
  let games = [];
  try {
    const res = await fetch(FEED, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    games = pickGames(await res.json());
    let n = 0;
    for (const g of games) {
      const src = g.src; delete g.src;
      if (g.mystery || !/^https:\/\/[a-z0-9.-]+\.(epicgames|unrealengine)\.com\//.test(src)) continue;
      try {
        const r = await fetch(`${src}?w=1280&h=720&resize=1&quality=medium`, { signal: AbortSignal.timeout(20000) });
        const type = r.headers.get("content-type") || "", buf = Buffer.from(await r.arrayBuffer());
        const ext = /png/.test(type) ? "png" : /webp/.test(type) ? "webp" : /jpe?g/.test(type) ? "jpg" : "";
        if (r.ok && ext && buf.length < 3e6) { g.img = `p/epic/${++n}.${ext}`; writeFileSync(join(OUT, g.img), buf); }
      } catch (err) { console.warn("epic image", err.message); }
    }
  } catch (err) { console.warn("epic:", err.message); }
  games.forEach((g) => delete g.src);
  writeFileSync(join(OUT, "p/epic.json"), JSON.stringify({ at: new Date().toISOString(), games }));
  console.log(`epic: ${games.length} games`, games.map((g) => `${g.title} (${g.start} → ${g.end})`).join(" | "));
}
