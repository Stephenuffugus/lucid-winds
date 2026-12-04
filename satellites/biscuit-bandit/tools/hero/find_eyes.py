#!/usr/bin/env python3
"""Find the painted eyes of the rigged dog, for eyelids drawn in code (HERO lane).

Reads the rigged glb (positions, UVs, skin) and its texture. Every pixel of very dark paint is mapped
back onto the mesh through the triangle whose UVs hold it; dark spots on the head (skin weight on the
head bone) are clustered in 3D. The nose is the most forward cluster; the eyes are the two clusters
above and behind it, one each side. Also samples the coat colour just above each eye (for the lids).
Prints one JSON line: centres and radii in the skeleton's rest frame (metres), plus the coat colour.

Usage: python3 -P tools/hero/find_eyes.py dog_rigged.glb dog_albedo_padded.png
"""
import json, struct, sys, math
from PIL import Image

glb, png = sys.argv[1], sys.argv[2]
d = open(glb, 'rb').read()
L = struct.unpack('<I', d[12:16])[0]
j = json.loads(d[20:20 + L])
bin0 = 20 + L + 8
names = [n.get('name', '') for n in j['nodes']]
joints = [names[i] for i in j['skins'][0]['joints']]
prim = j['meshes'][0]['primitives'][0]


def acc(i):
    a = j['accessors'][i]
    bv = j['bufferViews'][a['bufferView']]
    off = bin0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    comp = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    fmt = {5121: 'B', 5123: 'H', 5125: 'I', 5126: 'f'}[a['componentType']]
    sz = struct.calcsize(fmt)
    stride = bv.get('byteStride', sz * comp)
    return [struct.unpack_from('<' + fmt * comp, d, off + k * stride) for k in range(a['count'])]


P = acc(prim['attributes']['POSITION'])
UV = acc(prim['attributes']['TEXCOORD_0'])
J = acc(prim['attributes']['JOINTS_0'])
W = acc(prim['attributes']['WEIGHTS_0'])
I = [t[0] for t in acc(prim['indices'])]
head = joints.index('head')
HEADISH = {joints.index(n) for n in ('head', 'jaw', 'ear_L1', 'ear_L2', 'ear_R1', 'ear_R2') if n in joints}
on_head = [sum(w for jj, w in zip(js, ws) if jj in HEADISH) for js, ws in zip(J, W)]
head_only = [sum(w for jj, w in zip(js, ws) if jj == head) for js, ws in zip(J, W)]

img = Image.open(png).convert('RGB')
TW, TH = img.size
px = img.load()

# glTF space (y up, +z = the dog's front? measure): the nose is the most extreme head vertex along the
# head's own forward, which we take as the direction from the head's mean to its farthest point
hv = [i for i in range(len(P)) if head_only[i] > 0.6]
cx = sum(P[i][0] for i in hv) / len(hv); cy = sum(P[i][1] for i in hv) / len(hv); cz = sum(P[i][2] for i in hv) / len(hv)

DARK = int(sys.argv[3]) if len(sys.argv) > 3 else 75
dark = []  # 3D points of dark paint on the head
EYE_GUESS = [(-0.0678, 0.6048, -0.3873), (-0.1251, 0.6048, -0.3533)]   # refined below from the clusters
ring = {0: [], 1: []}  # coat texels 1.2-2.2 cm round each eye, above its centre (for the lid colour)
whites = {0: [], 1: []}  # eye-white texels (bright, unsaturated) within 2.6 cm of each pupil
step = 2
for t in range(0, len(I), 3):
    a, b, c = I[t], I[t + 1], I[t + 2]
    if min(on_head[a], on_head[b], on_head[c]) < 0.6:
        continue
    ua, ub, uc = UV[a], UV[b], UV[c]
    x0 = int(min(ua[0], ub[0], uc[0]) * TW); x1 = int(max(ua[0], ub[0], uc[0]) * TW) + 1
    y0 = int(min(ua[1], ub[1], uc[1]) * TH); y1 = int(max(ua[1], ub[1], uc[1]) * TH) + 1
    den = (ub[1] - uc[1]) * (ua[0] - uc[0]) + (uc[0] - ub[0]) * (ua[1] - uc[1])
    if abs(den) < 1e-12 or (x1 - x0) * (y1 - y0) > 40000:
        continue
    for y in range(y0, y1, step):
        for x in range(x0, x1, step):
            u, v = (x + 0.5) / TW, (y + 0.5) / TH
            l1 = ((ub[1] - uc[1]) * (u - uc[0]) + (uc[0] - ub[0]) * (v - uc[1])) / den
            l2 = ((uc[1] - ua[1]) * (u - uc[0]) + (ua[0] - uc[0]) * (v - uc[1])) / den
            l3 = 1 - l1 - l2
            if l1 < 0 or l2 < 0 or l3 < 0:
                continue
            r, g, bb = px[min(x, TW - 1), min(y, TH - 1)]
            if r > 200 and g > 200 and bb > 190 and max(r, g, bb) - min(r, g, bb) < 40:
                p = [l1 * P[a][k] + l2 * P[b][k] + l3 * P[c][k] for k in range(3)]
                for e, ec in enumerate(EYE_GUESS):
                    if math.dist(p, ec) < 0.026:
                        whites[e].append(p)
            if r + g + bb > 260:
                p = [l1 * P[a][k] + l2 * P[b][k] + l3 * P[c][k] for k in range(3)]
                for e, ec in enumerate(EYE_GUESS):
                    de = math.dist(p, ec)
                    if 0.012 < de < 0.022 and p[1] > ec[1] + 0.004:
                        ring[e].append((r, g, bb))
            if r + g + bb < DARK:  # very dark paint: pupils, nose, lip line
                p = [l1 * P[a][k] + l2 * P[b][k] + l3 * P[c][k] for k in range(3)]
                dark.append(p)

# cluster dark points in 3D (1 cm grid flood fill)
cell = 0.004
grid = {}
for p in dark:
    grid.setdefault(tuple(int(math.floor(v / cell)) for v in p), []).append(p)
seen = set(); clusters = []
for k in grid:
    if k in seen:
        continue
    stack = [k]; seen.add(k); pts = []
    while stack:
        q = stack.pop(); pts += grid[q]
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for dz in (-1, 0, 1):
                    n = (q[0] + dx, q[1] + dy, q[2] + dz)
                    if n in grid and n not in seen:
                        seen.add(n); stack.append(n)
    if len(pts) >= 6:
        m = [sum(p[i] for p in pts) / len(pts) for i in range(3)]
        rad = max(math.dist(m, p) for p in pts)
        near = min(range(len(P)), key=lambda i: math.dist(P[i], m))
        clusters.append({'c': m, 'n': len(pts), 'r': rad, 'w': {joints[jj]: round(w, 2) for jj, w in zip(J[near], W[near]) if w > 0.05}})
clusters.sort(key=lambda c: -c['n'])
out = {'clusters': [{'c': [round(v, 4) for v in c['c']], 'n': c['n'], 'r': round(c['r'], 4), 'w': c['w']} for c in clusters[:10]],
       'head_mean': [round(cx, 4), round(cy, 4), round(cz, 4)], 'dark_points': len(dark)}
def med(cs):
    if not cs:
        return None
    return [round(sorted(c[k] for c in cs)[len(cs) // 2] / 255.0, 3) for k in range(3)]
out['lid_colour'] = {'R': med(ring[0]), 'L': med(ring[1]), 'n': [len(ring[0]), len(ring[1])]}
def lightq(cs, q=0.75):
    if not cs:
        return None
    cs = sorted(cs, key=lambda c: c[0] + c[1] + c[2])
    c = cs[int(q * (len(cs) - 1))]
    return [round(v / 255.0, 3) for v in c]
out['lid_colour_light'] = {'R': lightq(ring[0], 0.9), 'L': lightq(ring[1], 0.9)}
# the whole painted eye: pupil cluster + whites; centre and the farthest white from it
eyes = []
for e, ec in enumerate(EYE_GUESS):
    pts = whites[e]
    if pts:
        allp = pts + [list(ec)] * max(1, len(pts) // 3)
        m = [sum(p[k] for p in allp) / len(allp) for k in range(3)]
        rad = sorted(math.dist(m, p) for p in pts)[int(0.9 * (len(pts) - 1))]
        eyes.append({'c': [round(v, 4) for v in m], 'r': round(rad, 4), 'whites': len(pts)})
out['eyes_whole'] = eyes
print(json.dumps(out))
