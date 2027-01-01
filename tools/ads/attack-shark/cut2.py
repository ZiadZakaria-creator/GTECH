import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
P={'dw':[(5,372),(70,235),(172,18),(207,2),(320,40),(460,88),(472,66),(494,66),(497,97),(515,101),(518,80),(538,82),(538,115),(702,182),(722,215),(730,345),(715,372),(600,405),(400,448),(215,466),(100,430),(8,395)],
'db':[(8,362),(11,325),(61,203),(120,100),(180,18),(207,4),(440,79),(457,84),(462,62),(480,62),(482,93),(500,97),(502,74),(518,74),(520,105),(652,157),(664,186),(684,202),(697,262),(698,328),(686,345),(560,385),(350,430),(250,438),(190,433),(90,398),(20,372)]}
for n,p in P.items():
    im=Image.open(f'f/{n}.png');m=Image.new('L',(im.width*4,im.height*4));ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in p],fill=255);m=m.resize(im.size,Image.LANCZOS)
    al=nd.gaussian_filter(np.asarray(m).astype(float),1.1);a=np.asarray(im).copy();a[...,3]=al;r=Image.fromarray(a,'RGBA');r.crop(r.getbbox()).save(f'a/{n}.png')
# الحواف البيضا حوالين الماوسات السودا
for n in('v6','x8','v6s','x11','v3'):
    im=Image.open(f'f/{n}.png');a=np.asarray(im).astype(float);m=np.pad(a[...,3]>128,20)
    c=np.pad(a[...,:3],((20,20),(20,20),(0,0)))
    if n in('v6','x8','v6s'):
        # امسح أي فاتح لازق في الحافة
        br=c.min(2)>105;edge=m&~nd.binary_erosion(m,iterations=9);m&=~(br&edge);m=nd.binary_opening(m,iterations=7);m=nd.gaussian_filter(m.astype(float),4)>.5;k=3
    else: m=nd.gaussian_filter(m.astype(float),3)>.5;k=2
    m=nd.binary_erosion(m,iterations=k);al=nd.gaussian_filter(m.astype(float),1.2)
    core=nd.binary_erosion(m,iterations=4);ix=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);q=~core;d=c.copy();d[q]=c[ix[0][q],ix[1][q]]
    r=Image.fromarray(np.dstack([d,al*255]).clip(0,255).astype('uint8'),'RGBA');r.crop(r.getchannel('A').getbbox()).save(f'a/{n}.png')
W=Image.new('RGB',(2900,900),'#ff9a7a');x=10
for n in('x11','v3','v6','x8','v6s','dw','db'):
    t=Image.open(f'a/{n}.png');t.thumbnail((430,880));W.paste(t,(x,10),t);x+=t.width+12
W.crop((0,0,x,900)).save('cut.jpg',quality=93)
