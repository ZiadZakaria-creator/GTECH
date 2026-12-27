J=$(ffmpeg -hide_banner -i mix$1.wav -af loudnorm=I=-14:TP=-2:LRA=20:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p'); eval $(echo "$J" | python3 -c "
import json,sys;j=json.load(sys.stdin);print(f\"A={j['input_i']} B={j['input_tp']} C={j['input_lra']} D={j['input_thresh']} O={j['target_offset']}\")")
ffmpeg -v error -y -i mix$1.wav -af "loudnorm=I=-14:TP=-2:LRA=20:measured_I=$A:measured_TP=$B:measured_LRA=$C:measured_thresh=$D:offset=$O:linear=true,aresample=48000" -c:a pcm_s24le master$1.wav; ffmpeg -v error -y -i master$1.wav -c:a aac -b:a 320k master$1.m4a
