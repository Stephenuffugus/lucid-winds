# The drawing under the paint: broad charcoal on bare canvas, seen wherever nobody has painted yet. Usage: ROOM=1 python3 look/charcoal.py <ground folder> [out folder]
# Writes table-d.png and world-d.png (paint.py writes everything else). It takes the land, the hills, the river and the turning sky from the first part of paint.py, so the drawing lies where the paint will come.
import sys, os, numpy as np
from PIL import Image, ImageDraw
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'paint.py')).read().split('bare = lambda')[0])
OUT = sys.argv[2] if len(sys.argv) > 2 else W; pen = np.random.default_rng(31); smooth = lambda t: t * t * (3 - 2 * t)
class Sheet:
    def __init__(s, x0, v0, w, h, k):
        s.x0, s.v1, s.k, s.n = x0, v0 + h, k, (int(h * k), int(w * k)); r = np.random.default_rng(5); g = r.random(s.n, np.float32); g = (g + np.roll(g, 1, 0) + np.roll(g, 1, 1) + np.roll(g, (1, 1), (0, 1))) / 4  # the tooth of the cloth
        y, x = np.mgrid[0:s.n[0], 0:s.n[1]].astype(np.float32); s.g = np.clip(.5 + (g - .5) * 1.5 + .16 * np.sin(x * 1.05) * np.sin(y * 1.05), 0, 1); s.ink = np.zeros(s.n, np.float32)
    def draw(s, p, w, press):  # p: points in metres, w: half width at each point, press: how hard
        q = np.stack([(p[:, 0] - s.x0) * s.k, (s.v1 - p[:, 1]) * s.k], 1); r = np.maximum(w * s.k, .55); m = r.max() + 2; a = np.floor(q.min(0) - m).astype(int); b = np.ceil(q.max(0) + m).astype(int) + 1; a = np.maximum(a, 0); b = np.minimum(b, (s.n[1], s.n[0]))
        if (b <= a).any(): return
        d = np.full((b[1] - a[1], b[0] - a[0]), 9., np.float32)
        for i in range(len(q) - 1):
            l = np.maximum(np.floor(np.minimum(q[i], q[i + 1]) - m).astype(int), a) - a; h = np.minimum(np.ceil(np.maximum(q[i], q[i + 1]) + m).astype(int) + 1, b) - a
            if (h <= l).any(): continue
            y, x = np.mgrid[l[1]:h[1], l[0]:h[0]]; X = x + a[0] - q[i, 0]; Y = y + a[1] - q[i, 1]; e = q[i + 1] - q[i]; u = np.clip((X * e[0] + Y * e[1]) / (e @ e + 1e-6), 0, 1); f = np.hypot(X - u * e[0], Y - u * e[1]) / (r[i] + (r[i + 1] - r[i]) * u); z = d[l[1]:h[1], l[0]:h[0]]; np.minimum(z, f, out=z)
        G = s.g[a[1]:b[1], a[0]:b[0]]; k = np.clip((1.06 - d) * 2.4, 0, 1); t = np.clip((press * (.55 + .45 * k) - G * .72) * 2.6 + .12, 0, 1) * k; z = s.ink[a[1]:b[1], a[0]:b[0]]; z += (1 - z) * t * min(1, .35 + press * .65)
    def wipe(s, poly):  # leave clean cloth where something will stand in front
        q = np.array([((x - s.x0) * s.k, (s.v1 - v) * s.k) for x, v in poly]); a = np.maximum(np.floor(q.min(0)).astype(int), 0); b = np.minimum(np.ceil(q.max(0)).astype(int) + 1, (s.n[1], s.n[0]))
        if (b <= a).any(): return
        im = Image.new('L', tuple(int(i) for i in b - a), 0); ImageDraw.Draw(im).polygon([tuple(p - a) for p in q], fill=255); s.ink[a[1]:b[1], a[0]:b[0]] *= 1 - np.asarray(im, np.float32) / 255 * .94
    def save(s, name, size):
        y, x = np.mgrid[0:s.n[0], 0:s.n[1]]; X = x / s.k + s.x0; V = s.v1 - y / s.k; c = hexa('#d2ba8e') * (.95 + .08 * noise(X, V, .12, 31) + .03 * noise(X, V, .5, 32))[..., None]; i = s.ink[..., None]; c = c * (1 - i) + hexa('#1d1713') * i
        Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).resize(size, Image.LANCZOS).save(f'{OUT}/{name}.png', compress_level=1)
stand = lambda p: p  # how a thing leans so that it stands up straight for the camera
def line(pts, w, press=.95, wob=.03, taper=.35, n=None):  # one pull of the stick: it swells, wavers a little and lifts at the end
    p = stand(np.array(pts, float)); L = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; n = n or int(np.clip(L[-1] / max(w * 1.3, .10), 3, 60)); u = np.linspace(0, L[-1], n); q = np.stack([np.interp(u, L, p[:, 0]), np.interp(u, L, p[:, 1])], 1)
    f = pen.uniform(0, 6.28, 4); t = u / L[-1]; q[:, 0] += wob * (np.sin(t * 5 + f[0]) + .5 * np.sin(t * 13 + f[1])); q[:, 1] += wob * (np.sin(t * 4 + f[2]) + .5 * np.sin(t * 11 + f[3])); A.draw(q, w / 2 * (1 - taper * np.abs(t * 2 - 1) ** 3) * (1 + .13 * np.sin(t * 7 + f[0])), press * pen.uniform(.92, 1.05))
def twice(pts, w, press=.95, off=.07): line(pts, w, press); p = np.array(pts, float); line(p + pen.normal(0, off, 2), w * .55, press * .7, .05)
def tone(pts, w, press=.34): line(pts, w, press, .12, .5)  # the side of the stick, laid flat
def hatch(x0, x1, lo, hi, step, w, lean=.35, press=.6):  # slanted lines between two edges
    for x in np.arange(x0, x1, step): a, b = lo(x), hi(x + lean); line([(x, a), (x + lean, b)], w, press * pen.uniform(.85, 1.1)) if b - a > w else None
def house(x, v, s, hh, w, side=1):  # gable front, long roof going back, a dark door and one window
    a, b = x - s * .32, x + s * .32; e = v + hh * .52; t = v + hh; r = side * s * .85; tw = lambda p, q=1: twice(p, w * q, .97, w * .28); A.wipe(stand(np.array([(a if side > 0 else b, v), (a if side > 0 else b, e), (x, t), (x + r, t - hh * .04), ((b if side > 0 else a) + r, e), ((b if side > 0 else a) + r, v)])))
    tw([(a, v - w), (a, e + w * .4)]); tw([(b, v - w), (b, e + w * .4)]); tw([(a - w * .9, e - w * .5), (x, t), (b + w * .9, e - w * .5)], 1.25); tw([(x, t), (x + r, t - hh * .04)], 1.25)
    f = b if side > 0 else a; tw([(f + side * w * .9, e - w * .5), (f + r, e - w * .6)]); tw([(x + r, t - hh * .04), (f + r, e - w * .6), (f + r, v)]); line([(f, v), (f + r, v)], w)
    for q in np.linspace(.12, .92, 6): line([(x + r * q, t - hh * .06), (f + r * q + side * w, e)], w * .75, .62)
    tone([(f + r * .1, e + (t - e) * .45), (x + r * .95, e + (t - e) * .45)], (t - e) * .9, .42)
    line([(x - s * .02, v), (x - s * .02, v + hh * .26)], s * .17, 1.0, .01, .05); m = f + r * .55; line([(m, v + hh * .20), (m, v + hh * .34)], s * .15, .95, .01, .05); c = x + r * .7; line([(c, t - hh * .05), (c, t + hh * .20)], s * .12, .95, .01, .05)
def church(x, v, s, hh, w):  # the tall thin spire of the night picture
    a, b = x - s * .5, x + s * .5; e = v + hh * .42; A.wipe(stand(np.array([(a, v), (a, e), (x, v + hh), (b, e), (b, v)])))
    for p in ([(a, v), (a, e)], [(b, v), (b, e)], [(a - w, e), (x, v + hh)], [(b + w, e), (x, v + hh)], [(a - w, e), (b + w, e)]): twice(p, w * 1.1, .98, w * .25)
    for q in np.linspace(.10, .9, 7): line([(x + s * .5 * (1 - q) * .1, e + hh * .58 * q), (x + s * .5 * (1 - q), e + hh * .58 * q - hh * .02)], w * 1.1, .85)
    line([(b - s * .2, v), (b - s * .2, e)], s * .30, .55, .01, .05); line([(x - s * .12, v + hh * .24), (x - s * .12, v + hh * .33)], s * .20, 1, .01, .05)
def cypress(x, v, h, r, w):  # one dark flame
    u = np.linspace(0, 1, 26); wd = lambda u: r * np.sin(np.pi * np.minimum(1, .16 + .84 * u)) ** .75 * (1 - .35 * u); cx = lambda u: x + r * .22 * np.sin(u * 7 + x); tone(np.stack([cx(u), v + u * h * .93], 1), r * 1.6, .44)
    for q in np.linspace(-.82, .82, 11):
        for a in np.arange(pen.uniform(-.1, .05), .92, .17): t = np.linspace(max(a, 0), min(a + .24, .985), 7); line(np.stack([cx(t) + q * wd(t) + r * .10 * np.sin(t * 22 + q * 5), v + t * h], 1), w * 1.35, .80, .02, .8)
    for e in (-1, 1): twice(np.stack([cx(u) + e * wd(u) * (1 + .10 * np.sin(u * 21 + e)), v + u * h], 1), w * 1.25, 1)
def spiral(cx, cv, r, a, w, turns=1.6, arms=3):
    tone([(cx + np.cos(t) * r * .62, cv + np.sin(t) * r * .62) for t in np.linspace(.4, 4.6, 16)], r * .42, .36)
    for o in range(arms):  # each arm in a few pulls of its own weight, never one even groove
        u = pen.uniform(.05, .12)
        while u < 1:
            e = min(1.04, u + pen.uniform(.20, .36)); t = np.linspace(u, e, 14); th = o * 6.283 / arms + t * turns * 6.283 * np.sign(a); q = t * (1 + pen.normal(0, .035)) + .02 * np.sin(th * 2 + o); line(np.stack([cx + np.cos(th) * r * q, cv + np.sin(th) * r * q * .94], 1), w * pen.uniform(.65, 1.5) * (.7 + .5 * u), pen.uniform(.78, 1.0), .03, .75); u = e + pen.uniform(-.02, .05)
def star(cx, cv, r, w):  # a round light with rings of short marks about it
    t = np.linspace(0, 6.6, 26); line(np.stack([cx + np.cos(t) * r * .24, cv + np.sin(t) * r * .24], 1), w * 1.1, .97)
    for k, q in ((.52, 9), (.80, 13), (1.06, 17)):
        for i in range(q): t = (i + pen.uniform(-.1, .1)) / q * 6.283 + k + np.linspace(0, .62 * 6.283 / q, 5); line(np.stack([cx + np.cos(t) * r * k, cv + np.sin(t) * r * k], 1), w * (1.05 - .25 * k), .88, .01, .4)
def sky(x0, x1, v0, v1, gap, L, w, keep):  # long marks that follow the turning air, the way the paint will
    for v in np.arange(v0, v1, gap):
        for x in np.arange(x0 + (v / gap % 2) * gap * .6, x1, gap * 1.25):
            p = [np.array([x, v]) + pen.normal(0, gap * .12, 2)]
            for _ in range(8): f = flow(p[-1][:1], p[-1][1:])[0][:, 0]; p.append(p[-1] + f * L / 8)
            if keep(*p[4]): line(p, w, .74, .02, .8)
def wheat(x0, x1, v0, v1, gap, L, w, keep):
    for v in np.arange(v0, v1, gap * 1.7):
        for x in np.arange(x0 + (v * 7 % 1) * gap, x1, gap):
            a = np.array([x, v]) + pen.normal(0, gap * .25, 2)
            if not keep(*a): continue
            b = pen.normal(-a[0] * .02, .10); l = L * pen.uniform(.75, 1.2); t = np.linspace(0, 1, 6); p = np.stack([a[0] + b * t * t * l, a[1] + t * l], 1); line(p, w, .80, .01, .6)
            for q in (.72, .86, 1.0): m = p[0] + (p[-1] - p[0]) * q; line([m, m + np.array([.17 * (1 if q != .86 else -1), .20]) * L / 1.6], w * 1.25, .85, 0, .6)
def hills(xs, w, inner):
    tone(np.stack([xs, ridge(xs) - 1.1], 1), w * 6, .36)
    for fn, q in ((ridge, 1.5), (far, 1.0)): twice(np.stack([xs, fn(xs)], 1), w * q, .98, w * .5)
    hatch(xs[0], xs[-1], lambda x: ridge(x) - 2.1, lambda x: ridge(x) - .25, inner, w * .6, inner * 1.2); hatch(xs[0], xs[-1], lambda x: ridge(x) + .25, lambda x: far(x) - .2, inner * 1.4, w * .5, -inner, .5)
want = sys.argv[3:] or ['table', 'world']
if 'table' in want:  # the floor of the game, seen from above: 2 of these metres are a thumb wide on an upright phone
    A = Sheet(-8, -4, 16, 37, 64); spots = [(4.55, 28.9, 2.0), (-4.5, 27.6, 1.7), (6.35, 25.3, 1.0)]; free = lambda x, v: v > far(x) + .8 and all(np.hypot(x - a, v - b) > r * 1.15 for a, b, r in spots) and np.hypot(x, v - 27.4) > 2.3 and not (1.2 < x < 6.3 and v < 23.6) and np.hypot(x - 5.45, v - 22.6) > 1.3
    hills(np.linspace(-7.4, 7.4, 40), .20, .42); sky(-7.4, 7.6, 21, 33, .78, 1.55, .15, free); spiral(4.55, 28.9, 2.0, -1, .22); spiral(-4.5, 27.6, 1.7, 1, .20); star(6.35, 25.3, .95, .17); [line(np.stack([np.cos(t) * r, 27.4 + np.sin(t) * r], 1), .2, .9) for r in (1.35, 2.0) for t in (np.linspace(o, o + 1.7, 14) for o in (0, 2.1, 4.2))]
    wheat(-7.2, 7.4, 1.6, 15.4, .74, 1.7, .11, lambda x, v: abs(x - river(v)) > rwide(v) + .35 and np.hypot((x - 5.35) * 1.5, (v - 14) * .5) > 1.9)
    for e in (-1, 1): v = np.linspace(-3, 19, 34); twice(np.stack([river(v) + e * rwide(v), v], 1), .22, .95)
    for v in np.arange(0, 18, 1.15): c = river(v); q = rwide(v) * .55; line([(c - q * pen.uniform(.4, 1), v), (c + q * pen.uniform(.4, 1), v + .08)], .13, .7)
    house(2.35, 17.0, 1.75, 2.3, .15); house(4.3, 16.3, 1.5, 1.9, .14, -1); church(3.55, 18.7, .95, 5.2, .15); house(2.0, 20.0, 1.3, 1.7, .13); house(-3.8, 16.9, 1.7, 2.2, .15); house(-5.6, 17.6, 1.4, 1.8, .14); cypress(5.45, 9.6, 13.6, .98, .16)
    A.save('table-d', (768, 1776))
if 'world' in want:  # the country round the table: on its side the phone sees it low, so things stand twice as tall as they are wide
    A = Sheet(-48, -12, 96, 96, 32); spots = [(c, d, r) for c, d, r, a, k in SWIRL[-10:]] + [(8.6, 35.2, 1.9), (27, 36, 3.4), (41, 41, 3.2), (12.5, 60, 3.4), (33, 66, 4)]
    hills(np.linspace(-47, 47, 120), .46, .95); sky(-47, 47, 22, 83, 2.7, 5.4, .56, lambda x, v: outline(np.array(x), np.array(v)) < -.4 and v > far(x) + 1.6 and all(np.hypot(x - a, v - b) > r * 1.05 for a, b, r in spots) and not (13 < x < 34 and v < 34))
    for i, (cx, cv, r, a, k) in enumerate(SWIRL[-10:]): spiral(cx, cv, r * .95, a, .62 if i != 2 else .40, 1.7)
    for cx, cv, r in STARS + spots[-5:]: star(cx, cv, r, .46)
    wheat(-47, 47, -11, 15.2, 1.9, 3.0, .34, lambda x, v: abs(x) > 7.5 and v < ridge(x) - 3)
    def upright(v0): return lambda p: np.stack([p[:, 0] * (p[:, 1] + 19) / (v0 + 19), p[:, 1]], 1)  # lying on the ground, seen low from the seat, a straight thing must widen as it rises
    for x, v, h, r in ((27.6, 14.6, 22, 1.7), (30.6, 14.2, 13, 1.4), (-23, 9, 26, 2.3)): stand = upright(v); cypress(x, v, h, r, .40)
    for x, v, s, h, e in ((11.0, 21.4, 2.5, 4.6, 1), (19.6, 21.6, 2.7, 4.8, 1), (24.4, 21.0, 2.6, 4.6, -1), (8.6, 17.0, 2.7, 5.2, 1), (13.0, 16.0, 2.9, 5.6, 1), (21.0, 16.2, 3.0, 5.8, 1), (-12, 16.6, 3.0, 5.4, 1), (-16.5, 17.4, 3.0, 5.4, -1)): stand = upright(v); house(x, v, s, h, .36, e)
    stand = upright(18.0); church(16.9, 18.0, 1.9, 16, .40)
    A.save('world-d', (1536, 1536))
