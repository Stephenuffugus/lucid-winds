"""The KINDS lane (brief 133): kinds from the SIDE, from BEHIND and from a rear three-quarter, OLD beside NEW,
drawn by the depth-buffered quick look (kinds-zr.py), the lens at the dog's own scale (it fills its cell).
Usage: python3 test/kinds-side.py OLD.json NEW.json OUT.png id,id   (keys "<id>:stand" from test/kinds-dump.sh)"""
import sys, os, math, importlib.util
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
def _mod(name, f):
    sp = importlib.util.spec_from_file_location(name, os.path.join(HERE, f))
    m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
kl = _mod("kl", "kinds-look.py"); zr = _mod("zr", "kinds-zr.py")
OLD = kl.load(sys.argv[1]); NEW = kl.load(sys.argv[2]); OUT = sys.argv[3]; IDS = sys.argv[4].split(",")
CW, CH = 300, 220
def shot(m, where):
    used = np.unique(m["i"].reshape(-1)); v = m["v"][used]
    lo, hi = v.min(0), v.max(0); c = (lo + hi) / 2
    ext = float(max(hi - lo)) * 1.25
    a = {"side": 90.0, "behind": 180.0, "rear3q": 145.0}[where]
    d = np.array([math.sin(math.radians(a)), 0.0, -math.cos(math.radians(a))])
    eye = c + d * 3.0 + np.array([0, 0.25 * ext, 0])
    fov = math.degrees(2 * math.atan(ext / 2 / 3.0))
    return zr.render([(m, (0, 0, 0), 0.0)], tuple(eye), tuple(c), fov=fov, W=CW, H=CH, ss=2, bg=(0.74, 0.8, 0.86))["img"]
cols = ["OLD side", "NEW side", "OLD behind", "NEW behind", "OLD rear 3/4", "NEW rear 3/4"]
sheet = Image.new("RGB", (CW * 6, (CH + 16) * len(IDS) + 16), (40, 38, 36))
dr = ImageDraw.Draw(sheet)
for c, t in enumerate(cols):
    dr.text((c * CW + 6, 2), t, fill=(235, 225, 205))
for r, k in enumerate(IDS):
    key = k + ":stand"; y = 16 + r * (CH + 16)
    for c, (M, w) in enumerate([(OLD, "side"), (NEW, "side"), (OLD, "behind"), (NEW, "behind"), (OLD, "rear3q"), (NEW, "rear3q")]):
        if key in M:
            sheet.paste(shot(M[key], w), (c * CW, y))
    dr.text((6, y + CH + 1), k.replace("_", " "), fill=(235, 225, 205))
sheet.save(OUT); print("side", OUT, sheet.size)
