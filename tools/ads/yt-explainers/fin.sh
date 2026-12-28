# نسختين: كاملة بالمزيكا (المكتبة) ونسخة المزيكا الواطية (للمعلّق). نفس الصورة بالظبط
e=$1; V="-c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -r 60 -g 120 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -maxrate 6M -bufsize 12M"
for s in 0 1 2 3; do echo "file r${e}_$s.mp4"; done > l$e.txt
ffmpeg -v error -y -f concat -safe 0 -i l$e.txt -i master$e.wav -map 0:v -map 1:a $V -c:a aac -b:a 256k -movflags +faststart GTECH-yt-$e.mp4 && ffmpeg -v error -y -i GTECH-yt-$e.mp4 -i bed$e.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart GTECH-yt-$e-for-voice.mp4; ls -la GTECH-yt-$e*.mp4; echo done$e
