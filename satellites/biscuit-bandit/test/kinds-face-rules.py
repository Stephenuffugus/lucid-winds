"""The KINDS lane's face rules (brief 133), from a head-only dump (no browser):
  face_eyes      every kind, from the front at two metres: inside each eye's socket (the bead's outline)
                 the PALE area is under a quarter of the eye; the eye is at most a seventh of the face's
                 width (eye >= 1.3, the pug and the tiny one: 0.19); an eye the kind's data covers with a
                 fringe (fringe >= 0.9) may be hidden.
  face_one_skin  every kind, front and three-quarter: no two surfaces of different colours within 1.5 mm of
                 each other in depth over more than 1.5 % of the face (two skins fighting for one surface
                 is what drew stripes and speckle).
  (measured, NOT a rule) face_band: every kind, from the front: no sharp colour edge running straight across one surface
                 (no step in depth under it) for 40 % of the face's width or more: a marking with a straight
                 horizontal cut (the old head patch, the old mask) or a fold lying on the skin reads as a stripe.
Usage: python3 test/kinds-face-rules.py DUMP.json   -> RESULT lines as the rule runner reads them."""
import sys, os, json, math, importlib.util
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
def _mod(name, f):
    sp = importlib.util.spec_from_file_location(name, os.path.join(HERE, f))
    m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
kl = _mod("kl", "kinds-look.py")
kf = _mod("kf", "kinds-faces.py")

M = kl.load(sys.argv[1])
BAND_STEP, BAND_COL, BAND_DZ = (float(x) for x in os.environ.get("KINDS_BAND", "0.03,0.12,0.006").split(","))
eyes = {}; skin = {}; bands = {}
ok_e = True; ok_s = True; ok_b = True
for k, m in M.items():
    r, fov, cam = kf.head_view(m, 0.0, 300, ss=2, z2=True)
    ss = r["ss"]; HH = r["z"].shape[0]
    px_per_m = HH / (2 * 2.0 * math.tan(math.radians(fov) / 2))
    T = m["t"]
    lum = (r["col"] * np.array([0.2126, 0.7152, 0.0722], np.float32)).sum(-1)
    sat = r["col"].max(-1) - r["col"].min(-1)
    palem = (lum > 0.55) & (sat < 0.25)      # white or cream: a blue eye (the husky's) is not pale
    row = {}
    worst = 0.0; hidden = 0
    fringe = float(m["face"].get("fringe", 0.0)) >= 0.9
    for side, sel in (("l", m["v"][:, 0] < 0), ("r", m["v"][:, 0] >= 0)):
        bead = (T == 1) & sel
        if not bead.any():
            row[side] = "no bead"; worst = 1.0; continue
        S, Z = r["proj"](m["v"][bead])
        cx, cy = S.mean(0)
        rad = float(np.max(np.hypot(S[:, 0] - cx, S[:, 1] - cy))) * 0.92
        yy, xx = np.mgrid[0:HH, 0:HH]
        disc = (xx + 0.5 - cx) ** 2 + (yy + 0.5 - cy) ** 2 <= rad * rad
        n = int(disc.sum())
        pale = int((disc & r["hit"] & palem & np.isin(r["tag"], [1, 2])).sum()) + int((disc & r["hit"] & palem & ~np.isin(r["tag"], [1, 2]) & (r["z"] > 0)).sum() if not fringe else 0)
        seen = int((disc & np.isin(r["tag"], [1, 2])).sum())
        pf = pale / max(1, n)
        row[side] = {"pale": round(pf, 3), "eye_seen": round(seen / max(1, n), 2), "px": round(2 * rad / ss, 1)}
        worst = max(worst, pf)
        if seen / max(1, n) < 0.3:
            hidden += 1
    share = 2 * m["eye_r"] / max(1e-6, m["face_w"])
    big = float(m["face"].get("eye", 1.0)) >= 1.3
    good = (worst < 0.25) and (share <= (0.19 if big else 0.145)) and (hidden == 0 or fringe)
    row.update({"share_of_face": round(share, 3), "worst_pale": round(worst, 3), "ok": good})
    eyes[k] = row
    ok_e &= good
    # no band: a sharp colour edge running straight across ONE surface (no step in depth) for 40 % of the face
    fwp = m["face_w"] * px_per_m
    d = max(2, int(HH * BAND_STEP))
    ca, cbm = r["col"][:-d], r["col"][d:]
    za, zb2 = r["z"][:-d], r["z"][d:]
    edge = r["hit"][:-d] & r["hit"][d:] & (np.abs(ca - cbm).max(-1) > BAND_COL) & (np.abs(za - zb2) < BAND_DZ)
    longest = 0
    for row_e in edge:
        if not row_e.any():
            continue
        x = np.concatenate([[0], row_e.view(np.int8), [0]])
        dd = np.diff(x)
        st = np.nonzero(dd == 1)[0]; en = np.nonzero(dd == -1)[0]
        longest = max(longest, int((en - st).max()))
    band = longest / max(1.0, fwp)
    bands[k] = {"longest_edge_of_face": round(band, 2), "ok": band < 0.4}
    ok_b &= band < 0.4
    # one skin: front and three-quarter
    fr = []
    for yaw in (0.0, 35.0):
        rr = r if yaw == 0.0 else kf.head_view(m, yaw, 300, ss=2, z2=True)[0]
        hit = rr["hit"]
        close = hit & np.isfinite(rr["z2"]) & ((rr["z2"] - rr["z"]) < 0.0015)
        fr.append(round(float(close.sum()) / max(1, int(hit.sum())), 4))
    sk = max(fr) <= 0.015
    skin[k] = {"front_3q": fr, "ok": sk}
    ok_s &= sk
print("RESULT " + json.dumps({"case": "face_eyes", "pass": bool(ok_e), "kinds": eyes}))
print("RESULT " + json.dumps({"case": "face_one_skin", "pass": bool(ok_s), "kinds": skin}))
# not a rule (brief 133): measured on the old faces and the new it cannot tell a stripe from a blaze or a
# mask the kind's data asked for (old and new score alike); printed for the notes only
print("INFO " + json.dumps({"face_band_measure": {k: v["longest_edge_of_face"] for k, v in bands.items()}}))
print("DONE")
