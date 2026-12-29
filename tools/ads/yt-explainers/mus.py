import sys,json,re,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
EP=int(sys.argv[1]);M=json.load(open(f'meta{EP-20}.json'));SR=48000;DUR=M['dur'];B=.75;N=int(SR*(DUR+1.5));rng=np.random.default_rng(20+EP);T=lambda d:np.arange(int(SR*d))/SR
bus={k:np.zeros((N,2)) for k in('dr','bass','ch','ld','sf')}
def add(b,t,x,g=1.,pan=0.):
    i=int(round(t*SR));x=x[max(0,-i):];i=max(i,0);x=x[:max(0,N-i)];bus[b][i:i+len(x),0]+=x*g*np.cos((pan+1)*np.pi/4)*1.414;bus[b][i:i+len(x),1]+=x*g*np.sin((pan+1)*np.pi/4)*1.414
f=lambda k,fc,x,o=2:sosfilt(butter(o,fc,k,fs=SR,output='sos'),x);mt=lambda m:440*2**((m-69)/12);nz=lambda t:rng.normal(size=len(t));fade=lambda t,d,a=400,r=60:np.minimum(1,t*a)*np.minimum(1,(d-t)*r)
# آلات هادية: الشرح هو المهم
def kick():t=T(.32);return np.sin(2*np.pi*(46*t+2.*(1-np.exp(-t*30))))*np.exp(-t*10)
def snap():t=T(.16);return .5*f('bandpass',[900,3600],nz(t))*np.exp(-t*42)+.5*np.sin(2*np.pi*410*t)*np.exp(-t*60)
def hat():t=T(.06);return f('highpass',8200,nz(t))*np.exp(-t*75)
def rho(ms,d):
    t=T(d);x=0
    for m in ms:w=mt(m);x=x+np.sin(2*np.pi*w*t+1.1*np.exp(-t*5)*np.sin(2*np.pi*w*2*t))+.12*np.sin(2*np.pi*4*w*t)*np.exp(-t*14)
    return x/len(ms)*(.45*np.exp(-t*1.6)+.55*np.exp(-t*.35))*(1+.08*np.sin(2*np.pi*4.6*t))*fade(t,d,14,5)
def bas(m,d):t=T(d);w=mt(m);return np.tanh(1.5*(np.sin(2*np.pi*w*t)+.25*np.sin(4*np.pi*w*t)))*fade(t,d,90,14)*np.exp(-t*.7)
def plk(m,d=.6):t=T(d);w=mt(m);return (np.sin(2*np.pi*w*t)+.4*np.sin(2*np.pi*3*w*t)*np.exp(-t*20))*np.exp(-t*7)*fade(t,d,900)
def s_click(p=1):  # السويتش الأزرق: تكة حادة وبعدها قاع
    t=T(.16);a=f('highpass',3200,nz(t))*np.exp(-t*420)+.9*np.sin(2*np.pi*4300*p*t)*np.exp(-t*260)+.5*np.sin(2*np.pi*2650*p*t)*np.exp(-t*170);b=np.zeros(len(t));k=int(.024*SR);u=t[:-k];b[k:]=.7*np.sin(2*np.pi*330*u)*np.exp(-u*70)+.5*f('bandpass',[900,4200],nz(u))*np.exp(-u*160);return 1.3*(a+b)
def s_thock(p=1):t=T(.2);return 1.1*np.sin(2*np.pi*(175*p*t+.7*(1-np.exp(-t*60))))*np.exp(-t*34)+.5*f('bandpass',[350,1700],nz(t))*np.exp(-t*95)
def s_tick(p=1):t=T(.05);return f('bandpass',[2200,8000],nz(t))*np.exp(-t*170)+.6*np.sin(2*np.pi*1450*p*t)*np.exp(-t*120)
def s_whoosh(p=1):t=T(.32);return .9*f('bandpass',[500,4200],nz(t))*np.sin(np.pi*t/.32)**2
def s_rise(p=1):t=T(1.);u=t;return .5*f('bandpass',[900,7000],nz(t))*u**2.5+.22*np.sin(2*np.pi*np.cumsum(260*2**(1.6*u))/SR)*u**2*fade(t,1,100,30)
def s_pop(p=1):t=T(.14);return np.sin(2*np.pi*np.cumsum(430*(1+1.1*np.minimum(1,t/.05)))/SR)*np.exp(-t*24)*fade(t,.14,900)
def s_ding(p=1):t=T(1.1);return sum(a*np.sin(2*np.pi*q*t)*np.exp(-t*e) for q,e,a in((1568,5,.5),(2093,6,.45),(3136,9,.2)))*fade(t,1.1,900,10)
def s_warn(p=1):t=T(.34);return .8*np.sin(2*np.pi*np.cumsum(330-150*t/.34)/SR)*(1+.4*np.sin(2*np.pi*28*t))*np.exp(-t*7)*fade(t,.34,400,40)
def s_press(p=1):t=T(1.4);return .35*f('bandpass',[180,900],nz(t))*(t/1.4)**1.2*fade(t,1.4,60,40)
def s_spark(p=1):t=T(.25);return f('highpass',5000,nz(t))*np.exp(-t*30)*(rng.random(len(t))>.7)+.4*np.sin(2*np.pi*2800*t)*np.exp(-t*30)
def s_rub(p=1):t=T(.75);return .8*f('bandpass',[1300,4800],nz(t))*np.sin(np.pi*t/.75)**1.3*(1+.5*np.sin(2*np.pi*47*t))
def s_hum(p=1):t=T(2.2);return .3*(np.sin(2*np.pi*196*t)+.6*np.sin(2*np.pi*294.5*t))*np.sin(np.pi*t/2.2)
def s_horn(p=1):t=T(.36);return .6*np.tanh(1.6*sum(np.sin(2*np.pi*w*t)+.5*np.sin(4*np.pi*w*t)+.3*np.sin(6*np.pi*w*t) for w in(415,523))/2)*fade(t,.36,120,40)
def s_shut(p=1):  # مصراع كاميرا صغير
    t=T(.12);k=int(.045*SR);a=f('bandpass',[1800,7000],nz(t))*np.exp(-t*190);b=np.zeros(len(t));b[k:]=.8*a[:-k];return a+b
def s_bub(p=1):t=T(.3);return .8*np.sin(2*np.pi*np.cumsum(520*p*(1+.35*np.minimum(1,t/.06)))/SR)*np.exp(-t*17)*fade(t,.3,200,30)
def s_bell(p=1):t=T(1.8);return .55*sum(a*np.sin(2*np.pi*q*t)*np.exp(-t*e) for q,e,a in((1046.5,3,.6),(1568,3.6,.45),(2093,6,.15)))*fade(t,1.8,250,8)
def s_low(p=1):t=T(.7);return .8*np.sin(2*np.pi*np.cumsum(300-70*t/.7)/SR)*np.exp(-t*6)*fade(t,.7,150,20)
def s_air(p=1):t=T(1.5);return .55*f('bandpass',[250,1500],nz(t))*np.sin(np.pi*t/1.5)**2
# دوشة ثابتة زي موتور ومكيف: همهمة واطية + هوا
def a_rum():
    t=np.arange(N)/SR;lo=np.cumsum(rng.normal(size=N));lo=f('bandpass',[60,480],lo);lo/=lo.std();air=f('bandpass',[250,1500],rng.normal(size=N));air/=air.std()
    ph=2*np.pi*np.cumsum(86+2.5*np.sin(2*np.pi*.7*t)+1.2*np.sin(2*np.pi*2.3*t))/SR;eng=sum(np.sin(k*ph+k)/k**.7 for k in range(1,9));eng/=eng.std();return (.55*lo+.38*air+.62*eng)*(1+.16*np.sin(2*np.pi*13*t))
# كلام مش مفهوم: نبضات حنجرة بفلاتر حروف متحركة
def a_talk():
    o=np.zeros(N);V=[(730,1090,2440),(270,2290,3010),(300,870,2240),(530,1840,2480),(570,840,2410),(660,1720,2410)]
    for base,off in((128,0.),(205,.33)):
        x=off
        while x<DUR:
            d=rng.uniform(.10,.22);t=T(d);w=base*(1+.22*np.sin(x*2.1)+.06*rng.normal())*(1-.25*t/d*rng.random());ph=np.cumsum(w)/SR;src=2*(ph%1)-1;F=V[rng.integers(6)];y=sum(g*f('bandpass',[q*.9,q*1.1],src) for q,g in zip(F,(1,.6,.3)));y*=np.sin(np.pi*t/d)**.6
            if rng.random()<.4:c=T(.05);y[:len(c)]+=.10*f('bandpass',[2500,7500],nz(c))*np.sin(np.pi*c/.05)
            i=int(x*SR);y=y[:max(0,N-i)];o[i:i+len(y)]+=y;x+=d+rng.choice([.02,.04,.05,.28],p=[.4,.3,.15,.15])
    return o/(o[np.abs(o)>1e-3].std())
PR={25:[(41,(60,64,67,72)),(38,(57,60,65,69)),(34,(58,62,65,69)),(36,(58,62,64,67))],21:[(36,(59,64,67,71)),(33,(60,64,67,71)),(41,(60,64,69,72)),(31,(59,62,65,69))],22:[(38,(60,65,69,72)),(36,(59,64,67,71)),(34,(58,62,65,69)),(33,(60,64,67,69))],23:[(33,(59,60,64,67)),(29,(57,60,64,67)),(36,(59,62,64,67)),(40,(59,62,67,71))],24:[(43,(59,62,66,69)),(40,(59,62,66,71)),(36,(60,64,67,71)),(38,(57,60,64,66))],13:[(38,(60,64,65,69)),(31,(59,64,65,69)),(36,(59,62,64,67)),(33,(60,64,67,71))],1:[(36,(60,64,67,71)),(33,(60,64,67,69)),(38,(60,65,69,72)),(31,(59,65,67,71))],2:[(33,(60,64,67,71)),(29,(60,64,65,69)),(36,(59,64,67,72)),(31,(59,62,67,69))],3:[(38,(60,65,69,72)),(34,(62,65,69,72)),(41,(60,64,69,72)),(36,(60,64,67,70))],4:[(35,(59,62,66,69)),(31,(59,62,66,69)),(38,(57,61,66,69)),(33,(57,61,64,67))],5:[(34,(58,62,65,69)),(31,(58,62,65,70)),(36,(58,63,67,70)),(29,(57,60,63,67))],6:[(40,(59,62,67,69)),(36,(59,64,67,71)),(43,(59,62,66,69)),(38,(57,62,66,69))],7:[(37,(59,64,68,71)),(33,(59,61,64,68)),(40,(59,63,66,71)),(35,(59,63,66,69))],8:[(41,(60,63,68,70)),(37,(60,63,65,68)),(44,(60,63,67,70)),(39,(58,63,65,67))],9:[(33,(60,64,67,71)),(41,(60,64,69,72)),(36,(59,64,67,71)),(43,(59,62,67,69))],12:[(40,(59,64,67,71)),(36,(59,64,67,72)),(43,(59,62,67,71)),(38,(57,62,66,69))],11:[(41,(60,65,68,72)),(36,(58,64,67,72)),(38,(60,65,69,74)),(43,(59,62,67,71))],10:[(38,(60,65,69,72)),(43,(59,65,69,71)),(36,(59,64,67,71)),(45,(60,64,67,72))]}[EP]
nb=int(round(DUR/B));cuts=[c/B for c in M['cuts']];K=[]
for q in range(nb-2):
    t=q*B;sec=(q//32)%3;r,c=PR[((q//4)+(2 if sec==1 else 0))%4];lite=q<2 or (q%32 in(30,31))
    if q%4==0:add('ch',t,rho(c,4*B),1)
    if q%4==2:add('ch',t+B/2,rho(c[1:],1.4*B),.45)
    if not lite:
        if q%4 in(0,2):add('dr',t,kick(),1);K.append(t)
        if q%4==2 and q%8==6:add('dr',t+B/2,kick(),.7);K.append(t+B/2)
        if q%4 in(1,3) and sec!=1:add('dr',t,snap(),.55)
        for s in range(2):add('dr',t+(s+.22*s)*B/2,hat(),.13 if s else .08,.3)
        if q%4==0:add('bass',t,bas(r,1.6*B),1)
        if q%4==2:add('bass',t+B/2,bas(r+(7 if q%8==2 else 12),.9*B),.8)
    if q%8 in(3,6,7):add('ld',t+(B/2 if q%2 else 0),plk(c[(q*3)%4]+12),.5,.35*(-1)**q)
t=(nb-2)*B;r,c=PR[0];add('ch',t,rho(c,2.2*B),1.1);add('bass',t,bas(r,2*B),1);add('dr',t,kick(),1);K.append(t)
for i,m in enumerate(c):add('ld',t+i*.07,plk(m+12,1.),.6)
S0=[]
for t,n,g in M['sfx']:add('sf',t,globals()['s_'+n](1+.03*rng.normal()),g,.12*rng.normal())
ir=T(1.2);ir=np.stack([f('lowpass',5200,nz(ir))*np.exp(-ir*5) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0));snd=bus['ld']*.6+bus['ch']*.25+bus['sf']*.08;wet=np.stack([fftconvolve(snd[:,c],ir[:,c])[:N] for c in(0,1)],1)
sc=np.ones(N)
for t0 in K:i=int(t0*SR);q=T(.22);sc[i:i+len(q)]=np.minimum(sc[i:i+len(q)],.5+.5*(q/.22)**.8)
# المزيكا بتوطى لحظة المؤثر عشان يتسمع
env=np.abs(bus['sf']).max(1);env=np.maximum(f('lowpass',9,env,1),0);duck=1/(1+2.2*np.clip(env/ (np.percentile(env,98)+1e-9),0,1))
nm=lambda k:float(np.sqrt((bus[k]**2).mean()))+1e-9
G=dict(dr=.034,bass=.05,ch=.066,ld=.02);mus=sum(bus[k]*(G[k]/nm(k))*(sc[:,None] if k in('bass','ch') else 1) for k in G)+wet*.018/float(np.sqrt((wet**2).mean()))
ax=np.arange(N)/SR;au=lambda k:np.interp(ax,*zip(*k))[:,None]
lv=np.sqrt(np.maximum(f('lowpass',1.6,(mus**2).mean(1),1),1e-9));mus=mus*np.clip((np.median(lv)/lv)**.6,.35,1.6)[:,None]
mus=np.stack([f('lowpass',6500,mus[:,c],1) for c in(0,1)],1);cr=np.zeros(N)
for i in rng.integers(0,N-400,int(DUR*7)):cr[i:i+90]+=rng.uniform(.2,1)*rng.normal(size=90)*np.exp(-np.arange(90)/18)
mus=mus+(f('bandpass',[900,6000],cr)*.022+f('bandpass',[300,5000],rng.normal(size=N))*.0016)[:,None]
if 'mus' in M:mus=mus*au(M['mus'])
mix=mus*duck[:,None]+bus['sf']*.26
if 'amb' in M:
    for k,g in(('rum',.17),('talk',.15)):mix=mix+(globals()['a_'+k]()*g)[:,None]*au(M['amb'][k])
mix=np.stack([f('highpass',35,mix[:,c]) for c in(0,1)],1);mix=np.tanh(mix/np.percentile(np.abs(mix),99.85)*.95)
z=int(DUR*SR);e=np.ones(N);q=int((DUR-.35)*SR);e[q:z]=np.linspace(1,0,z-q)**1.4;mix=(mix*e[:,None])[:z];mix*=.89/np.abs(mix).max();wavfile.write(f'mix{EP-20}.wav',SR,(mix*32767).astype(np.int16))
