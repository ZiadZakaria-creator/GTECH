# مزيكا ومؤثرات فيلم تيك توك الـ 3 منتجات. 135 BPM بإيقاع مقسوم
import json,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
M=json.load(open('meta16.json'));SR=48000;D=M['dur'];N=int(SR*(D+2));rng=np.random.default_rng(16);C=M['cuts'];VO=M['vo']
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


B=M['B'];ST=[0]+C;sg=lambda f0,d,k:np.sin(2*np.pi*f0*T(d))*np.exp(-T(d)*k)
def dum(g=1):t=T(.34);return np.sin(2*np.pi*(78*t+2.6*(1-np.exp(-t*42))))*np.exp(-t*11)+.25*f('lowpass',1200,nz(t))*np.exp(-t*70)
def tak():t=T(.13);return .8*np.sin(2*np.pi*640*t)*np.exp(-t*42)+.6*np.sin(2*np.pi*1130*t)*np.exp(-t*60)+.7*f('bandpass',[2200,7500],nz(t))*np.exp(-t*60)
def ka():t=T(.07);return .5*np.sin(2*np.pi*900*t)*np.exp(-t*70)+.5*f('bandpass',[3000,9000],nz(t))*np.exp(-t*95)
def bass(m,d):t=T(d);w=mt(m);x=np.sign(np.sin(2*np.pi*w*t))*.45+np.sin(2*np.pi*w*t);return np.tanh(1.5*f('lowpass',420,x))*ad(t,d,.006,.05)
def lead(m,d):
    t=T(d);w=mt(m)*(1+.006*np.sin(2*np.pi*6*t)*np.minimum(1,t*6));ph=np.cumsum(w)/SR;x=2*(ph%1)-1+.6*np.sign(np.sin(2*np.pi*ph));return f('bandpass',[350,3400],x)*ad(t,d,.008,.05)
def stab(t0,ms,d=.32,g=.13):
    for i,m in enumerate(ms):add(mu,t0,pad(m,d,3600,.004,.16),g,(i-1.5)/3)
# مقسوم: دم تك - تك دم - تك -
MQ=[('d',0),('t',1),('t',3),('d',4),('t',6)];GH=[2,5,7]
RT=[29,29,32,27] # فا، فا، صول بيمول العالي، مي بيمول
RIF=[[65,0,68,65,67,0,65,63],[65,0,68,70,68,67,65,0],[68,0,72,68,70,0,68,67],[63,65,67,0,70,68,67,63]]
def groove(b0,b1,bar=0,ld=1,ch=1,dr=1.,k4=1):
    b=b0;k=bar
    while b<b1-.01:
        for e in range(8):
            a=b+e*.5
            if a>=b1-.01:break
            t=a*B
            for n,s in MQ:
                if s==e:add(mu,t,dum() if n=='d' else tak(),(.62 if n=='d' else .30)*dr,0 if n=='d' else .25)
            if e in GH:add(mu,t+.25*B*0,ka(),.13*dr,-.35)
            add(mu,t+.5*B*.5,ka(),.06*dr,.4)
            if k4 and e%2==0:add(mu,t,kick(),.40*dr);
            if e%2:add(mu,t,hat(),.12*dr,.3)
            if e in(2,6):add(mu,t,clap(),.20*dr)
            r=RT[k%4]
            if e in(0,3,4,6,7):add(mu,t,bass(r+(12 if e==7 else 0),B*.46),.30)
            if ch and e in(3,):stab(t,(r+24,r+31,r+36,r+39 if r!=32 else r+40),.3,.085)
            m=RIF[k%4][e]
            if ld and m:add(mu,t,lead(m,B*.44),.115*ld,-.12);add(mu,t,plk(m+12,.25),.05*ld,.3)
        b+=4;k+=1
S=[round(x/B) for x in ST]
# الخطاف: دقات وتوتر، والسعر الجديد بيفتح الإيقاع
for b in(0,1,2):add(mu,b*B,dum(),.7);add(mu,b*B,kick(),.5);add(mu,(b+.5)*B,tak(),.28,.3)
for i in range(8):add(mu,(2+i*.125)*B,ka(),.08+.03*i,(-1)**i*.4)
add(mu,0,pad(41,3*B,900,.02,.05),.14)
stab(3*B,(41,53,60,65),.7,.16);groove(3,8,0,0,0,.8)
groove(8,S[7],0,1,1,1.);groove(S[7],S[8],2,1,1,1.1);groove(S[8],S[10]-.5,0,.8,1,1.)
# «اسمع صوت الكليك»: المزيكا بتقف خالص، وترجع مع «كليك صامت»
b=S[10]+4;stab(b*B,(41,53,60,65),.7,.17);groove(b,S[12],0,.7,1,1.05);groove(S[12],S[13],2,1,1,1.1);groove(S[13],S[15],0,1,1,1.);groove(S[15],S[16],2,1,1,1.1);groove(S[16],S[16]+8,0,1,1,1.)
for i,m in enumerate((65,68,72,77)):add(mu,(S[16]+8)*B+i*.02,bell(m,2.),.16,(i-1.5)/3)
stab((S[16]+8)*B,(29,41,53,60,65),1.,.13);add(mu,(S[16]+8)*B,dum(),.8)
# رول قبل كل كارت سعر
for s in(7,12,15):
    for i in range(8):add(mu,(S[s]-1+i/8)*B,tak(),.07+.03*i,(-1)**i*.3)
# ===== المؤثرات
def whp(d=.3,lo=500,hi=6500):t=T(d);u=t/d;return f('bandpass',[lo,hi],nz(t))*np.sin(np.pi*u**.7)**2
def boom():t=T(.9);return np.sin(2*np.pi*(38*t+4*(1-np.exp(-t*16))))*np.exp(-t*4.5)+.5*f('lowpass',1800,nz(t))*np.exp(-t*26)
def slm():t=T(.6);return 1.1*np.sin(2*np.pi*(50*t+3.4*(1-np.exp(-t*30))))*np.exp(-t*7)+.8*f('bandpass',[500,6000],nz(t))*np.exp(-t*34)
def coin(m=91):t=T(.7);w=mt(m);return (np.sin(2*np.pi*w*t)+.5*np.sin(2*np.pi*w*2.01*t))*np.exp(-t*9)
def pp(a=420,b=980):t=T(.12);fr=a+(b-a)*t/.12;return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.sin(np.pi*t/.12)**.7
def clk(g=1.):t=T(.05);return f('bandpass',[1500,8000],nz(t))*np.exp(-t*160)
def splash():t=T(1.1);return f('bandpass',[350,5200],nz(t))*np.exp(-t*4.2)*np.minimum(1,t*80)+.8*np.sin(2*np.pi*(55*t+3*(1-np.exp(-t*14))))*np.exp(-t*6)
FX={}
for k,t,v in M['sfx']:
    if k=='boom':add(sf,t,boom(),.75*v)
    elif k=='strike':add(sf,t,whp(.2,1500,9000),.42*v);add(sf,t+.12,clk(),.4)
    elif k=='slam':add(sf,max(0,t-.02),slm(),.85*v);add(sf,t+.03,coin(84),.10)
    elif k in('whip','whoosh','drop'):add(sf,t,whp(.32),.34*v,.2)
    elif k=='spin':
        for i in range(4):add(sf,t+i*.32,whp(.28,700,5000),.20,(-1)**i*.6)
    elif k=='hit':add(sf,t,slm(),.42*v)
    elif k=='land':add(sf,t,slm(),.5*v);add(sf,t,tak(),.3)
    elif k=='pop':add(sf,t,pp(),.34*v)
    elif k=='tickup':add(sf,t,pp(700,1500),.26);add(sf,t+.07,coin(88),.09)
    elif k=='snap':add(sf,t,clk(),1.0);add(sf,t+.05,clk(),.8);add(sf,t,sg(2100,.3,20),.25);add(sf,t,slm(),.4)
    elif k=='splash':add(sf,t,splash(),.55)
    elif k=='bass':
        for i in range(4):add(sf,t+i*B,boom(),.38)
    elif k=='count':
        for i in range(14):add(sf,t+.62*(i/14)**1.5,clk(),.22,.2*(-1)**i)
    elif k=='cash':
        for i,m in enumerate((88,91,96)):add(sf,t+i*.06,coin(m),.17,(i-1)*.4)
        add(sf,t+.02,clk(),.4)
    elif k=='tinyclick':add(sf,t,f('lowpass',900,clk()),.05)
    elif k=='roll':add(sf,t,whp(.62,300,3000),.36)
    elif k=='end':add(sf,t,coin(96),.10)
# شفط قصير قبل الوقفة
r=T(.4);add(sf,S[10]*B-.42,f('bandpass',[600,7000],nz(r))*(r/.4)**3,.35)
g=np.ones(N);n=int(SR*.02);a,b=int((S[10])*B*SR),int((S[10]+4)*B*SR);g[a:b]=0;g[a-n:a]=np.linspace(1,0,n);mu*=g[:,None]
x=np.tanh((mu*.95+sf)*.8);e=int(SR*D);x=x[:e];x[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR))[:,None]
x/=np.abs(x).max()/.89;wavfile.write('mix16.wav',SR,(x*32767).astype(np.int16));y=np.tanh(mu*.76)[:e];print(D,len(x)/SR,'sfx',len(M['sfx']))
