#!/usr/bin/env python3
"""The CITY lane's second sheet: each fault OLD beside NEW, then the worst angles. 4 columns at half size,
each cell with its label and (new shots) the draw calls / triangles from city-perf.json. Under 1 MB.
An item is 'label|view|path' or 'label||old:N' (frame N, 1-based, cut from the first sheet city-first.png).
Usage: python3 test/city-sheet2.py out.png perf.json old_sheet.png ITEM ..."""
import sys, json
from PIL import Image, ImageDraw
out, perf, old_sheet = sys.argv[1], sys.argv[2], sys.argv[3]
items = [a.split('|', 2) for a in sys.argv[4:]]
P = json.load(open(perf))
OLD = Image.open(old_sheet).convert('RGB')
W, H = 422, 195
pad, lab = 5, 16
cols = 4

def old_frame(n):
    i = n - 1
    x = pad + (i % 3) * (W + pad)
    y = pad + (i // 3) * (H + lab + pad) + lab
    return OLD.crop((x, y, x + W, y + H))

rows = (len(items) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (W + pad) + pad, rows * (H + lab + pad) + pad), (28, 24, 22))
d = ImageDraw.Draw(sheet)
for i, (label, view, path) in enumerate(items):
    if path.startswith('old:'):
        im = old_frame(int(path[4:]))
        col = (200, 170, 150)
    elif path == '-':
        continue
    else:
        im = Image.open(path).convert('RGB').resize((W, H), Image.LANCZOS)
        col = (240, 232, 214)
    x = pad + (i % cols) * (W + pad)
    y = pad + (i // cols) * (H + lab + pad)
    pf = P.get(view, {}).get('perf') if view else None
    nums = f'  [{pf[0]} calls, {pf[1]:,} tris]' if pf else ''
    d.text((x + 2, y + 2), f'{label}{nums}', fill=col)
    sheet.paste(im, (x, y + lab))
sheet = sheet.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
sheet.save(out, optimize=True)
print(out, sheet.size)
