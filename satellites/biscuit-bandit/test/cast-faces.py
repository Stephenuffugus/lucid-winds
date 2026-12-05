"""The CAST lane's face rule and table (brief 125): read the REAL pixels of the browser
pictures of game/cast/cast_show4.tscn (test/cast-faces.mjs), at the points the show
gave for every face, and print for every tone, mood and light the colours that reach
the screen (skin, brows, eyes, mouth) and each feature's contrast against the skin.

Contrast: the WCAG ratio (L1 + 0.05) / (L2 + 0.05) of relative luminance. A feature's
pixel is the one in a 3 x 3 window round its point that differs most from the skin
(both brows and both eyes must read: the weaker of each pair counts). The skin is the
median of four 3 x 3 windows (forehead, between the brows, beside the nose).

Usage: python3 test/cast-faces.py SHOTS_DIR [--check [FLOOR]] [--v 2] [--tsv out.tsv]
Exit 1 if --check is given and any face of version --v is under the floor (FLOOR, 1.5:1 unless
given: brows, the weaker eye and the mouth against the skin, every tone, mood, sun and shade)."""
import sys, json, colorsys
import numpy as np
FLOOR = 1.5          # the browser rule's floor (brief 116, 5 Dec)
from PIL import Image

def lum(c):
    c = np.asarray(c, float) / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return float(c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722)

def ratio(a, b):
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)

def hue(c):
    h, s, v = colorsys.rgb_to_hsv(*(np.asarray(c, float) / 255.0))
    return h * 360.0

def win(im, p, sx=None, sy=None, r=1):
    # points are (x - w/2, y - h/2) / h (cast_show4.gd _px)
    H, W = im.shape[0], im.shape[1]
    x, y = int(round(W / 2 + p[0] * H)), int(round(H / 2 + p[1] * H))
    return im[max(0, y - r):y + r + 1, max(0, x - r):x + r + 1].reshape(-1, 3)

def most_apart(im, p, skin, sx, sy, r=1, bg=()):
    best, bc = 1.0, skin
    for c in win(im, p, sx, sy, r):
        if any(np.abs(c - g).sum() < 24 for g in bg):
            continue
        q = ratio(c, skin)
        if q > best:
            best, bc = q, c
    return best, bc

def measure(shots, only_v=None):
    js = json.load(open(f'{shots}/cast4-shots.json'))
    rows = []
    for name, e in sorted(js.items()):
        if not isinstance(e, dict) or not e.get('r') or not e['r'].get('faces'):
            continue
        r = e['r']
        if only_v is not None and int(r['v']) != only_v:
            continue
        im = np.asarray(Image.open(f'{shots}/cast4-{name}.png').convert('RGB')).astype(int)
        H, W = im.shape[0], im.shape[1]
        sx = sy = None
        for f in r['faces']:
            P = f['pts']
            sk = np.concatenate([win(im, P[k], sx, sy) for k in ['skin_f', 'skin_l', 'skin_r', 'skin_g']])
            skin = np.median(sk, axis=0)
            # what is behind the head (sky in the sun, the wall under the porch) never counts as a feature
            bg = [np.median(win(im, P['sky'], sx, sy), axis=0), np.median(win(im, P['wall'], sx, sy), axis=0)]
            bl, bcl = most_apart(im, P['brow_l'], skin, sx, sy, bg=bg)
            br, bcr = most_apart(im, P['brow_r'], skin, sx, sy, bg=bg)
            el, ecl = most_apart(im, P['eye_l'], skin, sx, sy, bg=bg)
            er, ecr = most_apart(im, P['eye_r'], skin, sx, sy, bg=bg)
            # the mouth: the strongest pixel along the mouth (corners, middle, the open O)
            mq, mc = 1.0, skin
            for k in ['mouth_c', 'mouth_o']:      # the corners touch the background on a turned head
                q, c = most_apart(im, P[k], skin, sx, sy, bg=bg)
                if q > mq:
                    mq, mc = q, c
            sky = np.median(win(im, P['sky'], sx, sy), axis=0)
            hq = max(ratio(c, sky) for c in win(im, P['hair'], sx, sy, 2))
            thigh = np.median(win(im, P['thigh'], sx, sy), axis=0)
            wall = np.median(win(im, P['wall'], sx, sy), axis=0)
            rows.append({'shot': name, 'tone': r['tone'], 'v': r['v'], 'light': f['light'], 'mood': f['mood'],
                'skin': skin.astype(int).tolist(), 'brow': (bcl if bl < br else bcr).astype(int).tolist() if hasattr(bcl, 'astype') else list(bcl),
                'brow_q': min(bl, br), 'eye_q': min(el, er), 'mouth_q': mq, 'mouth': np.asarray(mc).astype(int).tolist(),
                'mouth_dhue': abs(((hue(mc) - hue(skin)) + 180) % 360 - 180),
                'hair_sky_q': hq, 'thigh_wall_q': ratio(thigh, wall), 'hr_px': round(P['hr_h'] * H, 1),
                'eye': np.asarray(ecl if el < er else ecr).astype(int).tolist()})
    return rows

def table(rows):
    out = ['shot          light  mood       skin (sRGB)    brow (q)          eye (q)           mouth (q, dhue)        hair/sky  trousers/wall']
    for w in rows:
        out.append(f"{w['shot']:<13} {w['light']:<6} {w['mood']:<10} {str(tuple(w['skin'])):<14} "
                   f"{str(tuple(w['brow'])):<13}{w['brow_q']:4.2f}  {str(tuple(w['eye'])):<13}{w['eye_q']:4.2f}  "
                   f"{str(tuple(w['mouth'])):<13}{w['mouth_q']:4.2f} {w['mouth_dhue']:4.0f}  {w['hair_sky_q']:5.2f}    "
                   f"{w['thigh_wall_q'] if w['light'] == 'shade' else float('nan'):5.2f}")
    return '\n'.join(out)

if __name__ == '__main__':
    a = sys.argv[1:]
    shots = a[0]
    if '--points' in a:
        # merge "POINTS <json>" lines of a headless run (cast_show4.gd --points=...) into the shots' json
        jf = f'{shots}/cast4-shots.json'
        js = json.load(open(jf))
        for line in open(a[a.index('--points') + 1]):
            if line.startswith('POINTS {'):
                rr = json.loads(line[7:])
                if rr.get('shot') in js:
                    js[rr['shot']]['r'] = rr
                    js[rr['shot']]['points_from'] = 'headless'
        json.dump(js, open(jf, 'w'), indent=1)
    floor = None
    if '--check' in a:
        nxt = a[a.index('--check') + 1] if a.index('--check') + 1 < len(a) else ''
        floor = float(nxt) if nxt.replace('.', '', 1).isdigit() else FLOOR
    v = int(a[a.index('--v') + 1]) if '--v' in a else None
    rows = measure(shots, v)
    print(table(rows))
    for vv in sorted(set(w['v'] for w in rows)):
        rr = [w for w in rows if w['v'] == vv]
        worst = min(rr, key=lambda w: min(w['brow_q'], w['eye_q'], w['mouth_q']))
        print(f"v{vv}: {len(rr)} faces; worst feature contrast {min(worst['brow_q'], worst['eye_q'], worst['mouth_q']):.2f} "
              f"({worst['shot']} {worst['light']} {worst['mood']}: brow {worst['brow_q']:.2f} eye {worst['eye_q']:.2f} mouth {worst['mouth_q']:.2f}); "
              f"median brow {np.median([w['brow_q'] for w in rr]):.2f} eye {np.median([w['eye_q'] for w in rr]):.2f} mouth {np.median([w['mouth_q'] for w in rr]):.2f}")
    if '--tsv' in a:
        with open(a[a.index('--tsv') + 1], 'w') as fh:
            fh.write(table(rows) + '\n')
    if floor is not None:
        bad = [w for w in rows if min(w['brow_q'], w['eye_q'], w['mouth_q']) < floor]
        print(f"FLOOR {floor}: {len(rows) - len(bad)}/{len(rows)} faces above" + ('' if not bad else ' FAIL: ' + ', '.join(f"{w['shot']}/{w['light']}/{w['mood']}" for w in bad[:12])))
        sys.exit(1 if bad else 0)
