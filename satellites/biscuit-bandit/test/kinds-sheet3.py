"""The KINDS lane's sheet for brief 133 (dogs-3.png), from pieces already made:
Usage: python3 test/kinds-sheet3.py OUT.png FRONT.png THREEQ.png EYES.png BULL.png CHOOSE_DIR GREEN_DIR
Rows: (1) the faces from the front, (2) at three-quarters, (3) the eyes OLD|NEW, (4) the bulldog OLD|NEW,
(5) Choose your dog (darkest, palest, pug, tiny, upright), (6) the green at second one, the tiny one's hello,
the worst angle. Saved as a quantised PNG under 1 MB."""
import sys, os
from PIL import Image, ImageDraw
OUT, FRONT, TQ, EYES, BULL, CH, GR = sys.argv[1:8]
W = 1400
def fit(im, w):
    return im.resize((w, int(im.height * w / im.width)), Image.LANCZOS)
rows = []
def label(text, im):
    bar = Image.new("RGB", (im.width, 18), (30, 28, 26))
    ImageDraw.Draw(bar).text((6, 3), text, fill=(235, 225, 205))
    out = Image.new("RGB", (im.width, im.height + 18), (30, 28, 26))
    out.paste(bar, (0, 0)); out.paste(im, (0, 18)); return out
def row_of(paths, names, w_each):
    ims = []
    for p, n in zip(paths, names):
        if os.path.exists(p):
            ims.append(label(n, fit(Image.open(p).convert("RGB"), w_each)))
    if not ims:
        return None
    h = max(i.height for i in ims)
    r = Image.new("RGB", (W, h), (30, 28, 26))
    x = 0
    for i in ims:
        r.paste(i, (x, 0)); x += i.width + 4
    return r
rows.append(label("1. the faces from the FRONT, 2 m, each head the same share of its cell (17 of shapes; the 18th, the painted one, is the HERO model)", fit(Image.open(FRONT).convert("RGB"), W)))
rows.append(label("2. the same at THREE-QUARTERS (35 deg)", fit(Image.open(TQ).convert("RGB"), W)))
rows.append(label("3. the eyes close: pug, tiny one, bulldog: OLD | NEW", fit(Image.open(EYES).convert("RGB"), W)))
rows.append(label("4. the bulldog: side, behind, rear three-quarter: OLD | NEW", fit(Image.open(BULL).convert("RGB"), W)))
r = row_of([f"{CH}/hall-sausage.png", f"{CH}/hall-poodle.png", f"{CH}/hall-pug.png", f"{CH}/hall-tiny_fluffy.png"],
           ["Choose your dog: the darkest (sausage)", "the palest (poodle)", "the pug", "the tiny one"], (W - 12) // 4)
if r: rows.append(r)
r = row_of([f"{CH}/hallup-great_shaggy.png", f"{CH}/hallup-pug.png", f"{GR}/green3-first.png", f"{GR}/green3-hello-tiny.png", f"{GR}/green3-worst.png"],
           ["upright: great shaggy", "upright: pug", "the green at second one", "the tiny one's hello", "the worst angle on purpose"], 0)
if r is None:
    pass
# the last row has mixed shapes: upright frames narrow, the green frames wide
ims = []
for p, n, w in [(f"{CH}/hallup-great_shaggy.png", "upright: great shaggy", 170), (f"{CH}/hallup-pug.png", "upright: pug", 170),
                (f"{GR}/green3-first.png", "the green at second one", 340), (f"{GR}/green3-hello-tiny.png", "the tiny one's hello", 340),
                (f"{GR}/green3-worst.png", "the worst angle on purpose", 340)]:
    if os.path.exists(p):
        ims.append(label(n, fit(Image.open(p).convert("RGB"), w)))
if ims:
    h = max(i.height for i in ims)
    rr = Image.new("RGB", (W, h), (30, 28, 26)); x = 0
    for i in ims:
        rr.paste(i, (x, 0)); x += i.width + 4
    rows.append(rr)
H = sum(r.height + 6 for r in rows)
sheet = Image.new("RGB", (W, H), (30, 28, 26)); y = 0
for r in rows:
    sheet.paste(r, (0, y)); y += r.height + 6
q = sheet.quantize(colors=200, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
q.save(OUT, optimize=True)
print("sheet", OUT, sheet.size, os.path.getsize(OUT))
