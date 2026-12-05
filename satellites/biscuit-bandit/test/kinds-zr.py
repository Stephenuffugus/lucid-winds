"""The KINDS lane's honest quick look (brief 133): a depth-buffered rasteriser with the vertex
colours and normals interpolated across each triangle (as the engine draws them), not the
painter's algorithm with one flat colour per triangle (that drew every soft marking edge on a
ten-ring head as flat horizontal bands, and let a fold lying on the skin lose the depth sort).
Lighting: the game's sun, lambert + ambient, sRGB. No shadows, no fog.

As a module: render(placed, eye, tgt, fov, W, H, ss=2, bg=(r,g,b)) -> dict with
  img (PIL RGB, W x H), z (HH x WW nearest depth), z2 (second nearest of ANOTHER colour), tag (HH x WW),
  col (HH x WW x 3, linear 0..1 unlit vertex colour), proj (function: world points -> pixel (ss space), depth)
placed: [(mesh, (x, y, z) offset, yaw)] with mesh from kinds-look.py's load()."""
import math
import numpy as np
from PIL import Image

SUN = np.array([0.35, 0.8, 0.45]); SUN /= np.linalg.norm(SUN)

def render(placed, eye, tgt, fov=40.0, W=400, H=300, ss=2, bg=(0.86, 0.84, 0.8), light=1.0, want_z2=False):
    WW, HH = W * ss, H * ss
    E = np.array(eye, float)
    f = np.array(tgt, float) - E; f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r)
    u = np.cross(r, f)
    t = math.tan(math.radians(fov) / 2)
    asp = WW / HH
    def proj(P):
        d = P - E
        z = d @ f
        sx = ((d @ r) / (z * t * asp) * 0.5 + 0.5) * WW
        sy = (0.5 - (d @ u) / (z * t) * 0.5) * HH
        return np.stack([sx, sy], 1), z
    zb = np.full((HH, WW), np.inf, np.float32)
    z2 = np.full((HH, WW), np.inf, np.float32)
    cb = np.zeros((HH, WW, 3), np.float32)
    nb = np.zeros((HH, WW, 3), np.float32)
    tg = np.zeros((HH, WW), np.int8)
    for mesh, off, yaw in placed:
        c, s = math.cos(yaw), math.sin(yaw)
        Ry = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]], np.float32)
        P = mesh["v"] @ Ry.T + np.array(off, np.float32)
        N = mesh["n"] @ Ry.T
        S, Z = proj(P)
        tri = mesh["i"]
        col = mesh["c"]
        T = mesh.get("t")
        if T is None or len(T) != len(P):
            T = np.zeros(len(P), np.int8)
        ok = Z[tri].min(1) > 0.05
        cen = P[tri].mean(1)
        nrm = N[tri].mean(1)
        ok &= ((cen - E) * nrm).sum(1) < 0.0
        for k in np.nonzero(ok)[0]:
            a, b, cc = tri[k]
            p0, p1, p2 = S[a], S[b], S[cc]
            x0 = int(max(0, math.floor(min(p0[0], p1[0], p2[0]))))
            x1 = int(min(WW - 1, math.ceil(max(p0[0], p1[0], p2[0]))))
            y0 = int(max(0, math.floor(min(p0[1], p1[1], p2[1]))))
            y1 = int(min(HH - 1, math.ceil(max(p0[1], p1[1], p2[1]))))
            if x1 < x0 or y1 < y0:
                continue
            den = (p1[1] - p2[1]) * (p0[0] - p2[0]) + (p2[0] - p1[0]) * (p0[1] - p2[1])
            if abs(den) < 1e-9:
                continue
            xs = np.arange(x0, x1 + 1) + 0.5
            ys = np.arange(y0, y1 + 1) + 0.5
            X, Y = np.meshgrid(xs, ys)
            w0 = ((p1[1] - p2[1]) * (X - p2[0]) + (p2[0] - p1[0]) * (Y - p2[1])) / den
            w1 = ((p2[1] - p0[1]) * (X - p2[0]) + (p0[0] - p2[0]) * (Y - p2[1])) / den
            w2 = 1.0 - w0 - w1
            ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
            if not ins.any():
                continue
            # perspective-correct depth: interpolate 1/z
            iz = w0 / Z[a] + w1 / Z[b] + w2 / Z[cc]
            zz = 1.0 / np.maximum(iz, 1e-6)
            sub_z = zb[y0:y1 + 1, x0:x1 + 1]
            # the colour here (perspective-correct)
            q0, q1, q2 = w0 / Z[a] * zz, w1 / Z[b] * zz, w2 / Z[cc] * zz
            cl = q0[..., None] * col[a] + q1[..., None] * col[b] + q2[..., None] * col[cc]
            if want_z2:
                sub_c = cb[y0:y1 + 1, x0:x1 + 1]
                sub_z2 = z2[y0:y1 + 1, x0:x1 + 1]
                diff = np.abs(sub_c - cl).max(-1) > 0.12
                nearer = ins & (zz < sub_z)
                # the old nearest becomes the second nearest when its colour differs
                m1 = nearer & diff & np.isfinite(sub_z)
                sub_z2[m1] = np.minimum(sub_z2[m1], sub_z[m1])
                m2 = ins & ~nearer & diff
                sub_z2[m2] = np.minimum(sub_z2[m2], zz[m2])
            win = ins & (zz < sub_z)
            if not win.any():
                continue
            sub_z[win] = zz[win]
            cb[y0:y1 + 1, x0:x1 + 1][win] = cl[win]
            nn = q0[..., None] * N[a] + q1[..., None] * N[b] + q2[..., None] * N[cc]
            nb[y0:y1 + 1, x0:x1 + 1][win] = nn[win]
            tt = T[a] if (T[a] == T[b] == T[cc]) else 0
            tg[y0:y1 + 1, x0:x1 + 1][win] = tt
    hit = np.isfinite(zb)
    nl = nb / np.maximum(1e-6, np.linalg.norm(nb, axis=-1, keepdims=True))
    lam = np.clip(nl @ SUN, 0, 1)
    lin = np.power(np.clip(cb, 0, 1), 2.2)
    sh = lin * (0.42 + 0.78 * lam[..., None]) * light
    out = np.power(np.clip(sh, 0, 1), 1 / 2.2)
    bgc = np.array(bg, np.float32)
    rgb = np.where(hit[..., None], out, bgc)
    img = Image.fromarray((rgb * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS)
    return {"img": img, "z": zb, "z2": z2, "tag": tg, "col": cb, "hit": hit, "proj": proj, "ss": ss}
