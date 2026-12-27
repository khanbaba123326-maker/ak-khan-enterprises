# Makes the web pictures of one product.
#   python tools/pictures/add.py <slug> photo1.jpg photo2.jpg ...
# The first photo must show the whole product on white (or be a PNG without background): it becomes the card picture.
# A photo that fills the whole frame (a scene) is written with a * in front:  "*photo2.jpg"
# Afterwards set "im" (number of photos) and "k" (w = white ground, p = scene) of the product in tools/site/data/catalog.json.
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from tile import product,scene
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','img'))
slug,files=sys.argv[1],sys.argv[2:]; kinds=[]
for i,f in enumerate(files,1):
    p=f.startswith('*'); im=Image.open(f.lstrip('*')); im.load(); im=im if im.mode in('RGB','RGBA') else im.convert('RGBA'); make=scene if p else product; kinds.append('p' if p else 'w')
    big=make(im,1100,.23); big.save(f'{ROOT}/p/{slug}-{i}.webp','WEBP',quality=80,method=4); big.resize((140,140),Image.LANCZOS).save(f'{ROOT}/t/{slug}-{i}.webp','WEBP',quality=72)
    if i==1: make(im,480,.34).save(f'{ROOT}/s/{slug}.webp','WEBP',quality=82)
print(slug,'"im":',len(files),'"k":',kinds)
