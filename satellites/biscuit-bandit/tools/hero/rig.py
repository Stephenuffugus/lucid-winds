# Step 4: rig a cleaned quadruped lump by script (Blender --background, no rendering).
# blender --background --python rig.py -- <clean.blend> <albedo.png> <out.glb> <report.json>
# Frame (from clean.py): Blender +Y forward, +X the dog's right, +Z up, metres, withers 0.50.
# 1. Landmarks from the mesh: paws and leg columns (horizontal slices), back line, tail (thin
#    part behind the rump), nose, skull, the pricked ear (highest point), the floppy ear (dark
#    paint on the left of the head: the texture is sampled at each vertex).
# 2. A dog skeleton placed from them: hips, spine, chest, neck, head, jaw; two ear chains of two;
#    a tail of four; four legs of three. Bone rolls are set so local X is the dog's side axis.
# 3. Skin by automatic weights (bone heat). Then every vertex gets a geometric "truth" label
#    (which leg column, tail, ear, skull, trunk) and is counted WRONG when its strongest bone is
#    not on that part. Wrong and unweighted vertices are re-weighted by distance to the bones of
#    the right part only. Both counts go in the report.
# 4. Export a glb: mesh + skin + skeleton, no material (the game puts the painted texture on).
import bpy, bmesh, sys, json, math, time
import numpy as np
from mathutils import Vector, Matrix
T0 = time.time()
def lap(w): print("RIG-T %6.1f s  %s" % (time.time() - T0, w), flush=True)
argv = sys.argv[sys.argv.index('--') + 1:]
src, albedo, out_glb, out_rep = argv[:4]
bpy.ops.wm.open_mainfile(filepath=src)
obj = bpy.data.objects['dog']
me = obj.data
N = len(me.vertices)
co = np.empty(N * 3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(N, 3).astype(np.float64)
X, Y, Z = co[:, 0], co[:, 1], co[:, 2]
rep = {"verts": N, "tris": sum(len(p.vertices) - 2 for p in me.polygons)}

# ---- paint darkness per vertex (mean over its face corners) ----
img = bpy.data.images.load(albedo)
w, h = img.size
px = np.empty(w * h * 4, 'f'); img.pixels.foreach_get(px); px = px.reshape(h, w, 4)
lum_img = 0.3 * px[:, :, 0] + 0.59 * px[:, :, 1] + 0.11 * px[:, :, 2]
nl = len(me.loops)
uv = np.empty(nl * 2, 'f'); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(nl, 2)
lv = np.empty(nl, 'i'); me.loops.foreach_get('vertex_index', lv)
ui = np.clip((uv[:, 0] * w).astype(int), 0, w - 1); vi = np.clip((uv[:, 1] * h).astype(int), 0, h - 1)
lum_loop = lum_img[vi, ui]
lum = np.bincount(lv, weights=lum_loop, minlength=N) / np.maximum(1, np.bincount(lv, minlength=N))
lap("texture sampled")

# ---- regions in a horizontal band, 8-connected on a grid ----
def regions(mask, cell=0.015):
    idx = np.nonzero(mask)[0]
    cells = {}
    for i in idx:
        cells.setdefault((int(math.floor(X[i] / cell)), int(math.floor(Y[i] / cell))), []).append(i)
    seen = set(); out = []
    for c in cells:
        if c in seen: continue
        st = [c]; seen.add(c); g = []; nc = 0
        while st:
            a = st.pop(); g.extend(cells[a]); nc += 1
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    b = (a[0] + dx, a[1] + dy)
                    if b in cells and b not in seen: seen.add(b); st.append(b)
        g = np.array(g)
        out.append({"ids": g, "cells": nc, "c": np.array([X[g].mean(), Y[g].mean()]),
                    "ymin": Y[g].min(), "ymax": Y[g].max(), "xmin": X[g].min(), "xmax": X[g].max()})
    return out

# ---- 1. legs ----
feet = sorted(regions(Z < 0.04), key=lambda r: -len(r["ids"]))[:4]
assert len(feet) == 4
legs = {}
for f in feet:
    side = "L" if f["c"][0] < 0 else "R"
    end = "F" if f["c"][1] > 0 else "H"
    legs[end + side] = {"paw": f["c"].copy(), "toe_y": f["ymax"], "heel_y": f["ymin"], "col": [], "merge": None}
assert len(legs) == 4, "paws did not sort into four corners: %s" % list(legs)
prev = {k: v["paw"].copy() for k, v in legs.items()}
cells0 = {}
z = 0.0
while z < 0.42 and any(l["merge"] is None for l in legs.values()):
    regs = regions((Z >= z) & (Z < z + 0.02))
    pick = {}
    for k, l in legs.items():
        if l["merge"] is not None: continue
        best = min(regs, key=lambda r: np.linalg.norm(r["c"] - prev[k])) if regs else None
        if best is None or np.linalg.norm(best["c"] - prev[k]) > 0.07: l["merge"] = z; continue
        pick[k] = best
    for k, r in pick.items():
        l = legs[k]
        shared = [k2 for k2, r2 in pick.items() if r2 is r and k2 != k]
        if k not in cells0: cells0[k] = r["cells"]
        if shared or r["cells"] > max(10, 3.0 * cells0[k]):
            l["merge"] = z; continue
        l["col"].append([z + 0.01, float(r["c"][0]), float(r["c"][1]), float(r["ymin"]), float(r["ymax"])])
        prev[k] = r["c"]
    z += 0.02
for k, l in legs.items():
    if l["merge"] is None: l["merge"] = 0.42
lap("legs: " + ", ".join("%s merge %.2f" % (k, l["merge"]) for k, l in sorted(legs.items())))
def col_at(l, zq):
    c = l["col"]
    best = min(c, key=lambda e: abs(e[0] - zq))
    return Vector((best[1], best[2], zq))
front_y = 0.5 * (legs["FL"]["paw"][1] + legs["FR"]["paw"][1])
rear_y = 0.5 * (legs["HL"]["paw"][1] + legs["HR"]["paw"][1])
def back_at(y0):
    m = (np.abs(Y - y0) < 0.02) & (np.abs(X) < 0.08)
    return float(Z[m].max()) if m.any() else 0.5
mf = min(legs["FL"]["merge"], legs["FR"]["merge"]); mr = min(legs["HL"]["merge"], legs["HR"]["merge"])

# ---- tail: thin part behind the rump ----
tail_base_y = None
yb = rear_y - 0.02
while yb > Y.min():
    m = (Y < yb) & (Y >= yb - 0.015) & (Z > mr + 0.08)
    if m.any() and (Z[m].max() - Z[m].min()) < 0.10:
        tail_base_y = yb; break
    yb -= 0.015
assert tail_base_y is not None
tm = (Y < tail_base_y) & (Z > mr + 0.08)
tail_pts = []
ys = np.linspace(tail_base_y, Y[tm].min() + 0.01, 5)
for yq in ys:
    m = tm & (np.abs(Y - yq) < 0.02)
    tail_pts.append(Vector((X[m].mean(), yq, Z[m].mean())) if m.any() else None)
tip_i = int(np.argmin(np.where(tm, Y, 9)))
tail_pts[-1] = Vector((X[tip_i], Y[tip_i] + 0.01, Z[tip_i]))
tail_root = Vector((tail_pts[0].x, tail_base_y + 0.04, tail_pts[0].z - 0.01))
lap("tail base y %.3f tip %s" % (tail_base_y, tuple(round(v, 3) for v in tail_pts[-1])))

# ---- head ----
hm = Z > 0.40
nose_i = int(np.argmax(np.where(hm, Y, -9)))
nose = Vector(co[nose_i])
d_nose = np.sqrt((X - nose.x) ** 2 + (Y - nose.y) ** 2 + (Z - nose.z) ** 2)
sk = (d_nose < 0.17) & (Z > 0.50)
C = Vector((X[sk].mean(), Y[sk].mean(), Z[sk].mean()))
dvec = (nose - C); dvec.z *= 0.5; dvec.normalize()
occ = C - dvec * 0.07
# pricked ear: the highest point; its base just above the skull top away from it
ear_tip_i = int(np.argmax(Z)); ear_tip = Vector(co[ear_tip_i])
far = (np.hypot(X - ear_tip.x, Y - ear_tip.y) > 0.07) & (d_nose < 0.25) & (lum > 0.35)
skull_top = float(Z[far].max())
ear_R_base = Vector((0.6 * ear_tip.x + 0.4 * C.x, 0.6 * ear_tip.y + 0.4 * C.y, skull_top - 0.01))
ear_R_mid = (ear_R_base + ear_tip) * 0.5
# floppy ear: dark paint on the left of the head, away from the nose and eyes
dark = (lum < 0.33) & (Y > front_y - 0.12) & (Z > mf + 0.12) & (X < C.x - 0.02) & (d_nose > 0.09)
ids = np.nonzero(dark)[0]
assert len(ids) > 20, "no dark ear found"
zs = np.sort(Z[ids])
top_ids = ids[Z[ids] > zs[int(0.85 * len(zs))]]
bot_ids = ids[Z[ids] < zs[int(0.12 * len(zs))]]
ear_L_base = Vector((X[top_ids].mean(), Y[top_ids].mean(), Z[top_ids].mean()))
ear_L_tip = Vector((X[bot_ids].mean(), Y[bot_ids].mean(), Z[bot_ids].mean()))
mid_ids = ids[np.abs(Z[ids] - 0.5 * (ear_L_base.z + ear_L_tip.z)) < 0.02]
ear_L_mid = Vector((X[mid_ids].mean(), Y[mid_ids].mean(), Z[mid_ids].mean())) if len(mid_ids) else (ear_L_base + ear_L_tip) * 0.5
# the head joint: behind the midpoint of the two ear roots, halfway down to the nose
ear_mid = (ear_R_base + ear_L_base) * 0.5
occ = ear_mid - dvec * 0.035
occ.z = 0.5 * (ear_mid.z + nose.z) - 0.01
C = (occ + nose) * 0.5
# the jaw: the lowest point near the muzzle
mz = (d_nose < 0.09) & (Z > mf + 0.1)
chin_i = int(np.argmin(np.where(mz, Z, 9))); chin = Vector(co[chin_i])
tmj = C - dvec * 0.02 + Vector((0, 0, -0.045))
lap("head: nose %s skull %s ear tip %s skull top %.3f left ear %s -> %s (%d dark)" % (
    tuple(round(v, 3) for v in nose), tuple(round(v, 3) for v in C), tuple(round(v, 3) for v in ear_tip), skull_top,
    tuple(round(v, 3) for v in ear_L_base), tuple(round(v, 3) for v in ear_L_tip), len(ids)))

# ---- 2. skeleton ----
x0 = 0.25 * sum(l["paw"][0] for l in legs.values())
bk_h = back_at(rear_y); bk_m = back_at(0.5 * (rear_y + front_y)); bk_f = back_at(front_y - 0.04)
hipc = Vector((x0, rear_y + 0.02, 0.5 * (mr + bk_h) + 0.02))
midc = Vector((x0, 0.5 * (rear_y + front_y), 0.5 * (0.5 * (mf + mr) + bk_m) + 0.02))
# the head overhangs the front legs, so the shoulder line is taken from the mid back, not probed there
chestc = Vector((x0, front_y - 0.02, 0.5 * (mf + bk_m) + 0.03))
neckb = Vector((0.7 * x0 + 0.3 * occ.x, front_y + 0.02, bk_m - 0.05))
B = {}   # name -> (head, tail, parent)
B["hips"] = (hipc, midc, None)
B["spine"] = (midc, chestc, "hips")
B["chest"] = (chestc, neckb, "spine")
B["neck"] = (neckb, occ, "chest")
B["head"] = (occ, nose - dvec * 0.03, "neck")
B["jaw"] = (tmj, chin + (nose - chin) * 0.3, "head")
B["ear_R1"] = (ear_R_base, ear_R_mid, "head"); B["ear_R2"] = (ear_R_mid, ear_tip, "ear_R1")
B["ear_L1"] = (ear_L_base, ear_L_mid, "head"); B["ear_L2"] = (ear_L_mid, ear_L_tip, "ear_L1")
tp = [tail_root] + tail_pts[1:]
tp[0] = tail_root
for i in range(4):
    B["tail_%d" % (i + 1)] = (tp[i], tp[i + 1], "hips" if i == 0 else "tail_%d" % i)
for k, l in legs.items():
    s = k[1]
    top = col_at(l, l["merge"] - 0.01)
    toe = Vector((l["paw"][0], l["toe_y"] - 0.015, 0.012))
    if k[0] == "F":
        shoulder = Vector((0.75 * top.x + 0.25 * x0, top.y + 0.02, l["merge"] + 0.09))
        elbow = Vector((top.x, top.y - 0.01, l["merge"] - 0.005))
        wrist = col_at(l, 0.065)
        B["arm_" + s] = (shoulder, elbow, "chest"); B["forearm_" + s] = (elbow, wrist, "arm_" + s); B["fpaw_" + s] = (wrist, toe, "forearm_" + s)
    else:
        # hock: the most backward point of the column between 5 and 18 cm
        cands = [e for e in l["col"] if 0.05 <= e[0] <= 0.18]
        hk = min(cands, key=lambda e: e[3]) if cands else l["col"][len(l["col"]) // 2]
        hock = Vector((hk[1], hk[3] + 0.03, hk[0]))
        knee = Vector((top.x, top.y + 0.03, l["merge"] - 0.01))
        hip = Vector((0.75 * top.x + 0.25 * x0, top.y - 0.03, l["merge"] + 0.11))
        B["thigh_" + s] = (hip, knee, "hips"); B["shin_" + s] = (knee, hock, "thigh_" + s); B["hpaw_" + s] = (hock, toe, "shin_" + s)
arm_data = bpy.data.armatures.new("dog_rig")
arm = bpy.data.objects.new("dog_rig", arm_data)
bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode='EDIT')
eb = {}
for name in B:
    hd, tl, par = B[name]
    b = arm_data.edit_bones.new(name)
    b.head = hd; b.tail = tl
    dirv = (tl - hd).normalized()
    b.align_roll(Vector((0, 1, 0)) if abs(dirv.z) > 0.7 else Vector((0, 0, 1)))
    eb[name] = b
for name in B:
    par = B[name][2]
    if par: eb[name].parent = eb[par]; eb[name].use_connect = False
bpy.ops.object.mode_set(mode='OBJECT')
lap("skeleton: %d bones" % len(B))

# ---- 3. skin: automatic weights ----
bpy.ops.object.select_all(action='DESELECT')
obj.select_set(True); arm.select_set(True)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
lap("automatic weights done")
names = list(B.keys())
gi = {g.name: g.index for g in obj.vertex_groups}
def weights():
    W = np.zeros((N, len(names)))
    gidx = {g.index: names.index(g.name) for g in obj.vertex_groups if g.name in names}
    for v in me.vertices:
        for g in v.groups:
            if g.group in gidx: W[v.index, gidx[g.group]] = g.weight
    return W
W = weights()
unweighted = int((W.sum(1) < 1e-6).sum())
# truth labels
chains = {"tail": [n for n in names if n.startswith("tail")], "ear_R": ["ear_R1", "ear_R2"], "ear_L": ["ear_L1", "ear_L2"],
          "head": ["head", "jaw"], "trunk": ["hips", "spine", "chest"]}
for k in legs:
    s = k[1]
    chains["leg_" + k] = (["arm_" + s, "forearm_" + s, "fpaw_" + s] if k[0] == "F" else ["thigh_" + s, "shin_" + s, "hpaw_" + s])
label = np.array([""] * N, dtype=object)
for k, l in legs.items():
    for e in l["col"]:
        if e[0] > l["merge"] - 0.03: continue
        m = (np.abs(Z - e[0]) <= 0.0101) & (np.hypot(X - e[1], Y - e[2]) < 0.07)
        label[m] = "leg_" + k
label[(Y < tail_base_y - 0.03) & (Z > mr + 0.08)] = "tail"
label[(Z > skull_top + 0.015) & (np.hypot(X - ear_tip.x, Y - ear_tip.y) < 0.08)] = "ear_R"
ear_l_mask = dark & (Z < ear_L_base.z - 0.02)
# The left EYE is dark paint too. Until 4 Dec 09:00 its pupil was labelled "ear" and then "fixed" onto the
# ear bones, so the left eye slid with the floppy ear. The ear's paint lies within ~2.3 cm ahead of its root
# (90%); the pupil 5-7 cm ahead. Dark paint more than 4 cm ahead of the root is eye: it and everything within
# 2.2 cm of it is head.
_fw = Vector((dvec.x, dvec.y, 0)).normalized()
_ahead = (X - ear_L_base.x) * _fw.x + (Y - ear_L_base.y) * _fw.y
eye_dark = dark & (_ahead > 0.04)
ear_l_mask &= ~eye_dark
eye_mask = np.zeros(N, dtype=bool)
if eye_dark.any():
    ec = np.array([X[eye_dark].mean(), Y[eye_dark].mean(), Z[eye_dark].mean()])
    eye_mask = np.sqrt((X - ec[0]) ** 2 + (Y - ec[1]) ** 2 + (Z - ec[2]) ** 2) < 0.022
    lap("left eye paint: %d dark vertices at %s; %d vertices around it held on the head" % (
        int(eye_dark.sum()), tuple(round(float(v), 3) for v in ec), int(eye_mask.sum())))
skull_mask = (d_nose < 0.15) & (Z > mf + 0.15) & (label == "") & ~dark & (np.sqrt((X - C.x) ** 2 + (Y - C.y) ** 2 + (Z - C.z) ** 2) < 0.12)
label[skull_mask] = "head"
label[ear_l_mask] = "ear_L"
# Both eyes, as measured on the rigged dog by tools/hero/find_eyes.py (pupil clusters; THIS dog only, like
# the dark-ear finder), in Blender's frame. Everything within 2 cm of a pupil is held on the head.
EYES = [(-0.068, 0.387, 0.605), (-0.125, 0.353, 0.605)]
eye_mask = np.zeros(N, dtype=bool)
for ex, ey, ez in EYES:
    eye_mask |= np.sqrt((X - ex) ** 2 + (Y - ey) ** 2 + (Z - ez) ** 2) < 0.02
lap("eyes: %d vertices within 2 cm of the two pupils held on the head" % int(eye_mask.sum()))
label[eye_mask] = "head"
trunk = (label == "") & (Y > rear_y + 0.05) & (Y < front_y - 0.06) & (Z > max(mf, mr) + 0.05)
label[trunk] = "trunk"
def count_wrong(W):
    dom = np.argmax(W, 1); none = W.sum(1) < 1e-6
    out = {}; tot = 0; wrong_ids = []
    for part, bl in chains.items():
        ok = np.isin(dom, [names.index(b) for b in bl])
        m = label == part
        bad = m & (~ok | none)
        out[part] = [int(m.sum()), int(bad.sum())]
        tot += int(bad.sum()); wrong_ids.extend(np.nonzero(bad)[0].tolist())
        if bad.any():
            which = {}
            for i in np.nonzero(bad)[0]:
                nm = "none" if none[i] else names[dom[i]]
                which[nm] = which.get(nm, 0) + 1
            out[part].append(dict(sorted(which.items(), key=lambda kv: -kv[1])[:4]))
    return tot, out, wrong_ids
wrong0, by0, wrong_ids = count_wrong(W)
lap("auto weights: %d unweighted, %d of %d labelled vertices on the wrong part" % (unweighted, wrong0, int((label != '').sum())))
# ---- distance fix for wrong and unweighted vertices (restricted to the right part) ----
seg = {n: (Vector(B[n][0]), Vector(B[n][1])) for n in names}
def seg_d(p, a, b):
    ab = b - a; t = max(0.0, min(1.0, (p - a).dot(ab) / max(1e-9, ab.dot(ab))))
    return (a + ab * t - p).length
fix_ids = set(wrong_ids) | set(np.nonzero(W.sum(1) < 1e-6)[0].tolist())
for i in fix_ids:
    p = Vector(co[i])
    allowed = chains[label[i]] if label[i] else names
    ds = sorted((seg_d(p, *seg[n]), n) for n in allowed)[:2]
    ws = [1.0 / (d + 0.005) ** 4 for d, _ in ds]; s = sum(ws)
    for g in obj.vertex_groups:
        g.remove([int(i)])
    for (d, n), wv in zip(ds, ws):
        obj.vertex_groups[n].add([int(i)], wv / s, 'REPLACE')
# the eyes ride on the head bone alone (no ear, no neck): an eye that slides reads as a broken face
for i in np.nonzero(eye_mask)[0].tolist():
    for g in obj.vertex_groups:
        g.remove([int(i)])
    obj.vertex_groups["head"].add([int(i)], 1.0, 'REPLACE')
W = weights()
wrong1, by1, _ = count_wrong(W)
lap("after distance fix: %d wrong" % wrong1)
# limit to 4 influences and normalise (what the game uses)
bpy.context.view_layer.objects.active = obj
bpy.ops.object.mode_set(mode='WEIGHT_PAINT')
# optional: smooth the weights of the hip and shoulder groups (RIG_SMOOTH=<repeats>), the usual scripted
# remedy for joints that fold flat; the labelled parts are re-checked after it
import os
SMOOTH = int(os.environ.get("RIG_SMOOTH", "0"))
if SMOOTH > 0:
    for gname in ["hips", "thigh_L", "thigh_R", "shin_L", "shin_R", "spine", "chest", "arm_L", "arm_R"]:
        obj.vertex_groups.active_index = obj.vertex_groups[gname].index
        bpy.ops.object.vertex_group_smooth(group_select_mode='ACTIVE', factor=0.5, repeat=SMOOTH, expand=0.2)
    rep["smooth_repeats"] = SMOOTH
bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL', limit=4)
bpy.ops.object.vertex_group_normalize_all(group_select_mode='ALL', lock_active=False)
bpy.ops.object.mode_set(mode='OBJECT')
if SMOOTH > 0:
    wrong2, by2, _ = count_wrong(weights())
    rep["wrong_after_smooth"] = wrong2; rep["wrong_by_part_after_smooth"] = by2
    lap("after smoothing (%d repeats): %d wrong" % (SMOOTH, wrong2))
# ---- 4. export ----
bpy.ops.object.select_all(action='DESELECT')
obj.select_set(True); arm.select_set(True)
bpy.ops.export_scene.gltf(filepath=out_glb, export_format='GLB', use_selection=True, export_yup=True,
                          export_apply=False, export_animations=False, export_materials='NONE',
                          export_texcoords=True, export_normals=True, export_skins=True)
lap("exported")
# ---- 5. a low-detail copy for the SHADOW only (same armature, so the same bones): the dog's shadow pass
# drew the full 10,000 triangles; a quarter is enough for a shadow on the floor ----
shadow_glb = out_glb[:-4] + "_shadow.glb"
bpy.ops.object.select_all(action='DESELECT')
obj.select_set(True); bpy.context.view_layer.objects.active = obj
bpy.ops.object.duplicate()
sh = bpy.context.active_object
sh.name = "dog_shadow"
dm = sh.modifiers.new("decimate", 'DECIMATE')
dm.ratio = float(os.environ.get("RIG_SHADOW_RATIO", "0.25"))
bpy.ops.object.modifier_move_to_index(modifier=dm.name, index=0)
bpy.ops.object.modifier_apply(modifier=dm.name)
bpy.ops.object.select_all(action='DESELECT')
sh.select_set(True); arm.select_set(True)
bpy.ops.export_scene.gltf(filepath=shadow_glb, export_format='GLB', use_selection=True, export_yup=True,
                          export_apply=False, export_animations=False, export_materials='NONE',
                          export_texcoords=False, export_normals=True, export_skins=True)
lap("shadow copy: %d triangles -> %s" % (sum(len(p.vertices) - 2 for p in sh.data.polygons), shadow_glb))
rep.update({"unweighted_after_auto": unweighted, "labelled": int((label != '').sum()),
            "wrong_after_auto": wrong0, "wrong_by_part_after_auto": by0,
            "wrong_after_fix": wrong1, "wrong_by_part_after_fix": by1, "fixed": len(fix_ids),
            "legs": {k: {"merge": l["merge"], "paw": [float(l["paw"][0]), float(l["paw"][1])]} for k, l in legs.items()},
            "tail_base_y": tail_base_y, "skull_top": skull_top, "dark_ear_verts": int(len(ids)),
            "head_dir_yaw_deg": math.degrees(math.atan2(dvec.x, dvec.y)),
            "tail_dir_yaw_deg": math.degrees(math.atan2((tp[-1] - tp[0]).x, -(tp[-1] - tp[0]).y)),
            "bones": {n: {"head": [round(v, 4) for v in B[n][0]], "tail": [round(v, 4) for v in B[n][1]], "parent": B[n][2]} for n in names},
            "labels": {k: int((label == k).sum()) for k in chains}})
json.dump(rep, open(out_rep, "w"), indent=1)
print("RIG", json.dumps({k: rep[k] for k in ["unweighted_after_auto", "labelled", "wrong_after_auto", "wrong_after_fix", "fixed", "head_dir_yaw_deg", "tail_dir_yaw_deg"]}))
print("RIG-BYPART", json.dumps(by0))
