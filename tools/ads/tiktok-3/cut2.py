import numpy as np
from PIL import Image
from scipy import ndimage as nd
J=[('mp','p67-1.jpg',(370,428,202,366,2.75,0)),('mk','p66-1.jpg',(427,391,185,330,2.7,14.5))]
W=Image.new('RGB',(1800,900),'#2a7a8c')
for i,(n,f,(cx,cy,A,B,p,r)) in enumerate(J):
    im=Image.open(f).convert('RGB');im=im.resize((im.width*2,im.height*2),Image.LANCZOS);a=np.asarray(im).astype(float);y,x=np.mgrid[0:a.shape[0],0:a.shape[1]]/2.
    t=np.radians(r);u=(x-cx)*np.cos(t)+(y-cy)*np.sin(t);v=-(x-cx)*np.sin(t)+(y-cy)*np.cos(t)
    d=(abs(u/A)**p+abs(v/B)**p)**(1/p);al=np.clip((1-d)*A*2/1.6,0,1)
    r_=Image.fromarray(np.dstack([a,al*255]).clip(0,255).astype('uint8'),'RGBA');r_=r_.crop(r_.getchannel('A').getbbox());r_.save(f'a/{n}.png')
    q=r_.copy();q.thumbnail((880,880));W.paste(q,(20+i*900,10),q)
W.save('cut2.jpg',quality=92)
