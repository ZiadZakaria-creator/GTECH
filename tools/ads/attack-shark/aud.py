# صوت الفيلم: python3 aud.py ← mixS (بالأغنية + مية خفيفة) و mixN (مزيكا أصلية من غير الأغنية)
import numpy as np,subprocess
from scipy.signal import butter,sosfilt
SR=48000;Q=60/112;LEN=68;D=LEN*Q;N=int(SR*D);rng=np.random.default_rng(7)
T=lambda d:np.arange(int(SR*d))/SR;f=lambda k,fc,x,o=2:sosfilt(butter(o,fc,k,fs=SR,output='sos'),x);nz=lambda t:rng.normal(size=len(t));mt=lambda m:440*2**((m-69)/12)
sf=np.zeros((N,2));mu=np.zeros((N,2))
def add(b,t,x,g=1.,p=0.):
    i=int(round(t*SR));
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];b[i:i+len(x),0]+=x*g*np.cos((p+1)*np.pi/4)*1.414;b[i:i+len(x),1]+=x*g*np.sin((p+1)*np.pi/4)*1.414
B=lambda b:b*Q
# مية ومؤثرات
def whoosh(d=.62):t=T(d);u=t/d;n=nz(t);return (f('lowpass',900,n)*1.3+f('bandpass',[900,4500],n)*.5*u)*np.sin(np.pi*u**1.4)**2
def splash(d=.55):t=T(d);return f('bandpass',[500,7000],nz(t))*np.exp(-t*9)*np.minimum(1,t*300)+.9*np.sin(2*np.pi*(70*t+2*(1-np.exp(-t*25))))*np.exp(-t*12)
def bub(p=1.):t=T(.11);return np.sin(2*np.pi*np.cumsum(380*p+900*p*(t/.11)**1.5)/SR)*np.sin(np.pi*t/.11)**.7
def ping():t=T(2.2);return (np.sin(2*np.pi*988*t)+.25*np.sin(2*np.pi*1976*t)*np.exp(-t*6))*np.exp(-t*2.6)*np.minimum(1,t*200)
def deep():t=T(1.5);return np.sin(2*np.pi*(46*t+1.6*(1-np.exp(-t*9))))*np.exp(-t*2.6)*np.minimum(1,t*90)+.35*f('lowpass',260,nz(t))*np.exp(-t*3)
t=T(B(8));am=f('lowpass',420,nz(t))*(.6+.4*np.sin(2*np.pi*.35*t))*np.minimum(1,t/.4)*np.minimum(1,(B(8)-t)/.25);add(sf,0,am,.35)
for b,g in((0,.16),(4,.2)):add(sf,B(b),ping(),g);add(sf,B(b)+.33,ping(),g*.33,.6);add(sf,B(b)+.66,ping(),g*.14,-.6)
for b in(0,2,4,5,6,7):add(sf,B(b),deep(),.3+.03*b)
for b,p in((3.8,-.6),(4.3,.1),(4.8,.6)):add(sf,B(b),whoosh(.8),.14,p)
t=T(B(1.6));u=t/t[-1];add(sf,B(6.4),f('bandpass',[500,6000],nz(t))*u**2.5,.22)
for i,b in enumerate((8,9,9.5,10.5)):add(sf,B(b),splash(),.34,(-.5,.5,-.2,.2)[i])
for b in(16,24,32,40,48,60):add(sf,B(b)-.33,whoosh(),.3);[add(sf,B(b)-.2+.06*j,bub(rng.uniform(.8,1.7)),.07,rng.uniform(-.7,.7)) for j in range(6)]
for s in(16,24,32,40):
    for j,d in enumerate((1.5,3.5,5)):add(sf,B(s+d),bub(1+.18*j),.17,.1)
for j,b in enumerate((49,50.5,52,53)):add(sf,B(b)+.2,bub(1+.15*j),.17,(-.4,.4,-.4,.4)[j]);add(sf,B(b)-.05,whoosh(.4),.12)
t=T(.9);add(sf,B(41.5),np.sin(2*np.pi*np.cumsum(1400*np.exp(-t*3)+300)/SR)*np.exp(-t*4)*np.minimum(1,t*400),.1)
for b in(60.3,61,61.5,62.5,63.5):add(sf,B(b),bub(1.2),.11)
# مزيكا أصلية: نفس السرعة وضربات الدخول، لحن من عندنا
def kick():t=T(.42);return np.sin(2*np.pi*(46*t+3.2*(1-np.exp(-t*32))))*np.exp(-t*7)
def bass(m,d):t=T(d);w=mt(m);return np.tanh(2*np.sin(2*np.pi*(w*t+.6*(1-np.exp(-t*40)))))*np.exp(-t*1.1)*np.minimum(1,t*300)*np.minimum(1,(d-t)/.05)
def clap():t=T(.26);n=f('bandpass',[900,6000],nz(t));return n*(np.exp(-t*22)+.5*np.exp(-np.maximum(0,t-.013)*50)*(t>.013))
def hat():t=T(.05);return f('highpass',8000,nz(t))*np.exp(-t*80)
def pl(m,d=.6):t=T(d);w=mt(m);return (np.sin(2*np.pi*w*t+1.8*np.exp(-t*12)*np.sin(2*np.pi*2*w*t))+.3*np.sin(2*np.pi*3*w*t)*np.exp(-t*14))*np.exp(-t*6)*np.minimum(1,t*500)
def pad(m,d):t=T(d);w=mt(m);x=sum(2*((w*k*t+rng.random())%1)-1 for k in(1,1.005,.995))/3;return f('lowpass',900,x)*np.minimum(1,t/.5)*np.minimum(1,(d-t)/.5)
for m in(50,57,62,65):add(mu,0,pad(m,B(8)),.07,(m-58)/12)
R=[38,38,34,36];MEL=[[(0,74),(.5,77),(1.5,74),(2.5,72),(3,70),(3.5,69)],[(0,74),(1.5,77),(2,79),(3,77),(3.5,74)],[(0,70),(.5,74),(1.5,77),(2.5,74),(3.5,70)],[(0,72),(1.5,76),(2.5,79),(3,76),(3.5,72)]]
for k in range(15):
    s=8+4*k;r=R[k%4];last=k==14
    for b in(0,1.5):add(mu,B(s+b),kick(),.8);add(mu,B(s+b),bass(r,B(1.35 if b==0 else 2.3)),.3)
    for b in(1,2.5,3.5):add(mu,B(s+b),clap(),.42)
    for i in range(16):
        if k>1 and i%2==0 or i in(7,15):add(mu,B(s+i/4),hat(),.12 if i%4 else .18,.3)
    if k>=2:
        for b,m in MEL[k%4]:add(mu,B(s+b),pl(m),.2,-.2);k%4>1 and add(mu,B(s+b),pl(m+12,.35),.06,.35)
        for m in(r+24,r+31):add(mu,B(s),pad(m,B(4)),.05,(m-65)/10)
# الأغنية: من 8.961 - 8 عدّات، والحتة الهادية متعلّية سنة
raw=subprocess.run(['ffmpeg','-v','error','-i','song/full.mp3','-ac','2','-ar','48000','-f','f64le','-'],capture_output=True,check=True).stdout
x=np.frombuffer(raw,np.float64).reshape(-1,2);a=int((8.961-B(8))*SR);so=x[a:a+N].copy();tt=np.arange(N)/SR
so*=(10**(np.interp(tt,[0,B(7.3),B(7.9)],[10,10,0])/20))[:,None]
fade=np.minimum(1,tt/.25)*np.interp(tt,[0,D-.9,D-.05,D],[1,1,0,0])**1.3
def wr(n,y):
    y=y*fade[:,None];p=1;print('peak',round(abs(y).max(),2));subprocess.run(['ffmpeg','-v','error','-y','-f','f64le','-ar','48000','-ac','2','-i','-','-c:a','pcm_f32le',n],input=(y/1.6).tobytes(),check=True);print(n,round(p,2))
duck=np.interp(tt,[0,B(7.9),B(8)],[1,1,.55])[:,None]
wr('mixS.wav',so+sf*duck*.9);wr('mixN.wav',mu*1.15+sf*np.interp(tt,[0,B(7.9),B(8)],[.62,.62,.75])[:,None])
