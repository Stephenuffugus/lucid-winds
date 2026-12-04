# Step 3: clean a generated quadruped for the game (Blender --background, no rendering).
# blender --background --python clean.py -- <in.glb> <out.blend> <out_points.json> [target_tris]
# 1. Turn it so the body axis points +Y in Blender (that is -Z, "forward", in Godot), using the
#    four paw centres to find the axis; centre it between the paws; feet on z = 0.
# 2. Scale so the back line (highest point between the legs) is the canon withers, 0.50 m.
# 3. Decimate (edge collapse) to the target triangle count. The UVs ride along, so the painted
#    texture is kept as it is (no bake): its original PNG bytes are written beside the .blend,
#    untouched, so no colour is lost and nothing is re-encoded (re-encoding took 4 min here).
# 4. Save the cleaned lump as .blend for rig.py, plus the transform and the welded vertex positions.
import bpy, bmesh, sys, json, math, time
from mathutils import Vector, Matrix
T0 = time.time()
def lap(what): print("CLEAN-T %6.1f s  %s" % (time.time() - T0, what), flush=True)
argv = sys.argv[sys.argv.index('--') + 1:]
src, out_blend, out_pts = argv[0], argv[1], argv[2]
target = int(argv[3]) if len(argv) > 3 else 10000
WITHERS = 0.50
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
lap("imported")
obj = [o for o in bpy.data.objects if o.type == 'MESH'][0]
for o in bpy.data.objects:
    if o is not obj: bpy.data.objects.remove(o)
me = obj.data
tris0 = sum(len(p.vertices) - 2 for p in me.polygons)
mw = obj.matrix_world.copy(); obj.matrix_world = Matrix.Identity(4); me.transform(mw)
P = [v.co.copy() for v in me.vertices]
zmin = min(p.z for p in P)

def paw_centres(P, zmin):
    # 8-connected regions of the lowest 4 cm, on a 1.5 cm grid
    cell = 0.015; low = [p for p in P if p.z < zmin + 0.04]
    cells = {}
    for p in low: cells.setdefault((int(math.floor(p.x / cell)), int(math.floor(p.y / cell))), []).append(p)
    seen = set(); groups = []
    for c in cells:
        if c in seen: continue
        st = [c]; seen.add(c); g = []
        while st:
            a = st.pop(); g.extend(cells[a])
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    b = (a[0] + dx, a[1] + dy)
                    if b in cells and b not in seen: seen.add(b); st.append(b)
        groups.append(g)
    groups.sort(key=len, reverse=True)
    return [Vector((sum(p.x for p in g) / len(g), sum(p.y for p in g) / len(g), 0)) for g in groups[:4]], len(groups)

paws, ngroups = paw_centres(P, zmin)
assert ngroups >= 4, "fewer than four feet on the ground"
# pair the paws: the two closest pairs are front and rear
best = None
for i in range(4):
    for j in range(i + 1, 4):
        rest = [k for k in range(4) if k not in (i, j)]
        d = (paws[i] - paws[j]).length + (paws[rest[0]] - paws[rest[1]]).length
        if best is None or d < best[0]: best = (d, (i, j), tuple(rest))
pa = (paws[best[1][0]] + paws[best[1][1]]) * 0.5
pb = (paws[best[2][0]] + paws[best[2][1]]) * 0.5
# which pair is the front: the head (highest points) is nearer to it
zmax = max(q.z for q in P)
top = [p for p in P if p.z > zmin + 0.85 * (zmax - zmin)]
tc = Vector((sum(p.x for p in top) / len(top), sum(p.y for p in top) / len(top), 0))
front, rear = (pa, pb) if (tc - pa).length < (tc - pb).length else (pb, pa)
axis = (front - rear).normalized()
ang = math.atan2(axis.x, axis.y)           # rotate this axis onto +Y
centre = (front + rear) * 0.5
R = Matrix.Rotation(ang, 4, 'Z')
T = R @ Matrix.Translation(Vector((-centre.x, -centre.y, -zmin)))
me.transform(T)
P = [v.co.copy() for v in me.vertices]
fy = (R @ (front - centre)).y; ry = (R @ (rear - centre)).y
# the back line between the rear paws and the middle of the body (the head overhangs the front legs)
back = max(p.z for p in P if ry + 0.02 < p.y < 0.5 * (ry + fy) + 0.02)
s = WITHERS / back
me.transform(Matrix.Scale(s, 4))
me.update()
# weld the texture seams first: the import splits every seam into two rows of vertices, and an
# edge collapse on a split mesh moves the two rows apart (cracks). Blender keeps texture
# coordinates per face corner, so welding loses no paint; the exporter splits them again.
bm = bmesh.new(); bm.from_mesh(me)
nv0 = len(bm.verts)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
nv1 = len(bm.verts)
bm.to_mesh(me); bm.free(); me.update()
lap("welded %d -> %d vertices" % (nv0, nv1))
# decimate
mod = obj.modifiers.new("dec", 'DECIMATE')
mod.decimate_type = 'COLLAPSE'
mod.ratio = min(1.0, target / tris0)
mod.use_collapse_triangulate = True
bpy.context.view_layer.objects.active = obj
obj.select_set(True)
bpy.ops.object.modifier_apply(modifier=mod.name)
tris1 = sum(len(p.vertices) - 2 for p in obj.data.polygons)
lap("decimated")
obj.name = "dog"; obj.data.name = "dog"
img = bpy.data.images[0] if bpy.data.images else None
tex_path = out_blend.rsplit('.', 1)[0] + "_albedo.png"
if img is not None and img.packed_file is not None:
    open(tex_path, "wb").write(img.packed_file.data)
bpy.ops.wm.save_as_mainfile(filepath=out_blend, compress=False)
lap("saved")
# welded positions for the rig step (metres, Blender frame: +Y forward, +X the dog's right, +Z up)
bm = bmesh.new(); bm.from_mesh(obj.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
info_open_edges = sum(1 for e in bm.edges if e.is_boundary)
pts = [[round(v.co.x, 5), round(v.co.y, 5), round(v.co.z, 5)] for v in bm.verts]
info = {"weld": [nv0, nv1], "tris_before": tris0, "tris_after": tris1, "verts_after_raw": len(obj.data.vertices), "verts_welded": len(pts), "open_edges": info_open_edges,
        "turn_deg": round(math.degrees(ang), 2), "scale": round(s, 4), "back_line_native": round(back, 4),
        "front_paws_y": round(fy * s, 4), "rear_paws_y": round(ry * s, 4),
        "bbox": [[round(min(p[i] for p in pts), 4) for i in range(3)], [round(max(p[i] for p in pts), 4) for i in range(3)]],
        "texture": list(img.size) if img else None, "texture_file": tex_path,
        "to_game": {"turn_deg_blender_z": round(math.degrees(ang), 4), "centre_xy": [centre.x, centre.y], "zmin": zmin, "scale": s},
        "points": pts}
json.dump(info, open(out_pts, "w"))
print("CLEAN", json.dumps({k: v for k, v in info.items() if k != "points"}))
