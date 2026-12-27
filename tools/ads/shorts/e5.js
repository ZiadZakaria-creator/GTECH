// الحلقة 5: البروسيسور ولا كارت الشاشة
const T1=7*B,T2=18*B,T3=30*B,T4=46*B,DUR=54*B;
const CP='#1F5BE0',GP='#0F9A63';
function chip(x,y,s,c,co,ro,t,sp){g.save();g.translate(x,y);g.scale(s,s);for(let i=0;i<9;i++){const q=-184+i*46;for(const e of[-250,218])box(q-9,e,18,32,4,'#D79A2E'),box(e,q-9,32,18,4,'#D79A2E')}box(-226,-226,452,452,34,'#1B2136');box(-196,-196,392,392,22,c);const w=360/co,h=360/ro,p=co>6?3:9;for(let r=0;r<ro;r++)for(let i=0;i<co;i++){const on=rnd(r*37+i*11+Math.floor(t/sp+rnd(i+r*9)*4)*5)>.5;box(-180+i*w+p,-180+r*h+p,w-2*p,h-2*p,co>6?4:14,on?'#FFD35A':'rgba(255,255,255,.22)')}g.restore()}
function hook(t){g.fillStyle=NV;g.fillRect(-60,-60,1200,2040);badge(OR);tx('مين فيهم بيعمل إيه؟',540,240,100,WH,{p:t+.4});
 [[CP,430,'البروسيسور','CPU',4,2,.3],[GP,970,'كارت الشاشة','GPU',14,14,.08]].forEach(([c,y,s,e,a,b,sp],i)=>{const p=t-(i*2.5-.8)*B;const u=Eq(cl((p+.1)/.32));if(p<-.1)return;g.save();g.translate((1-u)*(i?-1100:1100),0);g.fillStyle=c;g.fillRect(-60,y,1200,520);chip(262,y+260,.86,i?'#0A6B45':'#123F9E',a,b,t,sp);tx(s,1000,y+140,84,WH,{al:'right',mw:480});tx(e,1000,y+286,120,'rgba(255,255,255,.62)',{al:'right'});g.restore()})}
// مهام مختلفة، كل نواة بتاخد واحدة
const JOB=['العدو يروح فين؟','الباب اتفتح؟','الطلقة صابت؟','النقط بقت كام؟','مين بيكلم مين؟','اللاعب التاني وصل؟'];
function cpu(t){const T=T1;g.fillStyle='#E3EBFD';g.fillRect(-60,-60,1200,2040);badge(CP);tx('البروسيسور',540,240,130,CP,{p:t-T-.1});tx('أنوية قليلة، بس قوية',540,418,78,INK,{p:t-T-B});
 for(let i=0;i<6;i++){const y=584+i*146,b=T+(2+i*1.1)*B,p=t-b;if(p<-.1)continue;const u=Eq(cl((p+.1)/.28)),done=p>.55*B;g.save();g.translate((1-u)*1100,0);box(80,y,920,126,30,WH);log('C','job'+i,80,y,1000,y+126);const m=met(JOB[i],58);tx(JOB[i],950,y+63-(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)/2,58,INK,{al:'right'});g.fillStyle=done?GP:'#C9D2E6';g.beginPath();g.arc(158,y+63,40,0,7);g.fill();if(done){const k=cl((p-.55*B)/.16);line([[138,y+63],[152,y+78],[lp(152,180,k),lp(y+78,y+46,k)]],11,WH)}g.restore()}}
// صورة بتترسم مربعات
const CO=27,RO=19,Z=40;const pc=(i,j)=>{const x=i-13,y=j;const sx=(i-20)**2+(j-4)**2;if(sx<7)return'#FFE08A';const m1=11-Math.abs(i-8)*.9,m2=9-Math.abs(i-18)*.7;if(j>13)return (i+j*2)%7<3?'#3E8049':'#4F9A5D';if(j>13-m1*.75&&j<=13)return j<13-m1*.75+2?'#F4F7FF':'#5C76B4';if(j>13-m2*.7)return'#7B93CC';return j<5?'#5AA9EA':'#8FC7F2'};
function gpu(t){const T=T2;g.fillStyle='#E1F5EB';g.fillRect(-60,-60,1200,2040);badge(GP);tx('كارت الشاشة',540,240,124,GP,{p:t-T-.1});tx('آلاف أنوية صغيرة',540,426,68,INK,{p:t-T-B});
 const a=T+2*B,b=T+6.5*B,y0=724,n=t<b?Math.floor(cl((t-a)/(4*B))*16)*8:CO*RO;g.fillStyle='#CFE7DB';g.fillRect(-60,y0,1200,RO*Z);
 for(let j=0;j<RO;j++)for(let i=0;i<CO;i++){const k=j*CO+(CO-1-i);let s=0,nw=0;if(t<b){s=k<n?1:0;nw=k>=n-8&&k<n}else{const q=(t-b-rnd(k)*.18)/.16;s=k<128?1:Eb(cl(q))}if(s<=0)continue;g.fillStyle=nw?'#FFC62E':pc(i,j);g.fillRect(i*Z+Z/2*(1-s),y0+j*Z+Z/2*(1-s),Z*s+.6,Z*s+.6)}
 say(t,a,b-.05,'8 بس بيرسموا؟ هنستنى كتير',540,566,58,'#A34A00',{});say(t,b,T3+.3,'كله بيترسم مع بعض',540,560,70,GP);}
function who(t){const T=T3;g.fillStyle=LT;g.fillRect(-60,-60,1200,2040);badge(OR);tx('مين اللي مأخّر جهازك؟',540,232,84,INK,{p:t-T-.1});tx('بص على استهلاك الكارت وإنت بتلعب',540,402,48,MU,{w:600,p:t-T-1.5*B});
 [[97,'الكارت شغال بآخره','ده الطبيعي في الألعاب',GP,3],[55,'الكارت مستنّي','غالباً البروسيسور اللي مأخّره',CR,8]].forEach(([v,a,s,c,b],i)=>{const y=506+i*474,p=t-T-b*B;if(p<-.1)return;const u=Eq(cl((p+.1)/.3));g.save();g.translate((1-u)*(i?-1100:1100),0);g.fillStyle=WH;g.fillRect(-60,y,1200,450);const e=Eo(cl((p-.1)/.7)),n=Math.round(v*e+(e>=1?1.4*Math.sin(t*3+i):0));tx('GPU',990,y+48,64,MU,{al:'right'});tx(n+'%',90,y+36,96,c,{al:'left'});g.fillStyle='#DCE2F0';g.fillRect(90,y+150,900,54);g.fillStyle=c;const w=900*n/100;g.fillRect(990-w,y+150,w,54);tx(a,990,y+228,62,INK,{al:'right',p:p-1.2*B});tx(s,990,y+364,50,c,{al:'right',w:900,p:p-2*B});g.restore()});
 tx('من غير قفل فريمات أو V-Sync',540,1470,44,MU,{w:600,p:t-T-11*B,mw:860})}
const CR='#D4263F';
const end=t=>outro(t,T4,NV,WH,[['البروسيسور بيقرّر',90,'#8FB2FF'],['والكارت بيرسم',90,'#6FE3B0']],'تطوّر أنهي الأول؟',OR,t=>{chip(-190,14,.48,'#1F5BE0',4,2,t,.3);chip(190,14,.48,'#0F9A63',14,14,t,.08)});
const W=(a,g=.5)=>[a,'whoosh',g];
film({dur:DUR,img:[],cuts:[T1,T2,T3,T4],wc:[CP,GP,OR,NV],sc:[hook,cpu,gpu,who,end],
 hit:[[1.7*B,14],[T2+6.5*B,26],[T3+3*B,8],[T3+8*B,14],[T4+4*B,16]],
 sfx:[[.3,'pop',.5],W(1.6*B-.12),[1.7*B+.1,'thock',.9],...[0,1,2,3,4,5].flatMap(i=>[[T1+(2+i*1.1)*B,'whoosh',.3],[T1+(2.55+i*1.1)*B,'tick',.9]]),...Array.from({length:14},(_,i)=>[T2+2*B+(i+1)*.15,'tick',.5]),[T2+4.7*B,'rise',.6],[T2+6.5*B,'ding',1],W(T3+3*B-.1),[T3+3.2*B,'rise',.3],[T3+4.2*B,'ding',.6],W(T3+8*B-.1),[T3+9.2*B,'warn',.7],[T4+.5*B,'pop',.6],[T4+2*B,'pop',.6],[T4+4*B,'ding',.7]]});
