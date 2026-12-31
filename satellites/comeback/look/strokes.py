# python3 look/strokes.py <workdir>   The brush: 32 bristle strokes as height, mask and pigment mix, made by code (numpy), nothing scanned.
# Writes strokes.f32 (32 x 128 x 512 x 3, for paint.c) and, for the cards on the standing pieces, strokes-c.png (colour streaks + mask) and strokes-n.png (normals).
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d as g1, gaussian_filter as g2, zoom
OUT = sys.argv[1]; N, H, W = 32, 128, 512; rng = np.random.default_rng(29)
t = np.linspace(-1.06, 1.06, H)[:, None]; s = np.linspace(0, 1, W)[None]
def line(n, sm, size): a = g1(rng.standard_normal(size + 8 * n), sm, mode='wrap')[:size]; return a / (np.abs(a).max() + 1e-6)
def field(cells_t, cells_s): a = zoom(rng.random((cells_t + 3, cells_s + 3)), (H / cells_t, W / cells_s), order=3)[:H, :W]; return (a - a.min()) / (a.max() - a.min())
out = np.zeros((N, H, W, 3), np.float32)
for i in range(N):
    kind = 'long' if i < 12 else 'mid' if i < 20 else 'dab' if i < 28 else 'dry'
    nb = {'long': 15, 'mid': 12, 'dab': 8, 'dry': 17}[kind] + int(rng.integers(0, 5)); drift = line(1, 90, W)[None] * .10
    tt = np.clip((t + drift + 1.06) / 2.12, 0, 1) * (H - 1); base = g1(np.interp(np.arange(H), np.linspace(0, H - 1, nb * 2 + 1), np.where(np.arange(nb * 2 + 1) % 2, 1, .12) * rng.uniform(.45, 1, nb * 2 + 1)), 1.5)
    ridge = np.interp(tt.ravel(), np.arange(H), base).reshape(H, W) * (.62 + .5 * field(nb, 5)); ridge += .10 * (field(40, 60) - .5)
    wob = lambda a, sm: a * line(1, sm, W)[None]
    wide = {'long': .90, 'mid': .88, 'dab': .86, 'dry': .92}[kind]; up = wide + wob(.07, 34) + wob(.03, 9); dn = -wide + wob(.07, 34) + wob(.03, 9)
    if kind != 'dab': taper = np.clip(s / .07, 0, 1) ** .5; up = up * (.72 + .28 * taper); dn = dn * (.72 + .28 * taper)
    if kind == 'dab': taper = np.sqrt(np.clip(1 - ((s - .5) / .53) ** 4, 0, 1)); up = up * taper; dn = dn * taper
    edge = np.clip(np.minimum(up - t, t - dn) / .06, 0, 1)
    rag = {'long': .22, 'mid': .16, 'dab': .07, 'dry': .42}[kind]; ends = np.interp(np.arange(H), np.linspace(0, H - 1, nb + 1), rng.random(nb + 1)); ends = g1(ends, 1.2)[:, None]
    tail = np.clip((1 - .015 - rag * ends - s) / .025, 0, 1); head = np.clip((s - .012 - .05 * t ** 2 - .02 * ends) / .015, 0, 1)
    m = edge * tail * head
    if kind == 'dry': m = m * np.clip((ridge - (.05 + .72 * np.clip((s - .15) / .8, 0, 1))) / .12, 0, 1)
    elif kind != 'dab': m = m * np.clip((ridge + .30 - .62 * np.clip((s - .62) / .38, 0, 1)) / .16, 0, 1)
    press = 1.0 - .30 * s + .10 * line(1, 60, W)[None]
    rim = np.exp(-((t - up + .10) / .075) ** 2) * (.55 + .45 * field(3, 14)) + np.exp(-((t - dn - .10) / .075) ** 2) * (.45 + .45 * field(3, 14))
    pile = np.exp(-((s - (1 - .05 - rag * ends)) / .035) ** 2) * .30 + np.exp(-((s - .045) / .03) ** 2) * .22
    h = (.30 + .62 * ridge) * press + .42 * rim + pile * (kind != 'dry'); h = h * np.clip(edge * 1.0, 0, 1) ** .6 * np.clip(m * 1.4, 0, 1)
    mix = np.clip(.5 + (g2(field(nb, 3), (.8, 14)) - .5) * 2.6 + .25 * t, 0, 1)
    out[i, ..., 0] = np.clip(h / 1.35, 0, 1); out[i, ..., 1] = np.clip(m, 0, 1); out[i, ..., 2] = mix
out.tofile(OUT + '/strokes.f32')
sheet = lambda f, ch: np.concatenate([np.concatenate([f(i) for i in range(r * 4, r * 4 + 4)], 1) for r in range(8)], 0)
h = out[..., 0]; gy = np.gradient(h, axis=1) * 9; gx = np.gradient(h, axis=2) * 14; nz = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1); nrm = np.stack([-gx * nz, gy * nz, nz], -1) * .5 + .5
tone = np.clip(.60 + .40 * out[..., 2] * .7 + .22 * (h - .45), 0, 1); col = np.stack([tone, tone, tone, out[..., 1]], -1)
Image.fromarray((sheet(lambda i: col[i], 4) * 255).astype(np.uint8), 'RGBA').save(OUT + '/strokes-c.png'); Image.fromarray((sheet(lambda i: nrm[i], 3) * 255).astype(np.uint8)).save(OUT + '/strokes-n.png')
if len(sys.argv) > 2:  # a look at the brush itself, lit from the left with the kit's little lamp
    lit = np.clip((nrm * 2 - 1) @ np.array([-.75, .35, .56]), 0, 1) ** .9; img = (np.array([.16, .20, .30]) * (1 - out[..., 1:2]) + out[..., 1:2] * (lit * (.55 + .45 * out[..., 2]))[..., None] * np.array([1.0, .80, .36]) * 1.3)
    Image.fromarray((np.clip(sheet(lambda i: img[i], 3), 0, 1) * 255).astype(np.uint8)).save(sys.argv[2])
