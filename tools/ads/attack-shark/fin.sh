# bash fin.sh: تجميع النسختين ومراجعة
for s in 0 1 2;do echo "file rend/s$s.mp4";done > l.txt
V="-map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart"
ffmpeg -v error -y -f concat -safe 0 -i l.txt -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -r 60 -g 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -maxrate 9M -bufsize 16M -an pic.mp4
ffmpeg -v error -y -i pic.mp4 -i mS.wav $V GTECH-attack-shark.mp4
ffmpeg -v error -y -i pic.mp4 -i mN.wav $V GTECH-attack-shark-no-song.mp4
ffmpeg -v error -y -i pic.mp4 -i mV.wav $V GTECH-attack-shark-for-voice.mp4
for F in GTECH-attack-shark GTECH-attack-shark-no-song GTECH-attack-shark-for-voice;do echo "== $F $(stat -c %s $F.mp4)";ffprobe -v error -show_entries stream=codec_type,width,height,nb_frames,duration -of csv=p=0 $F.mp4;ffmpeg -hide_banner -nostats -i $F.mp4 -map 0:a -af ebur128=peak=true:framelog=quiet -f null - 2>&1|grep -E ' I:|Peak:';done
ffmpeg -hide_banner -nostats -i pic.mp4 -vf scale=270:-1,freezedetect=n=-60dB:d=0.5,blackdetect=d=0.1 -an -f null - 2>&1|grep -E 'freeze_(start|dur)|black_'
ffmpeg -v error -y -i pic.mp4 -vf "fps=2.2,scale=200:-1,tile=14x6" -frames:v 1 -update 1 sheet.jpg;echo FIN
