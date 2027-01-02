# ليميتر ثابت من غير ضخّ: bash mas.sh in out LUFS
g=0;lu(){ ffmpeg -hide_banner -nostats -i $1 -af ebur128=framelog=quiet -f null - 2>&1|grep ' I:'|awk '{print $2}'; }
for k in 1 2 3 4;do ffmpeg -v error -y -i $1 -af "volume=${g}dB,aresample=192000,alimiter=limit=0.82:attack=2:release=60:level=false,aresample=48000" -c:a pcm_s24le $2; l=$(lu $2); g=$(python3 -c "print(round($g+($3)-($l),2))");done
echo "$2 $l LUFS gain $g"; ffmpeg -hide_banner -nostats -i $2 -af ebur128=peak=true:framelog=quiet -f null - 2>&1|grep -E 'Peak:'
