"""The KINDS lane (brief 133): the eyes close, OLD | NEW, from the front (depth-buffered quick look).
Usage: python3 test/kinds-eyes.py OLD.json NEW.json OUT.png id,id,id   (head-only dumps keyed by id)"""
import sys, os, math, importlib.util
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
def _mod(name, f):
    sp = importlib.util.spec_from_file_location(name, os.path.join(HERE, f))
    m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
kl = _mod("kl", "kinds-look.py"); zr = _mod("zr", "kinds-zr.py")
OLD = kl.load(sys.argv[1]); NEW = kl.load(sys.argv[2]); OUT = sys.argv[3]; IDS = sys.argv[4].split(",")
CW, CH = 330, 200
def close(m):
    hc = np.array(m["head_c"], float); hr = np.array(m["head_r"], float)
    c = hc + np.array([0.0, 0.1 * hr[1], -0.9 * hr[2]])
    ext = 1.45 * hr[0]
    eye = c + np.array([0, 0.01, -2.0])
    fov = math.degrees(2 * math.atan(ext / 2 / 2.0))
    return zr.render([(m, (0, 0, 0), 0.0)], tuple(eye), tuple(c), fov=fov, W=CW, H=CH, ss=2)["img"]
sheet = Image.new("RGB", (CW * 2 * len(IDS) + 8 * (len(IDS) - 1), CH + 16), (30, 28, 26))
dr = ImageDraw.Draw(sheet); x = 0
for k in IDS:
    for tag, M in (("OLD", OLD), ("NEW", NEW)):
        if k in M:
            sheet.paste(close(M[k]), (x, 16))
        dr.text((x + 4, 2), f"{k.replace('_', ' ')} {tag}", fill=(235, 225, 205)); x += CW
    x += 8
sheet.save(OUT); print("eyes", OUT, sheet.size)
