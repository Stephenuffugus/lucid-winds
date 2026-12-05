"""The KINDS lane: chosen kinds from the SIDE and from BEHIND, OLD beside NEW (no browser), each at the
same lens and distance (the true sizes), plus each one's silhouette from behind scaled to one height.
Usage: python3 test/kinds-three.py OLD.json NEW.json OUT.png id,id,id   (keys "<id>:stand" from test/kinds-dump.sh)"""
import sys, os, importlib.util
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("kl", os.path.join(HERE, "kinds-look.py"))
kl = importlib.util.module_from_spec(spec); spec.loader.exec_module(kl)
OLD = kl.load(sys.argv[1]); NEW = kl.load(sys.argv[2]); OUT = sys.argv[3]; IDS = sys.argv[4].split(",")
CW, CH = 260, 190

def shot(m, where):
    if where == "side":
        eye, tgt = (3.2, 0.55, 0.0), (0.0, 0.32, 0.0)
    else:
        eye, tgt = (0.0, 0.8, 3.2), (0.0, 0.32, 0.0)
    return kl.draw([(m, (0, 0, 0), 0.0)], eye, tgt, fov=26.0, W=CW, H=CH, shadow=True)

cols = ["OLD side", "NEW side", "OLD behind", "NEW behind"]
sheet = Image.new("RGB", (CW * 4, (CH + 16) * len(IDS) + 16), (40, 38, 36))
dr = ImageDraw.Draw(sheet)
for c, t in enumerate(cols):
    dr.text((c * CW + 6, 2), t, fill=(235, 225, 205))
for r, k in enumerate(IDS):
    key = k + ":stand"
    y = 16 + r * (CH + 16)
    for c, (M, w) in enumerate([(OLD, "side"), (NEW, "side"), (OLD, "behind"), (NEW, "behind")]):
        if key in M:
            sheet.paste(shot(M[key], w), (c * CW, y))
    dr.text((6, y + CH + 1), k.replace("_", " "), fill=(235, 225, 205))
sheet.save(OUT)
print("three", OUT, sheet.size)
