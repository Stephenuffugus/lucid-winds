"""The dog lane's sheet for the director's asks of 5 Dec: pairs of frames from the player's
camera (844 x 390), each at half size, with a label above. A missing frame is a labelled
dark cell (NOT SHOT), never silently dropped.
Usage: python3 test/dog-asks-sheet.py OUT.png "path|label" "path|label" ...   (two per row)
A path may be "SHEET:x,y,w,h:file" to cut a cell out of an older sheet."""
import sys, os
from PIL import Image, ImageDraw, ImageFont

out = sys.argv[1]
cells = [a.split("|", 1) for a in sys.argv[2:]]
CW, CH, LH, GAP = 422, 195, 18, 6
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
except Exception:
    font = ImageFont.load_default()
rows = (len(cells) + 1) // 2
W = CW * 2 + GAP
H = rows * (CH + LH)
sheet = Image.new("RGB", (W, H), (28, 24, 20))
d = ImageDraw.Draw(sheet)
for i, (path, label) in enumerate(cells):
    x = (i % 2) * (CW + GAP)
    y = (i // 2) * (CH + LH)
    img = None
    if path.startswith("SHEET:"):
        _, box, f = path.split(":", 2)
        bx, by, bw, bh = [int(v) for v in box.split(",")]
        if os.path.exists(f):
            img = Image.open(f).convert("RGB").crop((bx, by, bx + bw, by + bh))
    elif os.path.exists(path):
        img = Image.open(path).convert("RGB")
    if img is None:
        label += "  (NOT SHOT)"
    else:
        sheet.paste(img.resize((CW, CH), Image.LANCZOS), (x, y + LH))
    d.text((x + 3, y + 2), label, fill=(240, 232, 214), font=font)
sheet = sheet.quantize(colors=200, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB") if False else sheet
sheet.save(out, optimize=True)
print(out, sheet.size, os.path.getsize(out), "bytes")
