const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
const lin=(x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));return q};
const rad=(x,y,r,...s)=>{const q=g.createRadialGradient(x,y,0,x,y,r);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));return q};
const bg=(...s)=>{g.fillStyle=lin(0,0,0,1920,...s);g.fillRect(-300,-300,1680,2520)};
const glow=(x,y,r,c,a=1)=>{g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=a;g.fillStyle=rad(x,y,r,c,c+'55',c+'00');g.fillRect(x-r,y-r,2*r,2*r);g.restore()};
const poly=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill()};
const RR=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const ss=(t,a,b)=>Es(cl((t-a)/(b-a)));
const blink=t=>{const k=t%2.9;return k<.16?Math.abs(k-.08)/.08:1};
const spray=(x,y,t,T,n,R,c)=>{const p=t-T;if(p<0||p>1.1)return;g.save();g.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const q=rnd(i+T)*TAU,v=R*(.3+.7*rnd(i*3+T)),u=1-Math.exp(-p*4),X=x+cos(q)*v*u,Y=y+sin(q)*v*u+160*p*p;g.globalAlpha=cl(1-p/1.05);line([[X,Y],[X-cos(q)*26*(1-u),Y-sin(q)*26*(1-u)]],5+4*rnd(i+9),c)}g.restore()};
const dust=(t,n,c,a=.4)=>{for(let i=0;i<n;i++){const z=.3+.7*rnd(i+5);g.globalAlpha=a*z*(.6+.4*sin(t*1.5+i));circ((rnd(i)*1300+t*22*z+i)%1240-80,(rnd(i+50)*1960-t*16*z+1960)%1960,2+5*z,c)}g.globalAlpha=1};
const wrap=(z,cx,cy,f)=>{g.save();g.translate(cx,cy);g.scale(z,z);g.translate(-cx,-cy);f();g.restore()};
const cyx=(s,x,y,z,c,o={})=>{let m=met(s,z,o.w);const mw=o.mw||920;if(m.width>mw){z*=mw/m.width;m=met(s,z,o.w)}tx(s,x,y-(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)/2,z,c,o)};
const at=(x,y,s,f,r=0)=>{g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(s,s);f();g.restore()};
const gb=(x,y,w,h,r,...c)=>{g.fillStyle=lin(x,y,x,y+h,...c);RR(x,y,w,h,r);g.fill()};
const shd=(b,o,f,a=.4)=>{g.save();g.shadowColor=`rgba(10,4,16,${a})`;g.shadowBlur=b;g.shadowOffsetY=o;f();g.restore()};
function face(o){const{lx=0,ly=0,bl=1,brow=0,by=0,m='flat',tk=0,ink='#1B1230',wh='#fff',gap=78,e=1,wide=1,my=92,mw=1,brc=ink}=o;for(const d of[-1,1]){const X=d*gap,rx=44*e,ry=56*e*wide*Math.max(bl,.06);g.fillStyle=wh;g.beginPath();g.ellipse(X,0,rx,ry,0,0,TAU);g.fill();if(bl>.25){g.save();g.beginPath();g.ellipse(X,0,rx,ry,0,0,TAU);g.clip();circ(X+lx*18*e,ly*22*e,24*e/Math.sqrt(wide),ink);circ(X+lx*18*e-8,ly*22*e-9,7,'#fff');g.restore()}g.strokeStyle=brc;g.lineWidth=15;g.lineCap='round';g.beginPath();const y=-78*e-by*20-(wide-1)*40;g.moveTo(X-38,y-d*-brow*20);g.lineTo(X+38,y+d*-brow*20);g.stroke()}
 if(m=='none')return;g.strokeStyle=ink;g.lineWidth=13;g.lineCap='round';if(tk>0){g.fillStyle='#4A0F22';g.beginPath();g.ellipse(0,my,(46-14*tk)*mw,8+34*tk,0,0,TAU);g.fill();g.save();g.clip();g.fillStyle='#FF6F8A';g.beginPath();g.ellipse(0,my+30*tk+8,30*mw,18,0,0,TAU);g.fill();g.restore()}else{g.beginPath();if(m=='smile'){g.arc(0,my-26,46*mw,.18*Math.PI,.82*Math.PI)}else if(m=='frown'){g.arc(0,my+40,44*mw,1.2*Math.PI,1.8*Math.PI)}else if(m=='o'){g.fillStyle='#4A0F22';g.ellipse(0,my,22,30,0,0,TAU);g.fill();return}else if(m=='wavy'){g.moveTo(-46,my);for(let i=1;i<=12;i++)g.lineTo(-46+i*7.7,my+9*sin(i*1.6))}else{g.moveTo(-36*mw,my);g.lineTo(36*mw,my)}g.stroke()}}
// كابشن المعلّق + تشغيل المشاهد
function cap(t,VO){g.save();g.fillStyle=lin(0,1170,0,1920,'rgba(8,6,22,0)','rgba(8,6,22,.74)','rgba(8,6,22,.78)','rgba(8,6,22,.86)');g.fillRect(0,1170,1080,750);g.restore();VO.forEach(([a,b,x,y],i)=>{const e=Math.min(b+.5,VO[i+1]?VO[i+1][0]-.06:99);const L=i==VO.length-1;if(t<a-.05||(t>e&&!L))return;const p=ss(t,a-.05,a+.15)*(L?1:1-ss(t,e-.15,e));g.save();g.globalAlpha=p;const en=tx(x,540,L?1234:y?1262:1305,74,WH,{mw:880});if(y)tx(y,540,en+40,74,'#FFD84A',{mw:880});g.restore()});if(window.GT0)cyx('GTECH MASR',540,1532,46,'#B9C4E8',{p:t-GT0})}
function run(C,SC,VO,DUR){scene=t=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';let i=0;C.forEach((c,j)=>{if(t>=c)i=j+1});SC[i](t);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 // نقلة: دايرة بتفتح
 C.forEach((c,j)=>{const p=(t-c)/.34;if(p>=0&&p<1){const r=1250*Eio(p);g.save();g.beginPath();g.rect(-50,-50,1200,2050);g.arc(540,720,r,0,TAU,true);g.clip();SC[j](c-.001);g.setTransform(1,0,0,1,0,0);g.restore();g.strokeStyle='#fff';g.globalAlpha=.9*(1-p);g.lineWidth=26*(1-p)+4;g.beginPath();g.arc(540,720,r,0,TAU);g.stroke();g.globalAlpha=1}});
 cap(t,VO);g.globalAlpha=1};film({dur:DUR,cuts:C,wc:[],sc:[],sfx:[]});META.vo=VO}
const pop=(t,a,d=.4)=>t<a?0:Eb(cl((t-a)/d));
const Z=(x,y,k,f,r=0)=>{if(k>.001)at(x,y,k,f,r)};
const sway=(t,w=2,a=6)=>a*sin(t*w);
// لوحة رقم: صندوق بعنوان صغير ورقم كبير
function plate(x,y,w,h,c,s,z,ink=WH,o={}){shd(34,16,()=>box(x-w/2,y-h/2,w,h,o.r||44,c));log('C','p'+s+x+y,x-w/2,y-h/2,x+w/2,y+h/2);cyx(s,x,y,z,ink,{mw:w-70,...o})}
const stars=(t,n,h=900)=>{for(let i=0;i<n;i++){g.globalAlpha=.3+.6*Math.abs(sin(t*1.3+i*2.1));circ(rnd(i)*1080,rnd(i+77)*h,2+3*rnd(i+9),'#fff')}g.globalAlpha=1};
const limb=(p,w,c)=>line(p,w,c);
// رجلين بتمشي: k سرعة الخطوة
function legs(t,y,gap,L,w,c,sh,sp){for(const d of[-1,1]){const a=sp?.75*sin(t*sp+(d>0?Math.PI:0)):0,kx=d*gap+L*.5*sin(a),ky=y+L*.5*cos(a),lift=sp?Math.max(0,sin(t*sp+(d>0?Math.PI:0)+1.2))*.9:0,fx=kx+L*.5*sin(a-lift),fy=ky+L*.5*cos(a-lift);limb([[d*gap,y],[kx,ky],[fx,fy]],w,c);g.fillStyle=sh;g.beginPath();g.roundRect(fx-w*.55,fy-w*.35,w*1.9,w*.95,w*.45);g.fill()}}
const key=(x,y,w,s,dn=0,c='#F4F6FC')=>at(x,y+14*dn,1,()=>{box(-w/2,-62+20-14*dn,w,140,30,'#5A6483');gb(-w/2,-70,w,130,30,c,'#C9D1E6');cyx(s,0,-6,s.length>3?44:54,'#141B34',{mw:w-34});log('C','k'+s,-w/2,-70,w/2,60)});
