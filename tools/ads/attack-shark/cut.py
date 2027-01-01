import numpy as np
from PIL import Image
from scipy import ndimage as nd
I='/home/user/GTECH/images/'
# اسم، ملف، صندوق القص بالنسبة، حد الأبيض، K
J=[('x11','x11/x11-1.jpg',(0,0,.545,1),2),('v3','as-v3pro/as-v3pro-1.jpg',(0,0,.56,1),2),('v6','as-v6/as-v6-2.jpg',(0,0,1,1),2),('x8','as-x8pro/as-x8pro-1.jpg',(0,0,1,1),2),
('v6s','as-v6/as-v6-3.jpg',(0,0,1,1),2),('dw','x11/x11-1.jpg',(.55,.62,.97,.945),3),('db','as-v6/as-v6-1.jpg',(.548,.6,.96,.9),3)]
W=Image.new('RGB',(2800,1000),'#1f8f9c');x0=10
for n,f,b,K in J:
    im=Image.open(I+f).convert('RGB');w,h=im.size;im=im.crop((int(b[0]*w),int(b[1]*h),int(b[2]*w),int(b[3]*h)));im=im.resize((im.width*2,im.height*2),Image.LANCZOS)
    a=np.asarray(im).astype(float);T=252.5
    w_=a.min(2)>=T;l,k=nd.label(w_);e=set(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]]))-{0};m=~np.isin(l,list(e))
    m=nd.binary_opening(m,iterations=4);l,k=nd.label(m);s=nd.sum(m,l,range(1,k+1));m=l==(1+int(np.argmax(s)));m=nd.binary_closing(np.pad(m,30),iterations=10)[30:-30,30:-30];m=nd.binary_fill_holes(m)
    m=nd.gaussian_filter(m.astype(float),3)>.5
    m=nd.binary_erosion(m,iterations=K);al=nd.gaussian_filter(m.astype(float),1.2)
    core=nd.binary_erosion(m,iterations=3);ix=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);c=a.copy();q=~core;c[q]=a[ix[0][q],ix[1][q]]
    r=Image.fromarray(np.dstack([c,al*255]).clip(0,255).astype('uint8'),'RGBA');r=r.crop(r.getchannel('A').getbbox());r.save(f'f/{n}.png');print(n,r.size)
    t=r.copy();t.thumbnail((390,960));W.paste(t,(x0,20),t);x0+=t.width+10
W.crop((0,0,x0,1000)).save('cut.jpg',quality=92)
