# مزيكا ومؤثرات فيلم «محاكمة البطء». بتطلع نسختين: كاملة، ونسخة مستنية صوت الراوي (بتوطى في مكان كل جملة)
import json,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
M=json.load(open('meta15.json'));SR=48000;D=M['dur'];N=int(SR*(D+2));rng=np.random.default_rng(15);C=M['cuts'];VO=M['vo']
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

Q=.5 # 120 BPM
def pizz(m,d=.55):t=T(d);w=mt(m);return (np.sin(2*np.pi*w*t)+.55*np.sin(4*np.pi*w*t)*np.exp(-t*9)+.3*np.sin(6*np.pi*w*t)*np.exp(-t*16)+.25*f('lowpass',2600,nz(t))*np.exp(-t*90))*np.exp(-t*8.5)*np.minimum(1,t*400)
def tuba(m,d=.42):t=T(d);w=mt(m);return f('lowpass',620,2*((w*t)%1)-1+.6*np.sin(2*np.pi*w*t))*ad(t,d,.02,.12)
def bsn(m,d=.3):t=T(d);w=mt(m);return f('bandpass',[180,1500],np.sign(np.sin(2*np.pi*w*t)+.35))*ad(t,d,.02,.09)
def strn(m,d,a=.08,r=.3):
    t=T(d);w=mt(m);x=sum(2*((w*k*t+rng.random()+.0025*np.sin(2*np.pi*5.4*t)*w/200)%1)-1 for k in(1,1.004,.996))/3;return f('lowpass',2700,x)*ad(t,d,a,r)
def timp(m,g=1):t=T(1.3);w=mt(m);return np.sin(2*np.pi*(w*t+1.4*(1-np.exp(-t*20))))*np.exp(-t*3.6)+.2*f('lowpass',900,nz(t))*np.exp(-t*30)
def brush():t=T(.13);return f('bandpass',[2500,9000],nz(t))*np.exp(-t*30)
def trem(m,d,g0=.2,g1=1.):t=T(d);return strn(m,d,.05,.12)*(.55+.45*np.sin(2*np.pi*11*t))*np.linspace(g0,g1,len(t))
# التيمة: لا صغير، ماشية على طراطيف صوابعها
CH=[(45,(57,60,64)),(40,(56,59,64)),(41,(57,60,65)),(40,(56,59,62))]
MEL=[[69,0,72,0,76,75,76,0],[74,0,71,0,68,0,64,0],[65,0,69,0,72,71,72,0],[71,68,64,0,68,0,0,0]]
def walk(t0,t1,lv=1.,mel=1,dr=1,tr=0,k0=0):
    k=k0;t=t0
    while t<t1-.05:
        r,c=CH[k%4];k+=1
        for i in range(8):
            a=t+i*Q/2
            if a>=t1-.05:break
            if i in(0,4):add(mu,a,tuba(r-12+tr if i==0 else r-5+tr),.30*lv)
            if i in(2,6):
                for m in c:add(mu,a,pizz(m+tr,.35),.10*lv,(m-60)/14)
            if dr and i%2==0:add(mu,a,brush(),.07*lv if i%4 else .035*lv,.3)
            m=MEL[(k-1)%4][i]
            if mel and m:add(mu,a,pizz(m+tr),.21*lv,-.25);add(mu,a,bsn(m-12+tr),.05*lv,.25)
        t+=2
def chord(t,ms,d,g=.12):
    for i,m in enumerate(ms):add(mu,t,strn(m,d,.01,.5),g,(i-(len(ms)-1)/2)/3)
def sting(t,g=1):chord(t,(45,51,57,60,66),1.1,.15*g);add(mu,t,timp(33),.6*g)
# الافتتاح: طبل وكورد كبير
for i in range(5):add(mu,.02+i*.08,timp(33),.12+.03*i)
add(mu,.45,timp(33),.8);chord(.45,(33,45,52,57,60,64),1.5,.13);walk(2.1,C[0]-.1,.9,1,0)
# الادعاء: كل حاجة ماشية وساعة بتتك
walk(C[0],10.,1.,1,1,2);sting(10.1,.8)
# المتهم
for i,m in enumerate((76,72,69)):add(mu,11.1+i*.3,strn(m,.5,.03,.25),.11)
walk(13.1,17.4,.85,1,1,-3);add(mu,17.6,timp(33),.35)
walk(C[2],C[4]-.1,.8,1,1,0,2)
walk(C[4],C[5]-.1,1.05,1,1,5);add(mu,29.7,bell(81),.22);add(mu,29.85,bell(88),.18)
# الكابل: توتر
for m in(45,52,57):add(mu,C[5],trem(m,3.8,.4,.9),.10)
for i,m in enumerate((69,68,66,65,63,62)):add(mu,34.6+i*.5,pizz(m-12,.6),.22,.3*(-1)**i)
add(mu,C[6],timp(33),.5)
for m in(33,45,51):add(mu,C[6],trem(m,2.8,.3,1.),.14)
# الأشعة
for m in(45,52,59,64):add(mu,C[7],pad(m,2.4,1800,.2,.4),.10)
for i in range(10):add(mu,40.9+i*.24,pizz(69+[0,3,6,9][i%4]+i//4,.3),.12,(-1)**i*.5)
sting(42.95,1.);sting(46.8,.9)
for m in(40,45,51):add(mu,43.6,trem(m,3.1,.25,.6),.07)
# الكابل الغلبان: كمنجة حزينة
for t,m,d in((47.9,76,.9),(48.8,74,.5),(49.3,72,.9),(50.2,71,1.1)):add(mu,t,strn(m,d,.1,.35),.17,-.2)
for m in(45,57,60):add(mu,47.9,strn(m,3.3,.3,.6),.05,.2)
# الحكم
add(mu,51.8,timp(33),.7)
for m in(40,52,56,59,64):add(mu,51.9,trem(m,2.3,.25,1.),.09)
add(mu,54.3,timp(33),.9);chord(54.35,(45,57,61,64,69,73),1.4,.14)
MJ=[(45,(57,61,64),(69,73,76,73,81,0,76,0)),(50,(57,62,66),(78,76,74,69,78,0,74,0)),(40,(56,59,64),(76,74,71,68,76,0,71,0)),(45,(57,61,64),(73,76,81,0,85,0,81,0))]
def happy(t0,t1,lv=1.,k=0):
    t=t0
    while t<t1-.05:
        r,c,m_=MJ[k%4];k+=1
        for i in range(8):
            a=t+i*Q/2
            if a>=t1-.05:break
            if i%2==0:add(mu,a,tuba(r-12 if i%4==0 else r-5),.28*lv);add(mu,a,kick(),.34*lv)
            else:
                for m in c:add(mu,a,pizz(m,.3),.10*lv,(m-61)/12)
                add(mu,a,brush(),.09*lv,.3)
            if i%4==2:add(mu,a,clap(),.12*lv)
            if m_[i]:add(mu,a,pizz(m_[i]),.19*lv,-.2);add(mu,a,strn(m_[i]-12,.22,.02,.1),.06*lv,.2)
        t+=2
happy(54.8,C[12]-.15,1.)
# السؤال والبصّة: هدوء، تكتكة، وبعدين الخبطة
for m in(45,52):add(mu,C[12],trem(m,3.5,.2,.7),.10)
for i in range(5):add(mu,64.1+i*.7,pizz(57-i,.6),.18)
add(mu,67.6,timp(33),.35)
for m in(33,40,46):add(mu,67.6,trem(m,1.55,.2,1.),.12)
sting(69.2,1.25);chord(69.2,(33,45,57,63,69,72),1.8,.10)
# الختام
happy(72.5,76.6,.8);
for i,m in enumerate((64,69,73,76)):add(mu,76.6+i*.12,pizz(m,.8),.2)
chord(77.1,(45,57,61,64,69),1.7,.11);add(mu,77.1,timp(33),.6)
# ===== المؤثرات
def air(d,lo=300,hi=3000,p=2.):t=T(d);return f('bandpass',[lo,hi],nz(t))*np.sin(np.pi*(t/d)**p)**2
def voi(fr,d=.16,b=.3):t=T(d);return np.sin(2*np.pi*np.cumsum(fr*(1+b*t/d))/SR)*np.sin(np.pi*t/d)**.6
def tick(p=1.):t=T(.05);return f('bandpass',[1800,7000],nz(t))*np.exp(-t*170)+.6*np.sin(2*np.pi*1500*p*t)*np.exp(-t*120)
def rise(d):t=T(d);u=t/d;return .5*f('bandpass',[700,7000],nz(t))*u**2.4+.25*np.sin(2*np.pi*np.cumsum(180*2**(2.4*u))/SR)*u**2*np.minimum(1,(d-t)*60)
def gav():t=T(.4);return .9*np.sin(2*np.pi*210*t)*np.exp(-t*26)+.6*np.sin(2*np.pi*545*t)*np.exp(-t*42)+.8*f('bandpass',[600,4200],nz(t))*np.exp(-t*110)+.5*np.sin(2*np.pi*92*t)*np.exp(-t*14)
def clang():t=T(1.1);return sum(np.sin(2*np.pi*w*t)*np.exp(-t*q)*a for w,q,a in((410,5,.6),(873,6,.5),(1387,8,.4),(2210,11,.3)))+.5*f('highpass',1500,nz(t))*np.exp(-t*60)
def gasp():t=T(.75);u=t/.75;return (f('bandpass',[700,2600],nz(t))+.6*f('bandpass',[1500,4200],nz(t)))*np.sin(np.pi*u**.6)**1.5
def murm(d):
    t=T(d);x=np.zeros(len(t))
    for fr in(260,340,430,560,700):x+=f('bandpass',[fr*.85,fr*1.15],nz(t))*(.5+.5*np.sin(2*np.pi*rng.uniform(2.2,4.5)*t+rng.random()*6))
    return x*ad(t,d,.3,.5)
def chat(d,n,lo,hi):
    x=np.zeros(int(SR*(d+.2)))
    for i in range(n):y=clap()*rng.uniform(.4,1);a=int(rng.uniform(lo,hi)*d*SR);x[a:a+len(y)]+=y[:len(x)-a]
    return x*np.minimum(1,(np.arange(len(x))[::-1]/SR)/1.2)
S=lambda t,x,g=1,p=0:add(sf,t,x,g,p)
for t,g_ in((.45,1.),(.8,.7),(1.95,.6),(51.8,1.),(54.3,1.1)):S(t,gav(),g_)
S(.02,murm(1.),.55);S(1.3,murm(1.2),.25);S(5.55,air(.5,300,4000),.35)
[S(6.75+i*.105,tick(.9+.012*i),.26,.25*(-1)**i) for i in range(25)];S(9.35,bell(88,1.),.22);S(10.05,gasp(),.7,-.3);S(10.12,gasp(),.5,.35)
S(10.95,clang(),.45);S(12.2,voi(330,.3,-.35),.12);S(17.45,air(.5,300,4000),.3);S(19.8,air(.4,400,5000),.28)
[S(20.4+.5*i,voi(880+60*i,.09,.4),.12,.4) for i in range(4)]
S(22.8,air(.5,300,4000),.3);S(23.1,gav(),.3);S(26.7,voi(520,.14,.6),.3);S(29.7,voi(980,.12,.4),.25)
S(31.,air(.5,300,4000),.3);[S(33.3+i*.12,voi(500+i*70,.09,.3),.16) for i in range(6)];[S(35.+i*.42,voi(1300,.06,-.3),.09,.4*(-1)**i) for i in range(7)]
S(37.9,air(.5,300,4000),.3);S(40.6,air(.5,600,7000),.35);t=T(1.9);S(41.1,np.sin(2*np.pi*np.cumsum(420+760*t/1.9+18*np.sin(2*np.pi*22*t))/SR)*ad(t,1.9,.1,.1)+.35*f('bandpass',[2500,7000],nz(t))*ad(t,1.9,.1,.1),.20)
S(42.9,voi(700,.14,.5),.25);S(43.4,voi(940,.14,.5),.25);S(45.,gav(),.55);S(46.8,gasp(),.75,-.35);S(46.87,gasp(),.6,.35)
S(47.7,air(.6,300,3000),.3);t=T(.18);S(47.85,f('highpass',1500,nz(t))*np.exp(-t*90)+np.sin(2*np.pi*160*t)*np.exp(-t*30),.5)
S(51.4,air(.4,300,4000),.25);t=T(.9);S(54.65,f('bandpass',[300,2400],nz(t))*(.5+.5*np.sign(np.sin(2*np.pi*24*t)))*ad(t,.9,.03,.1),.4);S(55.5,clang(),.35)
S(54.6,chat(3.1,150,0,.85),.36,-.3);S(54.6,chat(3.1,150,0,.85),.36,.3);[S(54.65+i*.16,voi(900+200*(i%3),.1,.8),.10,.6*(-1)**i) for i in range(9)]
S(57.5,air(.4,400,5000),.25);[S(58.75+i*.09,tick(1.+.02*i),.18,.3*(-1)**i) for i in range(39)];S(62.4,bell(81,1.4),.3);S(62.5,bell(88,1.4),.22)
S(63.6,air(.5,300,4000),.3);S(67.6,voi(240,.35,.5),.25);[S(67.9+i*.32,tick(.6),.3) for i in range(4)];S(69.05,air(.3,500,7000),.5);S(69.2,gav(),.7);S(69.35,gasp(),.45,.2)
S(72.,air(.9,200,2600,1.),.6);S(72.8,voi(520,.14,.6),.22);S(73.3,voi(620,.14,.6),.25);S(74.,voi(820,.14,.6),.25);S(77.1,gav(),.6)
ir=T(2.2);ir=np.stack([f('lowpass',5600,nz(ir))*np.exp(-ir*2.7) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
wet=lambda b:np.stack([fftconvolve(b[:,c],ir[:,c])[:N] for c in(0,1)],1)
mu=mu+.32*wet(mu);sf=sf+.3*wet(sf)
ax=np.arange(N)/SR
e=np.abs(sf).max(1);e=np.maximum(f('lowpass',7,e,1),0);mu*= (1/(1+1.1*np.clip(e/np.percentile(e,99),0,1)))[:,None]
mix=mu/np.sqrt((mu**2).mean())*.10+sf*.30
mix=np.stack([f('highpass',32,mix[:,c]) for c in(0,1)],1);end=np.interp(ax,[0,D-1.2,D,D+2],[1,1,0,0]);mix=np.tanh(mix*1.15)*end[:,None];mix=mix[:int(D*SR)]
z=lambda n,x:wavfile.write(n,SR,(np.clip(x,-1,1)*32767).astype(np.int16))
z('mix15.wav',mix/np.abs(mix).max()*.89)
# نسخة الراوي: ناقص 11 ديسيبل طول الجملة
g=np.ones(len(mix));a2=ax[:len(mix)]
for a,b,*_ in VO:g=np.minimum(g,np.interp(a2,[a-.35,a-.05,b+.15,b+.7],[1,.28,.28,1]))
z('bed15.wav',mix/np.abs(mix).max()*.89*g[:,None])
