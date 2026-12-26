import subprocess,numpy as np,sys
L=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-map','0:a:0','-ac','2','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
a,b=L(sys.argv[1]),L(sys.argv[2]);n=min(len(a),len(b));print('audio',len(a)/48000,'master',len(b)/48000);w=4800
bad=[round(i/48000,1) for i in range(0,n-w,w) if b[i:i+w,0].std()>1e-3 and np.corrcoef(a[i:i+w,0],b[i:i+w,0])[0,1]<.9];r=[20*np.log10(np.sqrt((a[i:i+w]**2).mean())+1e-6) for i in range(0,n-w,w)];print('windows off master:',bad,'quietest',sorted((round(float(v),1),round(i/10,1)) for i,v in enumerate(r[:205]))[:4])
