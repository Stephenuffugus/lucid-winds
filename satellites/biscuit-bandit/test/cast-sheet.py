"""The CAST lane's contact sheet: the browser shots (test/cast-shots.mjs) in two
columns, each labelled, the crowd shot with its cost written on it, and a strip
of faces at two metres from the quick look. Saved under 1 MB (an adaptive palette).
Usage: python3 test/cast-sheet.py SHOTS_DIR[,SHOTS_DIR2...] FACES_PNG OUT.png (later runs win)"""
import sys, json, os
from PIL import Image, ImageDraw, ImageFont

dirs, faces, out = sys.argv[1].split(','), sys.argv[2], sys.argv[3]
info, where = {}, {}
for dd in dirs:
    j = json.load(open(os.path.join(dd, 'cast-shots.json')))
    for k, v in j.items():
        if isinstance(v, dict) and os.path.exists(os.path.join(dd, f'cast-{k}.png')):
            info[k] = v
            where[k] = dd
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
except OSError:
    font = big = ImageFont.load_default()
LABEL = {
    'lineup': 'the whole cast beside the dog (and the scruffy dog next door)',
    'six': "the player's camera: everyone at 6 m",
    'kind_cross': 'kind or cross at 6 m, no gesture: kind (hands clasped), cross (hands on hips); cats friendly, cross',
    'kind_cross_g': 'kind or cross at 6 m mid-gesture: she laughs, he tuts',
    'two_a': "the player's camera at 2 m: the cat, the old lady",
    'two_b': 'at 2 m: the postman, the child',
    'two_c': 'at 2 m: the gardener, the shopkeeper (arms folded)',
    'cat_gestures': 'every gesture of the cat (frozen mid-act)',
    'lady_gestures': 'every gesture of the old lady (frozen mid-act)',
    'crowd': 'the crowd: ten of the cast and two dogs, walking',
    'worst': 'worst on purpose: above and behind, the dog running past',
    'worst_cat': 'worst on purpose: the cat at her feet, from above',
    'cat_g1': 'the cat: friendly, sit (tail wrapped), loaf, cross, arch, wash',
    'cat_g2': 'the cat: call, purr, pounce, jump up, play, rub',
    'lady_g1': 'the old lady: stand, walk, sit, carry, look, laugh, wave',
    'lady_g2': 'the old lady: point, tut, shoo, startle, eat, sip, pat',
    'pat': "the player's camera: she bends to pat the dog (her face comes into frame)",
}
order = ['lineup', 'six', 'kind_cross', 'kind_cross_g', 'two_a', 'two_b', 'pat', 'cat_g1', 'cat_g2', 'lady_g1', 'lady_g2', 'crowd', 'worst', 'worst_cat']
TW, TH = 600, int(600 * 390 / 844)
tiles = []
for k in order:
    if k not in where:
        continue
    f = os.path.join(where[k], f'cast-{k}.png')
    im = Image.open(f).convert('RGB').resize((TW, TH), Image.LANCZOS)
    d = info.get(k, {})
    lab = LABEL.get(k, k)
    if d:
        lab += f"  [{d.get('draw_calls')} draws, {round(d.get('triangles', 0) / 1000, 1)}k tris]"
    if k == 'crowd' and d:
        dr = ImageDraw.Draw(im)
        txt = [f"whole view: {d.get('draw_calls')} draw calls, {d.get('triangles')} triangles (shadow pass included)",
               'each: cat 2,826 tris; old lady 2,390; child 2,384; gardener 2,306;',
               'postman 2,210; shopkeeper 1,902; plain person 1,966; scruffy dog 8,103',
               'each is 1 draw + 1 shadow draw (real) or + 1 blob draw (12 tris)']
        dr.rectangle((0, TH - 74, TW, TH), fill=(20, 16, 12))
        for i, s in enumerate(txt):
            dr.text((6, TH - 72 + i * 17), s, fill=(255, 236, 190), font=font)
    tiles.append((im, lab))
if os.path.exists(faces):
    fi = Image.open(faces).convert('RGB')
    fi = fi.resize((TW, int(fi.size[1] * TW / fi.size[0])), Image.LANCZOS)
    tiles.append((fi, 'faces at 2 m (quick look, not the game light): kind, nervous, happy, kind, cross'))
cols, pad, lab_h = 2, 6, 20
rows = (len(tiles) + cols - 1) // cols
row_h = [max(t[0].size[1] for t in tiles[r * cols:(r + 1) * cols]) for r in range(rows)]
W = cols * TW + (cols + 1) * pad
H = 30 + sum(h + lab_h + pad for h in row_h) + pad
sheet = Image.new('RGB', (W, H), (27, 22, 18))
dr = ImageDraw.Draw(sheet)
dr.text((pad, 6), 'BISCUIT BANDIT (working title), the CAST lane, 4 Dec: web build, SwiftShader, 844 x 390 shots', fill=(239, 227, 207), font=big)
y = 30
for r in range(rows):
    for c in range(cols):
        i = r * cols + c
        if i >= len(tiles):
            break
        im, lab = tiles[i]
        x = pad + c * (TW + pad)
        dr.text((x + 2, y + 2), lab if dr.textlength(lab, font=font) < TW - 4 else lab[:int(len(lab) * (TW - 20) / dr.textlength(lab, font=font))] + '...', fill=(239, 227, 207), font=font)
        sheet.paste(im, (x, y + lab_h))
    y += row_h[r] + lab_h + pad
q = sheet.quantize(colors=240, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
q.save(out, optimize=True)
print(out, sheet.size, os.path.getsize(out), 'bytes')
