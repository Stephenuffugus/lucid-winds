"""The CAST lane's quick look (no browser): draws posed cast figures from a dump
made by game/cast/test/cast_dump.tscn (test/cast-look.sh runs both). A plain
z-buffer in numpy, a sun like the game's (Lambert + sky), vertex colours read
as sRGB like the game's material. Rough, but true to shape, colour and
silhouette. Adapted from the dog lane's tools/dog-look.py (not changed).

Usage: python3 test/cast-look.py DUMP OUT.png "pose[+pose...]:view[:label]" ...
views: front, behind, profile, q34, q34b, top, face, chase2, chase6 (the
player's chase camera, 844 x 390, the figure 2 or 6 m ahead of the lens),
above (above and behind, close: the chase camera passing someone)."""
import sys, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont

def look_at(eye, tgt):
    f = np.array(tgt, float) - np.array(eye, float)
    f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r)
    u = np.cross(r, f)
    return np.array([r, u, -f]), np.array(eye, float)

def s2l(c): return np.power(np.clip(c, 0, 1), 2.2)
def l2s(c): return np.power(np.clip(c, 0, 1), 1 / 2.2)

SUN = np.array([0.35, 0.8, 0.45]); SUN /= np.linalg.norm(SUN)

def gather(poses, names, spacing):
    P, N, C, I = [], [], [], []
    n = len(names); base = 0; hmax = 0
    for k, nm in enumerate(names):
        p = poses[nm]
        v = np.array(p["v"], np.float32).reshape(-1, 3).copy()
        v[:, 0] += (k - (n - 1) / 2) * spacing
        P.append(v); N.append(np.array(p["n"], np.float32).reshape(-1, 3))
        C.append(s2l(np.array(p["c"], np.float32).reshape(-1, 3)))
        I.append(np.array(p["i"], np.int64).reshape(-1, 3) + base)
        base += len(v); hmax = max(hmax, p.get("h", 0.4))
    return np.concatenate(P), np.concatenate(N), np.concatenate(C), np.concatenate(I), hmax

def render(poses, spec_names, view, ss=2):
    h0 = max(poses[n].get("h", 0.4) for n in spec_names)
    spacing = h0 * (0.95 if h0 < 1 else 0.5)
    P, N, C, I, h = gather(poses, spec_names, spacing)
    span = max(1.0, len(spec_names) * spacing / h / 1.3)
    ground, sky = (0.70, 0.70, 0.68), (0.72, 0.82, 0.92)
    W, H, fov = 420, 420, 30.0
    tgt = [0, h * 0.5, 0]
    d = h * 3.6 * span
    if view == "front": eye = [0, h * 0.6, -d]
    elif view == "behind": eye = [0, h * 0.75, d]
    elif view == "profile": eye = [-d, h * 0.55, 0]
    elif view == "q34": eye = [-d * 0.7, h * 0.7, -d * 0.7]
    elif view == "q34b": eye = [d * 0.7, h * 0.85, d * 0.7]
    elif view == "top": eye = [0.01, d * 1.1, d * 0.15]; tgt = [0, 0, 0]
    elif view == "face":
        eye = [0, h * 0.95, -h * 2.4]; tgt = [0, h * 0.86, -h * 0.4]; fov = 24
    elif view in ("chase2", "chase6"):
        W, H, fov = 844, 390, 58.0
        dist = 2.0 if view == "chase2" else 6.0
        p = math.radians(9)
        eye = [0, 0.79, dist]; tgt = [0, 0.79 - math.sin(p) * 3, dist - math.cos(p) * 3]
    elif view in ("chase2f", "chase6f"):
        # the chase lens from the figures' front (they face -z): as if they face the dog and the camera
        W, H, fov = 844, 390, 58.0
        dist = 2.0 if view == "chase2f" else 6.0
        p = math.radians(9)
        eye = [0, 0.79, -dist]; tgt = [0, 0.79 - math.sin(p) * 3, -dist + math.cos(p) * 3]
    elif view == "two":
        # the DOG lane's frame_two for her and a dog 0.75 m in front (follow_cam.gd _two_place):
        # from the side of their line, 2.3 m out, 0.3 m over the aim (the lower of the two + 0.7)
        W, H, fov = 844, 390, 55.0
        eye = [2.3, 1.0, -0.375]; tgt = [0, 0.7, -0.375]
    elif view == "above":
        W, H, fov = 844, 390, 58.0
        eye = [0.7, 0.85, 1.6]; tgt = [0.15, 0.2, -0.4]
    R, E = look_at(eye, tgt)
    WW, HH = W * ss, H * ss
    t = math.tan(math.radians(fov) / 2); asp = WW / HH
    img = np.zeros((HH, WW, 3), np.float32)
    ys = (0.5 - (np.arange(HH) + 0.5) / HH) * 2 * t
    xs = ((np.arange(WW) + 0.5) / WW - 0.5) * 2 * t * asp
    fwd, up = -R[2], R[1]
    dirs = fwd[None, None, :] + xs[None, :, None] * R[0][None, None, :] + ys[:, None, None] * up[None, None, :]
    with np.errstate(divide="ignore", invalid="ignore"):
        tt = -E[1] / dirs[..., 1]
    hit = (tt > 0) & np.isfinite(tt)
    img[:] = s2l(np.array(sky, np.float32))
    img[hit] = s2l(np.array(ground, np.float32))
    gp = E[None, None, :] + dirs * np.where(hit, tt, 0)[..., None]
    # the shadow: cast points on y = 0 in a 1.5 cm grid
    cast = P - np.outer(P[:, 1] / SUN[1], SUN)
    cell = 0.015; gx0 = cast[:, 0].min() - 0.3; gz0 = cast[:, 2].min() - 0.3
    nx = int((cast[:, 0].max() + 0.3 - gx0) / cell) + 1; nz = int((cast[:, 2].max() + 0.3 - gz0) / cell) + 1
    occ = np.zeros((nz, nx), bool)
    occ[((cast[:, 2] - gz0) / cell).astype(int), ((cast[:, 0] - gx0) / cell).astype(int)] = True
    o2 = occ.copy()
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            o2 |= np.roll(np.roll(occ, dy, 0), dx, 1)
    gx = ((gp[..., 0] - gx0) / cell).astype(int); gz = ((gp[..., 2] - gz0) / cell).astype(int)
    inb = hit & (gx >= 0) & (gx < nx) & (gz >= 0) & (gz < nz)
    sh = np.zeros((HH, WW), bool); sh[inb] = o2[gz[inb], gx[inb]]
    img[sh] *= 0.55
    zb = np.full((HH, WW), np.inf, np.float32)
    cam = (P - E) @ R.T
    z = -cam[:, 2]
    sx = (cam[:, 0] / (z * t * asp) * 0.5 + 0.5) * WW
    sy = (0.5 - cam[:, 1] / (z * t) * 0.5) * HH
    lam = np.clip(N @ SUN, 0, 1)
    vd = E[None, :] - P; vd /= np.linalg.norm(vd, axis=1)[:, None]
    rim = np.power(1 - np.clip(np.sum(N * vd, 1), 0, 1), 3) * 0.14
    lit = C * (0.42 + 0.12 * N[:, 1] + 0.85 * lam)[:, None] + rim[:, None] * 0.5
    for a, b, c in I:
        if z[a] <= 0.02 or z[b] <= 0.02 or z[c] <= 0.02: continue
        x0 = int(max(0, math.floor(min(sx[a], sx[b], sx[c])))); x1 = int(min(WW - 1, math.ceil(max(sx[a], sx[b], sx[c]))))
        y0 = int(max(0, math.floor(min(sy[a], sy[b], sy[c])))); y1 = int(min(HH - 1, math.ceil(max(sy[a], sy[b], sy[c]))))
        if x1 < x0 or y1 < y0: continue
        den = (sy[b] - sy[c]) * (sx[a] - sx[c]) + (sx[c] - sx[b]) * (sy[a] - sy[c])
        if abs(den) < 1e-9: continue
        px = np.arange(x0, x1 + 1) + 0.5; py = np.arange(y0, y1 + 1)[:, None] + 0.5
        w0 = ((sy[b] - sy[c]) * (px - sx[c]) + (sx[c] - sx[b]) * (py - sy[c])) / den
        w1 = ((sy[c] - sy[a]) * (px - sx[c]) + (sx[a] - sx[c]) * (py - sy[c])) / den
        w2 = 1 - w0 - w1
        m = (w0 >= -1e-4) & (w1 >= -1e-4) & (w2 >= -1e-4)
        if not m.any(): continue
        zz = w0 * z[a] + w1 * z[b] + w2 * z[c]
        sub = zb[y0:y1 + 1, x0:x1 + 1]
        m &= zz < sub
        if not m.any(): continue
        sub[m] = zz[m]
        col = w0[..., None] * lit[a] + w1[..., None] * lit[b] + w2[..., None] * lit[c]
        img[y0:y1 + 1, x0:x1 + 1][m] = col[m]
    out = Image.fromarray((l2s(img) * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS)
    return out

def main():
    d = json.load(open(sys.argv[1]))
    poses = {p["name"]: p for p in d["poses"]}
    tiles = []
    for spec in sys.argv[3:]:
        parts = spec.split(":")
        names = parts[0].split("+")
        label = parts[2] if len(parts) > 2 else parts[0] + " " + parts[1]
        tiles.append((render(poses, names, parts[1]), label))
    tw = max(t[0].size[0] for t in tiles); th = max(t[0].size[1] for t in tiles)
    cols = int(sys.argv[0] and 0) or (2 if tw > 600 else 4)
    cols = min(cols, len(tiles))
    rows = (len(tiles) + cols - 1) // cols
    pad, lab = 4, 18
    sheet = Image.new("RGB", (cols * (tw + pad) + pad, rows * (th + lab + pad) + pad), (27, 22, 18))
    dr = ImageDraw.Draw(sheet)
    try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
    except OSError: font = ImageFont.load_default()
    for k, (im, label) in enumerate(tiles):
        x = pad + (k % cols) * (tw + pad); y = pad + (k // cols) * (th + lab + pad)
        dr.text((x + 2, y + 1), label, fill=(239, 227, 207), font=font)
        sheet.paste(im, (x, y + lab))
    sheet.save(sys.argv[2])
    first = d["poses"][0]
    print(sys.argv[2], sheet.size, "tris", first.get("tris"), first.get("tri_log", ""))

if __name__ == "__main__":
    main()
