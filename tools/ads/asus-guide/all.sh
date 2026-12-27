export NODE_PATH=$(npm root -g)
job(){ for i in 1 2;do EP=10 node ren.js $2 $3 r10_$1 && [ -s r10_$1.mp4 ] && break;done; }
export -f job
python3 -c "
n=round(66.6*60)
for s in range(8):print(s,n*s//8,n*(s+1)//8)" | xargs -P4 -L1 bash -c 'job $0 $1 $2'
for s in 0 1 2 3 4 5 6 7; do echo "file r10_$s.mp4"; done > l10.txt
ffmpeg -v error -y -f concat -safe 0 -i l10.txt -i master10.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -r 60 -g 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -maxrate 14M -bufsize 20M -c:a aac -b:a 320k -movflags +faststart GTECH-ASUS-guide.mp4; ls -la GTECH-ASUS-guide.mp4; echo ALLDONE
