# python3 look/paint.py <workdir> [table|world|lock ...]   The picture itself: where every stroke goes, which way it runs and what colour it carries.
# Places come from the game's own table (moment.json, written by moment.js from table.js). Metres: x right, v up the canvas (v = d on the table floor).
# ROOM=1 paints the ground the game uses: whole, with nothing in it that belongs to a device (those move from floor to floor), and with the moment each stroke is laid.
import sys, os, json, subprocess, numpy as np
from PIL import Image
ROOM = bool(os.environ.get('ROOM')); W = sys.argv[1]; which = sys.argv[2:] or ['table', 'world']; M = json.load(open(W + '/moment.json'))['still']; D = M['devices']; rng = np.random.default_rng(7)
hexa = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)]); ramp = lambda *c: np.array([hexa(k) for k in c])
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def noise(x, y, f, seed=0):  # value noise, smooth
    g = np.random.default_rng(1000 + seed).random((64, 64)); X = x * f + 300.5; Y = y * f + 300.5; i = np.floor(X).astype(int); j = np.floor(Y).astype(int); u = X - i; v = Y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
    return (g[j % 64, i % 64] * (1 - u) + g[j % 64, (i + 1) % 64] * u) * (1 - v) + (g[(j + 1) % 64, i % 64] * (1 - u) + g[(j + 1) % 64, (i + 1) % 64] * u) * v
def outline(x, v):  # metres inside the table's own wall (minus is outside)
    hw, L, r = M['table']['halfWidth'], M['table']['length'], 4.4; ax = np.abs(x); cx, cv = hw - r, L - .4 - r  # 4.4 is the corner the game draws
    return np.where((v > cv) & (ax > cx), r - np.hypot(ax - cx, v - cv), np.minimum(np.minimum(hw - ax, L - .4 - v), v + 3.2))
# ---- the land ----
ridge = lambda x: 19.0 + 1.5 * np.sin(np.abs(x) * .30 - 1.2) + .7 * np.sin(x * .41 + 1.7) + np.where(np.abs(x) > 7, 2.0 * noise(x, x * 0, .11, 3), 0) * sm(7, 14, np.abs(x)) + 4.2 * np.exp(-((x + 17) / 7.5) ** 2) + 2.6 * np.exp(-((x - 19) / 9) ** 2)
far = lambda x: ridge(x) + 1.0 + 1.2 * noise(x, x * 0 + 3, .16, 5) + 2.2 * np.exp(-((x + 30) / 9) ** 2) + 1.2 * sm(4, 12, np.abs(x))
river = lambda v: .95 * np.sin(v * .33 - .1) * sm(1, 7, v) * (1 - .35 * sm(12, 19, v)); rwide = lambda v: 1.75 - 1.15 * sm(2, 19, v) + 1.8 * sm(3, -8, v)
CREST = ['#0d1a44', '#17337a', '#2a5cad', '#4f90c4', '#9cc7c4', '#efe6a6']
R = dict(sky=ramp('#12205a', '#1f4391', '#2f6fb8', '#5aa3cb', '#a9d6c8', '#f3ebb4'), field=ramp('#33503a', '#69702f', '#a4822f', '#d8a93c', '#f0c552', '#fbe795'), water=ramp('#081638', '#0f2b62', '#1b4f88', '#3a7f9f', '#8fbcab', '#efdf9a'),
         hill=ramp('#10283a', '#1c4a55', '#2f6b62', '#568a5e', '#93a75c', '#d2c874'), far=ramp('#101c4a', '#1d3570', '#305693', '#5480ad', '#8fb0b8', '#d5d9b2'), bank=ramp('#13251c', '#26442a', '#45653a', '#718343', '#a89c4a', '#d8c166'))
dev = lambda k: [d for d in D if d['kind'] == k]; bump = dev('bumper'); lock = dev('lock')[0]; vort = dev('vortex')[0]; ports = dev('portal')
SWIRL = [(vort['x'], vort['d'], 3.0, 1.25, .30)] + [(lock['x'], lock['d'], 2.5, -.9, 0)] + [(p['x'], p['d'], 1.25, 1.0 * np.sign(p['x']), .25) for p in ports] + [(b['x'], b['d'], 1.15, .9 if i % 2 else -.9, 0) for i, b in enumerate(bump)] + \
        [(-10.5, 36, 6.5, 1.5, .22), (-27, 45, 10, -1.5, .2), (1.5, 39.5, 6.0, -1.5, .25), (13, 48, 8, 1.4, .2), (-9, 56, 7, 1.2, .2), (20, 40, 7, 1.3, .2), (-38, 33, 6, 1.1, .15), (18, 60, 10, 1.4, .2), (-24, 66, 9, 1.3, .2), (36, 50, 9, -1.3, .2)]
STARS = [(-4.6, 34.6, 1.5), (-19.5, 38.5, 2.4), (-15.5, 47, 1.7), (-32, 38.5, 2.0), (-20.5, 56.5, 2.9), (-7.5, 63, 2.2), (-36, 58, 2.6), (-42, 45, 1.8), (-2.2, 48.5, 2.0), (-30, 30.5, 1.3)]
def flow(x, v):
    fx = np.cos(.35 * np.sin(v * .5 + x * .12)); fv = .55 * np.sin(x * .42 + v * .33 + 1); s = 1.0
    ux, uv = fx * .55, fv * .55
    ins = outline(x, v); e = .05; gx = (outline(x + e, v) - outline(x - e, v)) / (2 * e); gv = (outline(x, v + e) - outline(x, v - e)) / (2 * e); w = np.exp(-(np.clip(ins, 0, 9) / 1.0) ** 2) * (ins > -.6) * sm(17, 21, v) * 2.2; ux += -gv * w; uv += gx * w  # the orbit runs along the wall and over the top
    for (cx, cv, r, a, k) in SWIRL + [(c, d, q, 1.6 * (1 if i % 2 else -1), 0) for i, (c, d, q) in enumerate(STARS)]:
        dx, dv = x - cx, v - cv; q = np.hypot(dx, dv) + 1e-4; w = a * 1.9 * np.exp(-(q / r) ** 2 * 1.1) * np.minimum(1, q / (r * .12)); ux += w * (-dv / q - k * dx / q); uv += w * (dx / q - k * dv / q)
    n = np.hypot(ux, uv) + 1e-6; sky = np.stack([ux / n, uv / n])
    fd = np.stack([-x * .040 + .28 * np.sin(v * .30 + x * .55), np.ones_like(x)]); fd /= np.hypot(*fd)
    rv = np.stack([(river(v + .1) - river(v - .1)) / .2 + (x - river(v)) * -.05, np.ones_like(x)]); rv /= np.hypot(*rv)
    hl = np.stack([np.ones_like(x), (ridge(x + .1) - ridge(x - .1)) / .2 * .9]); hl /= np.hypot(*hl)
    bk = np.stack([.50 * np.sin(x * .9 + v * .5), np.ones_like(x)]); bk /= np.hypot(*bk)
    return sky, fd, rv, hl, bk
def zones(x, v):
    n = .5 * (noise(x, v, 1.1, 8) - .5); z = np.zeros(x.shape, int)  # 0 sky 1 far hills 2 hills 3 field 4 water 5 bank
    z = np.where(v < far(x) + n * .6, 1, z); z = np.where(v < ridge(x) + n * .8, 2, z); z = np.where(v < ridge(x) - 2.7 - 1.2 * noise(x, v * 0, .2, 4) + n, 3, z); z = np.where((np.abs(x - river(v)) < rwide(v) + n * .4) & (v < np.where(np.abs(x) < 3, 21.2, ridge(x) - .6)), 4, z); z = np.where((v < 1.3 + .5 * np.sin(x * .9) + n * 1.6 - .22 * np.clip(np.abs(x) - 6.5, 0, 40) * (1 + .5 * np.sin(x * .7))), 5, z); return z
NAMES = ['sky', 'far', 'hill', 'field', 'water', 'bank']
def tone(x, v, z):
    t = .26 + .34 * (noise(x, v, .30, 11) - .5) + .30 * (noise(x, v, .95, 12) - .5); ins = outline(x, v)
    for (cx, cv, r, a, k) in SWIRL[:1] + SWIRL[-10:]:
        dx, dv = x - cx, v - cv; q = np.hypot(dx, dv); ph = q / r * 9.5 + np.arctan2(dv, dx) * np.sign(a) * 1.0; big = np.exp(-(q / r) ** 2 * 1.5); t = np.where(z == 0, t + big * (.20 * np.sin(ph) + .16), t)
    for (cx, cv, r) in STARS: q = np.hypot(x - cx, v - cv) / r; t = np.where(z == 0, t + .62 * np.exp(-(q / .55) ** 2) - .20 * np.exp(-((q - .95) / .16) ** 2) + .14 * np.exp(-((q - 1.25) / .16) ** 2), t)
    t = np.where((z == 0) & (ins > 0), t * .96, t); t = np.where((z == 0) & (ins < 0), t + .10 * sm(26, 50, v), t)
    t = np.where(z == 3, .31 + .20 * np.sin(x * 2.6 + .5 * np.sin(v * .6) + v * .1) * .6 + .17 * (noise(x, v, .5, 13) - .5) + .14 * sm(3, 12, np.abs(x)), t); t = np.where(z == 4, .20 + .34 * (noise(x * 2.2, v * .35, .9, 14) - .42), t)
    t = np.where(z == 2, .40 + .5 * (noise(x, v, .7, 15) - .5) + .16 * (v - ridge(x)) / 2 + .10 * np.sin((ridge(x) - v) * 4), t); t = np.where(z == 1, .36 + .35 * (noise(x, v, .5, 16) - .5), t); t = np.where(z == 5, .30 + .34 * (noise(x, v, .9, 17) - .5) - .16 * np.exp(-((np.minimum(np.abs(x), np.abs(np.abs(x) - 3.9)) / 1.5) ** 2 + ((v + .3) / 1.3) ** 2)), t); return np.clip(t, .02, .98)
def colour(z, t, x, v):
    out = np.zeros(x.shape + (3,)); f = np.clip(t, 0, .999) * 5; i = f.astype(int); u = (f - i)[..., None]
    for q, n in enumerate(NAMES): m = z == q; rr = R[n]; out[m] = (rr[i] * (1 - u) + rr[np.minimum(i + 1, 5)] * u)[m]
    return out
bare = lambda x, v: 0 * x if ROOM else sm(-1.6, 1.6, x + (v - 26.5) * .42 - .95 * np.maximum(0, 16.5 - v) - 5.4 + 3.4 * (noise(x, v, .35, 21) - .5) - 9 * (outline(x, v) > -.2))  # 1 where nobody has painted yet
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
    L = LEN[z] * size * rng.uniform(.65, 1.3, n); Wd = WID[z] * size * rng.uniform(.75, 1.3, n); Wd = np.where((size > 2) & (np.abs(dk) > .42) & (t > .6), .02, Wd); dk = np.clip(dk, -2.2 / L, 2.2 / L); L = np.where(np.abs(dk) * L > 1.5, 1.5 / np.maximum(np.abs(dk), 1e-6), L); flip = rng.random(n) < .28
    c1 = jitter(colour(z, t, x, v), .05); c2 = jitter(colour(z, np.clip(t + rng.normal(-.10, .10, n), 0, 1), x, v), .05); L = np.maximum(L, Wd * 1.6)
    add(x, v, ang + flip * np.pi + rng.normal(0, .07, n), np.where(flip, dk, dk), L, Wd, np.where(L > .9 * size, rng.integers(0, 12, n), rng.integers(12, 28, n)), c1, c2, h * size * rng.uniform(.7, 1.25, n))
def ring(cx, cv, r, n, L, Wd, cols, h=.09, wob=.05, a0=0, spiral=0, op=1, arc=(0, 6.2832)):  # short stiff dabs round a centre
    th = np.linspace(arc[0], arc[1], n, endpoint=False) + a0 + rng.normal(0, .25 / max(n, 1) * 2, n); rr = r + rng.normal(0, wob, n) * r; cols = np.array([hexa(c) for c in cols]); c1 = jitter(cols[rng.integers(0, len(cols), n)], .05); c2 = jitter(cols[rng.integers(0, len(cols), n)], .05)
    add(cx + np.cos(th) * rr, cv + np.sin(th) * rr, th + np.pi / 2 + spiral, 1 / max(r, .2), L * rng.uniform(.8, 1.35, n), Wd * rng.uniform(.75, 1.3, n), rng.integers(16, 28, n), c1, c2, h * rng.uniform(.8, 1.2, n), op)
def burst(cx, cv, n, r0, r1, Wd, cols, h=.09, a0=0, wob=.12, alt=.6, op=1):  # rays, long and short by turns
    th = np.arange(n) / n * 6.2832 + a0 + rng.normal(0, wob / 2, n); rr = r0 + (r1 - r0) * np.where(np.arange(n) % 2, alt, 1) * rng.uniform(.88, 1.12, n); cols = np.array([hexa(c) for c in cols]); c1 = jitter(cols[rng.integers(0, len(cols), n)], .05); c2 = jitter(cols[rng.integers(0, len(cols), n)], .05); m = (r0 + rr) / 2
    add(cx + np.cos(th) * m, cv + np.sin(th) * m, th, 0, rr - r0, Wd * rng.uniform(.85, 1.2, n), rng.integers(20, 28, n), c1, c2, h * rng.uniform(.8, 1.2, n), op)
# ---- the drawn ground: charcoal on bare canvas, laid first, painted over later ----
def line(pts, w, op=.85, c='#3b2a1e', atl=5):  # one charcoal line through points
    p = np.array(pts, float); a, b = p[:-1], p[1:]; d = b - a; L = np.hypot(*d.T); m = (a + b) / 2; n = len(L); add(m[:, 0], m[:, 1], np.arctan2(d[:, 1], d[:, 0]), 0, L * 1.18 + w, w * rng.uniform(.8, 1.25, n), rng.choice([5, 30, 29, 3], n), jitter(np.tile(hexa(c), (n, 1)), .1), jitter(np.tile(hexa('#6b533c'), (n, 1)), .1), .010, op)
def drawing():
    n = 5200; x = rng.uniform(2, 47, n); v = rng.uniform(-10, 82, n); z = zones(x, v); F = np.array(flow(x, v))[np.array([0, 3, 3, 1, 2, 3])[z], :, np.arange(n)]; th = np.arctan2(F[:, 1], F[:, 0]); q = rng.random(n) < np.array([.55, .5, .55, .40, .4, .3])[z]
    add(x[q], v[q], th[q], 0, rng.uniform(1.0, 2.8, q.sum()), rng.uniform(.08, .17, q.sum()), rng.integers(28, 32, q.sum()), jitter(np.tile(hexa('#5d4632'), (q.sum(), 1)), .12), jitter(np.tile(hexa('#7a6046'), (q.sum(), 1)), .12), .008, .75)
    for fn, w in ((ridge, .26), (far, .18)):
        xs = np.arange(4, 47, .9); line(np.stack([xs, fn(xs)], 1), w); line(np.stack([xs, fn(xs) - .28 + rng.normal(0, .08, len(xs))], 1), w * .6, .6)
    for (cx, cv, r, a, k) in SWIRL[-10:]:
        for o in (0, 2.1, 4.2): th = np.linspace(.4, 9.5, 46); rr = r * (.06 + th / 9.5 * .92); line(np.stack([cx + np.cos(th * np.sign(a) + o) * rr, cv + np.sin(th * np.sign(a) + o) * rr], 1), .15, .75)
    for hx, hv, hs in ((11.5, 18.6, 1.5), (14.2, 19.6, 1.9), (17.4, 18.8, 1.6), (20.2, 20.2, 2.0), (23.4, 19.4, 1.7), (12.8, 16.8, 1.5), (18.6, 16.9, 1.8)):  # the other half of the village, only drawn
        for o in (0, .07): line([(hx - hs / 2 + o, hv), (hx - hs / 2 + o, hv + hs * .6), (hx, hv + hs * 1.15 + o), (hx + hs / 2, hv + hs * .6), (hx + hs / 2, hv + o), (hx - hs / 2, hv)], .13)
        line([(hx - hs * .12, hv), (hx - hs * .12, hv + hs * .34), (hx + hs * .12, hv + hs * .34), (hx + hs * .12, hv)], .10)
    for cx, cv, ch, cw in ((27.5, 13, 15, 1.7), (30.4, 13.6, 10, 1.2)):  # two more cypresses to come
        u = np.linspace(0, 1, 16)
        for e in (-1, 1): line(np.stack([cx + e * cw * np.sin(np.pi * np.minimum(1, .1 + .9 * u)) ** .8 * (1 - .4 * u) + .25 * np.sin(u * 16), cv + u * ch], 1), .24)
        for q in range(9): h = rng.uniform(0, .75); uu = np.linspace(h, h + .22, 5); line(np.stack([cx + rng.uniform(-.5, .5) * cw + .22 * np.sin(uu * 18 + q), cv + uu * ch], 1), .13, .7)
def base():
    y, x = np.mgrid[0:1024, 0:1024]; X = (x + .5) / 1024 * 96 - 48; V = (y + .5) / 1024 * 96 - 12; b = np.ones(X.shape + (3,)) * hexa('#d2ba8e'); b *= (.95 + .08 * noise(X, V, .12, 31) + .03 * noise(X, V, .5, 32))[..., None]; b.astype(np.float32).tofile(W + '/base.f32')
drawing(); DRAWN = len(S); in_table = lambda x, v, z, t: outline(x, v) > -.9; out_table = lambda x, v, z, t: outline(x, v) < .3
lay(-48, 48, -12, 84, 2.6, 2.6, -.10, .05, out_table, .05); lay(-48, 48, -12, 84, 1.9, 1.9, 0, .09, out_table, .06); lay(-48, 48, -12, 84, 1.5, .55, .16, .10, out_table, .08)
lay(-8, 8, -5, 8, 1.8, 4.5, -.16, .05, in_table, .04); lay(-8, 8, -5, 34, 1.5, 3.0, -.12, .05, in_table, .05); lay(-8, 8, -5, 34, 1.05, 2.6, 0, .08, in_table); lay(-8, 8, -5, 34, .85, .55, .15, .10, lambda x, v, z, t: in_table(x, v, z, t) & (np.hypot(x - lock['x'], v - lock['d']) > 2.4), .085)
sky_in = lambda x, v, z, t: in_table(x, v, z, t) & (z == 0) & (np.hypot(x - lock['x'], v - lock['d']) > 3.2)
lay(-8, 8, 17, 34, 1.9, .55, .20, .12, sky_in, .07); lay(-8, 8, 17, 34, 1.5, .30, -.16, .06, sky_in, .07); lay(-8, 8, 17, 34, .55, .22, .30, .10, sky_in, .10)
lay(-8, 8, 1, 17, 1.7, .35, .10, .08, lambda x, v, z, t: in_table(x, v, z, t) & (z == 3), .07); lay(-8, 8, 1, 17, .55, .20, .22, .08, lambda x, v, z, t: in_table(x, v, z, t) & (z == 3), .10)
lay(-48, 48, 20, 84, 2.7, .24, .20, .08, lambda x, v, z, t: (outline(x, v) < -5) & (z == 0), .07)
lay(-15, 15, 18, 46, 1.15, 1.5, .04, .10, lambda x, v, z, t: (outline(x, v) < .2) & (outline(x, v) > -8) & (z == 0), .07); lay(-13, 13, 24, 42, .7, .30, .24, .10, lambda x, v, z, t: (outline(x, v) < .1) & (outline(x, v) > -6) & (z == 0), .08)
lay(-16, 16, -9, 1, 1.5, 3.0, -.06, .08, None, .06, (5,)); lay(-8, 8, -5.5, 3, 1.1, 2.6, -.04, .10, lambda x, v, z, t: in_table(x, v, z, t) & (z == 5), .07)
for v in np.arange(1.6, 19.6, .125):  # the lock and the stars lie broken on the water, as lamps do on a river
    f = (v - 1.6) / 18; gold = rng.random() < .32 + .5 * f; w = rwide(np.array(v)); q = rng.normal(0, .13) if gold else rng.uniform(-.8, .8); c = hexa(rng.choice((['#d9c386', '#c4a766', '#e6d8a6'] if ROOM else ['#ffcf3f', '#f3ae30', '#ffe38a']) if gold else ['#3f86c0', '#5fa3c4', '#2c66ac', '#7fbcc4'])) * (1 if gold else 1.0)
    add(np.array([river(np.array(v)) + q * w]), np.array([v + rng.normal(0, .05)]), rng.normal(0, .16, 1), rng.normal(0, .5, 1), (rng.uniform(.30, .62, 1) if gold else rng.uniform(.45, 1.0, 1)) * (1.25 - .45 * f), rng.uniform(.09, .16, 1), rng.integers(12, 28, 1), jitter(c[None], .06), jitter(c[None] * .85, .06), .075)
for i, (cx, cv, r) in enumerate(STARS): ring(cx, cv, r * .62, int(16 * r), .42 * r ** .5, .20 * r ** .5, ['#d9c25c', '#e8d98a', '#b8c39a'], .10, .10); ring(cx, cv, r * .34, int(10 * r), .40 * r ** .5, .22 * r ** .5, ['#f0c33e', '#f7e29a', '#e8a93a'], .11, .12); ring(cx, cv, r * .10, 5, .36 * r ** .5, .24 * r ** .5, ['#fbeeb8', '#f7d96a'], .12)
# ---- the things that belong to the picture but lie flat: halos, wells, contact darks ----
if ROOM: bump = []; ports = []
for b in bump:
    q = b['id'] == json.load(open(W + '/moment.json'))['hit']
    if q: ring(b['x'], b['d'], 1.30, 26, .55, .24, ['#d8481f', '#f0642a', '#ff9b3a'], .09, .12); burst(b['x'], b['d'], 22, .55, 1.75, .19, ['#ffd166', '#fff0c0', '#ff8a3a', '#ff9b3a'], .11)
    else: ring(b['x'], b['d'], 1.52, 28, .50, .20, ['#5a9cc4', '#86bcc4', '#3f7fb8'], .080, .09); ring(b['x'], b['d'], 1.22, 24, .46, .22, ['#b9cfa8', '#d9d694', '#8fc0b8'], .085, .07); ring(b['x'], b['d'], .86, 18, .4, .22, ['#1b3a78', '#24508f'], .06, .05)
for r, n, cols in () if ROOM else ((3.0, 44, ['#2c61a4', '#3f7fb0', '#244f92']), (2.6, 44, ['#5d93ad', '#86b0a0', '#4a86ab']), (2.2, 40, ['#a8a75c', '#d0a63f', '#7f9f84']), (1.80, 36, ['#f0a92c', '#e58a22', '#ffc53a']), (1.35, 26, ['#ffd24a', '#fff0b0', '#ffbd2c'])): ring(lock['x'], lock['d'], r, n, .62, .23, cols, .10)
for k, r in enumerate(() if ROOM else (.95, 1.35, 1.8, 2.3)): ring(vort['x'], vort['d'], r, int(9 + r * 9), .62 + r * .1, .17 + .02 * k, [['#081236', '#0f2460'], ['#9cc7c4', '#5fa0bd', '#d5ddb0'], ['#1a3f8a', '#2a5cad'], ['#6fa9bf', '#3f7fb5', '#b5cfb8']][k], .09, spiral=.28)
for p in ports:
    for k, r in enumerate((.45, .8, 1.12)): ring(p['x'], p['d'], r, int(6 + r * 10), .45, .16, [['#061a26', '#0c3038'], ['#2fa08a', '#1f7f78', '#8fd0a8'], ['#14505a', '#1f6a6e']][k], .08, spiral=.2 * np.sign(p['x']))
for s in [] if ROOM else dev('star'):
    q = s['state']['on']; ring(s['x'], s['d'], .20, 9, .34, .24, ['#1d3f8c', '#24509f', '#173274'], .05); ring(s['x'], s['d'], .46, 16, .34, .19, ['#2a5cad', '#3f7fc0', '#1f4391'], .06); burst(s['x'], s['d'], 10, .06, .50, .13, ['#ffe08a', '#ffc531'] if q else ['#ffcc3a', '#f2ae28', '#ffdf72'], .09); ring(s['x'], s['d'], .05, 3, .2, .15, ['#fff0b0'] if q else ['#ffe690', '#ffd860'], .10)
def when(x, v):  # 0 is laid first, 1 last: the left and the middle of the table, then the right side, the top corner and the far half of the valley
    ins = outline(x, v); far_ = .62 + .034 * (x + (v - 26.5) * .42 - .95 * np.maximum(0, 16.5 - v) - 5.4); near = .60 + .055 * (x - 2.9) + .021 * (v - 20) - .34 * np.exp(-((x - lock['x']) ** 2 + (v - lock['d']) ** 2) / 9)
    return np.clip(np.where(ins > -.3, near, far_) + .30 * (noise(x, v, .35, 21) - .5), .02, .985)
def timed(l, t): return np.column_stack([l, np.broadcast_to(t, (len(l),))]).astype(np.float32)
base(); D0 = np.concatenate(S[:DRAWN]); L = np.concatenate(S[DRAWN if ROOM else 0:]); L = timed(L, np.clip(when(L[:, 0], L[:, 1]) + rng.normal(0, .022, len(L)), 0, .99)); L.tofile(W + '/list.f32'); timed(D0, 0).tofile(W + '/draw.f32'); print(len(L), 'strokes laid')
WIN = dict(table=(-8, -4, 128, 2048, 4736), world=(-48, -12, 42.6667, 4096, 4096), lock=(-4, 22, 256, 2048, 2560), first=(-8, -4, 40, 640, 1480))
for w in which:
    x0, v0, k, pw, ph = WIN[w]; subprocess.run([W + '/paint', W + '/strokes.f32', W + '/list.f32', W + '/o.raw', *map(str, (x0, v0, k, pw, ph, .92, -.39, .46)), W + '/base.f32'], check=True); a = np.fromfile(W + '/o.raw', np.uint8).reshape(ph, pw, 8)
    Image.fromarray(a[..., :3]).save(W + f'/{w}-c.png', compress_level=1); Image.fromarray(a[..., 3:6]).save(W + f'/{w}-n.png', compress_level=1)
    n = a[..., 3:6] / 127.5 - 1; lit = np.clip(n @ np.array([-.83, .35, .43]), 0, 1); p = a[..., :3] / 255 * (.45 + 1.0 * lit[..., None] * np.array([1.1, .98, .8])); im = Image.fromarray((np.clip(p, 0, 1) * 255).astype(np.uint8)); im.thumbnail((1400, 1400)); im.save(W + f'/{w}-look.jpg', quality=88)
    if ROOM: Image.fromarray(a[..., 7]).save(W + f'/{w}-t.png', compress_level=1); Image.fromarray(a[..., 6]).save(W + f'/{w}-h.png', compress_level=1); subprocess.run([W + '/paint', W + '/strokes.f32', W + '/draw.f32', W + '/o.raw', *map(str, (x0, v0, k / 2, pw // 2, ph // 2, .92, -.39, .46)), W + '/base.f32'], check=True); Image.fromarray(np.fromfile(W + '/o.raw', np.uint8).reshape(ph // 2, pw // 2, 8)[..., :3]).save(W + f'/{w}-d.png', compress_level=1)
