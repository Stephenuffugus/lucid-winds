"""The dog lane's quick look (no browser): draws the posed dog of shapes from a
dump made by game/test/dog_dump.tscn (tools/dog-look.sh runs both). A plain
z-buffer in numpy, the sun as Godot's (Lambert + ambient), vertex colours read
as sRGB like the game's material. Rough, but true to shape, colour and
silhouette: good enough to judge a change before a real browser picture.

Usage: python3 tools/dog-look.py DUMP OUT.png "pose:view[:label]" ...
views: chase (844 x 390, the real chase camera, street ground), chase_g (same,
garden ground), chasez (the chase camera cropped round the dog, x2), behind,
front, profile, q34 (three quarters), q34b (three quarters from behind), top,
lowb (low and close behind: the worst angle)"""
import sys, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont

def look_at(eye, tgt):
    f = np.array(tgt, float) - np.array(eye, float)
    f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r)
    u = np.cross(r, f)
    return np.array([r, u, -f]), np.array(eye, float)

def srgb2lin(c):
    return np.power(np.clip(c, 0, 1), 2.2)

def lin2srgb(c):
    return np.power(np.clip(c, 0, 1), 1 / 2.2)

def dilate(a, r):
    out = a.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dx * dx + dy * dy <= r * r:
                out |= np.roll(np.roll(a, dy, 0), dx, 1)
    return out

SUN = np.array([0.35, 0.8, 0.45]); SUN /= np.linalg.norm(SUN)

def render(d, pose, view, ss=2):
    P = np.array(pose["v"], np.float32).reshape(-1, 3)
    N = np.array(pose["n"], np.float32).reshape(-1, 3)
    C = srgb2lin(np.array(d["c"], np.float32).reshape(-1, 3))
    I = np.array(d["i"], np.int64).reshape(-1, 3)
    if "table" in pose:
        # a plain block for the edge she puts her paws on: [height, edge z, depth]
        th, ez, dep = pose["table"]
        bv = []
        for x in (-0.5, 0.5):
            for y in (0.0, th):
                for z in (ez, ez - dep):
                    bv.append([x, y, z])
        faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        tv, tn, ti = [], [], []
        for f in faces:
            a, b, c, d2 = [np.array(bv[k], float) for k in f]
            nn = np.cross(b - a, c - a); nn /= np.linalg.norm(nn)
            ctr = np.mean([a, b, c, d2], 0)
            if np.dot(nn, ctr - np.array([0, th / 2, ez - dep / 2])) < 0:
                nn = -nn
            base = len(tv)
            tv += [a, b, c, d2]; tn += [nn] * 4
            ti += [[base, base + 1, base + 2], [base, base + 2, base + 3]]
        pose = dict(pose)
        pose.setdefault("extra", [])
        pose["extra"] = pose["extra"] + [{"v": np.array(tv).ravel().tolist(), "n": np.array(tn).ravel().tolist(),
            "c": [0.55, 0.38, 0.22] * len(tv), "i": np.array(ti).ravel().tolist()}]
    for ex in pose.get("extra", []):
        b = len(P)
        P = np.concatenate([P, np.array(ex["v"], np.float32).reshape(-1, 3)])
        N = np.concatenate([N, np.array(ex["n"], np.float32).reshape(-1, 3)])
        C = np.concatenate([C, srgb2lin(np.array(ex["c"], np.float32).reshape(-1, 3))])
        I = np.concatenate([I, np.array(ex["i"], np.int64).reshape(-1, 3) + b])
    ground = (0.74, 0.74, 0.72)
    sky = (0.72, 0.82, 0.92)
    W, H, fov = 420, 420, 34.0
    tgt = [0, 0.34, 0.05]
    if view in ("chase", "chase_g", "chasez", "chasez_g"):
        W, H, fov = 844, 390, 58.0
        p = math.radians(9)
        eye = [0, 0.48 + math.sin(p) * 2.0, math.cos(p) * 2.0]
        tgt = [0, 0.48, 0]
        if view.endswith("_g"):
            ground = (0.36, 0.55, 0.27)
    elif view == "chase_sprint":
        W, H, fov = 844, 390, 64.0
        p = math.radians(9)
        eye = [0, 0.5 + math.sin(p) * 2.15, math.cos(p) * 2.15]
        tgt = [0, 0.5, 0]
    elif view.startswith("bk") or view.startswith("fr"):
        # step 10: straight behind (bk) or in front (fr) at a distance, at the chase lens's
        # height (0.48 m pivot, 9 degrees down): bk2.0 is the player's view, phone size
        d = float(view[2:])
        W, H, fov = 300, 300, 58.0 if d >= 1.5 else 40.0
        sgn = 1.0 if view.startswith("bk") else -1.0
        p = math.radians(9)
        eye = [0.0, 0.48 + math.sin(p) * d, sgn * math.cos(p) * d]
        tgt = [0, 0.48, 0]
    elif view == "behind":
        eye = [0.0, 0.75, 2.2]
    elif view == "lowb":
        # the worst angle on purpose: low and close behind, a little to one side
        eye = [0.28, 0.3, 1.05]; tgt = [0, 0.4, 0.0]; fov = 46
    elif view == "front":
        eye = [0.0, 0.6, -2.2]; tgt = [0, 0.4, -0.1]
    elif view == "face":
        eye = [0.0, 0.62, -1.25]; tgt = [0, 0.55, -0.3]; fov = 26
    elif view == "profile":
        eye = [-2.4, 0.5, 0.0]
    elif view == "headside":
        eye = [-1.3, 0.62, -0.32]; tgt = [0, 0.55, -0.34]; fov = 24
    elif view == "head34":
        eye = [-0.85, 0.66, -1.0]; tgt = [0, 0.55, -0.32]; fov = 26
    elif view == "q34":
        eye = [-1.6, 0.65, -1.6]; tgt = [0, 0.4, -0.05]
    elif view == "q34b":
        eye = [1.5, 0.75, 1.6]
    elif view == "top":
        eye = [0.01, 2.6, 0.3]; tgt = [0, 0.3, 0.0]
    R, E = look_at(eye, tgt)
    WW, HH = W * ss, H * ss
    img = np.zeros((HH, WW, 3), np.float32)
    # sky above the horizon, ground below (the horizon of a flat floor at y=0)
    t = math.tan(math.radians(fov) / 2)
    asp = WW / HH
    ys = (0.5 - (np.arange(HH) + 0.5) / HH) * 2 * t
    # direction of each row's centre ray, its y in world: the ray hits y=0?
    fwd = -R[2]; up = R[1]
    dy = fwd[1] + ys * up[1]
    sky_rows = dy >= -1e-4
    img[:, :] = srgb2lin(np.array(ground, np.float32))
    img[sky_rows] = srgb2lin(np.array(sky, np.float32))
    zb = np.full((HH, WW), np.inf, np.float32)
    # the ground: per pixel ray to y=0, a soft shadow under the dog
    xs = ((np.arange(WW) + 0.5) / WW - 0.5) * 2 * t * asp
    dirs = fwd[None, None, :] + xs[None, :, None] * R[0][None, None, :] + ys[:, None, None] * up[None, None, :]
    with np.errstate(divide="ignore", invalid="ignore"):
        tt = -E[1] / dirs[..., 1]
    hit = (tt > 0) & np.isfinite(tt)
    gp = E[None, None, :] + dirs * tt[..., None]
    # shadow: the dog's footprint cast along the sun onto y=0
    sh = np.zeros((HH, WW), bool)
    cast = P - np.outer(P[:, 1] / SUN[1], SUN)
    cx, cz = cast[:, 0], cast[:, 2]
    # a coarse occupancy grid of the cast points (2 cm)
    gx0, gz0, cell = -1.5, -1.5, 0.02
    occ = np.zeros((150, 150), bool)
    ix = ((cx - gx0) / cell).astype(int); iz = ((cz - gz0) / cell).astype(int)
    ok = (ix >= 0) & (ix < 150) & (iz >= 0) & (iz < 150)
    occ[iz[ok], ix[ok]] = True
    occ = dilate(occ, 3)
    gx = ((gp[..., 0] - gx0) / cell).astype(int); gz = ((gp[..., 2] - gz0) / cell).astype(int)
    inb = hit & (gx >= 0) & (gx < 150) & (gz >= 0) & (gz < 150)
    sh[inb] = occ[gz[inb], gx[inb]]
    img[sh] *= 0.55
    # the dog
    cam = (P - E) @ R.T
    z = -cam[:, 2]
    sx = (cam[:, 0] / (z * t * asp) * 0.5 + 0.5) * WW
    sy = (0.5 - cam[:, 1] / (z * t) * 0.5) * HH
    lam = np.clip(N @ SUN, 0, 1)
    vdir = E[None, :] - P; vdir /= np.linalg.norm(vdir, axis=1)[:, None]
    rim = np.power(1 - np.clip(np.sum(N * vdir, 1), 0, 1), 3) * 0.12
    skyl = 0.42 + 0.12 * N[:, 1]
    lit = C * (skyl + 0.85 * lam)[:, None] + rim[:, None] * 0.5
    for a, b, c in I:
        if z[a] <= 0.02 or z[b] <= 0.02 or z[c] <= 0.02:
            continue
        x0 = int(max(0, math.floor(min(sx[a], sx[b], sx[c]))))
        x1 = int(min(WW - 1, math.ceil(max(sx[a], sx[b], sx[c]))))
        y0 = int(max(0, math.floor(min(sy[a], sy[b], sy[c]))))
        y1 = int(min(HH - 1, math.ceil(max(sy[a], sy[b], sy[c]))))
        if x1 < x0 or y1 < y0:
            continue
        den = (sy[b] - sy[c]) * (sx[a] - sx[c]) + (sx[c] - sx[b]) * (sy[a] - sy[c])
        if abs(den) < 1e-9:
            continue
        px = np.arange(x0, x1 + 1) + 0.5
        py = np.arange(y0, y1 + 1)[:, None] + 0.5
        w0 = ((sy[b] - sy[c]) * (px - sx[c]) + (sx[c] - sx[b]) * (py - sy[c])) / den
        w1 = ((sy[c] - sy[a]) * (px - sx[c]) + (sx[a] - sx[c]) * (py - sy[c])) / den
        w2 = 1 - w0 - w1
        m = (w0 >= -1e-4) & (w1 >= -1e-4) & (w2 >= -1e-4)
        if not m.any():
            continue
        zz = w0 * z[a] + w1 * z[b] + w2 * z[c]
        sub = zb[y0:y1 + 1, x0:x1 + 1]
        m &= zz < sub
        if not m.any():
            continue
        sub[m] = zz[m]
        col = w0[..., None] * lit[a] + w1[..., None] * lit[b] + w2[..., None] * lit[c]
        img[y0:y1 + 1, x0:x1 + 1][m] = col[m]
    out = Image.fromarray((lin2srgb(img) * 255).astype(np.uint8))
    out = out.resize((W, H), Image.LANCZOS)
    if view.startswith("chasez"):
        # the box round the dog, doubled
        ys_, xs_ = np.where(np.isfinite(zb))
        if len(xs_):
            bx0, bx1 = xs_.min() / ss, xs_.max() / ss
            by0, by1 = ys_.min() / ss, ys_.max() / ss
            cx_, cy_ = (bx0 + bx1) / 2, (by0 + by1) / 2
            s = max(bx1 - bx0, by1 - by0) * 0.65
            out = out.crop((int(cx_ - s), int(cy_ - s), int(cx_ + s), int(cy_ + s))).resize((420, 420), Image.LANCZOS)
    return out

def main():
    d = json.load(open(sys.argv[1]))
    out = sys.argv[2]
    poses = {p["name"]: p for p in d["poses"]}
    tiles = []
    for spec in sys.argv[3:]:
        parts = spec.split(":")
        pose, view = parts[0], parts[1]
        label = parts[2] if len(parts) > 2 else pose + " " + view
        tiles.append((render(d, poses[pose], view), label))
    cols = 3 if len(tiles) > 4 else len(tiles)
    tw = max(t[0].size[0] for t in tiles)
    th = max(t[0].size[1] for t in tiles)
    if tw > 600:
        cols = 2 if len(tiles) > 1 else 1
    rows = (len(tiles) + cols - 1) // cols
    pad, lab = 4, 18
    sheet = Image.new("RGB", (cols * (tw + pad) + pad, rows * (th + lab + pad) + pad), (27, 22, 18))
    dr = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
    except OSError:
        font = ImageFont.load_default()
    for k, (im, label) in enumerate(tiles):
        x = pad + (k % cols) * (tw + pad)
        y = pad + (k // cols) * (th + lab + pad)
        dr.text((x + 2, y + 1), label, fill=(239, 227, 207), font=font)
        sheet.paste(im, (x, y + lab))
    sheet.save(out)
    print(out, sheet.size, "tris", d.get("tris"), d.get("tri_log", ""))

if __name__ == "__main__":
    main()
