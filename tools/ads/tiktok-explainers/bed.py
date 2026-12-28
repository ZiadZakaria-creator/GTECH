# نسخة الفويس أوفر: نفس رفع الماستر على المزيكا الواطية
import subprocess,numpy as np
L=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar','48000','-f','f64le','-'],capture_output=True).stdout,np.float64).reshape(-1,2)
for e in(16,17,18):
    a=L(f'mix{e}.wav');m=L(f'master{e}.wav');b=L(f'bed{e}.wav');n=min(len(a),len(m));k=float((a[:n]*m[:n]).sum()/(a[:n]**2).sum());c=np.corrcoef(a[:n,0],m[:n,0])[0,1]
    print(e,'gain',round(20*np.log10(k),2),'corr',round(float(c),5),'bedpeak',round(float(abs(b*k).max()),2));subprocess.run(['ffmpeg','-v','error','-y','-f','f64le','-ar','48000','-ac','2','-i','-','-af','alimiter=limit=0.79:level=disabled:attack=2:release=60,aresample=48000','-c:a','pcm_s24le',f'bedm{e}.wav'],input=(b*k).tobytes())
