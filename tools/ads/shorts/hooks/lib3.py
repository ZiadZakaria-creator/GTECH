# بيضيف الشروحات 11 و12 و13 للمكتبة بالكابشن والبرومبت ونسخة الصوت
import json,os
from caps3 import C,ORDER,cap
from prompt3 import text
U=json.load(open('up3.json'))
P='../lib/items.json';d=json.load(open(P));ks=['hook-11','hook-12','hook-13'];S=[34,36,35]
d['v']=[x for x in d['v'] if x['k'] not in ks];V=[];I=[]
for i,k in enumerate(ORDER):
    f=f'GTECH-short-{k}.mp4';n=os.path.getsize(f)
    V.append({'t':f'شورتس شرح {i+11}: '+C[k][0],'k':ks[i],'w':1080,'h':1920,'s':S[i],'mb':round(n/1048576,1),'snd':1,'d':'2026-12-31','u':'/_blob/'+U[i],'cap':cap(k),'pr':text(i+11).strip(),'vu':f'v/{ks[i]}.bin','vn':n})
    I.append({'t':f'كفر شورتس شرح {i+11}: '+C[k][0],'c':'cover','d':'2026-12-31','f':{'story':f'{431+i}.jpg'},'cap':cap(k)})
d['i']=[x for x in d['i'] if x['f'].get('story') not in ('431.jpg','432.jpg','433.jpg')]
d['v']=V+d['v'];d['i']=I+d['i'];json.dump(d,open(P,'w'),ensure_ascii=False,separators=(',',':'));print(len(d['v']),len(d['i']),os.path.getsize(P))
