# Lays the light mesh out flat for the bake. Run by make.mjs inside Blender: lay.py mesh.bin uv.bin size
import bpy, sys, math, numpy as np
src, dst, size = sys.argv[sys.argv.index('--') + 1:]
raw = open(src, 'rb').read(); nv, nt = np.frombuffer(raw, np.uint32, 2); o = 8
P = np.frombuffer(raw, np.float32, nv * 3, o).reshape(-1, 3); o += nv * 12
F = np.frombuffer(raw, np.uint32, nt * 3, o).reshape(-1, 3); o += nt * 12
D = np.frombuffer(raw, np.float32, nt, o); o += nt * 4
bpy.ops.wm.read_factory_settings(use_empty=True)
me = bpy.data.meshes.new('m'); me.from_pydata(P.tolist(), [], F.tolist()); me.update(); me.uv_layers.new(name='uv')
ob = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(70), margin_method='FRACTION', island_margin=.002, area_weight=.3, correct_aspect=False, scale_to_bounds=False)
bpy.ops.object.mode_set(mode='OBJECT')
# each island grows or shrinks by how closely it is looked at
uv = np.zeros(nt * 6, np.float32); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 3, 2)
par = list(range(nt))
def find(a):
    while par[a] != a: par[a] = par[par[a]]; a = par[a]
    return a
seen = {}
for t in range(nt):
    for k in range(3):
        key = (int(F[t, k]), int(round(uv[t, k, 0] * 40000)), int(round(uv[t, k, 1] * 40000)))
        if key in seen: par[find(t)] = find(seen[key])
        else: seen[key] = t
root = np.array([find(t) for t in range(nt)])
for r in np.unique(root):
    m = root == r; c = uv[m].reshape(-1, 2).mean(0); uv[m] = (uv[m] - c) * D[m].mean() + c + r * 0
me.uv_layers[0].data.foreach_set('uv', uv.reshape(-1))
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
bpy.context.scene.tool_settings.use_uv_select_sync = True
bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=.0025)
bpy.ops.object.mode_set(mode='OBJECT'); uv = np.zeros(nt * 6, np.float32); me.uv_layers[0].data.foreach_get('uv', uv)
np.clip(uv, 0, 1).astype(np.float32).tofile(dst); print('islands', len(np.unique(root)))
