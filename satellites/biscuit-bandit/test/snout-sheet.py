"""Contact sheet for the sniff lane: six pictures in a 3 x 2 grid with a short
label each, as one small PNG. Usage: python3 test/snout-sheet.py SHOTS OUT  (needs Pillow from the user site)"""
import sys
from PIL import Image, ImageDraw, ImageFont
shots, out = sys.argv[1], sys.argv[2]
items = [("third", "1 Third person in the garden"), ("glide", "2 Mid-glide into the eyes"),
         ("cross", "3 First person: two ribbons cross"), ("point", "4 The point at the basket"),
         ("dug", "5 The dig: a bone"), ("gate", "6 The glove at the gate")]
W, H = 560, 259
pad, lab = 8, 22
sheet = Image.new("RGB", (3 * W + 4 * pad, 2 * (H + lab) + 3 * pad), (24, 19, 16))
d = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
except OSError:
    font = ImageFont.load_default()
for i, (name, label) in enumerate(items):
    im = Image.open(f"{shots}/{name}.png").convert("RGB").resize((W, H), Image.LANCZOS)
    x = pad + (i % 3) * (W + pad)
    y = pad + (i // 3) * (H + lab + pad)
    d.text((x + 2, y + 2), label, fill=(245, 232, 210), font=font)
    sheet.paste(im, (x, y + lab))
sheet = sheet.convert("P", palette=Image.ADAPTIVE, colors=200)
sheet.save(out, optimize=True)
print(out, sheet.size)
