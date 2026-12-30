// شورتس «هوك بيغلّط المتوقع»: كابشن كبير فوق (زي حلقة الـ DPI) ومن غير شريط غامق تحت، ونقلات مختلفة لكل حلقة
let PU=[];let CAPS={a:'#fff',b:'#FFD84A',sh:0};
cap=function(t,VO){VO.forEach(([a,b,x,y,o],i)=>{const e=VO[i+1]?VO[i+1][0]:99,L=i==VO.length-1;if(t<a||(t>e&&!L))return;const st={...CAPS,...(o||{})};g.save();if(st.sh){g.shadowColor=st.sh;g.shadowBlur=26;g.shadowOffsetY=6}const p=t-a+.05,q=L?9:e-t;let en;if(st.box){const B1=(s,cy,z,c,ink,pp,r)=>{if(pp<0||q<=0)return;const m=met(s,z),k=Math.min(1,800/m.width),w=m.width*k+90,u=Eb(cl(pp/.25))*cl(q/.08);at(540,cy,u,()=>{box(-w/2+10,-68+12,w,136,st.r??20,'rgba(0,0,0,.28)');box(-w/2,-68,w,136,st.r??20,c);cyx(s,0,0,z*k,ink,{mw:800})},r)};B1(x,286,82,st.box[0],st.a,p,-.02);if(y)B1(y,436,92,st.box[1],st.b,p-.28,.015)}else{en=tx(x,540,206,84,st.a,{p,q,mw:900});if(y)tx(y,540,en+36,98,st.b,{p:p-.28,q,mw:900})}g.restore()});if(window.GT0)cyx('GTECH MASR',540,CAPS.gy||1478,56,CAPS.g||CAPS.a,{p:t-GT0})};
run=function(C,SC0,VO,DUR,tr='circle',sfx=[]){
 // كاميرا بتقرّب بهدوء طول المشهد، عشان مفيش لحظة واقفة
 const SC=SC0.map((f,i)=>t=>{const u=t-(i?C[i-1]:0);g.save();g.translate(540+5*sin(t*1.3),900+6*cos(t*1.1));const z=1.012+.0095*u+PU.reduce((a,p)=>a+.045*dec(t,p,.12),0);g.scale(z,z);g.translate(-540,-900);f(t);g.restore()});scene=t=>{const R=()=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over'};R();let i=0;C.forEach((c,j)=>{if(t>=c)i=j+1});
 const j=C.findIndex(c=>t>=c&&t<c+.34),p=j<0?1:Eio((t-C[j])/.34);
 if(j>=0&&tr=='up'){g.save();g.translate(0,1920*(1-p));SC[i](t);R();g.restore();g.save();g.translate(0,-1920*p);g.beginPath();g.rect(0,0,1080,1920);g.clip();SC[j](C[j]-.001);g.restore();R()}
 else if(j>=0&&tr=='side'){g.save();g.translate(1080*(1-p),0);SC[i](t);g.restore();g.save();g.translate(-1080*p,0);g.beginPath();g.rect(0,0,1080,1920);g.clip();SC[j](C[j]-.001);g.restore();R()}
 else{SC[i](t);R();if(j>=0&&tr=='circle'){g.save();g.beginPath();g.rect(-50,-50,1200,2050);g.arc(540,950,1300*p,0,TAU,true);g.clip();SC[j](C[j]-.001);R();g.restore()}
 if(j>=0&&tr=='blink'){const k=1-Math.abs(2*p-1),h=960*k;g.fillStyle='#05060C';g.fillRect(0,0,1080,h);g.fillRect(0,1920-h,1080,h+2);if(p<.5){g.save();g.beginPath();g.rect(0,h,1080,1920-2*h);g.clip();SC[j](C[j]-.001);R();g.restore()}}
 if(j>=0&&tr=='diag'){g.save();const x=lp(-900,1500,p);g.beginPath();g.moveTo(x,0);g.lineTo(2400,0);g.lineTo(2400,1920);g.lineTo(x-420,1920);g.closePath();g.clip();SC[j](C[j]-.001);R();g.restore();line([[x,0],[x-420,1920]],34,WH)}}
 cap(t,VO);g.globalAlpha=1};film({dur:DUR,cuts:C,wc:[],sc:[],sfx});META.vo=VO};
const hrs=n=>n+' '+(n>2&&n<11?'ساعات':'ساعة');
const flat=c=>{g.fillStyle=c;g.fillRect(-400,-400,1880,2720)};
// موبايل بوش: x,y المركز، ومقاسه 260×470
function phone(t,o={}){const c=o.c||'#1A2038',s=o.s||['#5CC8FF','#2A6BFF'];shd(40,20,()=>box(-138,-245,276,490,52,c));g.fillStyle=lin(0,-230,0,230,...s);RR(-122,-229,244,458,40);g.fill();if(o.fill!=null){g.save();RR(-122,-229,244,458,40);g.clip();const y=229-458*o.fill;g.fillStyle=o.fc||'#35D07F';g.beginPath();g.moveTo(-130,240);for(let x=-130;x<=130;x+=10)g.lineTo(x,y+7*sin(x*.04+t*5));g.lineTo(130,240);g.fill();g.restore()}if(o.draw){g.save();RR(-122,-229,244,458,40);g.clip();o.draw();g.restore()}box(-36,-216,72,18,9,c);if(o.f!==0)at(0,o.fy||-20,.98,()=>face({gap:52,e:.82,mw:.9,my:80,ink:'#0C1430',bl:blink(t+(o.bo||0)),...o}))}
const bubble=(x,y,w,h,s,z,c,ink,d=1)=>{shd(24,10,()=>{box(x-w/2,y-h/2,w,h,40,c);poly([[x+d*w*.18,y+h/2-6],[x+d*w*.34,y+h/2-6],[x+d*w*.36,y+h/2+46]],c)});log('C','b'+s,x-w/2,y-h/2,x+w/2,y+h/2);cyx(s,x,y,z,ink,{mw:w-60})};
const boom=(x,y,t,T,c,R=300)=>{const p=(t-T)/.45;if(p<0||p>1)return;g.save();g.globalAlpha=1-p;g.strokeStyle=c;g.lineWidth=30*(1-p)+3;g.beginPath();g.arc(x,y,R*Eo(p),0,TAU);g.stroke();g.restore()};
const cnt=(t,a,d,x,y)=>lp(x,y,Eo(cl((t-a)/d)));

const F0=face;face=o=>F0(o.m=='smile'&&o.brow>0?{...o,brow:-.1,by:(o.by||0)+o.brow*.7}:o);
const P0=plate;plate=(x,y,w,h,...a)=>P0(x,y,w,h+18,...a);
