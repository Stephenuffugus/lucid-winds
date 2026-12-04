"""The dog lane's contact sheets: pictures in a grid of COLS columns, a short label over each, one small PNG.
Usage: python3 test/dog-sheet.py OUT COLS TILE_W TILE_H path1 "label 1" path2 "label 2" ...  (needs Pillow)
       python3 test/dog-sheet.py --stack OUT part1.png part2.png ...   (parts one under another)
       python3 test/dog-sheet.py --crop OUT IN x y w h                 (a piece of a picture)"""
import sys
from PIL import Image, ImageDraw, ImageFont
if sys.argv[1] == "--stack":
    parts = [Image.open(p).convert("RGB") for p in sys.argv[3:]]
    W = max(p.size[0] for p in parts)
    out = Image.new("RGB", (W, sum(p.size[1] for p in parts)), (27, 22, 18))
    y = 0
    for p in parts:
        out.paste(p, (0, y))
        y += p.size[1]
    out = out.convert("P", palette=Image.ADAPTIVE, colors=230)
    out.save(sys.argv[2], optimize=True)
    print(sys.argv[2], out.size)
    sys.exit(0)
if sys.argv[1] == "--crop":
    x, y, w, h = (int(v) for v in sys.argv[4:8])
    Image.open(sys.argv[3]).convert("RGB").crop((x, y, x + w, y + h)).save(sys.argv[2])
    print(sys.argv[2])
    sys.exit(0)
out, cols, W, H = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
pairs = sys.argv[5:]
items = list(zip(pairs[0::2], pairs[1::2]))
pad, lab = 6, 20
rows = (len(items) + cols - 1) // cols
sheet = Image.new("RGB", (cols * W + (cols + 1) * pad, rows * (H + lab) + (rows + 1) * pad), (27, 22, 18))
d = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
except OSError:
    font = ImageFont.load_default()
for i, (path, label) in enumerate(items):
    x = pad + (i % cols) * (W + pad)
    y = pad + (i // cols) * (H + lab + pad)
    d.text((x + 2, y + 2), label, fill=(239, 227, 207), font=font)
    if path != "-":
        im = Image.open(path).convert("RGB")
        im.thumbnail((W, H), Image.LANCZOS)
        sheet.paste(im, (x + (W - im.size[0]) // 2, y + lab))
sheet = sheet.convert("P", palette=Image.ADAPTIVE, colors=220)
sheet.save(out, optimize=True)
print(out, sheet.size)
