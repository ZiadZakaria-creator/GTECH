// نسخة أغنية BARBARY: 112 BPM، والبيت بينزل عند العدّة 8 (8.961 ثانية في الأغنية). كل التوقيتات بالعدّات (q).
const Q=60/112,CU=[8,16,24,32,40,48,60,68],LEN=68,HT=[8,9,9.5,10.5];let t=0;
const PR={x11:'1,580',v3:'1,399',v6:'1,359',x8:'2,599'},NM={x11:'X11',v3:'V3 Pro',v6:'V6',x8:'X8 Pro'};
const SZ={x11:[868,1717],v3:[912,1607],v6:[926,1612],x8:[818,1613]};
const CF=[];function bakeC(){const m=IM.caus;for(let f=0;f<48;f++){const c=document.createElement('canvas');c.width=c.height=384;c.getContext('2d').drawImage(m,(f%8)*384,(f>>3)*384,384,384,0,0,384,384);CF.push(c)}}
// لمعة المية على القاع
const cc=document.createElement('canvas');cc.width=600;cc.height=1000;function caus(a,S=620,dy=0,dx=0){if(!CF.length)bakeC();const k=cc.getContext('2d'),s=Math.round(S/2),f=(t*7)%48,i=f|0,u=f-i,o=Math.round(((dy/2%s)+s)%s),ox=Math.round(((dx/2%s)+s)%s);k.globalCompositeOperation='copy';k.globalAlpha=1;k.fillStyle='#0000';k.fillRect(0,0,600,1000);k.globalCompositeOperation='lighter';for(const[q,w]of[[i,1-u],[(i+1)%48,u]]){k.globalAlpha=w;for(let y=o-s;y<1000;y+=s)for(let x=ox-s;x<600;x+=s)k.drawImage(CF[q],x,y,s,s)}g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;g.drawImage(cc,-60,-40,1200,2000);g.restore()}
const grad=(...c)=>{const G=g.createLinearGradient(0,-80,0,2000);c.forEach((k,i)=>G.addColorStop(i/(c.length-1),k));g.fillStyle=G;g.fillRect(-80,-80,1240,2080)};
const glow=(x,y,r,c,a)=>{const G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,c);G.addColorStop(1,c+'00');g.save();g.globalAlpha=a;g.fillStyle=G;g.fillRect(x-r,y-r,2*r,2*r);g.restore()};
// أشعة شمس نازلة
function rays(c,a){g.save();g.globalCompositeOperation='screen';for(let i=0;i<6;i++){const x=90+i*190+50*Math.sin(t*.5+i*2),w=70+60*rnd(i),s=-260;const G=g.createLinearGradient(0,-60,0,1500);G.addColorStop(0,c);G.addColorStop(1,c+'00');g.globalAlpha=a*(.55+.45*Math.sin(t*.9+i*1.7));g.fillStyle=G;g.beginPath();g.moveTo(x,-80);g.lineTo(x+w,-80);g.lineTo(x+w*2.6+s,1500);g.lineTo(x+s,1500);g.fill()}g.restore()}
function bubs(n,sp,a,seed=0,c='#ffffff'){for(let i=0;i<n;i++){const r=5+22*Math.pow(rnd(i+seed),3),y=2000-((rnd(i*3+seed)*2100+t*(sp*(.6+rnd(i*7+seed))))%2100),x=rnd(i*5+seed)*1080+16*Math.sin(t*2+i);g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=Math.max(2,r*.16);g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.globalAlpha=a*.8;g.fillStyle=c;g.beginPath();g.arc(x-r*.35,y-r*.35,r*.2,0,7);g.fill()}g.globalAlpha=1}
// القرش من فوق: خيال بيتلوّى. بيترسم صغير ويتكبّر فحوافه ناعمة
const sc=document.createElement('canvas');const shk=(x,y,L,ang,ph,c,a,res=.5)=>{const h=Math.round(L*res),w=Math.round(h*.95);sc.width=w;sc.height=h;const k=sc.getContext('2d');k.fillStyle=c;const S=[],W=s=>{if(s<.07)return .066*Math.pow(s/.07,.55);if(s<.33)return lp(.066,.1,Es((s-.07)/.26));return lp(.1,.011,Math.pow((s-.33)/.67,.86))};
 const lat=s=>.085*Math.pow(s,1.6)*Math.sin(s*4.4-ph);for(let i=0;i<=120;i++){const s=i/120;S.push([w/2+lat(s)*h,(.03+s*.84)*h,W(s)*h])}
 k.beginPath();S.forEach(([a,b,r],i)=>i?k.lineTo(a-r,b):k.moveTo(a,b));S.slice().reverse().forEach(([a,b,r])=>k.lineTo(a+r,b));k.fill();
 const P=S[30],f=.012*Math.sin(ph+1);for(const d of[-1,1]){const X=P[0]+d*P[2]*.6,Y=P[1];k.beginPath();k.moveTo(X,Y-.02*h);k.quadraticCurveTo(X+d*.17*h,Y+.03*h,X+d*(.27+f*d)*h,Y+.175*h);k.quadraticCurveTo(X+d*.14*h,Y+.115*h,X,Y+.11*h);k.fill();const B=S[78],x2=B[0]+d*B[2]*.5;k.beginPath();k.moveTo(x2,B[1]);k.quadraticCurveTo(x2+d*.07*h,B[1]+.02*h,x2+d*.085*h,B[1]+.07*h);k.lineTo(x2,B[1]+.05*h);k.fill()}
 const T=S[120],R=Math.cos(4.4-ph)*.5;k.save();k.translate(T[0],T[1]);k.rotate(-R);k.beginPath();k.moveTo(-.012*h,-.03*h);k.quadraticCurveTo(-.02*h,.05*h,-.1*h,.115*h);k.quadraticCurveTo(-.02*h,.085*h,0,.045*h);k.quadraticCurveTo(.02*h,.075*h,.065*h,.09*h);k.quadraticCurveTo(.018*h,.04*h,.012*h,-.03*h);k.fill();k.restore();
 g.save();g.globalAlpha*=a;g.translate(x,y);g.rotate(ang);g.drawImage(sc,-L*.475,-L/2,L*.95,L);g.restore()};
// الماوس من فوق + مسار مية وراه
function wake(x,y,h,a,c='#ffffff'){g.save();g.translate(x,y);for(let i=0;i<5;i++){const u=((t*1.3+i/5)%1);g.globalAlpha=a*(1-u)*Math.min(1,u*5);g.strokeStyle=c;g.lineWidth=lp(9,3,u);g.lineCap='round';for(const d of[-1,1]){g.beginPath();g.moveTo(d*h*.2,-h*.34+u*h*.5);g.quadraticCurveTo(d*h*(.32+.14*u),h*(.02+u*.5),d*h*(.38+.3*u),h*(.34+u*.62));g.stroke()}}g.restore()}
function mou(n,x,y,h,rot=0,o={}){const m=IM[n],k=h/SZ[n][1],w=SZ[n][0]*k;g.save();g.translate(x,y);g.rotate(rot);const s=SP[n],kk=h/s.h;if(o.a!=null)g.globalAlpha=o.a;g.drawImage(s.c,-(s.w/2+s.p)*kk,-(s.h/2+s.p)*kk,s.c.width*kk,s.c.height*kk);g.restore();if(window.LOG&&!o.nl)log('M',n,x-w/2,y-h/2,x+w/2,y+h/2)}
// حلقات مية ورذاذ
function splash(x,y,T,R,c='#ffffff',n=26){const p=t-T;if(p<0||p>1.1)return;for(let i=0;i<4;i++){const u=cl((p-i*.07)/.85);if(u<=0||u>=1)continue;g.globalAlpha=(1-u)*.95;g.strokeStyle=c;g.lineWidth=lp(34,2,Eo(u));g.beginPath();for(let a=0;a<=72;a++){const A=a/72*Math.PI*2,r=R*Eo(u)*(1+.05*Math.sin(A*7+i*2)+.03*Math.sin(A*13+i));a?g.lineTo(x+r*Math.cos(A),y+r*Math.sin(A)):g.moveTo(x+r*Math.cos(A),y+r*Math.sin(A))}g.stroke()}
 for(let i=0;i<n;i++){const A=rnd(i+R)*6.283,v=R*(.7+.9*rnd(i*3+1)),u=cl(p/.8),r=(6+20*rnd(i*9))*(1-u);if(r<1)continue;g.globalAlpha=1;circ(x+v*Eo(u)*Math.cos(A),y+v*Eo(u)*Math.sin(A)+120*u*u,r,c)}g.globalAlpha=1}
const q2=b=>b*Q,P=b=>t-b*Q,bin=(b,d=.35)=>Eb(cl(P(b)/d)),pulse=(k=.1)=>{const b=t/Q-8;if(b<0)return 0;const m=b%4;let e=0;for(const x of[0,1,1.5,2.5,3.5])if(m>=x)e=x;return Math.exp(-(m-e)*Q/k)};
// مقياس العمق = DPI
const DK=[[0,0],[16,0],[18,22000],[24,22000],[25.5,25000],[40,25000],[42.2,40000],[48,40000]];
const com=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,',');
function meter(ink,pc,pi){const b=t/Q,d=kf(b,DK,Eio),a=cl((b-16.2)/.6)*cl((48-b)/.3);if(a<=0)return;g.save();g.globalAlpha=a;g.translate(lp(-160,0,Eo(a)),0);const Y=880,k=.05;for(let v=Math.floor((d-10000)/1000)*1000;v<d+10000;v+=1000){if(v<0||v>40000)continue;const y=Y+(v-d)*k,f=cl(1-Math.abs(v-d)/9000),M=v%5000===0;g.globalAlpha=a*f*.9;line([[80,y],[80+(M?56:30),y]],M?7:4,ink)}
 g.globalAlpha=a;box(64,Y-66,216,132,30,pc);const s=com(d);let m=met(s,58,900);tx(s,172,Y-46,Math.min(58,58*184/m.width),pi,{mw:190});tx('DPI',172,Y+14,38,pi);g.restore();log('G','meter',64,Y-66,280,Y+66)}
// مشهد منتج
function prod(o){const T=o.T,p=P(T),X=o.x||600,Y=o.y||880,H=o.h||820;
 const u=Eq(cl((p+.02)/.55)),out=Ei(cl((t-(T+o.n-.55)*Q)/(.55*Q)));
 const y=Y+lp(1500,0,u)-out*900+Math.sin(t*2.1)*12,x=X+Math.sin(t*1.4)*12,r=lp(.5,0,u)*(o.dir||1)+.05*Math.sin(t*1.9+1)+out*.16;
 o.back&&o.back(p);
 const ph=t*6.5;shk(x+o.sx,y+o.sy,H*1.55,r*.8,ph,o.shc,o.sha,.34);
 o.mid&&o.mid(p,x,y);
 // الاسم ورا الماوس
 const nk=cl(p/.3)*cl((T+o.n)*Q-t>.14?1:0);if(nk){tx(o.nick,540,o.ny||176,84,o.nc||o.ink,{p,q:(T+o.n-.3)*Q-t});tx(NM[o.k],540,o.gy||300,o.gz||250,o.big,{p:p-.1,q:(T+o.n-.3)*Q-t,mw:940})}
 mou(o.k,x,y,H,r);o.over&&o.over(p,x,y);
 o.sp.forEach((s,i)=>{const b=T+[1.5,3.5,5][i],pp=P(b),e=(T+o.n-.3)*Q-t;if(pp<0||e<=0)return;const yy=1352+i*82,a=Eb(cl(pp/.3)),m=met(s,50),w=Math.min(m.width,760)+84;g.save();g.globalAlpha=cl(e/.1);g.translate(540,yy+33);g.scale(a,a);box(-w/2,-35,w,70,35,o.cb);g.translate(-540,-yy-33);tx(s,540,yy+33-(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)/2,50,o.ci,{mw:760});g.restore();log('B',s,540-w/2,yy-2,540+w/2,yy+68)})}
// نقلة غطس: فقاقيع بتطلع وموجة بتمسح
function dive(T,c){const p=t-T*Q;if(p<-.24||p>.28)return;const a=Es(cl((p+.24)/.25)),b=Es(cl((p-.005)/.27)),yt=lp(2100,-220,a),yb=lp(2300,-60,b);const edge=(y,s,A)=>{const L=[];for(let x=-20;x<=1100;x+=20)L.push([x,y+A*Math.sin(x/105+s+t*9)+A*.5*Math.sin(x/47-t*7)]);return L};const e1=edge(yt,0,34),e2=edge(yb,2,34);g.fillStyle=c;g.beginPath();e1.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));e2.reverse().forEach(v=>g.lineTo(...v));g.fill();line(e1,16,'#ffffff');
 for(let i=0;i<34;i++){const r=10+40*rnd(i+T),x=rnd(i*3+T)*1080,y=lp(yt,yb,rnd(i*7+T))-60+120*rnd(i);g.globalAlpha=.9;g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(x,y,r,0,7);g.stroke()}g.globalAlpha=1}
// ===== المشاهد =====
const HS=[['x11',300,620,.16],['v3',780,760,-.14],['v6',300,1240,-.1],['x8',790,1380,.12]];
function sHook(){grad('#37D6DC','#16AFC9','#0C8FB6');caus(.5,640,t*60,t*18);
 const b=t/Q;// قرش واحد، وبعدين أربعة
 const a=cl((b-3.6)/.6);const x=540+150*Math.sin(t*.9+.4),y=lp(1560,980,Es(cl(b/4)));shk(lp(x,HS[1][1],Eio(a)),lp(y,HS[1][2],Eio(a)),lp(1180,780,Eio(a)),lp(-.12+.16*Math.sin(t*.9+1.6),HS[1][3],Eio(a)),t*7,'#06304F',.62,.3);
 HS.forEach(([k,X,Y,r],i)=>{if(i===1)return;const d=[3.8,0,4.3,4.8][i],u=Eo(cl((b-d)/1.6));if(u>0)shk(lp(X<540?-500:1580,X,u),lp(Y+500,Y,u),780,r+lp(X<540?.8:-.8,0,u),t*7+i*2,'#06304F',.62,.3)});
 const d=cl((b-.0)/.4);
 say(t,-.3,q2(3.7),'ماتنزلش المية دي!',540,196,118,'#ffffff',{mw:900});
 say(t,q2(4),q2(7.9),'فيها 4 قروش',540,196,128,'#ffffff');
 bubs(14,120,.55)}
function sDrop(){const p=P(8);grad('#FFD75E','#FFC02E','#FF9F1C');// شمس: المية بقت دهبي
 caus(.34,640,t*50);const rot=Math.sin(t*1.6)*.03;
 
 const F=[['v3',236,1096,-.24,560],['v6',846,1100,.24,560],['x11',404,1146,-.08,648],['x8',674,1146,.08,648]];
 F.forEach(([k,X,Y,r,h],i)=>{const T=HT[i],pp=P(T);if(pp<0){shk(X,Y,h*1.15,r,t*7+i,'#8A4300',.35*cl((t-7.9*Q)/.1),.3)}});
 F.forEach(([k,X,Y,r,h],i)=>splash(X,Y,HT[i]*Q,430));
 const o=Ei(cl((t-15.5*Q)/(.5*Q)));
 F.forEach(([k,X,Y,r,h],i)=>{const T=HT[i],pp=P(T);if(pp<0)return;const u=Eb(cl(pp/.4));mou(k,X+Math.sin(t*2+i)*8,Y+Math.sin(t*2.3+i*1.5)*12-o*500,h*lp(.35,1,u)*(1+.02*pulse()),r*u+Math.sin(t*1.7+i)*.02)});
 const a=say(t,q2(11.5),q2(15.8),'خلي القرش',540,196,150,'#3A1A00');say(t,q2(12),q2(15.8),'في إيدك',540,Math.max(a+46,390),190,'#C4161C');
 say(t,q2(13),q2(15.8),'ماوسات لاسلكي من Attack Shark',540,1512,56,'#3A1A00',{mw:900})}
function sX11(){grad('#8FF0E6','#35CFD6','#0E9FC4');rays('#ffffff',.42);caus(.34,700,-t*90,t*12);bubs(20,260,.7);
 prod({T:16,n:8,k:'x11',nick:'القرش الخفيف',ink:'#06304F',big:'#ffffff',shc:'#06486B',sha:.42,sx:40,sy:70,cb:'#06304F',ci:'#ffffff',dir:-1,sp:['63 جرام بس','بطارية لحد 65 ساعة','قاعدة شحن مغناطيسية'],
 over(p,x,y){dock('dw',21,880,1190,'#3DF5FF')}})}
function dock(n,b,X,Y,c,h=210){const u=Eb(cl(P(b)/.4)),m=IM[n],w=h*m.width/m.height;if(P(b)<0)return;const o=Ei(cl((t-(b+2.45)*Q)/.22));const x=X+lp(420,0,u),y=Y-o*900+Math.sin(t*2.4)*8;glow(x,y+h*.35,h*1.5,c,.55+.25*pulse());const s=SP[n],k=h/s.h;g.drawImage(s.c,x-(s.w/2+s.p)*k,y-(s.h/2+s.p)*k,s.c.width*k,s.c.height*k)}
// مرجان
function coral(x,y,s,c,seed,n=5){const br=(x,y,a,l,w,d)=>{const sw=.05*Math.sin(t*1.5+seed+d),X=x+Math.sin(a+sw)*l,Y=y-Math.cos(a+sw)*l;line([[x,y],[X,Y]],w,c);if(d>0)for(const k of[-.42,.38])br(X,Y,a+k*(.8+.5*rnd(seed+d+k)),l*.74,w*.74,d-1)};br(x,y,0,s,s*.34,n)}
function fish(x,y,s,c,d){g.save();g.translate(x,y);g.scale(s*d,s);g.fillStyle=c;g.beginPath();g.ellipse(0,0,34,18,0,0,7);g.fill();const w=6*Math.sin(t*14+x*.01);g.beginPath();g.moveTo(-26,0);g.lineTo(-54,-18+w);g.lineTo(-46,0);g.lineTo(-54,18+w);g.fill();circ(18,-4,4,'#fff');g.restore()}
function sV3(){grad('#FFC9A3','#FF8F7A','#F0567B');rays('#FFF1C9',.5);caus(.26,700,-t*80);
 for(let i=0;i<9;i++){const x=((t*(150+40*rnd(i))+rnd(i*3)*1400)%1400)-160;g.globalAlpha=cl((x-330)/80);fish(x,560+rnd(i*5)*640,.7+.6*rnd(i),'#C92A5E',1);g.globalAlpha=1};
 [[60,1990,120,'#B3204F',1],[1010,2000,140,'#B3204F',4],[250,2020,86,'#D63C62',7],[850,2030,90,'#D63C62',9]].forEach(a=>coral(...a));bubs(14,220,.6);
 prod({T:24,n:8,k:'v3',nick:'القرش الأبيض',ink:'#5A0A2E',nc:'#5A0A2E',big:'#ffffff',shc:'#7D1440',sha:.4,sx:40,sy:80,cb:'#5A0A2E',ci:'#ffffff',sp:['مستشعر PixArt PAW3311','دونجل أو بلوتوث أو سلك','قاعدة شحن بإضاءة RGB'],h:800,
 mid(p,x,y){// إشارة لاسلكي من قدامه
  const a=P(27.5);if(a>0)for(let i=0;i<3;i++){const u=((a*1.1+i/3)%1);g.globalAlpha=(1-u)*.9;g.strokeStyle='#fff';g.lineWidth=12*(1-u)+3;g.beginPath();g.arc(x,y-330,90+u*330,-2.35,-.79);g.stroke()}g.globalAlpha=1},
 over(){dock('dw',29,880,1180,'#FF5BD0')}})}
function jelly(x,y,s,c,i){const k=1+.12*Math.sin(t*3+i);g.save();g.translate(x,y+20*Math.sin(t*1.2+i));g.scale(s,s);glow(0,0,150,c,.6);g.globalAlpha=.85;g.fillStyle=c;g.beginPath();g.ellipse(0,0,60*k,52/k,0,Math.PI,0);g.quadraticCurveTo(30,16,0,6);g.quadraticCurveTo(-30,16,-60*k,0);g.fill();for(let j=-2;j<=2;j++){g.beginPath();g.strokeStyle=c;g.lineWidth=5;for(let q=0;q<=10;q++){const X=j*20+9*Math.sin(q*.8-t*4+j+i),Y=8+q*12;q?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke()}g.restore()}
function sV6(){grad('#0E7C86','#075466','#03303F');caus(.13,760,-t*70);
 [[955,700,.8,'#FF7AD1',3],[150,1640,.8,'#FFC857',8],[930,1690,.65,'#57F2C8',1]].forEach(a=>jelly(...a));bubs(16,200,.5,0,'#9FF5E6');
 const c=`hsl(${(t*140)%360} 95% 62%)`;
 prod({T:32,n:8,k:'v6',nick:'القرش المريح',ink:'#ffffff',big:'#57F2C8',shc:'#011A24',sha:.6,sx:40,sy:80,wc:'#9FF5E6',cb:'#57F2C8',ci:'#03303F',dir:-1,sp:['بيسند الإيد كلها','لاسلكي بـ 3 طرق توصيل','قاعدة شحن بإضاءة RGB'],h:800,
 mid(p,x,y){g.save();g.globalCompositeOperation='screen';for(let i=0;i<3;i++)glow(x+Math.cos(t*2+i*2.1)*130,y+Math.sin(t*2+i*2.1)*220,420,['#FF2E88','#22E6FF','#FFD23E'][i],.34+.12*pulse());g.restore()},
 over(){dock('db',37,880,1180,'#FF3BD4')}})}
function sX8(){grad('#3A1C8C','#200C5E','#0B0430');caus(.09,800,-t*60);
 // قروش كبيرة في الضلمة
 shk(170+30*Math.sin(t*.7),lp(1700,300,cl(P(40)/4.4)),900,.25,t*4,'#0A0328',.75,.25);shk(960,lp(2300,900,cl(P(40)/4.4)),1000,-.2,t*4+2,'#0A0328',.75,.25);bubs(12,170,.45,0,'#C9B8FF');
 const big=P(43);
 prod({T:40,n:8,k:'x8',nick:'القرش الكبير',ink:'#ffffff',big:'#B79BFF',shc:'#05011A',sha:.7,sx:40,sy:80,wc:'#C9B8FF',cb:'#FF3D6E',ci:'#ffffff',sp:['مستشعر PAW3395PRO','دونجل أو بلوتوث أو سلك','خفيف جداً للشوتر'],h:840,
 mid(p,x,y){const a=cl(P(41.5)/.15);if(!a)return;g.save();g.globalCompositeOperation='screen';const s=Math.sin(t*2.2)*.32;g.translate(x,y-390);g.rotate(s);const G=g.createLinearGradient(0,0,0,-900);G.addColorStop(0,'#FF3D6E');G.addColorStop(1,'#FF3D6E00');g.fillStyle=G;g.globalAlpha=a*(.5+.25*pulse());g.beginPath();g.moveTo(-26,0);g.lineTo(-210,-900);g.lineTo(210,-900);g.lineTo(26,0);g.fill();g.globalAlpha=a;g.beginPath();g.moveTo(-7,0);g.lineTo(-16,-900);g.lineTo(16,-900);g.lineTo(7,0);g.fill();g.restore();glow(x,y-390,190,'#FF3D6E',a*.9)}})}
function sAll(){grad('#E9FBFF','#BDEFF5','#7FDDE8');caus(.5,660,t*40,t*20);bubs(10,140,.8);
 tx('اختار قرشك',540,176,128,'#06304F',{p:P(48),q:q2(59.25)-t});
 const L=[['x11',300,565],['v3',780,565],['v6',300,1168],['x8',780,1168]];
 L.forEach(([k,X,Y],i)=>{const T=[49,50.5,52,53][i],pp=P(T);if(pp<0)return;const u=Eo(cl(pp/.5)),o=Ei(cl((t-(59.3)*Q)/(.6*Q))),x=lp(X<540?-360:1440,X,u),y=Y-o*1500,r=lp(X<540?1:-1,0,u)+.05*Math.sin(t*1.8+i);shk(x+20,y+30,590,r*.7,t*6+i*2,'#06486B',.26,.36);mou(k,x,y,390,r);
  const c=Eb(cl((pp-.3)/.3));if(c>0&&o===0){g.save();g.translate(x,y+284);g.scale(c,c);box(-205,-74,410,152,34,'#06304F');g.translate(-x,-y-284);tx(NM[k],x,y+230,44,'#8FF0E6');tx(PR[k]+' جنيه',x,y+288,54,'#ffffff',{mw:370});g.restore();log('B',k,x-205,y+210,x+205,y+362)}});
 }
function sEnd(){grad('#1B62F0','#0E3FC0','#08237E');rays('#BFD6FF',.35);caus(.2,700,-t*60);bubs(18,220,.6);
 const K=['x11','v3','v6','x8'];for(let i=0;i<4;i++){const u=Eo(cl(P(60)/.9)),a=i*Math.PI/2+t*.62-.9,rx=lp(900,450,u),ry=lp(1300,690,u),x=540+rx*Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.7),y=900+ry*Math.sin(a),an=Math.atan2(ry*Math.cos(a),-rx*Math.sin(a))+Math.PI/2;shk(x+18,y+30,410,an,t*7+i,'#051347',.5,.36);mou(K[i],x,y,270,an,{nl:1})}
 const o=Eb(cl(P(60.3)/.35));if(o>0){g.save();g.translate(540,900);g.scale(o,o);g.translate(-540,-900);glow(540,900,560,'#08237E',.9);g.restore()}
 let y=tx('خلي القرش',540,610,112,'#FFD34D',{p:P(60.3),mw:540});y=tx('في إيدك',540,y+34,112,'#FFD34D',{p:P(61),mw:540});y=tx('gtechmasr.com',540,y+64,90,'#ffffff',{p:P(61.5),mw:560});y=tx('الدفع عند الاستلام',540,y+56,58,'#ffffff',{p:P(62.5),mw:540});tx('القاهرة والجيزة',540,y+36,58,'#8FF0E6',{p:P(63.5),mw:540})}
const SC=[sHook,sDrop,sX11,sV3,sV6,sX8,sAll,sEnd];
const real2beat=r=>{const W=window.WARP;if(!W)return r/Q;let i=0;while(i<W.length-2&&r>=W[i+1][0])i++;const[a,b]=W[i],[c,d]=W[i+1];return b+(r-a)*(d-b)/(c-a)};
scene=function(r){t=Math.min(real2beat(r),LEN-.001)*Q;const b=t/Q;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;let i=0;while(i<7&&b>=CU[i])i++;let sh=0;[...HT,41.5].forEach(k=>{sh+=16*dec(t,k*Q,.07)});g.save();g.translate(540+Math.sin(t*151)*sh*.4,960+Math.cos(t*173)*sh*.5);const z=1+.012*pulse(.09)*(b>8?1:0)+sh*.001;g.scale(z,z);g.translate(-540,-960);SC[i]();
 if(i>=2&&i<=5)meter(...[['#06304F','#ffffff','#06304F'],['#5A0A2E','#ffffff','#5A0A2E'],['#9FF5E6','#57F2C8','#03303F'],['#C9B8FF','#FF3D6E','#ffffff']][i-2]);
 g.restore();[[16,'#35CFD6'],[24,'#FF8F7A'],[32,'#0B6475'],[40,'#3A1C8C'],[48,'#8FE6EE'],[60,'#1B62F0']].forEach(a=>dive(...a));
 const f=dec(t,8*Q,.09);if(f>.02){g.globalAlpha=f;g.fillStyle='#fff';g.fillRect(0,0,1080,1920);g.globalAlpha=1}};
window.META={dur:LEN*Q};(async()=>{await im('caus','a/caus.png');await boot(['x11','v3','v6','x8','dw','db'])})();
