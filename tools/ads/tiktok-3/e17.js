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

const tag=(s,x,y,z,bg,ink,r)=>{const m=met(s,z),A=m.actualBoundingBoxAscent,w=m.width+z*.9,h=A+z*.72;g.save();g.translate(x,y);g.rotate(r);g.shadowColor='rgba(14,19,48,.35)';g.shadowBlur=30;g.shadowOffsetY=14;box(-w/2,-h/2,w,h,h*.3,bg);g.shadowColor='transparent';met(s,z);g.textAlign='center';g.fillStyle=ink;g.fillText(s,0,A/2);g.restore();return w};
window.frame=()=>{g.setTransform(1,0,0,1,0,0);bgc(YE);rays(540,1010,'#FFB000',.11);
 const R=g.createRadialGradient(540,1010,50,540,1010,640);R.addColorStop(0,'rgba(255,255,255,.75)');R.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=R;g.fillRect(0,0,1080,1920);
 // العنوان: حبر محسوب
 tx('3 حاجات',540,276,150,HR,{p:9});tx('أرخص من برّه',540,440,190,DP,{p:9,mw:940});
 shp('r1',352,1062,780,{r:-.08});shp('mp',842,950,500,{r:.15});shp('pad',778,1352,248,{r:-.07});
 tag('280',880,1190,84,HR,WH,.05);tag('299',880,1530,84,HR,WH,-.05);
 tag('2,499',352,1500,176,DP,YE,-.05);
 g.save();g.translate(352,1500);g.rotate(-.05);tag('3,988',-130,-140,78,WH,DP,0);line([[-238,-128],[-24,-152]],12,HR);g.restore();
 out.drawImage(buf,0,0)};
window.META={dur:1,cuts:[],sfx:[]};boot(['r1','r4','r3','mp','pad']);
