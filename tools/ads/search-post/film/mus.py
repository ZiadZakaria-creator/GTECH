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

q=.6
maj=[(48,(60,64,67)),(45,(60,64,69)),(41,(60,65,69)),(43,(59,62,67))]
ml=[[76,0,79,0,84,0,79,0],[76,0,72,0,81,79,76,0],[77,0,81,0,84,0,81,0],[79,0,83,0,86,0,83,79]]
up=[(41,(60,65,69)),(43,(59,62,67)),(45,(60,64,69)),(48,(60,64,67))]
um=[[72,74,76,77,79,81,83,84],[74,76,77,79,81,83,84,86],[76,77,79,81,83,84,86,88],[79,0,84,0,88,0,91,0]]
# مشهد 1: الكتابة هي الإيقاع
loop(0,C[0]-.05,maj,[[0]*8],q,.75,dr=1)
for i,k in enumerate(M['keys']):S(k,gav(),.34+.08*rng.random(),.35*np.sin(i*2.1));S(k+.05,tick(1.5),.1)
click(1.62,.8);[S(1.95+i*.03,tick(.8),.16) for i in range(10)];pop(2.27,3);click(3.85,.8)
S(4.0,rise(.75),.4);whoosh(4.15,.35);thud(C[0],.7)
# مشهد 2: النتايج بتعدّي وتقف
loop(C[0],C[1]-.05,maj,[[72,0,76,0,79,0,76,0],[72,0,0,0,84,0,0,0]],q,.8,dr=1,k0=2)
t=C[0]+.1;d=.075
while t<C[0]+1.3:S(t,tick(.9),.26);t+=d;d*=1.13
click(C[0]+1.4,.8);ding(C[0]+1.45,84,.34);whoosh(C[1]+.05,.4);thud(C[1],.55)
# مشهد 3: السلّم بيطلع مع الرسم
loop(C[1],C[2]-.1,up,um,q,1.05,dr=2)
for i in range(24):S(8.25+i*2.85/24,bell(72+[0,2,4,5,7,9,11,12][i%8]+12*(i//12),.5),.09,.6*(i/12-1))
S(10.4,rise(.7),.4);thud(11.1,.8);ding(11.1,84,.36);pop(11.42,4,.34)
S(C[2]-.5,rise(.5),.35);whoosh(C[2]+.1,.5)
# مشهد 4: الصفر بيركب مكانه
[pop(C[2]+.3+i*.09,i*2,.26) for i in range(4)];thud(C[2]+.55,.95);S(C[2]+.55,clang(),.10);ding(C[2]+.6,79,.3);pop(C[2]+1.05,3,.3);S(C[2]+1.8,air(.3,600,5000),.25)
loop(C[2]+.6,D-1.9,maj,ml,q,1.15,dr=2)
for i,k in enumerate(M['end']):S(k,gav(),.24,.2*(-1)**i)
click(M['end'][-1]+.2,.8);ding(M['end'][-1]+.25,84,.24)
for i,m in enumerate((60,64,67,72,79)):add(mu,D-1.8+i*.06,pizz(m,1.),.24);add(mu,D-1.5,strn(m,1.3,.02,.7),.07)
add(mu,D-1.5,timp(36),.5)
exec(open('tail.py').read())
