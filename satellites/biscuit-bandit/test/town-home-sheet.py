#!/usr/bin/env python3
"""HOME's contact sheet: shots in a 3-column grid, each with its label; the top view
(h:map) gets the spots' names written where they are (from the perf json's labels).
Under 1 MB. Usage: python3 test/town-home-sheet.py out.png perf.json 'label|shot.png' ..."""
import sys, os, json
from PIL import Image, ImageDraw
out, perf, items = sys.argv[1], sys.argv[2], [a.split('|', 1) for a in sys.argv[3:]]
labels = {}
try:
    labels = json.load(open(perf)).get('h:map', {}).get('labels', {}) or {}
except Exception:
    pass
W, H = 422, 195
pad, lab = 5, 16
cols = 3
rows = (len(items) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (W + pad) + pad, rows * (H + lab + pad) + pad), (28, 24, 22))
d = ImageDraw.Draw(sheet)
for i, (label, path) in enumerate(items):
    im = Image.open(path).convert('RGB')
    sw, sh = im.size
    if path.endswith('h:map.png') and labels:
        di = ImageDraw.Draw(im)
        for name, (x, y) in labels.items():
            if 0 <= x < sw and 0 <= y < sh:
                tw = len(name) * 6 + 6
                di.rectangle([x - tw // 2, y - 7, x + tw // 2, y + 7], fill=(20, 18, 16))
                di.text((x - tw // 2 + 3, y - 6), name, fill=(255, 236, 160))
    im = im.resize((W, H), Image.LANCZOS)
    x = pad + (i % cols) * (W + pad)
    y = pad + (i // cols) * (H + lab + pad)
    d.text((x + 2, y + 2), label, fill=(240, 226, 200))
    sheet.paste(im, (x, y + lab))
sheet.save(out, optimize=True)
if os.path.getsize(out) > 1000000:
    sheet.quantize(colors=256).save(out, optimize=True)
print(out, os.path.getsize(out), 'bytes')
