# Takes a very fine mesh of each part down to its share of triangles, keeping the edges that make the outline. Run by make.mjs inside Blender: thin.py in.bin out.bin
import bpy, sys, numpy as np
src, dst = sys.argv[sys.argv.index('--') + 1:]
raw = open(src, 'rb').read(); n = int(np.frombuffer(raw, np.uint32, 1)[0]); o = 4; out = [np.array([n], np.uint32).tobytes()]
bpy.ops.wm.read_factory_settings(use_empty=True)
for i in range(n):
    nv, nt, want = np.frombuffer(raw, np.uint32, 3, o); o += 12; nv = int(nv); nt = int(nt)
    P = np.frombuffer(raw, np.float32, nv * 3, o).reshape(-1, 3); o += nv * 12
    F = np.frombuffer(raw, np.uint32, nt * 3, o).reshape(-1, 3); o += nt * 12
    me = bpy.data.meshes.new('m'); me.from_pydata(P.tolist(), [], F.tolist()); me.update(); ob = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(ob)
    if want < nt: m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = float(want) / nt; m.use_collapse_triangulate = True
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); ev.calc_loop_triangles()
    p = np.zeros(len(ev.vertices) * 3, np.float32); ev.vertices.foreach_get('co', p); f = np.zeros(len(ev.loop_triangles) * 3, np.int32); ev.loop_triangles.foreach_get('vertices', f)
    out += [np.array([len(p) // 3, len(f) // 3], np.uint32).tobytes(), p.tobytes(), f.astype(np.uint32).tobytes()]; bpy.data.objects.remove(ob)
open(dst, 'wb').write(b''.join(out))
