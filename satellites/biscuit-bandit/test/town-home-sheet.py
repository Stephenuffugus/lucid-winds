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
    im = im.resize((W, H), Image.LANCZOS)
    if path.endswith('h:map.png') and labels:
        # names drawn after shrinking (short), so they can be read
        short = {"the street": "street", "the green": "green", "the back lane": "back lane", "the old lady's (story)": "old lady",
                 "the postman's": "postman", "the quiet house": "quiet", "the lock-up yard": "lock-ups", "the gardener's": "gardener",
                 "the child's": "child", "three small fronts": "3 fronts", "the baker's": "baker", "the ARCH": "ARCH", "the GAP": "GAP"}
        di = ImageDraw.Draw(im)
        for name, (x, y) in labels.items():
            dy = {"the postman's": -7, "the quiet house": 7, "the child's": -7, "three small fronts": 7, "the lock-up yard": 7, "the baker's": -7}.get(name, 0)
            x, y = int(x * W / sw), int(y * H / sh) + dy
            t = short.get(name, name)
            if 0 <= x < W and 0 <= y < H:
                tw = len(t) * 6 + 4
                di.rectangle([x - tw // 2, y - 6, x + tw // 2, y + 6], fill=(20, 18, 16))
                di.text((x - tw // 2 + 2, y - 6), t, fill=(255, 236, 160))
    x = pad + (i % cols) * (W + pad)
    y = pad + (i // cols) * (H + lab + pad)
    d.text((x + 2, y + 2), label, fill=(240, 226, 200))
    sheet.paste(im, (x, y + lab))
sheet.save(out, optimize=True)
if os.path.getsize(out) > 1000000:
    sheet.quantize(colors=256).save(out, optimize=True)
print(out, os.path.getsize(out), 'bytes')
