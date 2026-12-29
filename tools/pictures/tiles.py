# Small pictures for the lists: every cut-out product (img/o) in its true colours, at most 520 pixels.
import os, sys
from multiprocessing import Pool
from PIL import Image

def one(f):
    a = Image.open('img/o/' + f).convert('RGBa'); a.thumbnail((520, 520), Image.LANCZOS); a = a.convert('RGBA')
    a.save('img/t/' + f, 'WEBP', quality=80, alpha_quality=90, method=4); return os.path.getsize('img/t/' + f)

if __name__ == '__main__':
    L = sys.argv[1:] or sorted(os.listdir('img/o'))
    with Pool(4) as p: S = p.map(one, L, chunksize=24)
    print(len(S), 'pictures', round(sum(S) / 1e6, 1), 'MB')
