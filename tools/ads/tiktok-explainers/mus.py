exec(open('syn.py').read())
pop=lambda t,k=0,g=.24:(S(t,voi(520+70*k,.13,.6),g,.2),S(t+.02,tick(1.2),.12))
def whoosh(t,g=.3):S(t-.12,air(.5,300,5000),g)
def click(t,g=.5):S(t,tick(.8),g);S(t+.05,tick(1.3),g*.5)
def thud(t,g=.7):x=T(.5);S(t,np.sin(2*np.pi*(52*x+2.4*(1-np.exp(-x*30))))*np.exp(-x*9)+.35*f('bandpass',[300,2400],nz(x))*np.exp(-x*40),g)
def ding(t,m=81,g=.26):S(t,bell(m,1.5),g);S(t+.09,bell(m+7,1.5),g*.75)
def loop(t0,t1,CHR,MELO,q,lv=1.,bass=tuba,lead=pizz,dr=1,k0=0,trn=0):
    t=t0;k=k0
    while t<t1-.05:
        r,c=CHR[k%len(CHR)];ml=MELO[k%len(MELO)];k+=1
        for i in range(8):
            a=t+i*q/2
            if a>=t1-.05:break
            if i in(0,4):add(mu,a,bass(r-12+trn if i==0 else r-5+trn),.28*lv)
            if i in(2,6):
                for m in c:add(mu,a,pizz(m+trn,.32),.095*lv,(m-60)/14)
            if dr:
                if i in(0,4):add(mu,a,kick(),.30*lv*dr)
                add(mu,a,brush() if i%2 else hat(),(.075 if i%2 else .05)*lv*dr,.3)
                if i in(2,6) and dr>1:add(mu,a,clap(),.13*lv)
            m=ml[i]
            if m:add(mu,a,lead(m+trn),.20*lv,-.22);add(mu,a,bsn(m-12+trn),.035*lv,.25)
        t+=4*q
for c in C:whoosh(c)
if EP==16:
    sneak=[(50,(62,65,69)),(45,(61,64,69)),(46,(62,65,70)),(45,(61,64,67))]
    sm=[[74,0,77,0,81,80,81,0],[79,0,76,0,73,0,69,0],[70,0,74,0,77,76,77,0],[76,73,69,0,73,0,0,0]]
    warm=[(48,(60,64,67)),(53,(60,65,69)),(43,(59,62,67)),(48,(60,64,67))]
    wm=[[72,0,76,79,0,76,72,0],[77,0,81,0,77,0,72,0],[79,0,74,71,0,74,79,0],[76,79,84,0,79,0,0,0]]
    add(mu,.05,timp(38),.3);loop(.3,1.6,sneak,[[0]*8],.5,.8,dr=0);[S(1.7+i*.075,tick(1.4-.05*i),.3,.2*(-1)**i) for i in range(15)];thud(2.8,.9);add(mu,2.8,timp(34),.7)
    for m in(50,56,62,65):add(mu,2.8,strn(m,1.0,.01,.5),.12)
    loop(3.7,C[0]-.05,sneak,sm,.5,1.);[S(3.8+i*.39,tick(.5),.35,-.2+.12*i) for i in range(7)]
    click(7.15,.9);add(mu,7.2,timp(38),.5)
    for m in(50,57,62):add(mu,7.3,trem(m,3.3,.35,.8),.11)
    S(7.9,air(.7,900,6000),.3);[S(8.6+i*.085,air(.07,600,2500),.18,.4*np.sin(i)) for i in range(26)]
    ding(10.6,79,.3);loop(10.6,C[1]-.1,warm,wm,.5,.75,dr=0)
    loop(C[1],C[2]-.1,warm,wm,.5,.95,dr=1)
    for i in range(4):S(C[1]+(i+.8)*2.1,gav(),.18) if C[1]+(i+.8)*2.1<21.5 else 0
    for t0,t1,p in((13.3,21.5,-.2),(17.4,21.5,.3)):
        for a in np.arange(t0,t1,.11):S(a+rng.random()*.05,voi(1500+500*rng.random(),.04,-.2),.05,p)
    [S(21.75+i*.1,tick(.7+.05*i),.22) for i in range(11)];pop(23.1,2)
    for m in(50,57,62,65):add(mu,C[2],pad(m,8.2,1500,.4,.6),.07)
    for i in range(9):add(mu,25.4+i*.5,pizz([62,65,69,74][i%4],.4),.17,(-1)**i*.4)
    for k,(a,m) in enumerate(((30.3,74),(31.35,70),(32.4,65))):S(a-.45,rise(.45),.22);S(a,f('highpass',1800,nz(T(.3)))*np.exp(-T(.3)*22),.4);thud(a,.7);add(mu,a,bell(m,1.6),.2);[add(mu,a+.02,strn(q,.7,.01,.4),.09) for q in(m-24,m-12,m-5)]
    loop(33.3,C[3]-.1,sneak,sm,.5,.8,k0=2)
    loop(C[3],C[4]-.1,warm,wm,.5,1.,dr=2);[pop(a,i,.3) for i,a in enumerate((37.85,41.1,42,44.2))]
    loop(C[4],C[5]-.1,warm,[[72,0,0,76,0,0,79,0]],.5,.65,dr=1);pop(45.6);S(49.9,air(.5,1500,7000),.3);ding(50.4,76,.2)
    loop(C[5],57.4,warm,wm,.5,.95,dr=2);pop(53.3,1);pop(54.5,3);fin=(48,60,64,67,72)
if EP==17:
    lul=[(48,(60,64,67)),(45,(60,64,69)),(41,(60,65,69)),(43,(59,62,67))];lm=[[76,0,79,0,84,0,79,0],[76,0,72,0,69,0,72,0],[77,0,81,0,84,0,81,0],[79,0,74,0,71,0,67,0]]
    box_=lambda m,d=.9:.75*bell(m,d)
    run_=[(48,(60,64,67)),(43,(59,62,67)),(45,(60,64,69)),(41,(60,65,69))];rm=[[84,0,84,79,0,76,79,0],[83,0,83,79,0,74,79,0],[84,0,88,84,0,81,84,0],[81,84,89,0,88,84,81,0]]
    def snore(t,g=.4):
        x=T(1.05);u=x/1.05;S(t,f('bandpass',[110,700],nz(x))*(.55+.45*np.sin(2*np.pi*23*x))*np.sin(np.pi*u)**1.4,g);S(t+1.25,air(.9,700,2600,1.2)*.8,g*.5)
    q=60/96
    loop(.1,C[0]-.1,lul,lm,q,.85,dr=0,lead=box_);[snore(a,.42) for a in(.5,3.35,5.2)];[S(1.95+i*.05,tick(1.4-.1*i),.3) for i in range(6)];thud(2.2,.7);S(2.2,voi(420,.35,-.55),.3)
    loop(C[0],C[1]-.1,lul,lm,q,.75,dr=0,lead=box_,k0=1);pop(7.3);[ding(8.4+i*.5,76+2*i,.14) for i in range(3)];S(11.35,voi(180,.5,1.2),.2);[S(11.8+i*.07,bell(84+[0,4,7,12][i%4],.8),.07,(-1)**i*.4) for i in range(9)];snore(12.6,.25)
    for m in(48,55,60,64):add(mu,C[1],pad(m,4.3,2400,.1,.5),.09)
    [add(mu,C[1]+.1+i*.13,bell(72+[0,4,7,12,16,19,24][i%7],1.4),.12,(-1)**i*.4) for i in range(7)];pop(16.3,2,.35);pop(17.4,4,.35);loop(16.2,C[2]-.1,lul,[[0]*8],q,.7,dr=0)
    loop(C[2],C[3]-.1,lul,[[72,0,0,67,0,0,64,0],[69,0,0,64,0,0,60,0]],q,.8,dr=1);pop(20.6);pop(21,-1);[click(a,.75) for a in(23,23.3,23.6)];pop(23.9,1);click(25.5,.5);pop(27.5,3,.32);S(28,air(.5,1500,7000),.3)
    snore(30.45,.45);[S(32.5+i*.085,np.sign(np.sin(2*np.pi*(1050 if i%2 else 840)*T(.07)))*np.exp(-T(.07)*12),.14) for i in range(9)];S(32.6,voi(300,.45,1.8),.35);thud(32.55,.6)
    Q=.5;loop(33.3,C[4]-.4,run_,[[0]*8],Q,.8,dr=1);S(34.,air(1.3,300,2200),.25);[click(a,.6) for a in np.arange(35.7,37.6,.42)];pop(37.8);click(39.3,.9);ding(39.35,79,.22);click(40.6,.9);S(C[4]-1.0,rise(1.0),.5)
    thud(C[4],.8);loop(C[4],C[5]-.1,run_,rm,Q,1.2,dr=2);[S(a,tick(.45),.4,.2*(-1)**i) for i,a in enumerate(np.arange(42.1,47.3,.25))];ding(43.45,84,.3);pop(43.65,4)
    loop(C[5],C[6]-.1,run_,[[72,0,76,0,79,0,76,0]],Q,.75,dr=1);ding(48.7,76,.16);ding(49.6,79,.16);pop(49.9)
    loop(C[6],56.3,run_,rm,Q,1.,dr=2);pop(52.5,1);pop(53.5,3);fin=(48,60,64,67,72)
if EP==18:
    calm=[(50,(62,66,69)),(47,(62,66,71)),(43,(62,67,71)),(45,(61,64,69))];cm=[[78,0,81,0,86,0,81,0],[78,0,74,0,71,0,74,0],[79,0,83,0,86,0,83,0],[81,0,76,0,73,0,76,0]]
    soft=lambda m,d=.9:.7*bell(m,d)
    # الجار: طبلة وأورج عالي
    def party(t0,t1,lv=1.,br=6000):
        b=np.zeros((N,2));t=t0;k=0;R=[74,74,77,74,72,74,70,69]
        while t<t1-.02:
            for i in range(8):
                a=t+i*.25
                if a>=t1-.02:break
                if i in(0,3,4):add(b,a,kick(),.8)
                if i in(2,6):add(b,a,clap(),.5)
                add(b,a,hat(),.18,.3)
                x=T(.2);w=mt(R[(i+k*3)%8]);add(b,a,np.sign(np.sin(2*np.pi*w*x)+.3*np.sin(2*np.pi*6*x))*ad(x,.2,.005,.06),.16,.2)
                add(b,a,sub(38 if i<4 else 34,.2),.35)
            t+=2;k+=1
        b=np.stack([f('lowpass',br,b[:,c]) for c in(0,1)],1);mu[:]+=b*lv*.55
    def stat(t,d,g=.2):x=T(d);S(t,f('bandpass',[1200,7000],nz(x))*(.5+.5*np.sign(np.sin(2*np.pi*17*x)))*ad(x,d,.02,.05),g)
    loop(.1,3.6,calm,cm,.5,.8,dr=1);[stat(a,.13,.35) for a in(.75,1.3,1.75,2.4,2.9)];[click(a,.6) for a in(.5,1.1,1.55,2.1,2.65,3.1)];S(3.45,air(.5,300,5000),.35)
    party(3.75,5,.45,900);party(5,C[0]-.05,1.,6000)
    loop(C[0],C[1]-.1,calm,cm,.5,.9,dr=0,lead=soft);[(S(a,voi(900+120*i,.12,.4),.28,-.3),S(a+.17,voi(1150+120*i,.1,.3),.2,-.3)) for i,a in enumerate((7.5,8.7))];click(9.9,.7);pop(9.6,3)
    party(C[1],C[2]-.05,1.05);[stat(a,.25,.2) for a in(13.4,15,16.6,18.1,19.2)];thud(14.6,.4);[S(18.1+i*.6,voi(760,.35,-.25),.25,-.4) for i in range(3)]
    loop(C[2],C[3]-.1,calm,[[74,0,0,69,0,0,66,0]],.5,.7,dr=1);pop(21.2);pop(23.6,1);[stat(a,.4,.10) for a in(24.0,25.9,27.3)];ding(24.6,79,.2);[S(a,np.sign(np.sin(2*np.pi*155*T(.28)))*ad(T(.28),.28,.01,.05),.22) for a in(25.95,27.25)]
    party(C[3],31.0,.8);party(31.,33.5,.55,1800);party(33.5,35.4,.3,600);thud(31.,.4);pop(30.1,1,.3)
    mv=[(50,(62,66,69)),(55,(62,67,71)),(45,(61,64,69)),(50,(62,66,69))];mm=[[74,78,81,0,78,0,74,0],[79,0,83,79,0,74,79,0],[76,0,73,69,0,73,76,0],[78,81,86,0,81,0,0,0]]
    loop(31.,C[5]-.1,mv,mm,.5,.85,dr=1);[S(31.+i*.29,tick(.5),.3,-.3+.04*i) for i in range(16)];ding(35.8,78,.26);S(37.7,air(1.1,400,3000),.25);ding(38.9,81,.22)
    loop(C[5],C[6]-.1,mv,mm,.5,1.15,dr=2);[(click(a,.8),S(a,bell(86,.9),.14)) for a in(43,44,45)]
    loop(C[6],51.4,mv,[[74,0,78,0,81,0,78,0]],.5,.8,dr=1);pop(46.2,1);pop(47.05,3,.35);fin=(50,62,66,69,74)
for i,m in enumerate(fin):add(mu,D-1.75+i*.07,pizz(m,.9),.2);add(mu,D-1.4,strn(m,1.1,.02,.6),.07)
add(mu,D-1.4,timp(fin[0]-12),.5)
exec(open('tail.py').read())
