export NODE_PATH=$(npm root -g)
job(){ for i in 1 2;do EP=$1 node ren.js $3 $4 rend/r$1_$2 && [ -s rend/r$1_$2.mp4 ] && break;done; }
export -f job
xargs -P4 -L1 bash -c 'job $0 $1 $2 $3' < jobs.txt; echo SLICES $(ls rend/r?_?.mp4|wc -l)
