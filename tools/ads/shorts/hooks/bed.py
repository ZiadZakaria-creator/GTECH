# نسخة الصوت: المزيكا بتوطى وقت كل جملة وترجع بين الجمل: python3 bed.py
import subprocess,json,numpy as np
from prompt import P
SR=48000
for e,(k,_,d,*_r) in P.items():
    m=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'master{e}.wav','-ac','2','-ar','48000','-f','f64le','-'],capture_output=True).stdout,np.float64).reshape(-1,2)
    t=np.arange(len(m))/SR;g=np.full(len(m),-4.)
    vo=json.load(open(f'vo{e}.json'));w=[]
    for a,b in vo:
        if w and a-w[-1][1]<.5:w[-1][1]=b     # الفجوات الصغيرة ماترجّعش المزيكا
        else:w.append([a,b])
    for a,b in w:g=np.minimum(g,np.interp(t,[a-.22,a-.02,b,b+.3],[-4,-11.5,-11.5,-4]))
    o=m*(10**(g/20))[:,None]
    subprocess.run(['ffmpeg','-v','error','-y','-f','f64le','-ar','48000','-ac','2','-i','-','-c:a','pcm_s24le',f'bedm{e}.wav'],input=o.tobytes(),check=True)
    V=f'GTECH-short-{k}-for-voice.mp4'
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'GTECH-short-{k}.mp4','-i',f'bedm{e}.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','320k','-movflags','+faststart',V],check=True)
    r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',V,'-map','0:a','-af','ebur128=framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr
    print(k,[l.strip() for l in r.split('\n') if ' I:' in l],subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_type,nb_frames,duration','-of','csv=p=0',V],text=True).split())
