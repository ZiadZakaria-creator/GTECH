// الحلقة 9 من «افهمها صح»: Gen3 ولا Gen4 ولا Gen5؟ (فكرتها من كومنت @allaebgaming على الحلقة 2)
// 3500 و7000 و14000 ميجا/ث تقريب لـ Samsung 970 EVO Plus (3500) و990 PRO (7450) و9100 PRO (14700)
const T1=7*B,T2=22*B,T3=33*B,T4=45*B,T5=57*B,T6=67*B,DUR=75*B;
const G=[['Gen3',3500,28.6,'#12A58A','29'],['Gen4',7000,14.3,'#1F6BFF','14'],['Gen5',14000,7.1,'#F0317F','7']],DK='#0D1233',GR2='#2FD08A';
const mid=(s,z,w)=>{const m=met(s,z,w);return(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2};
const cy=(s,x,y,z,c,o={})=>{const m=met(s,z,o.w),mw=o.mw||920;if(m.width>mw)z*=mw/m.width;const q=met(s,z,o.w);return tx(s,x,y-(q.actualBoundingBoxAscent+q.actualBoundingBoxDescent)/2,z,c,o)};
// هارد M.2: الدبابيس على الشمال
function stick(x,y,w,i,o={}){const h=w*.27,c=G[i][3];g.save();g.translate(x,y);if(o.rot)g.rotate(o.rot);if(o.gl){g.shadowColor=c;g.shadowBlur=70*o.gl}else{g.shadowColor='rgba(4,8,30,.4)';g.shadowBlur=w*.05;g.shadowOffsetY=w*.025}
 const L=-w/2,T=-h/2;g.fillStyle=o.pcb||'#10172F';g.beginPath();g.roundRect(L+w*.045,T,w*.955,h,w*.014);g.fill();g.shadowBlur=0;g.shadowOffsetY=0;
 for(let k=0;k<15;k++){if(k==11)continue;box(L,T+h*.06+k*h*.06,w*.062,h*.038,2,'#E8B545')}g.fillStyle='#10172F';
 box(L+w*.1,T+h*.12,w*.15,h*.76,w*.01,'#252F57');box(L+w*.115,T+h*.18,w*.12,h*.64,w*.008,'#2F3B6B');for(let k=0;k<6;k++)box(L+w*.265,T+h*(.12+k*.135),w*.016,h*.075,2,k%2?'#C9A15A':'#8E9BBB');
 box(L+w*.3,T+h*.07,w*.63,h*.86,w*.012,c);g.save();g.beginPath();g.roundRect(L+w*.3,T+h*.07,w*.63,h*.86,w*.012);g.clip();g.fillStyle='rgba(255,255,255,.14)';for(let k=0;k<=i+2;k++){const a=L+w*(.74+k*.055);g.beginPath();g.moveTo(a,T);g.lineTo(a+w*.028,T);g.lineTo(a-w*.06,T+h);g.lineTo(a-w*.088,T+h);g.fill()}g.restore();
 g.globalCompositeOperation='source-over';circ(w/2,0,h*.13,o.hole||DK);if(!o.nl){const z=h*.56;g.font=`900 ${z}px O`;g.direction='ltr';g.textAlign='left';g.fillStyle=WH;const m=g.measureText(G[i][0]);g.fillText(G[i][0],L+w*.335,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)}g.restore()}
const streak=(t,y,h,c,sp,n=5)=>{for(let i=0;i<n;i++){const p=((t*sp+i*.217+y*.013)%1),yy=y+h*(.12+.76*rnd(i*7+Math.floor(y)));g.globalAlpha=.42*Math.sin(p*Math.PI);line([[-160+1300*p,yy],[-160+1300*p+80+sp*70,yy]],7,c)}g.globalAlpha=1};
function hook(t){g.fillStyle=DK;g.fillRect(-60,-60,1200,2040);badge(VI);tx('كلهم NVMe',540,238,150,WH,{p:t+.5,b:.05*dec(t,1.4*B,.12)});tx('بس مش نفس السرعة',540,458,80,YE,{p:t-1.2*B});
 G.forEach((q,i)=>{const a=(.1+i*.5)*B,u=Eq(cl((t-a+.12)/.32)),y=580+i*300;if(t<a-.12)return;g.save();g.translate((1-u)*1150,0);g.fillStyle=mix(q[3],DK,.62);g.fillRect(-60,y,1200,276);streak(t,y,276,q[3],[.55,1.05,2][i]);stick(712+5*Math.sin(t*(3+i*3)),y+138,560,i,{hole:mix(q[3],DK,.62)});
  const n=Math.round(q[1]*Eo(cl((t-a-.05)/.6)));tx(String(n),220,y+72,94,WH,{mw:330});tx('ميجا/ث',220,y+168,48,'#D5DDF8',{w:900});g.restore()})}
// السباق: 3 أنابيب بتتملي بـ 100 جيجا
const RT=t=>kf(t,[[T1+1.6*B,0],[T1+4.6*B,7.1],[T1+5.4*B,7.12],[T1+7.6*B,14.3],[T1+8.4*B,14.32],[T1+11*B,28.6]],x=>x),DN=[T1+11*B,T1+7.6*B,T1+4.6*B];
function race(t){const a=t-T1;g.fillStyle='#E9EDFB';g.fillRect(-60,-60,1200,2040);badge(BL);const s=RT(t),E=t>T1+11.6*B;
 if(!E){tx('100 جيجا في كام ثانية؟',540,240,84,INK,{p:a-.1});tx(String(Math.floor(s+.45)),540,384,132,BL,{p:a-.4,b:.1*DN.reduce((m,x)=>m+dec(t,x,.1),0)})}else{tx('كل جيل ضعف',540,236,108,INK,{p:t-T1-11.6*B});tx('سرعة اللي قبله',540,398,86,VI,{p:t-T1-12.1*B})}
 G.forEach((q,i)=>{const x=200+i*340,u=cl(s*q[1]/100000),d=t-DN[i],k=Eb(cl((a-.15-i*.1)/.35)),X=x-136,Y=640,H=640;if(k<=0)return;g.save();g.translate(x,960);g.scale(k,k);g.translate(-x,-960);
  box(X-10,Y-10,292,H+20,46,'#C4CDEB');box(X,Y,272,H,38,'#FFFFFF');g.save();g.beginPath();g.roundRect(X,Y,272,H,38);g.clip();const y=Y+H*(1-u);g.fillStyle=q[3];g.beginPath();g.moveTo(X,Y+H+4);for(let e=0;e<=272;e+=16)g.lineTo(X+e,y+(u>0&&u<1?9*Math.sin(e*.045+t*9+i):0));g.lineTo(X+272,Y+H+4);g.fill();
  if(u<1&&a>1.6*B)for(let n=0;n<7;n++){const p=(t*(.45+i*.55)+n/7+rnd(n)*.1)%1,yy=lp(Y-40,y+10,p);box(X+38+rnd(n*3+i)*160,yy,38,38,9,mix(q[3],'#FFFFFF',.25))}
  g.globalAlpha=.16;for(let r=0;r<11;r++)for(let c=0;c<4;c++){const yy=Y+H-52-r*58;if(yy>y+8)box(X+20+c*60,yy,48,44,9,WH)}g.globalAlpha=1;g.restore();
  stick(x,574,264,i,{hole:'#E9EDFB'});
  if(d>0){cy(q[4],x,Y+H/2-44,170,WH,{p:d,mw:240,b:.14*dec(t,DN[i],.14)});cy(i==2?'ثواني':'ثانية',x,Y+H/2+92,60,WH,{p:d-.1})}
  g.restore();tx(String(q[1]),x,1316,74,q[3]=='#12A58A'?'#0B7A66':q[3],{p:a-.5-i*.1,mw:270});tx('ميجا/ث',x,1386,44,INK,{p:a-.5-i*.1,w:900})});
 tx('على أقصى سرعة قراءة، والحقيقي أبطأ',540,1452,36,MU,{p:a-B,w:600,mw:860})}
// الألعاب: 7 مشاهد
function tile(x,y,w,h,i,k,t){g.save();g.beginPath();g.roundRect(x,y,w,h,26);g.clip();const C=[['#FF8A4C','#6A2B7A'],['#4CC3FF','#17408F'],['#7ED957','#0E5B4A'],['#FFC62E','#A33A2A'],['#C58BFF','#38208A'],['#59E0C5','#0C4A6C'],['#FF6F91','#5A1B4F']][i],q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,C[1]);q.addColorStop(1,C[0]);g.fillStyle=q;g.fillRect(x,y,w,h);circ(x+w*(.25+.09*i%0.6),y+h*.32,h*.13,'rgba(255,255,255,.85)');for(let r=0;r<2;r++){g.fillStyle=mix(C[1],'#050818',r?.55:.15);g.beginPath();g.moveTo(x,y+h);for(let e=0;e<=10;e++){const n=rnd(i*17+r*31+e);g.lineTo(x+w*e/10,y+h*((r?.72:.52)+.22*(n-.5)))}g.lineTo(x+w,y+h);g.fill()}
 if(k<1){g.globalAlpha=.72;g.fillStyle='#0A0E26';g.fillRect(x,y,w,h);g.globalAlpha=1;g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=12;g.beginPath();g.arc(x+w/2,y+h/2,36,0,7);g.stroke();g.strokeStyle=YE;g.lineCap='round';g.beginPath();g.arc(x+w/2,y+h/2,36,-1.57,-1.57+6.28*cl(k));if(k>0)g.stroke()}g.restore();if(k>=1){circ(x+w-40,y+h-40,28,GR2);tick(x+w-41,y+h-40,.32,WH,(k-1)*3)}}
function games(t){const T=T2,a=t-T,Q=T+5.2*B;g.fillStyle='#1A0F3D';g.fillRect(-60,-60,1200,2040);badge(VI);tx('طب في الألعاب؟',540,236,112,WH,{p:a-.1});tx('حمّلوا 7 مشاهد في Forspoken',540,424,52,'#CBB8FF',{p:a-.8*B});
 for(let i=0;i<7;i++){const r=i<4?0:1,n=r?3:4,j=r?i-4:i,w=r?292:213,h=214,x=80+j*(w+22),y=520+r*238,k=(a-(1.2+i*.52)*B)/(.5*B),e=Eb(cl((a-.5*B-i*.06)/.3));if(e<=0)continue;g.save();g.translate(x+w/2,y+h/2);g.scale(e,e);g.translate(-x-w/2,-y-h/2);tile(x,y,w,h,i,k,t);g.restore()}
 const p=t-Q;if(p>-.1){const u=Eq(cl((p+.1)/.3));g.save();g.translate(0,(1-u)*1000);g.fillStyle=YE;g.fillRect(-60,1000,1200,1100);tx('الفرق بين Gen3 وGen5',540,1030,64,INK,{p:p-.05});tx('3 ثواني',540,1130,150,VI,{p:p-.9*B,b:.12*dec(t,Q+.9*B,.14)});tx('للسبع مشاهد مع بعض',540,1374,54,INK,{p:p-1.8*B});tx('تجربة على لعبة واحدة سنة 2023',540,1464,34,'#6B5310',{p:p-2.4*B,w:600});g.restore()}}
// الفتحة
function slot(t){const T=T3,a=t-T,Q=T+2.6*B,k=Eio(cl((t-Q+.35)/.4)),on=cl((t-Q)/.2);g.fillStyle='#0C2A33';g.fillRect(-60,-60,1200,2040);badge('#12A58A');
 say(t,T+.1,T+3.4*B,'Gen5 في فتحة Gen4؟',540,240,104,WH);say(t,T+3.4*B,T+6.6*B,'هيركب ويشتغل عادي',540,240,104,GR2);say(t,T+6.6*B,T4+.3,'بس بسرعة الفتحة',540,240,122,YE);
 g.strokeStyle='#17454F';g.lineWidth=8;for(let i=0;i<9;i++){g.beginPath();g.moveTo(-60,520+i*30);g.lineTo(60+i*6,520+i*30);g.lineTo(130+i*4,560+i*34);g.lineTo(190,560+i*34);g.stroke()}for(let i=0;i<7;i++){g.beginPath();g.moveTo(330+i*105,1010);g.lineTo(330+i*105,1050+i%3*22);g.lineTo(370+i*105,1090+i%3*22);g.lineTo(1160,1090+i%3*22);g.stroke()}
 for(const[x,y]of[[860,470],[960,470],[400,470],[470,470]]){box(x,y,52,34,6,'#1D5662');box(x+12,y+7,28,20,4,'#0C2A33')}
 box(326,596,664,300,26,'#123B46');circ(940,746,34,'#C9D2E8');circ(940,746,16,'#7F8CAB');
 const sx=lp(1500,640,k),j=on*2*Math.sin(t*60);stick(sx,746+j,640,2,{hole:'#123B46',gl:.5*on});box(212,590,132,312,20,'#081C22');box(228,606,100,280,14,on?'#1F6BFF':'#1D5662');g.save();g.translate(278,746);g.rotate(-Math.PI/2);cy('Gen4',0,0,76,WH);g.restore();
 if(on>0)for(let i=0;i<8;i++){const p=(t*.9+i/8)%1;g.globalAlpha=on*Math.sin(p*Math.PI);box(200-300*p,640+(i%4)*56,52,34,8,'#6FA8FF')}g.globalAlpha=1;
 const u=Eio(cl((t-T-6.7*B)/(1.2*B))),v=Math.round(lp(14000,7000,u)/100)*100,c=mix('#F0317F','#1F6BFF',u);if(a>B){tx('سرعة الهارد',540,1116,56,'#A8D3DA',{p:a-B,q:T+6.7*B-t});tx('اللي هتاخده تقريباً',540,1116,56,'#A8D3DA',{p:t-T-6.7*B});g.save();const e=Eb(cl((a-B)/.3));g.translate(540,1316);g.scale(e,e);box(-390,-104,780,208,60,c);cy(String(v),-10,0,190,WH,{mw:520,b:.08*dec(t,T+7.9*B,.14)});g.restore();tx('ميجا/ث',540,1444,54,WH,{p:a-1.2*B})}}
// إزاي تعرف
function know(t){const T=T4,a=t-T;g.fillStyle='#FFE9D2';g.fillRect(-60,-60,1200,2040);badge(OR);tx('جهازك على أنهي؟',540,236,104,INK,{p:a-.1});tx('برنامج CrystalDiskInfo المجاني',540,434,52,'#8A4A0C',{p:a-.8*B});
 const u=Eb(cl((a-1.1*B)/.35));if(u>0){g.save();g.translate(540,790);g.scale(u,u);g.translate(-540,-790);g.shadowColor='rgba(90,45,0,.25)';g.shadowBlur=60;g.shadowOffsetY=24;box(70,530,940,540,34,WH);g.shadowBlur=0;g.shadowOffsetY=0;g.fillStyle='#24305E';g.beginPath();g.roundRect(70,530,940,82,[34,34,0,0]);g.fill();for(let i=0;i<3;i++)circ(120+i*44,571,13,['#FF6B6B','#FFC62E',GR2][i]);
  box(110,650,200,140,22,'#DDF4E8');tick(210,722,.9,'#12A56E',(a-1.8*B)/.4);for(let i=0;i<3;i++){box(350,656+i*50,150,28,10,'#C9D1E8');box(520,656+i*50,[420,330,380][i],28,10,'#E7EBF6')}
  tx('Transfer Mode',540,832,60,INK,{p:a-1.6*B});const P=[['PCIe 3.0',300,'#D8344F',3.4],['PCIe 4.0',780,'#0F8A5B',5.4]];P.forEach(([s,x,c,b],i)=>{const h=t>T+b*B,k=dec(t,T+b*B,.14);g.save();g.translate(x,980);g.scale(1+.08*k,1+.08*k);box(-200,-54,400,108,28,h?c:'#E7EBF6');cy(s,0,0,66,h?WH:'#6B7694');g.restore()});box(535,926,10,108,5,'#9AA6C6');g.restore();
  [['شغال دلوقتي',300,'#D8344F',3.4],['أقصى الهارد',780,'#0F8A5B',5.4]].forEach(([s,x,c,b])=>{const p=a-b*B;if(p<0)return;const e=Eo(cl(p/.25));line([[x,1170],[x,lp(1170,1100,e)]],14,c);if(e>.8)line([[x-26,1126],[x,1098],[x+26,1126]],14,c);tx(s,x,1186,60,c,{p,mw:440})});
  const p=a-7.6*B;if(p>-.05){const e=Eb(cl((p+.05)/.3));g.save();g.translate(540,1408);g.scale(e,e);box(-460,-86,920,172,50,INK);log('C','r',-460,-86,460,86);cy('يعني شغال أقل من سرعته',0,0,72,YE,{mw:820});g.restore()}}}
function pick(t){const T=T5,a=t-T;g.fillStyle='#E9EDFB';g.fillRect(-60,-60,1200,2040);badge(GR);tx('تاخد أنهي؟',540,236,112,INK,{p:a-.1});
 [[0,'البورد آخرها Gen3','Gen3 يكفيك',1],[1,'ألعاب أو PS5','خد Gen4',3.4],[2,'مونتاج وملفات ضخمة','Gen5 لو البورد بتدعمه',5.8]].forEach(([i,q,s,b],n)=>{const y=446+n*356,p=a-b*B;if(p<-.1)return;const u=Eq(cl((p+.1)/.3));g.save();g.translate((1-u)*(n%2?-1150:1150),0);g.fillStyle=mix(G[i][3],DK,.5);g.fillRect(-60,y,1200,334);streak(t,y,334,G[i][3],.5+.5*i,4);stick(206,y+167,330,i,{hole:mix(G[i][3],DK,.5),rot:-.12+.03*Math.sin(t*2+i)});tx(q,1000,y+70,56,'#DCE5FF',{al:'right',mw:590});tx(s,1000,y+176,88,WH,{al:'right',mw:590,p:p-.6*B});g.restore()})}
const end=t=>outro(t,T6,DK,WH,[['شوف الفتحة قبل الهارد',96,WH],['وGen4 كفاية للألعاب',96,YE]],'إنت على أنهي جيل؟',VI,t=>{[0,1,2].forEach(i=>stick(-300+i*300,8*Math.sin(t*3+i*1.4),270,i,{hole:DK,pcb:'#33427E'}))});
const W=(a,k=.5)=>[a,'whoosh',k];
film({dur:DUR,cuts:[T1,T2,T3,T4,T5,T6],wc:[BL,VI,'#12A58A',OR,GR,DK],sc:[hook,race,games,slot,know,pick,end],
 hit:[...[0,1,2].map(i=>[(.1+i*.5)*B+.08,9+i*5]),...DN.map(x=>[x,18]),[T2+6.1*B,20],[T3+2.6*B,16],[T3+7.9*B,12],[T4+3.4*B,8],[T4+5.4*B,8],[T4+7.6*B,14],...[1,3.4,5.8].map(b=>[T5+b*B+.1,10]),[T6+4*B,14]],
 sfx:[...[0,1,2].flatMap(i=>[W(Math.max(.02,(.1+i*.5)*B-.1),.5+.1*i),[(.1+i*.5)*B+.1,'thock',.8]]),[1.2*B+.8,'pop',.4],[T1+.15,'pop',.5],[T1+1.6*B,'rise',.5],[T1+5.4*B,'rise',.35],[T1+8.4*B,'rise',.35],...DN.map(x=>[x,'ding',.85]),[T1+11.6*B,'pop',.6],
 [T2+.1,'pop',.5],...[0,1,2,3,4,5,6].map(i=>[T2+(1.7+i*.52)*B,'tick',.8]),W(T2+5.1*B,.6),[T2+6.1*B,'thock',1],[T2+6.15*B,'ding',.7],W(T3+1.9*B,.6),[T3+2.6*B,'click',1],[T3+2.65*B,'thock',.8],[T3+3.4*B,'ding',.6],[T3+6.7*B,'warn',.6],[T3+7.9*B,'thock',.9],
 [T4+1.1*B,'pop',.7],[T4+3.4*B,'click',.9],[T4+5.4*B,'click',.9],[T4+7.6*B,'ding',.8],...[1,3.4,5.8].flatMap(b=>[W(T5+b*B-.1),[T5+(b+.7)*B,'pop',.7]]),[T6+.5*B,'pop',.6],[T6+2*B,'pop',.6],[T6+4*B,'ding',.7]]});
