"""The KINDS lane's face grid (no browser): every kind's HEAD only, seen from the front at two metres,
the same lens for every dog (so a tiny one is small and a great one big, as a child would see them).
Usage: python3 test/kinds-faces.py DUMP.json OUT.png [cols]
The dump comes from test/kinds-dump.sh with "head_only": true in each spec entry."""
import sys, os, importlib.util
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("kl", os.path.join(HERE, "kinds-look.py"))
kl = importlib.util.module_from_spec(spec); spec.loader.exec_module(kl)

M = kl.load(sys.argv[1]); OUT = sys.argv[2]; COLS = int(sys.argv[3]) if len(sys.argv) > 3 else 6
CW, CH = 220, 220
names = list(M.keys())
rows = (len(names) + COLS - 1) // COLS
sheet = Image.new("RGB", (CW * COLS, (CH + 18) * rows), (40, 38, 36))
dr = ImageDraw.Draw(sheet)
for i, k in enumerate(names):
    m = M[k]
    if len(m["i"]) == 0:
        continue
    used = np.unique(m["i"].reshape(-1))
    v = m["v"][used]
    lo, hi = v.min(0), v.max(0)
    c = (lo + hi) / 2
    # the face: two metres in front of the nose, at the eyes' height, looking straight back
    eye = (float(c[0]), float(c[1]) + 0.02, float(lo[2]) - 2.0)
    tgt = (float(c[0]), float(c[1]), float(c[2]))
    img = kl.draw([(m, (0, 0, 0), 0.0)], eye, tgt, fov=17.0, W=CW, H=CH, shadow=False,
                  ground=(0.86, 0.84, 0.8), sky=(0.86, 0.84, 0.8))
    x, y = (i % COLS) * CW, (i // COLS) * (CH + 18)
    sheet.paste(img, (x, y))
    dr.text((x + 6, y + CH + 3), k.replace("_", " "), fill=(235, 225, 205))
sheet.save(OUT)
print("faces", len(names), OUT, sheet.size)
