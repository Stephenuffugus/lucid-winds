# Fill the black gaps between the texture's islands with the colour of the nearest island
# ("edge padding"), so mipmaps do not pull black into the fur at a distance.
# blender --background --python pad_texture.py -- <in.png> <out.png> [rounds]
# A pixel counts as painted when it is not near-black. Each round, every unpainted pixel that
# touches painted ones takes their average. Blender's bundled numpy; no rendering.
import bpy, sys, time
import numpy as np
argv = sys.argv[sys.argv.index('--') + 1:]
src, dst = argv[0], argv[1]
rounds = int(argv[2]) if len(argv) > 2 else 24
t0 = time.time()
img = bpy.data.images.load(src)
w, h = img.size
px = np.empty(w * h * 4, 'f'); img.pixels.foreach_get(px); px = px.reshape(h, w, 4)
rgb = px[:, :, :3].copy()
filled = (rgb.max(2) > 0.035)
start = int(filled.sum())
for r in range(rounds):
    acc = np.zeros_like(rgb); cnt = np.zeros((h, w), 'f')
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dx == 0 and dy == 0: continue
            sf = np.roll(np.roll(filled, dy, 0), dx, 1)
            sc = np.roll(np.roll(rgb, dy, 0), dx, 1)
            acc += sc * sf[:, :, None]; cnt += sf
    grow = (~filled) & (cnt > 0)
    if not grow.any(): break
    rgb[grow] = acc[grow] / cnt[grow][:, None]
    filled = filled | grow
out = np.concatenate([rgb, np.ones((h, w, 1), 'f')], 2).ravel()
img2 = bpy.data.images.new("padded", w, h, alpha=False)
img2.pixels.foreach_set(out)
img2.filepath_raw = dst; img2.file_format = 'PNG'
img2.save()
print("PAD painted %.1f%% -> %.1f%% of pixels in %d rounds, %.1f s" % (100.0 * start / (w * h), 100.0 * filled.sum() / (w * h), r + 1, time.time() - t0))
