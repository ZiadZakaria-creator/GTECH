# أدوات تصميم إعلانات GTECH

مش بتتنشر على الموقع: `deploy.yml` بينسخ ملفات الروت و `icons` و `admin` و `images` و `videos` بس.

- `shot.js`: بيصوّر صفحات HTML لصور PNG بـ Playwright و deviceScaleFactor 2. بيسمح بالملفات المحلية و Google Fonts بس.
  ```
  node tools/ads/shot.js jobs.json   # jobs = [[htmlPath, outPng, width, height], ...]
  ```
- `templates/`: سكريبتات Python حقيقية اتعمل بيها إعلانات قبل كده. كل سكريبت بيكتب HTML لبوست 1080×1350 وستوري 1080×1920، ويشغّل `shot.js`، ويحوّل الصور لـ JPG بـ ffmpeg، ويعمل معاينة بـ montage.
  - `three-products-lineup.py`: إعلان «اختار ماوسك» لـ 3 منتجات جنب بعض.
  - `single-product-ring.py`: منتج واحد جوه حلقة منوّرة، وحواليه كروت المميزات (G309).
  - `notice-announcement.py`: تنبيه (مشكلة رقم الواتساب).

السكريبتات معمولة عشان تشتغل من فولدر في الـ scratchpad. قبل ما تشغّلها، غيّر مسارات `SP` و `LOGO` وصور المنتجات المقصوصة.
الستايل والقواعد في `docs/HANDOFF.md` (قسم 4-ب).
