import numpy as np,sys
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt
import subprocess
sr=48000;_,v=wavfile.read('voice2.wav');v=v/32768.
subprocess.run('ffmpeg -v error -y -i ../click/master14.wav -c:a pcm_f32le m.wav',shell=True)
_,mu=wavfile.read('m.wav');mu=mu.astype(float);n=min(len(v),len(mu));v=np.roll(v[:n],-239);mu=mu[:n]
hp=lambda x,f:sosfiltfilt(butter(2,f,'highpass',fs=sr,output='sos'),x)
v=hp(v,85)
L=[(.55,3.35),(3.8,5.4),(7.25,10.2),(10.75,12.95),(14.35,17.4),(18.45,19.75),(22.3,24.12),(24.15,28.1),(29.7,32.6),(33.3,34.6),(35.4,38.55),(39.35,42.6),(43.2,46.7),(48.55,50.3),(50.42,52.4),(53.4,55.75),(57.85,59.6),(62.7,65.75)]
D=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
out=np.zeros(n);duck=np.ones(n);ax=np.arange(n)/sr
for i,(a,z) in enumerate(L):
    q=slice(int(a*sr),int(z*sr));x=v[q].copy();e=np.sqrt(np.convolve(x**2,np.ones(2400)/2400,'same'));act=e>e.max()*.12
    g=10**(-17/20)/np.sqrt((x[act]**2).mean());w=np.interp(np.arange(len(x)),[0,.03*sr,len(x)-.06*sr,len(x)],[0,1,1,0]);x=x*g*w
    # ضغط خفيف عشان الكلمات الواطية تبان
    ee=np.sqrt(np.convolve(x**2,np.ones(960)/960,'same'))+1e-6;c=np.minimum(1.6,np.maximum(.45,(10**(-17/20)/ee)**.35));c=np.where(ee<10**(-38/20),1,c);x=x*np.convolve(c,np.ones(960)/960,'same')
    print(i+1,'gain',round(20*np.log10(g),1),'dB');out[q]+=x
    duck=np.minimum(duck,np.interp(ax,[a-.3,a,z,z+.5],[1,.24,.24,1]))
bed=mu*duck[:,None]*10**(-1.5/20)
mix=bed+out[:,None]*1.0;mix=np.tanh(mix*1.05)
wavfile.write('mix_new.wav',sr,mix.astype(np.float32));wavfile.write('voc.wav',sr,(np.clip(out,-1,1)*32767).astype(np.int16))
for i,(a,z) in enumerate(L):
    q=slice(int(a*sr),int(z*sr));print(i+1,f"voice over music {D(out[q])-D(bed[q].mean(1)):+.1f}",end=' | ')
