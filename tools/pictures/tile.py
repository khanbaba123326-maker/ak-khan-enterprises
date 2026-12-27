# makes the shop's picture tiles: product on one calm studio ground, the complete AK Khan logo always top left
from PIL import Image,ImageFilter
import numpy as np, math
from cls import flat
L=Image.open(__file__.replace('tile.py','logo-mask.png')); LR=L.width/L.height
def ground(s):
    y,x=np.mgrid[0:s,0:s].astype(np.float32)/s; r=np.sqrt((x-.5)**2+(y-.46)**2)/.72; r=np.clip(r,0,1)**1.7
    c0=np.array([250,250,251],np.float32); c1=np.array([236,236,239],np.float32); return c0*(1-r[...,None])+c1*r[...,None]
G={}
def stamp(im,w,dark,m=.055,op=.92):
    s=im.width; lw=round(s*w); lh=round(lw/LR); k=L.resize((lw,lh),Image.LANCZOS).point(lambda v:int(v*op)); p=round(s*m); im.paste((14,14,16) if dark else (255,255,255),(p,p,p+lw,p+lh),k); return im
def bbox(im):
    if im.mode=='RGBA' and im.getchannel('A').getextrema()[0]<250:
        a=np.asarray(im.getchannel('A')); ink=a>18
    else: ink=np.asarray(flat(im)).min(2)<236
    k=max(1,im.width//500); q=ink[::k,::k]; r=np.where(q.sum(1)>0)[0]; c=np.where(q.sum(0)>0)[0]
    if len(r)==0: return None
    return (int(c[0]*k),int(r[0]*k),int(min(im.width,(c[-1]+1)*k)),int(min(im.height,(r[-1]+1)*k)))
def white(im):
    # a flat, nearly white background is lifted to pure white, so no box shows on the studio ground
    if im.mode!='RGB': return im
    a=np.asarray(im); e=np.concatenate([a[:3].reshape(-1,3),a[-3:].reshape(-1,3),a[:,:3].reshape(-1,3),a[:,-3:].reshape(-1,3)]).astype(int); m=np.median(e,0)
    if m.min()>=222 and m.min()<254 and (np.abs(e-m).max(1)<=5).mean()>.8: return Image.merge('RGB',[c.point([min(255,round(v*255/max(1,m[i]-1))) for v in range(256)]) for i,c in enumerate(im.split())])
    return im
def product(im,s=1200,lw=.24,fill=1.0,mw=.80,mh=.70):
    im=white(im) if im.mode in('RGB','RGBA') else im.convert('RGBA'); b=bbox(im); 
    if not b: return None
    w,h=b[2]-b[0],b[3]-b[1]
    k=min(s*mw/w,s*mh/h,s*.60*fill/math.sqrt(w*h)); k=min(k,1.7*max(1,s/1200)) if max(w,h)<700 else k
    if s not in G: G[s]=ground(s)
    g=G[s].copy(); zh=h*k; cy=s*.535; y0=cy-zh/2; y0=min(max(y0,s*.17),s-zh-s*.05) if zh<s*.78 else (s-zh)/2; x0=(s-w*k)/2
    # the whole photo is laid down (with its own soft shadow), only the scale and place come from the product itself
    ox,oy=x0-b[0]*k,y0-b[1]*k; X0,Y0=max(0,round(ox)),max(0,round(oy)); X1,Y1=min(s,round(ox+im.width*k)),min(s,round(oy+im.height*k))
    box=((X0-ox)/k,(Y0-oy)/k,min(im.width,(X1-ox)/k),min(im.height,(Y1-oy)/k)); box=(max(0,box[0]),max(0,box[1]),box[2],box[3])
    c=im.resize((X1-X0,Y1-Y0),Image.LANCZOS,box=box,reducing_gap=3.0)
    if k>1.05: c=c.filter(ImageFilter.UnsharpMask(1.4,60,2))
    a=np.asarray(c).astype(np.float32); t=g[Y0:Y1,X0:X1]
    if a.shape[2]==4: al=a[...,3:]/255; t[:]=a[...,:3]*al+t*(1-al)
    else:
        m=a.min(2,keepdims=True); f=np.clip((m-243)/9,0,1); n=a/255; t[:]=t*(n*(1-f)+f)
    o=Image.fromarray(np.clip(g+.5,0,255).astype('uint8')); return stamp(o,lw,True)
def detail(im,s=1200,lw=.24):
    # a close look: the photo fills the tile, its white background takes the studio ground
    im=white(flat(im)); W,H=im.size; w=min(W,H); im=im.resize((s,s),Image.LANCZOS,box=((W-w)/2,(H-w)/2,(W+w)/2,(H+w)/2)); 
    if s not in G: G[s]=ground(s)
    o=Image.fromarray(np.clip(G[s]*(np.asarray(im).astype(np.float32)/255)+.5,0,255).astype('uint8')); q=np.asarray(o.crop((round(s*.05),round(s*.05),round(s*(.06+lw)),round(s*(.06+lw/LR))))).astype(float)@[.299,.587,.114]; return stamp(o,lw,q.mean()>130,op=.96)
def scene(im,s=1200,lw=.24,fx=.5,fy=.5,ar=1):
    im=flat(im); W,H=im.size; w=min(W,H*ar); h=w/ar; x=(W-w)*fx; y=(H-h)*fy; z=(s,round(s/ar)); im=im.resize(z,Image.LANCZOS,box=(x,y,x+w,y+h))
    q=np.asarray(im.crop((round(s*.05),round(s*.05),round(s*(.06+lw)),round(s*(.06+lw/LR))))).astype(float)@[.299,.587,.114]; dark=q.mean()>150
    return stamp(im,lw,dark,op=.96)
def product2(im,al,s=1200,lw=.24,mw=.80,mh=.70,lo=(241,241,243),hi=(226,226,230)):
    # product with its own mask al (0..1): opaque inside, soft shadow outside, on a slightly deeper ground
    im=flat(im); b=bbox(im); 
    if not b: return None
    w,h=b[2]-b[0],b[3]-b[1]; k=min(s*mw/w,s*mh/h,s*.60/math.sqrt(w*h)); k=min(k,1.7*max(1,s/1200)) if max(w,h)<700 else k
    y,x=np.mgrid[0:s,0:s].astype(np.float32)/s; r=np.clip(np.sqrt((x-.5)**2+(y-.46)**2)/.72,0,1)**1.7; g=np.array(lo,np.float32)*(1-r[...,None])+np.array(hi,np.float32)*r[...,None]
    zh=h*k; cy=s*.535; y0=cy-zh/2; y0=min(max(y0,s*.17),s-zh-s*.05) if zh<s*.78 else (s-zh)/2; x0=(s-w*k)/2; ox,oy=x0-b[0]*k,y0-b[1]*k
    X0,Y0=max(0,round(ox)),max(0,round(oy)); X1,Y1=min(s,round(ox+im.width*k)),min(s,round(oy+im.height*k)); box=(max(0,(X0-ox)/k),max(0,(Y0-oy)/k),min(im.width,(X1-ox)/k),min(im.height,(Y1-oy)/k)); z=(X1-X0,Y1-Y0)
    c=im.resize(z,Image.LANCZOS,box=box,reducing_gap=3.0); A=np.asarray(Image.fromarray((al*255).astype('uint8')).resize(z,Image.LANCZOS,box=box)).astype(np.float32)[...,None]/255
    if k>1.05: c=c.filter(ImageFilter.UnsharpMask(1.4,60,2))
    a=np.asarray(c).astype(np.float32); t=g[Y0:Y1,X0:X1]; m=a.min(2,keepdims=True); f=np.clip((m-243)/9,0,1); mul=t*(a/255*(1-f)+f); t[:]=a*A+mul*(1-A)
    return stamp(Image.fromarray(np.clip(g+.5,0,255).astype('uint8')),lw,True)
