"""The KINDS lane, step 3: every kind from BEHIND as the player sees a dog 8 m ahead (the
chase camera's lens height, 0.8 m, FOV 58 at 844 x 390), in colour and as black silhouettes,
and how alike every two silhouettes are (IoU, aligned at the paws; raw and scaled to one height).
Usage: python3 test/kinds-behind.py DUMP.json OUT_PREFIX   (DUMP from test/kinds-dump.sh, keys "<id>:<pose>")"""
import sys, json, math, importlib.util, os
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("kl", os.path.join(HERE, "kinds-look.py"))
kl = importlib.util.module_from_spec(spec); spec.loader.exec_module(kl)

M = kl.load(sys.argv[1]); out = sys.argv[2]
ids = sorted({k.split(":")[0] for k in M}, key=lambda x: list(dict.fromkeys(k.split(":")[0] for k in M)).index(x))
EYE_H, DIST = 0.8, 8.0
def view(mesh, sil=False, zoom=1.0, W=844, H=390, pose_x=0.0):
    # the dog 8 m ahead, from behind (she faces -z; the lens is behind her on +z), aimed as the chase camera aims
    fov = 2 * math.degrees(math.atan(math.tan(math.radians(58) / 2) / zoom))
    return kl.draw([(mesh, (pose_x, 0, 0), 0.0)], eye=(0, EYE_H, DIST), tgt=(0, 0.42, 0), fov=fov, W=W, H=H, silhouette=sil)
masks = {}; crops = {}; sils = {}
for k in ids:
    m = M[k + ":stand"]
    big = view(m, True, zoom=5.5, W=400, H=400)
    a = kl.mask(big)
    masks[k] = a
    sils[k] = big
    crops[k] = view(m, False, zoom=5.5, W=400, H=400)
def align(a, scale_to=None):
    ys, xs = np.nonzero(a)
    if len(ys) == 0: return np.zeros((200, 200), bool)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    sub = a[y0:y1 + 1, x0:x1 + 1]
    h, w = sub.shape
    im = Image.fromarray((sub * 255).astype(np.uint8))
    if scale_to:
        f = scale_to / h; im = im.resize((max(1, int(w * f)), scale_to)); h, w = scale_to, max(1, int(w * f))
    canvas = np.zeros((400, 400), bool)
    arr = np.asarray(im) > 127
    cy, cx = 380 - arr.shape[0], 200 - arr.shape[1] // 2
    canvas[max(0, cy):cy + arr.shape[0], max(0, cx):cx + arr.shape[1]] = arr[:400 - max(0, cy), :400 - max(0, cx)]
    return canvas
def iou(a, b):
    return float((a & b).sum()) / max(1, float((a | b).sum()))
raw = {k: align(masks[k]) for k in ids}
nrm = {k: align(masks[k], 300) for k in ids}
pairs = []
for i, a in enumerate(ids):
    for b in ids[i + 1:]:
        pairs.append((a, b, round(iou(raw[a], raw[b]), 3), round(iou(nrm[a], nrm[b]), 3)))
pairs.sort(key=lambda p: -p[3])
json.dump({"pairs": pairs, "heights_px_at_zoom5_5": {k: int(np.ptp(np.nonzero(masks[k])[0]) + 1) if masks[k].any() else 0 for k in ids}}, open(out + "-pairs.json", "w"), indent=0)
# sheet: colour row and silhouette row, every kind, then the true 8 m frame of three
cols = 9; cw, ch = 200, 200
rows = math.ceil(len(ids) / cols)
sheet = Image.new("RGB", (cols * cw, rows * ch * 2 + 26), (24, 24, 24))
d = ImageDraw.Draw(sheet)
d.text((6, 6), "every kind from BEHIND at 8 m, the chase lens height (crop, x5.5), colour and silhouette", fill=(240, 230, 210))
for n, k in enumerate(ids):
    x, y = (n % cols) * cw, (n // cols) * ch * 2 + 26
    sheet.paste(crops[k].resize((cw, ch)), (x, y))
    sheet.paste(sils[k].resize((cw, ch)), (x, y + ch))
    ImageDraw.Draw(sheet).text((x + 4, y + 4), k, fill=(0, 0, 0))
sheet.save(out + "-behind.png")
# told apart: every two differ in size (raw IoU under 0.75) or in shape (scaled to one height, IoU under 0.86)
bad = [p for p in pairs if p[2] >= 0.75 and p[3] >= 0.86]
print("pairs that cannot be told apart:", bad if bad else "none")
print("most alike (raw IoU, height-normalised IoU):")
for p in pairs[:10]:
    print(" ", p)
sys.exit(1 if bad else 0)
