// فيديو «ظهرنا في بحث جوجل 5,300 مرة». العدسة بتربط المشاهد ببعض لحد ما تبقى الصفر الأخير
const BG1='#1F5BE0',BG2='#1A4DC4',SK='#CFE0FF',D=18,T1=4.8,T2=7.8,T3=12.6;
// مرات الظهور اليومية (26 أكتوبر - 27 ديسمبر 2026) مقروءة من رسم Search Console
const V=[0,32,34,34,37,41,33,35,31,34,34,28,26,38,34,40,50,24,36,23,59,49,49,54,44,74,83,83,67,65,95,96,117,182,112,102,118,103,108,97,94,100,103,78,107,117,107,121,110,99,120,96,104,127,134,203,150,178,164,183,189,162,157];
const CU=[];V.reduce((a,v,i)=>CU[i]=a+v,0);const TOT=CU[62];
const Q=[['aula sc101',.12,.092],['aula f108 pro egypt',2.35,.072]];
const KT=[];Q.forEach(([s,a,d])=>[...s].forEach((c,i)=>KT.push([a+i*d,c])));
const typed=t=>{if(t<Q[1][1]){const[s,a,d]=Q[0];const n=s.length;if(t>1.95)return s.slice(0,Math.max(0,n-Math.ceil((t-1.95)/.028)));return s.slice(0,cl(Math.floor((t-a)/d)+1,0,n))}const[s,a,d]=Q[1];return s.slice(0,Math.floor((t-a)/d)+1)};
const LTR=(s,x,y,z,c,k=1)=>{g.font=`900 ${z}px O`;g.direction='ltr';g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle=c;g.fillText(s,x,y);return g.measureText(s).width};
function mag(x,y,q,c){g.strokeStyle=c;g.lineWidth=q*.48;g.lineCap='round';g.beginPath();g.arc(x,y-q*.2,q,0,7);g.stroke();g.beginPath();g.moveTo(x+q*.75,y+q*.55);g.lineTo(x+q*1.4,y+q*1.2);g.stroke()}
function bar(y,h,s,t,z,right,on=1){shd(40,20,()=>box(80,y,920,h,h/2,WH),.3);log('C','bar',80,y,1000,y+h);mag(80+h*.52,y+h/2,h*.15,BG1);const px=80+h*.95,w=LTR(s,px,y+h/2+z*.27,z,NV);if(on&&(t%1.06<.62||s.length&&on>1))box(px+w+12,y+h*.25,7,h*.5,3,BG1);if(right)tx(right,1000-h*.45,y+h*.33,h*.3,MU,{al:'right',w:600})}
function lens(x,y,r,o={}){const a=Math.PI/4,w=r*.3,X=q=>x+cos(a)*q,Y=q=>y+sin(a)*q;g.lineCap='round';const L=(p,q,W,c,dx=0,dy=0)=>{g.strokeStyle=c;g.lineWidth=W;g.beginPath();g.moveTo(X(p)+dx,Y(p)+dy);g.lineTo(X(q)+dx,Y(q)+dy);g.stroke()};
 L(r*1.2,r*1.86,r*.36,'rgba(8,18,70,.35)',6,14);L(r,r*1.3,r*.2,WH);L(r*1.36,r*1.86,r*.36,YE);
 g.save();g.beginPath();g.arc(x,y,r-w/2,0,7);g.clip();if(o.see)o.see();else{g.fillStyle=YE;g.fillRect(x-r,y-r,2*r,2*r);if(o.ms>0){const m=IM.ms,h=r*1.24*lp(.3,1,Eb(cl(o.ms)));g.save();g.translate(x,y+r*.02);g.rotate(.16+(1-cl(o.ms))*1.2);g.shadowColor='rgba(8,12,40,.4)';g.shadowBlur=30;g.shadowOffsetY=16;g.drawImage(m,-h*m.width/m.height/2,-h/2,h*m.width/m.height,h);g.restore()}}
 g.fillStyle=`rgba(255,255,255,${o.see?.16:.2})`;g.beginPath();g.moveTo(x-r,y-r*.1);g.lineTo(x-r*.1,y-r);g.lineTo(x+r*.3,y-r);g.lineTo(x-r,y+r*.3);g.fill();g.restore();
 if(o.see){g.save();g.shadowColor='rgba(8,18,70,.35)';g.shadowBlur=40;g.shadowOffsetY=18;g.strokeStyle=BG1;g.lineWidth=w*.62;g.beginPath();g.arc(x,y,r-w/2,0,7);g.stroke();g.restore()}else{g.strokeStyle=WH;g.lineWidth=w;g.beginPath();g.arc(x,y,r-w/2,0,7);g.stroke()}}
// ---- 1: كيبورد حقيقي بيكتب كلمات البحث
const ROW=['1234567890','qwertyuiop','asdfghjkl','zxcvbnm'];
function kb(t){const kw=103,kh=150,y0=812;box(-40,y0-46,1160,1300,70,'#0E2F8F');ROW.forEach((R,j)=>[...R].forEach((c,i)=>{const x=(1080-R.length*kw)/2+i*kw,y=y0+j*(kh+8);cap1(x,y,kw-9,kh,c,t)}));cap1(255,y0+4*(kh+8),570,kh,' ',t)}
function cap1(x,y,w,h,c,t){let d=0;for(const[a,k]of KT)if(k==c&&t>a-.03)d=Math.max(d,t<a+.05?cl((t-a+.03)/.04):1-cl((t-a-.05)/.16));const o=d*12;box(x,y+o,w,h-o,20,d>.3?'#C98A00':'#0A226B');box(x+6,y+4+o,w-12,h-24,16,d>.3?YE:'#2B62E8');if(c!=' '){g.font='900 46px O';g.textAlign='center';g.textBaseline='alphabetic';g.direction='ltr';g.fillStyle=d>.3?NV:'#CFE0FF';g.fillText(c.toUpperCase(),x+w/2,y+o+h/2+6)}}
function s0(t){g.fillStyle=BG1;g.fillRect(0,0,1080,1920);circ(890,470,520,BG2);kb(t);
 if(t<2.25)tx('حد كتب في جوجل',540,250,128,WH,{p:t+1,q:2.25-t});else tx('وحد تاني كتب',540,250,128,WH,{p:t-2.25});
 bar(500,164,typed(t),t,76,0,2)}
// ---- 2: النتايج بتعدّي لحد ما نقف عند المتجر
const CH=250,OUR=9;
function cards(t,z=1){const off=kf(t,[[T1-.2,0],[T1+1.35,OUR]],x=>1-Math.pow(1-x,3.2));for(let i=-4;i<15;i++){const y=760+(i-off)*CH-105;if(y<-300||y>2000)continue;if(i==OUR){const u=ss(t,T1+1.3,T1+1.6);shd(30,12,()=>box(80,y,920,210,36,WH),.14);if(u>0){g.strokeStyle=BG1;g.globalAlpha=u;g.lineWidth=8;g.beginPath();g.roundRect(80,y,920,210,36);g.stroke();g.globalAlpha=1}box(888,y+28,76,76,20,BG1);g.font='900 52px O';g.textAlign='center';g.fillStyle=WH;g.fillText('G',926,y+84);
 tx('gtechmasr.com',864,y+44,50,BG1,{al:'right'});tx('إكسسوارات جيمنج',864,y+120,39,NV,{al:'right'})}
 else{box(80,y,920,210,36,WH);box(900,y+34,60,60,30,'#D5DCEC');const a=300+260*rnd(i+3),b=460+280*rnd(i+31);box(880-a*.7,y+50,a*.7,28,14,'#DDE3F0');box(960-b,y+122,b,34,17,'#CDD6E8')}}}
function s1(t){g.fillStyle=LT;g.fillRect(0,0,1080,1920);cards(t);g.fillStyle=lin(0,0,0,560,LT,LT,LT+'00');g.fillRect(0,0,1080,600);g.fillStyle=lin(0,1180,0,1500,LT+'00',LT);g.fillRect(0,1180,1080,740);
 tx('وظهرنا في النتايج',540,270,122,NV,{p:t-T1-.25})}
// ---- 3: الرسم الحقيقي
const X=i=>90+i*900/62,Y=v=>1190-v*2.35,N0=T2+.45,N1=11.1;
const hd=t=>62*kf(t,[[N0,0],[N1,1]],x=>x<.5?2*x*x*.9+.1*x:1-(1-(2*.25*.9+.05))*Math.pow(2-2*x,1.6));
const pt=u=>{const i=Math.min(61,Math.floor(u)),f=u-i;return[X(u),Y(lp(V[i],V[i+1],f)),i,f]};
function s2(t){g.fillStyle=NV;g.fillRect(0,0,1080,1920);const u=hd(t),[x,y,i,f]=pt(u),hi=ss(t,N1+.05,N1+.4);
 for(let k=0;k<4;k++)box(90,1190-k*160-2,900,4,2,'#1D2A55');
 if(hi>0){g.globalAlpha=hi;g.fillStyle='#1E2E66';g.beginPath();g.roundRect(X(34.5),680,X(62)-X(34.5)+20,512,[26,26,0,0]);g.fill();g.globalAlpha=1}
 const P=[];for(let k=0;k<=i;k++)P.push([X(k),Y(V[k])]);P.push([x,y]);
 g.fillStyle=lin(0,700,0,1190,'#3E7BFFaa','#3E7BFF08');g.beginPath();g.moveTo(90,1190);P.forEach(p=>g.lineTo(...p));g.lineTo(x,1190);g.fill();line(P,11,'#5C92FF');
 if(hi>0){const n=35+27*hi,q=P.filter((_,k)=>k>=35&&k<=n);if(q.length>1)line(q,13,YE)}
 tx('مرات ظهورنا في بحث جوجل',540,250,66,SK,{p:t-T2-.2,mw:900});
 const c=u>=62?5300:Math.floor(lp(CU[i],CU[i+1],f)/TOT*5300);const bp=1+.07*dec(t,N1,.12);if(t>T2+.2){g.save();g.translate(540,480);g.scale(bp,bp);const s=(u>=62?'+':'')+c.toLocaleString('en');g.font='900 250px O';g.direction='ltr';g.textAlign='center';g.fillStyle=WH;g.globalAlpha=cl((t-T2-.2)/.15);g.fillText(s,0,88);log('T','num',-430,-90,430,130);g.restore()}
 {const q=cl((t-T2-.3)/.2);g.globalAlpha=q;for(const[w,x,al]of[['26 أكتوبر',90,'left'],['27 ديسمبر',990,'right']]){met(w,40,600);g.textAlign=al;g.fillStyle='#93A6DA';g.fillText(w,x,1256);if(q==1)log('T',w,al=='left'?x:x-190,1222,al=='left'?x+190:x,1268)}g.globalAlpha=1}
 const k=pop(t,N1+.3);if(k>0){at(540,1385,k,()=>{box(-450,-75,900,150,75,YE);log('C','pill',-450,-75,450,75);cyx('آخر 28 يوم',400,0,62,NV,{al:'right'});cyx('+114%',-400,0,88,NV,{al:'left'})})}}
// ---- 4: البوست نفسه
let F;function geo(){if(F)return F;g.font='900 304px O';g.direction='ltr';g.textAlign='left';const m=g.measureText('5,30'),hh=g.measureText('0').actualBoundingBoxAscent,r=hh*.585,x0=540-(m.width+r*2+6)/2,cy=575+r;return F={x0,cy,r,base:cy+hh/2,lx:x0+m.width+r+8}}
function s3(t){const G=geo(),p=t-T3;g.fillStyle=BG1;g.fillRect(0,0,1080,1920);circ(890,840,560*Eo(cl(p/.7)),BG2);
 let b=tx('ظهرنا في بحث جوجل',1000,235,128,WH,{al:'right',p:p-.15});tx('أكتر من',1000,410,84,SK,{al:'right',w:600,p:p-.45});
 let x=G.x0;[...'5,30'].forEach((c,i)=>{g.font='900 304px O';g.direction='ltr';g.textAlign='left';const w=g.measureText('5,30'.slice(0,i+1)).width-g.measureText('5,30'.slice(0,i)).width,k=pop(t,T3+.3+i*.09,.35);if(k>0){g.save();g.translate(x+w/2,G.cy);g.scale(k,k);g.fillStyle=WH;g.textBaseline='alphabetic';g.textAlign='left';g.fillText(c,-w/2,G.base-G.cy);g.restore()}x+=w});if(p>1.2)log('T','5,30',G.x0,G.cy-105,x,G.base+45);
 tx('مرة في شهرين',898,G.cy+G.r+52,110,YE,{al:'right',mw:800,p:p-1.05});
 const by=1225,k=pop(t,T3+1.8,.45);if(k>0){const s='gtechmasr.com',n=cl(Math.floor((t-T3-2.3)/.07)+1,0,13);g.save();g.translate(540,by+70);g.scale(k,k);g.translate(-540,-by-70);bar(by,140,s.slice(0,n),t,60,p>3.35?'دوّر علينا':0,p<3.4?2:1);g.restore()}
 tx('المصدر: Google Search Console، أكتوبر لديسمبر 2026',540,1430,36,SK,{w:600,p:p-3.3,mw:900})}
// ---- مسار العدسة
const LN=t=>{const G=geo();if(t<4.05)return null;if(t<T1){const u=Eb(cl((t-4.05)/.55));return[lp(1500,540,u),lp(1500,585,u),250]}
 if(t<T2){const u=Eio(cl((t-T1)/.4));const a=ss(t,T1+1.35,T1+1.75);return[lp(540,672,a)+(1-a)*150*sin((t-T1)*3.4)*cl((t-T1)/.4),lp(585,760,u)+(1-a)*40*sin((t-T1)*5),lp(250,310,u),1]}
 if(t<T3){const u=Eio(cl((t-T2)/.42)),[x,y]=pt(hd(t));return[lp(672,x,u),lp(760,y,u),lp(310,52,u)]}
 const u=cl((t-T3)/.55),v=Eio(u),[x,y]=pt(62);return[lp(x,G.lx,v)+0,lp(y,G.cy,v)-260*sin(Math.PI*v),lp(52,G.r,Eb(u))*(1+.02*bt(t)*(t>14?1:0)),0,(t-T3-.35)/.45]};
const SCN=[s0,s1,s2,s3],CT=[T1,T2,T3];
scene=t=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;let i=0;CT.forEach((c,j)=>{if(t>=c)i=j+1});
 const l=LN(t);let p=i?(t-CT[i-1])/.4:9;if(p<1){SCN[i-1](t);g.save();g.beginPath();g.arc(l[0],l[1],lp(l[2]*.8,1950,Ei(p)),0,TAU);g.clip();SCN[i](t);g.restore()}else SCN[i](t);
 g.globalAlpha=1;if(l){const inS=t>=T1&&t<T2,f=inS?1-cl((t-T1)/.2):t>=T2&&t<T2+.2?1-(t-T2)/.2:0,mk=()=>{g.save();g.translate(l[0],l[1]);g.scale(1.1,1.1);g.translate(-l[0],-l[1]);g.fillStyle=WH;g.fillRect(-500,-500,2200,3000);g.fillStyle='#F6F8FD';g.fillRect(-500,-500,2200,3000);const L=window.LOG;window.LOG=null;cards(t);window.LOG=L;g.restore()};lens(l[0],l[1],l[2],{see:inS?mk:0,ms:l[4]||0});if(f>0){g.globalAlpha=f;lens(l[0],l[1],l[2],{see:inS?0:mk});g.globalAlpha=1}}};
film({dur:D,cuts:CT,wc:[],sc:[],sfx:[],img:['ms']});META.vo=[];META.keys=KT.map(k=>k[0]);META.end=[...Array(13)].map((_,i)=>T3+2.3+i*.07);
