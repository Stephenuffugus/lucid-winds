"""Brief 127's sheet (the feel you can SEE): OLD (step 10 head d348a3763) beside NEW, from the
player's camera at 844 x 390, plus the quick look's poses where a browser frame was not shot.
Usage: python3 -I test/dog-feel2-sheet.py OLD_DIR NEW_DIR QUICK_DIR OUT.png"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
old, new, quick, out = sys.argv[1:5]
CW, CH = 422, 195
try:
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
except Exception:
    F = FS = ImageFont.load_default()
rows = []
def cell(path, w=CW, h=CH):
    if not os.path.exists(path):
        im = Image.new('RGB', (w, h), (40, 34, 30)); d = ImageDraw.Draw(im); d.text((10, h // 2 - 8), 'NOT SHOT', fill=(230, 120, 100), font=F); return im
    im = Image.open(path).convert('RGB'); im.thumbnail((w, h)); bg = Image.new('RGB', (w, h), (28, 24, 22)); bg.paste(im, ((w - im.width) // 2, (h - im.height) // 2)); return bg
def row(title, items, w=CW, h=CH):
    rows.append((title, [(lab, cell(p, w, h)) for lab, p in items]))
O = lambda n: os.path.join(old, 'feel-' + n + '.png')
N = lambda n: os.path.join(new, 'feel-' + n + '.png')
row('THE JUMP, OLD (d348a3763, three-quarter): steps 1, 3, 7, 16 after the press', [('OLD 1', O('jump-1')), ('OLD 3', O('jump-3')), ('OLD 7', O('jump-7')), ('OLD 16', O('jump-16'))])
row('THE JUMP, NEW, from the chase camera: the crouch (held for the picture), rising, the top (the lens follows 0.6 of her rise), landed', [('NEW crouch', N('chase-crouch')), ('NEW rising', N('chase-rise')), ('NEW top', N('chase-top')), ('NEW landed', N('chase-land'))])
row('the jump NEW, quick look (her shape alone): crouch, rising, top, falling', [('crouch', os.path.join(quick, 'crouch.png')), ('rising', os.path.join(quick, 'rise.png')), ('top', os.path.join(quick, 'apex.png')), ('falling', os.path.join(quick, 'fall.png'))], 300, 300)
row('THE LEAN and THE SKID: OLD lean, NEW lean (chase), OLD skid (pale tile), NEW skid (gravel: the back end out, grit, marks)', [('OLD lean', O('lean')), ('NEW lean', N('chase-lean')), ('OLD skid', O('skid-11')), ('NEW skid', N('dust-gravel'))])
row('THE STEAL, OLD: before, held, snap, gulp', [('OLD before', O('steal-0')), ('OLD held', O('steal-1hold')), ('OLD snap', O('steal-2snap')), ('OLD gulp', O('steal-3gulp'))])
row('THE STEAL, NEW (six frames): before (a pink chop), the held LUNGE, the snap (the lens pushed in), the gulp ...', [('1 before', N('steal-0')), ('2 held lunge', N('steal-1hold')), ('3 snap', N('steal-2snap')), ('4 gulp', N('steal-3gulp'))])
row('... the steal NEW: 5 the gulp going down, 6 the tail spin | THE CAUGHT LOOK, OLD cower, NEW cower', [('5 gulp down', N('steal-4gulp')), ('6 tail spin', N('steal-5spin')), ('OLD cower', O('caught-cower')), ('NEW cower', N('caught-cower'))])
row('the caught look: NEW from behind (the chase camera), OLD hope, NEW hope | the steal NEW quick look: the lunge', [('NEW cower, behind', N('caught-behind')), ('OLD hope', O('caught-hope')), ('NEW hope', N('caught-hope')), ('NEW cower (quick look)', os.path.join(quick, 'caught.png'))])
row('DUST after a skid, NEW, on four grounds (a test patch laid under her): dark street, pale tile (bigger puffs), lawn, gravel', [('street (dark)', N('dust2-street')), ('tile (pale)', N('dust2-tile')), ('lawn', N('dust-lawn')), ('gravel', N('dust-gravel'))])
row('THE KITCHEN CORNER she walks into: OLD (the lens high, staring down), NEW (low behind her shoulder) | the yawn and the long stretch (quick look)', [('OLD corner', O('cam-kitchen-corner')), ('NEW corner', N('cam-kitchen-corner')), ('NEW yawn | stretch', os.path.join(quick, 'yawnstretch.png'))])
W = 4 * CW + 5 * 6
H = 34
for t, cs in rows:
    H += 26 + max(c.height for _, c in cs) + 20
sheet = Image.new('RGB', (W, H), (24, 20, 18))
d = ImageDraw.Draw(sheet)
d.text((8, 8), 'BISCUIT BANDIT, the DOG lane, brief 127: the feel you can SEE. OLD = d348a3763, NEW = 6c333a729 (the jump row: 558eed88a), 844 x 390 with the controls on', fill=(240, 200, 110), font=F)
y = 34
for t, cs in rows:
    d.text((8, y), t, fill=(240, 200, 110), font=F); y += 22
    x = 6
    for lab, c in cs:
        sheet.paste(c, (x, y + 16)); d.text((x + 2, y), lab, fill=(230, 225, 215), font=FS); x += c.width + 6
    y += 16 + max(c.height for _, c in cs) + 8
sheet = sheet.quantize(colors=200, method=Image.Quantize.MEDIANCUT)
sheet.save(out, optimize=True)
print(out, sheet.size, os.path.getsize(out))
