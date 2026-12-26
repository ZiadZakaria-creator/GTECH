// ============ Service Worker: بيخلّي المتجر يتسطب كتطبيق ويفتح من غير نت ============
// الصفحات والملفات: من النت الأول (عشان التحديثات توصل على طول)، ولو مفيش نت من النسخة المحفوظة.
// الصور: من المحفوظ الأول عشان السرعة.
const VERSION = "gtech-v215";
const CORE = [
  "./", "index.html", "policies.html", "product.html", "reserve.html", "fit.html", "test.html", "original.html", "typing.html", "business.html", "free-games.html", "wishlist.html", "checkout.html", "compare.html", "myorders.html",
  "styles.css", "i18n.js", "i18n-en.js", "data.js", "firebase-config.js", "analytics.js", "core.js", "logo-fx.js", "float-images.js", "catalog.js", "common.js", "visits.js",
  "api.js", "tracking.js", "shipping.js", "reviews.js", "payment.js", "email.js", "alerts.js", "home.js", "home-extras.js", "free-games.js", "product.js", "fit-data.js", "fit.js", "ask.js", "tech-data.js", "test.js", "original.js", "typing.js", "business.js", "reserve.js", "wishlist.js",
  "checkout.js", "compare.js", "myorders.js", "icons/icon-192.png", "manifest.webmanifest",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Firebase و EmailJS والخطوط وأي حاجة من برّه: زي ما هي من غير تدخل
  if (req.method !== "GET" || url.origin !== location.origin) return;
  // الفيديوهات بتتحمّل حتة حتة (Range) — المتصفح يتعامل معاها مباشرة
  if (url.pathname.includes("/videos/")) return;

  if (/\/(images|icons|p\/img)\//.test(url.pathname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    })));
    return;
  }

  // no-cache: بيسأل السيرفر كل مرة (لو الملف متغيرش بيرجع 304 صغير) عشان التحديثات توصل على طول
  e.respondWith(
    fetch(req.mode === "navigate" ? req : new Request(req, { cache: "no-cache" }))
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(async () =>
        (await caches.match(req)) ||
        (await caches.match(req, { ignoreSearch: true })) ||
        (req.mode === "navigate" ? caches.match("index.html") : Response.error()))
  );
});
