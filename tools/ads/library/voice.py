# بيضيف البرومبت ونسخة الصوت لقائمة المكتبة: python3 voice.py
import json,os
from prompt import P,text
S='/tmp/claude-0/s/311022657943/scratchpad/';f=S+'lib/items.json';d=json.load(open(f))
Q={f'hook-{e}':text(e) for e in P}
for k,p in {**{f'yt-{i}':f'yt/GTECH-yt-{i}-prompt.txt' for i in range(1,6)},**{f'reel-{k}':f'tk3/GTECH-reel-{k}-prompt.txt' for k in('69gb','ram','mouse')},'tiktok-3':'tt/GTECH-tiktok-3-prompt.txt','court-film':'court/GTECH-court-film-prompt.txt'}.items():Q[k]=open(S+p).read()
M={l.split()[0]:l.split()[1] for l in open('pj')}
n=0
for x in d['v']:
    if x['k'] in Q:x['pr']=Q[x['k']].strip();x['vu']=f"v/{x['k']}.bin";x['vn']=os.path.getsize(M[x['k']]);n+=1
json.dump(d,open(f,'w'),ensure_ascii=False,separators=(',',':'));print(n,len(Q))
