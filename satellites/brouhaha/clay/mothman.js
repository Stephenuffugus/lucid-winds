/* Mothman as a skeleton. Both the sculpting tool and the game read this file, so the clay always fits the bones.
   Look, in one line: a tall stooping brown moth in a coat that is his own wings, cream at the hem; two red lamps for eyes, a red lining nobody sees until he opens it, feather feelers, and a scarf something has eaten.
   What lags: the feelers, the tips of the wings, the tail of the scarf. */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => sc(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lim = (v, a, b) => Math.max(a, Math.min(b, v));
const set = (o, i, x, y, z, p) => { i *= 12; o[i] = x[0]; o[i + 1] = x[1]; o[i + 2] = x[2]; o[i + 3] = y[0]; o[i + 4] = y[1]; o[i + 5] = y[2]; o[i + 6] = z[0]; o[i + 7] = z[1]; o[i + 8] = z[2]; o[i + 9] = p[0]; o[i + 10] = p[1]; o[i + 11] = p[2]; };
const limb = (o, i, p, d, n, along = 1, round = 1) => { const y = unit(d), z = unit(sub(n, sc(y, dot(n, y)))), x = cross(y, z); set(o, i, sc(x, round), sc(y, along), sc(z, round), p); return z; };
const swing = (v, a, b) => { const s = add(a, b), k = 1 + dot(a, b); return k < .02 ? v : add(add(v, s, -dot(v, s) / k), b, 2 * dot(v, a)); };
const S = ['F', 'N'], each = f => S.flatMap(s => f.map(n => n + s));
export const FACE = [-.1, 1.42];
export const NAMES = ['hips', 'waist', 'chest', 'neck', 'head', 'gob', ...each(['arm', 'el', 'fore', 'hand', 'fin', 'tip', 'th', 'thigh', 'shin', 'foot', 'eye', 'lid', 'feel', 'fee2', 'fw', 'fwt', 'hw', 'hwt']), 'sc1', 'sc2'];
const at = Object.fromEntries(NAMES.map((n, i) => [n, i]));
export const HEAD = { gob: [.235, -.135, 0], eye: [.15, .035, .165], r: .142, feel: [.03, .215, .1] }, FOLD = .52;
export const HALF = { arm: .4522, fore: .4661, leg: .4206 }, REST = { H0: [0, .72, 0], C: [0, 1.24, 0], N: [0, 1.38, 0], H: [0, 1.6, 0], twist: 0, chest: 1, yaw: 0, pitch: 0, big: 1, lid: .587, mood: [0, 0], look: 0, side: 0, jaw: 1, feel: [0, 0], tips: [0, 0],
  arms: [-1, 1].map(s => ({ S: [0, 1.24, s * .24], m: [0, 1.14, s * .681], t: [.02, 1.08, s * 1.143], f: [0, 0, s], up: [1, 0, 0], curl: 0 })),
  legs: [-1, 1].map(s => ({ h: [0, .66, s * .1], k: [.03, .241, s * .11], t: [0, -.178, s * .12], y: 0, turn: 0 })),
  wing: [-1, 1].map(s => ({ p: [-.1, 1.2, s * .27], f: 0, h: 0, q: 0, b: 0, c: 0 })), tail: { p: [.13, 1.32, .17], d: [0, -1, 0], e: [0, -1, 0] } };
const UP = [0, 1, 0], RA = REST.arms.map(a => unit(sub(a.m, a.S)));
export const lidAt = l => 1.35 - 2.3 * l;
export function bones(P, o = new Float32Array(NAMES.length * 12)) {
  const spine = unit(sub(P.C, P.H0)), nk = unit(sub(P.N, P.C)), tw = (y, a, g = 1) => { const Z = [-Math.sin(a), 0, Math.cos(a)], X = unit(cross(y, Z)); return [sc(X, g), y, sc(unit(cross(X, y)), g)]; };
  const tall = len(sub(P.C, P.H0)) / .52, hip = tw(spine, P.twist * .3); set(o, 0, hip[0], sc(hip[1], tall), hip[2], P.H0); { const a = tw(spine, P.twist * .62); set(o, 1, a[0], sc(a[1], tall), a[2], mix(P.H0, P.C, .45)); } { const a = tw(unit(add(spine, nk, .3)), P.twist, P.chest); set(o, 2, a[0], a[1], a[2], P.C); } { const a = tw(nk, P.twist * .5); set(o, 3, a[0], a[1], a[2], P.N); }
  const ca = Math.cos(-P.pitch), sa = Math.sin(-P.pitch), cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), K = P.big, rot = v => { const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy; return [x * ca - v[1] * sa, x * sa + v[1] * ca, z]; }, on = v => add(P.H, rot(v), K); set(o, 4, sc(rot([1, 0, 0]), K), sc(rot(UP), K), sc(rot([0, 0, 1]), K), P.H);
  { const j = Math.max(.1, P.jaw) * K; set(o, at.gob, sc(rot([1, 0, 0]), j), sc(rot(UP), j), sc(rot([0, 0, 1]), j), on(HEAD.gob)); }
  /* about an axis, for what turns on the head */
  const spin = (v, a, t) => { const c = Math.cos(t), s = Math.sin(t), x = cross(a, v), d = dot(a, v) * (1 - c); return [v[0] * c + x[0] * s + a[0] * d, v[1] * c + x[1] * s + a[1] * d, v[2] * c + x[2] * s + a[2] * d]; };
  S.forEach((n, i) => { const s = i ? 1 : -1, out = unit([.74, .06, s * .67]), up = unit(sub(UP, sc(out, out[1]))), ax = cross(up, out), e = on([HEAD.eye[0], HEAD.eye[1], HEAD.eye[2] * s]), wide = K * (1 + Math.max(0, P.lid - 1) * .22), put = (nm, f, k, p) => set(o, at[nm + n], sc(rot(f([1, 0, 0])), k), sc(rot(f(UP)), k), sc(rot(f([0, 0, 1])), k), p);
    put('eye', v => spin(spin(v, ax, -P.look * .5), up, P.side * .5), wide, e); const q = lidAt(lim(P.lid, 0, 1.15)); put('lid', v => spin(spin(v, ax, q), out, s * P.mood[i]), wide, e);
    /* a feeler bends twice: at the root, and later in the middle */
    const z = [0, 0, 1], a = P.feel[0], b = P.feel[1], F = v => spin(v, z, a), r = on([HEAD.feel[0], HEAD.feel[1], HEAD.feel[2] * s]), G = v => spin(v, z, a + b); put('feel', F, K, r); put('fee2', G, K, add(r, rot(F([.055, .2, s * .03])), K)); });
  P.arms.forEach((g, i) => { const n = S[i], a = sub(g.m, g.S), b = sub(g.t, g.m), da = unit(a), db = unit(b), back = i ? cross(g.f, g.up) : cross(g.up, g.f), h1 = swing(UP, RA[i], da), h2 = unit(add(h1, back, 1.2)), la = lim(len(a) / HALF.arm, .75, 1.5), lb = lim(len(b) / HALF.fore, .75, 1.6), thin = l => l > 1 ? 1 / Math.sqrt(l) : 1; limb(o, at['arm' + n], g.S, a, h1, la, thin(la)); limb(o, at['el' + n], g.m, add(da, db), add(h1, h2)); limb(o, at['fore' + n], g.m, b, h2, lb, thin(lb));
    const Z = sc(back, i ? -1 : 1), k = g.big || 1; limb(o, at['hand' + n], g.t, g.f, Z, k, k); const crook = q => add(sc(g.f, Math.cos(q)), back, -Math.sin(q)), place = (nm, p, f) => { const y = unit(f), x = g.up, z = cross(x, y); set(o, at[nm + n], sc(x, k), sc(y, k), sc(z, k), p); }, f1 = crook(g.curl), kn = add(g.t, g.f, .1 * k); place('fin', kn, f1); place('tip', add(kn, f1, .08 * k), crook(g.curl * 2.1));
    const c = lim(g.curl / 1.3, 0, 1), d = mix(add(sc(g.f, .62), g.up, .78), add(add(sc(g.f, .8), g.up, -.2), back, -.62), c); limb(o, at['th' + n], add(add(g.t, g.up, .05 * k), back, -.012 * k), d, back, k, k); });
  P.legs.forEach((g, i) => { const n = S[i], a = sub(g.h, g.k), b = sub(g.k, g.t); limb(o, at['thigh' + n], g.h, a, [0, 0, 1], len(a) / HALF.leg); limb(o, at['shin' + n], g.k, b, [0, 0, 1], len(b) / HALF.leg);
    const r = (i ? -1 : 1) * .2 + g.turn, u = Math.cos(r), w = Math.sin(r), e = -g.y * .9, ce = Math.cos(e), se = Math.sin(e); set(o, at['foot' + n], [u * ce, u * se, -w], [-se, ce, 0], unit([w, 0, u]), g.t); });
  /* four wings. a is where one points: 0 down, 1.57 back, past that up. q stands it off from him, b and c are the tip coming late, in its own plane and out of it */
  P.wing.forEach((g, i) => { const n = S[i], s = i ? 1 : -1; for (const [nm, a] of [['fw', g.f], ['hw', g.h]]) { const leaf = (name, a, q, p) => { const cq = Math.cos(q), y = [Math.sin(a) * cq, Math.cos(a) * cq, -s * Math.sin(q)], x = [Math.cos(a), -Math.sin(a), 0]; set(o, at[name + n], x, y, cross(x, y), p); return y; }, y = leaf(nm, a, g.q, g.p); leaf(nm + 't', a + g.b, g.q + g.c, add(g.p, y, -FOLD)); } });
  { const t = P.tail, z = [.25, 0, 1]; limb(o, at.sc1, t.p, sc(t.d, -1), z); limb(o, at.sc2, add(t.p, unit(t.d), .24), sc(t.e, -1), z); }
  return o;
}
