# مزيكا ومؤثرات فيلم «أنا ضغطة زرار». بتطلع نسختين: كاملة، ونسخة مستنية صوت الراوي (بتوطى في مكان كل جملة)
import json,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
M=json.load(open('meta14.json'));SR=48000;D=M['dur'];N=int(SR*(D+2));rng=np.random.default_rng(14);C=M['cuts'];VO=M['vo']
T=lambda d:np.arange(int(SR*d))/SR;f=lambda k,fc,x,o=2:sosfilt(butter(o,fc,k,fs=SR,output='sos'),x);mt=lambda m:440*2**((m-69)/12);nz=lambda t:rng.normal(size=len(t))
mu=np.zeros((N,2));sf=np.zeros((N,2))
def add(b,t,x,g=1.,p=0.):
    i=int(t*SR);x=x[:max(0,N-i)];b[i:i+len(x),0]+=x*g*np.cos((p+1)*np.pi/4)*1.414;b[i:i+len(x),1]+=x*g*np.sin((p+1)*np.pi/4)*1.414
def ad(t,d,a,r):return np.minimum(1,t/a)*np.minimum(1,np.maximum(0,d-t)/r)
def pad(m,d,br=1400,a=1.2,r=1.2):
    t=T(d);w=mt(m);x=sum((2*((w*k*t+rng.random())%1)-1) for k in(1,1.004,.996))/3;return f('lowpass',br,x)*ad(t,d,a,r)
def bell(m,d=2.4):t=T(d);w=mt(m);return (np.sin(2*np.pi*w*t+.9*np.exp(-t*4)*np.sin(2*np.pi*w*3.01*t))+.25*np.sin(2*np.pi*2*w*t)*np.exp(-t*5))*np.exp(-t*2.1)*np.minimum(1,t*300)
def plk(m,d=.5):t=T(d);w=mt(m);return f('lowpass',3200,2*((w*t)%1)-1)*np.exp(-t*9)*np.minimum(1,t*500)
def sub(m,d):t=T(d);w=mt(m);return np.tanh(1.4*np.sin(2*np.pi*w*t))*ad(t,d,.01,.08)
def kick(g=1):t=T(.4);return np.sin(2*np.pi*(45*t+3*(1-np.exp(-t*34))))*np.exp(-t*8)
def hat():t=T(.05);return f('highpass',8000,nz(t))*np.exp(-t*80)
def clap():t=T(.22);return f('bandpass',[900,5200],nz(t))*np.exp(-t*26)
Q=.6 # 100 BPM
CH=[(38,(62,65,69,72)),(34,(62,65,70,74)),(41,(60,65,69,72)),(36,(60,64,67,74))]
# 0) ضلمة: نبض قلب ونغمة
for m in(38,50,57):
    x=pad(m,7.4,700,1.5,1.4);add(mu,0,x,.20,(m-50)/40)
for t in(.45,1.65,2.85,4.05):add(mu,t,kick(),.55);add(mu,t+.24,kick(),.33)
for t,m in((.15,81),(1.5,77),(2.7,74),(3.9,76)):add(mu,t,bell(m),.16,rng.uniform(-.5,.5))
# 1) جوه السويتش
def bar(t0,k,d,lv,br):
    r,c=CH[k%4]
    for i,m in enumerate(c):add(mu,t0,pad(m,d+.5,br,.25,.5),.085*lv,(i-1.5)/2.2)
    return r,c
t0=7.4;k=0
while t0<C[1]-.3:
    r,c=bar(t0,k,2.4,1,1500);add(mu,t0,sub(r,2.2),.22)
    for i in range(8):add(mu,t0+i*Q/2,plk(c[i%4]+12),.075,.5*(-1)**i)
    t0+=2.4;k+=1
# 2) الباب: ساعة وتكتكة
t0=C[1]
while t0<C[2]-.2:
    r,c=bar(t0,k,2.4,.9,1100);add(mu,t0,sub(r,1),.2);k+=1
    for i in range(16):add(mu,t0+i*Q/4,hat(),.05 if i%4 else .11,.3*(-1)**i)
    for i in(0,3,6,10,13):add(mu,t0+i*Q/4,plk(c[i%4]+12,.35),.07,-.3)
    t0+=2.4
# 3) النفق: جري
t0=C[2]
while t0<C[3]-.2:
    d=min(2.4,C[3]-t0);r,c=bar(t0,k,d,1.1,2300);k+=1
    for i in range(int(d/(Q/4))):
        a=t0+i*Q/4;add(mu,a,plk(c[i%4]+12+12*((i//4)%2),.3),.095,.6*(-1)**i);add(mu,a,sub(r+(12 if i%4==2 else 0),Q/4*.85),.18)
        if i%4==0:add(mu,a,kick(),.62)
        if i%8==4:add(mu,a,clap(),.12)
        if i%2:add(mu,a,hat(),.09)
    t0+=2.4
# 4) المدينة: سكون وبعدين انفجار
for m in(38,45,50):add(mu,C[3],pad(m,6.3,520,.8,.35),.17)
for t in(29.4,30.6,31.8,33.):add(mu,t,kick(),.42)
HIT=34.9;t0=HIT;q=0
while t0<C[6]-.4:
    d=min(2.4,C[6]-t0);r,c=bar(t0,q,d,1.35,3000);q+=1
    for i in range(int(d/(Q/4))):
        a=t0+i*Q/4
        if i%4==0:add(mu,a,kick(),.7)
        if i%8==4:add(mu,a,clap(),.2)
        if i%2==0:add(mu,a,hat(),.09,.25)
        if i%4==2:add(mu,a,hat(),.11,-.25)
        if i in(0,3,6,8,11,14):add(mu,a,sub(r,Q/4*1.3),.24)
        if i%2==0:add(mu,a,plk(c[(i//2)%4]+12,.5),.085,.5*(-1)**(i//2))
    if q%2==1:
        for i,m in enumerate((74,77,81,79)):add(mu,t0+i*Q,bell(m,1.6),.11,.2)
    t0+=2.4
# 5) العين: كل حاجة بتقف
for m in(50,57,62,65):add(mu,C[6],pad(m,4.6,900,.3,1.2),.10)
for t,m in((57.3,81),(58.5,77),(59.7,74)):add(mu,t,bell(m),.18)
# 6) النهاية
for i,m in enumerate((38,50,57,62,66,69)):add(mu,61.6,pad(m,7.2,1300,1.,2.4),.105,(i-2.5)/4)
for t,m in((62.4,74),(63.6,78),(64.8,81),(65.9,86)):add(mu,t,bell(m,3),.19,.2)
add(mu,65.9,kick(),.6);add(mu,65.9,sub(38,2.4)*np.exp(-T(2.4)*1.1),.26)
# ===== المؤثرات
def click():t=T(.15);return f('highpass',2600,nz(t))*np.exp(-t*380)+.8*np.sin(2*np.pi*3400*t)*np.exp(-t*230)+.7*np.sin(2*np.pi*240*t)*np.exp(-t*60)
def zap():t=T(.7);return f('highpass',3000,nz(t))*np.exp(-t*9)*(rng.random(len(t))>.6)+.6*np.sin(2*np.pi*np.cumsum(1900*np.exp(-t*5)+180)/SR)*np.exp(-t*7)
def air(d,lo=300,hi=3000,p=2.):t=T(d);return f('bandpass',[lo,hi],nz(t))*np.sin(np.pi*(t/d)**p)**2
def boom():t=T(1.6);return np.sin(2*np.pi*(40*t+7*(1-np.exp(-t*12))))*np.exp(-t*2.6)+.35*f('lowpass',900,nz(t))*np.exp(-t*7)
def voi(fr,d=.16,b=.3):t=T(d);return np.sin(2*np.pi*np.cumsum(fr*(1+b*t/d))/SR)*np.sin(np.pi*t/d)**.6
def tick(p=1.):t=T(.05);return f('bandpass',[1800,7000],nz(t))*np.exp(-t*170)+.6*np.sin(2*np.pi*1500*p*t)*np.exp(-t*120)
def rise(d):t=T(d);u=t/d;return .5*f('bandpass',[700,7000],nz(t))*u**2.4+.25*np.sin(2*np.pi*np.cumsum(180*2**(2.4*u))/SR)*u**2*np.minimum(1,(d-t)*60)
def laser():t=T(.5);return np.sin(2*np.pi*np.cumsum(300+1900*np.exp(-t*11))/SR)*np.exp(-t*8)
S=lambda t,x,g=1,p=0:add(sf,t,x,g,p)
S(.12,voi(620),.25);S(.95,voi(700,.1),.12);S(3.0,air(1.6),.35);S(5.24,click(),.9);S(5.3,zap(),.3)
S(6.35,rise(1.0),.5);S(7.35,zap(),.8);S(7.35,boom(),.55);S(8.1,voi(560),.25);S(8.32,voi(760),.22);S(10.6,air(3.,200,1800),.3)
S(13.9,voi(480),.18);[S(14.7+i*.17*(1-.02*i),tick(1+.02*i),.22,.2*(-1)**i) for i in range(20)]
S(18.35,click(),.35);S(18.4,air(1.2,200,2600,.7),.6);S(18.5,voi(660,.12),.2);S(18.66,voi(900,.16),.2);S(20.3,air(1.6,300,5000),.7)
S(21.8,air(7.,250,3800,1.6),.55);S(26.6,rise(2.2),.4);S(28.8,boom(),.3)
S(30.65,voi(420,.14),.3);S(30.85,voi(620,.2,.5),.3);S(33.2,voi(700,.14),.2);S(33.9,rise(1.),.5);S(34.9,boom(),1.);S(34.9,air(2.2,500,7000,.5),.5)
[S(39.3+i*.09,tick(.7+.03*(i%12)),.16,np.sin(i*.6)*.7) for i in range(36)];[S(39.3+i*.75,air(.75,900,5000),.22,(-1)**i*.6) for i in range(5)]
[S(43.25+i*.065,tick(1.2+.02*i),.12) for i in range(34)];S(45.6,voi(990,.2,.1),.22)
S(48.3,air(.6,600,6000),.35);S(48.75,laser(),.45);S(50.2,rise(.5),.2);S(50.6,voi(880,.24,.5),.3);S(53.,air(3.9,250,4500,1.8),.55);S(55.5,rise(1.5),.45);S(57.,boom(),.35)
S(60.45,np.sin(2*np.pi*70*T(.4))*np.exp(-T(.4)*12)*np.minimum(1,T(.4)*60),.8);S(60.4,air(.5,200,1500),.3)
S(61.75,voi(620),.25);S(64.7,voi(700,.12),.2);S(64.88,voi(940,.18),.2);S(66.5,voi(520,.16,.6),.3)
ir=T(2.2);ir=np.stack([f('lowpass',5600,nz(ir))*np.exp(-ir*2.7) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
wet=lambda b:np.stack([fftconvolve(b[:,c],ir[:,c])[:N] for c in(0,1)],1)
mu=mu+.32*wet(mu);sf=sf+.3*wet(sf)
ax=np.arange(N)/SR
e=np.abs(sf).max(1);e=np.maximum(f('lowpass',7,e,1),0);mu*= (1/(1+1.1*np.clip(e/np.percentile(e,99),0,1)))[:,None]
mix=mu/np.sqrt((mu**2).mean())*.10+sf*.30
mix=np.stack([f('highpass',32,mix[:,c]) for c in(0,1)],1);end=np.interp(ax,[0,D-1.2,D,D+2],[1,1,0,0]);mix=np.tanh(mix*1.15)*end[:,None];mix=mix[:int(D*SR)]
z=lambda n,x:wavfile.write(n,SR,(np.clip(x,-1,1)*32767).astype(np.int16))
z('mix14.wav',mix/np.abs(mix).max()*.89)
# نسخة الراوي: ناقص 11 ديسيبل طول الجملة
g=np.ones(len(mix));a2=ax[:len(mix)]
for a,b,*_ in VO:g=np.minimum(g,np.interp(a2,[a-.35,a-.05,b+.15,b+.7],[1,.28,.28,1]))
z('bed14.wav',mix/np.abs(mix).max()*.89*g[:,None])
