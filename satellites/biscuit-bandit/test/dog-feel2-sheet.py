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
row('JUMP: OLD crouch, OLD top (three-quarter) | NEW crouch, NEW top (the lens keeps her take-off height)', [('OLD step 3', O('jump-3')), ('OLD step 16', O('jump-16')), ('NEW crouch', N('chase-crouch')), ('NEW top of the jump', N('chase-top'))])
row('the jump, NEW, quick look (her shape, no game light): crouch, rising, the top, coming down', [('crouch', os.path.join(quick, 'crouch.png')), ('rising', os.path.join(quick, 'rise.png')), ('top', os.path.join(quick, 'apex.png')), ('falling', os.path.join(quick, 'fall.png'))], 300, 300)
row('THE STEAL, OLD: before, held, snap, gulp, gulp', [('OLD before', O('steal-0')), ('OLD held', O('steal-1hold')), ('OLD snap', O('steal-2snap')), ('OLD gulp', O('steal-3gulp'))])
row('THE STEAL, NEW: before (a chop), the held LUNGE, the snap (lens pushed in), the gulp', [('NEW before', N('steal-0')), ('NEW held lunge', N('steal-1hold')), ('NEW snap', N('steal-2snap')), ('NEW gulp', N('steal-3gulp'))])
row('the steal NEW (cont.) | THE CAUGHT LOOK: OLD cower, NEW cower (game), NEW from behind', [('NEW gulp end', N('steal-4gulp')), ('OLD cower', O('caught-cower')), ('NEW cower', N('caught-cower')), ('NEW cower from behind', N('caught-behind'))])
row('DUST from behind after a skid, NEW, on four grounds (a test patch laid under her): dark street, pale tile, lawn, gravel', [('street (dark)', N('dust-street')), ('tile (pale)', N('dust-tile')), ('lawn', N('dust-lawn')), ('gravel', N('dust-gravel'))])
row('OLD skid on the pale tile (dust did not show) | the kitchen corner OLD and NEW (item 4 NOT done) | yawn and stretch', [('OLD skid 11', O('skid-11')), ('OLD kitchen corner', O('cam-kitchen-corner')), ('NEW kitchen corner (item 4 off)', N('cam-kitchen-corner')), ('NEW yawn | stretch (quick look)', os.path.join(quick, 'yawnstretch.png'))])
W = 4 * CW + 5 * 6
H = 34
for t, cs in rows:
    H += 26 + max(c.height for _, c in cs) + 20
sheet = Image.new('RGB', (W, H), (24, 20, 18))
d = ImageDraw.Draw(sheet)
d.text((8, 8), 'BISCUIT BANDIT, the DOG lane, brief 127: the feel you can SEE. OLD = d348a3763, NEW = the build of 6ce0f328e (+ bigger skid puffs), 844 x 390', fill=(240, 200, 110), font=F)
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
