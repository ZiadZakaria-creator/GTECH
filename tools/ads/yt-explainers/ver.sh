# فحص: عدد الفريمات، الصوت مقابل الماستر، سواد/تجميد، شيت صور
e=$1; F=GTECH-yt-$e.mp4
echo "== $e $(ffprobe -v error -count_packets -select_streams v -show_entries stream=width,height,avg_frame_rate,nb_read_packets,duration -of csv=p=0 $F) meta $(python3 -c "import json;print(json.load(open('meta$e.json'))['dur']*60)")"
(ffmpeg -hide_banner -i $F -an -vf "scale=480:-1,blackdetect=d=0.2:pix_th=0.03,freezedetect=n=-70dB:d=1.2" -f null - 2>&1 | grep -E "black_start|freeze_(start|dur)" | tr '\n' ' ' ) &
ffmpeg -v error -y -i $F -vf "fps=1/2.9,scale=480:-1,tile=6x9" -frames:v 1 -q:v 4 t$e.jpg &
python3 - $e <<'P' &
import sys,subprocess,numpy as np
e=sys.argv[1];R=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-map','0:a','-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32)
for f,m in((f'GTECH-yt-{e}.mp4',f'master{e}.wav'),(f'GTECH-yt-{e}-for-voice.mp4',f'bed{e}.wav')):
    a,b=R(f),R(m);n=min(len(a),len(b));a,b=a[:n],b[:n];L=[np.sqrt((a[i:i+1600]**2).mean()) for i in range(0,n-1600,1600)]
    print(f,'corr',round(float(np.corrcoef(a,b)[0,1]),4),'holes',sum(x<1e-4 for x in L[2:-4]),'dB',round(20*np.log10(np.sqrt((a**2).mean())),1),'sec',round(n/16000,2))
P
wait
