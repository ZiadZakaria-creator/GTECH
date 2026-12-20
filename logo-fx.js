// ============ حركة اللوجو في الهيدر: المربع بيتبني، الـ G بتترسم، TECH بتظهر حرف حرف بشعاع نور، وهالة ورا الكلمة، وMASR بتتكتب ============
// بتشتغل أول ما الصفحة تفتح، وتتعاد كل 25 ثانية لو الهيدر ظاهر، ولما الماوس يعدّي على اللوجو. مع «تقليل الحركة» مفيش أي حركة.
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const logo = document.querySelector(".header .logo");
  if (!logo) return;
  const split = (el, cls) => {
    if (!el) return;
    const t = el.textContent.trim();
    el.textContent = "";
    [...t].forEach((c, i) => {
      const s = document.createElement("span");
      s.className = cls;
      s.style.setProperty("--i", i);
      s.textContent = c;
      el.appendChild(s);
    });
  };
  const mark = logo.querySelector(".logo__mark");
  if (mark && !mark.querySelector(".lfx-g")) mark.innerHTML = `<span class="lfx-g">${mark.textContent.trim()}</span>`;
  split(logo.querySelector(".logo__text"), "lfx-ch");
  split(logo.querySelector(".logo__sub"), "lfx-ch");
  logo.classList.add("logo--fx");

  const DUR = 2300;
  let playing = false;
  function play() {
    if (playing) return;
    playing = true;
    logo.style.setProperty("--lfx-w", `${logo.offsetWidth + 30}px`);
    logo.classList.remove("is-intro");
    void logo.offsetWidth; // يعيد الحركة من الأول
    logo.classList.add("is-intro");
    setTimeout(() => { logo.classList.remove("is-intro"); playing = false; }, DUR);
  }
  const start = () => setTimeout(play, 250);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
  setInterval(() => { if (!document.hidden && window.scrollY < 300) play(); }, 25000);
  logo.addEventListener("mouseenter", play);
})();
