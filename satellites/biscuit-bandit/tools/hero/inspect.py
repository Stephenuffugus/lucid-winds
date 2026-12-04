# Read a generated quadruped mesh and report where its parts are (Blender --background).
# blender --background --python inspect.py -- <in.glb> <report.json>
# Prints: counts, loose parts, the body axis (principal axis of the footprint), which end is
# the head, side and top silhouettes as text, and horizontal slices counted into regions.
import bpy, bmesh, sys, json, math
from mathutils import Vector, Matrix
argv = sys.argv[sys.argv.index('--') + 1:]
src, out = argv[0], argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
obj = [o for o in bpy.data.objects if o.type == 'MESH'][0]
me = obj.data
rep = {"file": src, "verts_raw": len(me.vertices), "tris": sum(len(p.vertices) - 2 for p in me.polygons)}
bm = bmesh.new(); bm.from_mesh(me); bm.transform(obj.matrix_world)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
bm.verts.ensure_lookup_table()
rep["verts_welded"] = len(bm.verts)
rep["non_manifold_edges"] = sum(1 for e in bm.edges if not e.is_manifold)
rep["boundary_edges"] = sum(1 for e in bm.edges if e.is_boundary)
# loose parts
seen = set(); parts = []
for v in bm.verts:
    if v.index in seen: continue
    stack = [v]; seen.add(v.index); ids = []
    while stack:
        a = stack.pop(); ids.append(a.index)
        for e in a.link_edges:
            b = e.other_vert(a)
            if b.index not in seen: seen.add(b.index); stack.append(b)
    parts.append(ids)
parts.sort(key=len, reverse=True)
rep["loose_parts"] = [len(p) for p in parts[:12]]
rep["loose_parts_count"] = len(parts)
P = [v.co.copy() for v in bm.verts]
# principal axis of the footprint (x, y)
n = len(P); cx = sum(p.x for p in P) / n; cy = sum(p.y for p in P) / n
sxx = sum((p.x - cx) ** 2 for p in P) / n; syy = sum((p.y - cy) ** 2 for p in P) / n; sxy = sum((p.x - cx) * (p.y - cy) for p in P) / n
ang = 0.5 * math.atan2(2 * sxy, sxx - syy)  # angle of the long axis from +x
rep["footprint_axis_deg_from_x"] = round(math.degrees(ang), 2)
# rotate so the long axis lies on +x
ca, sa = math.cos(-ang), math.sin(-ang)
Q = [Vector(((p.x - cx) * ca - (p.y - cy) * sa, (p.x - cx) * sa + (p.y - cy) * ca, p.z)) for p in P]
zmax = max(q.z for q in Q); zmin = min(q.z for q in Q)
xmin = min(q.x for q in Q); xmax = max(q.x for q in Q)
# head end: the end whose top 15 % of height holds more vertices
top = [q for q in Q if q.z > zmin + 0.85 * (zmax - zmin)]
mid = 0.5 * (xmin + xmax)
head_plus = sum(1 for q in top if q.x > mid) > sum(1 for q in top if q.x < mid)
rep["head_end"] = "+axis" if head_plus else "-axis"
if not head_plus:
    Q = [Vector((-q.x, -q.y, q.z)) for q in Q]; xmin, xmax = -xmax, -xmin
rep["canonical_bbox"] = {"x": [round(xmin, 4), round(xmax, 4)], "y": [round(min(q.y for q in Q), 4), round(max(q.y for q in Q), 4)], "z": [round(zmin, 4), round(zmax, 4)]}
rep["canonical_note"] = "x: tail(-) to head(+); y: dog's left(+) / right(-) after the turn; z: up"
# silhouettes: side (x,z) and top (x,y), 1 cm cells
def grid(a, b, amin, amax, bmin, bmax, cell):
    W = int((amax - amin) / cell) + 1; H = int((bmax - bmin) / cell) + 1
    g = [[0] * W for _ in range(H)]
    for q in Q:
        i = int((a(q) - amin) / cell); j = int((b(q) - bmin) / cell)
        g[j][i] += 1
    return g, W, H
cell = 0.01
ymin = min(q.y for q in Q); ymax = max(q.y for q in Q)
side, W, H = grid(lambda q: q.x, lambda q: q.z, xmin, xmax, zmin, zmax, cell)
rep["side_view"] = ["".join("#" if c else "." for c in row) for row in reversed(side)]
topv, W2, H2 = grid(lambda q: q.x, lambda q: q.y, xmin, xmax, ymin, ymax, cell)
rep["top_view"] = ["".join("#" if c else "." for c in row) for row in reversed(topv)]
# horizontal slices: regions in the (x, y) plane at each height band (2 cm cells, 8-connected)
def regions(band_lo, band_hi, cell=0.015):
    cells = set()
    for q in Q:
        if band_lo <= q.z < band_hi:
            cells.add((int((q.x - xmin) / cell), int((q.y - ymin) / cell)))
    seen = set(); out = []
    for c in cells:
        if c in seen: continue
        st = [c]; seen.add(c); grp = []
        while st:
            a = st.pop(); grp.append(a)
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    b = (a[0] + dx, a[1] + dy)
                    if b in cells and b not in seen: seen.add(b); st.append(b)
        xs = [g[0] for g in grp]; ys = [g[1] for g in grp]
        out.append({"cells": len(grp), "x": [round(xmin + min(xs) * cell, 3), round(xmin + (max(xs) + 1) * cell, 3)], "y": [round(ymin + min(ys) * cell, 3), round(ymin + (max(ys) + 1) * cell, 3)]})
    out.sort(key=lambda r: r["x"][0])
    return out
sl = []
z = zmin
while z < zmax:
    sl.append({"z": round(z, 3), "regions": regions(z, z + 0.02)})
    z += 0.02
rep["slices"] = sl
rep["frame"] = {"cx": cx, "cy": cy, "angle": ang, "flip": not head_plus}
json.dump(rep, open(out, "w"), indent=1)
print("INSPECT done", out)
