import numpy as np
from PIL import Image
N=48;S=384;T=2*np.pi
y,x=np.mgrid[0:S,0:S]/S*T;px=x-250.;py=y-250.
cols=8;sh=Image.new('L',(S*cols,S*(N//cols)))
K=[(1,-1),(-1,2),(2,1),(-1,-2),(1,2)]
for f in range(N):
    t=T*f/N;ix,iy=px.copy(),py.copy();c=np.ones_like(x);it=.005
    for a,b in K:
        nx=px+np.cos(a*t-ix)+np.sin(b*t+iy);ny=py+np.sin(a*t-iy)+np.cos(b*t+ix);ix,iy=nx,ny
        s=np.sin(ix+t*a);co=np.cos(iy+t*a)
        c+=1/np.sqrt((px/np.where(abs(s)<1e-6,1e-6,s/it))**2+(py/np.where(abs(co)<1e-6,1e-6,co/it))**2+1e-9)
    c/=5;c=1.17-np.power(c,1.4);v=np.power(np.abs(c),8).clip(0,1)
    sh.paste(Image.fromarray((v*255).astype('uint8')),((f%cols)*S,(f//cols)*S))
a=np.asarray(sh);o=np.zeros(a.shape+(4,),'uint8');o[...,:3]=255;o[...,3]=a;Image.fromarray(o,'RGBA').save('a/caus.png');sh.crop((0,0,S*3,S)).resize((1152,384)).save('caus.jpg')
# هل البلاطة بتتكرر من غير خط؟
f=a[:S,:S].astype(int);print('seam',abs(f[:,0]-f[:,-1]).mean(),abs(f[0]-f[-1]).mean(),'inside',abs(f[:,100]-f[:,101]).mean())
