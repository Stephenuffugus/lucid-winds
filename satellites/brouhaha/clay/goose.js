/* The Goose as a skeleton. Both the sculpting tool and the game read this file, so the clay always fits the bones.
   bones(P) turns a pose in points into one frame per bone: 12 numbers, three axes and a place. */
const V = (a, b, c) => [a, b, c], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const NAMES = ['trunk', 'tail', 'n0', 'n1', 'n2', 'n3', 'n4', 'head', 'bill', 'jaw', 'eyeF', 'eyeN', 'lidF', 'lidN', 'brow', 'armF', 'foreF', 'handF', 'armN', 'foreN', 'handN', 'thighF', 'shinF', 'footF', 'thighN', 'shinN', 'footN', 'tuft'];
export const HEAD = { bill: [.17, .0, 0], jaw: [.13, -.06, 0], eye: [.135, .075, .135], brow: [.13, .17, 0], tuft: [-.14, .13, 0] };
/* in front of x and above y nothing smears, so her eyes stay readable */
export const FACE = [.3, 1.76];
export const REST = { B: [0, .8], lean: 0, puff: 1, H: [.4, 1.92, 0], yaw: 0, pitch: 0, beak: 0, lid: 1, brow: 0, tail: 0, look: 0, tuft: 0,
  legs: [{ h: [-.04, .56, -.16], k: [-.06, .3, -.19], t: [0, .07, -.2], y: 0, turn: 0 }, { h: [-.04, .56, .16], k: [-.06, .3, .19], t: [0, .07, .2], y: 0, turn: 0 }],
  wings: [{ S: [.14, .93, -.27], m: [.02, 1.06, -.63], tip: [-.1, 1.14, -1.0], n: [0, 1, 0] }, { S: [.14, .93, .27], m: [.02, 1.06, .63], tip: [-.1, 1.14, 1.0], n: [0, 1, 0] }] };
const set = (o, i, x, y, z, p) => { i *= 12; o[i] = x[0]; o[i + 1] = x[1]; o[i + 2] = x[2]; o[i + 3] = y[0]; o[i + 4] = y[1]; o[i + 5] = y[2]; o[i + 6] = z[0]; o[i + 7] = z[1]; o[i + 8] = z[2]; o[i + 9] = p[0]; o[i + 10] = p[1]; o[i + 11] = p[2]; };
const sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
/* y along d, z as near to n as it can be */
const limb = (o, i, p, d, n, along = 1, round = 1) => { const y = unit(d), z = unit(sub(n, sc(y, dot(n, y)))), x = cross(y, z); set(o, i, sc(x, round), sc(y, along), sc(z, round), p); };
const L0 = {}; let out = null;
export const root = P => { const c = Math.cos(P.lean), s = Math.sin(P.lean); return [P.B[0] + .36 * c + .2 * s, P.B[1] - .36 * s + .2 * c, 0]; };
export function bones(P, o = new Float32Array(NAMES.length * 12)) {
  const c = Math.cos(P.lean), s = Math.sin(P.lean), X = [c, -s, 0], Y = [s, c, 0], Z = [0, 0, 1], at = (x, y) => [P.B[0] + x * c + y * s, P.B[1] - x * s + y * c, 0], b = P.puff;
  set(o, 0, sc(X, .5 + b * .5), sc(Y, b), sc(Z, b), at(0, 0)); { const a = P.tail, u = Math.cos(a), v = Math.sin(a); set(o, 1, [X[0] * u + Y[0] * v, X[1] * u + Y[1] * v, 0], [Y[0] * u - X[0] * v, Y[1] * u - X[1] * v, 0], [0, 0, 1], at(-.52, .18)); }
  /* the neck: one bend through its middle, five short bones along it, thinner as it is pulled out */
  const R = root(P), H = P.H, M = P.mid || [(R[0] + H[0]) / 2, (R[1] + H[1]) / 2, 0], C = [2 * M[0] - .5 * (R[0] + H[0]), 2 * M[1] - .5 * (R[1] + H[1]), 0]; let len0 = 0, was = R; const q = t => { const u = 1 - t; return [u * u * R[0] + 2 * u * t * C[0] + t * t * H[0], u * u * R[1] + 2 * u * t * C[1] + t * t * H[1], 0]; }; for (let i = 1; i <= 8; i++) { const p = q(i / 8); len0 += len(sub(p, was)); was = p; }
  const pull = len0 / .921, thin = Math.min(1.22, Math.max(.72, 1 / Math.sqrt(pull)));
  for (let i = 0; i < 5; i++) { const t = i / 5 + .02, u = 1 - t, d = [2 * u * (C[0] - R[0]) + 2 * t * (H[0] - C[0]), 2 * u * (C[1] - R[1]) + 2 * t * (H[1] - C[1]), 0]; limb(o, 2 + i, q(t), len(d) < .02 ? [0, 1, 0] : d, Z, Math.min(1.7, Math.max(.6, pull)), thin); }
  const ca = Math.cos(-P.pitch), sa = Math.sin(-P.pitch), cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), rot = v => { const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy; return [x * ca - v[1] * sa, x * sa + v[1] * ca, z]; }, hx = rot([1, 0, 0]), hy = rot([0, 1, 0]), hz = rot([0, 0, 1]), K = P.big || 1, on = v => add(H, rot(v), K); set(o, 7, sc(hx, K), sc(hy, K * (P.tall || 1)), sc(hz, K), H);
  const hinge = (i, v, a, k = 1) => { k *= K; const u = Math.cos(a), w = Math.sin(a); set(o, i, sc(rot([u, w, 0]), k), sc(rot([-w, u, 0]), k), sc(hz, k), on(v)); }; const gape = Math.max(0, P.beak);
  hinge(8, HEAD.bill, gape * .34); hinge(9, HEAD.jaw, -gape * .72);
  for (let i = 0; i < 2; i++) { const e = [HEAD.eye[0], HEAD.eye[1], HEAD.eye[2] * (i ? 1 : -1)], big = 1 + Math.max(0, P.lid - 1) * .5; hinge(10 + i, e, P.look, big); hinge(12 + i, e, 1.5 * Math.max(0, 1 - Math.min(1.1, P.lid)) * -1, big); }
  hinge(14, HEAD.brow, P.brow); hinge(27, HEAD.tuft, P.tuft);
  P.wings.forEach((w, i) => { const j = 15 + i * 3, a = sub(w.m, w.S), b2 = sub(w.tip, w.m), n = w.n || [0, 0, i ? 1 : -1], f = v => Math.min(1.5, Math.max(.7, v)); limb(o, j, w.S, a, n, f(len(a) / .4)); limb(o, j + 1, w.m, b2, n, f(len(b2) / .4)); limb(o, j + 2, w.tip, add(unit(b2), unit(a), w.curl || 0), n); });
  P.legs.forEach((g, i) => { const j = 21 + i * 3, a = sub(g.h, g.k), b2 = sub(g.k, g.t); limb(o, j, g.h, a, Z, len(a) / .262); limb(o, j + 1, g.k, b2, Z, len(b2) / .238); const r = (i ? -1 : 1) * .3 + g.turn, u = Math.cos(r), w = Math.sin(r), e = -g.y * .8, ce = Math.cos(e), se = Math.sin(e); set(o, j + 2, [u * ce, u * se, -w], [-se, ce, 0], unit([w, 0, u]), g.t); });
  return o; }
