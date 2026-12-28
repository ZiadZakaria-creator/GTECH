export NODE_PATH=$(npm root -g)
for s in 0 1 2 3 4 5 6 7;do for e in 16 17 18;do n=$(python3 -c "import json;print(round(json.load(open('meta$e.json'))['dur']*60))");echo $e $s $((n*s/8)) $((n*(s+1)/8));done;done | xargs -P4 -L1 bash -c 'for i in 1 2;do EP=$0 node ren.js $2 $3 r$0_$1 && [ -s r$0_$1.mp4 ] && break;done'
echo SLICES
