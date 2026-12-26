import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;DUR=44*.48;B=.48;S=B/4;N=int(SR*(DUR+1));rng=np.random.default_rng(5);T=lambda d:np.arange(int(SR*d))/SR
bus={k:np.zeros((N,2)) for k in('dr','bass','ch','ld','fx','sf')}
def add(b,t,x,g=1.,pan=0.):
    i=int(round(t*SR))
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];bus[b][i:i+len(x),0]+=x*g*np.cos((pan+1)*np.pi/4)*1.414;bus[b][i:i+len(x),1]+=x*g*np.sin((pan+1)*np.pi/4)*1.414
f=lambda k,fc,x,o=2:sosfilt(butter(o,fc,k,fs=SR,output='sos'),x);mt=lambda m:440*2**((m-69)/12);nz=lambda t:rng.normal(size=len(t))
saw=lambda w,t,d=0:2*((w*(1+d)*t)%1)-1
def kick():t=T(.34);return np.tanh(2.6*np.sin(2*np.pi*(50*t+5.2*(1-np.exp(-t*42))))*np.exp(-t*9.5))+.35*f('highpass',2600,nz(t))*np.exp(-t*260)
def clap():
    t=T(.26);x=np.zeros(len(t))
    for d in(0,.012,.024):k=int(d*SR);x[k:]+=nz(t[k:])*np.exp(-t[:len(t)-k]*(75 if d<.02 else 17))
    return f('bandpass',[950,6800],x)
def hat(d):t=T(d*3);return f('highpass',7800,nz(t))*np.exp(-t/d*2.2)
def shk():t=T(.09);return f('bandpass',[4200,9500],nz(t))*np.sin(np.pi*np.minimum(1,t/.09))**1.5
def cow(p=1):t=T(.22);return (np.sign(np.sin(2*np.pi*562*p*t))+np.sign(np.sin(2*np.pi*845*p*t)))*.5*np.exp(-t*17)
def bas(m,d):t=T(d);w=mt(m);x=np.sin(2*np.pi*w*t)+.5*f('lowpass',900,saw(w,t))+.25*np.sin(4*np.pi*w*t);return np.tanh(1.6*x)*np.minimum(1,t*300)*np.minimum(1,(d-t)*60)
def org(ms,d):  # أورج هاوس
    t=T(d);x=sum(np.sin(2*np.pi*mt(m)*t)+.55*np.sin(4*np.pi*mt(m)*t)+.35*np.sin(6*np.pi*mt(m)*t)+.12*saw(mt(m),t,.003) for m in ms)/len(ms);return np.tanh(1.2*x)*np.exp(-t*5)*np.minimum(1,t*700)*np.minimum(1,(d-t)*70)
def mar(m,d=.45):t=T(d);w=mt(m);return (np.sin(2*np.pi*w*t)*np.exp(-t*7)+.45*np.sin(2*np.pi*3.95*w*t)*np.exp(-t*24)+.18*np.sin(2*np.pi*9.6*w*t)*np.exp(-t*60))*np.minimum(1,t*900)
def bras(ms,d=.5):
    t=T(d);x=sum(saw(mt(m),t+rng.random()*.01,q) for m in ms for q in(-.005,.004))/len(ms);e=np.exp(-t*6);return (f('lowpass',1500,x)*(1-e)+f('lowpass',5200,x)*e)*np.exp(-t*4)*np.minimum(1,t*250)*np.minimum(1,(d-t)*30)
def whoosh(d):t=T(d);return f('bandpass',[600,5200],nz(t))*np.sin(np.pi*t/d)**2
def rise(d):t=T(d);u=t/d;return f('highpass',900,nz(t))*u**2.4+.25*np.sin(2*np.pi*np.cumsum(220*2**(2*u))/SR)*u**2
def boom():t=T(1.6);return np.tanh(2*np.sin(2*np.pi*(38*t+4*(1-np.exp(-t*13))))*np.exp(-t*2.6))
def thud(p=1):t=T(.18);return np.sin(2*np.pi*(150*p*t+2*(1-np.exp(-t*50))))*np.exp(-t*30)+.6*f('bandpass',[1500,6000],nz(t))*np.exp(-t*150)
def pop(p):t=T(.13);return np.sin(2*np.pi*np.cumsum(480*p*(1+1.1*np.minimum(1,t/.05)))/SR)*np.exp(-t*26)
def cash():t=T(.9);return sum(np.sin(2*np.pi*q*t)*np.exp(-t*e)*a for q,e,a in((2093,6,.5),(2637,7,.4),(3136,8,.4),(4186,11,.25)))+.5*f('highpass',5000,nz(t))*np.exp(-t*60)
def click():t=T(.05);return f('bandpass',[1800,8000],nz(t))*np.exp(-t*130)+.6*np.sin(2*np.pi*1100*t)*np.exp(-t*100)
K=[]
def kk(t,g=1.):add('dr',t,kick(),g);K.append(t)
CH=[(40,(64,67,71,74)),(36,(64,67,72,76)),(43,(62,67,71,74)),(38,(62,66,69,74))]
RIFF=[(0,76),(1.5,79),(2.5,76),(3,74),(4,71),(5.5,74),(6.5,76),(8,79),(9.5,81),(10.5,79),(11,76),(12,74),(13.5,71),(14.5,74)]
def groove(b0,n,lv=1.,ld=1,fill=1):  # b0 بالبيت، n عدد البيتات
    for q in range(n*4):
        t=(b0+q/4)*B;s=q%16;r,c=CH[int((b0+q/4)//4)%4]
        if q%4==0:kk(t,lv)
        if s in(4,12):add('dr',t,clap(),.62*lv)
        add('dr',t,hat(.06) if q%4==2 else shk(),(.30 if q%4==2 else .20)*lv,.25*(-1)**q)
        if s in(3,6,10,13):add('dr',t,cow(1 if s in(3,10) else .75),.10*lv,.45)
        if s in(2,3,6,7,10,11,14):add('bass',t,bas(r-(12 if r>40 else 0)+(12 if s in(3,11) else 0),S*.95),.75*lv)
        if s in(3,6,9,14):add('ch',t,org(c,.26),.62*lv,-.2)
    if ld:
        for bar in range(n//4+1):
            for x,m in RIFF:
                if bar*4+x/4<n:add('ld',(b0+bar*4+x/4)*B,mar(m),.55*ld,.25*(-1)**int(x))
    if fill:
        for j in range(4):add('dr',(b0+n)*B-(4-j)*S/2,clap(),.18+.08*j,(-1)**j*.4)
def hit(t,c=0,g=1.):kk(t,1.15*g);add('fx',t,boom(),.7*g);add('ch',t,bras(CH[c][1],.55),.9*g)
# 0-8 جهاز واحد ← 10 أجهزة
hit(0,0,.8);groove(0,4,.8,.8);add('sf',2*B,pop(1.2),.8);add('ld',2*B,mar(83),.7);add('fx',4*B-.6,rise(.6),.6)
hit(4*B,1,1.1);groove(4,4,1.,1)
for i,a in enumerate((4,4.5,5,5.25,5.5,6,6.25,6.5,6.75)):add('sf',a*B,thud(1+.07*i),1.0,(-1)**i*.35);add('ld',a*B,mar([76,79,81,83,86,88,91,93,95][i]),.55,(-1)**i*.35)
add('fx',8*B-.45,rise(.45),.7);add('sf',8*B-.24,whoosh(.4),.9)
# 8-20 القطع بتتجمع والسعر بيعد
groove(8,12,1.,.9);hit(8*B,0,.7)
for i,a in enumerate((8.5,10.5,12.5,14.5)):
    add('sf',a*B-.14,whoosh(.26),.9,(-1)**i*.6);add('sf',a*B,thud(.8),1.4);add('ch',a*B,bras([x+[0,2,4,7][i] for x in(64,67,71)],.4),.6)
    for j in range(6):add('sf',a*B+j*.05,click(),.38,.2)
add('fx',16.5*B-.5,rise(.5),.7);hit(16.5*B,2,1.);add('sf',16.5*B,cash(),.9);[add('ld',16.5*B+j*.06,mar(m,.7),.7,-.3+.2*j) for j,m in enumerate((79,83,86,91))]
add('fx',20*B-.45,rise(.45),.7);add('sf',20*B-.24,whoosh(.4),.9)
# 20-32 الصفحة الحقيقية
groove(20,12,.95,.8);hit(20*B,3,.7)
for i in range(1,6):a=(20+1.5+i*.5)*B;add('sf',a,click(),1.3);add('ld',a,mar(74+[0,2,5,7,9,12][i]),.75)
add('sf',26*B-.05,whoosh(.3),.7)
for a,d in((27.2,.5),(29,.5)):add('sf',a*B,whoosh(d),.45)
add('sf',31*B,click(),1.6);add('sf',31*B,thud(1.3),1.2);add('fx',31.05*B,rise(.42),.7);add('sf',31.4*B,whoosh(.4),1.)
# 32-38 القايمة وصلت
groove(32,6,.95,.8);hit(32*B,0,.7);add('sf',32*B+.05,pop(.9),1.1)
for i in range(6):add('sf',(32.5+i*.25)*B,click(),.9,.3)
add('sf',34*B,cash(),.45);add('sf',35*B,pop(1.35),1.2,-.3);[add('ld',35*B+j*.06,mar(m,.6),.6) for j,m in enumerate((76,79,83))]
add('fx',38*B-.45,rise(.45),.8);add('sf',38*B-.24,whoosh(.4),.9)
# 38-44 النهاية
hit(38*B,0,1.1);groove(38,5,1.,1,0)
for i in range(3):add('sf',(38.5+i*.25)*B-.1,whoosh(.22),.7,(-1)**i*.5);add('sf',(38.5+i*.25)*B,thud(.9+.1*i),1.)
add('sf',39.5*B,pop(1.1),1.1);add('sf',39.5*B,cash(),.45);add('sf',40.5*B,pop(1.4),.8)
hit(43*B,0,1.1);[add('ld',43*B+j*.05,mar(m,1.),.8,-.3+.15*j) for j,m in enumerate((76,79,83,88,91))];add('sf',43*B,cash(),.6)
ir=T(1.1);ir=np.stack([f('lowpass',6500,nz(ir))*np.exp(-ir*5.5) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0));snd=bus['ld']*.5+bus['ch']*.4+bus['sf']*.12;wet=np.stack([fftconvolve(snd[:,c],ir[:,c])[:N] for c in(0,1)],1)
sc=np.ones(N)
for t0 in K:i=int(t0*SR);q=T(.2)[:max(0,N-i)];sc[i:i+len(q)]=np.minimum(sc[i:i+len(q)],.25+.75*(q/.2)**.8)
rm={k:float(np.sqrt((v**2).mean()))+1e-9 for k,v in bus.items()};G=dict(dr=.105,bass=.085,ch=.036,ld=.036,fx=.034,sf=.050)
mix=sum(bus[k]*(G[k]/rm[k])*(sc[:,None] if k in('bass','ch') else 1) for k in G)+wet*.022/float(np.sqrt((wet**2).mean()))
mix=np.stack([f('highpass',32,mix[:,c])+.7*f('highpass',1200,mix[:,c],1)+.35*f('highpass',4500,mix[:,c],1) for c in(0,1)],1);mix/=np.percentile(np.abs(mix),99.7);mix=np.tanh(mix*1.05)
z=int(DUR*SR);e=np.ones(N);q=int((DUR-.35)*SR);e[q:z]=np.linspace(1,0,z-q)**1.4;mix=(mix*e[:,None])[:z];mix*=.89/np.abs(mix).max();wavfile.write('mix.wav',SR,(mix*32767).astype(np.int16))
