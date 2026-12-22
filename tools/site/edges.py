# Which photos reach the edge of their own picture (a scene, or a close look at part of a product)?
# Those fill their frame on the product page; a whole product on plain ground keeps its space around it.
# Run this after adding or changing photos:  python tools/site/edges.py   -> writes tools/site/data/edge.json
import os, json, glob, numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); A = os.path.join(ROOT, 'assets', 'photos'); out = []
for f in sorted(glob.glob(A + '/*.jpg') + glob.glob(A + '/g/*.jpg') + glob.glob(A + '/w/*.jpg')):
    im = Image.open(f).convert('RGB'); im.thumbnail((400, 400)); a = np.asarray(im).astype(int); d = np.abs(a - (245, 245, 247)).max(2) > 9
    if max(d[1:4].all(0).mean(), d[-4:-1].all(0).mean(), d[:, 1:4].all(1).mean(), d[:, -4:-1].all(1).mean()) > .06: out.append(os.path.relpath(f, A).replace('\\', '/'))
json.dump(out, open(os.path.join(ROOT, 'tools', 'site', 'data', 'edge.json'), 'w', newline=''), indent=0); print(len(out), 'photos fill their frame')
