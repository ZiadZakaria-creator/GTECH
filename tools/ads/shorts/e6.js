// الحلقة 6: عزل الضوضاء. الدوشة مسموعة فعلاً في الصوت (META.amb) وبتختفي مع الرسمة
const T1=7*B,T2=20*B,T3=33*B,T4=44*B,DUR=52*B,ON=3.6*B;
const BLU='#5B9BFF',RED='#FF5B6E',GRN='#2FD08A';
// ولد لابس سماعة. m: ‏0 متضايق، 1 مرتاح
function kid(t,x,y,s,m,hood='#F07A1A'){g.save();g.translate(x,y);g.scale(s,s);const j=(1-m);g.translate(5*j*Math.sin(t*61),4*j*Math.cos(t*47));
 g.fillStyle=hood;g.beginPath();g.moveTo(-430,2000);g.lineTo(-430,480);g.quadraticCurveTo(-420,330,-190,286);g.lineTo(190,286);g.quadraticCurveTo(420,330,430,480);g.lineTo(430,2000);g.fill();
 g.fillStyle='rgba(0,0,0,.14)';g.beginPath();g.ellipse(0,300,200,76,0,0,Math.PI);g.fill();box(-66,140,132,176,56,'#D99A6C');box(-150,-190,300,378,142,'#EDB586');
 g.fillStyle='#2A1C18';g.beginPath();g.moveTo(-156,-40);g.bezierCurveTo(-190,-250,-60,-268,20,-262);g.bezierCurveTo(150,-262,190,-190,156,-40);g.quadraticCurveTo(132,-126,60,-120);g.quadraticCurveTo(-40,-104,-112,-126);g.quadraticCurveTo(-146,-96,-156,-40);g.fill();
 g.strokeStyle='#1B2136';g.lineWidth=36;g.lineCap='round';g.beginPath();g.arc(0,-34,202,Math.PI*1.03,Math.PI*1.97);g.stroke();g.strokeStyle='#39446A';g.lineWidth=12;g.beginPath();g.arc(0,-34,206,Math.PI*1.12,Math.PI*1.88);g.stroke();
 for(const d of[-1,1]){box(d*196-46,-84,92,206,42,'#1B2136');box(d*216-20,-54,40,146,20,mix('#E0314A','#2FD08A',m))}
 const e=[-62,62];for(const q of e){if(m<.5)line([[q-Math.sign(q)*-24,-34],[q+Math.sign(q)*-20,-14],[q-Math.sign(q)*-24,6]],11,'#2A1C18');else{g.strokeStyle='#2A1C18';g.lineWidth=11;g.lineCap='round';g.beginPath();g.arc(q,-6,24,Math.PI*1.1,Math.PI*1.9);g.stroke()}
  line(m<.5?[[q-30,-62+(q<0?-8:14)],[q+30,-62+(q<0?14:-8)]]:[[q-28,-70],[q,-78],[q+28,-70]],11,'#2A1C18')}
 if(m<.5)line([[-44,96],[-22,84],[0,96],[22,84],[44,96]],11,'#8C3B2E');else{g.strokeStyle='#8C3B2E';g.lineWidth=11;g.beginPath();g.arc(0,62,46,.18*Math.PI,.82*Math.PI);g.stroke()}g.restore()}
function tog(x,y,s,k,p=9){if(p<0)return;const u=Eb(cl(p/.28));g.save();g.translate(x,y);g.scale(s*u,s*u);box(-150,-70,300,140,70,mix('#4A2A14','#0F9A63',k));circ(lp(-80,80,k),0,54,WH);g.restore();const z=50*s;tx('ANC',lp(x+48*s,x-50*s,k),y-z*.35,z,WH,{p:p-.05})}
function hook(t){const k=Eo(cl((t-ON)/.3)),A=1-k;g.fillStyle=mix('#7A1022','#0A2A4A',k);g.fillRect(-60,-60,1200,2040);badge(k>.5?GR:RD);
 if(t<ON)tx('سامع الدوشة دي؟',540,240,120,WH,{p:t+.4});else tx('راحت فين؟',540,240,140,GRN,{p:t-ON-.05});
 for(const d of[-1,1])for(let i=0;i<4;i++){const y=600+i*170,o=.95-.16*Math.abs(i-1.6);g.globalAlpha=o;const x0=d<0?-60:800,x1=d<0?280:1140,c=mix('#FF5B6E','#4C86FF',k);wave(x0,x1,y,x=>(8+86*A)*(.45+.55*Math.sin((d<0?x+60:1140-x)/340*2.4)),190-i*18,(d<0?1:-1)*t*(15+i*2),16-i,c)}g.globalAlpha=1;
 if(k>0&&k<1){g.globalAlpha=(1-k)*.6;circ(540,980,220+900*k,'#BFFFE2');g.globalAlpha=1}
 kid(t,540,850,1,k>.5?1:0);tog(540,1380,1+.1*dec(t,ON,.12),k,t-1.6*B);if(t<ON+.12&&t>2.6*B){const u=cl((t-2.6*B)/.5);const yy=lp(1640,1452,Eo(u)),q=t>ON-.05?.92:1;g.save();g.translate(480,yy);g.rotate(-.25);g.scale(q,q);box(-44,0,88,460,44,'#EDB586');box(-30,14,60,62,28,'#F9D9BD');g.restore()}}
// السماعة من الجنب
function bud(x,y,s,mic,spk,t){g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.12);box(-34,-20,92,330,46,'#1F5BE0');box(-14,10,20,250,10,'rgba(255,255,255,.22)');circ(30,-40,128,'#2F6BEF');circ(6,-64,84,'rgba(255,255,255,.13)');g.save();g.translate(-96,-70);g.rotate(-.42);box(-74,-52,92,104,26,'#1547B8');g.fillStyle='#DDE4F6';g.beginPath();g.moveTo(-66,-62);g.quadraticCurveTo(-166,-50,-166,0);g.quadraticCurveTo(-166,50,-66,62);g.quadraticCurveTo(-88,0,-66,-62);g.fill();g.restore();
 circ(104,-70,20,'#0C1430');circ(12,280,15,'#0C1430');
 if(mic>0){g.globalAlpha=mic;for(let i=0;i<3;i++){const p=(t*1.5+i/3)%1;g.globalAlpha=mic*p;g.strokeStyle=RED;g.lineWidth=11;g.beginPath();g.arc(104,-70,34+100*(1-p),-1.1,.7);g.stroke()}g.globalAlpha=1;circ(104,-70,20,RED)}
 if(spk>0){for(let i=0;i<3;i++){const p=(t*1.5+i/3)%1;g.globalAlpha=spk*(1-p);g.strokeStyle=BLU;g.lineWidth=11;g.beginPath();g.arc(-236,-132,24+100*p,Math.PI*.78,Math.PI*1.5);g.stroke()}}g.globalAlpha=1;g.restore()}
function how(t){const T=T1,a=t-T,M=T+7*B;g.fillStyle=NV;g.fillRect(-60,-60,1200,2040);g.fillStyle='#121C42';g.fillRect(-60,1130,1200,900);badge(BL);
 say(t,T+.1,T+3.4*B,'المايك بيسمع الدوشة',540,240,100,WH);say(t,T+3.4*B,M,'السماعة بتطلّع عكسها',540,240,100,WH);say(t,M,T2+.3,'الاتنين بيلغوا بعض',540,240,102,GRN);
 const j=Eio(cl((t-M-.4*B)/(1.6*B))),y1=lp(606,760,j),y2=lp(932,760,j),L=400,ph=t*6,z=cl((t-M-1.9*B)/.35),A=112,c1=cl(a/.3),c2=cl((t-T-3.4*B)/.4);
 if(z<1){for(let i=0;i<6;i++){const x=((i*200-t*6/(2*Math.PI)*0)%1200);if(c2>0&&j<.9){g.globalAlpha=.4*c2*(1-j);g.setLineDash([10,16]);line([[90+i*180,470],[90+i*180,1040]],4,'#7C8AC0');g.setLineDash([]);g.globalAlpha=1}}
  g.globalAlpha=1-z;g.save();g.beginPath();g.rect(-60,380,1200*Eo(c1)+0,740);g.clip();wave(-60,1140,y1,A*(1-z),L,ph,18,RED);g.restore();if(c2>0){g.save();g.beginPath();g.rect(1140-1200*Eo(c2),380,1260,740);g.clip();wave(-60,1140,y2,-A*(1-z),L,ph,18,BLU);g.restore()}g.globalAlpha=1}
 if(z>0){g.globalAlpha=z;const f=dec(t,M+2.2*B,.35);g.shadowColor=GRN;g.shadowBlur=30+70*f;line([[-60,760],[1140,760]],18+20*f,GRN);g.shadowBlur=0;g.globalAlpha=1;tx('هدوء',540,858,130,GRN,{p:t-M-2.3*B})}
 if(j<.05){tx('الدوشة',890,408,48,'#FF9AA8',{p:a-.5*B});tx('العكس',890,1068,48,'#A9C8FF',{p:t-T-4*B})}
 const mic=cl(a/.3)*(1-cl((t-T-3.4*B)/.3)),sp=c2;bud(585,1400,1.12*Eb(cl((a+.1)/.35)),mic,sp,t)}
// مكيف وعربية
function ac(x,y,s,t,k){g.save();g.translate(x,y);g.scale(s,s);box(-190,-86,380,172,34,'#F4F7FC');box(-190,30,380,56,28,'#C9D6E8');for(let i=0;i<3;i++)box(-150,46+i*11,300,5,2,'#93A5C2');circ(150,-42,10,'#2FD08A');g.globalAlpha=k;for(let i=0;i<4;i++){const p=(t*.9+i*.25)%1;g.globalAlpha=k*Math.sin(p*Math.PI)*.9;const xx=-120+i*80;g.strokeStyle='#fff';g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(xx,108+p*40);g.quadraticCurveTo(xx+18,128+p*40,xx,150+p*40);g.stroke()}g.globalAlpha=1;g.restore()}
function mouthy(x,y,s,t){g.save();g.translate(x,y);g.scale(s,s);const o=.35+.65*Math.abs(Math.sin(t*9))*Math.abs(Math.sin(t*2.3+1));circ(-30,0,104,'#FFD5B8');g.fillStyle='#2A1C18';g.beginPath();g.arc(-34,-8,110,Math.PI*.98,Math.PI*1.86);g.quadraticCurveTo(-10,-60,-140,-10);g.fill();circ(18,-8,10,'#2A1C18');g.fillStyle='#8C1B2E';g.beginPath();g.ellipse(46,42,30,8+24*o,0,0,7);g.fill();for(let i=0;i<3;i++){g.globalAlpha=o*(1-i*.24);g.strokeStyle='#fff';g.lineWidth=12;g.lineCap='round';g.beginPath();g.arc(66,42,54+i*38,-.5,.5);g.stroke()}g.globalAlpha=1;g.restore()}
function what(t){const T=T2,a=t-T,Q=T+6.4*B,k=Eo(cl((t-T-2.4*B)/.6)),u2=Eq(cl((t-Q+.12)/.35));g.fillStyle='#0F9A63';g.fillRect(-60,-60,1200,2040);badge(NV);
 tx('موتور وتكييف؟ ده ملعبه',540,240,96,WH,{p:a-.1});ac(270,560,1.02*Eb(cl(a/.35)),t,1);
 g.save();g.beginPath();g.rect(-60,380,1200,560);g.clip();wave(-60,1140,800,86*(1-.93*k),520,t*5,20,WH,Math.sin);g.restore();if(k>.5)circ(880,560,92,'#0A6B45');tick(876,560,1.05,WH,(t-T-3.2*B)/.3);if(k<.5)tx('ثابت وواطي',790,530,64,WH,{p:a-.8*B});
 bus(540,1330,1.25*Eb(cl((a-.5*B)/.35)),t,1-k);if(u2>0){g.save();g.translate(0,(1-u2)*1100);g.fillStyle=RD;g.fillRect(-60,930,1200,1100);const p=t-Q;tx('كلام وكلاكس؟ أصعب عليه',540,996,96,WH,{p:p-.1});mouthy(230,1270,1.02,t);const H=[Q+3*B,Q+4*B],hk=Math.max(...H.map(h=>dec(t,h,.16)));
  g.save();g.beginPath();g.rect(-60,1340,1200,400);g.clip();wave(-60,1140,1495,x=>(34+60*hk)*Math.abs(Math.sin(x/170+Math.floor(t*7)))*(.6+.4*Math.sin(t*19)),58,t*30,16,WH,Math.sin);g.restore();
  if(t<Q+3*B)tx('سريع ومفاجئ',760,1240,64,WH,{p:p-.8*B});else{circ(770,1262,92*Eb(cl((t-Q-3*B)/.25)),'#FFC62E');box(756,1206,28,66,14,INK);circ(770,1302,17,INK)}g.restore()}}
// ميكروباص
function bus(x,y,s,t,k){if(s<=0)return;g.save();g.translate(x+4*k*Math.sin(t*70),y+5*k*Math.sin(t*83));g.scale(s,s);box(-900,196,1800,900,0,'#0B7D4E');for(let i=-3;i<4;i++)box(((i*300-t*520)%2100+3150)%2100-1050,290,150,18,9,'#5FD3A2');
 g.fillStyle='#F4F7FC';g.beginPath();g.moveTo(-330,150);g.lineTo(-330,-120);g.quadraticCurveTo(-330,-170,-280,-170);g.lineTo(180,-170);g.quadraticCurveTo(250,-170,285,-60);g.lineTo(330,0);g.quadraticCurveTo(345,30,345,80);g.lineTo(345,150);g.fill();box(-330,40,675,34,0,'#1F5BE0');for(let i=0;i<3;i++)box(-296+i*142,-134,122,108,16,'#24407A');g.fillStyle='#24407A';g.beginPath();g.moveTo(136,-134);g.lineTo(178,-134);g.quadraticCurveTo(214,-130,240,-26);g.lineTo(136,-26);g.fill();box(314,70,36,34,12,YE);
 for(const q of[-200,205]){circ(q,150,66,'#1B2136');circ(q,150,30,'#B9C4E8');for(let i=0;i<4;i++){const a=t*9+i*Math.PI/2;circ(q+17*Math.cos(a),150+17*Math.sin(a),5,'#5A6788')}}for(let i=0;i<3;i++){const p=(t*1.4+i/3)%1;g.globalAlpha=(1-p)*.55;circ(-360-120*p,130-34*p,16+30*p,WH)}g.globalAlpha=1;g.restore()}
function phone(x,y,s,c){g.save();g.translate(x,y);g.scale(s,s);box(-86,-160,172,320,34,'#0C1430');box(-70,-140,140,280,22,c);circ(0,-46,38,WH);g.fillStyle=WH;g.beginPath();g.arc(0,58,62,Math.PI,0);g.fill();circ(0,104,0,WH);g.restore()}
function encs(t){const T=T3,a=t-T,Q=T+4.6*B,u=Eq(cl((t-Q+.12)/.35));g.fillStyle='#0A2A4A';g.fillRect(-60,-60,1200,2040);badge(BL);
 tx('ANC',540,250,170,WH,{p:a-.1});tx('عشان إنت تسمع بهدوء',540,430,81,GRN,{p:a-.9*B});g.save();g.beginPath();g.rect(-60,520,1200,1500);g.clip();kid(t,540,790,.72,1,'#1F5BE0');for(const d of[-1,1]){const f=x=>70*cl((d<0?330-x:x-750)/360);wave(d<0?-60:760,d<0?320:1140,770,f,170,(d<0?1:-1)*t*12,16,RED)}g.restore();
 if(u>0){g.save();g.translate(0,(1-u)*1100);g.fillStyle='#F07A1A';g.fillRect(-60,950,1200,1080);const p=t-Q;tx('ENC',540,1016,170,WH,{p:p-.1});tx('عشان اللي بيكلمك يسمعك',540,1196,81,'#3A1600',{p:p-.9*B});
  mouthy(170,1440,.86,t);phone(930,1440,.86,'#2FD08A');const m=Eo(cl((p-1.6*B)/.5));const S=x=>58*Math.abs(Math.sin(x/54-t*9));wave(372,532,1440,x=>S(x)+34*rnd(Math.floor(x/9)+Math.floor(t*20)),44,t*20,14,'#7A1022');const bx=600;box(bx-46,1360,92,160,30,'#3A1600');log('C','mic',bx-46,1360,bx+46,1520);box(bx-15,1388,30,62,15,WH);g.strokeStyle=WH;g.lineWidth=8;g.beginPath();g.arc(bx,1432,28,.1,Math.PI-.1);g.stroke();line([[bx,1462],[bx,1488]],8,WH);if(m>0){g.save();g.beginPath();g.rect(650,1300,190*m,300);g.clip();wave(660,840,1440,S,96,t*10,14,WH,Math.sin);g.restore()}g.restore()}}
const end=t=>outro(t,T4,'#E8F0FF',INK,[['ANC راحة ليك إنت',100,INK],['وENC للي بيكلمك',100,BL]],'سماعتك فيها أنهي؟',BL,t=>bud(40,14,.46,0,1,t));
const W=(a,g=.5)=>[a,'whoosh',g];
film({dur:DUR,cuts:[T1,T2,T3,T4],wc:[BL,GR,BL,YE],sc:[hook,how,what,encs,end],
 hit:[[ON,18],[T1+9.1*B,12],[T2+6.3*B,12],[T2+9.4*B,10],[T2+10.4*B,10],[T3+4.5*B,12],[T4+4*B,14]],
 sfx:[[1.6*B,'pop',.5],[ON,'thock',1],[T1+.1,'pop',.6],W(T1+3.3*B,.5),W(T1+7.4*B,.6),[T1+9.1*B,'ding',.8],[T2+.1,'pop',.6],[T2+3.2*B,'ding',.6],W(T2+6.2*B),[T2+9.4*B,'horn',.9],[T2+10.4*B,'horn',.9],[T3+.1,'pop',.7],W(T3+4.4*B),[T3+6.3*B,'ding',.5],[T4+.5*B,'pop',.6],[T4+2*B,'pop',.6],[T4+4*B,'ding',.7]]});
// الأصوات الحقيقية للشرح: rum دوشة ثابتة واطية، talk كلام
META.amb={rum:[[0,1],[ON-.02,1],[ON+.25,0],[T1-.05,0],[T1+.3,.5],[T1+7.4*B,.5],[T1+9.1*B,0],[T2-.05,0],[T2+.2,.85],[T2+2.4*B,.85],[T2+3.4*B,0],[T3,0]],talk:[[0,0],[T2+6.3*B,0],[T2+6.6*B,.8],[T2+12.4*B,.8],[T3-.1,0],[T3+4.7*B,0],[T3+5*B,.35],[T3+10*B,.35],[T4-.1,0]]};
META.mus=[[0,.1],[ON-.05,.1],[ON+.9*B,.1],[ON+2*B,1],[T2-.05,1],[T2+.1,.45],[T2+3.6*B,.6],[T2+6.3*B,.35],[T3-.2,.35],[T3+.1,1],[DUR,1]];
