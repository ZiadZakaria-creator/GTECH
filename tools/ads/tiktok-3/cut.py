import numpy as np
from PIL import Image
from scipy import ndimage as nd
R='/home/user/GTECH/images/'
J=[(f'r{i}',f'{R}jbl-clip5-red/jbl-clip5-red-{i}.jpg',243,2)for i in(1,2,3,4,5)]+[(f'c{i}',f'{R}jbl-clip5-camo/jbl-clip5-camo-{i}.jpg',243,2)for i in(1,2)]+[('v1','p73-1.jpg',235,2),('v3','p73-3.jpg',235,2),('mk','p66-1.jpg',150,2),('mp','p67-1.jpg',243,2),('pad',R+'havit-mp845/havit-mp845-1.jpg',235,2)]
for n,f,T,K in J:
    im=Image.open(f).convert('RGB');im=im.resize((im.width*K,im.height*K),Image.LANCZOS);a=np.asarray(im).astype(float)
    w=a.min(2)>=T;l,k=nd.label(w);b=set(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]]))-{0}
    sz=nd.sum(w,l,range(1,k+1))
    if n[0] in'rcv':b|={i+1 for i,s in enumerate(sz) if s>40000}
    m=~np.isin(l,list(b));m=nd.binary_opening(m,iterations=3);l,k=nd.label(m);s=nd.sum(m,l,range(1,k+1));m=l==(1+int(np.argmax(s)))
    if n in('mk','mp'):
        m=nd.binary_closing(np.pad(m,80),iterations=30)[80:-80,80:-80];m=nd.binary_fill_holes(m);m=nd.gaussian_filter(m.astype(float),7)>.5
    # ظل فاتح تحت المنتج يتشال
    if n[0] in'rv':
        sat=a.max(2)-a.min(2);bad=(sat<26)&(a.min(2)>120);bad=nd.binary_opening(bad,iterations=2);l,k=nd.label(m&~bad);s=nd.sum(m&~bad,l,range(1,k+1));m=l==(1+int(np.argmax(s)));m=nd.binary_closing(m,iterations=6)&(~w)
    m=nd.binary_erosion(m,iterations=3);al=nd.gaussian_filter(m.astype(float),1.2)
    core=nd.binary_erosion(m,iterations=3);ix=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);c=a.copy();e=~core;c[e]=a[ix[0][e],ix[1][e]]
    r=Image.fromarray(np.dstack([c,al*255]).clip(0,255).astype('uint8'),'RGBA');r=r.crop(r.getchannel('A').getbbox());r.save(f'a/{n}.png');print(n,r.size)
# صورة الماوس البينك القريبة: الخلفية متدرجة فبنمسح الكلام الإنجليزي والدايرة ونكمّلها
im=Image.open('p67-3.jpg').convert('RGB');a=np.asarray(im).astype(float);H,W,_=a.shape;y,x=np.mgrid[0:H,0:W]
bg=((y<330)&(y>275)&(x<400))|((y<100)&(x>620))|((y>150)&(y<330)&(x>865))|((y<14))|((x>470)&(x<530)&(y>120)&(y<330))
F=lambda x,y:np.stack([np.ones_like(x),x,y,x*y,x*x,y*y],-1);X=F(x/W,y/H)
er=((x-702)**2+(y-255)**2<166**2)|(y<275)
er|=(y<345)&(x<530)
for c in range(3):
    k,*_=np.linalg.lstsq(X[bg],a[...,c][bg],rcond=None);v=X@k;q=nd.gaussian_filter(er.astype(float),2);a[...,c]=a[...,c]*(1-q)+v*q
Image.fromarray(a.clip(0,255).astype('uint8')).resize((1800,1800),Image.LANCZOS).save('a/mac.png')
