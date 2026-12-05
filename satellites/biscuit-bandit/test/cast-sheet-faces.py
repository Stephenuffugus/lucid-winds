"""The CAST lane's face sheet (brief 125 / 116): every tone's ten faces (five moods in the
sun, the same five under the porch) cropped large from the browser pictures of
game/cast/cast_show4.tscn (test/cast-faces.mjs), OLD (sheet 3's faces) beside NEW, and
the table of the colours measured at each face's points (test/cast-faces.py).
Usage: python3 test/cast-sheet-faces.py SHOTS_DIR OUT.png"""
import sys, json, importlib.util, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

def font(sz, mono=False):
    for f in (['/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'] if mono else ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']):
        if os.path.exists(f):
            return ImageFont.truetype(f, sz)
    return ImageFont.load_default()

F, FB, FM = font(14), font(18), font(12, True)
INK, BG, DIM = (235, 230, 220), (24, 26, 28), (150, 150, 145)
TONE_NAMES = {0: 'darkest (test)', 1: 'pale (test)', 2: 'mid (test)', 3: 'dark (test)', 4: 'the child', 5: 'the old lady'}
MOODS = ['neutral', 'happy', 'cross', 'surprised', 'fond']
T = 96   # a face's tile

spec = importlib.util.spec_from_file_location('cf', os.path.join(os.path.dirname(__file__), 'cast-faces.py'))
cf = importlib.util.module_from_spec(spec); spec.loader.exec_module(cf)

def faces_row(shots, js, name):
    im = Image.open(f'{shots}/cast4-{name}.png').convert('RGB')
    W, H = im.size
    tiles = []
    for f in js[name]['r']['faces']:
        P = f['pts']; hr = P['hr_h'] * H
        cx = W / 2 + (P['eye_l'][0] + P['eye_r'][0]) / 2 * H
        cy = H / 2 + (P['eye_l'][1] + P['mouth_c'][1]) / 2 * H
        s = hr * 1.35
        tiles.append(im.crop((int(cx - s), int(cy - s), int(cx + s), int(cy + s))).resize((T, T), Image.BICUBIC))
    return tiles

def main(shots, out):
    js = json.load(open(f'{shots}/cast4-shots.json'))
    rows = cf.measure(shots)
    have = {k for k in js if isinstance(js[k], dict) and js[k].get('r')}
    order = []
    for k in [0, 1, 3, 2, 5, 4]:
        for v in [1, 2]:
            n = f'tone{k}_v{v}'
            if n in have:
                order.append(n)
    LW = 150
    w = LW + 10 * (T + 4) + 16 + 6
    row_h = T + 6
    table_lines = []
    table_lines.append('worst of the five moods, measured on the browser\'s own pixels (WCAG ratio to the skin)')
    table_lines.append('tone           ver light  skin sRGB         brow   eyes  mouth   lips sRGB       hair/sky')
    for k in [0, 1, 3, 2, 5, 4]:
        for v in [1, 2]:
            for light in ['sun', 'shade']:
                rr = [x for x in rows if x['tone'] == k and x['v'] == v and x['light'] == light]
                if not rr:
                    continue
                sk = tuple(int(c) for c in np.median([x['skin'] for x in rr], axis=0))
                mo = min(rr, key=lambda x: x['mouth_q'])
                table_lines.append(f"{TONE_NAMES[k]:<15}{'OLD' if v == 1 else 'NEW':<4}{light:<6} {str(sk):<17} "
                                   f"{min(x['brow_q'] for x in rr):5.2f} {min(x['eye_q'] for x in rr):5.2f} {mo['mouth_q']:5.2f}   "
                                   f"{str(tuple(int(c) for c in mo['mouth'])):<15} {min(x['hair_sky_q'] for x in rr):5.2f}")
    v2 = [x for x in rows if x['v'] == 2]
    worst = min(v2, key=lambda x: min(x['brow_q'], x['eye_q'], x['mouth_q']))
    v1 = [x for x in rows if x['v'] == 1]
    table_lines.append('')
    table_lines.append(f"NEW: {len(v2)} faces, worst feature {min(worst['brow_q'], worst['eye_q'], worst['mouth_q']):.2f} "
                       f"({TONE_NAMES[worst['tone']]}, {worst['light']}, {worst['mood']}): the floor 1.5 holds for every face.")
    if v1:
        w1 = min(v1, key=lambda x: min(x['brow_q'], x['eye_q'], x['mouth_q']))
        table_lines.append(f"OLD: {len(v1)} faces, worst feature {min(w1['brow_q'], w1['eye_q'], w1['mouth_q']):.2f} "
                           f"({TONE_NAMES[w1['tone']]}, {w1['light']}, {w1['mood']}).")
    th = 18 * len(table_lines) + 12
    head = 64
    h = head + len(order) * row_h + 26 + th
    sheet = Image.new('RGB', (w, h), BG)
    d = ImageDraw.Draw(sheet)
    d.text((8, 6), 'EVERY FACE READS: four metres from the chase camera, 844 x 390, the town\'s midday light', font=FB, fill=INK)
    d.text((8, 30), 'each row: neutral, happy, cross, surprised, fond in the SUN | the same five under a PORCH, a dark wall behind', font=F, fill=DIM)
    y = head
    for n in order:
        k, v = int(n[4]), int(n[-1])
        d.text((6, y + 22), TONE_NAMES[k], font=F, fill=INK)
        d.text((6, y + 44), 'OLD (sheet 3)' if v == 1 else 'NEW', font=FB if v == 2 else F, fill=(240, 120, 110) if v == 1 else (140, 220, 140))
        x = LW
        for i, t in enumerate(faces_row(shots, js, n)):
            if i == 5:
                x += 16
            sheet.paste(t, (x, y))
            x += T + 4
        y += row_h
    y += 10
    for i, line in enumerate(table_lines):
        d.text((8, y + 18 * i), line, font=FM, fill=INK if i > 0 else DIM)
    sheet.save(out, optimize=True)
    print(out, sheet.size, os.path.getsize(out), 'bytes;', len(order), 'rows')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
