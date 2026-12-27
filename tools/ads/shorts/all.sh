export NODE_PATH=$(npm root -g)
# الحلقات: bash all.sh 6 7 8 (من غير أرقام = كل الحلقات)
export EPS="${*:-1 2 3 4 5 6 7 8}"
job(){ e=$1;s=$2;a=$3;b=$4;for i in 1 2;do EP=$e node ren.js $a $b r${e}_$s && [ -s r${e}_$s.mp4 ] && break;done; }
export -f job
python3 - <<'P' | xargs -P4 -L1 bash -c 'job $0 $1 $2 $3'
import json,os
for e in os.environ['EPS'].split():
    n=round(json.load(open(f'meta{e}.json'))['dur']*60)
    for s in range(4):print(e,s,n*s//4,n*(s+1)//4)
P
for e in $EPS; do for s in 0 1 2 3; do echo "file r${e}_$s.mp4"; done > l$e.txt; ffmpeg -v error -y -f concat -safe 0 -i l$e.txt -i master$e.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -r 60 -g 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -maxrate 14M -bufsize 20M -c:a aac -b:a 320k -movflags +faststart GTECH-ep$e.mp4; ls -la GTECH-ep$e.mp4; done; echo ALLDONE
