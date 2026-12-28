// فيديو تيك توك بيعي: 3 منتجات أرخص من برّه. 135 BPM، وكل قطعة على النبضة
const Q=60/135,DP='#0E1330',CR='#F6F0E4',HR='#E0142D',PK='#F0447C';
const BE=[8,4,4,4,4,4,4,8,4,4,6,4,6,6,6,8,10],ST=[];let _a=0;for(const b of BE){ST.push(+(_a*Q).toFixed(4));_a+=b}const DUR=+(_a*Q).toFixed(3);
const SF=[],HIT=[],q=(i,n)=>ST[i]+n*Q,sx=(k,i,n,v=1)=>SF.push([k,+q(i,n).toFixed(3),v]),hit=(i,n,k=14)=>HIT.push([q(i,n),k]);
const beat=(p,k=.09)=>Math.exp(-(((p%Q)+Q)%Q)/k),pop=(p,d=.3)=>p<=0?0:Eb(cl(p/d));
const rays=(x,y,c,r)=>{g.save();g.translate(x,y);g.rotate(r);g.fillStyle=c;for(let i=0;i<14;i++){g.beginPath();g.moveTo(0,0);const a=i*Math.PI/7;g.arc(0,0,1700,a,a+Math.PI/14);g.fill()}g.restore()};
const bgc=c=>{g.fillStyle=c;g.fillRect(-300,-300,1700,2600)};
const shp=(n,x,y,h,o={})=>{const s=SP[n],k=h/s.h;g.save();g.translate(x,y);g.rotate(o.r||0);g.scale(k*(o.w??1)*(o.s??1),k*(o.s??1));g.drawImage(s.c,-s.w/2-s.p,-(s.h*(o.ay??.5))-s.p);g.restore()};
// لفّ السماعة: وش، جنب، ضهر، جنب
function spin(a,x,y,h,o={}){a=((a%1)+1)%1*4;const f=Math.floor(a+.5)%4,d=a-Math.round(a);const n=['r1','r4','r3','r4'][f],W=SP.r1.w/SP.r1.h,S=SP.r4.w/SP.r4.h;const base=SP[n].w/SP[n].h;let w;if(f%2)w=S*(1+.10*Math.abs(d)*2);else w=lp(base,S*1.1,Math.pow(Math.abs(d)*2,1.7));shp(n,x,y,h,{...o,w:w/base*(f==3?-1:1)})}
// كبسولة فيها كلام، متقاسة من الحبر
function pill(s,x,y,z,bg,ink,p,o={}){if(p<=0)return;const m=met(s,z),w=Math.min(o.mw||940,m.width+z*1.3),A=m.actualBoundingBoxAscent,D=m.actualBoundingBoxDescent,h=A+D+z*.95,u=pop(p,.26);g.save();g.translate(x,y+h/2);g.rotate(o.r||0);g.scale(u,u);g.translate(-x,-y-h/2);box(x-w/2,y,w,h,o.rd??h/2,bg);if(p>.26)log('C','pill '+s,x-w/2,y,x+w/2,y+h);tx(s,x,y+(h-A-D)/2,z,ink,{p:9,mw:w-z*.8});g.restore();return y+h}
const strike=(x,y,w,c,p)=>{if(p<=0)return;const u=Eo(cl(p/.16));g.save();g.translate(x,y);g.rotate(-.09);line([[-w/2,0],[-w/2+w*u,0]],20,c);g.restore()};
// السعر القديم بيتشطب ويقع، والجديد بينزل بخبطة
function slam(s,x,y,z,c,p,o={}){if(p<=0)return;const u=Eq(cl(p/.16)),k=lp(2.6,1,u)*(1+.05*Math.exp(-Math.pow((p-.24)/.07,2)));const m=met(s,z),A=m.actualBoundingBoxAscent,D=m.actualBoundingBoxDescent;g.save();g.globalAlpha=cl(p/.07);g.translate(x,y+(A+D)/2);g.rotate(o.r||0);g.scale(k,k);if(o.sh){g.save();g.translate(z*.035,z*.045);met(s,z);g.textAlign='center';g.fillStyle=o.sh;g.fillText(s,0,A-(A+D)/2);g.restore()}met(s,z);g.textAlign='center';g.fillStyle=c;g.fillText(s,0,A-(A+D)/2);if(p>.3)log('T',s,-m.width/2,-(A+D)/2,m.width/2,(A+D)/2);g.restore();return y+A+D}
const ring=(x,y,r,w,c,a)=>{if(a<=0)return;g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,Math.max(1,r),0,7);g.stroke();g.globalAlpha=1};
const burst=(x,y,p,c,n=18,R=520)=>{if(p<=0||p>.7)return;const u=Eo(p/.7);for(let i=0;i<n;i++){const a=i/n*6.283+rnd(i)*.3,r=R*(.35+.65*rnd(i+40))*u;circ(x+Math.cos(a)*r,y+Math.sin(a)*r,(1-u)*(10+16*rnd(i+9)),c)}};
// الرقم على اليمين والكلمة على شماله، والاتنين في النص بالظبط
function amt(num,wd,y,z,zw,c,p,o={}){if(p<=0)return;const a=met(num,z).width,h0=met(num.replace(',',''),z).actualBoundingBoxAscent,b=met(wd,zw),W=a+b.width+z*.16,x0=540-W/2;slam(num,x0+b.width+z*.16+a/2,y,z,c,p,o);tx(wd,x0+b.width/2,y+h0*.62-b.actualBoundingBoxAscent*.5,zw,o.wc||c,{p:p-.12,mw:500})}
const SC=[];
// ===== 0 الخطاف
SC[0]=p=>{const T=p/Q;bgc(YE);rays(540,960,'#FFB300',p*.18);const go=T>=5,m=Eo(cl((T-5)*Q/.35));
 const s=lp(1.22,1,Eq(cl(p/.28)))*(1+.03*beat(p)),dy=T>=3?26*Math.exp(-(T-3)*Q/.1):0;
 g.globalAlpha=.25;g.fillStyle='#8A5A00';g.beginPath();g.ellipse(540,lp(1405,1225,m),lp(300,210,m),36,0,0,7);g.fill();g.globalAlpha=1;
 spin(T<3?0:.0+Eo(cl((T-3)/1.6)),540,lp(990,900,m)+dy,lp(800,620,m),{s,r:.05*Math.sin(p*5)});
 tx('السماعة دي',540,178,100,DP,{p:9});
 if(T<3){const y=345;tx('بـ 3,988 ؟',540,y,170,HR,{p:9});strike(540,y+75,640,DP,(T-2)*Q)}
 else{burst(540,430,(T-3)*Q,HR,20,560);slam('2,499',540,345,lp(230,190,m),HR,(T-3)*Q,{sh:'#fff'})}
 if(go){const a=(T-5)*Q,b=(T-5.5)*Q;const u=Eo(cl(a/.3)),v=Eo(cl(b/.3));
  shp('pad',lp(-500,250,v),1150,190,{r:-.12});shp('mp',lp(1500,870,u),1050,430,{r:.2});
  pill('280',880,1235,64,HR,WH,a-.2);pill('299',240,1262,64,HR,WH,b-.2)}
 say(T,6,99,'3 حاجات أرخص من برّه',540,1420,88,DP,{mw:900})};
sx('boom',0,0);sx('strike',0,2);sx('slam',0,3);hit(0,3,26);sx('whip',0,5);sx('whip',0,5.5);sx('hit',0,6);hit(0,6,12);
// ===== 1 لفّة كاملة
SC[1]=p=>{const T=p/Q;bgc(CR);g.save();g.globalAlpha=.13;const z=430;met('CLIP 5',z);g.textAlign='center';g.fillStyle=HR;g.fillText('CLIP 5',540-(p-1)*180,820);g.fillText('CLIP 5',540+(p-1)*180,1280);g.restore();
 const a=2*Eio(cl(T/3.1));g.globalAlpha=.16;g.fillStyle='#000';g.beginPath();g.ellipse(540,1400,290,34,0,0,7);g.fill();g.globalAlpha=1;
 spin(a,540,900+10*Math.sin(p*4),930,{s:1+.02*beat(p)});
 tx('JBL Clip 5',540,205,150,DP,{p:p-.05});say(T,2,99,'قد كف إيدك',540,1425,84,HR)};
sx('spin',1,0);sx('hit',1,2,.7);
// ===== 2 الكليبس
SC[2]=p=>{const T=p/Q;bgc('#19A7A0');g.save();g.globalAlpha=.16;for(let i=0;i<9;i++){box(-200,120+i*230+((p*90)%230)-230,1500,96,0,'#fff')}g.restore();
 const cx=540,ty=470,sn=T>=1,sw=sn?.42*Math.exp(-(T-1)*Q/.75)*Math.cos((T-1)*Q*8.5):0,y=sn?0:lp(1500,0,Eo(cl(T/1)));
 const band=(o)=>{g.save();box(cx-62+o,-260,124,ty+355,o?20:44,o?'#0B1024':'#1B2350');if(!o){g.setLineDash([22,16]);line([[cx-40,-200],[cx-40,ty+40]],5,'#FFC62E');line([[cx+40,-200],[cx+40,ty+40]],5,'#FFC62E');g.setLineDash([])}g.restore()};
 band(14);g.save();g.translate(cx,ty-10);g.rotate(sw);shp(sn?'r1':'r2',sn?18:30,y-6,930,{ay:0,s:sn?1+.05*Math.exp(-(T-1)*Q/.08):1});g.restore();band(0);
 if(sn){const d=(T-1)*Q;ring(cx,ty+40,120+900*d,18*(1-d/.45),'#fff',.8*(1-d/.45))}
 say(T,1,99,'علّقها في أي حاجة',540,1366,90,WH,{mw:900})};
sx('whoosh',2,0);sx('snap',2,1);hit(2,1,16);
// ===== 3 الماية
const wy=(x,p,k=0)=>1010+18*Math.sin(x/120+p*5+k)+10*Math.sin(x/61-p*7+k);
SC[3]=p=>{const T=p/Q;const G=g.createLinearGradient(0,0,0,1920);G.addColorStop(0,'#BFE9FF');G.addColorStop(1,'#6CC4F5');bgc(G);
 const sea=(k,c,o)=>{g.fillStyle=c;g.beginPath();g.moveTo(-60,2100);for(let x=-60;x<=1140;x+=12)g.lineTo(x,wy(x,p,k)+o);g.lineTo(1140,2100);g.fill()};
 sea(1.4,'#2A8FE0',-26);const f=cl(T/1),y=T<1?lp(-700,1000,Ei(f)):990+150*Math.exp(-(T-1)*Q/.35)*Math.sin((T-1)*Q*7)+14*Math.sin(p*4);
 shp('r1',540,y,900,{r:T<1?lp(-.5,-.1,f):-.1+.07*Math.sin(p*3)});
 g.globalAlpha=.58;sea(0,'#1673D6',0);g.globalAlpha=1;line(Array.from({length:101},(_,i)=>[-60+i*12,wy(-60+i*12,p)]),9,'#EAF8FF');
 const d=(T-1)*Q;if(d>0&&d<1.1)for(let i=0;i<46;i++){const a=-Math.PI*(.12+.76*rnd(i)),v=650+950*rnd(i+70),x=540+Math.cos(a)*v*d,yy=1000+Math.sin(a)*v*d+1500*d*d;if(yy<1030+100*rnd(i+3))circ(x,yy,(8+22*rnd(i+20))*(1-d*.55),i%3?'#fff':'#2A8FE0')}
 for(let i=0;i<14;i++){const u=(p*.55+rnd(i))%1;ring(140+800*rnd(i+5),lp(1850,1080,u),8+16*rnd(i+8),4,'#CDEBFF',.7*(1-u))}
 slam('IP67',540,200,220,DP,(T-1)*Q);say(T,1.6,99,'ضد الماية والتراب',540,408,96,'#0B4FA0')};
sx('drop',3,0);sx('splash',3,1);hit(3,1,18);
// ===== 4 الصوت
SC[4]=p=>{const T=p/Q;bgc(DP);const bb=beat(p,.12);const R=g.createRadialGradient(540,960,60,540,960,900);R.addColorStop(0,`rgba(224,20,45,${.55+.35*bb})`);R.addColorStop(1,'rgba(224,20,45,0)');g.fillStyle=R;g.fillRect(-100,0,1300,1920);
 for(let i=0;i<5;i++){const u=((p/Q)%1+i)/5;ring(540,980,300+760*u,26*(1-u)+4,i%2?'#FF5468':'#FFC62E',(1-u)*.85)}
 for(let i=0;i<18;i++){const h=60+210*Math.abs(Math.sin(i*1.7+p*9))*(.35+.65*bb);box(48+i*56,1920-h,38,h+40,14,i%2?'#E0142D':'#FF5468')}
 const k=lp(.96,1.16,cl(p/(4*Q)));shp('r1',540+6*Math.sin(p*70)*bb,1020,800,{s:k*(1+.055*bb),r:.05*Math.sin(p*9)});
 slam('7 وات',540,196,170,WH,p+.02);say(T,1.5,99,'وصوت JBL',540,432,84,YE)};
sx('bass',4,0);for(let i=0;i<4;i++)hit(4,i,8);
// ===== 5 البطارية
SC[5]=p=>{const T=p/Q;bgc('#C9F2DA');rays(540,980,'#B2E9CA',-p*.25);
 const n=Math.round(12*Eo(cl(T/1.6)));amt(String(n),'ساعة',205,320,150,DP,p+.1,{wc:'#0B7A4D'});
 shp('r5',540+lp(700,0,Eo(cl(p/.35))),930,600,{r:-.06+.03*Math.sin(p*3),s:1+.02*beat(p)});
 pill('+3 كمان مع Playtime Boost',540,1262,64,HR,WH,(T-2)*Q,{mw:900});say(T,2.8,99,'وشحن USB-C',540,1440,76,DP)};
sx('count',5,0);sx('hit',5,2,.8);sx('tickup',5,2.8);
// ===== 6 الألوان
SC[6]=p=>{const T=p/Q;bgc(DP);[['r1','#FF9A8D','أحمر'],['c1','#D8C79A','جيشي'],['v1','#D8C4FF','موف']].forEach(([n,c,s],i)=>{const u=Eo(cl((T-i*.75)*Q/.22));if(u<=0)return;const x=i*360,d=i%2?1:-1,y=(1-u)*d*2100;g.fillStyle=c;g.fillRect(x-2,y-100,364,2200);if(i==0)g.fillRect(-100,y-100,140,2200);if(i==2)g.fillRect(1040,y-100,200,2200);
  shp(n,x+180,y+1020-24*beat(p-i*.12,.12),590,{r:.05*Math.sin(p*5+i),w:n=='v1'?1:1});tx(s,x+180,y+1392,84,DP,{p:9})});
 pill('3 ألوان… وانت أنهي؟',540,330,80,DP,WH,(T-2.25)*Q,{mw:900})};
sx('hit',6,0,.7);sx('hit',6,.75,.7);sx('hit',6,1.5,.7);sx('pop',6,2.25);
// ===== الأسعار
const bird=(s,y,ink,p)=>say(p,0,99,s,540,y,56,ink,{mw:880});
SC[7]=p=>{const T=p/Q;bgc(YE);rays(540,1100,'#FFB300',p*.2);const on=T>=2.5;
 const j=on?-40*Math.exp(-(T-2.5)*Q/.12):0;shp('c1',745,665+j,620,{r:.16+.03*Math.sin(p*4),s:pop(p+.02,.3)});shp('r1',345,675+j,650,{r:-.14+.03*Math.sin(p*4+1),s:pop(p+.1,.3)});
 tx('الأحمر والجيشي',540,185,74,DP,{p:p});
 if(!on){tx('3,988',540,1110,200,DP,{p:p-.1});strike(540,1186,620,HR,(T-1.6)*Q)}
 else{const d=(T-2.5)*Q;burst(540,1160,d,HR,24,700);amt('2,499','جنيه',1050,250,110,HR,d,{sh:'#fff'})}
 pill('وفّرت 1,489 جنيه',540,1286,62,DP,WH,(T-4)*Q,{r:-.02});if(T>5)bird('أقل سعر لقيناه برّه: 2,666',1456,DP,(T-5)*Q)};
sx('pop',7,0);sx('strike',7,1.6);sx('slam',7,2.5);hit(7,2.5,28);sx('cash',7,4);sx('pop',7,5);
// ===== 8 الماوس من قريب
SC[8]=p=>{const T=p/Q;const u=Es(cl(p/(4*Q))),w=lp(2150,1950,u);bgc('#FCE4E9');g.drawImage(IM.mac,lp(-60,-440,u),1920-w+40,w,w);
 tx('ماوس شفاف',540,215,150,'#8E1748',{p:p-.02});say(T,1.4,99,'شايف كل اللي جواه',540,420,80,DP)};
sx('whip',8,0);sx('hit',8,1.4,.6);
// ===== 9 التوصيل
const dev=(k,x,y,c)=>{if(k==0){box(x-120,y-85,240,160,16,c);box(x-104,y-70,208,128,8,'#7FD6FF');box(x-150,y+78,300,22,10,c)}else if(k==1){box(x-80,y-100,160,212,20,c);box(x-66,y-86,132,184,8,'#FFD166')}else{box(x-52,y-98,104,208,22,c);box(x-42,y-84,84,180,12,'#FF8FB3')}};
SC[9]=p=>{const T=p/Q;bgc('#FFC9D8');g.fillStyle='#20243A';g.beginPath();g.moveTo(1240,-300);g.lineTo(1240,2300);g.lineTo(330,2300);g.lineTo(750,-300);g.fill();
 const a=Eq(cl(p/.4));shp('mk',lp(1600,785,a),790,610,{r:.02+.05*Math.sin(p*4)});shp('mp',lp(-500,300,a),805,610,{r:-.15+.05*Math.sin(p*4+2)});
 pill('دونجل أو بلوتوث',540,205,92,WH,DP,p-.1,{mw:920});
 [[0,240],[1,560],[2,840]].forEach(([k,x],i)=>{const b=(T-1-i*.6)*Q;if(b<=0)return;const s=pop(b);g.save();g.translate(x,1260);g.scale(s,s);dev(k,0,0,k?'#0B0E1E':'#3A2A44');circ(70,-96,34,'#0F9A63');tick(70,-96,.32,WH,cl(b/.25));g.restore()});
 pill('يشتغل على كله',540,1405,70,HR,WH,(T-2.8)*Q);};
sx('whip',9,0);sx('pop',9,1);sx('pop',9,1.6);sx('pop',9,2.2);
// ===== 10 صوت الكليك
SC[10]=p=>{const T=p/Q;const on=T>=4;bgc(on?PK:'#090B16');if(on)rays(540,960,'#F75C8E',p*.2);
 const ck=[1.5,2.5].map(b=>(T-b)*Q);let pr=0;ck.forEach(d=>{if(d>-.05&&d<.18)pr=Math.max(pr,Math.exp(-Math.pow((d-.04)/.05,2)))});
 if(!on){tx('اسمع صوت الكليك',540,235,108,WH,{p:p});ck.forEach(d=>{if(d>0&&d<.5)ring(540,700,120+330*Eo(d/.5),8,'#FF8FB3',.6*(1-d/.5))});say(T,3,99,'سامع حاجة؟',540,1420,92,'#FFB6CB')}
 else{const d=(T-4)*Q;burst(540,950,d,WH,22,640);slam('كليك صامت',540,215,132,WH,d);say(T,5,99,'للمذاكرة والشغل بالليل',540,1425,76,WH)}
 shp('mp',540,900+pr*8,on?860:820,{s:(1-.018*pr)*(on?1+.03*beat(p):1),r:on?.1*Math.sin(p*6):0});
 if(!on&&pr>.02){g.globalAlpha=pr*.5;box(400,560,120,190,50,'#fff');g.globalAlpha=1}};
sx('mute',10,0);sx('tinyclick',10,1.5);sx('tinyclick',10,2.5);sx('slam',10,4,.9);hit(10,4,20);
// ===== 11 بطارية الماوس
SC[11]=p=>{const T=p/Q;bgc('#FFE3B8');rays(540,980,'#FFD793',p*.2);const u=Eo(cl(T/2));tx('استخدام لحد',540,185,72,'#A25A00',{p:p});amt(String(Math.round(180*u)),'ساعة',310,270,130,DP,p+.1);
 shp('mk',300,960,660,{r:-.12+.04*Math.sin(p*4)});
 box(590,670,330,590,60,DP);box(690,630,130,60,20,DP);box(622,702,266,526,36,'#fff');const h=486*u;box(642,1208-h,226,h,24,u>.95?'#0F9A63':'#2DBE7E');if(T>2){const k=pop((T-2)*Q);g.save();g.translate(755,960);g.scale(k,k);g.fillStyle=YE;g.beginPath();[[20,-110],[-70,20],[-8,20],[-26,110],[70,-26],[6,-26]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill();g.restore()}
 say(T,2,99,'وبيتشحن USB-C',540,1410,88,DP)};
sx('count',11,0);sx('hit',11,2,.7);
SC[12]=p=>{const T=p/Q;bgc('#FF7FA6');rays(540,1100,'#FF93B5',p*.2);const on=T>=2.2,j=on?-36*Math.exp(-(T-2.2)*Q/.12):0;
 shp('mk',300,600+j,610,{r:-.05+.03*Math.sin(p*4),s:pop(p+.1)});shp('mp',780,600+j,610,{r:.12+.03*Math.sin(p*4+1),s:pop(p+.02)});
 const o=(s,x,d)=>{tx(s,x,970,110,DP,{p:d,mw:300});strike(x,1010,300,HR,(T-1.3)*Q)};
 if(!on){o('479',300,p);o('629',780,p-.08)}else{const d=(T-2.2)*Q;burst(540,1120,d,WH,24,700);amt('280','جنيه',985,320,130,WH,d,{sh:'#B31350'})}
 pill('خصم لحد 55%',540,1262,66,DP,WH,(T-3.2)*Q,{r:-.02});if(T>4)bird('أقل سعر لقيناه برّه: 299',1446,DP,(T-4)*Q)};
sx('pop',12,0);sx('strike',12,1.3);sx('slam',12,2.2);hit(12,2.2,28);sx('cash',12,3.2);sx('pop',12,4);
// ===== 13 الماوس باد
const fi=p=>{const G=g.createLinearGradient(0,0,1080,0);G.addColorStop(0,'#FF6A1A');G.addColorStop(.5,'#2A1236');G.addColorStop(1,'#1470E8');bgc(G);for(let i=0;i<34;i++){const u=(p*(.25+.3*rnd(i))+rnd(i+3))%1,l=i%2;circ((l?600:0)+480*rnd(i+11)+20*Math.sin(p*3+i),lp(1950,-30,u),4+9*rnd(i+30),l?'rgba(190,230,255,.8)':'rgba(255,214,90,.85)')}};
const kb=(x,y,w)=>{const h=w*.4;box(x,y,w,h,14,'#10131F');const k=w/15.4;for(let r=0;r<5;r++)for(let c=0;c<14;c++){if(r==4&&c>3&&c<9){if(c==4)box(x+k*.7+c*k,y+k*.55+r*k*1.02,k*4.86,k*.84,4,'#EFF2FA');continue}box(x+k*.7+c*k,y+k*.55+r*k*1.02,k*.86,k*.84,4,(c==0||c==13)?'#FF8A3D':'#EFF2FA')}};
SC[13]=p=>{const T=p/Q;fi(p);const u=Eo(cl(T/1.5)),W=980,H=W*SP.pad.h/SP.pad.w,x=50,y=700;
 const z=T>4?lp(1,1.08,Es(cl((T-4)/2))):1;g.save();g.translate(540,900);g.scale(z,z);g.translate(-540,-900);
 g.save();g.beginPath();g.rect(x-80,y-90,80+W*u,H+240);g.clip();shp('pad',x+W/2,y+H/2,H);g.restore();
 if(u<.995){const r=lp(70,16,u),X=x+W*u;const G=g.createLinearGradient(X-r,0,X+r,0);G.addColorStop(0,'#111');G.addColorStop(.5,'#555');G.addColorStop(1,'#0a0a0a');box(X-r,y-6,2*r,H+12,r*.5,G)}
 const a=(T-2.6)*Q;if(a>0){const e=Eo(cl(a/.3));kb(x+60,y+130-(1-e)*900,W*31/70)}const b=(T-3.2)*Q;if(b>0){const e=Eo(cl(b/.3));const mv=cl((b-.35)/.2);shp('mp',x+W*.78+(1-e)*600+60*mv*Math.sin((b-.35)*9),y+H*.5+48*mv*Math.sin((b-.35)*6),W*10.9/70*1.05)}
 g.restore();
 const d=cl((T-1.5)*Q/.25);if(d>0&&T<4){line([[540-490*d,660],[540+490*d,660]],8,WH);line([[540-490*d,636],[540-490*d,684]],8,WH);line([[540+490*d,636],[540+490*d,684]],8,WH)}
 if(T<4)say(T,1.6,4,'70 سم في 30 سم',540,505,92,YE);
 tx('ماوس باد نار وتلج',540,225,112,WH,{p:p-.05});
 say(T,3.2,99,'يشيل الكيبورد والماوس',540,1345,86,WH)};
sx('roll',13,0);sx('hit',13,1.5,.7);sx('land',13,2.6);sx('land',13,3.2);
SC[14]=p=>{const T=p/Q;fi(p+3);const on=T>=1;g.save();g.translate(540,640);g.transform(1,-.10+.03*Math.sin(p*3),.12,1,0,0);const s=pop(p+.05)*(on?1+.06*Math.exp(-(T-1)*Q/.1):1);shp('pad',0,0,400,{s});g.restore();
 tx('70 × 30 سم',540,230,110,WH,{p:p-.05});
 if(on){const d=(T-1)*Q;burst(540,1060,d,YE,24,700);amt('299','جنيه',935,320,130,YE,d,{sh:'#0B0E1E'})}
 pill('ومعاه 6 شهور ضمان',540,1235,72,WH,DP,(T-2.4)*Q);if(T>3.4)bird('أقل سعر لقيناه برّه: 322',1420,WH,(T-3.4)*Q)};
sx('whip',14,0);sx('slam',14,1);hit(14,1,28);sx('pop',14,2.4);sx('pop',14,3.4);
// ===== 15 التلاتة سوا
SC[15]=p=>{const T=p/Q;bgc(YE);rays(540,800,'#FFB300',p*.18);const a=(i)=>Eo(cl((T-i)*Q/.25)),bb=1+.02*beat(p);
 shp('pad',540,lp(-500,985,a(2)),390,{s:bb});shp('r1',330,lp(-700,640,a(0)),640,{s:bb,r:-.06});shp('mp',780,lp(-700,760,a(1)),480,{s:bb,r:.14});
 pill('2,499',330,985,76,HR,WH,(T-.35)*Q);pill('280',800,985,76,HR,WH,(T-1.35)*Q);pill('299',565,1105,76,HR,WH,(T-2.35)*Q);
 say(T,0,99,'التلاتة سوا',540,196,96,DP);
 if(T>=3.4){const d=(T-3.4)*Q,n=Math.round(3078*Eo(cl(d/.5)));if(d>.5)burst(540,1330,d-.5,HR,24,700);amt(n.toLocaleString('en-US'),'جنيه',1262,220,100,DP,d+.1)}
 say(T,5.2,99,'والتوصيل 80 جنيه',540,1484,50,DP)};
sx('land',15,.15);sx('land',15,1.15);sx('land',15,2.15);hit(15,.2,10);hit(15,1.2,10);hit(15,2.2,10);sx('count',15,3.4);sx('cash',15,4.6);
// ===== 16 الطلب
SC[16]=p=>{const T=p/Q;bgc(DP);rays(540,900,'#151C45',p*.15);
 tx('GTECH MASR',540,175,66,'#9DB2FF',{p:p-.05});slam('اطلبها دلوقتي',540,285,120,WH,p-.05);
 const k=T>2?1+.03*beat(p):1;g.save();g.translate(540,600);g.scale(k,k);g.translate(-540,-600);pill('gtechmasr.com',540,515,104,YE,DP,(T-.8)*Q,{rd:50,mw:960});g.restore();
 say(T,1.6,99,'اللينك في البايو',540,748,80,YE);
 [['الدفع لما يوصلك',2.6],['القاهرة والجيزة',3.4],['من 2 لـ 4 أيام عمل',4.2]].forEach(([s,b],i)=>{const d=(T-b)*Q;if(d<=0)return;const y=900+i*140,e=Eo(cl(d/.25)),X=(1-e)*600;box(150+X,y,780,112,34,'#26305F');if(d>.3)log('C','row'+i,150,y,930,y+112);circ(860+X,y+56,34,'#0F9A63');tick(860+X,y+56,.36,WH,cl((d-.1)/.25));const m=met(s,62);tx(s,790+X,y+(112-m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,62,WH,{al:'right',p:9})});
 say(T,5,99,'الأسعار يوم 28 ديسمبر 2026',540,1350,46,'#9DB2FF');
 const f=(n,x,h,r,i)=>shp(n,x,lp(2300,1700,Eo(cl((T-1-i*.3)*Q/.4)))+12*Math.sin(p*3+i),h,{r,s:1+.02*beat(p)});f('pad',540,300,0,2);f('r1',230,520,-.12,0);f('mp',870,430,.16,1)};
sx('slam',16,.1,.8);hit(16,.1,16);sx('pop',16,.8);sx('hit',16,1.6,.6);sx('tickup',16,2.6);sx('tickup',16,3.4);sx('tickup',16,4.2);sx('end',16,8);
// ===== النقلات: كنس سريع في اتجاه مختلف كل مرة
const DR=[0,[1,0],[0,1],[0,-1],[-1,0],[0,1],[1,0],[0,-1],[-1,0],[1,0],null,[0,1],[-1,0],[1,0],[0,-1],[0,1],[-1,0]];
function scene(t){let i=0;ST.forEach((s,j)=>{if(t>=s-1e-6)i=j});const p=t-ST[i];g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=DP;g.fillRect(0,0,1080,1920);
 let sh=0;for(const[a,k]of HIT)sh+=k*dec(t,a,.075);const D=DR[i],d=.2,z=1+sh*.0022;
 const put=(k,pp,ox,oy)=>{g.save();g.beginPath();g.rect(ox,oy,1080,1920);g.clip();g.translate(540+ox+Math.sin(t*151)*sh*.45,960+oy+Math.cos(t*173)*sh*.55);g.scale(z,z);g.translate(-540,-960);SC[k](pp);g.restore();g.globalAlpha=1};
 if(i&&D&&p<d){const u=Eo(p/d),L=window.LOG;window.LOG=null;put(i-1,ST[i]-ST[i-1]+p,-D[0]*1080*u,-D[1]*1920*u);window.LOG=L;put(i,p,D[0]*1080*(1-u),D[1]*1920*(1-u))}else put(i,p,0,0)}
EPS.cuts=ST.slice(1);window.META={dur:DUR,cuts:ST.slice(1),sfx:SF.sort((a,b)=>a[1]-b[1]),B:Q,vo:[]};
boot(['r1','r2','r3','r4','r5','c1','v1','mk','mp','pad','mac']);
