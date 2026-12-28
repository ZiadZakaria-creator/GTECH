# نسخة للتعليق: المزيكا واطية وثابتة تحت الكلام، وبتعلى سنة في النقلات
from scipy.signal import fftconvolve
import sys,json,subprocess,numpy as np
from scipy.io import wavfile
e=sys.argv[1];V=json.load(open(f'meta{e}.json'))['vo']
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'master{e}.wav','-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
g=np.full(len(x),-15.);E=[0]+[b for a,b,_,_ in V];S=[a for a,b,_,_ in V]+[len(x)/48000]
for a,b in zip(E,S):
    if b-a>.8:g[int((a+.05)*48000):int((b-.08)*48000)]=-9
k=np.hanning(12000);k/=k.sum();g=fftconvolve(np.pad(g,6000,'edge'),k,'same')[6000:-6000]
x*=10**(g/20)[:len(x),None];wavfile.write(f'bed{e}.wav',48000,x);print(e,'bed ok')
