// الحلقة 7: الـ DPI سرعة مش دقة. وتحت الماوس كاميرا
const T1=7*B,T2=20*B,T3=34*B,T4=44*B,DUR=52*B;
const TE='#0B7A75',TL='#19B8A6',DK='#071F2B';
// ماوس من فوق
function mtop(x,y,s,rot,c='#1B2136',gl=1){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(10,26,122,206,0,0,7);g.fill();g.fillStyle=c;g.beginPath();g.moveTo(0,-200);g.bezierCurveTo(118,-200,122,-90,108,-10);g.bezierCurveTo(98,60,134,200,0,206);g.bezierCurveTo(-134,200,-98,60,-108,-10);g.bezierCurveTo(-122,-90,-118,-200,0,-200);g.fill();
 g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=5;g.beginPath();g.moveTo(0,-198);g.lineTo(0,-34);g.moveTo(-108,-16);g.quadraticCurveTo(0,-44,108,-16);g.stroke();box(-15,-156,30,78,15,'#0B1124');box(-9,-148,18,62,9,gl>0?TL:'#39446A');g.strokeStyle=TL;g.globalAlpha=gl;g.lineWidth=9;g.lineCap='round';g.beginPath();g.arc(0,96,58,.15*Math.PI,.85*Math.PI);g.stroke();g.globalAlpha=1;g.restore()}
const cur=(x,y,s,c=WH)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=c;g.strokeStyle='#0C1430';g.lineWidth=8;g.lineJoin='round';g.beginPath();g.moveTo(0,0);g.lineTo(0,92);g.lineTo(22,72);g.lineTo(38,108);g.lineTo(56,100);g.lineTo(40,65);g.lineTo(68,62);g.closePath();g.stroke();g.fill();g.restore()};
function hook(t){const N=3.8*B,S=[800,3200,8000,16000,26000],i=Math.min(4,Math.floor(cl(t/(3*B),0,.999)*5)),bad=t>N;g.fillStyle=bad?'#C4203A':DK;g.fillRect(-60,-60,1200,2040);badge(bad?NV:TE);
 if(!bad)tx('رقم أعلى = أدق؟',540,240,120,WH,{p:t+.4});else tx('لأ.',540,226,190,YE,{p:t-N});
 const st=t-[0,.6,1.2,1.8,2.4][i]*B,k=1+.16*dec(t,[0,.6,1.2,1.8,2.4][i]*B,.09);const p=cl((i+1)/5);g.fillStyle=bad?'#A31730':'#0D3242';g.fillRect(-60,480,1200,410);
 tx(String(S[i]),540,540,250,bad?'#FFB3BE':WH,{b:k-1,mw:900});tx('DPI',540,770,76,bad?'#FFB3BE':TL);if(bad){const u=Eq(cl((t-N)/.18));line([[lp(540,130,u),lp(650,740,u)],[lp(540,950,u),lp(640,540,u)]],30,YE)}
 const m=t<N?t:N+(t-N)*.25;const x=540+225*Math.sin(m*5.2),y=1330+70*Math.sin(m*8.1+1);g.fillStyle=bad?'#A31730':'#0A2C3A';g.beginPath();g.roundRect(70,1010,940,1100,60);g.fill();if(!bad)for(let q=1;q<7;q++){const mm=m-q*.022;g.globalAlpha=.10*(1-q/7);mtop(540+225*Math.sin(mm*5.2),1330+70*Math.sin(mm*8.1+1),1.12,.12*Math.cos(mm*5.2),TL,0)}g.globalAlpha=1;mtop(x,y,1.12,.12*Math.cos(m*5.2))}
// اللي الكاميرا شايفاه: نقشة ثابتة على السطح، والصورة شباك بيتحرك فوقها
const SF=(i,j)=>{const h=rnd(i*13.7+j*57.3+3),q=rnd(Math.floor(i/2)*5.1+Math.floor(j/2)*9.7);return .25*h+.55*q+.1};const FT=[[4,3],[4,4],[4,5],[5,5],[6,5]];
function shotG(x,y,w,o,hl,k){const n=9,c=w/n;box(x-14,y-14,w+28,w+28,26,'#0C1430');for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=Math.round(40+170*SF(i+o,j));g.fillStyle=`rgb(${v},${v+6},${v+14})`;g.fillRect(x+i*c,y+j*c,c+.6,c+.6)}if(k>0){g.globalAlpha=k;for(let q=Math.floor(o/7)-1;q<o/7+2;q++)for(const[a,b]of FT){const i=a+q*7-o;if(i>=0&&i<n)box(x+i*c+3,y+b*c+3,c-6,c-6,8,hl)}g.globalAlpha=1}}
function cam(t){const T=T1,a=t-T,P2=T+4.4*B,P3=T+8.6*B;g.fillStyle='#E3F6F3';g.fillRect(-60,-60,1200,2040);badge(TE);
 say(t,T+.1,P2,'تحت الماوس فيه كاميرا',540,240,100,INK);say(t,P2,P3,'بتصوّر السطح آلاف المرات',540,240,96,INK);say(t,P3,T2+.3,'وبتقارن الصور ببعضها',540,240,93,TE);
 const st=.42,mv=t<P2?0:Math.floor((t-P2)/st),fr=t<P2?0:cl(((t-P2)%st)/.2),X=540+(t<P2?0:46*Math.sin((t-P2)*2.1));
 // قطاع في الماوس
 g.save();g.translate(X-540,0);g.fillStyle='#1B2136';g.beginPath();g.moveTo(130,900);g.bezierCurveTo(110,640,300,470,560,470);g.bezierCurveTo(800,470,950,640,966,900);g.lineTo(630,900);g.lineTo(630,860);g.lineTo(450,860);g.lineTo(450,900);g.fill();g.fillStyle='#2C3656';g.beginPath();g.moveTo(180,850);g.bezierCurveTo(180,680,330,520,560,520);g.bezierCurveTo(770,520,900,680,916,850);g.lineTo(680,850);g.lineTo(680,800);g.lineTo(400,800);g.lineTo(400,850);g.fill();
 box(430,590,220,86,14,'#0F9A63');box(466,612,148,42,8,'#0C1430');const f=t>P2?1-cl(((t-P2)%st)/.12):0;g.fillStyle='#A9E6F5';g.beginPath();g.ellipse(540,752,70,24,0,0,7);g.fill();g.fillStyle='#D9F6FF';g.beginPath();g.ellipse(524,746,34,9,0,0,7);g.fill();
 const bm=cl(a/.4);g.globalAlpha=(.34+.5*f)*bm;const G=g.createLinearGradient(0,660,0,948);G.addColorStop(0,'rgba(255,80,90,.2)');G.addColorStop(1,'rgba(255,60,80,1)');g.fillStyle=G;g.beginPath();g.moveTo(506,676);g.lineTo(574,676);g.lineTo(636,948);g.lineTo(444,948);g.fill();g.globalAlpha=1;g.restore();
 // السطح
 g.fillStyle='#0B7A75';g.fillRect(-60,948,1200,1100);for(let i=0;i<60;i++)box(i*20-60,940+5*rnd(i),14,14,4,i%3?'#0F9A92':'#2BC4B4');
 tx('شايفة السطح كده',540,1010,60,WH,{p:t<P2?a-1.2*B:-1});if(t<P2){const u=cl((a-1.2*B)/.3);if(u>0)line([[300,1000],[lp(300,440,u),lp(1000,770,u)]],0.01,'#fff')}
 const u=Eb(cl((t-P2+.1)/.35));if(t<P2-.1){const q=Eb(cl((a-.6*B)/.4));g.save();g.translate(540,1290);g.scale(q,q);g.translate(-540,-1290);shotG(378,1128,324,0,YE,0);g.restore()}else{const W1=360,Y=1086;g.save();shotG(120,Y,W1,mv,YE,cl((t-P3)/.2));shotG(600,Y,W1,mv+1,YE,cl((t-P3)/.2));g.restore();tx('صورة',300,1476,44,'#CFF5EE',{w:600});tx('اللي بعدها',780,1476,44,'#CFF5EE',{w:600});if(f>0){g.globalAlpha=f*.35;box(586,Y-14,W1+28,W1+28,26,WH);g.globalAlpha=1}}}
// الحركة دي بتترجم لكام بكسل: 1920 بعرض الشاشة
const L3=[[400,'#5B9BFF'],[800,'#FFC62E'],[1600,'#FF7A59']],SW=860;
function lanes(t){const T=T2,a=t-T,M=T+3.2*B,V=T+8.4*B;g.fillStyle='#EAF0FF';g.fillRect(-60,-60,1200,2040);badge(BL);
 say(t,T+.1,M,'نفس حركة الإيد',540,240,120,INK);say(t,M,V,'بوصة واحدة بالظبط',540,240,110,INK);say(t,V,T3+.3,'رقم أعلى = أسرع، بس',540,240,104,RD);
 const cyc=x=>{const c=4*B,p=((x-M)%c+c)%c;return x<M?0:p<.9?Es(p/.9):p<1.5?1:p<2.2?1-Es((p-1.5)/.7):0},k=cyc(t);
 box(70,420,940,664,44,'#0C1430');box(90,440,900,624,28,'#17224A');box(470,1084,140,50,0,'#0C1430');box(370,1126,340,26,13,'#0C1430');
 L3.forEach(([d,c],i)=>{const y=470+i*200,w=d/1920*SW,x0=110;box(x0,y+106,SW,20,10,'#26356B');box(x0,y+106,Math.max(20,w*k),20,10,c);tx(d+' DPI',x0+10,y+12,50,c,{al:'left',p:a-(.3+i*.35)*B});const n=Math.round(d*k);if(t>M)tx(n+' بكسل',960,y+12,50,WH,{al:'right',w:600});cur(x0+w*k,y+100,.72,WH)});
 g.fillStyle='#C9D7FF';g.fillRect(-60,1190,1200,900);const x0=300,in1=300;// المسطرة
 box(x0-70,1486,in1+320,86,14,'#FFC62E');for(let i=0;i<=20;i++){const x=x0+i*in1/10;if(x>x0+in1+236)break;line([[x,1490],[x,1490+(i%10==0?46:i%5==0?34:22)]],i%10==0?8:5,'#7A5200')}
 mtop(x0+in1*k,1340,.62,0);if(t>M){line([[x0+190+0,1240],[x0+190+in1,1240]],0.01,'#fff')}tx('بوصة',850,1310,64,BL,{p:t-M});tx('2.54 سم',850,1396,48,MU,{p:t-M-.5*B,w:600})}
const ST=[['ابدأ من 800 أو 1600','وشوف إيدك مرتاحة على إيه',BL],['اقفل التسارع','Enhance pointer precision',RD],['ظبّط من اللعبة','الـ Sensitivity لحد ما ترتاح',TE]];
function steps(t){const T=T3;g.fillStyle=LT;g.fillRect(-60,-60,1200,2040);badge(BL);tx('طب أظبطه إزاي؟',540,240,120,INK,{p:t-T-.1});
 ST.forEach(([s,q,c],i)=>{const y=452+i*342,p=t-T-(1+i*2.6)*B;if(p<-.1)return;const u=Eq(cl((p+.1)/.3));g.save();g.translate((1-u)*(i%2?-1100:1100),0);g.fillStyle=c;g.fillRect(-60,y,1200,318);const e=tx(s,1000,y+74,84,WH,{al:'right',mw:620});tx(q,1000,Math.max(e+36,y+194),50,WH,{al:'right',w:600,mw:620});const x=196,yy=y+159;circ(x,yy,122,'rgba(0,0,0,.24)');
  if(i==0)mtop(x,yy,.46,.1*Math.sin(t*4));if(i==1){const k=Eio(cl((p-.7*B)/.25));box(x-80,yy-40,160,80,40,mix('#2FD08A','#5A2430',k));circ(lp(x+40,x-40,k),yy,31,WH)}if(i==2){box(x-84,yy-9,168,18,9,'rgba(255,255,255,.45)');const v=.5+.5*Math.sin((p-.6*B)*3.4)*Math.exp(-Math.max(0,p-.6*B)*1.1);box(x-84,yy-9,168*v,18,9,WH);circ(x-84+168*v,yy,27,YE)}g.restore()});}
const end=t=>outro(t,T4,'#E3F6F3',INK,[['الـ DPI سرعة المؤشر',97,INK],['والدقة من الحساس وإيدك',94,TE]],'إنت على كام DPI؟',TE,t=>mtop(60*Math.sin(t*2.4),0,.5,.12*Math.cos(t*2.4)));
const W=(a,g=.5)=>[a,'whoosh',g];
film({dur:DUR,cuts:[T1,T2,T3,T4],wc:[TL,BL,RD,YE],sc:[hook,cam,lanes,steps,end],
 hit:[[3.8*B,20],[T1+.1,8],...[0,1,2].map(i=>[T3+(1+i*2.6)*B+.1,8]),[T4+4*B,14]],
 sfx:[...[0,.6,1.2,1.8,2.4].map((q,i)=>[q*B,'tick',.6+.08*i]),[2.4*B,'pop',.6],[3.8*B,'warn',1],[3.8*B,'thock',1],[T1+.1,'pop',.6],[T1+.6*B,'pop',.4],...Array.from({length:14},(_,i)=>[T1+4.4*B+i*.42,'shut',i<10?.7:.4]).filter(x=>x[0]<T2-.1),[T1+8.6*B,'ding',.6],...[0,.35,.7].map(q=>[T2+(.3+q)*B,'tick',.6]),...[0,1,2].map(i=>W(T2+3.2*B+i*4*B+.15,.55)).filter(x=>x[0]<T3-.3),[T2+8.4*B,'warn',.6],...[0,1,2].flatMap(i=>[W(T3+(1+i*2.6)*B-.15),[T3+(1.1+i*2.6)*B,'thock',.7]]),[T3+4.4*B,'click',.6],[T4+.5*B,'pop',.6],[T4+2*B,'pop',.6],[T4+4*B,'ding',.7]]});
