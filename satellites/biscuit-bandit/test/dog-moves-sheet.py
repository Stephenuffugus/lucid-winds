"""The dog lane's sheet for brief 79: dog-moves.png, two columns of labelled pictures from
the player's camera (844 x 390 shrunk by half), kept under 1 MB by a 256-colour palette.
Usage: python3 test/dog-moves-sheet.py OUT.png "label|file.png[|crop x0,y0,x1,y1]" ...
(an empty label|file pair leaves a gap)."""
import sys
from PIL import Image, ImageDraw, ImageFont

W, H, LH = 422, 195, 18
out, items = sys.argv[1], sys.argv[2:]
rows = (len(items) + 1) // 2
sheet = Image.new('RGB', (W * 2 + 6, rows * (H + LH) + 4), (24, 20, 18))
d = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
except OSError:
    font = ImageFont.load_default()
for i, it in enumerate(items):
    parts = it.split('|')
    if len(parts) < 2 or not parts[1]:
        if parts[0]:
            x = (i % 2) * (W + 6)
            y = (i // 2) * (H + LH) + 2
            d.text((x + 4, y + 2), parts[0] + '  (NOT SHOT)', fill=(236, 150, 120), font=font)
        continue
    im = Image.open(parts[1]).convert('RGB')
    if len(parts) > 2 and parts[2]:
        x0, y0, x1, y1 = [int(v) for v in parts[2].split(',')]
        im = im.crop((x0, y0, x1, y1))
    im = im.resize((W, H), Image.LANCZOS)
    x = (i % 2) * (W + 6)
    y = (i // 2) * (H + LH) + 2
    d.text((x + 4, y + 2), parts[0], fill=(236, 226, 210), font=font)
    sheet.paste(im, (x, y + LH))
sheet = sheet.quantize(colors=256, method=Image.MEDIANCUT, dither=Image.NONE)
sheet.save(out, optimize=True)
import os
print(out, sheet.size, os.path.getsize(out), 'bytes')
