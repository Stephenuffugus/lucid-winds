#!/usr/bin/env python3
"""A look at the statue and the boat without the browser: their triangles (dumped by `node test/city-rules.mjs dump`)
drawn with a plain z-buffer, flat shaded by a sun like the game's. Rough, true to shape and colour.
Usage: python3 test/city-shape.py /tmp/biscuit-scratch-city/shape.json out.png"""
import sys, json, math
import numpy as np
from PIL import Image, ImageDraw
D = json.load(open(sys.argv[1]))
SUN = np.array([0.4, 0.75, 0.5]); SUN /= np.linalg.norm(SUN)

def draw(obj, yaw, pitch, W, H, scale, cy):
    V = np.array(obj['v'], float); C = np.array(obj['c'], float)
    cyaw, syaw = math.cos(yaw), math.sin(yaw)
    R1 = np.array([[cyaw, 0, -syaw], [0, 1, 0], [syaw, 0, cyaw]])
    cp, sp = math.cos(pitch), math.sin(pitch)
    R2 = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]])
    P = V @ R1.T @ R2.T
    img = np.full((H, W, 3), [0.78, 0.84, 0.9]); zb = np.full((H, W), -1e9)
    for t in range(0, len(P) - 2, 3):
        a, b, c = P[t], P[t + 1], P[t + 2]
        n = np.cross(V[t + 1] - V[t], V[t + 2] - V[t]); ln = np.linalg.norm(n)
        if ln < 1e-12: continue
        n /= ln
        lit = 0.45 + 0.6 * abs(float(n @ SUN))
        col = np.clip(np.power(np.clip(C[t], 0, 1), 1 / 1.25) * lit, 0, 1)
        xs = [W / 2 + p[0] * scale for p in (a, b, c)]; ys = [H - (p[1] - cy) * scale for p in (a, b, c)]
        x0, x1 = max(int(min(xs)), 0), min(int(max(xs)) + 1, W - 1)
        y0, y1 = max(int(min(ys)), 0), min(int(max(ys)) + 1, H - 1)
        if x0 > x1 or y0 > y1: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        d = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
        if abs(d) < 1e-9: continue
        w0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / d
        w1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / d
        w2 = 1 - w0 - w1
        m = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        z = w0 * a[2] + w1 * b[2] + w2 * c[2]
        sub = zb[y0:y1 + 1, x0:x1 + 1]
        m &= z > sub
        sub[m] = z[m]
        img[y0:y1 + 1, x0:x1 + 1][m] = col
    return Image.fromarray((img * 255).astype(np.uint8))

shots = []
# the statue: she faces -x in the world (her yaw), so "front" looks at her from -x
for lab, yaw, pitch, sc, cy, obj in [("statue front", -math.pi / 2, 0.0, 17, 0, 'statue'), ("statue side", 0.0, 0.0, 17, 0, 'statue'),
                                     ("statue 3/4", -math.pi / 4, 0.12, 17, 0, 'statue'), ("figure close (3/4)", -math.pi / 3, 0.05, 44, 10.0, 'statue'),
                                     ("boat side", math.pi / 2, 0.15, 24, -2.5, 'boat'), ("boat 3/4 from the bow", math.pi * 0.25, 0.3, 24, -2.5, 'boat')]:
    im = draw(D[obj], yaw, pitch, 420, 420, sc, cy)
    ImageDraw.Draw(im).text((6, 6), lab, fill=(20, 20, 20))
    shots.append(im)
sheet = Image.new('RGB', (3 * 424, 2 * 424), (28, 24, 22))
for i, im in enumerate(shots):
    sheet.paste(im, ((i % 3) * 424 + 2, (i // 3) * 424 + 2))
sheet.save(sys.argv[2])
print(sys.argv[2])
