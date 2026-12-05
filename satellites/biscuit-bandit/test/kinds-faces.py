"""The KINDS lane's face grids (brief 133, no browser): every kind's HEAD only (body hidden), drawn by
the depth-buffered quick look (test/kinds-zr.py), from the FRONT and from a THREE-QUARTER view
(35 degrees round to her left), every head filling the same share of its cell whatever the dog's size
(a lens at two metres, zoomed to the head). Usage:
  python3 test/kinds-faces.py DUMP.json OUT_PREFIX [cols] [cell]
writes OUT_PREFIX-front.png and OUT_PREFIX-3q.png. The dump: test/kinds-dump.sh with "head_only": true."""
import sys, os, math, importlib.util
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
def _mod(name, f):
    sp = importlib.util.spec_from_file_location(name, os.path.join(HERE, f))
    m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
kl = _mod("kl", "kinds-look.py")
zr = _mod("zr", "kinds-zr.py")

def head_view(m, yaw_deg, cell, dist=2.0, fill=0.78, ss=2, z2=False):
    """The head from `yaw_deg` round (0 = dead ahead, + = to the dog's left, her right as we face her),
    two metres off, the lens zoomed so the head's size fills `fill` of the cell."""
    used = np.unique(m["i"].reshape(-1))
    v = m["v"][used]
    lo, hi = v.min(0), v.max(0)
    c = (lo + hi) / 2
    if m.get("head_c") is not None:
        # framed on the HEAD (not the neck, not the ears' full hang): every head the same share of its cell
        hc = np.array(m["head_c"], float); hr = np.array(m["head_r"], float)
        c = hc + np.array([0.0, -0.2 * hr[1], -0.6 * hr[2]])
        ext = 3.4 * math.sqrt(hr[0] * hr[1])
        a = math.radians(yaw_deg)
        d = np.array([math.sin(a), 0.0, -math.cos(a)])
        eye = c + d * dist + np.array([0, 0.02, 0])
        fov = math.degrees(2 * math.atan(ext / 2 / dist))
        return zr.render([(m, (0, 0, 0), 0.0)], tuple(eye), tuple(c), fov=fov, W=cell, H=cell, ss=ss, want_z2=z2), fov, eye
    a = math.radians(yaw_deg)
    d = np.array([math.sin(a), 0.0, -math.cos(a)])        # the dog faces -z
    eye = c + d * dist + np.array([0, 0.02, 0])
    ext = float(max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2] * 0.0 + 0.0, 0.05))
    ext = float(max(hi[0] - lo[0], hi[1] - lo[1]))
    fov = math.degrees(2 * math.atan(ext / fill / 2 / dist))
    return zr.render([(m, (0, 0, 0), 0.0)], tuple(eye), tuple(c), fov=fov, W=cell, H=cell, ss=ss, want_z2=z2), fov, eye

def grid(M, yaw, cols, cell):
    names = list(M.keys())
    rows = (len(names) + cols - 1) // cols
    sheet = Image.new("RGB", (cell * cols, (cell + 18) * rows), (40, 38, 36))
    dr = ImageDraw.Draw(sheet)
    for i, k in enumerate(names):
        m = M[k]
        if len(m["i"]) == 0:
            continue
        r, _, _ = head_view(m, yaw, cell)
        x, y = (i % cols) * cell, (i // cols) * (cell + 18)
        sheet.paste(r["img"], (x, y))
        dr.text((x + 6, y + cell + 3), k.replace("_", " "), fill=(235, 225, 205))
    return sheet

if __name__ == "__main__":
    M = kl.load(sys.argv[1]); OUT = sys.argv[2]
    COLS = int(sys.argv[3]) if len(sys.argv) > 3 else 6
    CELL = int(sys.argv[4]) if len(sys.argv) > 4 else 220
    for tag, yaw in (("front", 0.0), ("3q", 35.0)):
        g = grid(M, yaw, COLS, CELL)
        g.save(OUT + "-" + tag + ".png")
        print("faces", tag, len(M), OUT + "-" + tag + ".png", g.size)
