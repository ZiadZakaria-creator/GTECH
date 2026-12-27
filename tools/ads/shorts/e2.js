// الحلقة 2: نقل 100 جيجا على هارد وSATA وNVMe. الحساب: 120 و550 و7000 ميجا في الثانية
const T1=6*B,T2=22*B,T3=35*B,T4=43*B,DUR=51*B;
const V=[['nv','NVMe','14 ثانية',7000,'#1F7BFF',14.3],['s37-1','SATA SSD','3 دقايق',550,'#12A56E',181.8],['hdd','هارد عادي','14 دقيقة',120,'#F07A1A',833.3]];
const LY=i=>560+i*300,LH=270;
// وقت السباق: بيجري أسرع كل ما حد يوصل
const RT=t=>kf(t,[[T1+B,0],[T1+5*B,14.3],[T1+6*B,14.31],[T1+9.5*B,181.8],[T1+10.5*B,181.9],[T1+14*B,833.3]],x=>x*x*(3-2*x));
const DN=[T1+5*B,T1+9.5*B,T1+14*B];
const clock=s=>s<60?[String(Math.floor(s)),'ثانية']:[Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),'دقيقة'];
const PH={nv:112,'s37-1':214,hdd:236},PX={nv:810,'s37-1':860,hdd:900},PW={nv:403,'s37-1':306,hdd:160};
function lane(t,i,u,done){const[n,nm,res,,c]=V[i],y=LY(i);g.fillStyle='#2B3B7A';g.fillRect(-60,y,1200,LH);g.fillStyle=c;const x0=1140-1200*u;g.fillRect(x0,y,1140-x0,LH);if(u>0&&u<1){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x0,y,14,LH)}
 pic(n,PX[n],y+LH/2,PH[n]);const x=560;if(done<0){tx(nm,x-20,y+LH/2-32,72,WH,{al:'right',mw:460,p:9})}else{tx(nm,x-20,y+32,46,WH,{al:'right',mw:460});tx(res,x-20,y+128,92,WH,{al:'right',mw:480,p:done})}}
function hook(t){g.fillStyle=NV;g.fillRect(-60,-60,1200,2040);badge('#1F7BFF');tx('100 جيجا',540,232,138,YE,{p:t+.5});tx('مين ينقلهم الأول؟',540,442,78,WH,{p:t-.5*B});
 V.forEach((v,i)=>{const a=(.3+i*.8)*B,u=Eq(cl((t-a+.1)/.3));if(t<a-.1)return;g.save();g.translate((1-u)*1100,0);lane(t,i,0,-1);g.restore()})}
function race(t){g.fillStyle=NV;g.fillRect(-60,-60,1200,2040);badge('#1F7BFF');const s=RT(t),[a,b]=clock(s);g.font='900 200px O';const n=s<60?String(Math.floor(s)):a;tx(n,540,236,190,YE,{b:.08*DN.reduce((m,x)=>m+dec(t,x,.1),0)});tx(b,540,416,58,WH,{});
 V.forEach((v,i)=>{lane(t,i,cl(s*v[3]/100000),t-DN[i])});tx('حساب على أقصى سرعة قراءة، والحقيقي أبطأ',540,1450,38,'#B9C4E8',{w:600,mw:860})}
// ليه؟ هارد بيلف، شرايح، وطريق أوسع
const W1=T2+4.5*B,W2=T2+8.5*B;
function why(t){const k=t<W1?0:t<W2?1:2,T=[T2,W1,W2][k],bg=['#FFF1E3','#E4F6EE','#E3EEFF'][k],c=['#D85F00','#0B8054','#1560E0'][k];g.fillStyle=bg;g.fillRect(-60,-60,1200,2040);badge(c);
 if(k==0){tx('الهارد العادي',540,240,120,c,{p:t-T-.1});tx('ديسك بيلف، وإبرة بتدوّر',540,446,68,INK,{p:t-T-B});
  g.save();g.translate(540,960);box(-430,-400,860,860,60,'#2A3352');box(-400,-370,800,800,46,'#39446A');const R=345;let q=g.createRadialGradient(-90,-120,30,0,0,R);q.addColorStop(0,'#FFFFFF');q.addColorStop(.5,'#C6CEDF');q.addColorStop(1,'#98A3BC');g.fillStyle=q;g.beginPath();g.arc(-30,0,R,0,7);g.fill();g.save();g.translate(-30,0);g.rotate(t*9);g.fillStyle='rgba(255,255,255,.5)';for(const a of[0,Math.PI]){g.beginPath();g.moveTo(0,0);g.arc(0,0,R-6,a,a+.42);g.fill()}g.strokeStyle='rgba(70,80,110,.22)';g.lineWidth=5;for(const r of[150,205,260,312]){g.beginPath();g.arc(0,0,r,.6,2.8);g.stroke()}g.restore();g.fillStyle='#5A6788';g.beginPath();g.arc(-30,0,78,0,7);g.fill();g.fillStyle='#E9EDF6';g.beginPath();g.arc(-30,0,46,0,7);g.fill();
  const seek=[-.05,.28,.06,.36,.14,-.08,.3,.02,.24],x=(t-T)/(.5*B),i=Math.floor(x),aa=lp(seek[i%9],seek[(i+1)%9],Es(cl((x-i)*3)));g.save();g.translate(330,360);g.rotate(.24+(.14-aa)*.6);g.fillStyle=c;g.beginPath();g.moveTo(-46,30);g.lineTo(-262,-392);g.lineTo(-216,-414);g.lineTo(46,-30);g.fill();box(-276,-440,74,56,12,INK);g.fillStyle='#1B2136';g.beginPath();g.arc(0,0,72,0,7);g.fill();g.fillStyle='#8E9BBB';g.beginPath();g.arc(0,0,28,0,7);g.fill();g.restore();g.restore()}
 if(k==1){tx('الـ SSD',540,240,128,c,{p:t-T-.05});tx('شرايح، ومفيش حاجة بتتحرك',540,416,72,INK,{p:t-T-B});
  g.save();g.translate(540,960);box(-430,-350,860,740,50,'#0F7A52');for(let r=0;r<2;r++)for(let i=0;i<3;i++){const x=-385+i*262,y=-300+r*330;box(x,y,240,290,24,'#141B30');const n=r*3+i;for(let a=0;a<4;a++)for(let b=0;b<5;b++){const h=rnd(n*31+a*7+b*3+Math.floor(t/(.25*B))*13);box(x+26+a*50,y+28+b*49,38,37,8,h>.45?'#FFC62E':'#2E3A63')}}g.restore()}
 if(k==2){tx('الـ NVMe',540,240,128,c,{p:t-T-.05});tx('نفس الشرايح، بس الطريق أوسع',540,416,72,INK,{p:t-T-B});
  const road=(y,n,cc,nm,sp)=>{const h=n*118;g.fillStyle='#1B2546';g.fillRect(-60,y,1200,h);for(let i=1;i<n;i++)for(let x=-60;x<1140;x+=120){g.fillStyle='#5A6BA8';g.fillRect(x,y+i*118-3,64,6)}for(let i=0;i<n;i++)for(let j=0;j<5;j++){const w=150,x=1200-(((t*sp+j*290+i*97)%1450+1450)%1450);box(x,y+i*118+27,w,64,18,cc)}tx(nm,1000,y-78,56,INK,{al:'right'})};
  road(690,1,'#12A56E','SATA',420);road(930,4,'#1F7BFF','NVMe',1150)}}
function games(t){g.fillStyle=LT;g.fillRect(-60,-60,1200,2040);badge(VI);const T=T3;tx('طب في الألعاب؟',540,240,126,INK,{p:t-T-.1});
 [['من هارد لـ SSD','فرق كبير',VI,1,.94],['من SATA لـ NVMe','غالباً ثواني',BL,4,.16]].forEach(([q,a,c,b,w],i)=>{const y=470+i*500,p=t-T-b*B;if(p<-.1)return;const u=Eq(cl((p+.1)/.3));g.save();g.translate((1-u)*(i?-1100:1100),0);g.fillStyle=WH;g.fillRect(-60,y,1200,440);tx(q,990,y+44,76,INK,{al:'right',mw:880});const e=Eo(cl((p-.7*B)/.45));g.fillStyle='#DCE2F0';g.fillRect(-60,y+176,1200,56);g.fillStyle=c;const x=1140-1200*w*e;g.fillRect(x,y+176,1140-x,56);tx(a,990,y+266,92,c,{al:'right',p:p-B});g.restore()})}
const end=t=>outro(t,T4,NV,WH,[['ويندوز والألعاب على SSD',88,WH],['والأرشيف على هارد عادي',88,YE]],'جهازك على أنهي؟','#1F7BFF',t=>{const j=i=>10*Math.sin(t*3+i*1.4);box(-460,-135,920,270,50,'#2B3B7A');pic('nv',245,j(0),96);pic('s37-1',-85,j(1),172);pic('hdd',-325,j(2),206)});
const W=(a,g=.5)=>[a,'whoosh',g];
film({dur:DUR,img:['nv','s37-1','hdd'],cuts:[T1,T2,T3,T4],wc:['#1F7BFF',OR,VI,NV],sc:[hook,race,why,games,end],
 hit:[...[0,1,2].map(i=>[(.3+i*.8)*B+.05,12]),...DN.map(a=>[a,20]),[W1,10],[W2,10],[T4+4*B,16]],
 sfx:[...[0,1,2].flatMap(i=>[W(Math.max(.02,(.3+i*.8)*B-.12)),[(.3+i*.8)*B+.05,'thock',.9]]),[T1+B,'rise',.5],[T1+6*B,'rise',.4],[T1+10.5*B,'rise',.4],...DN.map((a,i)=>[a,'ding',.9]),...Array.from({length:8},(_,i)=>[T2+i*.5*B+.05,'tick',.6]),W(W1-.15),[W1+B,'pop',.6],W(W2-.15),[W2+B,'pop',.6],W(T3+B-.1),W(T3+4*B-.1),[T3+2*B,'pop',.8],[T3+5*B,'pop',.8],[T4+.5*B,'pop',.6],[T4+2*B,'pop',.6],[T4+4*B,'ding',.7]]});
