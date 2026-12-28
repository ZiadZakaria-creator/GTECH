// «افهمها صح» الشروحات الطويلة: 1920×1080. الكلام (L) هو اللي بيحدد التوقيت.
const W=1920,H=1080,out=document.getElementById('c').getContext('2d'),g=out;g.imageSmoothingQuality='high';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,u)=>a+(b-a)*u,Eo=x=>1-Math.pow(1-x,3),Ei=x=>x*x*x,Eq=x=>1-Math.pow(1-x,5),Eb=x=>{x=cl(x);const c=1.5;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)},Es=x=>{x=cl(x);return x*x*(3-2*x)},Eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const kf=(t,k,E=Eio)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lp(k[i-1][1],k[i][1],E((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k[k.length-1][1]};
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)},isAr=s=>/[\u0600-\u06FF]/.test(s),TAU=Math.PI*2;
const mix=(a,b,u)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),p=h(a),q=h(b);return'#'+p.map((v,i)=>Math.round(lp(v,q[i],cl(u))).toString(16).padStart(2,'0')).join('')};
const box=(x,y,w,h,r,c)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2));g.fill()},circ=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,Math.max(0,r),0,7);g.fill()};
const line=(P,w,c,d)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';if(d)g.setLineDash(d);g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();if(d)g.setLineDash([])};
const poly=(P,c)=>{g.fillStyle=c;g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()};
const grad=(x0,y0,x1,y1,...c)=>{const G=g.createLinearGradient(x0,y0,x1,y1);c.forEach((k,i)=>G.addColorStop(i/(c.length-1),k));return G};
const at=(x,y,s,r,f,a=1)=>{if(s<=0||a<=0)return;g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(s,s);g.globalAlpha*=a;f();g.restore()};
const log=(s,a,b,c,d,k='T')=>{if(!window.LOG||g.globalAlpha<.6)return;const T=g.getTransform(),X=[[a,b],[c,b],[a,d],[c,d]].map(([x,y])=>[T.a*x+T.c*y+T.e,T.b*x+T.d*y+T.f]);LOG.push({k,s,a:Math.min(...X.map(p=>p[0])),b:Math.min(...X.map(p=>p[1])),c:Math.max(...X.map(p=>p[0])),d:Math.max(...X.map(p=>p[1]))})};
const met=(s,z,w)=>{g.font=`${w||900} ${z}px ${isAr(s)?'A':w==600?'A':'O'}`;g.direction=isAr(s)?'rtl':'ltr';g.textBaseline='alphabetic';return g.measureText(s)};
// كتابة: cy نص الحبر الحقيقي. o: p وقت من الظهور، q وقت لحد الاختفاء، al، mw، w، ns من غير حركة
function tc(s,x,cy,z,c,o={}){if(!s)return 0;const p=o.p??9,q=o.q??9;if(p<0||q<=0)return 0;g.textAlign=o.al||'center';let m=met(s,z,o.w);const mw=o.mw||1660;if(m.width>mw){z*=mw/m.width;m=met(s,z,o.w)}const A=m.actualBoundingBoxAscent,D=m.actualBoundingBoxDescent,u=Eq(cl(p/.4));g.save();g.translate(x,cy+lp(26,0,u));g.globalAlpha*=cl(p/.18)*cl(q/.2);g.textAlign=o.al||'center';met(s,z,o.w);g.fillStyle=c;g.fillText(s,0,A-(A+D)/2);if(p>.45&&q>.25&&!o.nl)log(s,-m.actualBoundingBoxLeft,-(A+D)/2,m.actualBoundingBoxRight,(A+D)/2);g.restore();return m.width}
function pill(s,x,cy,z,bg,ink,o={}){const p=o.p??9;if(p<0)return;const m=met(s,z,o.w),w=m.width+z*1.3,h=z*1.75,u=Eb(p/.35);at(x,cy,u*(o.k||1),o.r||0,()=>{const X=o.al=='right'?-w:o.al=='left'?0:-w/2;box(X,-h/2,w,h,o.rd??h/2,bg);tc(s,X+w/2,0,z,ink,{w:o.w})});return w}
const sp=(t,a,d=.45)=>Eb((t-a)/d),fd=(t,a,d=.3)=>cl((t-a)/d);
function tick(x,y,s,c,k=1){if(k<=0)return;const a=cl(k/.4),b=cl((k-.4)/.6),P=[[-54,4],[-14,46],[60,-44]].map(([p,q])=>[x+p*s,y+q*s]),L=[P[0],[lp(P[0][0],P[1][0],a),lp(P[0][1],P[1][1],a)]];if(b>0)L.push([lp(P[1][0],P[2][0],b),lp(P[1][1],P[2][1],b)]);line(L,24*s,c)}
function cross(x,y,s,c,k=1){if(k<=0)return;const a=cl(k/.5),b=cl((k-.5)/.5);line([[x-42*s,y-42*s],[lp(x-42*s,x+42*s,a),lp(y-42*s,y+42*s,a)]],24*s,c);if(b>0)line([[x+42*s,y-42*s],[lp(x+42*s,x-42*s,b),lp(y-42*s,y+42*s,b)]],24*s,c)}
const bez=(P,u)=>{const v=1-u;return[0,1].map(i=>v*v*v*P[0][i]+3*v*v*u*P[1][i]+3*v*u*u*P[2][i]+u*u*u*P[3][i])};
// كابل وفيه نبضات ماشية
function cable(P,w,c,t,pc,o={}){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();const n=40,e=Math.max(1,Math.round(n*(o.k??1)));for(let i=0;i<=e;i++){const p=bez(P,i/n);i?g.lineTo(...p):g.moveTo(...p)}g.stroke();if(pc&&(o.k??1)>=1)for(let i=0;i<(o.n||4);i++){const u=((t*(o.v||.5)+i/(o.n||4))%1+1)%1,p=bez(P,u);circ(...p,(o.r||w*.55)*(.8+.3*Math.sin(u*Math.PI)),pc)}}
// خلفية: لون وبقع كبيرة بتتحرك بهدوء
function bgr(t,c,k,seed=0){g.fillStyle=c;g.fillRect(-80,-80,W+160,H+160);for(let i=0;i<3;i++){const r=[620,460,540][i];circ([1650,240,900][i]+60*Math.sin(t*.13+i*2+seed),[120,980,1280][i]+40*Math.cos(t*.11+i+seed),r,k)}}
const head=(s,c,p,o={})=>tc(s,1800,o.y||140,o.z||78,c,{al:'right',p,...o});
// ===== الفيلم =====
const F={sc:[],st:[]};let CR=11.2;
const letters=s=>s.replace(/[\u064B-\u0652\s.,،؟!:«»\-]/g,'').length;
function film(o){Object.assign(F,o);let T=0;F.vo=[];F.sfx=[];F.cuts=[];F.sc.forEach((s,i)=>{let x=s.a??.55;s.T=T;s.S=[];s.E=[];s.L.forEach(l=>{const[a,gap,ds]=Array.isArray(l)?l:[l];s.S.push(x);const d=ds||Math.max(1,letters(a)/CR+.25);x+=d;s.E.push(x);F.vo.push([+(T+s.S.at(-1)).toFixed(2),+(T+x).toFixed(2),a,i]);x+=gap??.38});s.D=x+(s.z??.45);(s.x?s.x(s.S,s.E):[]).forEach(q=>F.sfx.push([+(T+q[0]).toFixed(3),q[1],q[2]]));T+=s.D;if(i<F.sc.length-1){F.cuts.push(+T.toFixed(3));F.sfx.push([+(T-.22).toFixed(3),'whoosh',.35])}});F.dur=+T.toFixed(3);window.META={dur:F.dur,cuts:F.cuts,sfx:F.sfx,vo:F.vo,ch:F.sc.filter(s=>s.ch).map(s=>[+s.T.toFixed(2),s.ch])};
 Promise.all(['900 40px A','600 40px A','900 40px O'].map(f=>document.fonts.load(f,'سعر G5'))).then(()=>window.ready=1)}
function draw(i,t){const s=F.sc[i];g.save();const z=1+.0016*t;g.translate(W/2,H/2);g.scale(z,z);g.translate(-W/2,-H/2);g.globalAlpha=1;s.d(t,s.S,s.E,s.D);g.restore();g.globalAlpha=1}
window.frame=t=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;let i=0;F.cuts.forEach((c,j)=>{if(t>=c)i=j+1});draw(i,t-F.sc[i].T);
 // نقلة: لون بيعدّي بالعرض
 F.cuts.forEach((c,j)=>{const d=.26;if(t<c-d||t>c+d+.05)return;const a=Eo(cl((t-c+d)/d)),b=Ei(cl((t-c-.05)/d));g.fillStyle=F.wc[j%F.wc.length];g.beginPath();const x0=lp(-260,W+260,a),x1=lp(-260,W+260,b);g.moveTo(x1+110,0);g.lineTo(x0+110,0);g.lineTo(x0-110,H);g.lineTo(x1-110,H);g.fill()})};
// آخر كل فيديو
function outro(t,S,o){bgr(t,o.bg,o.bg2);tc(o.top||'سؤال ليك',960,250,58,o.a,{p:t-.1});const z=o.z||104;(o.q).forEach((q,i)=>tc(q,960,400+i*168,z,WH,{p:t-S[0]-i*.35,mw:1560}));const u=sp(t,S[1]??S[0]+1.6);at(960,775,u,0,()=>{box(-430,-62,860,124,62,o.b);tc(o.cta||'اكتبها في الكومنتات 👇',0,0,52,o.bi||WH,{nl:1})});tc('GTECH MASR',960,930,60,WH,{p:t-(S[1]??S[0]+1.6)-.4})}
const WH='#FFFFFF';
