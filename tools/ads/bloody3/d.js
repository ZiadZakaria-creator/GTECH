// 3 ماوسات Bloody في تصميم واحد. a: تلات ألوان، b: متعلقين من السلك
const c=document.getElementById('c');let g,W,H,BOX;const IM={},isAr=s=>/[\u0600-\u06FF]/.test(s),INK='#11131F',WH='#fff';
const M=[{n:'w60',t:'W60 Max',f:'8 زراير بتتبرمج',p:'1,099 ج.م'},{n:'w63',t:'W63 Max',f:'خفيف: 87 جرام',p:'1,199 ج.م'},{n:'w95',t:'W95 Max',f:'زرار Fire إضافي',p:'1,299 ج.م'}];
window.ready=Promise.all([...M.map(m=>new Promise((r,j)=>{const i=new Image();i.onload=r;i.onerror=j;i.src=m.n+'.png';IM[m.n]=i})),...['900 40px A','600 40px A','900 40px O'].map(f=>document.fonts.load(f,'سعر G5'))]);
function tx(s,x,top,z,col,o={}){const F=()=>{g.font=`${o.w||900} ${z}px ${isAr(s)?'A':'O'}`;g.direction=isAr(s)?'rtl':'ltr';g.textAlign='center';g.textBaseline='alphabetic';return g.measureText(s)};let m=F();const mw=o.mw||920;if(m.width>mw){z*=mw/m.width;m=F()}const A=m.actualBoundingBoxAscent,D=m.actualBoundingBoxDescent;g.fillStyle=col;g.fillText(s,x,top+A);BOX.push([s,x-m.actualBoundingBoxLeft,top,x+m.actualBoundingBoxRight,top+A+D]);return top+A+D}
const mid=(s,x,cy,z,col,o={})=>{g.font=`${o.w||900} ${z}px ${isAr(s)?'A':'O'}`;g.direction=isAr(s)?'rtl':'ltr';const m=g.measureText(s);return tx(s,x,cy-(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)/2,z,col,o)};
// ماوس: y أول السلك، h الطول. up بيمد السلك لفوق
function mouse(n,x,y,h,o={}){const i=IM[n],w=i.width*h/i.height,L=x-w/2;g.save();if(o.up!=null){const q=document.createElement('canvas');q.width=i.width;q.height=i.height;const k=q.getContext('2d');k.drawImage(i,0,0);const S=30,d=k.getImageData(0,S,i.width,1).data;let a=0;while(d[a*4+3]<20)a++;let b=i.width-1;while(d[b*4+3]<20)b--;const s=h/i.height,cw=(b-a+1)*s,X=L+a*s;for(let yy=y+S*s;yy>o.up;yy-=36*s)g.drawImage(i,a,S,b-a+1,40,X,yy-36*s,cw,40*s);g.beginPath();g.rect(0,y+S*s,W,H);g.clip()}
 g.shadowColor=o.sh||'rgba(10,12,30,.35)';g.shadowBlur=44*2;g.shadowOffsetX=14*2;g.shadowOffsetY=26*2;g.drawImage(i,L,y,w,h);g.restore()}
const X=[862,540,218];
function a(){const S=H>1500,Q=H<1200,top=S?540:Q?272:318,bot=S?1410:Q?914:1168,mh=S?610:Q?404:562,C=['#E9ECF6','#FFC62E','#E3222F'],E=[[701,1080],[379,701],[0,379]];
 M.forEach((m,i)=>{g.fillStyle=C[i];g.fillRect(E[i][0],top-10,E[i][1]-E[i][0],bot-top+20)});
 M.forEach((m,i)=>mouse(m.n,X[i],top-24,mh));g.fillStyle=INK;g.fillRect(0,0,W,top);g.fillRect(0,bot,W,H-bot);
 const y0=S?270:Q?48:80;let e=tx('GTECH MASR',540,y0,34,'#AEB6D6');tx('أنهي Bloody شبهك؟',540,e+(Q?26:34),Q?88:100,WH);
 M.forEach((m,i)=>{const k=i==2?WH:INK;let y=tx(m.t,X[i],top-24+mh+(Q?20:26),Q?46:54,k,{mw:276});y=tx(m.f,X[i],y+(Q?14:18),34,k,{mw:276,w:600});tx(m.p,X[i],y+(Q?16:22),58,k,{mw:276})});
 const b=S?bot+24:bot+(Q?30:34);e=tx('الدفع عند الاستلام · القاهرة والجيزة',540,b,Q?38:42,WH,{mw:900,w:600});tx('gtechmasr.com',540,e+(S?14:Q?18:22),Q?40:46,'#FFC62E')}
function b(){const S=H>1500,Q=H<1200,BG='#2238E0';g.fillStyle=BG;g.fillRect(0,0,W,H);const mh=S?640:Q?420:570,Y=S?[250,330,190]:Q?[20,82,-26]:[70,160,10];
 g.fillStyle='#3B52F5';g.beginPath();g.arc(540,Y[1]+mh*.56,S?540:Q?376:470,0,7);g.fill();
 M.forEach((m,i)=>{mouse(m.n,X[i],Y[i],mh,{up:-20,sh:'rgba(5,8,60,.5)'});});
 M.forEach((m,i)=>{const y=Y[i]+mh+(Q?52:60),w=250,h=Q?74:84;g.fillStyle=i==1?'#FFC62E':WH;g.beginPath();g.roundRect(X[i]-w/2,y-h/2,w,h,h/2);g.fill();mid(m.p,X[i],y+3,Q?44:48,INK,{mw:206});tx(m.t,X[i],y+h/2+(Q?14:18),Q?36:42,WH,{mw:260})});
 let e=tx('مين فيهم هيروح معاك؟',540,S?1246:Q?716:984,Q?90:104,WH);e=tx('ماوسات Bloody جيمنج · لحد \u206612,000 CPI\u2069 · إضاءة RGB',540,e+(Q?20:26),42,'#DCE2FF',{w:600,mw:900});
 e=tx('الدفع عند الاستلام · القاهرة والجيزة',540,S?e+22:Q?956:1218,Q?36:40,WH,{w:600,mw:900});tx('gtechmasr.com',540,e+(S?12:16),Q?36:42,'#FFC62E')}
window.draw=(k,w,h)=>{W=w;H=h;BOX=[];c.width=2*w;c.height=2*h;g=c.getContext('2d');g.scale(2,2);g.imageSmoothingQuality='high';({a,b})[k]();const R=[];for(let i=0;i<BOX.length;i++){const p=BOX[i];if(p[1]<78||p[3]>1002)R.push('EDGE '+p[0]+' '+Math.round(Math.min(p[1],1080-p[3])));if(h>1500&&p[4]>1550)R.push('LOW '+p[0]+Math.round(p[4]));for(let j=i+1;j<BOX.length;j++){const q=BOX[j];if(Math.min(p[3],q[3])>Math.max(p[1],q[1])){const v=Math.round(Math.max(p[2],q[2])-Math.min(p[4],q[4]));if(v<12)R.push(v+' '+p[0]+' | '+q[0])}}}return[c.toDataURL('image/jpeg',.93).slice(23),R]};
