"""Contact sheet for the WORLD lane: six pictures in a 3 x 2 grid, a short label each, one small PNG.
Usage: python3 test/world-sheet.py OUT  path1 "label 1"  path2 "label 2" ... (six pairs; needs Pillow)"""
import sys
from PIL import Image, ImageDraw, ImageFont
out, pairs = sys.argv[1], sys.argv[2:]
items = list(zip(pairs[0::2], pairs[1::2]))
W, H = 560, 259
pad, lab = 8, 22
rows = (len(items) + 2) // 3
sheet = Image.new("RGB", (3 * W + 4 * pad, rows * (H + lab) + (rows + 1) * pad), (24, 19, 16))
d = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
except OSError:
    font = ImageFont.load_default()
for i, (path, label) in enumerate(items):
    im = Image.open(path).convert("RGB").resize((W, H), Image.LANCZOS)
    x = pad + (i % 3) * (W + pad)
    y = pad + (i // 3) * (H + lab + pad)
    d.text((x + 2, y + 2), label, fill=(245, 232, 210), font=font)
    sheet.paste(im, (x, y + lab))
sheet = sheet.convert("P", palette=Image.ADAPTIVE, colors=200)
sheet.save(out, optimize=True)
print(out, sheet.size)
