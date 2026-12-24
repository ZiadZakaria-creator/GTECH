// ============ لوحة التحكم: أرقام لاتيني (45,915) بدل ٤٥٬٩١٥ ============
// بيتحمّل في اللوحة بس وقبل core.js: أي رقم أو تاريخ مطلوب بـ "ar-EG" بيطلع بنفس الكلام العربي وأرقام أوضح في الجداول.
(function () {
  const en = typeof IS_EN !== "undefined" && IS_EN; // اللوحة بالإنجليزي: الشهور كمان إنجليزي
  const fix = (l) => (l === "ar-EG" ? (en ? "en-GB" : "ar-EG-u-nu-latn") : l);
  for (const [proto, names] of [[Number.prototype, ["toLocaleString"]], [Date.prototype, ["toLocaleString", "toLocaleDateString", "toLocaleTimeString"]]]) {
    names.forEach((n) => {
      const orig = proto[n];
      proto[n] = function (l, o) { return orig.call(this, fix(l), o); };
    });
  }
})();
