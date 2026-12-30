# بيضيف الشروحات 8 و9 و10 للمكتبة بالكابشن والبرومبت ونسخة الصوت
import json,os
from caps2 import C,ORDER,cap
from prompt2 import text
U=['63d3d2af23733f3d4562f028837c979f','6f9e3a0cbb379b65e19dc2c112ba8a55','95316aa695ac4c0ba420d8165e1b63da']
P='../lib/items.json';d=json.load(open(P));ks=['hook-8','hook-9','hook-10'];S=[29,30,29]
d['v']=[x for x in d['v'] if x['k'] not in ks];V=[];I=[]
for i,k in enumerate(ORDER):
    f=f'GTECH-short-{k}.mp4';n=os.path.getsize(f)
    V.append({'t':f'شورتس شرح {i+8}: '+C[k][0],'k':ks[i],'w':1080,'h':1920,'s':S[i],'mb':round(n/1048576,1),'snd':1,'d':'2026-12-30','u':'/_blob/'+U[i],'cap':cap(k),'pr':text(i+8).strip(),'vu':f'v/{ks[i]}.bin','vn':n})
    I.append({'t':f'كفر شورتس شرح {i+8}: '+C[k][0],'c':'cover','d':'2026-12-30','f':{'story':f'{428+i}.jpg'},'cap':cap(k)})
d['i']=[x for x in d['i'] if not x['t'].startswith('كفر شورتس شرح ')]
d['v']=V+d['v'];d['i']=I+d['i'];json.dump(d,open(P,'w'),ensure_ascii=False,separators=(',',':'));print(len(d['v']),len(d['i']),os.path.getsize(P))
