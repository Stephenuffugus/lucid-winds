#!/usr/bin/env python3
# The SOUND lane's step 10 sheet: pictures of sound (nobody here can hear them).
#  1. the seven grounds' paws, old (grey) beside new (blue), with their measures
#  2. the four beds, a minute each: every play as a tick on its layer's row, the mix's level above
#  3. the five-minute evening: each second's peak, the -6 dB line, the loudest second marked
#  4. eight barks at once, the limiter off and on, with full scale and the ceiling drawn
# Usage: python3 -I test/sound-mix-sheet.py <scratch> <out.png>
import sys, json, wave, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont

SCR, OUT = sys.argv[1], sys.argv[2]
BG, PANEL = (25, 25, 25), (34, 34, 34)
INK, INK2, GRID = (239, 239, 239), (156, 156, 156), (70, 70, 70)
SERIES = [(51, 140, 237), (231, 102, 36), (0, 168, 136), (210, 142, 5), (226, 77, 139), (10, 172, 35)]
OLD = (156, 156, 156)
CRIT = (220, 60, 61)
W = 1600

def font(sz):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf']:
        try:
            return ImageFont.truetype(p, sz)
        except Exception:
            pass
    return ImageFont.load_default()
F12, F14, F18, F22 = font(12), font(14), font(18), font(22)

def readwav(p):
    with wave.open(p) as w:
        n, r = w.getnframes(), w.getframerate()
        x = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float64) / 32768.0
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(axis=1)
    return x, r

def db(v):
    return 20 * math.log10(max(v, 1e-9))

def wave_panel(d, box, x, rate, color, span_s=None, lines=(), ylab=True):
    x0, y0, x1, y1 = box
    d.rectangle(box, fill=PANEL)
    mid, h = (y0 + y1) / 2, (y1 - y0) / 2 - 4
    for lv, col, lab in lines:
        for s in (1, -1):
            yy = mid - s * h * lv
            for xx in range(int(x0), int(x1), 8):
                d.line([(xx, yy), (min(xx + 4, x1), yy)], fill=col, width=1)
        if ylab:
            d.text((x0 + 4, mid - h * lv - 14), lab, fill=INK2, font=F12)
    n = len(x) if span_s is None else int(span_s * rate)
    cols = int(x1 - x0)
    for c in range(cols):
        a, b = int(c * n / cols), int((c + 1) * n / cols)
        seg = x[a:b] if a < len(x) else np.zeros(1)
        if len(seg) == 0:
            continue
        lo, hi = float(seg.min()), float(seg.max())
        d.line([(x0 + c, mid - hi * h), (x0 + c, mid - lo * h)], fill=color, width=1)

img = Image.new('RGB', (W, 2000), BG)
d = ImageDraw.Draw(img)
y = 14
d.text((20, y), 'Biscuit Bandit, the SOUND lane, step 10: the mix (5 Dec). Nobody has heard any of these: pictures of sound only.', fill=INK, font=F22)
y += 40

# ---- 1. paws
table = {t['name']: t for t in json.load(open(SCR + '/sound-table.json'))}
d.text((20, y), '1. The paws: OLD (grey, tuned rings and claw ticks) beside NEW (blue, a pat of filtered noise). One take each, 0 to 120 ms, both at full height.', fill=INK, font=F18)
y += 28
grounds = ['pavement', 'cobble', 'grass', 'gravel', 'wood', 'carpet', 'tile']
cw = (W - 40) // 7
for k, g in enumerate(grounds):
    bx = 20 + k * cw
    d.text((bx, y), g, fill=INK, font=F14)
    try:
        xo, ro = readwav(f'{SCR}/wav/old_paw_{g}_1.wav')
        xo = xo / max(1e-6, np.abs(xo).max())
        wave_panel(d, (bx, y + 20, bx + cw - 10, y + 90), xo, ro, OLD, 0.12)
        d.text((bx + 4, y + 22), 'old', fill=INK2, font=F12)
    except Exception as e:
        d.text((bx, y + 40), 'old: none', fill=INK2, font=F12)
    xn, rn = readwav(f'{SCR}/wav/paw_{g}_1.wav')
    xn = xn / max(1e-6, np.abs(xn).max())
    wave_panel(d, (bx, y + 96, bx + cw - 10, y + 166), xn, rn, SERIES[0], 0.12)
    d.text((bx + 4, y + 98), 'new', fill=INK2, font=F12)
    t = table.get(f'paw_{g}_1', {})
    d.text((bx, y + 170), f"{int(t.get('len', 0) * 1000)} ms  tone {t.get('tone', 0):.2f}  harsh {t.get('harsh', 0):.2f}", fill=INK2, font=F12)
    o = table.get(f'old_paw_{g}_1')
y += 196

# ---- 2. beds
d.text((20, y), '2. The four beds, one minute each (60 s across). Each play is a tick on its layer\'s row; the line on top is the mix\'s level (100 ms, -60 to 0 dBFS).', fill=INK, font=F18)
y += 28
LAYER = {'tweet': 'birds', 'teechu': 'birds', 'warble': 'birds', 'trill': 'birds', 'chirp': 'sparrows', 'cart': 'milk cart', 'breeze': 'breeze', 'radio': 'radio',
         'bees': 'bees', 'coo': 'pigeons', 'swift': 'swifts', 'clatter': 'supper clatter', 'train': 'far train', 'owl': 'owl', 'miaow': 'a cat', 'hum': "lamp's hum", 'clock': 'clock'}
for pt in ['morning', 'midday', 'evening', 'night']:
    try:
        rec = json.load(open(f'{SCR}/bed-{pt}.json'))
        xm, rm = readwav(f'{SCR}/bed-{pt}.wav')
    except Exception:
        d.text((20, y), f'{pt}: not recorded', fill=INK2, font=F14)
        y += 30
        continue
    t_start = min([f[0] for f in rec['frames']] + [p[3] for p in rec['plays']])
    for p in rec['plays']:
        p[3] -= t_start
    order = []
    for p in rec['plays']:
        lay = LAYER.get(p[1], p[1])
        if lay not in order:
            order.append(lay)
    rows = len(order)
    x0, x1 = 210, W - 20
    top = y + 4
    d.text((20, top), pt, fill=INK, font=F18)
    q = len(xm) // 600 or 1
    env = [db(float(np.sqrt(np.mean(xm[i:i + q] ** 2)))) if i < len(xm) else -90 for i in range(0, 600 * q, q)]
    d.rectangle((x0, top, x1, top + 46), fill=PANEL)
    pts = [(x0 + (x1 - x0) * i / 600, top + 46 - 46 * (max(-60, min(0, e)) + 60) / 60) for i, e in enumerate(env)]
    d.line(pts, fill=INK2, width=1)
    lr = rec.get('lulls', 0)
    d.text((20, top + 24), f'lulls {lr}', fill=INK2, font=F12)
    ry = top + 52
    for k, lay in enumerate(order):
        col = SERIES[k % len(SERIES)]
        d.text((x0 - 150, ry), lay, fill=INK, font=F12)
        d.rectangle((x0, ry + 2, x1, ry + 14), fill=PANEL)
        for p in rec['plays']:
            if LAYER.get(p[1], p[1]) == lay and p[3] <= 60.5:
                xx = x0 + (x1 - x0) * min(p[3], 60) / 60
                d.rectangle((xx - 1, ry + 2, xx + 1, ry + 14), fill=col)
        ry += 16
    for s in range(0, 61, 10):
        xx = x0 + (x1 - x0) * s / 60
        d.text((xx - 6, ry), f'{s}s', fill=INK2, font=F12)
    y = ry + 22

# ---- 3. the evening
d.text((20, y), '3. Five minutes of the evening at Home, driven: each second\'s peak (blue) and its loudness (grey, RMS), with the -6 dB line.', fill=INK, font=F18)
y += 28
try:
    per = json.load(open(SCR + '/evening-level.json'))
    x0, x1, h = 80, W - 20, 200
    d.rectangle((x0, y, x1, y + h), fill=PANEL)
    lo = -60
    def yy(v):
        return y + h - h * (max(lo, min(0, v)) - lo) / -lo
    for v in [0, -6, -12, -24, -36, -48]:
        col = CRIT if v == -6 else GRID
        for xx in range(x0, x1, 8):
            d.line([(xx, yy(v)), (min(xx + 4, x1), yy(v))], fill=col, width=1)
        d.text((20, yy(v) - 7), f'{v} dB', fill=INK if v == -6 else INK2, font=F12)
    n = len(per)
    d.line([(x0 + (x1 - x0) * i / max(1, n - 1), yy(p[1])) for i, p in enumerate(per)], fill=OLD, width=1)
    d.line([(x0 + (x1 - x0) * i / max(1, n - 1), yy(p[0])) for i, p in enumerate(per)], fill=SERIES[0], width=2)
    k = int(np.argmax([p[0] for p in per]))
    d.ellipse((x0 + (x1 - x0) * k / max(1, n - 1) - 5, yy(per[k][0]) - 5, x0 + (x1 - x0) * k / max(1, n - 1) + 5, yy(per[k][0]) + 5), outline=INK, width=2)
    lab = f'loudest second: {k} s, peak {per[k][0]:.1f} dBFS'
    lx = x0 + (x1 - x0) * k / max(1, n - 1)
    lx = lx + 10 if lx < x1 - 330 else lx - 330
    d.rectangle((lx - 3, yy(-60) - 22, lx + 322, yy(-60) - 4), fill=PANEL)
    d.text((lx, yy(-60) - 21), lab, fill=INK, font=F14)
    d.line([(x0 + (x1 - x0) * k / max(1, n - 1), yy(per[k][0]) + 6), (x0 + (x1 - x0) * k / max(1, n - 1), yy(-60) - 22)], fill=INK2, width=1)
    for s in range(0, n, 30):
        d.text((x0 + (x1 - x0) * s / max(1, n - 1) - 8, y + h + 2), f'{s}s', fill=INK2, font=F12)
    y += h + 26
except Exception as e:
    d.text((20, y), f'evening: not recorded ({e})', fill=INK2, font=F14)
    y += 30

# ---- 4. eight barks
d.text((20, y), '4. Eight barks in one frame (1 s across), summed before any clamp: the limiter OFF (grey) and ON (blue). Height: +-8 dBFS.', fill=INK, font=F18)
y += 28
SPAN = 10 ** (8 / 20)          # the panel spans +-8 dBFS, so the sum past full scale shows
for k, (w, col) in enumerate([('before', OLD), ('after', SERIES[0])]):
    try:
        J = json.load(open(f'{SCR}/mix8-{w}-env.json'))
        env, L = J['env'][:1000], J['levels']
        bx = 20 + k * ((W - 40) // 2)
        x0, x1, y0, y1 = bx, bx + (W - 40) // 2 - 10, y, y + 160
        d.rectangle((x0, y0, x1, y1), fill=PANEL)
        mid, h = (y0 + y1) / 2, (y1 - y0) / 2 - 2
        for lv, c, lab in [(1.0, CRIT, '0 dB (full scale)'), (10 ** (-3 / 20), GRID, '-3 dB (ceiling)')]:
            for sgn in (1, -1):
                yy2 = mid - sgn * h * lv / SPAN
                for xx in range(int(x0), int(x1), 8):
                    d.line([(xx, yy2), (min(xx + 4, x1), yy2)], fill=c, width=1)
            d.text((x1 - 130, mid - h * lv / SPAN - (15 if lv >= 1.0 else -2)), lab, fill=INK2, font=F12)
        cols = int(x1 - x0)
        for c in range(cols):
            a2, b2 = int(c * len(env) / cols), int((c + 1) * len(env) / cols)
            seg = env[a2:max(b2, a2 + 1)]
            lo, hi = min(e[0] for e in seg), max(e[1] for e in seg)
            d.line([(x0 + c, mid - max(-SPAN, min(SPAN, hi)) * h / SPAN), (x0 + c, mid - max(-SPAN, min(SPAN, lo)) * h / SPAN)], fill=col, width=1)
        d.text((bx, y + 164), f"limiter {'OFF' if w == 'before' else 'ON'}: peak {L['peak_dbfs']:+.1f} dBFS, samples past full scale {L['clipped_samples']}", fill=INK, font=F14)
    except Exception as e:
        d.text((20 + k * 800, y), f'mix8 {w}: missing ({e})', fill=INK2, font=F14)
y += 196
img = img.crop((0, 0, W, y + 10))
img.save(OUT, optimize=True)
print(OUT, img.size)
