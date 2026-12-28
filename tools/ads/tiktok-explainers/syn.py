# مزيكا ومؤثرات فيلم «محاكمة البطء». بتطلع نسختين: كاملة، ونسخة مستنية صوت الراوي (بتوطى في مكان كل جملة)
import sys,json,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
EP=int(sys.argv[1]);M=json.load(open(f'meta{EP}.json'));SR=48000;D=M['dur'];N=int(SR*(D+2));rng=np.random.default_rng(EP);C=M['cuts'];VO=M['vo']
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
