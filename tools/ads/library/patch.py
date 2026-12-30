# نسخة الصوت من غير تكرار الفيديو: ملف صغير فيه الصوت الجديد بس، والصفحة بتركّبه على الفيديو الأصلي
# python3 patch.py <key> <main.mp4> <for-voice.mp4>
import subprocess,json,struct,sys,hashlib
k,F,V=sys.argv[1:4];S='/tmp/claude-0/s/311022657943/scratchpad/';T=S+f'vp/{k}.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',F,'-i',V,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',T],check=True)
pk=lambda f:[tuple(map(int,l.strip(',').split(',')[:2])) for l in subprocess.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=size,pos','-of','csv=p=0',f],text=True).split()]
a=open(F,'rb').read();b=open(T,'rb').read();A=pk(F);B=pk(T);assert len(A)==len(B)
ops=[];lit=b'';q=0
for (sa,pa),(sb,pb) in sorted(zip(A,B),key=lambda x:x[1][1]):
    assert sa==sb and a[pa:pa+sa]==b[pb:pb+sb]
    if pb>q:ops.append([-1,pb-q]);lit+=b[q:pb]
    if ops and ops[-1][0]>=0 and ops[-1][0]+ops[-1][1]==pa:ops[-1][1]+=sa
    else:ops.append([pa,sa])
    q=pb+sb
if q<len(b):ops.append([-1,len(b)-q]);lit+=b[q:]
h=json.dumps(ops,separators=(',',':')).encode();o=struct.pack('>I',len(h))+h+lit
open(S+f'vp/{k}.bin','wb').write(o)
n=struct.unpack('>I',o[:4])[0];p=4+n;r=b''.join
out=[]
for f,l in json.loads(o[4:p]):
    if f<0:out.append(o[p:p+l]);p+=l
    else:out.append(a[f:f+l])
assert r(out)==b
print(k,'main',hashlib.sha256(a).hexdigest()[:16],'patch',round(len(o)/1048576,2),'MB of',round(len(b)/1048576,1),'ops',len(ops))
