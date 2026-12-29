# The picture of every kind of product (img/c): one product on the calm ground of the shop, with the complete logo.
import json, os
import numpy as np
from PIL import Image, ImageFilter

L = Image.open('tools/pictures/logo-mask.png'); W, H = 800, 640
y = np.linspace(0, 1, H)[:, None, None]; g = np.array([241, 239, 235]) * (1 - y) + np.array([227, 223, 216]) * y
g = np.repeat(g, W, 1) + np.random.default_rng(1).normal(0, .5, (H, W, 1))
for k, v in json.load(open('tools/site/data/heroes.json', encoding='utf8')).items():
    if not k.startswith('cat-'): continue
    im = Image.fromarray(g.clip(0, 255).astype('uint8')).convert('RGB'); a = Image.open('img/' + v['d'][0][0] + '.webp').convert('RGBA'); a.thumbnail((560, 430), Image.LANCZOS)
    x, y0 = (W - a.width) // 2, 118 + (430 - a.height) // 2
    s = Image.new('L', (W, H), 0); s.paste(a.getchannel('A'), (x, y0 + 26)); s = s.filter(ImageFilter.GaussianBlur(22)).point(lambda p: int(p * .26)); im.paste((60, 48, 34), (0, 0, W, H), s); im.paste(a, (x, y0), a)
    w = 190; m = L.resize((w, round(w * L.height / L.width)), Image.LANCZOS); im.paste((20, 24, 29), (36, 36, 36 + m.width, 36 + m.height), m)
    im.save('img/c/' + k[4:] + '.webp', 'WEBP', quality=84); print(k, os.path.getsize('img/c/' + k[4:] + '.webp') // 1024, 'KB')
