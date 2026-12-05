"""Contact sheet for the WORLD lane: pictures in a grid (3 across, or COLS=4), a short label each, one small PNG.
Usage: [COLS=4] python3 test/world-sheet.py OUT  path1 "label 1"  path2 "label 2" ... (needs Pillow)
A path "-" leaves its cell empty (a row can be started afresh)."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
out, pairs = sys.argv[1], sys.argv[2:]
items = list(zip(pairs[0::2], pairs[1::2]))
C = int(os.environ.get("COLS", "3"))
W, H = (560, 259) if C == 3 else (422, 195)
if os.environ.get("CELL_W"):          # a smaller cell to keep a big sheet under 1 MB (844 x 390 kept in shape)
    W = int(os.environ["CELL_W"]); H = round(W * 390 / 844)
pad, lab = 8, 22
rows = (len(items) + C - 1) // C
sheet = Image.new("RGB", (C * W + (C + 1) * pad, rows * (H + lab) + (rows + 1) * pad), (24, 19, 16))
d = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
except OSError:
    font = ImageFont.load_default()
for i, (path, label) in enumerate(items):
    if path == "-":
        if label:
            x = pad + (i % C) * (W + pad)
            y = pad + (i // C) * (H + lab + pad)
            d.text((x + 2, y + 2), label, fill=(200, 120, 100), font=font)
            d.rectangle([x, y + lab, x + W - 1, y + lab + H - 1], outline=(90, 70, 60))
        continue
    im = Image.open(path).convert("RGB").resize((W, H), Image.LANCZOS)
    x = pad + (i % C) * (W + pad)
    y = pad + (i // C) * (H + lab + pad)
    d.text((x + 2, y + 2), label, fill=(245, 232, 210), font=font)
    sheet.paste(im, (x, y + lab))
sheet = sheet.convert("P", palette=Image.ADAPTIVE, colors=200)
sheet.save(out, optimize=True)
print(out, sheet.size)
