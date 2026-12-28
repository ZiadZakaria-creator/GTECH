export NODE_PATH=$(npm root -g); EP=17 timeout 50 node cov.js
python3 - <<'P'
from PIL import Image
c=Image.open('cover.png').convert('RGB');c.save('GTECH-tiktok-3-cover.jpg',quality=95,subsampling=0)
W=Image.new('RGB',(1300,1000),'#111');W.paste(c.resize((562,1000),3),(0,0));k=c.crop((0,240,1080,1680));W.paste(k.resize((495,660),3),(590,0));W.paste(k.resize((124,165),3),(1110,0));W.paste(k.resize((124,165),3),(590,700));W.save('cvw.png')
P
