"""The set's three repeating surfaces, pressed by numbers: python3 tools/clay/tiles.py <out folder>
sawdust (colour and normal, 1024, covers 4 units), clay (normal only, 512, for kerb, star, crowd) and planks (colour, 512)."""
import sys, numpy as np
from PIL import Image
out = sys.argv[1]; rng = np.random.default_rng(11)
def soft(n, cells, seed):
    r = np.random.default_rng(seed); f = np.fft.fftfreq(n) * n; k = np.hypot(*np.meshgrid(f, f)); a = np.fft.ifft2(np.fft.fft2(r.standard_normal((n, n))) * np.exp(-(k / cells) ** 2)).real; return a / a.std()
def stamp(h, x, y, w, l, a, fn):
    n = h.shape[0]; R = int(max(w, l) + 3); ys, xs = np.mgrid[-R:R + 1, -R:R + 1]; c, s = np.cos(a), np.sin(a); u = (xs * c + ys * s) / l; v = (-xs * s + ys * c) / w; iy = (ys + int(y)) % n; ix = (xs + int(x)) % n; h[iy, ix] = fn(h[iy, ix], u, v)
def normal(h, k):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; z = 1 / np.sqrt(dx * dx + dy * dy + 1); return np.stack([-dx * z, dy * z, z], 2) * .5 + .5   # up the picture is up
def thumb(depth, ridge):
    def f(h, u, v):
        d = np.hypot(u, v); m = np.clip(1.15 - d, 0, 1); m = m * m * (3 - 2 * m); rim = np.exp(-((d - 1.05) / .13) ** 2) * .3; arch = np.hypot(u * .8, v + .55); return h - depth * m + depth * rim + ridge * np.sin(arch * 46) * np.clip(1 - d * 1.15, 0, 1)
    return f
def save(a, name, q, w=0): i = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); (i.resize((w, w), Image.LANCZOS) if w else i).save(f'{out}/{name}.webp', quality=q, method=6)
hexc = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in (0, 2, 4)])
# clay, for everything small on the set
n = 512; h = soft(n, 5, 1) * 1.6 + soft(n, 16, 2) * .5
for _ in range(15): stamp(h, *rng.integers(0, n, 2), 26 + rng.random() * 14, 36 + rng.random() * 18, rng.random() * 6.3, thumb(4.5, .32))
for _ in range(16):   # the scrape of a wooden tool
    stamp(h, *rng.integers(0, n, 2), 3 + rng.random() * 3, 26 + rng.random() * 40, rng.random() * 6.3, lambda q, u, v: q - 2.2 * np.clip(1 - v * v, 0, 1) * np.clip(1 - u * u, 0, 1) + .9 * np.exp(-((np.abs(v) - 1.2) / .3) ** 2) * np.clip(1 - u * u, 0, 1))
save(normal(h, .34), 'clay-n', 82)
# sawdust trodden into a slab of clay
n = 1024; h = soft(n, 4, 3) * 2.6 + soft(n, 14, 4) * .8; base = hexc('d39a55'); col = np.ones((n, n, 3)) * base; col *= (1 + .055 * soft(n, 3, 5) + .03 * soft(n, 12, 6))[..., None]
for _ in range(16): stamp(h, *rng.integers(0, n, 2), 34 + rng.random() * 16, 48 + rng.random() * 22, rng.random() * 6.3, thumb(6, .4))
for _ in range(9): stamp(h, *rng.integers(0, n, 2), 5, 70 + rng.random() * 60, rng.random() * 6.3, lambda q, u, v: q - 3 * np.clip(1 - v * v, 0, 1) * np.clip(1 - u * u, 0, 1))
hollow = np.clip(-(h - soft(n, 4, 3) * 2.6) / 6, 0, 1); col *= (1 - .2 * hollow)[..., None]
tones = [hexc(c) for c in ('f0cf96', 'e6b974', 'f7e2b8', 'b77a3c', 'dba95f', 'fff0d0', '9a6433')]
for i in range(2300):
    big = rng.random() < .16; x, y = rng.integers(0, n, 2); w = 2.4 + rng.random() * 2 + big * 1.6; l = 5 + rng.random() * 8 + big * 9; a = rng.random() * 6.3; t = tones[rng.integers(0, len(tones))]; bow = (rng.random() - .5) * 1.4
    hs = lambda q, u, v, k=1.0: np.where(np.hypot(u, v + bow * (u * u - .4)) < 1, 1, 0)
    R = int(l + 6); ys, xs = np.mgrid[-R:R + 1, -R:R + 1]; c, s = np.cos(a), np.sin(a); u = (xs * c + ys * s) / l; v = (-xs * s + ys * c) / w + bow * (((xs * c + ys * s) / l) ** 2 - .4); d = np.hypot(u * .9, v); m = np.clip((1 - d) * 3, 0, 1); iy = (ys + y) % n; ix = (xs + x) % n
    sh = np.clip((1 - np.hypot(((xs - 2.5) * c + (ys - 2.5) * s) / l * .9, (-(xs - 2.5) * s + (ys - 2.5) * c) / w * .85 + bow * (u * u - .4))) * 2, 0, 1) * (1 - m); col[iy, ix] *= (1 - .36 * sh)[..., None]; col[iy, ix] = col[iy, ix] * (1 - m[..., None]) + t * (.9 + .16 * rng.random()) * m[..., None]; h[iy, ix] += m * (2.4 + 1.6 * big)
save(col, 'saw-c', 58, 768); save(normal(h, .3), 'saw-n', 55, 768)
# the table under it all
n = 512; col = np.zeros((n, n, 3)); y, x = np.mgrid[0:n, 0:n]
for k in range(4):
    m = (y // 128) == k; g = soft(n, 60, 20 + k); g = np.repeat(np.fft.ifft(np.fft.fft(g, axis=1) * np.exp(-(np.fft.fftfreq(n) * n / 5) ** 2), axis=1).real[..., None], 1, 2); g /= g.std(); c = hexc(['6d4331', '774a34', '63392b', '7d5138'][k]); col = np.where(m[..., None], c * (1 + .13 * g + .05 * np.sin(y[..., None] * .5 + g * 2)), col)
edge = np.minimum(y % 128, 127 - y % 128); col *= np.clip(edge / 3, .25, 1)[..., None]; save(col, 'wood-c', 78)
