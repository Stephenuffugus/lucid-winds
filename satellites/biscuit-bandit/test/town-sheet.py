#!/usr/bin/env python3
"""The TOWN lane's contact sheet: shots in a 2-column grid, each with its own label,
under 1 MB. Usage: python3 -I test/town-sheet.py out.png 'label|shot.png' ..."""
import sys, os
from PIL import Image, ImageDraw
out, items = sys.argv[1], [a.split('|', 1) for a in sys.argv[2:]]
W, H = 560, 259
pad, lab = 6, 18
cols, rows = 2, (len(items) + 1) // 2
sheet = Image.new('RGB', (cols * (W + pad) + pad, rows * (H + lab + pad) + pad), (28, 24, 22))
d = ImageDraw.Draw(sheet)
for i, (label, path) in enumerate(items):
    im = Image.open(path).convert('RGB').resize((W, H), Image.LANCZOS)
    x = pad + (i % cols) * (W + pad)
    y = pad + (i // cols) * (H + lab + pad)
    d.text((x + 2, y + 3), label, fill=(240, 226, 200))
    sheet.paste(im, (x, y + lab))
sheet.save(out, optimize=True)
if os.path.getsize(out) > 1000000:
    sheet.quantize(colors=256).save(out, optimize=True)
print(out, os.path.getsize(out), 'bytes')
