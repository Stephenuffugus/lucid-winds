#!/usr/bin/env python3
"""The CITY lane's contact sheet: shots in a 2-column grid at half size, each with its label and its
draw calls / triangles under it (from city-perf.json). Under 1 MB.
Usage: python3 test/city-sheet.py out.png perf.json 'label|view|shot.png' ..."""
import sys, json
from PIL import Image, ImageDraw
out, perf, items = sys.argv[1], sys.argv[2], [a.split('|', 2) for a in sys.argv[3:]]
P = json.load(open(perf))
W, H = 422, 195
pad, lab = 5, 16
cols = 3
rows = (len(items) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (W + pad) + pad, rows * (H + lab + pad) + pad), (28, 24, 22))
d = ImageDraw.Draw(sheet)
for i, (label, view, path) in enumerate(items):
    im = Image.open(path).convert('RGB').resize((W, H), Image.LANCZOS)
    x = pad + (i % cols) * (W + pad)
    y = pad + (i // cols) * (H + lab + pad)
    pf = P.get(view, {}).get('perf')
    nums = f'  [{pf[0]} calls, {pf[1]:,} tris]' if pf else ''
    d.text((x + 2, y + 2), f'{i + 1} {label}{nums}', fill=(240, 232, 214))
    sheet.paste(im, (x, y + lab))
sheet = sheet.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
sheet.save(out, optimize=True)
print(out, sheet.size)
