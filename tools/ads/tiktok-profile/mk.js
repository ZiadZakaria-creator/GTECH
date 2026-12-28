const {chromium}=require('playwright'),fs=require('fs');const R='/home/user/GTECH/images/',F='/tmp/claude-0/s/311022657943/scratchpad/yt/';
const b=(p,m)=>`data:${m};base64,`+fs.readFileSync(p).toString('base64'),im=p=>b(R+p+'.webp','image/webp');
const ff=[['arabic','U+0600-06FF'],['latin','U+0-24F']].map(([s,u])=>`@font-face{font-family:A;font-weight:900;src:url(${b(F+'pk_fontsource-alexandria/files/alexandria-'+s+'-900-normal.woff2','font/woff2')});unicode-range:${u}}`).join('');
// x,y = مركز المنتج ، w العرض ، r الدوران
const P=[['hero/51',165,500,275,-11],['float/81',1640,500,420,12],['hero/68',1400,800,170,14],['cut/14',375,840,122,-12],['hero/29',860,800,700,-3],['hero/109',1745,850,185,10],['cut/54',120,860,215,-12]];
const T={a:{bg:'#2457F5',d1:'#1B45D0',d2:'#3E72FF',c1:'#FF5C7A',c2:'#FFC93C',c3:'#16D3B0',t:'#fff',h:'#FFD84A',sh:'rgba(6,20,80,.42)'},b:{bg:'#F1ECFF',d1:'#DDD2FF',d2:'#FFFFFF',c1:'#7B4DFF',c2:'#FF7A59',c3:'#2FC9F2',t:'#17123A',h:'#6A35F2',sh:'rgba(40,20,110,.28)'}};
(async()=>{const br=await chromium.launch();
for(const k of ['a','b']){const c=T[k],p=await br.newPage({viewport:{width:1920,height:1080}});
await p.setContent(`<style>${ff}*{margin:0}body{width:1920px;height:1080px;overflow:hidden;background:${c.bg};position:relative;font-family:A}
svg,.p{position:absolute}.t{position:absolute;left:0;width:1650px;top:382px;text-align:center;direction:rtl;line-height:1;color:#fff}.t div{height:170px;display:flex;justify-content:center;align-items:center}.t span{font-size:100px;white-space:nowrap}.t i{font-style:normal;color:#FFD84A}${k=='b'?'.t span{background:#5B2BE0;border-radius:44px;padding:42px 42px 30px;font-size:92px}':''}</style>
<svg width=1920 height=1080><circle cx=960 cy=600 r=760 fill="${c.d1}"/><circle cx=960 cy=560 r=560 fill="${c.d2}" opacity=.55 /><circle cx=145 cy=530 r=205 fill="${c.c1}"/><circle cx=1660 cy=520 r=290 fill="${c.c2}"/><circle cx=860 cy=960 r=330 fill="${c.c3}"/></svg>
${P.map(([f,x,y,w,r])=>`<img class=p src="${im(f)}" style="left:${x}px;top:${y}px;width:${w}px;transform:translate(-50%,-50%) rotate(${r}deg);filter:drop-shadow(14px 22px 0 ${c.sh})">`).join('')}
<div class=t><div><span>سيت-أبك يبدأ <i>هنا</i></span></div></div>`);
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
console.log(k,await p.evaluate(()=>[...document.querySelectorAll('.t span')].map(s=>{const r=s.getBoundingClientRect();return[r.left,r.right,r.top,r.bottom].map(Math.round)})));
await p.screenshot({path:`bg-${k}.png`});await p.close()
}
await br.close()})()
