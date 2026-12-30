# تجميع ومراجعة: bash fin.sh 1 net
e=$1;n=$2;F=GTECH-short-$n.mp4
for s in 0 1 2 3;do echo "file rend/r${e}_$s.mp4";done > l$e.txt
ffmpeg -v error -y -f concat -safe 0 -i l$e.txt -i master$e.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r 60 -g 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -maxrate 14M -bufsize 20M -c:a aac -b:a 320k -movflags +faststart $F
{ echo "== $n"; ffprobe -v error -show_entries stream=codec_type,width,height,nb_frames,duration -of csv $F; python3 alev.py $F master$e.wav
ffmpeg -hide_banner -nostats -i $F -map 0:a -af ebur128=peak=true:framelog=quiet -f null - 2>&1|grep -E ' I:|Peak:'
ffmpeg -hide_banner -nostats -i $F -vf scale=270:-1,freezedetect=n=-60dB:d=0.7,blackdetect=d=0.1 -an -f null - 2>&1|grep -E 'freeze_(start|dur)|black_'
ffmpeg -v error -y -i $F -vf fps=1,scale=196:-1,tile=9x3 -frames:v 1 -update 1 sheet$e.jpg; ls -la $F; echo "FIN $e"; } > fin$e.log 2>&1
