#!/usr/bin/env python3
"""Make the STREET lane's contact sheet: six shots in a 2 x 3 grid with small
labels, under 1 MB. Usage: python3 -I tools/street-sheet.py out.png shot1.png ... shot6.png"""
import sys
from PIL import Image, ImageDraw
out, shots = sys.argv[1], sys.argv[2:]
W, H = 560, 259                      # each shot at two thirds of 844 x 390
pad, lab = 6, 18
cols, rows = 2, (len(shots) + 1) // 2
sheet = Image.new('RGB', (cols * (W + pad) + pad, rows * (H + lab + pad) + pad), (28, 24, 22))
d = ImageDraw.Draw(sheet)
for i, path in enumerate(shots):
    im = Image.open(path).convert('RGB').resize((W, H), Image.LANCZOS)
    x = pad + (i % cols) * (W + pad)
    y = pad + (i // cols) * (H + lab + pad)
    d.text((x + 2, y + 3), path.split('/')[-1].replace('street-', '').replace('.png', ''), fill=(240, 226, 200))
    sheet.paste(im, (x, y + lab))
sheet = sheet.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG).convert('RGB') if False else sheet
sheet.save(out, optimize=True)
import os
print(out, os.path.getsize(out), 'bytes')
