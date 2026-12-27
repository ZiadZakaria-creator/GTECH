// سلسلة «افهمها صح»: أدوات الرسم المشتركة. 100 BPM
const B=.6,VI='#6D3FE8',BL='#1F5BE0',RD='#E0314A',GR='#0F9A63',OR='#F07A1A',NV='#0C1430',LT='#EEF1F8',INK='#0C1430',YE='#FFC62E',WH='#fff',MU='#5A6788';
const cv=document.getElementById('c'),out=cv.getContext('2d'),buf=document.createElement('canvas');buf.width=1080;buf.height=1920;let g=buf.getContext('2d');g.imageSmoothingQuality='high';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,u)=>a+(b-a)*u,Eo=x=>1-Math.pow(1-x,3),Ei=x=>x*x*x,Eq=x=>1-Math.pow(1-x,5),Eb=x=>{const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)},Eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,Es=x=>x*x*(3-2*x);
const kf=(t,k,E=Eio)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lp(k[i-1][1],k[i][1],E((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k[k.length-1][1]};
const dec=(t,a,k=.1)=>t<a?0:Math.exp(-(t-a)/k),bt=t=>Math.exp(-((t%B+B)%B)/.1),rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const isAr=s=>/[\u0600-\u06FF]/.test(s);const IM={};const im=(n,f)=>new Promise((r,j)=>{const m=new Image();m.onload=()=>r();m.onerror=()=>j(f);m.src=f;IM[n]=m});
const SP={};function bake(n){const m=IM[n],p=60,c=document.createElement('canvas');c.width=m.width+2*p;c.height=m.height+2*p;const x=c.getContext('2d');x.shadowColor='rgba(8,12,40,.42)';x.shadowBlur=42;x.shadowOffsetY=24;x.drawImage(m,p,p);SP[n]={c,p,w:m.width,h:m.height}}
const boot=ns=>(async()=>{await Promise.all([...ns.map(n=>im(n,`a/${n}.png`)),...['900 40px A','600 40px A','900 40px O'].map(f=>document.fonts.load(f,'سعر G5'))]);ns.forEach(bake);window.ready=1})();
function pic(n,x,y,h,rot=0,k=1){const s=SP[n],q=h/s.h*k;g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(q,q);g.drawImage(s.c,-s.w/2-s.p,-s.h/2-s.p);g.restore()}
const log=(k,s,a,b,c,d)=>{if(!window.LOG)return;const T=g.getTransform();LOG.push({k,s,a:T.a*a+T.e,b:T.d*b+T.f,c:T.a*c+T.e,d:T.d*d+T.f})};
const met=(s,z,w)=>{g.font=`${w||900} ${z}px ${isAr(s)?'A':'O'}`;g.direction=isAr(s)?'rtl':'ltr';g.textBaseline='alphabetic';return g.measureText(s)};
// top = أول حبر في السطر، وبترجع آخر حبر. o.p وقت من ظهوره، o.q وقت لحد ما يختفي
function tx(s,x,top,z,c,o={}){const p=o.p??9,q=o.q??9;g.textAlign=o.al||'center';let m=met(s,z,o.w);const mw=o.mw||920;if(m.width>mw){z*=mw/m.width;m=met(s,z,o.w)}const A=m.actualBoundingBoxAscent,D=m.actualBoundingBoxDescent,end=top+A+D;if(p<0||q<=0)return end;const u=Eq(cl(p/.22)),sc=lp(1.12,1,u)*(1+(o.b||0)),cy=top+(A+D)/2;g.save();g.translate(x,cy);g.scale(sc,sc);g.globalAlpha=cl(p/.08)*cl(q/.1);g.textAlign=o.al||'center';met(s,z,o.w);g.fillStyle=c;g.fillText(s,0,A-(A+D)/2);if(p>.24&&q>.12)log('T',s,-m.actualBoundingBoxLeft,-(A+D)/2,m.actualBoundingBoxRight,(A+D)/2);g.restore();return end}
const say=(t,a,b,s,x,y,z,c,o={})=>tx(s,x,y,z,c,{...o,p:t-a,q:b-t});
const box=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const line=(pts,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()};
// اسم السلسلة: ثابت في نفس المكان في كل الحلقات
function badge(c,ink=WH){box(380,106,320,88,44,c);log('C','badge',380,106,700,194);const m=met('افهمها صح',42);tx('افهمها صح',540,150-(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)/2,42,ink)}
// آخر كل حلقة: الخلاصة، والسؤال، واسم القناة
function outro(t,T,bg,ink,L,q,c,v){g.fillStyle=bg;g.fillRect(-60,-60,1200,2040);badge(c);let y=tx('الخلاصة',540,300,58,ink===WH?'#B9C4E8':MU,{p:t-T})+64;L.forEach(([s,z,k],i)=>{y=tx(s,540,y,z,k,{p:t-T-(.5+i*1.5)*B})+58});
 if(v&&t>T+2.6*B){const u=Eb(cl((t-T-2.6*B)/.3));g.save();g.translate(540,870);g.scale(u,u);v(t);g.restore()}
 const a=T+4*B,p=t-a,h=250,Y=1080;if(p>-.05){const u=Eb(cl((p+.05)/.3))*(1+.012*bt(t));g.save();g.translate(540,Y+h/2);g.scale(u,u);g.translate(-540,-Y-h/2);box(90,Y,900,h,60,c);log('C','q',90,Y,990,Y+h);const m=met(q,84),z=Math.min(84,84*740/m.width),m2=met(q,z);tx(q,540,Y+h/2-(m2.actualBoundingBoxAscent+m2.actualBoundingBoxDescent)/2,z,WH,{mw:800});g.restore()}
 tx('GTECH MASR',540,1408,70,ink,{p:t-a-B})}
// نقلة: لون الحلقة بيعدّي بالطول
function wipe(t,TS,cs){TS.forEach((T,i)=>{const d=.2;if(t<T-d||t>T+d+.04)return;const a=Eo(cl((t-T+d)/d)),b=Ei(cl((t-T-.04)/d));g.fillStyle=cs[i%cs.length];g.beginPath();const y0=lp(2120,-200,a),y1=lp(2120,-200,b);g.moveTo(0,y0);g.lineTo(1080,y0-160);g.lineTo(1080,y1-160);g.lineTo(0,y1);g.fill()})}
const EPS={};function film(o){Object.assign(EPS,o);window.META={dur:o.dur,sfx:o.sfx,cuts:o.cuts};boot(o.img||[])}
function scene(t){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;let sh=0;for(const[a,k]of EPS.hit||[])sh+=k*dec(t,a,.07);g.fillStyle=NV;g.fillRect(0,0,1080,1920);g.save();const z=1+sh*.0012;g.translate(540+Math.sin(t*151)*sh*.4,960+Math.cos(t*173)*sh*.5);g.scale(z,z);g.translate(-540,-960);let i=0;EPS.cuts.forEach((c,j)=>{if(t>=c)i=j+1});const zz=1+.0042*(t-(i?EPS.cuts[i-1]:0));g.translate(540,820);g.scale(zz,zz);g.translate(-540,-820);EPS.sc[i](t);g.restore();g.globalAlpha=1;wipe(t,EPS.cuts,EPS.wc)}
window.frame=(t,n=1,sh=1/120)=>{if(n<=1){scene(t);out.globalAlpha=1;out.drawImage(buf,0,0);return}for(let i=0;i<n;i++){scene(Math.max(0,t+sh*(i/n-.5)));out.globalAlpha=1/(i+1);out.drawImage(buf,0,0)}out.globalAlpha=1};

// ===== إضافات الحلقات 6-8 =====
const nzw=u=>.62*Math.sin(u)+.27*Math.sin(2.3*u+1)+.16*Math.sin(4.1*u+.4);
// موجة: A سعة (رقم أو دالة x)، L طول الموجة، v سرعة الجري
function wave(x0,x1,y,A,L,ph,w,c,fn=nzw){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();for(let x=x0;x<=x1;x+=5){const a=typeof A=='function'?A(x):A,yy=y-a*fn(x/L*2*Math.PI-ph);x==x0?g.moveTo(x,yy):g.lineTo(x,yy)}g.stroke()}
const mix=(a,b,u)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),p=h(a),q=h(b);return'#'+p.map((v,i)=>Math.round(lp(v,q[i],cl(u))).toString(16).padStart(2,'0')).join('')};
const circ=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
function tick(x,y,s,c,k=1){if(k<=0)return;const a=cl(k/.4),b=cl((k-.4)/.6),P=[[-54,4],[-14,46],[60,-44]].map(([p,q])=>[x+p*s,y+q*s]),L=[P[0],[lp(P[0][0],P[1][0],a),lp(P[0][1],P[1][1],a)]];if(b>0)L.push([lp(P[1][0],P[2][0],b),lp(P[1][1],P[2][1],b)]);line(L,24*s,c)}
function cross(x,y,s,c,k=1){if(k<=0)return;const a=cl(k/.5),b=cl((k-.5)/.5);line([[x-42*s,y-42*s],[lp(x-42*s,x+42*s,a),lp(y-42*s,y+42*s,a)]],24*s,c);if(b>0)line([[x+42*s,y-42*s],[lp(x+42*s,x-42*s,b),lp(y-42*s,y+42*s,b)]],24*s,c)}
