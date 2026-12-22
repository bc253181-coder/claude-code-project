from PIL import Image,ImageFilter
import numpy as np
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
for k in 'xi putin trump jobs zuck musk gates altman bush'.split():
    c=np.asarray(Image.open(f'new/{k}_c.png').convert('RGB'))/255.;a=np.asarray(Image.open(f'new/{k}.png').convert('RGBA'))[...,3]/255.
    a=ss(.3,.85,a);Y=np.arange(1200)[:,None]/1200
    if k=='trump':
        m=ss(.10,.2,np.asarray(Image.fromarray((c.max(2)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(9)))/255.);a=np.maximum(a,m*ss(.5,.62,Y));c=np.clip(c*1.25,0,1)
    if k=='zuck':c=np.clip(c*[1.02,1.0,.84],0,1)
    if k=='jobs':
        m=ss(.22,.36,np.asarray(Image.fromarray((c[...,:2].max(2)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(3)))/255.);a=np.maximum(a,m*ss(.5,.55,Y))
    Image.fromarray((np.dstack([c,a])*255).astype('uint8')).save(f'{k}.png')
