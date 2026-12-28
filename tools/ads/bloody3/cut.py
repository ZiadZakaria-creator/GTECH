import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
I='/home/user/GTECH/images/'
J=[('w60','bloody-w60-red/bloody-w60-red-1.jpg',246),('w63','bloody-w63-proxy-boom/bloody-w63-proxy-boom-1.jpg',246),('w95','bloody-w95-naraka/bloody-w95-naraka-1.jpg',253),
('w60b','bloody-w60-red/bloody-w60-red-2.jpg',246),('w63b','bloody-w63-proxy-boom/bloody-w63-proxy-boom-2.jpg',246),('w95b','bloody-w95-naraka/bloody-w95-naraka-2.jpg',253)]
for n,f,T in J:
    im=Image.open(I+f).convert('RGB');im=im.resize((1800,1800),Image.LANCZOS);a=np.asarray(im).astype(float)
    w=a.min(2)>=T;l,k=nd.label(w);b=set(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]]))-{0};bg=np.isin(l,list(b))
    m=~bg;m=nd.binary_opening(m,iterations=3);l,k=nd.label(m);s=nd.sum(m,l,range(1,k+1));m=l==(1+int(np.argmax(s)));m=nd.binary_fill_holes(m)
    if T==253:m=nd.gaussian_filter(m.astype(float),10)>.55
    er=9 if T==253 else 4
    m=nd.binary_erosion(m,iterations=er);al=nd.gaussian_filter(m.astype(float),1.3)
    # الوان الحافة من جوه الماوس عشان مايبانش خط أبيض
    core=nd.binary_erosion(m,iterations=4);ix=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);c=a.copy();e=~core;c[e]=a[ix[0][e],ix[1][e]]
    r=Image.fromarray(np.dstack([c,al*255]).clip(0,255).astype('uint8'),'RGBA');bb=r.getchannel('A').getbbox();r=r.crop(bb);r.save(n+'.png');print(n,r.size)
W=Image.new('RGB',(2100,900),'#2a7a8c')
for i,j in enumerate(J):
    r=Image.open(j[0]+'.png');r.thumbnail((330,860));W.paste(r,(10+i*348,20),r)
W.save('cut.jpg',quality=92)
