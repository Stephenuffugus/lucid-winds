"""Brief 136's sheet (the beat lens and the asks), from the player's camera at 844 x 390.
Usage: python3 -I test/dog-lens-sheet.py SHOTS_DIR OLD_SHEET OUT.png
OLD for item 5's moves is cut from the brief 127 sheet (dog-feel-2.png: same lens, the old dog)."""
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageChops
shots, oldsheet, out = sys.argv[1:4]
CW, CH = 280, 129
try:
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
    FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
except Exception:
    F = FS = ImageFont.load_default()
def fit(im, w=CW, h=CH):
    im = im.convert('RGB'); im.thumbnail((w, h)); bg = Image.new('RGB', (w, h), (28, 24, 22)); bg.paste(im, ((w - im.width) // 2, (h - im.height) // 2)); return bg
DIRS = shots.split(':')      # the first folder that has a picture wins (the newest build first)
TAG = {}
def find(name):
    for i, d in enumerate(DIRS):
        p = os.path.join(d, 'lens-' + name + '.png')
        if os.path.exists(p):
            TAG[name] = i
            return p
    return None
def lab(name, text):
    return text + (' (OLD BUILD: her back)' if TAG.get(name, 0) > 0 and name.startswith(('new', 'in-', 'out', 'stick', 'worst')) else '')
def cell(name, w=CW, h=CH):
    p = find(name)
    if p is None:
        im = Image.new('RGB', (w, h), (40, 34, 30)); d = ImageDraw.Draw(im); d.text((10, h // 2 - 8), 'NOT SHOT', fill=(230, 120, 100), font=F); return im
    return fit(Image.open(p), w, h)
rows = []
def row(title, items):
    rows.append((title, [(lab, c) for lab, c in items]))
row('"TUT TUT", OLD: what the player saw (the chase lens), 0.3 / 0.9 / 1.4 / 2.0 / 2.6 / 3.3 s', [('OLD %d' % i, cell('old-%d' % i)) for i in range(1, 7)])
_n = [cell('new-%d' % i) for i in range(1, 7)]
row('"TUT TUT", NEW: the beat lens, the same moments', [(lab('new-%d' % i, 'NEW %d' % i), _n[i - 1]) for i in range(1, 7)])
_i1 = cell('in-1'); _i2 = cell('in-2')
row('the lens easing IN (0.1 / 0.2 s) and BACK (0.07 / 0.18 / 0.33 s after her beat); a push of the stick at 1.4 s', [(lab('in-1', 'in 0.1 s'), _i1), (lab('in-2', 'in 0.2 s'), _i2), ('back 1', cell('out-1')), ('back 2', cell('out-2')), ('back 3', cell('out-3')), ('stick: before', cell('stick-0'))])
row('the stick: 4 and 20 frames after the push | a hello to ANOTHER DOG to its end: 0.5 / 1.5 / 2.5 / 3.3 s', [('stick +4 f', cell('stick-1')), ('stick +20 f', cell('stick-2')), ('dogs 0.5 s', cell('dogs-1')), ('dogs 1.5 s', cell('dogs-2')), ('dogs 2.5 s', cell('dogs-3')), ('dogs 3.3 s', cell('dogs-4'))])
# asleep: the two frames and their difference, marked
a = find('breath-in'); b = find('breath-out')
if a and b:
    ia = Image.open(a).convert('RGB'); ib = Image.open(b).convert('RGB')
    df = ImageChops.difference(ia, ib).convert('L').point(lambda v: 255 if v > 18 else 0)
    mark = ib.copy(); red = Image.new('RGB', ib.size, (255, 40, 40)); mark.paste(red, (0, 0), df)
    bb = df.getbbox()
    breath = [('asleep: top of a breath', fit(ia)), ('a breath later: bottom', fit(ib)), ('what moved (red)', fit(mark))]
    if bb:
        pad = 30; bx = (max(0, bb[0] - pad), max(0, bb[1] - pad), min(ib.width, bb[2] + pad), min(ib.height, bb[3] + pad))
        breath.append(('what moved, close', fit(mark.crop(bx))))
else:
    breath = [('asleep in', cell('breath-in')), ('asleep out', cell('breath-out'))]
row('ASLEEP, from her side at about 2 m: two frames a breath apart, the difference marked | the dogs\' hello: 3.8 s (ending), 4.4 s (back)', breath + [('dogs 3.8 s', cell('dogs-5')), ('dogs 4.4 s', cell('dogs-6'))])
# OLD moves cut from the brief 127 sheet
olds = {}
if os.path.exists(oldsheet):
    S = Image.open(oldsheet).convert('RGB')
    olds['sheet'] = S
row('DUST AT NIGHT (a skid on the dark street patch): out of any pool, under a lamp | the worst angle on purpose: the beat with her back in the kitchen corner', [('night, no lamp', cell('dust-dark')), ('night, in the pool', cell('dust-pool')), ('WORST: in the corner', cell('worst'))])
row('ITEM 5, NEW: caught from straight behind (head to the lens, the near paw up), the gulp, the lick after, the lean from behind', [('caught, behind', cell('caught-behind')), ('the gulp', cell('gulp')), ('the lick', cell('lick')), ('the lean', cell('lean'))])
W = 6 * CW + 7 * 6
H = 34
for t, cs in rows:
    H += 22 + 16 + max(c.height for _, c in cs) + 8
oldrow_h = 0
if 'sheet' in olds:
    S = olds['sheet']; sc = W / S.width; oldrow = S.resize((W, int(S.height * sc)))
    # the old caught/lean rows (rows 4, 7, 8 of that sheet) are found by eye; show the whole old sheet small instead
    oldsmall = S.copy(); oldsmall.thumbnail((W, 420)); oldrow_h = oldsmall.height + 30
H += oldrow_h
sheet = Image.new('RGB', (W, H), (24, 20, 18))
d = ImageDraw.Draw(sheet)
d.text((8, 8), 'BISCUIT BANDIT, the DOG lane, brief 136: the beat lens and the asks. The player\'s camera at 844 x 390, the controls on (room build, this head)', fill=(240, 200, 110), font=F)
y = 34
for t, cs in rows:
    d.text((8, y), t, fill=(240, 200, 110), font=F); y += 22
    x = 6
    for lab, c in cs:
        sheet.paste(c, (x, y + 14)); d.text((x + 2, y), lab, fill=(230, 225, 215), font=FS); x += c.width + 6
    y += 14 + max(c.height for _, c in cs) + 8
if oldrow_h:
    d.text((8, y), 'ITEM 5, OLD: the brief 127 sheet (dog-feel-2.png) as it was, small (its caught-from-behind, lean and steal rows)', fill=(240, 200, 110), font=F); y += 22
    sheet.paste(oldsmall, ((W - oldsmall.width) // 2, y))
sheet = sheet.quantize(colors=200, method=Image.Quantize.MEDIANCUT)
sheet.save(out, optimize=True)
print(out, sheet.size, os.path.getsize(out))
