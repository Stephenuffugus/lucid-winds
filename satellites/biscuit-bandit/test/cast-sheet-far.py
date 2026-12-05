"""The CAST lane's sheet for brief 137 (sheets/cast-far.png): from the PLAYER'S camera at 844 x 390 (show 6,
test/cast-shots6.mjs): the near and far builds side by side at 5, 12, 20 and 40 m (FULL | OLD | NEW) and at
the screen's own pixels; the moment a build changes (three frames); five friends coming to her, OLD (the
128 sheet's marker row) beside NEW (rounds.gather); a hail at 12 m and at 6 m; her gate at second one OLD
and NEW; the old lady at night OLD and NEW; the worst angle. Missing pictures are an empty labelled tile.
Usage: python3 test/cast-sheet-far.py SHOTS OLD_SHEET(cast-evening-2.png) OUT.png [notes.txt]"""
import sys, json, os, math
from PIL import Image, ImageDraw, ImageFont

def font(sz, mono=False):
    f = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf' if mono else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    return ImageFont.truetype(f, sz) if os.path.exists(f) else ImageFont.load_default()

F, FB, FS, FM = font(15), font(20), font(13), font(13, True)
INK, BG, DIM = (235, 230, 220), (22, 24, 26), (150, 150, 145)
TW, TH, GAP = 352, 163, 6
W = GAP + 6 * (TW + GAP)

def blank(label):
    im = Image.new('RGB', (TW, TH), (40, 40, 44))
    ImageDraw.Draw(im).text((10, 70), 'MISSING: ' + label, font=FS, fill=(240, 120, 110))
    return im

def full(shots, name):
    p = f'{shots}/cast6-{name}.png'
    return Image.open(p).convert('RGB') if os.path.exists(p) else None

def tile(shots, name):
    im = full(shots, name)
    return im.resize((TW, TH), Image.LANCZOS) if im is not None else blank(name)

def crop1(shots, name, cx, cy):
    """A 1:1 window (TW x TH) of the 844 x 390 frame centred on (cx, cy): the screen's own pixels."""
    im = full(shots, name)
    if im is None:
        return blank(name)
    x0 = int(max(0, min(im.width - TW, cx - TW / 2)))
    y0 = int(max(0, min(im.height - TH, cy - TH / 2)))
    return im.crop((x0, y0, x0 + TW, y0 + TH))

def old_tile(old, row, i):
    # the 128 sheet (cast-evening-2.png): tiles TW x TH at x 6 + i * 358, row r at y 40 + r * 203 + 22
    if old is None:
        return blank('old sheet')
    x, y = GAP + i * (TW + GAP), 40 + row * 203 + 22
    return old.crop((x, y, x + TW, y + TH))

def project(lens_y, d, lat, h, pitch=-9.0, fov=58.0, vw=844, vh=390):
    """Where a point d metres ahead (along the level view), lat across and h high lands on the screen."""
    f = (vh / 2) / math.tan(math.radians(fov / 2))
    p = math.radians(pitch)
    rel_y = h - lens_y
    zc = d * math.cos(p) + rel_y * math.sin(p) * -1.0
    yc = -d * math.sin(p) + rel_y * math.cos(p)
    return vw / 2 + f * lat / zc, vh / 2 - f * yc / zc

def main(shots, old_sheet, out, notes=''):
    js = {}
    jf = f'{shots}/cast6-shots.json'
    if os.path.exists(jf):
        js = json.load(open(jf))
    old = Image.open(old_sheet).convert('RGB') if os.path.exists(old_sheet) else None
    def info(n, k, dflt=''):
        r = js.get(n, {})
        r = r.get('r', r) if isinstance(r, dict) else {}
        return r.get(k, dflt) if isinstance(r, dict) else dflt
    rows = []
    # 1-2: the far builds, the frame and the screen's own pixels round the three
    far_t, far_c = [], []
    for d in [5, 12, 20, 40]:
        n = f'far_{d}'
        # (the first page load kept no numbers: then the rules' own counts for the postman: full 2,934, the old
        # cheap build 970, the new 226 beyond 10 m and 92 beyond 25 m)
        tri = info(n, 'tris_full_old_new', None) or {5: [2934, 2934, 2934], 12: [2934, 970, 226], 20: [2934, 970, 226], 40: [2934, 970, 92]}[d]
        far_t.append((tile(shots, n), f'{d} m, left to right NEW {tri[2]} | OLD {tri[1]} | FULL {tri[0]} tris'))
        ly = info(n, 'lens', [0, 0.67, 0])[1] + 0.12 if info(n, 'lens', None) else 0.79
        lens_m = float(info(n, 'lens_m', d) or d)
        cx, cy = project(ly, lens_m, 0.0, 0.9)
        far_c.append((crop1(shots, n, cx, cy), f'{d} m at 1:1: NEW | OLD | FULL'))
    rows.append(('FAR BUILDS from the player\'s lens: the postman three times, left to right NEW (300 beyond 10 m, 120 beyond 25 m) | OLD (the 900 build beyond 8 m of the dog) | FULL', far_t))
    rows.append(('THE SAME AT THE SCREEN\'S OWN PIXELS (1:1 windows of the frames above, not enlarged)', far_c))
    # 3: the moment a build changes
    sw = []
    for k, m in [('a', 9.7), ('b', 9.3), ('c', 8.9)]:
        n = f'switch_{k}'
        sw.append((tile(shots, n), f'{info(n, "lady_lens_m", m)} m from the lens: build {info(n, "lady_build", "?")} ({info(n, "lady_tris", "?")} tris)'))
    for k, m in [('a', 9.7), ('b', 9.3), ('c', 8.9)]:
        n = f'switch_{k}'
        lm = float(info(n, 'lady_lens_m', m) or m)
        cx, cy = project(0.79, lm, 1.4, 0.8)
        sw.append((crop1(shots, n, cx, cy), f'{k}: at 1:1'))
    rows.append(('THE MOMENT A BUILD CHANGES: the old lady ahead as she trots in (the change is at 9.4 m coming in)', sw))
    # 4-5: five friends
    rows.append(('OLD (128 sheet): five friends abreast, in step, 2, 4, 6 m; the hails at 12 and 7 m (bubbles in a pile); night',
                 [(old_tile(old, 4, i), ['2 m', '4 m', '6 m', '12 m: three hail at once', '7 m: still all calling', 'night'][i]) for i in range(6)]))
    g = []
    for k in range(6):
        n = f'gather_{k}'
        g.append((tile(shots, n), f'{info(n, "t_s", ["1.5", "3.5", "6", "9", "13", "18"][k])} s'))
    rows.append(('NEW: five friends COME TO HER (rounds.gather): from where each was, one after another, each at their own pace, never three level', g))
    # 6: hails
    h = [(old_tile(old, 5, 3), 'OLD 12 m at 1:1: three calls, 6 px words'),
         (old_tile(old, 5, 4), 'OLD 7 m at 1:1: the bubbles in a pile'),
         (tile(shots, 'hail_12'), 'NEW 12 m: the whole arm, no words ("hail_far" sound)'),
         (tile(shots, 'hail_6'), 'NEW 6-7 m: ONE calls, the others wave'),
         (crop1(shots, 'hail_12', 422, 150), 'NEW 12 m at 1:1'),
         (crop1(shots, 'hail_6', 422, 120), 'NEW 6-7 m at 1:1')]
    rows.append(('A HAIL AT 12 m AND AT 6 m: OLD beside NEW', h))
    # 7: her gate, the old lady at night
    def head(n):
        hp = info(n, 'head_px', [422, 150])
        return hp if isinstance(hp, list) and len(hp) == 2 else [422, 150]
    l = [(tile(shots, 'gate_old'), 'her gate at second one, OLD (nobody steps aside)'),
         (tile(shots, 'gate_new'), f'her gate at second one, NEW (stepped: {info("gate_new", "stepped_aside", {})})'),
         (tile(shots, 'lady_nt_old'), 'the old lady at night, OLD (white hair, rims on the face)'),
         (tile(shots, 'lady_nt_new'), 'the old lady at night, NEW (soft grey, no face rims)'),
         (crop1(shots, 'lady_nt_old', *head('lady_nt_old')), 'OLD at 1:1'),
         (crop1(shots, 'lady_nt_new', *head('lady_nt_new')), 'NEW at 1:1')]
    rows.append(('HER GATE AT SECOND ONE, OLD and NEW; THE OLD LADY AT NIGHT, OLD and NEW', l))
    wl = float(info('worst_far', 'lens_m', 10.3) or 10.3)
    cx, cy = project(0.48 + 1.4 * math.sin(math.radians(2.0)) + 0.0, wl, 0.0, 0.8, pitch=-2.0)
    rows.append(('THE WORST ANGLE ON PURPOSE: a far build at its biggest (10.3 m, just past the change), low, mid-frame, into the evening light',
                 [(tile(shots, 'worst_far'), f'baker {info("worst_far", "baker_tris", "?")} tris at {wl} m'), (crop1(shots, 'worst_far', cx, cy), 'at 1:1')]))
    note_lines = [l for l in notes.split('\n') if l.strip()] if notes else []
    row_h = 22 + TH + 18
    H = 40 + len(rows) * row_h + 18 * len(note_lines) + 16
    sheet = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(sheet)
    d.text((GAP, 8), 'CHEAP FAR OFF AND NOBODY IN A PILE (CAST, brief 137): the player\'s lens, 844 x 390, the WORLD lane\'s evening and night, TOWN\'s Home', font=FB, fill=INK)
    y = 40
    for title, tiles in rows:
        d.text((GAP, y), title, font=F, fill=INK)
        y += 22
        for i, (im, cap) in enumerate(tiles):
            x = GAP + i * (TW + GAP)
            sheet.paste(im, (x, y))
            d.text((x, y + TH + 2), cap, font=FS, fill=DIM)
        y += TH + 18
    for line in note_lines:
        d.text((GAP, y), line, font=FM, fill=INK)
        y += 18
    sheet.save(out, optimize=True)
    if os.path.getsize(out) > 1000000:
        sheet.quantize(colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(out, optimize=True)
    print(out, os.path.getsize(out), 'bytes', sheet.size)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3], open(sys.argv[4]).read() if len(sys.argv) > 4 else '')
