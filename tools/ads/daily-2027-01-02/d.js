// تصاميم اليوم: G305، T-Dagger Arena، Kumara، 3 ماوسات Attack Shark، G435
const c=document.getElementById('c');let g,W,H,S,Q,BOX;const IM={},isAr=s=>/[\u0600-\u06FF]/.test(s),WH='#fff';
window.ready=Promise.all([...['27-3','27-1','35-1','34-1','78-3','x11','v3','v6','sea','shark','ic'].map(n=>new Promise((r,j)=>{const i=new Image();i.onload=r;i.onerror=j;i.src=n+'.png';IM[n]=i})),...['900 40px A','600 40px A','900 40px O'].map(f=>document.fonts.load(f,'سعر G5'))]);
function F(s,z,o){g.font=`${o.w||900} ${z}px ${isAr(s)?'A':'O'}`;g.direction=isAr(s)?'rtl':'ltr';g.textAlign='center';g.textBaseline='alphabetic';return g.measureText(s)}
function tx(s,x,top,z,col,o={}){let m=F(s,z,o);const mw=o.mw||920;if(m.width>mw){z*=mw/m.width;m=F(s,z,o)}const A=m.actualBoundingBoxAscent,D=m.actualBoundingBoxDescent;g.fillStyle=col;g.fillText(s,x,top+A);if(!o.bg)BOX.push([s,x-m.actualBoundingBoxLeft,top,x+m.actualBoundingBoxRight,top+A+D]);return top+A+D}
function mid(s,x,cy,z,col,o={}){let m=F(s,z,o);const mw=o.mw||920;if(m.width>mw){z*=mw/m.width;m=F(s,z,o)}return tx(s,x,cy-(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)/2,z,col,o)}
function im(n,x,y,w,r=0,sh='rgba(0,0,0,.34)',dy=34){const i=IM[n],h=w*i.height/i.width;g.save();g.translate(x,y);g.rotate(r);g.shadowColor=sh;g.shadowBlur=90;g.shadowOffsetY=dy*2;g.drawImage(i,-w/2,-h/2,w,h);g.restore()}
function pill(s,x,cy,h,bg,col,z,o={}){const m=F(s,z,o),w=o.bw||m.width+h*.9;g.fillStyle=bg;g.beginPath();g.roundRect(x-w/2,cy-h/2,w,h,o.r??h/2);g.fill();mid(s,x,cy,z,col,{...o,mw:w-h*.5})}
function chips(L,cy,h,bg,col,z){const g0=16,ws=L.map(s=>F(s,z,{w:600}).width+h*.8),T=ws.reduce((a,b)=>a+b)+g0*(L.length-1);let k=Math.min(1,920/T),x=540+T*k/2;L.forEach((s,i)=>{const w=ws[i]*k;x-=w;g.fillStyle=bg;g.beginPath();g.roundRect(x,cy-h/2,w,h,h/2);g.fill();mid(s,x+w/2,cy,z*k,col,{w:600,mw:w-24});x-=g0*k})}
function foot(top,col,ac){const e=tx('الدفع عند الاستلام · القاهرة والجيزة',540,top,Q?36:42,col,{w:600,mw:900});return tx('gtechmasr.com',540,e+(Q?16:20),Q?40:46,ac)}
const P=(a,b,d)=>S?a:Q?d:b;
const D={
g305(){const IK='#1B0E06',G='#FF7A2F';g.fillStyle=G;g.fillRect(0,0,W,H);const cy=P(850,625,495);g.fillStyle='#FF9A4A';g.beginPath();g.arc(540,cy,P(500,455,372),0,7);g.fill();
 let y=tx('بطاريته بتعيش لحد',540,P(262,78,56),P(84,78,64),IK,{mw:900});y=tx('250',540,y+P(40,34,24),P(420,390,300),WH,{mw:920});
 im('27-3',P(510,510,520),P(912,708,556),P(690,600,452),-.12,'rgba(70,20,0,.5)');
 tx('ساعة',P(880,892,896),P(742,552,408),P(78,78,66),IK);
 y=P(1214,982,766);y=tx('ماوس لوجيتك G305 لاسلكي',540,y,P(62,58,50),IK,{mw:900});
 chips(['99 جرام','لحد 12,000 DPI','ضمان سنتين'],y+P(66,58,50),P(68,64,56),'#FFD9BD',IK,P(36,34,31));
 return[y+P(122,112,100),IK,WH,IK,'2,299 ج.م']},
arena(){g.fillStyle='#1C1046';g.fillRect(0,0,W,H);const C=['#2F7BFF','#9B4DFF','#22D36B','#FFB42E','#FF3FB0'],cy=P(880,640,500),bw=P(150,118,90);g.save();g.beginPath();g.rect(0,P(560,360,268),W,P(648,560,438));g.clip();g.translate(540,cy);g.rotate(-.42);C.forEach((k,i)=>{g.fillStyle=k;g.fillRect(-1200,(i-2.5)*bw,2400,bw+1)});g.restore();
 let y=tx('صغير على المكتب',540,P(256,78,50),P(104,96,78),WH);tx('ومسموع في الضغطة',540,y+P(34,28,20),P(104,96,78),'#FFCB3D');
 im('78-3',540,cy+10,P(960,930,800),.03,'rgba(8,0,40,.75)');
 y=P(1234,962,740);y=tx('كيبورد T-Dagger Arena ميكانيكال',540,y,P(60,58,50),WH,{mw:900});
 chips(['61 زرار بس','سويتش Blue','إضاءة Rainbow'],y+P(66,58,50),P(68,64,56),'#3A2A7C',WH,P(36,34,31));
 return[y+P(122,112,100),WH,'#FFCB3D','#1C1046','849 ج.م','#FFCB3D']},
kumara(){const R='#E3262E';g.fillStyle=R;g.fillRect(0,0,W,H);const cy=P(870,630,490);g.fillStyle='#B3121C';g.beginPath();g.moveTo(0,cy-P(330,270,200));g.lineTo(W,cy-P(190,150,110));g.lineTo(W,cy+P(330,270,210));g.lineTo(0,cy+P(190,150,120));g.fill();
 let y=tx('جسمه معدن',540,P(262,76,50),P(150,138,108),WH);tx('وصوته كليك',540,y+P(34,28,20),P(104,96,78),'#FFD9C9');
 im('34-1',540,cy+P(10,20,20),P(1010,985,860),-.1,'rgba(60,0,0,.7)');
 y=P(1228,958,738);y=tx('كيبورد ريدراجون K552 Kumara',540,y,P(60,58,50),WH,{mw:900});
 chips(['87 زرار','سويتش Blue','إضاءة RGB','ضمان سنة'],y+P(66,58,50),P(68,64,56),'#A30D17',WH,P(36,34,31));
 return[y+P(122,112,100),WH,'#FFE3D6','#B3121C','1,679 ج.م',WH]},
sharks(){const i=IM.sea;g.drawImage(i,0,S?0:Q?330:200,1080,H,0,0,W,H);[[40,.3,15],[1042,.2,11],[36,.9,24],[1040,.86,18],[70,.955,11],[1010,.94,26]].forEach(([x,y,r])=>{g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=3;g.beginPath();g.arc(x,y*H,r,0,7);g.stroke();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(x-r*.35,y*H-r*.35,r*.2,0,7);g.fill()});const IK='#06304F',M=[['x11','X11','63 جرام بس','1,580'],['v3','V3 Pro','3 طرق توصيل','1,399'],['v6','V6','لحد 25,000 DPI','1,359']],X=[860,540,220],mh=P(536,500,394),top=P(512,308,226);
 tx('اختار قرشك',540,P(256,70,44),P(168,150,118),WH);
 M.forEach((m,k)=>{g.save();g.globalAlpha=.42;const s=IM.shark,h=mh*1.34,w=h*s.width/s.height;g.drawImage(s,X[k]-w/2,top-mh*.13,w,h);g.restore()});
 M.forEach((m,k)=>{const q=IM[m[0]];im(m[0],X[k],top+mh/2+(k==1?-P(18,14,8):0),mh*q.width/q.height,0,'rgba(0,30,60,.5)')});
 const cw=300,ct=top+mh+P(44,38,28),ch=P(300,272,218);M.forEach((m,k)=>{g.fillStyle=WH;g.beginPath();g.roundRect(X[k]-cw/2,ct,cw,ch,34);g.fill();let e=tx(m[1],X[k],ct+P(36,30,22),P(64,60,50),IK,{mw:250});e=tx(m[2],X[k],e+P(26,24,16),P(34,33,30),'#0A6E93',{w:600,mw:256});tx(m[3]+' ج.م',X[k],e+P(36,30,20),P(54,52,46),IK,{mw:250})});
 return[ct+ch+P(36,38,28),WH,'#FFE14D']},
qr(){const B='#1E4FE0',IK='#0B1440';g.fillStyle=B;g.fillRect(0,0,W,H);g.fillStyle='#3C6BFF';g.beginPath();g.arc(540,P(930,700,560),P(620,590,500),0,7);g.fill();
 let y=tx('المتجر كله',540,P(270,84,52),P(150,136,104),WH);y=tx('في صورة واحدة',540,y+P(30,26,18),P(92,84,66),'#FFD84A');
 const n=QRM.length,z=P(650,650,510),t=y+P(54,48,34),L=540-z/2;g.save();g.shadowColor='rgba(0,10,70,.4)';g.shadowBlur=100;g.shadowOffsetY=50;g.fillStyle=WH;g.beginPath();g.roundRect(L,t,z,z,48);g.fill();g.restore();
 const m=z/(n+8);g.fillStyle=IK;QRM.forEach((r,j)=>r.forEach((v,i)=>{if(v)g.fillRect(L+(i+4)*m,t+(j+4)*m,m+.3,m+.3)}));
 y=t+z+P(60,46,32);y=tx('افتح الكاميرا ووجّهها على المربع',540,y,P(52,48,40),WH,{w:600,mw:900});tx('gtechmasr.com',540,y+P(30,26,18),P(70,64,52),'#FFD84A');return null},
g435(){const IK='#10180A',L='#C8F135';g.fillStyle=L;g.fillRect(0,0,W,H);const cy=P(830,612,478),wy=cy+P(30,20,10);
 // سلك مقطوع من الناحيتين
 const wire=(d)=>{g.strokeStyle=IK;g.lineCap='round';g.lineJoin='round';g.lineWidth=P(26,24,20);g.beginPath();const e=540+d*P(440,440,410),x0=540+d*640;g.moveTo(x0,wy+150);g.bezierCurveTo(540+d*560,wy+190,540+d*520,wy-60,e,wy-20);g.stroke();['#E2602B','#F5F7EC','#2F7BFF'].forEach((k,i)=>{g.strokeStyle=k;g.lineWidth=7;g.beginPath();g.moveTo(e-d*8,wy-20);g.quadraticCurveTo(e-d*26,wy-20+(i-1)*6,e-d*48,wy-20+(i-1)*24);g.stroke()})};
 g.fillStyle='#E2FA86';g.beginPath();g.arc(540,cy,P(440,372,290),0,7);g.fill();wire(1);wire(-1);
 let y=tx('قطعنا السلك',540,P(262,74,46),P(150,132,104),IK);
 im('35-1',540,cy+P(20,18,14),P(630,508,404),0,'rgba(40,60,0,.5)');
 y=P(1226,962,748);y=tx('سماعة لوجيتك G435 لاسلكية',540,y,P(62,58,50),IK,{mw:900});
 chips(['دونجل وبلوتوث','لحد 18 ساعة','PC وPS5 والموبايل'],y+P(66,58,50),P(68,64,56),IK,L,P(36,34,31));
 return[y+P(122,112,100),IK,IK,L,'3,749 ج.م',IK]}};
window.draw=(k,w,h)=>{W=w;H=h;S=h>1500;Q=h<1200;BOX=[];c.width=2*w;c.height=2*h;g=c.getContext('2d');g.scale(2,2);g.imageSmoothingQuality='high';
 const[y,col,ac,pc,pr,pb]=D[k]()||[];if(y==null);else if(pr){ // السعر ناحية والموقع ناحية
  const h=P(112,104,88),cy=y+h/2;pill(pr,770,cy,h,pb||col,pb?pc:WH,P(62,58,50),{bw:420,r:30});let e=tx('الدفع عند الاستلام',310,cy-h/2+4,P(40,37,33),col,{w:600,mw:440});tx('gtechmasr.com',310,e+P(20,18,14),P(48,45,39),ac,{mw:440})}else foot(y,col,ac);
 const R=[];for(let i=0;i<BOX.length;i++){const p=BOX[i];if(p[1]<78||p[3]>1002)R.push('EDGE '+p[0]+' '+Math.round(Math.min(p[1],1080-p[3])));if(S&&p[4]>1552)R.push('LOW '+p[0]+Math.round(p[4]));if(!S&&p[4]>h-36)R.push('BOT '+p[0]+Math.round(h-p[4]));for(let j=i+1;j<BOX.length;j++){const q=BOX[j];if(Math.min(p[3],q[3])>Math.max(p[1],q[1])){const v=Math.round(Math.max(p[2],q[2])-Math.min(p[4],q[4]));if(v<12)R.push(v+' '+p[0]+' | '+q[0])}}}
 return[c.toDataURL('image/jpeg',.92).slice(23),R,Math.round(h-Math.max(...BOX.map(b=>b[4])))]};
