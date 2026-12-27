# classify a picture: 'w' = product on white, else 'p' ; returns (kind, bbox of the product, share of the frame)
from PIL import Image,ImageChops
import numpy as np
def flat(im,bg=(255,255,255)):
    if im.mode in('RGBA','LA','P'):
        im=im.convert('RGBA'); b=Image.new('RGBA',im.size,bg+(255,)); b.alpha_composite(im); return b.convert('RGB')
    return im.convert('RGB')
def kind(f,s=240):
    im=Image.open(f); z=im.size
    if im.mode not in('RGBA','P','LA'): im.draft('RGB',(s*2,s*2))
    im=flat(im); im.thumbnail((s,s)); a=np.asarray(im).astype(int); h,w,_=a.shape; m=a.min(2)
    e=np.concatenate([a[:4].reshape(-1,3),a[-4:].reshape(-1,3),a[:,:4].reshape(-1,3),a[:,-4:].reshape(-1,3)]); wh=(e.min(1)>=238).mean()
    ink=m<232; r=np.where(ink.any(1))[0]; c=np.where(ink.any(0))[0]
    if len(r)==0: return 'e',None,0,z
    b=(c[0]/w,r[0]/h,(c[-1]+1)/w,(r[-1]+1)/h); return ('w' if wh>.93 else 'p'),b,round(float(ink.mean()),3),z
