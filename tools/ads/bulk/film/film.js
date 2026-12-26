// «10 أجهزة»: السيت الواحد بيتضاعف، وبعدين الصفحة الحقيقية، وبعدين القايمة بتتبعت. 125 BPM
const B=.48,VI='#6D3FE8',BL='#1F5BE0',GR='#0F9A63',OR='#F07A1A',NV='#0C1430',LT='#EEF1F8',INK='#0C1430',YE='#FFC62E',WH='#fff';
const TS=[0,8,20,32,38,44].map(x=>x*B);
const cv=document.getElementById('c'),out=cv.getContext('2d'),buf=document.createElement('canvas');buf.width=1080;buf.height=1920;let g=buf.getContext('2d');g.imageSmoothingQuality='high';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,u)=>a+(b-a)*u,Eo=x=>1-Math.pow(1-x,3),Ei=x=>x*x*x,Eq=x=>1-Math.pow(1-x,5),Eb=x=>{const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)},Eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lp(k[i-1][1],k[i][1],Eio((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k[k.length-1][1]};
const dec=(t,a,k=.1)=>t<a?0:Math.exp(-(t-a)/k),bt=t=>Math.exp(-((t%B+B)%B)/.09);
const isAr=s=>/[\u0600-\u06FF]/.test(s);const IM={};const im=(n,f)=>new Promise((r,j)=>{const m=new Image();m.onload=()=>r();m.onerror=()=>j(f);m.src=f;IM[n]=m});
// صور المنتجات بظلها مرسومة مرة واحدة (أسرع من ظل في كل فريم)
const SP={};function bake(n){const m=IM[n],p=60,c=document.createElement('canvas');c.width=m.width+2*p;c.height=m.height+2*p;const x=c.getContext('2d');x.shadowColor='rgba(8,12,40,.42)';x.shadowBlur=42;x.shadowOffsetY=24;x.drawImage(m,p,p);SP[n]={c,p,w:m.width,h:m.height}}
(async()=>{await Promise.all([...['kb','hs','ms','pad'].map(n=>im(n,n+'.png')),...[5,6,7,8,9,10].map(n=>im('n'+n,`pg/n${n}.png`)),...['rows','sum','btn'].map(n=>im(n,`pg/${n}.png`)),...['900 40px A','600 40px A','900 40px O'].map(f=>document.fonts.load(f,'سعر G5'))]);['kb','hs','ms','pad'].forEach(bake);window.ready=1})();
function pic(n,x,y,h,rot=0,k=1){const s=SP[n],q=h/s.h*k;g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(q,q);g.drawImage(s.c,-s.w/2-s.p,-s.h/2-s.p);g.restore()}
const log=(k,s,a,b,c,d)=>{if(!window.LOG)return;const T=g.getTransform();LOG.push({k,s,a:T.a*a+T.e,b:T.d*b+T.f,c:T.a*c+T.e,d:T.d*d+T.f})};
const met=(s,z,w)=>{g.font=`${w||900} ${z}px ${isAr(s)?'A':'O'}`;g.direction=isAr(s)?'rtl':'ltr';g.textBaseline='alphabetic';return g.measureText(s)};
// top = أول حبر في السطر فعلاً، وبترجع آخر حبر
function tx(s,x,top,z,c,o={}){const p=o.p??9;g.textAlign=o.al||'center';let m=met(s,z,o.w);const mw=o.mw||920;if(m.width>mw){z*=mw/m.width;m=met(s,z,o.w)}const A=m.actualBoundingBoxAscent,D=m.actualBoundingBoxDescent,end=top+A+D;if(p<0)return end;const u=Eq(cl(p/.18)),sc=lp(1.16,1,u)*(1+(o.b||0)),cy=top+(A+D)/2;g.save();g.translate(x,cy);g.scale(sc,sc);g.globalAlpha=cl(p/.06);g.textAlign=o.al||'center';met(s,z,o.w);g.fillStyle=c;g.fillText(s,0,A-(A+D)/2);if(p>.2)log('T',s,-m.actualBoundingBoxLeft,-(A+D)/2,m.actualBoundingBoxRight,(A+D)/2);g.restore();return end}
const fm=n=>n.toLocaleString('en-US');
// سيت كامل: ماوس باد وفوقه الكيبورد والماوس، والسماعة وراهم
function set(x,y,k){g.save();g.translate(x,y);g.scale(k,k);pic('hs',10,-190,440);pic('pad',0,190,330);pic('kb',-95,150,250);pic('ms',285,170,235,.1);g.restore()}
function sceneA(t){g.fillStyle=LT;g.fillRect(0,0,1080,1920);const z=4*B,ten=t>=z;
 if(!ten){const e=tx('جهاز واحد؟',540,170,150,INK,{p:t+.5});tx('سهلة',540,e+50,130,BL,{p:t-2*B})}else{tx('و10 أجهزة؟',540,190,176,VI,{p:t-z,b:.02*bt(t)})}
 const R=[2,3,2,3],pos=[];R.forEach((n,r)=>{for(let i=0;i<n;i++)pos.push([(i-(n-1)/2)*940,(r-1.5)*850])});const first=3; // اللي في النص
 const ord=[3,2,4,5,6,1,0,7,8,9],at=[-9,z,z+.5*B,z+B,z+1.25*B,z+1.5*B,z+2*B,z+2.25*B,z+2.5*B,z+2.75*B];
 const s=kf(t,[[0,1.17],[z-.05,1.2],[z+.3,.56],[z+1.6*B,.42],[z+2.8*B,.342]]),q=cl((s-.342)/(1.2-.342)),[fx,fy]=pos[first];
 g.save();g.translate(540,lp(1110,1200,q));g.scale(s,s);g.translate(-fx*q,-fy*q);ord.forEach((i,k)=>{const p=t-at[k];if(p<0)return;const u=Eb(cl(p/.26));set(pos[i][0],pos[i][1],u*(1+.03*dec(t,at[k]+.1,.1)+.012*bt(t)))});g.restore()}
const CAT=[['سماعة','hs',VI,529,[252,250,-6]],['كيبورد','kb',BL,849,[176,362,0]],['ماوس','ms',GR,280,[178,160,0]],['ماوس باد','pad',OR,299,[132,356,0]]];
function band(t,i,y,h,spd=1){const[,n,c,,[ph,dx,dy]]=CAT[i];const dir=i%2?1:-1;g.fillStyle=c;g.fillRect(0,y,1080,h);const o=((t*120*spd*dir)%dx+dx)%dx;for(let k=-1;k<1080/dx+2;k++)pic(n,k*dx+o,y+h/2+dy,ph*(1+.02*bt(t)),n==='ms'?.12:0)}
const ON=[.5,2.5,4.5,6.5].map(b=>TS[1]+b*B);
function sceneB(t){const T=TS[1];g.fillStyle=LT;g.fillRect(0,0,1080,1920);let k=-1;ON.forEach((a,i)=>{if(t>=a)k=i});const full=t>=T+8.5*B;
 if(full)tx('الأربع قطع بـ',540,170,140,INK,{p:t-T-8.5*B});else if(k>=0)tx((k?'+ ':'')+CAT[k][0],540,170,156,CAT[k][2],{p:t-ON[k]});else tx('لكل جهاز',540,170,150,INK,{p:t-T});
 const y0=440,h=208;const Y=[];ON.forEach((a,i)=>{const u=Eq(cl((t-a+.12)/.3));if(t<a-.12)return;g.save();g.translate((1-u)*(i%2?1100:-1100),0);g.beginPath();g.rect(-20,y0+i*h-(i?0:46),1120,h+(i?0:46)+(i===3?0:0));g.save();band(t,i,y0+i*h,h);g.restore();g.restore()});
 g.fillStyle=NV;g.fillRect(0,y0+4*h,1080,1920);const vals=[0,529,1378,1658,1957],a=k>=0?ON[k]:T,v=Math.round(lp(vals[Math.max(0,k)],vals[k+1],k<0?0:Eo(cl((t-a)/.3))));
 if(k>=0){tx(fm(v),540,y0+4*h+64,full?230:206,YE,{b:.10*dec(t,ON[k]+.05,.09)+.10*dec(t,T+8.5*B,.1)});tx('جنيه',540,y0+4*h+330,74,WH,{p:t-ON[0]});if(full)tx('بسعر الموقع العادي',540,y0+4*h+462,50,'#C9D3F2',{w:600,p:t-T-9.5*B})}}
const PG=1170,CW=860,K=CW/PG;
const NT=[5,6,7,8,9,10].map((n,i)=>[n,TS[2]+(i?1.5+i*.5:0)*B]);
function shot(n,y,h,off=0){g.save();g.fillStyle='rgba(3,40,26,.35)';g.beginPath();g.roundRect(110+8,y+26,CW,h,52);g.fill();g.fillStyle='#0B0F1C';g.beginPath();g.roundRect(110-10,y-10,CW+20,h+20,60);g.fill();log('C','page',100,y-10,980,y+h+10);g.beginPath();g.roundRect(110,y,CW,h,52);g.clip();let cy=y-off;for(const q of n){const m=IM[q],hh=m.height*K;if(cy<y+h&&cy+hh>y)g.drawImage(m,110,cy,CW,hh);cy+=hh}g.restore()}
const ring=(x,y,t,a)=>{const p=t-a;if(p<-.25||p>.4)return;g.save();if(p<0){g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(x+260*(1-Eo(1+p/.25)),y+360*(1-Eo(1+p/.25)),34,0,7);g.fill()}else{g.globalAlpha=1-p/.4;g.strokeStyle=WH;g.lineWidth=12;g.beginPath();g.arc(x,y,34+p*330,0,7);g.stroke();if(p<.12){g.globalAlpha=.95;g.fillStyle=WH;g.beginPath();g.arc(x,y,28,0,7);g.fill()}}g.restore()};
const SEND=TS[3]-1*B;
function sceneC(t){const T=TS[2];g.fillStyle=GR;g.fillRect(-60,-60,1200,2040);const m=T+6*B;
 if(t<m){let n=5,a=T;for(const[k,q]of NT)if(t>=q){n=k;a=q}const e=tx('كام جهاز؟',540,130,132,WH,{p:t-T});tx(String(n),540,e+58,250,YE,{b:.14*dec(t,a,.08)});const u=Eq(cl((t-T+.05)/.35)),y=700+(1-u)*900;shot(['n'+n],y,IM.n5.height*K);for(const[k,q]of NT)if(k>5)ring(110+640*K*1.0,y+246*K,t,q)}
 else{tx('وبدّل أي قطعة',540,140,122,WH,{p:t-m});const H=(IM.rows.height+IM.sum.height+IM.btn.height)*K,h=1150,mx=H-h;const off=kf(t,[[m,0],[m+1.2*B,0],[m+2.4*B,mx*.42],[m+3*B,mx*.42],[m+4.1*B,mx],[99,mx]]);const u=Eq(cl((t-m)/.3)),pr=1-.02*dec(t,SEND,.08);g.save();g.translate(540,960);g.scale(pr,pr);g.translate(-540,-960+(1-u)*300);shot(['rows','sum','btn'],400,h,off);g.restore();ring(540,400+h-IM.btn.height*K+285*K,t,SEND)}}
const MSG=['أهلاً، عايز سعر كمية لـ 10 أجهزة','10 × كيبورد T-Dagger Arena','10 × ماوس JeDEL WD131P','10 × سماعة Kotion G5000','10 × ماوس باد Havit MP845'];
function sceneD(t){const T=TS[3];g.fillStyle=NV;g.fillRect(-60,-60,1200,2040);tx('القايمة وصلتنا',540,160,130,WH,{p:t-T});
 const u=Eb(cl((t-T-.05)/.26));g.save();g.translate(930,1050);g.scale(u,u);g.translate(-930,-1050);g.fillStyle=WH;g.beginPath();g.roundRect(100,400,880,676,56);g.fill();g.beginPath();g.moveTo(880,1036);g.lineTo(970,1136);g.lineTo(975,1016);g.fill();log('C','b1',100,400,980,1076);
 let y=456;MSG.forEach((s,i)=>{y=tx(s,924,y,i?46:52,i?'#28345C':INK,{al:'right',w:i?600:900,mw:780,p:t-T-(.5+i*.25)*B})+(i?34:42)});g.fillStyle='#D5DCEF';g.fillRect(156,y+2,768,4);tx('19,570 ج.م بسعر الموقع',924,y+36,56,GR,{al:'right',mw:780,p:t-T-2*B});g.restore();
 const p=t-T-3*B;if(p>0){const v=Eb(cl(p/.26));g.save();g.translate(130,1420);g.scale(v,v);g.translate(-130,-1420);g.fillStyle=BL;g.beginPath();g.roundRect(100,1186,800,264,56);g.fill();g.beginPath();g.moveTo(200,1410);g.lineTo(110,1510);g.lineTo(105,1390);g.fill();log('C','b2',100,1186,900,1450);const e=tx('هنرد عليك بسعر الكمية',500,1244,58,WH,{mw:700});tx('وميعاد التوصيل',500,e+34,58,YE,{mw:700});g.restore()}}
function sceneE(t){const T=TS[4];g.fillStyle=LT;g.fillRect(0,0,1080,1920);const e=tx('بتجهّز',540,150,130,INK,{p:t-T});tx('سايبر أو مكتب؟',540,e+40,126,BL,{p:t-T-.5*B});
 const h=208,y0=600;[0,1,2].forEach(i=>{const a=T+(.5+i*.25)*B,u=Eq(cl((t-a+.1)/.3));if(t<a-.1)return;g.save();g.translate((1-u)*(i%2?1100:-1100),0);band(t,i,y0+i*h,h,.8);g.restore()});g.fillStyle=NV;g.fillRect(0,y0+3*h,1080,1920);
 const q=t-T-1.5*B,y=1292;if(q>0){const v=Eb(cl(q/.24))*(1+.02*bt(t));g.save();g.translate(540,y+66);g.scale(v,v);g.translate(-540,-y-66);g.fillStyle=WH;g.beginPath();g.roundRect(90,y,900,132,44);g.fill();log('C','pill',90,y,990,y+132);const m=met('gtechmasr.com/business',66);tx('gtechmasr.com/business',540,y+66-(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)/2,66,INK,{mw:800});g.restore()}
 tx('القاهرة والجيزة',540,y+186,58,YE,{p:t-T-2.5*B})}
function wipe(t){for(const T of TS.slice(1,5)){if(t<T-.24||t>T+.26)continue;[VI,BL,GR,OR].forEach((c,i)=>{const d=.03*i,a=cl((t-T+.24-d)/.15),b=cl((t-T-.02-d)/.15);const x0=lp(1080,-10,Ei(a)*.0+Eo(a)),x1=lp(1090,-10,Ei(b));g.fillStyle=c;g.fillRect(b>0?0:x0,i*480,b>0?x1:1090-x0,481)})}}
const HIT=[[4*B,26],[8*B,20],...ON.map(a=>[a,16]),[TS[1]+8.5*B,26],[SEND,18],[TS[3]+3*B,14],[TS[4],24],[TS[4]+1.5*B,14],[TS[4]+4*B,14]];
function scene(t){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;let sh=0;for(const[a,k]of HIT)sh+=k*dec(t,a,.07);g.fillStyle=NV;g.fillRect(0,0,1080,1920);g.save();const z=1+sh*.0012;g.translate(540+Math.sin(t*151)*sh*.4,960+Math.cos(t*173)*sh*.5);g.scale(z,z);g.translate(-540,-960);
 if(t>=TS[2]&&t<TS[4]){const T=t<TS[3]?TS[2]:TS[3],z=1+.0045*(t-T)+.006*bt(t);g.translate(540,900);g.scale(z,z);g.translate(-540,-900)}(t<TS[1]?sceneA:t<TS[2]?sceneB:t<TS[3]?sceneC:t<TS[4]?sceneD:sceneE)(t);g.restore();wipe(t)}
window.frame=(t,n=1,sh=1/120)=>{if(n<=1){scene(t);out.globalAlpha=1;out.drawImage(buf,0,0);return}if(TS.slice(1,5).some(T=>Math.abs(t-T)<.27)||(t>4*B-.03&&t<4*B+.35))n=14;for(let i=0;i<n;i++){scene(Math.max(0,t+sh*(i/n-.5)));out.globalAlpha=1/(i+1);out.drawImage(buf,0,0)}out.globalAlpha=1};
