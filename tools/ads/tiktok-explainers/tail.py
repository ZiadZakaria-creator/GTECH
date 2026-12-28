ir=T(2.2);ir=np.stack([f('lowpass',5600,nz(ir))*np.exp(-ir*2.7) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
wet=lambda b:np.stack([fftconvolve(b[:,c],ir[:,c])[:N] for c in(0,1)],1)
mu=mu+.32*wet(mu);sf=sf+.3*wet(sf)
ax=np.arange(N)/SR
e=np.abs(sf).max(1);e=np.maximum(f('lowpass',7,e,1),0);mu*= (1/(1+1.1*np.clip(e/np.percentile(e,99),0,1)))[:,None]
mix=mu/np.sqrt((mu**2).mean())*.10+sf*.30
mix=np.stack([f('highpass',32,mix[:,c]) for c in(0,1)],1);end=np.interp(ax,[0,D-1.2,D,D+2],[1,1,0,0]);mix=np.tanh(mix*1.15)*end[:,None];mix=mix[:int(D*SR)]
z=lambda n,x:wavfile.write(n,SR,(np.clip(x,-1,1)*32767).astype(np.int16))
z('mix%d.wav'%EP+'',mix/np.abs(mix).max()*.89)
# نسخة الراوي: ناقص 11 ديسيبل طول الجملة
g=np.ones(len(mix));a2=ax[:len(mix)]
for a,b,*_ in VO:g=np.minimum(g,np.interp(a2,[a-.35,a-.05,b+.15,b+.7],[1,.28,.28,1]))
z('bed%d.wav'%EP+'',mix/np.abs(mix).max()*.89*g[:,None])
