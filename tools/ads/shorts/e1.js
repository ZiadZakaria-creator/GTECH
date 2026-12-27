// الحلقة 1: سويتش أزرق ولا أحمر
const T1=6*B,T2=19*B,T3=29*B,T4=37*B,T5=46*B,DUR=54*B;
// ضغطة: نزول ورجوع. at وقت آخر النزول
const tap=(t,a,dn=.07,up=.12)=>t<a-dn?0:t<a?Es((t-a+dn)/dn):t<a+.06?1:1-Es(cl((t-a-.06)/up));
const HB=[1,1.5,2].map(x=>x*B),HR=[3,3.5,4].map(x=>x*B);
const cap=(x,y,s,c,col,d)=>{g.save();g.translate(x,y);g.scale(s,s);box(-205,-150+46,410,330,56,'rgba(0,0,0,.28)');box(-200,-150+d*.55,400,300-d*.55+10,54,c[1]);box(-200,-170+d,400,280,54,c[0]);box(-160,-155+d,320,222,46,col);g.restore()};
function hook(t){g.fillStyle=LT;g.fillRect(-60,-60,1200,2040);badge(BL);tx('اسمع الفرق',540,250,140,INK,{p:t+.4});
 [[HB,440,540,BL,'أزرق',['#174AC0','#10379A'],'kb'],[HR,980,1000,RD,'أحمر',['#BE2239','#931629'],'kr']].forEach(([H,y,h,c,s,k,im],i)=>{let d=0,r=0;H.forEach(a=>{d=Math.max(d,tap(t,a));r+=dec(t,a,.12)});g.fillStyle=c;g.fillRect(-60,y,1200,h);
  g.save();g.beginPath();g.rect(-60,y,1200,Math.min(h,540));g.clip();H.forEach(a=>{const p=t-a;if(p<0||p>.5)return;g.globalAlpha=(1-p/.5)*.5;g.strokeStyle=WH;g.lineWidth=14;g.beginPath();g.arc(745,y+270,210+p*700,0,7);g.stroke()});g.globalAlpha=1;g.restore();
  cap(745,y+262,1.12,k,WH,d*58);const m=met(s,116);tx(s,745,y+228+d*62-(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)/2-2,116,c);
  pic(im,250,y+275,205,-.14,1+.03*r)});}
// قطاع السويتش. d بالمللي (0-4)، P بكسل للمللي
const P=44;
function sw(x,y,k,blue,d,t,mk){const C=blue?BL:RD,C2=blue?'#154AC4':'#B71F36',yy=d*P;g.save();g.translate(x,y);g.scale(k,k);
 box(-345,-6,690,322,34,'#1B2136');box(-300,-10,600,286,18,'#C9D2E6'); // العلبة
 box(-24,150,48,130,10,'#1B2136'); // عمود النص
 // الزنبرك
 const s0=30+yy,s1=276,n=7,pt=[];for(let i=0;i<=n*24;i++){const u=i/(n*24);pt.push([Math.sin(u*n*2*Math.PI)*62,lp(s0,s1-8,u)])}line(pt,13,'#6E7A93');line(pt.map(([a,b])=>[a-3,b-3]),4,'#E9EDF6');
 // التلامس: الريشة الثابتة والمتحركة
 const cam=cl((d-1.2)/.8),gap=lp(40,0,Es(cam)),on=d>=2;line([[262,276],[262,60],[250,40]],14,'#B07A1E');line([[190,276],[196,150],[262-14-gap,62]],14,on?'#FFB400':'#D79A2E');
 // عمود السويتش
 g.fillStyle=C2;g.beginPath();g.roundRect(-170,-150+yy,340,195,20);g.fill();g.fillStyle=C;g.beginPath();g.roundRect(-150,-150+yy,300,180,18);g.fill();
 g.fillStyle=C2;g.beginPath();g.moveTo(150,-60+yy);g.lineTo(150,70+yy);g.lineTo(172,52+yy);g.lineTo(214-cl(d/2)*30,-10+yy);g.lineTo(172,-60+yy);g.fill();
 // الجلبة البيضا: بتتأخر عن الإيد وبعدين تنط لتحت
 if(blue){const J=mk?.j??Math.min(d,1.1);const jy=J*P;g.fillStyle='#fff';g.strokeStyle='#8E9BBB';g.lineWidth=5;g.beginPath();g.roundRect(-206,-10+jy,150,92,16);g.fill();g.stroke();g.beginPath();g.moveTo(-206,20+jy);g.lineTo(-244,44+jy);g.lineTo(-206,66+jy);g.fill();g.stroke()}
 // الغطا
 g.fillStyle='#2A3352';g.beginPath();g.moveTo(-345,-2);g.lineTo(-300,-205);g.lineTo(-118,-205);g.lineTo(-118,-168);g.lineTo(-262,-168);g.lineTo(-296,-2);g.fill();g.beginPath();g.moveTo(345,-2);g.lineTo(300,-205);g.lineTo(118,-205);g.lineTo(118,-168);g.lineTo(262,-168);g.lineTo(296,-2);g.fill();
 box(-100,-330+yy,200,210,14,C);box(-100,-330+yy,34,210,14,C2);
 // غطا الزرار
 g.fillStyle='#111729';g.beginPath();g.moveTo(-320,-316+yy);g.lineTo(-262,-520+yy);g.quadraticCurveTo(-256,-540+yy,-230,-540+yy);g.lineTo(230,-540+yy);g.quadraticCurveTo(256,-540+yy,262,-520+yy);g.lineTo(320,-316+yy);g.closePath();g.fill();box(-236,-532+yy,472,26,13,'#39446A');
 if(mk?.sp>0){g.globalAlpha=mk.sp;g.strokeStyle='#FFB400';g.lineWidth=12;for(let i=0;i<8;i++){const a=i*Math.PI/4;line([[252+Math.cos(a)*36,58+Math.sin(a)*36],[252+Math.cos(a)*(60+30*(1-mk.sp)),58+Math.sin(a)*(60+30*(1-mk.sp))]],12,'#FFB400')}g.globalAlpha=1}
 g.restore()}
// الأزرق: الضغطة البطيئة وبعدها 3 سريعة
const bS=T1+2*B,bC=T1+6*B,bF=[8,8.5,9,10,10.5,11].map(x=>T1+x*B);
function mv(t,s,c,F,blue){ // s بداية الضغط، c لحظة التسجيل
 let d=0;if(t<s)d=0;else if(t<c)d=lp(0,2,Math.pow((t-s)/(c-s),.85));else if(t<c+.05)d=lp(2,blue?3.4:2.12,(t-c)/.05);else if(t<c+.55)d=lp(blue?3.4:2.12,4,Es(cl((t-c-.05)/.3)));else d=4*(1-Es(cl((t-c-.55)/.2)));
 if(t>F[0]-.12){d=0;F.forEach(a=>d=Math.max(d,4*tap(t,a)))}return d}
function jump(t,d,c,F){let j=Math.min(d,1.1);[c,...F].forEach(a=>{const p=t-a;if(p>=0&&p<.3)j=Math.min(d+.6,3.3)});return Math.max(0,j)}
const spk=(t,A)=>A.reduce((m,a)=>Math.max(m,t>=a&&t<a+.3?1-(t-a)/.3:0),0);
function blue(t){g.fillStyle=LT;g.fillRect(-60,-60,1200,2040);g.fillStyle='#DCE6FB';g.fillRect(-60,1366,1200,620);badge(BL);const d=mv(t,bS,bC,bF,1),A=[bC,...bF];
 tx('السويتش الأزرق',540,240,116,BL,{p:t-T1-.1});
 const sl=t<bC+.5?1:0;const z=kf(t,[[T1,.86],[T1+2*B,.9],[bC-.1,1.0],[bC+.5,1.0],[bC+1.0,.9]]);sw(540,1052,z,1,d,t,{j:jump(t,d,bC,bF),sp:spk(t,A)});
 say(t,T1+B,bC-.05,'الزرار بيقاوم الأول',540,1404,78,INK,{mw:860});say(t,bC,T1+8*B-.05,'وبعدين نتشة وتكة',540,1402,92,BL,{mw:860});say(t,T1+8*B,T2+.3,'تحسها وتسمعها كل دوسة',540,1404,76,INK,{mw:860})}
const rS=T2+B,rC=T2+3.6*B,rF=[5.5,6,6.5,7.5,8,8.5].map(x=>T2+x*B);
function red(t){g.fillStyle='#FBE9EC';g.fillRect(-60,-60,1200,2040);g.fillStyle='#F6D3D9';g.fillRect(-60,1366,1200,620);badge(RD);const d=mv(t,rS,rC,rF,0);
 tx('السويتش الأحمر',540,240,116,RD,{p:t-T2-.1});const z=kf(t,[[T2,.88],[rC,.98],[rC+.6,.98],[rC+1,.9]]);sw(540,1052,z,0,d,t,{sp:spk(t,[rC,...rF])});
 say(t,T2+.5*B,T2+5*B-.05,'نازل ناعم على طول',540,1404,82,INK,{mw:860});say(t,T2+5*B,T3+.3,'من غير نتشة ولا تكة',540,1404,82,RD,{mw:860})}
// رسم القوة مع النزول (الشكل توضيحي، والأرقام أرقام Cherry MX)
const FB=x=>x<1.7?lp(28,60,Es(x/1.7)):x<2.2?lp(60,38,Es((x-1.7)/.5)):lp(38,66,(x-2.2)/1.8),FR=x=>lp(30,60,x/4);
function chart(t){g.fillStyle=NV;g.fillRect(-60,-60,1200,2040);badge(BL);const T=T3;tx('نفس الدوسة',540,240,120,WH,{p:t-T-.1});tx('إحساس مختلف',540,408,96,YE,{p:t-T-B});
 const X=x=>930-x*195,Y=f=>1330-(f-20)*13.5;g.strokeStyle='#33406E';line([[X(0),1330],[X(4),1330]],8,'#33406E');line([[X(0),1330],[X(0),676]],8,'#33406E');
 const u=cl((t-T-1.5*B)/(4*B)),D=4*u;[[FR,RD],[FB,'#4C86FF']].forEach(([f,c],i)=>{const p=[];for(let x=0;x<=D+.001;x+=.04)p.push([X(x),Y(f(x))]);if(p.length>1)line(p,20,c);if(u>0){const e=[X(D),Y(f(D))];g.fillStyle=WH;g.beginPath();g.arc(e[0],e[1],24,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(e[0],e[1],15,0,7);g.fill()}});
 const pk=T+1.5*B+4*B*1.7/4;tx('النتشة',X(1.7),Y(60)-104,62,'#8FB2FF',{p:t-pk});tx('خط واحد ناعم',X(3),1190,54,'#FF9AA8',{p:t-T-5.5*B,mw:520});
 tx('قوة الدوسة',X(0)+4,600,46,'#B9C4E8',{al:'right',w:600,p:t-T-B});tx('الزرار نازل',X(4),1366,46,'#B9C4E8',{al:'left',w:600,p:t-T-B});tx('الأزرق حوالي 60 جرام، والأحمر حوالي 45',540,1450,44,WH,{w:600,p:t-T-5.5*B,mw:880})}
const ROW=[['بتكتب كتير؟','أزرق',BL],['بتلعب كتير؟','أحمر',RD],['حد نايم جنبك؟','أحمر',RD]];
function pick(t){g.fillStyle=LT;g.fillRect(-60,-60,1200,2040);badge(BL);tx('تختار أنهي؟',540,238,122,INK,{p:t-T4-.1});
 ROW.forEach(([q,a,c],i)=>{const y=492+i*340,p=t-T4-(1+i*2.2)*B;if(p<-.1)return;const u=Eq(cl((p+.1)/.32)),w=Eo(cl((p-B)/.26));g.save();g.translate((1-u)*(i%2?-1100:1100),0);g.fillStyle='#fff';g.fillRect(-60,y,1200,310);tx(q,990,y+(w>0?40:110),84,INK,{al:'right',mw:880});g.restore();if(w>0){g.fillStyle=c;g.beginPath();g.moveTo(1140,y+165);g.lineTo(1140-1200*w,y+165);g.lineTo(1140-1200*w,y+310);g.lineTo(1140,y+310);g.fill();const m=met(a,82);tx(a,990,y+237-(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)/2,82,WH,{al:'right',p:p-B-.12});g.save();g.translate(180,y+222+16*bt(t));cap(0,0,.3,c==BL?['#174AC0','#10379A']:['#BE2239','#931629'],WH,20*bt(t));g.restore()}})}
const end=t=>outro(t,T5,LT,INK,[['اللون مابيسرّعش إيدك',96,INK],['بيغيّر الإحساس والصوت',90,BL]],'إنت أزرق ولا أحمر؟',BL,t=>{const k=Math.floor(t/B)%2,p=tap(t,Math.floor(t/B)*B+.12);cap(-190,-10,.62,['#174AC0','#10379A'],WH,k?0:58*p);cap(190,-10,.62,['#BE2239','#931629'],WH,k?58*p:0)});
const ck=(a,g=1)=>[a,'click',g],th=(a,g=1)=>[a,'thock',g];
film({dur:DUR,img:['kb','kr'],cuts:[T1,T2,T3,T4,T5],wc:[BL,RD,NV,BL,YE],sc:[hook,blue,red,chart,pick,end],
 hit:[...HB.map(a=>[a,14]),...HR.map(a=>[a,8]),[bC,26],...bF.map(a=>[a,10]),...rF.map(a=>[a,6]),[T5+4*B,16]],
 sfx:[...HB.map(a=>ck(a)),...HR.map(a=>th(a)),[bS,'press',.7],ck(bC,1.25),[bC+.02,'spark',.5],...bF.map(a=>ck(a,.9)),[rS,'press',.4],[rC,'spark',.35],th(rC+.35,1.1),...rF.map(a=>th(a)),[T3+1.5*B,'rise',.35],ck(T3+1.5*B+4*B*1.7/4,.7),...[0,1,2].flatMap(i=>[[T4+(1+i*2.2)*B-.1,'whoosh',.5],[T4+(2+i*2.2)*B,i?'thock':'click',1]]),[T5+.5*B,'pop',.6],[T5+2*B,'pop',.6],[T5+4*B,'ding',.7]]});
