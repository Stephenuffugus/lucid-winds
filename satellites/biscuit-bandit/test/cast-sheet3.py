"""The CAST lane's sheet 3 (brief of 05:15 UTC 5 Dec): composes the web build's shots of
game/cast/cast_show3.tscn (test/cast-shots3.mjs) into one PNG under 1 MB.
Usage: python3 test/cast-sheet3.py SHOTS_DIR OUT.png"""
import sys, json, math, os
from PIL import Image, ImageDraw, ImageFont

D, OUT = sys.argv[1], sys.argv[2]
info = json.load(open(os.path.join(D, 'cast3-shots.json'))) if os.path.exists(os.path.join(D, 'cast3-shots.json')) else {}
def font(sz):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf']:
        if os.path.exists(f):
            return ImageFont.truetype(f, sz)
    return ImageFont.load_default()
F, FB, FS = font(15), font(19), font(12)
BG, INK, DIM = (24, 22, 20), (240, 232, 214), (170, 160, 140)

def shot(name):
    p = os.path.join(D, f'cast3-{name}.png')
    return Image.open(p).convert('RGB') if os.path.exists(p) else None

def cost(name):
    r = info.get(name) or {}
    return f"[{r.get('draw_calls', '?')} draws, {round((r.get('triangles') or 0) / 1000, 1)}k tris]"

# the chase camera (cast_show2._chase at the origin): 2 m boom, pitch -9, FOV 58, 844 x 390
def proj(x, y, z, at=(0, 0, 0)):
    p = math.radians(-9.0)
    cx, cy, cz = at[0], at[1] + 0.48 + math.sin(-p) * 2.0, at[2] + math.cos(p) * 2.0
    dx, dy, dz = x - cx, y - cy, z - cz
    # rotate by +9 deg about x (undo the camera's pitch)
    c, s = math.cos(-p), math.sin(-p)
    y2, z2 = dy * c - dz * s, dy * s + dz * c
    f = 195.0 / math.tan(math.radians(29.0))
    return 422 + f * dx / -z2, 195 - f * y2 / -z2

W = 1240
rows = []   # (image, label)
def add_row(img, label):
    rows.append((img, label))

# 1. the four levels: three moments each, the postman and the old lady
pairs = []
moments = [shot('lv_a'), shot('lv_b'), shot('lv_c')]
names = ['0 a stranger', '1 knows her', '2 a friend', '3 a best friend']
strip_imgs = []
for lv in range(4):
    cx = -2.3 + 1.55 * lv
    x0, y0 = proj(cx - 0.66, 1.95, -3.2)
    x1, y1 = proj(cx + 0.66, 0.0, -3.2)
    box = (int(x0), int(y0) - 4, int(x1), int(y1) + 6)
    tiles = []
    k = (W - 12) / 2 / 3 / (box[2] - box[0]) * 0.97
    for m in moments:
        if m is None:
            continue
        c = m.crop(box)
        c = c.resize((int(c.width * k), int(c.height * k)), Image.LANCZOS)
        tiles.append(c)
    if not tiles:
        continue
    tw, th = tiles[0].size
    st = Image.new('RGB', (tw * 3 + 8, th + 22), BG)
    d = ImageDraw.Draw(st)
    d.text((2, 2), f'friendship {names[lv]}:  0.4 s, 1.0 s, 1.8 s', font=F, fill=INK)
    for i, t in enumerate(tiles):
        st.paste(t, (i * (tw + 4), 22))
    strip_imgs.append(st)
if strip_imgs:
    sw, sh = strip_imgs[0].size
    blk = Image.new('RGB', (sw * 2 + 12, sh * 2 + 8), BG)
    for i, st in enumerate(strip_imgs):
        blk.paste(st, ((i % 2) * (sw + 12), (i // 2) * (sh + 8)))
    add_row(blk, 'THE FOUR LEVELS as what they DO when she comes within 5 m (crops of the chase camera, postman and old lady; the eight people are one shot ' + cost('lv_b') + ')')

# 2. faces at four metres: full frames (sun, under a porch) and the four faces x3
for nm, lab in [('faces_sun', 'in the sun'), ('faces_shade', 'under a porch (the face\'s own light)')]:
    im = shot(nm)
    if im is None:
        continue
    crops = []
    for i in range(4):
        x = -1.2 + 0.8 * i
        hx, hy = proj(x, 1.5, -2.0)
        c = im.crop((int(hx) - 20, int(hy) - 18, int(hx) + 20, int(hy) + 22)).resize((132, 132), Image.LANCZOS)
        crops.append(c)
    full = im.resize((600, int(600 * im.height / im.width)), Image.LANCZOS)
    blk = Image.new('RGB', (W, max(full.height, 132) + 4), BG)
    blk.paste(full, (0, 0))
    for i, c in enumerate(crops):
        blk.paste(c, (610 + i * 156, 0))
        ImageDraw.Draw(blk).text((610 + i * 156, 136), ['happy', 'cross', 'surprised', 'fond'][i], font=FS, fill=DIM)
    add_row(blk, f'FOUR FACES AT 4 m, {lab}: the frame, then each face x3 (happy, cross, surprised, fond) ' + cost(nm))

# 3. the old lady's five poses on her bench + the sleeping cat
def grid(names, labels, cols, label, zoom=None):
    ims = [shot(n) for n in names]
    if zoom:
        ims = [i.crop(zoom) if i is not None else None for i in ims]
    ims = [(i, l, n) for i, l, n in zip(ims, labels, names) if i is not None]
    if not ims:
        return
    tw = (W - (cols - 1) * 8) // cols
    th = int(tw * (ims[0][0].height / ims[0][0].width))
    nrows = (len(ims) + cols - 1) // cols
    blk = Image.new('RGB', (W, nrows * (th + 20)), BG)
    d = ImageDraw.Draw(blk)
    for k, (im, lab, n) in enumerate(ims):
        x, y = (k % cols) * (tw + 8), (k // cols) * (th + 20)
        d.text((x + 2, y + 1), lab + ' ' + cost(n), font=FS, fill=INK)
        blk.paste(im.resize((tw, th), Image.LANCZOS), (x, y + 18))
    add_row(blk, label)

grid(['bench_knit', 'bench_look', 'bench_pat', 'bench_hand', 'bench_up', 'cat_sleep'],
     ['knitting, hands low', 'looks up, fond', 'a pat from the seat', 'a hand held out', 'a biscuit held up', 'the cat curled asleep'], 3,
     'THE OLD LADY ON HER BENCH, five poses, and THE CAT ASLEEP (the middle of the player\'s chase camera, x2)', zoom=(211, 60, 633, 255))
grid(['give_her', 'take_a', 'take_b', 'worst3'],
     ['she offers: the biscuit at the mouth', 'the dog gives: a palm under it', '... the loaf in his hand', 'WORST on purpose: low, behind the bench'], 2,
     'A HAND-OVER EACH WAY (the two-shot from her side, as the DOG lane\'s hello swings it) and the worst angle')

H = 40 + sum(im.height + 26 for im, _ in rows) + 60
sheet = Image.new('RGB', (W + 20, H), BG)
d = ImageDraw.Draw(sheet)
d.text((10, 8), 'BISCUIT BANDIT (working title), CAST, 5 Dec: sheet 3, web build, 844 x 390, the town\'s midday light', font=FB, fill=(255, 205, 120))
y = 40
for im, lab in rows:
    d.text((10, y), lab, font=F, fill=INK)
    sheet.paste(im, (10, y + 22))
    y += im.height + 26
d.text((10, y + 4), 'rules 58/58 headless; every cast figure beyond 3 m from her draws a blob shadow by itself (the far ones above)', font=F, fill=DIM)
sheet.save(OUT, optimize=True)
q = 256
while os.path.getsize(OUT) > 990_000 and q > 16:
    sheet.convert('P', palette=Image.ADAPTIVE, colors=q).save(OUT, optimize=True)
    q //= 2
print(OUT, sheet.size, os.path.getsize(OUT))
