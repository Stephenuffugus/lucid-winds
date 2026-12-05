"""The KINDS lane's sheet (brief 110): sheets/dogs-all-kinds.png, under 1 MB.
Usage: python3 test/kinds-sheet.py DUMP.json SHOTS_DIR BEHIND.png OUT.png
DUMP: test/kinds-dump.sh with keys <id>:stand, <id>:trotA, <id>:trotB, <id>:worst (see test/kinds-make.sh).
The side row and the trotting frames are the quick look (painter's algorithm, no browser);
the greetings, the chooser and the player's dog are browser frames of the real game."""
import sys, os, json, math, importlib.util
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("kl", os.path.join(HERE, "kinds-look.py"))
kl = importlib.util.module_from_spec(spec); spec.loader.exec_module(kl)
M = kl.load(sys.argv[1]); SH = sys.argv[2]; BEH = sys.argv[3]; OUT = sys.argv[4]
W = 1688
BG = (26, 24, 22); INK = (240, 230, 210)
def title(img, text, y=4):
    ImageDraw.Draw(img).text((8, y), text, fill=INK)
blocks = []
# 1. every kind from the side, standing, in one row at ONE scale (true sizes)
ids = [k.split(":")[0] for k in M if k.endswith(":stand")]
placed = []; x = 0.0; mids = []
for k in ids:
    m = M[k + ":stand"]
    L = float(m["v"][:, 2].max() - m["v"][:, 2].min())
    placed.append((m, (x + L * 0.5, 0, 0), -math.pi * 0.5))
    mids.append(x + L * 0.5)
    x += L + 0.14
RH = 300
D = 14.0
asp = W / RH
fov_v = 2 * math.degrees(math.atan((x * 0.52 / D) / asp))
row = kl.draw(placed, eye=(x * 0.5, 0.62, D), tgt=(x * 0.5, 0.55, 0), fov=fov_v, W=W, H=RH, shadow=True)
# labels under each dog (where its middle lands on the picture)
d = ImageDraw.Draw(row)
t = math.tan(math.radians(fov_v) / 2)
for k, mx in zip(ids, mids):
    px = (mx - x * 0.5) / (D * t * asp) * 0.5 * W + W * 0.5
    d.text((px - 3 * len(k), RH - 60), k, fill=(20, 20, 20))
title(row, "1. every kind from the side, standing, at ONE scale (true sizes), left to right: " + ", ".join(ids) + "   [quick look]")
blocks.append(row)
# 2. from behind at 8 m (colour) and as silhouettes
if os.path.exists(BEH):
    b = Image.open(BEH).convert("RGB")
    b = b.resize((W, int(b.height * W / b.width)))
    blocks.append(b)
# 3. six kinds trotting, two frames half a stride apart (A: one pair of legs forward, B: the other)
six = [k for k in ["sausage", "whippet", "corgi", "husky", "poodle", "great_shaggy"] if k + ":trotA" in M]
cw = W // 6
tr = Image.new("RGB", (W, 380), BG)
for i, k in enumerate(six):
    for j, fr in enumerate(["trotA", "trotB"]):
        m = M[k + ":" + fr]
        s = float(m.get("size", 1.0))
        im = kl.draw([(m, (0, 0, 0), -math.pi * 0.5)], eye=(0, 0.45 * s + 0.2, 3.0 * s + 0.6), tgt=(0, 0.35 * s, 0), fov=30, W=cw, H=180)
        tr.paste(im, (i * cw, 20 + j * 180))
    ImageDraw.Draw(tr).text((i * cw + 6, 24), k, fill=(0, 0, 0))
title(tr, "3. six kinds at a trot, two frames a quarter stride apart (top A, bottom B): the stride rate follows leg length   [quick look]")
blocks.append(tr)
# 4. browser frames of the game: greetings, the chooser, her as the smallest and the largest kind, the green
def shot(name, w, h):
    p = os.path.join(SH, name)
    if not os.path.exists(p):
        im = Image.new("RGB", (w, h), (60, 20, 20)); ImageDraw.Draw(im).text((10, 10), "NOT SHOT: " + name, fill=INK); return im
    return Image.open(p).convert("RGB").resize((w, h))
w3, h3 = W // 3, int(W // 3 * 390 / 844)
cells = [("green-hello-spotted.png", "a hello: the spotted one circles, play bows, runs to be chased"), ("green-hello-tiny_fluffy.png", "a hello: the tiny fluffy one yaps four times and hides"),
         ("six-hello-old.png", "a hello: the old one lies and thumps its tail (and the WORST angle: the lens beside a great dog lying down)"),
         ("choose-first.png", "choose your dog at 844 x 390: the painted ginger first"), ("choose-step-pug.png", "the row moved along (swipe, stick or arrows)"), ("choose-step-great.png", "further along"),
         ("player-chase-tiny_fluffy.png", "the SMALLEST kind as her dog, the chase camera"), ("player-chase-great_shaggy.png", "the LARGEST kind as her dog"), ("green-first.png", "Dogs: the green at second one"),
         ("six-behind8m.png", "every kind from BEHIND, 8 m ahead, in the game's light"), ("six-six.png", "six town dogs of six kinds in one view with her"), ("green-view200.png", "Dogs: another view")]
rows = math.ceil(len(cells) / 3)
g = Image.new("RGB", (W, rows * (h3 + 14) + 24), BG)
for n, (f, t) in enumerate(cells):
    x0, y0 = (n % 3) * w3, 20 + (n // 3) * (h3 + 14)
    g.paste(shot(f, w3, h3), (x0, y0 + 12))
    ImageDraw.Draw(g).text((x0 + 4, y0), t, fill=INK)
title(g, "4. the real game in headless Chrome (software drawn), 844 x 390", 2)
blocks.append(g)
# 5. the worst angle on purpose: low and close under the chin and from straight above
wa = Image.new("RGB", (W, 300), BG)
worst = [k for k in ["pug", "mop", "sausage", "great_shaggy"] if k + ":stand" in M]
for i, k in enumerate(worst):
    m = M[k + ":stand"]; s = float(m.get("size", 1.0))
    if i % 2 == 0:
        im = kl.draw([(m, (0, 0, 0), 0.0)], eye=(0.15 * s, 0.08 * s, -0.9 * s), tgt=(0, 0.45 * s, 0), fov=60, W=W // 4, H=280)
        lab = k + ": low under the chin"
    else:
        im = kl.draw([(m, (0, 0, 0), 0.0)], eye=(0.01, 2.4 * s, 0.2), tgt=(0, 0.2 * s, 0), fov=40, W=W // 4, H=280)
        lab = k + ": straight down"
    wa.paste(im, (i * (W // 4), 20))
    ImageDraw.Draw(wa).text((i * (W // 4) + 6, 22), lab, fill=(0, 0, 0))
title(wa, "5. the worst angles on purpose   [quick look]")
blocks.append(wa)
H = sum(b.height for b in blocks) + 4 * len(blocks)
out = Image.new("RGB", (W, H), BG)
y = 0
for b in blocks:
    out.paste(b, (0, y)); y += b.height + 4
out = out.quantize(colors=200, dither=Image.Dither.FLOYDSTEINBERG)
out.save(OUT, optimize=True)
print(OUT, os.path.getsize(OUT), "bytes", out.size)
