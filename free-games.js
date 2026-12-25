// ألعاب ببلاش من Epic Games (free-games.html). البيانات والمواعيد من epicOffers في common.js
(() => {
  const box = $("#freeGames");
  const EPIC = "https://store.epicgames.com/en-US/free-games";
  const draw = async () => {
    const { live, known, next, when, left } = await epicOffers();
    if (!live.length) {
      box.innerHTML = `<div class="fg__none"><b>مفيش لعبة مجانية شغالة دلوقتي</b><p>${next ? `اللي جاية ${when(next.start)}.` : "أول ما Epic تنزّل عرض جديد هتلاقيه هنا."}</p><a class="btn btn--primary" href="${EPIC}" target="_blank" rel="noopener">صفحة العروض على Epic Games</a></div>`;
      return;
    }
    const card = (g) => `
      <article class="fg__card ${g.img ? "" : "fg__card--plain"}">
        ${g.img ? `<img src="${escapeHtml(g.img)}" alt="" width="1280" height="720">` : ""}
        <div class="fg__txt">
          <span class="fg__free">ببلاش</span>
          <h2 dir="${g.mystery ? "rtl" : "ltr"}">${g.mystery ? "لعبة جديدة نزلت دلوقتي" : escapeHtml(g.title)}</h2>
          <p>خدها قبل ${escapeHtml(when(g.end))}، وتفضل في مكتبتك على طول</p>
          <a class="btn btn--primary" href="${escapeHtml(g.mystery ? EPIC : g.url)}" target="_blank" rel="noopener">خدها من Epic Games</a>
        </div>
        <span class="fg__left"><small>فاضل</small><b>${left(g.end)}</b></span>
      </article>`;
    const list = (known.length ? known : live).slice(0, 2);
    box.innerHTML = `<div class="fg__row fg__row--${list.length}">${list.map(card).join("")}</div>
      ${next ? `<p class="fg__next">اللي بعدها: <b dir="auto">${next.mystery ? "لعبة سر" : escapeHtml(next.title)}</b>، ${when(next.start)}</p>` : ""}`;
  };
  draw();
  setInterval(draw, 60000);
})();
