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
print('islands before', len(np.unique(root)), 'cut points', len(seen))
# the scraps: a face that was cut loose goes back to the neighbour that sees it best, and each island is then laid flat again along its own mean direction
A, B, C = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; N = np.cross(B - A, C - A); area = np.linalg.norm(N, axis=1) + 1e-12; U = N / area[:, None]
edge = {}; near = [[] for _ in range(nt)]
for t in range(nt):
    for k in range(3):
        e = tuple(sorted((int(F[t, k]), int(F[t, (k + 1) % 3]))))
        if e in edge: near[t].append(edge[e]); near[edge[e]].append(t)
        else: edge[e] = t
def mean():
    M = np.zeros((nt, 3)); np.add.at(M, root, N); return M / (np.linalg.norm(M, axis=1)[:, None] + 1e-12)
def split():   # an island is one connected piece
    global root; new = np.full(nt, -1)
    for t in range(nt):
        if new[t] >= 0: continue
        new[t] = t; todo = [t]
        while todo:
            q = todo.pop()
            for o in near[q]:
                if new[o] < 0 and root[o] == root[q]: new[o] = t; todo.append(o)
    root = new
split()
for turn in range(40):
    M = mean(); n = np.bincount(root, minlength=nt); big = np.bincount(root, weights=area, minlength=nt); moved = 0; lim = .3 if turn < 24 else .12
    for t in np.argsort(big[root], kind='stable'):
        me_ = root[t]; best, at = (np.dot(U[t], M[me_]) + (.25 if n[me_] > 12 else -.8 if n[me_] < 5 else 0)), me_
        for o in near[t]:
            r = root[o]
            if r == me_ or big[r] < big[me_] * .6: continue
            d = np.dot(U[t], M[r])
            if d > lim and d > best: best, at = d, r
        if at != me_: root[t] = at; moved += 1
    split()
    if not moved: break
M = mean()
for r in np.unique(root):
    m = root == r; z = M[r]; x = np.cross(z, [0, 1, 0] if abs(z[1]) < .9 else [1, 0, 0]); x /= np.linalg.norm(x); y = np.cross(z, x); q = P[F[m]]; uv[m] = np.stack([q @ x, q @ y], -1)
flat = np.abs((uv[:, 1, 0] - uv[:, 0, 0]) * (uv[:, 2, 1] - uv[:, 0, 1]) - (uv[:, 1, 1] - uv[:, 0, 1]) * (uv[:, 2, 0] - uv[:, 0, 0])); print('squeezed faces', int((flat < area * .12).sum()), 'of', nt)
for r in np.unique(root):
    m = root == r; c = uv[m].reshape(-1, 2).mean(0); uv[m] = (uv[m] - c) * D[m].mean() + c + r * 0
uv = (uv - uv.reshape(-1, 2).min(0)) / np.ptp(uv.reshape(-1, 2), axis=0).max(); me.uv_layers[0].data.foreach_set('uv', uv.astype(np.float32).reshape(-1))
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
bpy.context.scene.tool_settings.use_uv_select_sync = True
bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=.0025)
bpy.ops.object.mode_set(mode='OBJECT'); uv = np.zeros(nt * 6, np.float32); me.uv_layers[0].data.foreach_get('uv', uv)
np.clip(uv, 0, 1).astype(np.float32).tofile(dst); print('islands', len(np.unique(root)))
