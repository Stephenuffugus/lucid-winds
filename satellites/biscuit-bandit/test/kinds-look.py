"""The KINDS lane's quick look (no browser): draws dogs dumped by
game/kinds/test/kinds_dump.tscn. Painter's algorithm with PIL (flat-lit triangles,
the game's sun direction, vertex colours as sRGB), 2x supersampled. True to shape,
colour and silhouette; not the game's renderer (no shadows on the dog, no fog).

As a module: load(dump) -> dict of meshes; draw(meshes_placed, eye, tgt, fov, W, H, ...)
meshes_placed: [(mesh, Vector offset (x, y, z), yaw)]"""
import json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SUN = np.array([0.35, 0.8, 0.45]); SUN /= np.linalg.norm(SUN)

def load(path):
    d = json.load(open(path))
    out = {}
    for k, m in d.items():
        if "error" in m:
            continue
        out[k] = {"v": np.array(m["v"], np.float32).reshape(-1, 3), "n": np.array(m["n"], np.float32).reshape(-1, 3),
                  "c": np.array(m["c"], np.float32).reshape(-1, 3), "i": np.array(m["i"], np.int64).reshape(-1, 3),
                  "tris": m["tris"], "size": m.get("size", 1.0),
                  "t": np.array(json.loads(m["t"]) if isinstance(m.get("t"), str) else m.get("t", [0] * (len(m["v"]) // 3)), np.int8), "face_w": m.get("face_w", 0.0),
                  "eye_r": m.get("eye_r", 0.0), "face": m.get("face", {}),
                  "head_c": m.get("head_c"), "head_r": m.get("head_r")}
    return out

def look_at(eye, tgt):
    f = np.array(tgt, float) - np.array(eye, float); f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r)
    u = np.cross(r, f)
    return r, u, f

def draw(placed, eye, tgt, fov=40.0, W=400, H=300, ss=2, bg=None, ground=(0.62, 0.6, 0.5), sky=(0.75, 0.83, 0.9),
         silhouette=False, shadow=True, light=1.0, warm=False):
    WW, HH = W * ss, H * ss
    r, u, f = look_at(eye, tgt)
    E = np.array(eye, float)
    t = math.tan(math.radians(fov) / 2)
    img = Image.new("RGB", (WW, HH))
    px = img.load()
    # sky and ground by row
    dr = ImageDraw.Draw(img)
    for y in range(HH):
        ys = (0.5 - (y + 0.5) / HH) * 2 * t
        dy = f[1] + ys * u[1]
        if silhouette:
            col = (255, 255, 255)
        elif dy >= 0:
            col = tuple(int(255 * c) for c in sky)
        else:
            k = min(1.0, -dy * 3)
            col = tuple(int(255 * (c * (0.92 + 0.08 * k))) for c in ground)
        dr.line([(0, y), (WW, y)], fill=col)
    tris_all = []
    def proj(P):
        d = P - E
        z = d @ f
        x = d @ r; yv = d @ u
        sx = (x / (z * t * WW / HH) * 0.5 + 0.5) * WW
        sy = (0.5 - yv / (z * t) * 0.5) * HH
        return np.stack([sx, sy], 1), z
    polys = []
    for mesh, off, yaw in placed:
        c, s = math.cos(yaw), math.sin(yaw)
        Ry = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]], np.float32)
        P = mesh["v"] @ Ry.T + np.array(off, np.float32)
        N = mesh["n"] @ Ry.T
        if shadow and not silhouette:
            # a soft shadow: the dog squashed onto the ground along the sun
            cast = P - np.outer(P[:, 1] / SUN[1], SUN)
            cast[:, 1] = 0.002
            S2, zs = proj(cast)
            tri = mesh["i"]
            ok = (zs[tri].min(1) > 0.05)
            for a, b, cc in tri[ok][::2]:
                polys.append((float(np.mean(zs[[a, b, cc]])) + 1000.0, [tuple(S2[a]), tuple(S2[b]), tuple(S2[cc])], "shadow"))
        S, Z = proj(P)
        tri = mesh["i"]
        zt = Z[tri].mean(1)
        ok = Z[tri].min(1) > 0.05
        # back faces off (closed meshes)
        a2 = S[tri[:, 1]] - S[tri[:, 0]]; b2 = S[tri[:, 2]] - S[tri[:, 0]]
        cr = a2[:, 0] * b2[:, 1] - a2[:, 1] * b2[:, 0]
        nrm = N[tri].mean(1)
        nrm /= np.maximum(1e-6, np.linalg.norm(nrm, axis=1))[:, None]
        cen = P[tri].mean(1)
        facing = ((cen - E) * nrm).sum(1) < 0.05
        ok &= facing
        col = mesh["c"][tri].mean(1)
        lin = np.power(np.clip(col, 0, 1), 2.2)
        lam = np.clip(nrm @ SUN, 0, 1)
        sh = lin * (0.42 + 0.78 * lam[:, None]) * light
        if warm:
            sh *= np.array([1.06, 1.0, 0.9])
        out = np.power(np.clip(sh, 0, 1), 1 / 2.2)
        for k in np.nonzero(ok)[0]:
            a, b, cc = tri[k]
            fill = (20, 20, 22) if silhouette else tuple(int(255 * v) for v in out[k])
            polys.append((float(zt[k]), [tuple(S[a]), tuple(S[b]), tuple(S[cc])], fill))
    # shadows first (under everything), then far to near
    sh_layer = Image.new("L", (WW, HH), 0)
    sd = ImageDraw.Draw(sh_layer)
    for zz, pts, fill in polys:
        if fill == "shadow":
            sd.polygon(pts, fill=255)
    if not silhouette:
        sh_layer = sh_layer.filter(ImageFilter.GaussianBlur(3 * ss))
        dark = Image.new("RGB", (WW, HH), (40, 38, 34))
        img = Image.composite(dark, img, sh_layer.point(lambda v: int(v * 0.45)))
    d2 = ImageDraw.Draw(img)
    for zz, pts, fill in sorted([p for p in polys if p[2] != "shadow"], key=lambda p: -p[0]):
        d2.polygon(pts, fill=fill)
    return img.resize((W, H), Image.LANCZOS)

def mask(img):
    a = np.asarray(img.convert("L"))
    return a < 128
