// فيلم «أنا ضغطة زرار»: الراوي هو الضغطة نفسها. معمول للتعليق الصوتي: كل جملة ليها مكانها في VO
const VO=[[.4,3,'عمري كله','أقصر من رمشة عينك'],[3.7,5.7,'أنا ضغطة زرار'],
[7.2,9.8,'اتولدت لما حتتين معدن','لمسوا بعض'],[10.6,12.8,'ومن أول لحظة','وأنا بجري'],
[14.4,17.4,'ماوس الجيمنج بيفتحلي الباب','ألف مرة في الثانية'],[18.2,20.8,'فمااستنيتش كتير'],
[22.4,23.8,'جريت في السلك'],[24.6,27.6,'لحد ما وصلت مدينة','اسمها المعالج'],
[29.6,32.4,'سألوني سؤال واحد:','إيه اللي حصل؟'],[33.2,34.6,'قلت: ضرب'],[35.8,38,'وفجأة، كل حاجة اتحركت'],
[39.6,42.4,'كارت الشاشة رسم اللحظة','من الأول'],[43.2,46.4,'أكتر من مليونين نقطة','في صورة واحدة'],
[48.6,50,'الشاشة نوّرت'],[50.8,52.6,'وأنا بقيت ضوء'],[53.4,55.6,'طلعت منها، لحد عينك'],
[57.6,59.8,'وإنت لسه مارمشتش'],[62.6,65.6,'المرة الجاية لما تضغط','افتكرني']];
VO[5][2]='فماستنيتش كتير';
const C=[6.4,13.8,21.8,28.8,38.8,48,57,61.4],DUR=69;
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
const lin=(x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));return q};
const rad=(x,y,r,...s)=>{const q=g.createRadialGradient(x,y,0,x,y,r);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));return q};
const bg=(...s)=>{g.fillStyle=lin(0,0,0,1920,...s);g.fillRect(-300,-300,1680,2520)};
const glow=(x,y,r,c,a=1)=>{g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=a;g.fillStyle=rad(x,y,r,c,c+'55',c+'00');g.fillRect(x-r,y-r,2*r,2*r);g.restore()};
const poly=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill()};
const RR=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const ss=(t,a,b)=>Es(cl((t-a)/(b-a)));
// البطل: شرارة ليها عينين
function hero(x,y,s,t,o={}){const{lx=0,ly=0,open=1,sq=0,a=1,happy=0,tr=null}=o;g.save();g.globalAlpha*=a;if(tr){g.globalCompositeOperation='lighter';for(let i=tr.length-1;i>0;i--){const u=1-i/tr.length;g.globalAlpha=a*.32*u;g.fillStyle=rad(tr[i][0],tr[i][1],s*1.25*u+8,'#FFE9A8','#FFB02E88','#FF7A1A00');g.fillRect(tr[i][0]-s*2,tr[i][1]-s*2,s*4,s*4)}g.globalCompositeOperation='source-over';g.globalAlpha=a}
 glow(x,y,s*4.2,'#FFB02E',.55+.07*sin(t*9));g.translate(x,y);g.scale(1+sq,1-sq);
 g.fillStyle=rad(-s*.2,-s*.25,s*1.35,'#FFFDF0','#FFE07A','#FFB02E');g.beginPath();for(let i=0;i<=72;i++){const q=i/72*TAU,r=s*(1+.045*sin(q*5+t*7)+.03*sin(q*3-t*5));i?g.lineTo(cos(q)*r,sin(q)*r):g.moveTo(r,0)}g.fill();
 const ex=s*.34,ey=-s*.06,ew=s*.17,eh=s*.27;for(const d of[-1,1]){if(happy){g.strokeStyle='#3A1C00';g.lineWidth=s*.09;g.lineCap='round';g.beginPath();g.arc(d*ex+lx*s*.12,ey+s*.08+ly*s*.1,ew,Math.PI*1.1,Math.PI*1.9);g.stroke();continue}g.fillStyle='#3A1C00';g.beginPath();g.ellipse(d*ex+lx*s*.14,ey+ly*s*.12,ew,Math.max(eh*open,s*.025),0,0,TAU);g.fill();if(open>.4)circ(d*ex+lx*s*.14-ew*.25,ey+ly*s*.12-eh*.35,s*.055,'#fff')}
 g.restore()}
const blink=t=>{const k=t%2.9;return k<.16?Math.abs(k-.08)/.08:1};
const spray=(x,y,t,T,n,R,c)=>{const p=t-T;if(p<0||p>1.1)return;g.save();g.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const q=rnd(i+T)*TAU,v=R*(.3+.7*rnd(i*3+T)),u=1-Math.exp(-p*4),X=x+cos(q)*v*u,Y=y+sin(q)*v*u+160*p*p;g.globalAlpha=cl(1-p/1.05);line([[X,Y],[X-cos(q)*26*(1-u),Y-sin(q)*26*(1-u)]],5+4*rnd(i+9),c)}g.restore()};
const dust=(t,n,c,a=.4)=>{for(let i=0;i<n;i++){const z=.3+.7*rnd(i+5);g.globalAlpha=a*z*(.6+.4*sin(t*1.5+i));circ((rnd(i)*1300+t*22*z+i)%1240-80,(rnd(i+50)*1960-t*16*z+1960)%1960,2+5*z,c)}g.globalAlpha=1};
const wrap=(z,cx,cy,f)=>{g.save();g.translate(cx,cy);g.scale(z,z);g.translate(-cx,-cy);f();g.restore()};
// ===== 0: العينين في الضلمة، وبعدها الماوس من بره
function mouseTop(t,pr){// ماوس من فوق
 g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=90;g.shadowOffsetY=50;g.fillStyle='#20263F';RR(230,560,620,1060,300);g.fill();g.restore();
 g.fillStyle=lin(230,560,850,1500,'#4A5378','#2B3252','#1A2038');RR(230,560,620,1060,300);g.fill();
 g.save();RR(230,560,620,1060,300);g.clip();g.fillStyle=lin(230,0,540,0,'#5B6590','#3B4468');g.fillRect(230,560+14*pr,306,470);g.fillStyle=lin(540,0,850,0,'#39426A','#262D4B');g.fillRect(544,560,306,470);line([[540,560],[540,1034]],8,'#12172B');line([[230,1034],[850,1034]],7,'#12172B');g.restore();
 box(504,690,72,190,36,'#0E1326');for(let i=0;i<7;i++)box(512,704+i*24,56,11,5,'#5A648E');g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=5;g.beginPath();g.arc(530,860,286,Math.PI*1.02,Math.PI*1.42);g.stroke();
 g.strokeStyle='#161B30';g.lineWidth=34;g.lineCap='round';g.beginPath();g.moveTo(540,575);g.bezierCurveTo(540,330,760,280,1160,180);g.stroke();g.strokeStyle='#39426A';g.lineWidth=10;g.stroke()}
function finger(x,y,s){g.save();g.translate(x,y);g.rotate(.16);g.scale(s,s);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=60;g.shadowOffsetX=30;g.shadowOffsetY=40;g.fillStyle=lin(-120,0,120,0,'#E9B48F','#D79A73','#A86A48');g.beginPath();g.moveTo(-112,0);g.bezierCurveTo(-112,-150,112,-150,112,0);g.bezierCurveTo(116,240,130,520,170,1500);g.lineTo(-170,1500);g.bezierCurveTo(-130,520,-116,240,-112,0);g.fill();g.shadowColor='transparent';g.fillStyle=lin(-60,-90,60,40,'#FBE3D2','#EDC2A6');g.beginPath();g.moveTo(-66,-20);g.bezierCurveTo(-66,-104,66,-104,66,-20);g.bezierCurveTo(66,34,-66,34,-66,-20);g.fill();for(const q of[235,262]){g.strokeStyle='rgba(120,62,38,.38)';g.lineWidth=6;g.beginPath();g.moveTo(-70,q);g.quadraticCurveTo(0,q+22,74,q);g.stroke()}g.restore()}
function s0(t){const k=ss(t,3,4.2);if(k<1){bg('#0B0D1C','#1A1430','#0B0D1C');dust(t,34,'#FFC46B',.3);const o=cl((t-.12)/.22),b=(t>1.5&&t<1.68)?Math.abs(t-1.59)/.09:1;const s=lp(150,34,k),x=lp(540,400,k),y=lp(900+10*sin(t*2),830,k);hero(x,y,s,t,{open:o*b,lx:kf(t,[[.4,-.9],[.9,.9],[1.4,0]],Es),ly:0})}
 if(k>0){g.save();g.globalAlpha=k;const z=lp(1.7,1,ss(t,3,5));wrap(z,400,860,()=>{bg('#7B3F2A','#C96F3A','#5E2B33');for(let i=0;i<9;i++)line([[-300,140+i*240],[1400,60+i*240]],2,'rgba(255,255,255,.05)');const pr=ss(t,5.1,5.3);mouseTop(t,pr);if(pr>0)glow(395,840,420,'#FFB02E',pr*.8);const fy=kf(t,[[3.4,1250],[4.8,790],[5.1,770],[5.28,800]],Es);finger(405,fy,1.05);spray(395,800,t,5.26,26,420,'#FFD98A')});g.restore()}}
// ===== 1: جوه السويتش
function s1(t){const T=t-C[0],hit=.95+C[0]-.0,dn=kf(t,[[C[0]+.1,0],[hit-.05,1],[hit+.05,1.06],[hit+.2,1]],Ei);const sh=dec(t,hit,.12);g.save();g.translate(sin(t*140)*10*sh,cos(t*170)*12*sh);wrap(lp(1.12,1,ss(T,0,3)),540,1000,()=>{bg('#3A1420','#A84A2A','#F09A3E');glow(540,1050,900,'#FF9A3C',.35);
 // جدران السويتش
 box(-260,300,400,1500,40,'#2A1420');box(940,300,400,1500,40,'#2A1420');g.fillStyle=lin(0,1430,0,1920,'#4A2436','#1D0D1A');g.fillRect(-300,1430,1700,900);
 box(330,-300,420,905+90*dn,46,'#C7402F');g.fillStyle=lin(330,0,750,0,'#F0705A','#C7402F','#8E2620');RR(330,-300,420,905+90*dn,46);g.fill();box(486,590+90*dn,108,132,24,'#8E2620');
 // الريشة المعدن
 const tipY=1010+130*dn;g.lineCap='round';for(const[w,c]of[[46,'#7A4A1E'],[36,'#F2B25A'],[10,'#FFE6B0']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(120,1130);g.bezierCurveTo(230,880,400,745+90*dn,540,745+90*dn);g.bezierCurveTo(680,745+90*dn,770,850+130*dn,800,tipY);g.stroke()}
 circ(800,tipY+14,44,'#FFDf9A');circ(800,tipY+14,30,'#F7F2E6');
 // نقطة التلامس
 box(700,1240,200,200,22,'#B4752E');g.fillStyle=lin(700,1240,900,1240,'#F2B25A','#9A5F22');RR(700,1240,200,200,22);g.fill();circ(800,1240,44,'#F7F2E6');box(80,1130,110,320,20,'#9A5F22')});
 const p=t-hit;if(p>0){g.fillStyle=`rgba(255,245,215,${.85*Math.exp(-p*7)})`;g.fillRect(-300,-300,1700,2600);spray(800,1200,t,hit,46,760,'#FFE9A8');const pos=q=>[kf(q,[[hit,800],[hit+.8,560],[hit+4,430],[C[1]-.05,-260]],Eio)+30*sin(q*2.2),kf(q,[[hit,1200],[hit+.8,900],[hit+4,960],[C[1]-.05,1010]],Eio)+24*sin(q*3)];const tr=[];for(let i=0;i<14;i++)tr.push(pos(Math.max(hit,t-i*.028)));const[x,y]=pos(t);hero(x,y,kf(t,[[hit,10],[hit+.5,112],[hit+.8,96]],Es),t,{tr,open:kf(t,[[hit+.5,0],[hit+.8,1]])*blink(t),lx:t>hit+3.4?-1:sin(t*3)*.8,sq:t>C[1]-.9?.14:0})}g.restore()}
// ===== 2: الباب
function s2(t){const T=t-C[1],op=kf(t,[[C[1]+4.6,0],[C[1]+5.1,1]],Eb);wrap(1+.05*ss(T,0,8)+3.2*Ei(cl((T-7)/1)),540,1010,()=>{bg('#0E3B3E','#1C7A70','#0E3B3E');for(let i=0;i<14;i++){const x=(i*173)%1080,h=380+rnd(i)*700;line([[x,-100],[x,h],[x+(rnd(i+3)>.5?90:-90),h+90],[x+(rnd(i+3)>.5?90:-90),2100]],10,'rgba(255,214,120,.16)')}
 g.fillStyle='#0A2A2E';g.fillRect(-200,1440,1500,700);g.fillStyle=lin(0,1440,0,1900,'#19615C','#0A2A2E');g.fillRect(-200,1440,1500,600);
 // إطار الباب
 g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=60;box(230,560,620,890,60,'#F2C766');g.restore();g.fillStyle=lin(230,560,850,1450,'#FFE09A','#D49A3A');RR(230,560,620,890,60);g.fill();box(282,612,516,838,34,'#FFF6DC');if(op>.02){g.fillStyle=lin(0,612,0,1450,'#FFFFFF','#FFE9A8');RR(282,612,516,838,34);g.fill();glow(540,1030,700*op,'#FFE9A8',.7*op)}
 g.save();RR(282,612,516,838,34);g.clip();for(const d of[-1,1]){const x=d<0?282-262*op:540+262*op;g.fillStyle=lin(x,0,x+258,0,'#145C58','#1F8A80','#0F4A48');g.fillRect(x,612,258,838);g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=5;RR(x+26,650,206,340,20);g.stroke();RR(x+26,1040,206,370,20);g.stroke();circ(d<0?x+226:x+32,1020,15,'#F2C766')}g.restore();
 // نبضات الباب: لمبة بتنوّر مع كل فتحة
 for(let i=0;i<9;i++){const on=((t*14|0)%9)==i;circ(300+i*60,520,15,on?'#FFF1B8':'#0A3436');if(on)glow(300+i*60,520,70,'#FFE07A',.8)}
 });const u=cl((T-5.2)/1.7),hx=lp(1220,540,ss(T,.1,1.3)),hy=lp(1340,1200,Eio(u))-Math.abs(sin(t*4.2))*34*(1-u);const s=lp(104,40,Eio(u))*(T>7?1-cl((T-7)/.6):1);if(s>1)hero(hx,hy,s,t,{open:blink(t),lx:T<1.3?-1:sin(t*2)*.5*(1-u),ly:T>1.3?-.9:0,happy:T>4.7&&T<5.6});
 const p=T-.9,q=4.6-T;if(p>0&&q>0){g.save();g.globalAlpha=ss(p,0,.4)*cl(q/.3);const n=Math.round(1000*Eo(cl(p/2.2)));cyx(String(n),540,330,170,'#FFF6DC');cyx('مرة في الثانية',540,452,58,'#FFE09A');g.restore()}}
const cyx=(s,x,y,z,c,o={})=>{let m=met(s,z,o.w);const mw=o.mw||920;if(m.width>mw){z*=mw/m.width;m=met(s,z,o.w)}tx(s,x,y-(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)/2,z,c,o)};
// ===== 3: نفق السلك
function s3(t){const T=t-C[2],v=T*2.1+T*T*.12,cx=540+60*sin(t*1.1),cy=900+50*cos(t*.9);bg('#12083A','#2A1470','#12083A');const N=26;for(let i=N;i>0;i--){const d=(i-(v%1))/N;if(d<=.01)continue;const z=1/(d*d*7+.045),r=62*z,a=cl(1.25-d*1.1)*cl(d*9),h=(i+Math.floor(v))%4;const X=lp(cx,540,cl(1-d)),Y=lp(cy,960,cl(1-d));g.globalAlpha=a;g.strokeStyle=['#7A3BFF','#2F8CFF','#FF5CA8','#26D0C6'][h];g.lineWidth=5+7*z*.35;g.beginPath();g.arc(X,Y,r,0,TAU);g.stroke()}g.globalAlpha=1;
 g.save();g.globalCompositeOperation='lighter';for(let i=0;i<70;i++){const q=rnd(i)*TAU,f=((rnd(i+7)+T*(.9+rnd(i+3)))%1),r0=40+1100*f*f,r1=r0+30+360*f*f;g.globalAlpha=.75*f;line([[cx+cos(q)*r0,cy+sin(q)*r0],[cx+cos(q)*r1,cy+sin(q)*r1]],2+7*f,i%3?'#9CC8FF':'#FFD98A')}g.restore();
 const e=ss(T,4.6,7);if(e>0)glow(cx,cy,120+900*e*e,'#FFFFFF',e);const pos=q=>[540+150*sin(q*2.6),1090+70*cos(q*3.7)];const tr=[];for(let i=1;i<18;i++){const[a,b]=pos(t-i*.02);tr.push([lp(a,540,i*.0),b+i*24])}tr.unshift(pos(t));const[x,y]=pos(t);const k=1-.55*e;hero(lp(x,cx,e),lp(y,cy+20,e),104*k,t,{tr:e>.4?null:tr,open:.8,ly:-.6,lx:.6*sin(t*2.6),sq:-.1})}
// ===== 4: مدينة المعالج
const BL4=[];for(let i=0;i<46;i++)BL4.push([rnd(i)*1200-60,rnd(i+20),110+rnd(i+40)*120,240+rnd(i+60)*620]);BL4.sort((a,b)=>a[1]-b[1]);
function s4(t){const T=t-C[3],go=t-34.9,L=ss(go,0,.9);wrap(1.1-.1*ss(T,0,3),540,1100,()=>{g.fillStyle=lin(0,0,0,1500,mix('#141A4A','#2B1C6B',L),mix('#3A3F94','#FF7A59',L),mix('#6A6FC4','#FFC56B',L));g.fillRect(-300,-300,1700,2600);const m=rad(790,480,170,'#FFFFFF','#FFF2C8','#FFF2C800');g.fillStyle=m;g.fillRect(600,290,380,380);
 BL4.forEach(([x,d,w,h],i)=>{const X=x-(d-.5)*T*22,y=1500+d*130,c=mix(mix('#6A70BE','#1B1F52',d),mix('#B0567A','#2A1650',d),L);g.fillStyle=c;g.fillRect(X,y-h,w,h+500);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(X,y-h,10,h);const wv=L>0?cl(go*2.2-Math.abs(X-540)/420):0;for(let r=0;r<h/46-1;r++)for(let q=0;q<Math.floor((w-24)/34);q++){const on=rnd(i*97+r*13+q)<lp(.16,.8,wv);if(on){g.fillStyle=wv>.1?(rnd(i+r*q)>.5?'#FFE9A8':'#7FE7FF'):'rgba(255,226,150,.55)';g.fillRect(X+16+q*34,y-h+26+r*46,18,24)}}if(i%9==0)line([[X+w/2,y-h],[X+w/2,y-h-90]],6,c)});
 // الميدان
 g.fillStyle=mix('#0D1033','#2A1240',L);g.fillRect(-300,1560,1700,700);for(let i=0;i<9;i++){const w=L*cl(go*2-i*.12);line([[540,1600],[540+(i-4)*330,2050]],8,w>0?mix('#2A2F6A','#FFD98A',w):'#2A2F6A')}});
 const hy=1340-Math.abs(sin(T*3.2))*26*(T<4?1:.3),jump=go>0?-120*sin(Math.PI*cl(go/.7)):0;hero(540,hy+jump,104,t,{open:blink(t),ly:T<4.3?-.9:0,lx:T<1?sin(t*6)*.9:.2*sin(t),happy:go>0});if(go>0){spray(540,1320,t,34.9,50,900,'#FFE9A8');g.strokeStyle=`rgba(255,240,200,${.8*cl(1-go/1.1)})`;g.lineWidth=16*cl(1-go/1.1)+1;g.beginPath();g.ellipse(540,1450,1100*Eo(cl(go/1.1)),240*Eo(cl(go/1.1)),0,0,TAU);g.stroke()}
 const p=T-1.9,q=33-t;if(p>0&&q>0){const s=Eb(cl(p/.35))*cl(q/.2);g.save();g.translate(540,760);g.scale(s,s);cyx('؟',0,0,300,'#FFE9A8');g.restore()}}
// ===== 5: كارت الشاشة بيرسم
const PIC=document.createElement('canvas');PIC.width=960;PIC.height=540;const SMALL=document.createElement('canvas');
function art(c,t,fire){const k=g;g=c;g.setTransform(1,0,0,1,0,0);g.fillStyle=lin(0,0,0,540,'#1A1250','#6A2C8E','#FF8A5C');g.fillRect(0,0,960,540);for(let i=0;i<50;i++){g.globalAlpha=.4+.5*rnd(i+2);circ(rnd(i)*960,rnd(i+70)*330,1.4+2*rnd(i+5),'#fff')}g.globalAlpha=1;g.fillStyle=rad(690,150,150,'#FFF0C0','#FFB35C','#E0567A');g.beginPath();g.arc(720,190,118,0,TAU);g.fill();g.strokeStyle='rgba(255,236,200,.8)';g.lineWidth=9;g.beginPath();g.ellipse(720,190,205,42,-.28,0,TAU);g.stroke();[[400,'#4A2370',50],[450,'#331757',38],[500,'#1E0D3C',26]].forEach(([y,c2,A],j)=>{g.fillStyle=c2;g.beginPath();g.moveTo(0,540);for(let x=0;x<=960;x+=12)g.lineTo(x,y-A*Math.abs(sin(x*.006*(j+1)+j*2))-A*.4*sin(x*.02+j));g.lineTo(960,540);g.fill()});
 const sx=250,sy=310+4*sin(t*3);poly([[sx-90,sy-34],[sx+88,sy],[sx-90,sy+34],[sx-62,sy]],'#F4F6FF');poly([[sx-90,sy+34],[sx+88,sy],[sx-62,sy]],'#A9B4DC');circ(sx+8,sy-3,12,'#2FC4FF');if(fire>0){glow(sx+90,sy,90,'#7FF3FF',fire);line([[sx+96,sy],[lp(sx+96,1000,cl(fire*1.4)),sy-lp(0,96,cl(fire*1.4))]],12,'#7FF3FF');line([[sx+96,sy],[lp(sx+96,1000,cl(fire*1.4)),sy-lp(0,96,cl(fire*1.4))]],5,'#fff')}g=k}
function s5(t){const T=t-C[4],G=12,H=20;art(PIC.getContext('2d'),38.8,1);wrap(1+.03*ss(T,0,9),540,960,()=>{bg('#0B4A3A','#18A06A','#7ED957');glow(540,800,900,'#CFFFB0',.25);
 // حامل اللوحة
 line([[230,1330],[130,1820]],34,'#5B3417');line([[850,1330],[950,1820]],34,'#5B3417');box(70,1300,940,50,20,'#8A5527');g.save();g.shadowColor='rgba(0,30,20,.5)';g.shadowBlur=70;g.shadowOffsetY=36;box(50,560,980,760,26,'#F6E7C9');g.restore();const X=90,Y=600,W=900,Hh=680;box(X,Y,W,Hh,6,'#fff');
 // البكسلات بتتملي في موجة، كبيرة الأول وبعدين بتنعم
 const NX=30,NY=23,cw=W/NX,ch=Hh/NY,c2=SMALL.getContext('2d');if(SMALL.width!=NX){SMALL.width=NX;SMALL.height=NY}c2.imageSmoothingEnabled=true;c2.drawImage(PIC,130,0,714,540,0,0,NX,NY);const D=c2.getImageData(0,0,NX,NY).data,fine=ss(T,4.4,6.6);
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const o=.55+2.9*((i*.35+j*1)/(NX*.35+NY))+.5*rnd(i*31+j),p=cl((T-o)/.3);if(p<=0)continue;const k=(j*NX+i)*4,s=Eb(p);g.fillStyle=`rgb(${D[k]},${D[k+1]},${D[k+2]})`;g.fillRect(X+i*cw+cw/2*(1-s),Y+j*ch+ch/2*(1-s),cw*s+.6,ch*s+.6)}
 if(fine>0){g.save();g.globalAlpha=fine;g.drawImage(PIC,130,0,714,540,X,Y,W,Hh);g.restore()}
 });
 const u=cl((T-.4)/3.4),px=T<3.9?540+430*sin(u*17):540+200*sin(t*1.5),py=T<3.9?lp(640,1270,u):lp(1270,1362,ss(T,3.9,4.7));const tr=[];for(let i=0;i<12;i++){const uu=cl((T-i*.03-.4)/3.4);tr.push(T<3.9?[540+430*sin(uu*17),lp(640,1270,uu)]:[px,py])}hero(px,py,T<3.9?64:88,t,{tr:T<3.9?tr:null,open:blink(t),lx:cos(u*17)*.8*(T<3.9),ly:T<3.9?.4:-.8,happy:T>7});
 const p=T-4.4,q=9.2-T;if(p>0){g.save();g.globalAlpha=ss(p,0,.3)*cl(q/.25);const n=Math.round(2073600*Eo(cl(p/2.4)));cyx(n.toLocaleString('en-US'),540,330,150,'#FFFFFF');cyx('نقطة في صورة Full HD',540,460,56,'#E9FFD0');g.restore()}}
// ===== 6: الشاشة، والضوء بيطلع لعينك
function s6(t){const T=t-C[5],on=ss(T,.35,.75),z=1+.9*Eio(cl((T-4.6)/4.2));art(PIC.getContext('2d'),t,T>.7?cl((T-.7)*1.6):0);bg('#0D1020','#241B3D','#0D1020');wrap(z,540,860,()=>{g.fillStyle='#171329';g.fillRect(-400,1420,1900,900);box(470,1120,140,250,10,'#2B2F48');box(330,1350,420,40,20,'#3A4063');glow(540,860,1100,'#8A5CFF',.5*on);g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=60;box(30,540,1020,610,34,'#0A0C18');g.restore();g.save();RR(56,566,968,546,14);g.clip();g.fillStyle='#05060C';g.fillRect(56,566,968,546);const sc=on*546;g.beginPath();g.rect(56,566,968,sc);g.clip();g.drawImage(PIC,56,566,968,546);g.restore();if(on>0&&on<1){g.save();g.globalCompositeOperation='lighter';box(56,566+sc-10,968,20,6,'#CFF6FF');g.restore()}
 g.save();g.globalAlpha=.4*on;g.fillStyle=lin(0,1420,0,1800,'#C76B9A','#C76B9A00');g.beginPath();g.moveTo(140,1420);g.lineTo(940,1420);g.lineTo(1200,1900);g.lineTo(-120,1900);g.fill();g.restore()});
 const p=T-2.2;if(p>0){const u=cl(p/6.2),pos=q=>{const a=q*TAU*1.15;return[540+(230-60*q)*sin(a),lp(870,1010,q)-190*sin(q*Math.PI)]};const tr=[];for(let i=0;i<18;i++)tr.push(pos(cl((p-i*.035)/6.2)));const[x,y]=pos(u),s=lp(20,120,Eo(cl(p/1.3)))*(1+4.5*Ei(cl((p-5)/1.4)));hero(x,y,s,t,{tr:p<5?tr:null,open:blink(t),lx:0,happy:p>2.4});const w=Ei(cl((T-7.9)/1.1));if(w>0){g.fillStyle=`rgba(255,248,225,${w})`;g.fillRect(-300,-300,1700,2700)}}}
// ===== 7: العين
function eye(t,cl0){const X=540,Y=900,W=640,op=1-cl0;const up=lp(150,-330,op),dn=lp(190,300,op);bg('#C98A66','#E0A582','#B87554');glow(540,700,900,'#FFD9B8',.35);
 // الحاجب
 g.strokeStyle='#3A2018';g.lineCap='round';{const Yb=u=>430-120*sin(u*Math.PI*.8+.3)+60*cl0,Tb=u=>46*Math.pow(sin(Math.PI*cl(u*.93+.03)),.7)*(1-.45*u);g.fillStyle='#3A2018';g.beginPath();for(let i=0;i<=60;i++){const u=i/60;i?g.lineTo(lp(90,1010,u),Yb(u)-Tb(u)*.5):g.moveTo(90,Yb(0)-Tb(0)*.5)}for(let i=60;i>=0;i--){const u=i/60;g.lineTo(lp(90,1010,u),Yb(u)+Tb(u)*.5)}g.fill();g.strokeStyle='#6A4030';for(let i=0;i<40;i++){const u=(i+.5)/41,x=lp(95,985,u),y=Yb(u);g.lineWidth=4;g.beginPath();g.moveTo(x,y+Tb(u)*.38);g.lineTo(x+26,y-Tb(u)*.36);g.stroke()}}
 const lid=()=>{g.beginPath();g.moveTo(X-W*.78,Y+60);g.bezierCurveTo(X-W*.4,Y+up,X+W*.35,Y+up-10,X+W*.78,Y+10);g.bezierCurveTo(X+W*.4,Y+dn,X-W*.35,Y+dn+10,X-W*.78,Y+60);g.closePath()};
 g.save();lid();g.fillStyle='#FBF4EE';g.fill();g.clip();g.fillStyle=lin(0,Y-300,0,Y+250,'#B9A3A055','#FFFFFF00');g.fillRect(-100,500,1300,800);const R=262,ix=X+8*sin(t*2.1),iy=Y+6*cos(t*1.7);circ(ix,iy,R+8,'#2A1408');g.fillStyle=rad(ix,iy,R,'#F2A84A','#9A5320','#3B1B0A');g.beginPath();g.arc(ix,iy,R,0,TAU);g.fill();for(let i=0;i<90;i++){const q=i/90*TAU;g.globalAlpha=.35;line([[ix+cos(q)*115,iy+sin(q)*115],[ix+cos(q)*(190+60*rnd(i)),iy+sin(q)*(190+60*rnd(i))]],4,i%2?'#FFD08A':'#5A2C10')}g.globalAlpha=1;const pr=118-26*ss(t-C[6],.2,1.2);circ(ix,iy,pr,'#0A0506');
 // انعكاس الشاشة والبطل
 g.save();g.beginPath();g.arc(ix,iy,R,0,TAU);g.clip();g.globalAlpha=.92;g.translate(ix-70,iy-86);g.transform(1,-.06,.04,1,0,0);RR(-96,-56,192,112,12);g.clip();g.drawImage(PIC,-96,-56,192,112);g.restore();circ(ix+96,iy+90,20,'rgba(255,255,255,.6)');if(op>.2)hero(ix+20,iy+18,34,t,{open:blink(t),happy:1});
 g.fillStyle=lin(0,Y+up*.7,0,Y+up*.7+190,'rgba(60,24,16,.5)','rgba(60,24,16,0)');g.fillRect(-100,Y+up*.7,1300,190);g.restore();
 // الجفن والرموش
 g.strokeStyle='#2A1410';g.lineWidth=20;g.beginPath();g.moveTo(X-W*.78,Y+60);g.bezierCurveTo(X-W*.4,Y+up,X+W*.35,Y+up-10,X+W*.78,Y+10);g.stroke();g.lineWidth=7;g.strokeStyle='#8E5038';g.beginPath();g.moveTo(X-W*.78,Y+60);g.bezierCurveTo(X-W*.35,Y+dn,X+W*.4,Y+dn-10,X+W*.78,Y+10);g.stroke();g.strokeStyle='#A8684A';g.lineWidth=10;g.beginPath();g.moveTo(X-W*.74,Y-30+90*cl0);g.bezierCurveTo(X-W*.4,Y+up-90+60*cl0,X+W*.35,Y+up-100+60*cl0,X+W*.76,Y-70+80*cl0);g.stroke();
 const B3=(a,b,c,d,u)=>{const v=1-u;return v*v*v*a+3*v*v*u*b+3*v*u*u*c+u*u*u*d};g.strokeStyle='#1E0E0A';for(let i=0;i<26;i++){const u=.06+i/25*.9,x=B3(X-W*.78,X-W*.4,X+W*.35,X+W*.78,u),y=B3(Y+60,Y+up,Y+up-10,Y+10,u),d=(u-.45)*1.5,l=70+50*sin(u*Math.PI),f=lp(-1,1,cl0);g.lineWidth=9;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+d*l*.5,y+f*l*.7,x+d*l*1.1,y+f*l);g.stroke()}}
function s7(t){const T=t-C[6],c=kf(t,[[60.3,0],[60.62,1]],Es);wrap(1.16-.12*ss(T,0,4.4),540,900,()=>eye(t,c));const w=1-ss(T,0,.7);if(w>0){g.fillStyle=`rgba(255,248,225,${w})`;g.fillRect(-300,-300,1700,2700)}const d=ss(t,60.75,61.3);if(d>0){g.fillStyle=`rgba(11,13,28,${d})`;g.fillRect(-300,-300,1700,2700)}}
// ===== 8: النهاية
function s8(t){const T=t-C[7];bg('#0B0D1C','#1A1430','#0B0D1C');dust(t,40,'#FFC46B',.35);const k=ss(t,65.4,66.4),y=lp(900,720,k)+10*sin(t*2),wv=t>64.6&&t<65.6;hero(540,y,lp(130,92,k)*Eb(cl((T-.2)/.5)),t,{open:blink(t),happy:wv||t>66.2,lx:0});if(k>0){const p=t-65.9;tx('GTECH MASR',540,960,112,WH,{p,mw:860});const p2=t-66.5;if(p2>0){const e=Eo(cl(p2/.5));g.save();g.globalAlpha=e;g.translate(0,20*(1-e));box(110,1160,860,170,56,'#FFC62E');log('C','q',110,1160,970,1330);cyx('بتضغط كام مرة في الماتش؟',540,1245,66,'#2A1400',{mw:780});g.restore()}}}
// الجملة المكتوبة: سطر أو سطرين تحت، على ضل خفيف
function cap(t){for(const[a,b,x,y]of VO){const e=Math.min(b+.55,99);if(t<a-.05||t>e)continue;const p=ss(t,a-.05,a+.25)*(1-ss(t,e-.22,e));g.save();g.globalAlpha=p;const top=y?1316:1410;g.fillStyle=lin(0,1230,0,1920,'rgba(6,8,20,0)','rgba(6,8,20,.6)','rgba(6,8,20,.6)','rgba(6,8,20,.7)');g.fillRect(0,1230,1080,690);g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=18;const en=tx(x,540,top,62,WH,{mw:900});if(y)tx(y,540,en+24,62,'#FFE09A',{mw:900});g.restore()}}
const SC=[s0,s1,s2,s3,s4,s5,s6,s7,s8];
const b2=document.createElement('canvas');b2.width=1080;b2.height=1920;
const draw=(i,t)=>{g.setTransform(1,0,0,1,0,-140);g.globalAlpha=1;g.globalCompositeOperation='source-over';SC[i](t);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over'};
scene=t=>{let i=0;C.forEach((c,j)=>{if(t>=c)i=j+1});draw(i,t);const s=i?C[i-1]:0,d=i==1||i==4||i==5?.4:0;if(d&&t-s<d){const k=g;g=b2.getContext('2d');draw(i-1,t);g=k;g.globalAlpha=1-ss(t,s,s+d);g.drawImage(b2,0,0);g.globalAlpha=1}cap(t);g.globalAlpha=1};
film({dur:DUR,cuts:C,wc:[],sc:[],sfx:[]});META.vo=VO;
