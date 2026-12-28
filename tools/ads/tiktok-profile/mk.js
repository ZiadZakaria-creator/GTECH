const {chromium}=require('playwright'),fs=require('fs');const R='/home/user/GTECH/images/',F='/tmp/claude-0/s/311022657943/scratchpad/yt/';
const b=(p,m)=>`data:${m};base64,`+fs.readFileSync(p).toString('base64'),im=p=>b(R+p+'.webp','image/webp');
const ff=[['arabic','U+0600-06FF'],['latin','U+0-24F']].map(([s,u])=>`@font-face{font-family:A;font-weight:900;src:url(${b(F+'pk_fontsource-alexandria/files/alexandria-'+s+'-900-normal.woff2','font/woff2')});unicode-range:${u}}`).join('');
// x,y = مركز المنتج ، w العرض ، r الدوران
const P=[['hero/51',235,490,320,-11],['float/81',1690,465,400,14],['hero/68',1465,800,165,16],['cut/84',470,800,235,-12],['hero/29',960,850,690,-3],['hero/109',1770,830,185,10],['cut/54',150,880,225,-12]];
const T={a:{bg:'#2457F5',d1:'#1B45D0',d2:'#3E72FF',c1:'#FF5C7A',c2:'#FFC93C',c3:'#16D3B0',t:'#fff',h:'#FFD84A',sh:'rgba(6,20,80,.42)'},b:{bg:'#F1ECFF',d1:'#DDD2FF',d2:'#FFFFFF',c1:'#7B4DFF',c2:'#FF7A59',c3:'#2FC9F2',t:'#17123A',h:'#6A35F2',sh:'rgba(40,20,110,.28)'}};
(async()=>{const br=await chromium.launch();
for(const k of ['a','b']){const c=T[k],p=await br.newPage({viewport:{width:1920,height:1080}});
await p.setContent(`<style>${ff}*{margin:0}body{width:1920px;height:1080px;overflow:hidden;background:${c.bg};position:relative;font-family:A}
svg,.p{position:absolute}.t{position:absolute;left:0;right:0;top:350px;text-align:center;direction:rtl;font-weight:900;line-height:1;color:${c.t}}.t div{font-size:92px;height:144px;display:flex;justify-content:center;align-items:center}.t div+div{color:${c.h}}</style>
<svg width=1920 height=1080><circle cx=960 cy=600 r=760 fill="${c.d1}"/><circle cx=960 cy=560 r=560 fill="${c.d2}" opacity=.55 /><circle cx=215 cy=540 r=255 fill="${c.c1}"/><circle cx=1700 cy=500 r=265 fill="${c.c2}"/><circle cx=960 cy=1010 r=330 fill="${c.c3}"/></svg>
${P.map(([f,x,y,w,r])=>`<img class=p src="${im(f)}" style="left:${x}px;top:${y}px;width:${w}px;transform:translate(-50%,-50%) rotate(${r}deg);filter:drop-shadow(14px 22px 0 ${c.sh})">`).join('')}
<div class=t><div><span>كل اللي محتاجه</span></div><div><span>لسيت-أب الجيمنج</span></div></div>`);
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
console.log(k,await p.evaluate(()=>[...document.querySelectorAll('.t span')].map(s=>{const r=s.getBoundingClientRect();return[r.left,r.right,r.top,r.bottom].map(Math.round)})));
await p.screenshot({path:`bg-${k}.png`});await p.close()
// محاكاة تقريبية لشكل البروفايل على الموبايل
const q=await br.newPage({viewport:{width:393,height:560},deviceScaleFactor:2});const dark=k=='a',G=dark?'0,0,0':'255,255,255',fg=dark?'#fff':'#111';
await q.setContent(`<style>${ff}*{margin:0;box-sizing:border-box}body{background:rgb(${G});color:${fg};font:14px A,Arial;position:relative;height:560px;overflow:hidden}.b{position:absolute;inset:0 0 auto 0;height:164px;background:url(data:image/png;base64,${fs.readFileSync(`bg-${k}.png`).toString('base64')}) center/cover}.b:after{content:'';position:absolute;inset:88px 0 0;background:linear-gradient(rgba(${G},0),rgb(${G}))}.av{position:absolute;right:16px;top:110px;width:96px;height:96px;border-radius:50%;background:#0B1B3E;border:2px solid rgb(${G})}.n{position:absolute;left:16px;top:140px;font-size:20px;font-weight:900}.s{position:absolute;left:16px;top:172px;opacity:.8}.st{position:absolute;top:16px;left:0;right:0;display:flex;justify-content:space-between;padding:0 28px;font:700 15px Arial;color:#fff}.i{position:absolute;top:11px;left:134px;width:125px;height:36px;border-radius:20px;background:#000}</style><div class=b></div><div class=st><span>9:41</span><span>100%</span></div><div class=i></div><div class=av></div><div class=n>GTECH MASR</div><div class=s>@gtech_masr</div>`);
await q.waitForTimeout(200);await q.screenshot({path:`sim-${k}.png`});await q.close()}
await br.close()})()
