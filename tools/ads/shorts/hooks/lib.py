# بيضيف السبعة لقائمة المكتبة: python3 lib.py '{"net":"/_blob/..",...}'
import json,sys,os,subprocess
from caps import C,ORDER,cap
U=json.loads(sys.argv[1]);P=os.path.expanduser('../lib/items.json');d=json.load(open(P));K={k:f'hook-{i+1}' for i,k in enumerate(ORDER)}
d['v']=[x for x in d['v'] if x['k'] not in K.values()]
new=[]
for i,k in enumerate(ORDER):
    f=f'GTECH-short-{k}.mp4';s=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
    new.append({'t':f'شورتس هوك {i+1}: '+C[k][0],'k':K[k],'w':1080,'h':1920,'s':round(s),'mb':round(os.path.getsize(f)/1048576,1),'snd':1,'d':'2026-12-30','u':U[k],'cap':cap(k)})
d['v']=new+d['v']
T={'t':'كفر شورتس هوك '}
d['i']=[x for x in d['i'] if not x['t'].startswith(T['t'])]
d['i']=[{'t':T['t']+f'{i+1}: '+C[k][0],'c':'cover','d':'2026-12-30','f':{'story':f'{421+i}.jpg'},'cap':cap(k)} for i,k in enumerate(ORDER)]+d['i']
json.dump(d,open(P,'w'),ensure_ascii=False,separators=(',',':'));print(len(d['v']),len(d['i']),[x['k'] for x in d['v'][:9]])
