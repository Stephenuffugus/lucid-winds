/* The Big Bad Wolf as a skeleton. Both the sculpting tool and the game read this file, so the clay always fits the bones.
   bones(P) turns a pose in points into one frame per bone: 12 numbers, three axes and a place.
   A muzzle that bends, a jaw on a hinge, ears in two pieces, a leg with a hock like a dog's, a chest that fills, and a nightcap that arrives late. */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => sc(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lim = (v, a, b) => Math.max(a, Math.min(b, v));
const S = ['F', 'N'], each = f => S.flatMap(s => f.map(n => n + s)), count = (n, k) => [...Array(k)].map((_, i) => n + i);
/* in front of x and above y nothing smears, so his eyes stay readable */
export const FACE = [.06, 1.5];
export const KNOTS = 6;
export const NAMES = ['hips', 'waist', 'chest', 'neck', 'head', 'muz', 'jaw', 'kiss', ...each(['arm', 'el', 'fore', 'hand', 'fin', 'tip', 'ix', 'iy', 'th', 'thigh', 'shin', 'hock', 'toe', 'eye', 'lid', 'brow', 'ear', 'etip']), 'puff', 'bow', ...count('tail', KNOTS)];
const at = Object.fromEntries(NAMES.map((n, i) => [n, i]));
/* places on the head, from its centre. z is for the near side */
export const HEAD = { muz: [.15, -.01, 0], jaw: [.05, -.095, 0], kiss: [.415, -.1, 0], eye: [.142, .062, .082], brow: [.19, .142, .082], ear: [-.035, .2, .125], puff: [-.04, .1, 0], bow: [.015, .19, .145] }, EAR = .15;
const HEAD0 = [.14, 1.68, 0], ROOT = [-.1, .84, 0];
export const TAIL = .15, HALF = { arm: .42, fore: .5, thigh: .42, shin: .42, hock: .27 }, REST = { H0: [0, .84, 0], C: [0, 1.34, 0], N: [.05, 1.5, 0], H: HEAD0, twist: 0, chest: 1, yaw: 0, pitch: 0, big: 1, lid: 1, look: 0, brow: [0, 0], lift: 0, jaw: 0, muz: 0, side: 0, kiss: 1, ear: [0, 0], flop: [0, 0], puff: [0, 0],
  arms: [-1, 1].map(s => ({ S: [0, 1.36, s * .24], m: [0, 1.24, s * .6425], t: [.02, 1.13, s * 1.13], f: [0, 0, s], up: [1, 0, 0], curl: 0, first: 0 })),
  legs: [-1, 1].map(s => ({ h: [0, .78, s * .11], k: [.03, .361, s * .125], c: [0, -.058, s * .13], t: [0, -.328, s * .13], toe: -1.5708 })),
  tail: [...Array(KNOTS)].map((_, i) => [ROOT[0] - TAIL * i, ROOT[1], 0]) };
const set = (o, i, x, y, z, p) => { i *= 12; o[i] = x[0]; o[i + 1] = x[1]; o[i + 2] = x[2]; o[i + 3] = y[0]; o[i + 4] = y[1]; o[i + 5] = y[2]; o[i + 6] = z[0]; o[i + 7] = z[1]; o[i + 8] = z[2]; o[i + 9] = p[0]; o[i + 10] = p[1]; o[i + 11] = p[2]; };
/* y along d, z as near to n as it can be */
const limb = (o, i, p, d, n, along = 1, round = 1) => { const y = unit(d), z = unit(sub(n, sc(y, dot(n, y)))), x = cross(y, z); set(o, i, sc(x, round), sc(y, along), sc(z, round), p); return z; };
/* turn v by the shortest turn that takes a to b */
const swing = (v, a, b) => { const s = add(a, b), k = 1 + dot(a, b); return k < .02 ? v : add(add(v, s, -dot(v, s) / k), b, 2 * dot(v, a)); };
const UP = [0, 1, 0], RA = REST.arms.map(a => unit(sub(a.m, a.S)));
export function bones(P, o = new Float32Array(NAMES.length * 12)) {
  const spine = unit(sub(P.C, P.H0)), nk = unit(sub(P.N, P.C)), tw = (y, a, g = 1) => { const Z = [-Math.sin(a), 0, Math.cos(a)], X = unit(cross(y, Z)); return [sc(X, g), y, sc(unit(cross(X, y)), g)]; };
  const tall = len(sub(P.C, P.H0)) / .5, hip = tw(spine, P.twist * .3); set(o, 0, hip[0], sc(hip[1], tall), hip[2], P.H0); { const a = tw(spine, P.twist * .62, 1 + (P.chest - 1) * .35); set(o, 1, a[0], sc(a[1], tall), a[2], mix(P.H0, P.C, .45)); } { const a = tw(unit(add(spine, nk, .3)), P.twist, P.chest); set(o, 2, a[0], a[1], a[2], P.C); } { const a = tw(nk, P.twist * .5), l = Math.min(1.5, len(sub(P.N, P.C)) / .1676); set(o, 3, a[0], sc(a[1], l), a[2], P.N); }
  const ca = Math.cos(-P.pitch), sa = Math.sin(-P.pitch), cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), K = P.big, rot = v => { const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy; return [x * ca - v[1] * sa, x * sa + v[1] * ca, z]; }, on = v => add(P.H, rot(v), K); set(o, 4, sc(rot([1, 0, 0]), K), sc(rot(UP), K), sc(rot([0, 0, 1]), K), P.H);
  /* a piece on the head: turned about y, then x, then z, then scaled */
  const turn = (v, rz, rx, ry) => { let [x, y, z] = v, c = Math.cos(ry), s = Math.sin(ry); [x, z] = [x * c + z * s, z * c - x * s]; c = Math.cos(rx); s = Math.sin(rx); [y, z] = [y * c - z * s, z * c + y * s]; c = Math.cos(rz); s = Math.sin(rz); return [x * c - y * s, y * c + x * s, z]; };
  const piece = (n, v, rz = 0, rx = 0, k = 1, ky = 1, ry = 0) => { const q = K * Math.max(.002, k); set(o, at[n], sc(rot(turn([1, 0, 0], rz, rx, ry)), q), sc(rot(turn(UP, rz, rx, ry)), q * ky), sc(rot(turn([0, 0, 1], rz, rx, ry)), q), on(v)); };
  const M = P.muz, bend = v => add(HEAD.muz, turn(sub(v, HEAD.muz), M, 0, P.side));
  piece('muz', HEAD.muz, M, 0, 1, 1, P.side); piece('jaw', HEAD.jaw, M * .5 - P.jaw * .62, 0, 1, 1, P.side * .8); piece('kiss', bend(HEAD.kiss), M, 0, P.kiss, 1, P.side);
  S.forEach((n, i) => { const s = i ? 1 : -1, m = v => [v[0], v[1], v[2] * s], wide = 1 + Math.max(0, P.lid - 1) * .5; piece('eye' + n, m(HEAD.eye), P.look, 0, wide); piece('lid' + n, m(HEAD.eye), -1.5 * (1 - Math.min(1.12, P.lid)), 0, wide); const b = m(HEAD.brow); b[1] += P.lift * (i ? 1 : .35); b[0] -= Math.max(0, b[1] - HEAD.brow[1]) * .5; piece('brow' + n, b, 0, s * lim(P.brow[i], -.6, .6));
    /* ears: up and a little forward, or laid flat back along the cap */
    const e = m(HEAD.ear), rz = P.ear[i], rx = s * (.0 + .25 * Math.max(0, rz)); piece('ear' + n, e, rz, rx); piece('etip' + n, add(e, turn([0, EAR, 0], rz, rx, 0)), rz + P.flop[i], rx); });
  piece('puff', HEAD.puff, P.puff[0], P.puff[1]); piece('bow', HEAD.bow, P.puff[0] * .8, P.puff[1] * 1.5);
  /* each bone of the tail looks down the line, half way between the step before it and the step after */
  P.tail.forEach((q, i) => { const L = P.tail, a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)]; limb(o, at['tail' + i], q, sub(b, a), [0, 0, 1], lim(len(sub(b, a)) / (Math.min(L.length - 1, i + 1) - Math.max(0, i - 1)) / TAIL, .6, 1.5)); });
  P.arms.forEach((g, i) => { const n = S[i], a = sub(g.m, g.S), b = sub(g.t, g.m), da = unit(a), db = unit(b), back = i ? cross(g.f, g.up) : cross(g.up, g.f), h1 = swing(UP, RA[i], da), h2 = unit(add(h1, back, 1.2)), la = lim(len(a) / HALF.arm, .75, 1.5), lb = lim(len(b) / HALF.fore, .75, 1.6), thin = l => l > 1 ? 1 / Math.sqrt(l) : 1; limb(o, at['arm' + n], g.S, a, h1, la, thin(la)); limb(o, at['el' + n], g.m, add(da, db), add(h1, h2)); limb(o, at['fore' + n], g.m, b, h2, lb, thin(lb));
    const Z = sc(back, i ? -1 : 1), k = g.big || 1; limb(o, at['hand' + n], g.t, g.f, Z, k, k); const crook = q => add(sc(g.f, Math.cos(q)), back, -Math.sin(q)), place = (nm, p, f) => { const y = unit(f), x = g.up, z = cross(x, y); set(o, at[nm + n], sc(x, k), sc(y, k), sc(z, k), p); }, finger = (A, B, kn, c) => { const f1 = crook(c); place(A, kn, f1); place(B, add(kn, f1, .1 * k), crook(c * 2.1)); };
    finger('fin', 'tip', add(g.t, g.f, .09 * k), g.curl); finger('ix', 'iy', add(add(g.t, g.f, .09 * k), g.up, .056 * k), g.first);
    const c = lim(g.curl / 1.3, 0, 1), d = mix(add(sc(g.f, .62), g.up, .78), add(add(sc(g.f, .8), g.up, -.2), back, -.62), c); limb(o, at['th' + n], add(add(g.t, g.up, .05 * k), back, -.012 * k), d, back, k, k); });
  /* thigh forward, shin back, and the long bone of the foot up to the hock: he walks on his toes */
  P.legs.forEach((g, i) => { const n = S[i]; for (const [b, a, c, L] of [['thigh', g.h, g.k, HALF.thigh], ['shin', g.k, g.c, HALF.shin], ['hock', g.c, g.t, HALF.hock]]) limb(o, at[b + n], a, sub(a, c), [0, 0, 1], len(sub(a, c)) / L);
    const r = (i ? -1 : 1) * .16, e = g.toe + 1.5708, u = Math.cos(r * lim(e, 0, 1)), w = Math.sin(r * lim(e, 0, 1)), f = [Math.sin(e), -Math.cos(e), 0], x = [Math.cos(e), Math.sin(e), 0]; set(o, at['toe' + n], [x[0] * u, x[1], -w], sc(f, -1), unit([w * x[0], 0, u]), g.t); });
  return o; }
