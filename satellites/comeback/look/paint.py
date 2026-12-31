# python3 look/paint.py <workdir> [table|world|lock ...]   The picture itself: where every stroke goes, which way it runs and what colour it carries.
# Places come from the game's own table (moment.json, written by moment.js from table.js). Metres: x right, v up the canvas (v = d on the table floor).
import sys, json, subprocess, numpy as np
from PIL import Image
W = sys.argv[1]; which = sys.argv[2:] or ['table', 'world']; M = json.load(open(W + '/moment.json'))['still']; D = M['devices']; rng = np.random.default_rng(7)
hexa = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)]); ramp = lambda *c: np.array([hexa(k) for k in c])
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def noise(x, y, f, seed=0):  # value noise, smooth
    g = np.random.default_rng(1000 + seed).random((64, 64)); X = x * f + 300.5; Y = y * f + 300.5; i = np.floor(X).astype(int); j = np.floor(Y).astype(int); u = X - i; v = Y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
    return (g[j % 64, i % 64] * (1 - u) + g[j % 64, (i + 1) % 64] * u) * (1 - v) + (g[(j + 1) % 64, i % 64] * (1 - u) + g[(j + 1) % 64, (i + 1) % 64] * u) * v
def outline(x, v):  # metres inside the table's own wall (minus is outside)
    hw, L, r = M['table']['halfWidth'], M['table']['length'], M['table']['arch'] if isinstance(M['table']['arch'], (int, float)) else 4.4; ax = np.abs(x); cx, cv = hw - r, L - .4 - r
    return np.where((v > cv) & (ax > cx), r - np.hypot(ax - cx, v - cv), np.minimum(np.minimum(hw - ax, L - .4 - v), v + 3.2))
# ---- the land ----
ridge = lambda x: 19.0 + 1.5 * np.sin(np.abs(x) * .30 - 1.2) + .7 * np.sin(x * .41 + 1.7) + np.where(np.abs(x) > 7, 2.0 * noise(x, x * 0, .11, 3), 0) * sm(7, 14, np.abs(x)) + 4.2 * np.exp(-((x + 17) / 7.5) ** 2) + 2.6 * np.exp(-((x - 19) / 9) ** 2)
far = lambda x: ridge(x) + 1.0 + 1.2 * noise(x, x * 0 + 3, .16, 5) + 2.2 * np.exp(-((x + 30) / 9) ** 2) + 1.2 * sm(4, 12, np.abs(x))
river = lambda v: .95 * np.sin(v * .33 - .1) * sm(1, 7, v) * (1 - .35 * sm(12, 19, v)); rwide = lambda v: 1.75 - .95 * sm(2, 19, v) + 1.8 * sm(3, -8, v)
CREST = ['#0d1a44', '#17337a', '#2a5cad', '#4f90c4', '#9cc7c4', '#efe6a6']
R = dict(sky=ramp('#0b1540', '#142c6e', '#1f4d9c', '#3b7fbb', '#86b9bf', '#e6e2ac'), field=ramp('#1a2416', '#38421f', '#625f22', '#8d782b', '#bd9535', '#e8c65c'), water=ramp('#081638', '#0f2b62', '#1b4f88', '#3a7f9f', '#8fbcab', '#efdf9a'),
         hill=ramp('#0b1c2a', '#14353f', '#235250', '#3f7356', '#7c9558', '#c2bd70'), far=ramp('#101c4a', '#1d3570', '#305693', '#5480ad', '#8fb0b8', '#d5d9b2'), bank=ramp('#0f1a14', '#1f3420', '#3a5328', '#647034', '#9a8f42', '#d8c166'))
dev = lambda k: [d for d in D if d['kind'] == k]; bump = dev('bumper'); lock = dev('lock')[0]; vort = dev('vortex')[0]; ports = dev('portal')
SWIRL = [(vort['x'], vort['d'], 3.0, 1.25, .30)] + [(lock['x'], lock['d'], 2.5, -.9, 0)] + [(p['x'], p['d'], 1.25, 1.0 * np.sign(p['x']), .25) for p in ports] + [(b['x'], b['d'], 1.15, .9 if i % 2 else -.9, 0) for i, b in enumerate(bump)] + \
        [(-13.5, 34, 7.5, 1.5, .22), (-27, 45, 10, -1.5, .2), (3.5, 45, 9.5, -1.5, .25), (-9, 56, 7, 1.2, .2), (20, 40, 7, 1.3, .2), (-38, 33, 6, 1.1, .15), (18, 60, 10, 1.4, .2), (-24, 66, 9, 1.3, .2), (36, 50, 9, -1.3, .2)]
def flow(x, v):
    fx = np.cos(.35 * np.sin(v * .5 + x * .12)); fv = .55 * np.sin(x * .42 + v * .33 + 1); s = 1.0
    ux, uv = fx * .55, fv * .55
    ins = outline(x, v); e = .05; gx = (outline(x + e, v) - outline(x - e, v)) / (2 * e); gv = (outline(x, v + e) - outline(x, v - e)) / (2 * e); w = np.exp(-(np.clip(ins, 0, 9) / 1.0) ** 2) * (ins > -.6) * sm(17, 21, v) * 2.2; ux += -gv * w; uv += gx * w  # the orbit runs along the wall and over the top
    for (cx, cv, r, a, k) in SWIRL:
        dx, dv = x - cx, v - cv; q = np.hypot(dx, dv) + 1e-4; w = a * 1.9 * np.exp(-(q / r) ** 2 * 1.1) * np.minimum(1, q / (r * .12)); ux += w * (-dv / q - k * dx / q); uv += w * (dx / q - k * dv / q)
    n = np.hypot(ux, uv) + 1e-6; sky = np.stack([ux / n, uv / n])
    fd = np.stack([-x * .040 + .28 * np.sin(v * .30 + x * .55), np.ones_like(x)]); fd /= np.hypot(*fd)
    rv = np.stack([(river(v + .1) - river(v - .1)) / .2 + (x - river(v)) * -.05, np.ones_like(x)]); rv /= np.hypot(*rv)
    hl = np.stack([np.ones_like(x), (ridge(x + .1) - ridge(x - .1)) / .2 * .9]); hl /= np.hypot(*hl)
    bk = np.stack([np.ones_like(x) * .8, .35 * np.sin(x * 1.1)]); bk /= np.hypot(*bk)
    return sky, fd, rv, hl, bk
def zones(x, v):
    n = .5 * (noise(x, v, 1.1, 8) - .5); z = np.zeros(x.shape, int)  # 0 sky 1 far hills 2 hills 3 field 4 water 5 bank
    z = np.where(v < far(x) + n * .6, 1, z); z = np.where(v < ridge(x) + n * .8, 2, z); z = np.where(v < ridge(x) - 2.7 - 1.2 * noise(x, v * 0, .2, 4) + n, 3, z); z = np.where((np.abs(x - river(v)) < rwide(v) + n * .4) & (v < ridge(x) - .6), 4, z); z = np.where((v < 1.5 + .5 * np.sin(x * .9) + n) & (np.abs(x) < 30) & (np.abs(x) > .0), 5, z); return z
NAMES = ['sky', 'far', 'hill', 'field', 'water', 'bank']
def tone(x, v, z):
    t = .26 + .34 * (noise(x, v, .30, 11) - .5) + .30 * (noise(x, v, .95, 12) - .5); ins = outline(x, v)
    for (cx, cv, r, a, k) in SWIRL[:1] + SWIRL[-9:]:
        dx, dv = x - cx, v - cv; q = np.hypot(dx, dv); ph = q / r * 9.5 + np.arctan2(dv, dx) * np.sign(a) * 1.0; big = np.exp(-(q / r) ** 2 * 1.5); t = np.where(z == 0, t + big * (.20 * np.sin(ph) + .16), t)
    t = np.where((z == 0) & (ins > 0), t * .86 - .02, t); t = np.where((z == 0) & (ins < 0), t + .10 * sm(26, 50, v), t)
    t = np.where(z == 3, .30 + .22 * np.sin(x * 2.6 + .5 * np.sin(v * .6) + v * .1) * .6 + .22 * (noise(x, v, .5, 13) - .5) + .10 * sm(3, 12, np.abs(x)), t); t = np.where(z == 4, .20 + .34 * (noise(x * 2.2, v * .35, .9, 14) - .42), t)
    t = np.where(z == 2, .24 + .5 * (noise(x, v, .7, 15) - .5) + .10 * (v - ridge(x)) / 2, t); t = np.where(z == 1, .36 + .35 * (noise(x, v, .5, 16) - .5), t); t = np.where(z == 5, .16 + .3 * (noise(x, v, .9, 17) - .5), t); return np.clip(t, .02, .98)
def colour(z, t, x, v):
    out = np.zeros(x.shape + (3,)); f = np.clip(t, 0, .999) * 5; i = f.astype(int); u = (f - i)[..., None]
    for q, n in enumerate(NAMES): m = z == q; rr = R[n]; out[m] = (rr[i] * (1 - u) + rr[np.minimum(i + 1, 5)] * u)[m]
    return out
bare = lambda x, v: sm(-1.6, 1.6, x + (v - 30) * .42 - 9.2 + 3.2 * (noise(x, v, .35, 21) - .5))  # 1 where nobody has painted yet
S = []
def add(x, v, a, k, L, Wd, atlas, c1, c2, h, op=1.0): n = len(x); f = lambda q: np.broadcast_to(np.asarray(q, float), (n,)); S.append(np.column_stack([x, v, f(a), f(k), f(L), f(Wd), f(atlas), np.clip(c1, 0, 1), np.clip(c2, 0, 1), f(h), f(op)]).astype(np.float32))
def jitter(c, amt): n = len(c); return np.clip(c * (1 + rng.normal(0, amt, (n, 1))) + rng.normal(0, amt * .45, (n, 3)), 0, 1)
LEN = np.array([1.55, 1.3, 1.05, 1.75, 1.9, .75]); WID = np.array([.30, .27, .27, .20, .24, .20])
def lay(x0, x1, v0, v1, size, cover, tshift=0, spread=.07, keep=None, h=.075, only=None, tip=0):
    a = (LEN * WID).mean() * size ** 2 * .72; n = int((x1 - x0) * (v1 - v0) * cover / a); x = rng.uniform(x0, x1, n); v = rng.uniform(v0, v1, n); z = zones(x, v); t = np.clip(tone(x, v, z) + tshift + rng.normal(0, spread, n), 0, 1); ok = rng.random(n) > bare(x, v) ** .7
    if keep is not None: ok &= keep(x, v, z, t)
    if only is not None: ok &= np.isin(z, only)
    x, v, z, t = x[ok], v[ok], z[ok], t[ok]; n = len(x); F = flow(x, v); pick = np.array([0, 3, 3, 1, 2, 4])[z]; pickf = np.array(F); d = pickf[pick, :, np.arange(n)]; e = .35
    F2 = np.array(flow(x + d[:, 0] * e, v + d[:, 1] * e))[pick, :, np.arange(n)]; F1 = np.array(flow(x - d[:, 0] * e, v - d[:, 1] * e))[pick, :, np.arange(n)]; ang = np.arctan2(d[:, 1], d[:, 0]); dk = np.arctan2(F1[:, 0] * F2[:, 1] - F1[:, 1] * F2[:, 0], (F1 * F2).sum(1)) / (2 * e)
    L = LEN[z] * size * rng.uniform(.65, 1.3, n); Wd = WID[z] * size * rng.uniform(.75, 1.3, n); dk = np.clip(dk, -2.2 / L, 2.2 / L); L = np.where(np.abs(dk) * L > 1.5, 1.5 / np.maximum(np.abs(dk), 1e-6), L); flip = rng.random(n) < .28
    c1 = jitter(colour(z, t, x, v), .05); c2 = jitter(colour(z, np.clip(t + rng.normal(-.10, .10, n), 0, 1), x, v), .05); L = np.maximum(L, Wd * 1.6)
    add(x, v, ang + flip * np.pi + rng.normal(0, .07, n), np.where(flip, dk, dk), L, Wd, np.where(L > .9 * size, rng.integers(0, 12, n), rng.integers(12, 28, n)), c1, c2, h * size * rng.uniform(.7, 1.25, n))
def ring(cx, cv, r, n, L, Wd, cols, h=.09, wob=.05, a0=0, spiral=0, op=1, arc=(0, 6.2832)):  # short stiff dabs round a centre
    th = np.linspace(arc[0], arc[1], n, endpoint=False) + a0 + rng.normal(0, .25 / max(n, 1) * 2, n); rr = r + rng.normal(0, wob, n) * r; cols = np.array([hexa(c) for c in cols]); c1 = jitter(cols[rng.integers(0, len(cols), n)], .05); c2 = jitter(cols[rng.integers(0, len(cols), n)], .05)
    add(cx + np.cos(th) * rr, cv + np.sin(th) * rr, th + np.pi / 2 + spiral, 1 / max(r, .2), L * rng.uniform(.8, 1.2, n), Wd * rng.uniform(.8, 1.2, n), rng.integers(20, 28, n), c1, c2, h * rng.uniform(.8, 1.2, n), op)
# ---- the drawn ground: charcoal on bare canvas, laid first, painted over later ----
def drawing():
    n = 2600; x = rng.uniform(4, 46, n); v = rng.uniform(-10, 82, n); z = zones(x, v); F = np.array(flow(x, v))[np.array([0, 3, 3, 1, 2, 4])[z], :, np.arange(n)]; th = np.arctan2(F[:, 1], F[:, 0]); c = np.tile(hexa('#5d4632'), (n, 1)); q = rng.random(n) < np.array([.55, .5, .5, .35, .4, .3])[z]
    add(x[q], v[q], th[q], 0, rng.uniform(1.0, 2.6, q.sum()), .07, 30, jitter(c[q], .1), jitter(c[q], .1), .006, .55)
    for fn, w in ((ridge, .16), (far, .11)): xs = np.arange(4, 47, .9); vs = fn(xs); a = np.arctan2(np.gradient(vs), np.gradient(xs)); add(xs, vs, a, 0, 1.25, w, 5, np.tile(hexa('#4a3626'), (len(xs), 1)), np.tile(hexa('#5d4632'), (len(xs), 1)), .010, .85)
    for (cx, cv, r, a, k) in SWIRL[-9:]:
        for rr in np.arange(.8, r * .95, 1.05): m = int(rr * 5); ring(cx, cv, rr, m, 1.15, .09, ['#5d4632', '#6d5640'], .006, .02, op=.6)
def base():
    y, x = np.mgrid[0:1024, 0:1024]; X = (x + .5) / 1024 * 96 - 48; V = (y + .5) / 1024 * 96 - 12; b = np.ones(X.shape + (3,)) * hexa('#b99f78'); b *= (.93 + .14 * noise(X, V, .5, 31))[..., None]; b.astype(np.float32).tofile(W + '/base.f32')
drawing(); in_table = lambda x, v, z, t: outline(x, v) > -.9; out_table = lambda x, v, z, t: outline(x, v) < .3
lay(-48, 48, -12, 84, 2.6, 2.6, -.10, .05, out_table, .05); lay(-48, 48, -12, 84, 1.9, 1.9, 0, .09, out_table, .06); lay(-48, 48, -12, 84, 1.5, .55, .16, .10, out_table, .08)
lay(-8, 8, -5, 34, 1.5, 3.0, -.12, .05, in_table, .05); lay(-8, 8, -5, 34, 1.05, 2.6, 0, .08, in_table); lay(-8, 8, -5, 34, .85, .55, .15, .10, lambda x, v, z, t: in_table(x, v, z, t) & (np.hypot(x - lock['x'], v - lock['d']) > 1.5), .085)
# ---- the things that belong to the picture but lie flat: halos, wells, contact darks ----
for b in bump:
    q = b['id'] == json.load(open(W + '/moment.json'))['hit']
    if q: ring(b['x'], b['d'], 1.45, 22, .55, .20, ['#f0642a', '#ff9b3a', '#ffcf5a'], .10); ring(b['x'], b['d'], 1.05, 17, .5, .2, ['#ffd166', '#fff0c0', '#ff8a3a'], .11)
    else: ring(b['x'], b['d'], 1.18, 17, .5, .17, ['#3d7fae', '#5d9bb0', '#2b5c98'], .085); ring(b['x'], b['d'], .86, 13, .42, .17, ['#12265c', '#1b3a78'], .07)
for r, n, cols in ((3.0, 34, ['#1d3f8c', '#2a5aa8', '#17326f']), (2.55, 30, ['#35689f', '#5d8f9f', '#24508f']), (2.12, 27, ['#8f9a5a', '#c79a3a', '#5d8a86']), (1.70, 23, ['#f0a92c', '#e58a22', '#ffc53a']), (1.28, 19, ['#ffd24a', '#fff0b0', '#ffbd2c'])): ring(lock['x'], lock['d'], r, n, .62, .23, cols, .10)
for k, r in enumerate((.95, 1.35, 1.8, 2.3)): ring(vort['x'], vort['d'], r, int(9 + r * 9), .62 + r * .1, .17 + .02 * k, [['#081236', '#0f2460'], ['#9cc7c4', '#5fa0bd', '#d5ddb0'], ['#1a3f8a', '#2a5cad'], ['#6fa9bf', '#3f7fb5', '#b5cfb8']][k], .09, spiral=.28)
for p in ports:
    for k, r in enumerate((.45, .8, 1.12)): ring(p['x'], p['d'], r, int(6 + r * 10), .45, .16, [['#061a26', '#0c3038'], ['#2fa08a', '#1f7f78', '#8fd0a8'], ['#14505a', '#1f6a6e']][k], .08, spiral=.2 * np.sign(p['x']))
for s in dev('star'): q = s['state']['on']; ring(s['x'], s['d'], .40, 8, .30, .12, ['#c9b45a', '#e0cf86'] if q else ['#6f8f9a', '#8aa9a6', '#54788e'], .07); ring(s['x'], s['d'], .14, 3, .2, .13, ['#fff0b0'] if q else ['#a8b79a', '#8fa6a0'], .08)
for i, h in enumerate(M['hands']): on = h['on']; ring(h['x'], 0, 1.75, 26, .55, .20, ['#0c1712', '#15261b', '#1c3322'], .06); ring(h['x'], 0, 1.45, 24, .5, .2, ['#17281b', '#22401f'], .06)
base(); L = np.concatenate(S); L.tofile(W + '/list.f32'); print(len(L), 'strokes laid')
WIN = dict(table=(-8, -4, 128, 2048, 4736), world=(-48, -12, 42.6667, 4096, 4096), lock=(-4, 22, 256, 2048, 2560), first=(-8, -4, 40, 640, 1480))
for w in which:
    x0, v0, k, pw, ph = WIN[w]; subprocess.run([W + '/paint', W + '/strokes.f32', W + '/list.f32', W + '/o.raw', *map(str, (x0, v0, k, pw, ph, .92, -.39, .46)), W + '/base.f32'], check=True); a = np.fromfile(W + '/o.raw', np.uint8).reshape(ph, pw, 7)
    Image.fromarray(a[..., :3]).save(W + f'/{w}-c.png', compress_level=1); Image.fromarray(a[..., 3:6]).save(W + f'/{w}-n.png', compress_level=1)
    n = a[..., 3:6] / 127.5 - 1; lit = np.clip(n @ np.array([-.83, .35, .43]), 0, 1); p = a[..., :3] / 255 * (.45 + 1.0 * lit[..., None] * np.array([1.1, .98, .8])); im = Image.fromarray((np.clip(p, 0, 1) * 255).astype(np.uint8)); im.thumbnail((1400, 1400)); im.save(W + f'/{w}-look.jpg', quality=88)
