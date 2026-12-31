exec(open('syn.py').read())
# مؤثرات بالاسم: META.sfx = [وقت، اسم، قوة، اتجاه]
sq=lambda fr,d,k=12:np.sign(np.sin(2*np.pi*fr*T(d)))*np.exp(-T(d)*k)
def fx(t,n,v=1.,p=0.):
    if n=='pop':S(t,voi(520+60*(int(t*10)%5),.13,.6),.24*v,p);S(t+.02,tick(1.2),.12*v,p)
    elif n=='tok':S(t,tick(.7),.4*v,p);S(t,voi(700,.05,-.3),.12*v,p)
    elif n=='bad':S(t,f('lowpass',1500,sq(150,.34,7)),.3*v,p);S(t+.13,f('lowpass',1500,sq(112,.4,7)),.3*v,p)
    elif n=='ding':S(t,bell(81,1.5),.26*v,p);S(t+.09,bell(88,1.5),.19*v,p)
    elif n=='ping':S(t,bell(84,.9),.2*v,p);S(t,tick(1.3),.2*v,p)
    elif n=='thud':x=T(.5);S(t,np.sin(2*np.pi*(52*x+2.4*(1-np.exp(-x*30))))*np.exp(-x*9)+.35*f('bandpass',[300,2400],nz(x))*np.exp(-x*40),.7*v,p)
    elif n=='air':S(t-.08,air(.45,300,5000),.3*v,p)
    elif n=='down':S(t,voi(620,.9,-.75),.17*v,p)
    elif n=='fill':x=T(1.1);S(t,np.sin(2*np.pi*np.cumsum(260+520*x/1.1+26*np.sin(2*np.pi*17*x))/SR)*ad(x,1.1,.05,.1),.13*v,p)
    elif n=='hiss':S(t,f('highpass',3500,nz(T(1.6)))*ad(T(1.6),1.6,.3,.8),.07*v,p)
    elif n=='crack':S(t,clang(),.22*v,p);S(t,f('highpass',1800,nz(T(.3)))*np.exp(-T(.3)*22),.35*v,p)
    elif n=='step':x=T(.2);S(t,np.sin(2*np.pi*80*x)*np.exp(-x*22)+.4*f('lowpass',900,nz(x))*np.exp(-x*36),.55*v,p)
    elif n=='beep':S(t,f('lowpass',3000,sq(440,.22,6)),.17*v,p)
    elif n=='beep2':S(t,f('lowpass',4000,sq(880,.5,4)),.17*v,p)
    elif n=='zoom':x=T(1.);S(t,f('lowpass',2200,2*((np.cumsum(70+260*np.sin(np.pi*x)**1.3)/SR)%1)-1)*ad(x,1,.1,.4),.24*v,p);S(t,air(1.,400,5000),.3*v,p)
    elif n=='blink':S(t,voi(900,.09,-.4),.25*v,p);S(t+.24,voi(600,.1,.6),.22*v,p)
    elif n=='rise':S(t,rise(.9),.42*v,p)
    elif n=='click':S(t,tick(.8),.6*v,p);S(t+.05,tick(1.3),.3*v,p)
    elif n=='key':S(t,tick(.55),.6*v,p);S(t+.012,step_(),.3*v,p);S(t+.09,tick(.9),.2*v,p)
    elif n=='boo':x=T(.8);S(t,np.sin(2*np.pi*np.cumsum(330*2**(-.55*x/.8)*(1+.03*np.sin(2*np.pi*6.5*x)))/SR)*ad(x,.8,.08,.3),.26*v,p)
    elif n=='talk':[S(t+i*.11,voi([420,520,470,610][i],.1,.25),.26*v,p) for i in range(4)]
    else:raise SystemExit('sfx? '+n)
step_=lambda:np.sin(2*np.pi*120*T(.1))*np.exp(-T(.1)*40)
for a in M['sfx']:fx(*a)
for c in C:S(c-.05,air(.42,300,5200),.3)
# أصوات العازفين
mar=lambda m,d=.5:(lambda t,w:(np.sin(2*np.pi*w*t)+.35*np.sin(2*np.pi*4*w*t)*np.exp(-t*22))*np.exp(-t*9)*np.minimum(1,t*600))(T(d),mt(m))
saw=lambda m,d,br:(lambda t,w:f('lowpass',br,sum(2*((w*k*t)%1)-1 for k in(1,1.005,.995))/3)*ad(t,d,.008,.06))(T(d),mt(m))
ep=lambda m,d=1.1:(lambda t,w:np.sin(2*np.pi*w*t+1.6*np.exp(-t*3)*np.sin(2*np.pi*w*t))*np.exp(-t*2.4)*np.minimum(1,t*200))(T(d),mt(m))
brs=lambda m,d=.22:(lambda t,w:f('lowpass',2600,sum(2*((w*k*t)%1)-1 for k in(1,1.004))/2+.4*np.sign(np.sin(2*np.pi*w*t)))*ad(t,d,.012,.05))(T(d),mt(m))
acc=lambda m,d:(lambda t,w:f('lowpass',2400,np.sign(np.sin(2*np.pi*w*t)+.2)+np.sign(np.sin(2*np.pi*w*1.006*t)-.2))*.5*ad(t,d,.03,.06)*(1+.12*np.sin(2*np.pi*5.5*t)))(T(d),mt(m))
the=lambda m,d:(lambda t,w:np.sin(2*np.pi*np.cumsum(w*(1+.012*np.sin(2*np.pi*5.8*t)))/SR)*ad(t,d,.07,.12))(T(d),mt(m))
def song(bpm,beats,bars,play,t0=.05,t1=None):
    q=60/bpm;t=t0;k=0;t1=t1 or D-1.6
    while t<t1-.1:
        for i in range(beats*2):
            a=t+i*q/2
            if a<t1-.05:play(a,i,k%bars,q,k)
        t+=beats*q;k+=1
A=lambda a,x,g,p=0:add(mu,a,x,g,p)
if EP==1: # مصنع مرح: ماريمبا
    H=[(48,(60,64,67)),(45,(60,64,69)),(41,(60,65,69)),(43,(59,62,67))];L=[[76,0,79,76,0,72,74,0],[76,0,72,0,69,72,76,0],[77,0,81,77,0,72,74,77],[79,0,74,71,74,0,79,0]]
    def p(a,i,k,q,n):
        r,c=H[k]
        if i in(0,3,6):A(a,tuba(r-12 if i<6 else r-5,.3),.24)
        if i%2:[A(a,mar(m),.09,(m-64)/12) for m in c]
        if L[k][i]:A(a,mar(L[k][i]),.24,-.2)
        if i in(0,4):A(a,kick(),.32)
        if i in(2,6):A(a,clap(),.12)
        A(a,tick(1.6 if i%2 else 1.1),.09,.4)
    song(116,4,4,p);fin=(48,60,64,67,72)
if EP==2: # غروب هادي: كيبورد كهربا
    H=[(50,(57,60,65,69)),(43,(59,62,65,69)),(48,(59,64,67,71)),(45,(57,60,64,67))];L=[[0,0,81,0,79,0,77,0],[0,77,0,76,0,74,0,71],[0,0,79,0,76,0,74,71],[72,0,0,76,0,0,69,0]]
    def p(a,i,k,q,n):
        r,c=H[k]
        if i in(0,3):[A(a,ep(m),.1,(m-64)/12) for m in c]
        if i in(0,3,5):A(a,sub(r-12 if i<5 else r-5,.34),.4)
        if L[k][i]:A(a,ep(L[k][i],.9),.15,.2)
        if i in(0,5):A(a,kick(),.36)
        if i in(2,6):A(a,clap(),.13)
        A(a+(q*.08 if i%2 else 0),hat(),.05,.3)
    song(92,4,4,p);fin=(50,57,62,65,69)
if EP==3: # كوميكس: نحاس وفانك
    H=[52,52,57,59];st=[(0,(64,68,71,74)),(3,(64,68,71,74)),(5,(66,69,73,76))]
    def p(a,i,k,q,n):
        r=H[k];b=[r-12,0,r-12,r-2-12,0,r-5-12,r-12,r-1-12][i]
        if b:A(a,saw(b,.17,900),.34)
        for j,c in st:
            if i==j and k%2==0:[A(a,brs(m+(5 if k==2 else 0),.16),.075,(m-68)/10) for m in c]
        if k%2 and i in(4,6,7):A(a,brs([0,0,0,0,76,0,79,80][i],.16),.12,.2)
        if i in(0,3,6):A(a,kick(),.36)
        if i in(2,6):A(a,clap(),.2)
        A(a,hat(),.08 if i%2 else .05,.3)
    song(114,4,4,p);fin=(40,59,64,68,76)
if EP==4: # سباق: أربيج سريع
    H=[(45,(69,72,76,81)),(41,(69,72,77,81)),(48,(67,72,76,79)),(43,(67,71,74,79))]
    def p(a,i,k,q,n):
        r,c=H[k]
        for j in(0,1):A(a+j*q/4,saw(c[(i*2+j)%4],.1,2600),.085,.4*(-1)**(i*2+j))
        A(a,saw(r-12+(12 if i%2 else 0),.12,700),.3)
        if i%2==0:A(a,kick(),.4)
        else:A(a,hat(),.12,.2)
        if i in(2,6):A(a,clap(),.2)
    song(140,4,4,p,2.1);[A(.1+i*.4,timp(33),.3) for i in range(5)];fin=(45,57,64,69,76)
if EP==5: # أوضة ضلمة: أجراس بعيدة
    H=[(45,(57,60,64)),(41,(57,60,65)),(48,(55,60,64)),(43,(55,59,62))];L=[[76,0,0,72,0,0,69,0],[0,0,77,0,0,76,0,72],[79,0,0,76,0,0,72,0],[0,0,74,0,71,0,0,0]]
    def p(a,i,k,q,n):
        r,c=H[k]
        if i==0:[A(a,pad(m,4*q,900,.3,.5),.10,(m-60)/8) for m in c];A(a,sub(r-12,1.6*q),.42)
        if i==5:A(a,sub(r-12,.5*q),.3)
        if L[k][i]:A(a,bell(L[k][i],1.6),.11,-.3+.6*(i%2))
        if i in(0,5) and n>1:A(a,kick(),.3)
        if i==4 and n>1:A(a,clap(),.09)
        if n>1:A(a,tick(1.8),.05,.5*(-1)**i)
    song(88,4,4,p);fin=(45,57,60,64,69)
if EP==6: # شبح كيوت: مقلب
    H=[(50,(62,65,69)),(50,(62,65,68)),(43,(62,67,70)),(45,(61,64,67))];L=[[74,0,77,0,81,0,80,0],[77,0,74,0,68,0,69,0],[79,0,82,0,79,77,74,0],[76,0,73,0,69,0,0,0]]
    def p(a,i,k,q,n):
        r,c=H[k]
        if i in(0,4):A(a,tuba(r-12 if i==0 else r-5,.24),.3)
        if i in(2,6):[A(a,pizz(m,.25),.1,(m-65)/10) for m in c]
        if L[k][i]:A(a,.8*bell(L[k][i]+12,.6),.09,-.2);A(a,pizz(L[k][i],.3),.16,-.2)
        if n%4==3 and i==0:A(a,the(81,3.2*q),.05,.4)
        if i in(0,4):A(a,kick(),.26)
        A(a,brush() if i%2 else tick(1.4),.06,.3)
    song(108,4,4,p);fin=(50,57,62,65,69)
if EP==7: # مطعم: فالس أكورديون
    H=[(43,(62,67,71)),(43,(62,67,71)),(50,(62,66,72)),(50,(62,66,69)),(48,(60,64,67)),(43,(62,67,71)),(50,(60,66,69)),(43,(59,62,67))];L=[[79,0,83,0,86,0],[83,0,79,0,0,0],[78,0,81,0,84,0],[81,0,78,0,74,0],[76,0,79,0,84,83],[79,0,83,0,79,0],[78,0,81,0,78,0],[79,0,0,0,74,0]]
    def p(a,i,k,q,n):
        r,c=H[k]
        if i==0:A(a,tuba(r-12 if n%2==0 else r-5,.34),.34);A(a,kick(),.2)
        if i in(2,4):[A(a,acc(m,.16),.05,(m-66)/10) for m in c];A(a,brush(),.09,.3)
        if L[k][i]:A(a,acc(L[k][i],q*.9),.085,-.2);A(a,pizz(L[k][i],.4),.13,-.2)
    song(164,3,8,p,.6);fin=(43,59,62,67,74)
steel=lambda m,d=.7:(lambda t,w:(np.sin(2*np.pi*w*t)+.55*np.sin(2*np.pi*2.01*w*t)*np.exp(-t*7)+.3*np.sin(2*np.pi*3.02*w*t)*np.exp(-t*12))*np.exp(-t*5)*np.minimum(1,t*400)*(1+.15*np.sin(2*np.pi*7*t)))(T(d),mt(m))
if EP==8: # بحر: ستيل درم وكاليبسو
    H=[(48,(60,64,67)),(41,(60,65,69)),(43,(59,62,67)),(48,(60,64,67))];L=[[79,0,76,79,0,84,0,79],[81,0,77,81,0,84,81,0],[83,0,79,83,0,86,0,83],[84,0,79,76,0,79,84,0]]
    def p(a,i,k,q,n):
        r,c=H[k]
        if i in(0,3,6):A(a,tuba(r-12 if i!=3 else r-5,.26),.32);A(a,kick(),.34)
        if i in(1,4,7):[A(a,pizz(m,.2),.09,(m-64)/12) for m in c]
        if L[k][i]:A(a,steel(L[k][i]),.17,-.2)
        if n>1 and L[k][i] and i%2==0:A(a+q/4,steel(L[k][i]-5,.4),.07,.35)
        if i in(2,6):A(a,clap(),.17)
        A(a,brush() if i%2 else tick(1.5),.1,.35)
    song(126,4,4,p);fin=(48,60,64,67,84)
if EP==9: # محقق: ووكينج بيز وفيبرافون على سوينج
    W=[[38,41,45,48],[43,47,50,53],[36,40,43,45],[45,43,40,37]];H=[(62,65,69,72),(62,65,67,71),(60,64,67,71),(61,64,67,70)];L=[[0,77,0,81,80,0,77,0],[79,0,0,77,0,74,0,71],[0,76,0,79,78,0,76,0],[73,0,76,0,79,0,82,81]]
    def p(a,i,k,q,n):
        sw=a+(q*.16 if i%2 else 0)
        if i%2==0:A(a,.9*pizz(W[k][i//2],.42)+.6*sub(W[k][i//2],.42),.38);A(a,tick(1.3),.12,.3)
        else:A(sw,brush(),.12,.3)
        if i in(3,6):[A(sw,ep(m,.5),.075,(m-66)/10) for m in H[k]]
        if L[k][i]:A(sw,bell(L[k][i],.8),.12,-.25)
        if i in(2,6):A(a,.6*clap(),.13)
        if i in(0,4):A(a,kick(),.3)
        if n%4==3 and i>5:A(sw,brs(H[k][i-4],.16),.09,.3)
    song(132,4,4,p);fin=(38,53,57,60,64)
if EP==10: # ديسكو فانك: سينث وبيز أوكتاف
    H=[(45,(64,67,69,72)),(41,(65,69,72,76)),(48,(64,67,71,72)),(43,(62,65,67,71))];L=[[81,0,0,79,76,0,79,0],[0,81,0,84,0,81,79,0],[76,0,79,0,0,83,0,84],[83,0,79,0,74,76,79,0]]
    def p(a,i,k,q,n):
        r,c=H[k]
        A(a,saw(r-12+(12 if i%2 else 0),.17,800),.33)
        if i%2==0:A(a,kick(),.42)
        else:A(a,hat(),.2,.2)
        if i in(2,6):A(a,clap(),.24)
        if i in(1,3,4,7):[A(a,saw(m,.09,3000),.045,(m-68)/10) for m in c]
        if L[k][i] and n>0:A(a,plk(L[k][i],.4),.13,-.25);A(a+q*.75,plk(L[k][i],.3),.045,.4)
    song(122,4,4,p);fin=(45,57,64,67,72)
if EP==11: # لعبة 8 بت: مربعات وأربيج سريع
    sqr=lambda m,d=.1,w=.5:(lambda t,fr:f('lowpass',5200,np.where((fr*t)%1<w,1.,-1.))*ad(t,d,.004,.03))(T(d),mt(m))
    H=[(48,(72,76,79)),(43,(71,74,79)),(45,(72,76,81)),(41,(72,77,81))];L=[[84,0,88,91,0,88,84,0],[83,0,86,91,0,86,83,79],[84,0,88,93,0,91,88,0],[89,88,84,0,81,84,86,88]]
    def p(a,i,k,q,n):
        r,c=H[k]
        A(a,sqr(r-12+(12 if i%2 else 0),.16,.5),.15)
        for j in(0,1):A(a+j*q/4,sqr(c[(i*2+j)%3],.07,.25),.035,.4*(-1)**(i*2+j))
        if L[k][i]:A(a,sqr(L[k][i],.17,.25),.075,-.15)
        if i in(0,3,4):A(a,kick(),.36)
        if i in(2,6):A(a,clap(),.2)
        A(a,hat(),.1 if i%2 else .06,.3)
    song(144,4,4,p);fin=(48,60,67,72,84)
if EP==12: # بيت مرح: أوتار منقورة وصفير
    H=[(43,(59,62,67)),(40,(59,64,67)),(48,(60,64,67)),(50,(57,62,66))];L=[[83,0,86,0,91,0,86,0],[88,0,86,83,0,79,83,0],[84,0,88,0,91,88,84,0],[86,0,81,0,86,0,90,0]]
    def p(a,i,k,q,n):
        r,c=H[k]
        if i in(0,4):A(a,tuba(r-12 if i==0 else r-5,.26),.3);A(a,kick(),.32)
        if i in(1,2,3,5,6,7):[A(a+j*.012,plk(m,.35),.075 if i%2 else .05,(j-1)*.35) for j,m in enumerate(c if i%2 else c[::-1])]
        if L[k][i] and n%4>0:A(a,the(L[k][i],q*.5*(2 if i<7 and not L[k][i+1] else 1)*.95),.085,-.2)
        if L[k][i] and n%4==0:A(a,mar(L[k][i]-12),.2,-.2)
        if i in(2,6):A(a,clap(),.17)
        A(a,brush() if i%2 else tick(1.4),.09,.35)
    song(120,4,4,p);fin=(43,59,62,67,79)
if EP==13: # سينث ويف ليلي
    H=[(40,(64,67,71,74)),(36,(64,67,71,76)),(43,(62,67,71,74)),(38,(62,66,69,74))];L=[[83,0,0,79,0,0,81,83],[86,0,0,83,0,79,0,0],[86,0,88,0,86,0,83,0],[81,0,0,78,0,81,0,86]]
    def p(a,i,k,q,n):
        r,c=H[k]
        for j in(0,1):A(a+j*q/4,saw(r,.1,750),.26 if j==0 else .16)
        if i==0:[A(a,saw(m-12,q*3.8,1100),.035,(m-68)/8) for m in c]
        for j in(0,1):A(a+j*q/4,plk(c[(i*2+j)%4]+12,.22),.06,.45*(-1)**(i*2+j))
        if L[k][i] and n>0:A(a,saw(L[k][i],.3,3400),.07,-.15);A(a+q*.75,saw(L[k][i],.2,2200),.026,.4)
        if i%2==0:A(a,kick(),.42)
        else:A(a,hat(),.15,.25)
        if i in(2,6):A(a,clap(),.28)
    song(112,4,4,p);fin=(40,59,64,67,76)
for i,m in enumerate(fin):A(D-1.5+i*.05,(pizz if EP in(1,6,7) else ep)(m,.9 if EP in(1,6,7) else 1.4),.2)
A(D-1.45,timp(fin[0]-12),.4)
exec(open('tail.py').read())
