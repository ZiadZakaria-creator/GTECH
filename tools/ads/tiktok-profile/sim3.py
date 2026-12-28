# نفس الخلفية على 3 أشكال شاشات: موبايل زياد (قياس حقيقي من السكرين)، آيفون بجزيرة، وأندرويد قصير فاتح
from PIL import Image,ImageDraw,ImageFont
import numpy as np
ys=np.array([0,80,120,160,200,240,280,320,345]);al=np.array([.88,.88,.843,.74,.57,.36,.17,.03,0])
R=[]
for k in 'ba':
    row=[]
    for ar,top,isl,fg in((2.67,70,0,0),(2.4,60,1,0),(3.0,60,0,255)):
        H=round(923/ar);b=Image.open(f'bg-{k}.png').convert('RGB').resize((923,519));y0=(519-H)//2
        B=np.array(b).astype(float)[y0:y0+H];a=np.interp(np.arange(H)*345/H,ys,al)[:,None,None]
        A=np.full((420,923,3),float(fg));A[:H]=B*a+fg*(1-a);o=Image.fromarray(A.astype('uint8'));d=ImageDraw.Draw(o,'RGBA')
        if isl:d.rounded_rectangle((315,26,608,110),42,fill=(0,0,0,255));top=125
        f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',54)
        for x in(65,765,857):d.ellipse((x-36,top+40,x+36,top+112),fill=(0,0,0,110))
        d.text((37,H-100),'GTECH MASR',font=f,fill=(255-fg,)*3);d.ellipse((672,H-80,886,H+134),fill=(11,27,62,255));row.append(o)
    R.append(row)
W=Image.new('RGB',(3*933,2*430+540),'#777')
for j,r in enumerate(R):
    for i,o in enumerate(r):W.paste(o,(i*933,540+j*430))
for i,k in enumerate('ba'):W.paste(Image.open(f'bg-{k}.png').convert('RGB').resize((950,534)),(i*960,0))
W.resize((W.width*2//3,W.height*2//3)).save('rev.jpg',quality=92)
