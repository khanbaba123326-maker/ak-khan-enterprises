"""One product for the mirror lake: a clean cut-out (img/o/<slug>.webp) and how it stands there (tools/site/data/look.json).

python tools/pictures/sky.py <slug> <photo>      photo: PNG with a clear background, or a photo on white (then `pip install rembg` is needed)
"""
import hashlib, json, pathlib, sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parents[2]
DATA = ROOT / 'tools/site/data'


def cut(path):
    im = Image.open(path).convert('RGBA')
    im.thumbnail((1500, 1500), Image.LANCZOS)
    if (np.asarray(im.getchannel('A').resize((64, 64))) < 20).mean() > .08:
        return im                                   # the maker already took the background away
    from rembg import new_session
    page = Image.new('RGB', im.size, 'white'); page.paste(im, (0, 0), im)
    m = np.asarray(new_session('isnet-general-use').predict(page)[0].convert('L').resize(page.size)).astype('float32')
    q = np.asarray(page).astype('float32'); far = 255 - q.min(2); m = np.clip((m - 40) / 170, 0, 1)
    near = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MaxFilter(9))).astype('float32') / 255
    a = np.clip(np.maximum(m, np.clip((far - 70) / 60, 0, 1) * near), 0, 1)[..., None]
    c = np.where(a > .02, (q - 255 * (1 - a)) / np.maximum(a, .02), q).clip(0, 255)
    return Image.fromarray(np.concatenate([c, a * 255], -1).astype('uint8'), 'RGBA')


def save(im, slug):
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox())
    m = max(6, round(max(im.size) * .012)); p = Image.new('RGBA', (im.width + 2 * m, im.height + 2 * m)); p.paste(im, (m, m))
    p.thumbnail((860, 860), Image.LANCZOS); (ROOT / 'img/o').mkdir(exist_ok=True)
    p.save(ROOT / f'img/o/{slug}.webp', 'WEBP', quality=82, alpha_quality=86, method=5)
    return p


def look(slug, im):
    x = next(p for p in json.loads((DATA / 'catalog.json').read_text('utf8')) if p['s'] == slug)
    h = int(hashlib.md5(slug.encode()).hexdigest(), 16); r = round(im.width / im.height, 3); t = im.copy(); t.thumbnail((160, 160))
    a = np.asarray(t).astype('float32') / 255; c = a[..., :3][a[..., 3] > .7]; top, low = c.max(1), c.min(1); light = float(c.mean()); glow = float(((top - low > .42) & (top > .62)).mean())
    k, g = x['c'], x['g'].lower(); d = {'r': r}                 # h: 0 evening, 1 night, 2 dawn, 3 day
    if k == 'displays' and ('tv' in g or 'onitor' in g) and 'box' not in g: d.update(h=1, g=.8, e=1)
    elif k in ('audio', 'headphones') and .004 < glow < .42: d.update(h=1, g=1.3)
    elif k == 'drones': d['h'] = (0, 3)[h % 2] if light < .6 else 3
    elif k in ('cctv', 'power'): d['h'] = 3 if light > .42 or h % 3 else 0
    elif k == 'networking': d['h'] = 3 if light > .62 else (2, 0)[h % 2]
    elif k == 'watches': d['h'] = (0, 2)[h % 2]
    elif k in ('audio', 'headphones'): d['h'] = (0, 2)[h % 2] if light < .55 else 3
    else: d['h'] = (2, 0)[h % 2] if light < .72 else 3
    d['y'] = round((h // 7 % 11 - 5) * .018, 3)
    f = DATA / 'look.json'; all_ = json.loads(f.read_text('utf8')) if f.exists() else {}; all_[slug] = d
    f.write_text(json.dumps(all_, separators=(',', ':')), 'utf8', newline='\n'); return d


if __name__ == '__main__':
    if len(sys.argv) != 3: sys.exit(__doc__)
    print(look(sys.argv[1], save(cut(sys.argv[2]), sys.argv[1])))
