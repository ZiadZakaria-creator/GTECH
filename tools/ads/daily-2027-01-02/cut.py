import numpy as np
from PIL import Image
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor as P
def go(a):
    n,T,hole=a;im=Image.open(f'src/{n}.jpg').convert('RGB');k=2000/max(im.size);im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS);a=np.asarray(im).astype(float)
    w=a.min(2)>=T;l,c=nd.label(w);b=set(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]]))-{0}
    if hole:
        s=nd.sum(w,l,range(1,c+1));b|={i+1 for i in range(c) if s[i]>hole}
    m=~np.isin(l,list(b));m=nd.binary_opening(m,iterations=2);l,c=nd.label(m);s=nd.sum(m,l,range(1,c+1));m=l==(1+int(np.argmax(s)))
    if not hole:m=nd.binary_fill_holes(m)
    m=nd.binary_erosion(m,iterations=3);al=nd.gaussian_filter(m.astype(float),1.2);core=nd.binary_erosion(m,iterations=4)
    ix=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);o=a.copy();e=~core;o[e]=a[ix[0][e],ix[1][e]]
    r=Image.fromarray(np.dstack([o,al*255]).clip(0,255).astype('uint8'),'RGBA');r=r.crop(r.getchannel('A').getbbox());r.save(n+'.png');return n,r.size
if __name__=='__main__':
    J=[('27-1',244,0),('27-3',244,0),('35-1',244,1500),('35-3',244,1500),('34-1',244,0),('78-3',244,0),('78-1',244,0)]
    with P(3) as p:print(list(p.map(go,J)))
    W=Image.new('RGB',(1500,760),'#e86a3a')
    for i,j in enumerate(J):r=Image.open(j[0]+'.png');r.thumbnail((360,370));W.paste(r,(6+i%4*374,6+i//4*380),r)
    W.save('cut.jpg',quality=92)
