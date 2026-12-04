# The sound sheet: each sound's shape over time (its envelope, both sides) and its
# spectrum (100 Hz to 8 kHz, the band a small phone speaker plays shaded), in the
# board's groups, with its length and loudness; the board itself at the bottom.
# Usage: python3 -I test/sound-sheet.py <scratch> <out.png> <board.png> [more board pngs]
import sys, json, wave, numpy as np
from PIL import Image, ImageDraw, ImageFont
scr, out = sys.argv[1], sys.argv[2]
boards = sys.argv[3:]
table = json.load(open(scr + '/sound-table.json'))
rows = [t for t in table if t['name'].endswith('_1')]
GROUPS = [('dog', 'The dog'), ('cat', 'The cat'), ('people', 'People'), ('things', 'Things'), ('air', 'The air'), ('cues', 'Game sounds')]
W, PW, PH, COLS = 1440, 236, 104, 6
BG, INK, DIM, GOLD, SAGE = (24, 19, 15), (240, 230, 210), (150, 140, 125), (236, 188, 82), (122, 179, 86)
try:
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
    FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 10)
except Exception:
    F = FB = FS = ImageFont.load_default()

def read(name):
    w = wave.open(f'{scr}/wav/{name}.wav')
    x = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float64) / 32768
    return x, w.getframerate()

def panel(t):
    im = Image.new('RGB', (PW, PH), (36, 29, 23))
    d = ImageDraw.Draw(im)
    x, rate = read(t['name'])
    nm = t['name'][:-2]
    d.text((6, 3), nm, fill=INK, font=F)
    d.text((6, 19), f"{t['len']:.2f} s  {t['loud']:.0f} dB  band {int(t['band']*100)}%", fill=DIM, font=FS)
    # shape over time (left 120 px): the peak in each column, both sides
    ox, oy, ww, hh = 6, 34, 112, 64
    d.rectangle([ox, oy, ox + ww, oy + hh], outline=(60, 50, 42))
    n = len(x)
    for c in range(ww):
        seg = x[int(c * n / ww):max(int((c + 1) * n / ww), int(c * n / ww) + 1)]
        a = float(np.max(np.abs(seg))) if len(seg) else 0
        h = a * hh / 2
        d.line([ox + c, oy + hh / 2 - h, ox + c, oy + hh / 2 + h], fill=SAGE)
    # spectrum (right): log frequency 100 Hz..8 kHz, dB, phone band shaded
    sx, sw = 124, 106
    d.rectangle([sx, oy, sx + sw, oy + hh], outline=(60, 50, 42))
    lf = lambda f: sx + sw * (np.log10(f) - 2) / (np.log10(8000) - 2)
    d.rectangle([lf(300), oy + 1, lf(6000), oy + hh - 1], fill=(48, 44, 34))
    N = 1
    while N < n: N *= 2
    S = np.abs(np.fft.rfft(x * np.hanning(n), N)) ** 2
    f = np.arange(len(S)) * rate / N
    pts = []
    for c in range(sw):
        f0 = 10 ** (2 + (np.log10(8000) - 2) * c / sw); f1 = 10 ** (2 + (np.log10(8000) - 2) * (c + 1) / sw)
        m = (f >= f0) & (f < f1)
        e = S[m].mean() if m.any() else (S[np.searchsorted(f, f0) - 1] if f0 < rate / 2 else 1e-12)
        pts.append(10 * np.log10(e + 1e-12))
    pts = np.array(pts); top = pts.max()
    for c in range(1, sw):
        y0 = oy + hh - max(0, min(hh, (pts[c - 1] - top + 60) / 60 * hh))
        y1 = oy + hh - max(0, min(hh, (pts[c] - top + 60) / 60 * hh))
        d.line([sx + c - 1, y0, sx + c, y1], fill=GOLD)
    for fl in (1000,):
        d.line([lf(fl), oy + hh - 3, lf(fl), oy + hh], fill=DIM)
    return im

panels = []
for g, label in GROUPS:
    items = [t for t in rows if t['group'] == g]
    if items: panels.append((label, [panel(t) for t in items]))
h = 60
for label, ps in panels: h += 30 + ((len(ps) + COLS - 1) // COLS) * (PH + 6)
bims = [Image.open(b).convert('RGB') for b in boards]
h += sum(b.height // 2 + 30 for b in bims) if len(bims) > 1 else sum(b.height + 30 for b in bims)
sheet = Image.new('RGB', (W, h), BG)
d = ImageDraw.Draw(sheet)
d.text((12, 10), 'Biscuit Bandit, every sound (made in code, not heard by anyone): its shape over time (green) and spectrum 100 Hz to 8 kHz (gold; the shaded band is 300 Hz to 6 kHz, what a small phone speaker plays)', fill=INK, font=F)
d.text((12, 30), 'Variant 1 of each. Loudness is the loudest tenth of a second in that band, dB under full scale; band is the share of energy inside it.', fill=DIM, font=F)
y = 60
for label, ps in panels:
    d.text((12, y + 4), label, fill=GOLD, font=FB); y += 30
    for i, p in enumerate(ps):
        sheet.paste(p, (12 + (i % COLS) * (PW + 4), y + (i // COLS) * (PH + 6)))
    y += ((len(ps) + COLS - 1) // COLS) * (PH + 6)
if bims:
    d.text((12, y + 4), 'The sound board at 844 x 390' + (' (half size)' if len(bims) > 1 else ''), fill=GOLD, font=FB); y += 30
    x0 = 12
    for b in bims:
        bb = b.resize((b.width // 2, b.height // 2)) if len(bims) > 1 else b
        sheet.paste(bb, (x0, y)); x0 += bb.width + 8
sheet = sheet.convert('P', palette=Image.ADAPTIVE, colors=128)
sheet.save(out, optimize=True)
print(out, sheet.size)
