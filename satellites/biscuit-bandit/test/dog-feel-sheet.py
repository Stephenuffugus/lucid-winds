#!/usr/bin/env python3
"""The DOG lane's step 10 sheet (brief 114): python3 test/dog-feel-sheet.py SHOTS OUT.png [PROOF.png]
Cells from test/dog-feel.mjs (feel-*.png + feel-*.json): the screen at three sizes with every
control's drawn circle (gold), its touch box (cyan, 48 px or more), the safe edges (dashed red)
and the goal line's strip (red tint) drawn from the game's own layout (state.ui); the Actions
panel with its button boxes; strips of the moves; the steal in six frames; the caught look; the
camera; the behind/front proof from the quick look. A missing picture is a labelled empty cell."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

shots, out = sys.argv[1], sys.argv[2]
proof = sys.argv[3] if len(sys.argv) > 3 else None
try:
    F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
    FS = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
except Exception:
    F = FS = ImageFont.load_default()
BG = (24, 20, 18)

def load(name):
    p = os.path.join(shots, "feel-%s.png" % name)
    j = os.path.join(shots, "feel-%s.json" % name)
    if not os.path.exists(p):
        return None, None
    im = Image.open(p).convert("RGB")
    js = json.load(open(j)) if os.path.exists(j) else None
    return im, js

def boxes(im, js):
    """Draw the layout from the game's own numbers."""
    if js is None:
        return im
    im = im.copy()
    d = ImageDraw.Draw(im, "RGBA")
    w, h = im.size
    u = float(js["ui"].get("u", 1.0))
    up = h > w
    side = (16 if up else 48) * u
    bot = (34 if up else 22) * u
    # the goal line's strip: no control may enter it
    d.rectangle([w * 0.25, 0, w * 0.75, 44 * u], fill=(255, 40, 40, 60), outline=(255, 60, 60, 200))
    for x in (side, w - side):
        for y in range(0, h, 10):
            d.line([x, y, x, y + 5], fill=(255, 70, 70, 220), width=1)
    for x in range(0, w, 10):
        d.line([x, h - bot, x + 5, h - bot], fill=(255, 70, 70, 220), width=1)
    for bid, b in js["ui"]["buttons"].items():
        if not b.get("visible", True):
            continue
        cx, cy = b["c"]
        r = float(b["r"])
        hr = max(r + 8 * u, 24 * u)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(255, 205, 60, 255), width=2)
        d.rectangle([cx - hr, cy - hr, cx + hr, cy + hr], outline=(60, 230, 255, 255), width=1)
        d.text((cx - hr, cy + hr + 1), "%s %d px" % (bid, round(2 * r / u)), fill=(60, 230, 255, 255), font=FS)
    st = js["ui"].get("stick_home")
    if st:
        sr = float(js["ui"].get("stick_r", 58))
        d.ellipse([st[0] - sr, st[1] - sr, st[0] + sr, st[1] + sr], outline=(255, 205, 60, 255), width=2)
    for aid, r in (js["ui"].get("action_rects") or {}).items():
        d.rectangle([r[0], r[1], r[0] + r[2], r[1] + r[3]], outline=(60, 230, 255, 255), width=2)
        d.text((r[0] + 2, r[1] + r[3] - 14), "%d px" % round(r[2] / u), fill=(60, 230, 255, 255), font=FS)
    return im

def crop_dog(im, js, k=0.62):
    """A crop round the middle of the picture (where she is) for the strips."""
    w, h = im.size
    cw, ch = int(w * k * 0.62), int(h * k)
    cx, cy = w // 2, int(h * 0.56)
    return im.crop((max(0, cx - cw // 2), max(0, cy - ch // 2), min(w, cx + cw // 2), min(h, cy + ch // 2)))

def cell(im, label, width):
    if im is None:
        im = Image.new("RGB", (width, int(width * 0.46)), (60, 50, 46))
        dd = ImageDraw.Draw(im)
        dd.text((10, 10), "NOT SHOT: " + label, fill=(255, 120, 100), font=F)
        label = ""
    s = width / im.size[0]
    im = im.resize((width, max(1, int(im.size[1] * s))), Image.LANCZOS)
    c = Image.new("RGB", (width, im.size[1] + 20), BG)
    c.paste(im, (0, 20))
    ImageDraw.Draw(c).text((4, 2), label, fill=(240, 225, 200), font=F)
    return c

rows = []
W = 1320
def row(cells):
    hmax = max(c.size[1] for c in cells)
    r = Image.new("RGB", (W, hmax + 6), BG)
    x = 0
    for c in cells:
        r.paste(c, (x, 0))
        x += c.size[0] + 6
    rows.append(r)

def strip(names, label, width):
    ims = []
    for n, l in names:
        im, js = load(n)
        ims.append((crop_dog(im, js) if im else None, l))
    cw = (width - 6 * (len(ims) - 1)) // len(ims)
    cells = [cell(i, l, cw) for i, l in ims]
    hmax = max(c.size[1] for c in cells)
    r = Image.new("RGB", (width, hmax + 22), BG)
    ImageDraw.Draw(r).text((4, 2), label, fill=(255, 210, 120), font=F)
    x = 0
    for c in cells:
        r.paste(c, (x, 22))
        x += c.size[0] + 6
    return r

ph, pj = load("layout-phone")
sm, sj = load("layout-small")
tb, tj = load("layout-tablet")
row([cell(boxes(ph, pj) if ph else None, "844 x 390: gold drawn, cyan touch box, red unsafe edge + goal strip", 520),
     cell(boxes(sm, sj) if sm else None, "667 x 375, Sneak on (its mark over the stick)", 410),
     cell(boxes(tb, tj) if tb else None, "tablet 1024 x 768", 378)])
pa, paj = load("panel")
row([cell(boxes(pa, paj) if pa else None, "the Actions panel (paused): a real touch on the top right button", 520),
     strip([("jump-1", "1 step"), ("jump-3", "3"), ("jump-7", "7"), ("jump-16", "16")], "crouch then jump (one physics step a frame)", 794)])
row([strip([("lean", "")], "lean into a trot's turn", 320),
     strip([("skid-4", "4"), ("skid-11", "11"), ("skid-23", "23")], "skid with dust on gravel, ears streaming (steps after the turn)", 600),
     strip([("sneak-behind", "behind"), ("sneak-side", "side")], "Sneak", 388)])
row([strip([("steal-0", "before"), ("steal-1hold", "hold 0.1 s"), ("steal-2snap", "snap"), ("steal-3gulp", "glide"), ("steal-4gulp", "gulp"), ("steal-5spin", "tail spins")], "the steal in six frames (from her side)", 1320)])
cc, ccj = load("caught-cower")
ch, chj = load("caught-hope")
ck, ckj = load("cam-kitchen-corner")
cw_, cwj = load("cam-worst")
row([strip([("caught-cower", "cower"), ("caught-hope", "one hopeful wag")], "the caught look", 520),
     cell(ck, "the kitchen corner she walked into", 394), cell(cw_, "WORST on purpose: lens held toward her corner", 394)])
if proof and os.path.exists(proof):
    pim = Image.open(proof).convert("RGB")
    rows.append(cell(pim, "from behind (top two rows, left to right 0.9, 1.4, 2.0, 3.2 m) and the front (the rest): the quick look", 900))
H = sum(r.size[1] for r in rows) + 40
sheet = Image.new("RGB", (W, H), BG)
ImageDraw.Draw(sheet).text((6, 8), "BISCUIT BANDIT, the DOG lane, step 10 (brief 114): the feel, from the player's camera, room build", fill=(255, 225, 160), font=F)
y = 34
for r in rows:
    sheet.paste(r, (0, y))
    y += r.size[1]
q = sheet.quantize(colors=200, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
q.save(out, optimize=True)
print(out, sheet.size, os.path.getsize(out), "bytes")
