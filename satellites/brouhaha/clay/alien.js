/* The Alien as a skeleton. Both the sculpting tool and the game read this file, so the clay always fits the bones.
   bones(P) turns a pose in points into one frame per bone: 12 numbers, three axes and a place.
   A head too big for its stalk, eyes that shut by going flat, a mouth that comes and goes, a moustache on one pin, a shirt that swings, and a clipboard. */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => sc(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lim = (v, a, b) => Math.max(a, Math.min(b, v));
const S = ['F', 'N'], each = f => S.flatMap(s => f.map(n => n + s)), count = (n, k) => [...Array(k)].map((_, i) => n + i);
/* in front of x and above y nothing smears, so his eyes stay readable */
export const FACE = [-.1, 1.34];
export const NAMES = ['hips', 'waist', 'chest', 'neck', 'head', 'gob', 'tash', ...each(['arm', 'el', 'fore', 'hand', 'fin', 'tip', 'ix', 'iy', 'th', 'thigh', 'shin', 'foot', 'eye', 'brow']), 'hem', 'board', 'page', 'pen'];
const at = Object.fromEntries(NAMES.map((n, i) => [n, i]));
/* places on the head, from its centre. z is for the near side */
export const HEAD = { gob: [.205, -.242, 0], tash: [.262, -.158, 0], eye: [.205, -.005, .142], brow: [.24, .145, .135] };
export const HALF = { arm: .4612, fore: .4755, leg: .3694 }, REST = { H0: [0, .72, 0], C: [0, 1.12, 0], N: [0, 1.29, 0], H: [0, 1.54, 0], twist: 0, chest: 1, yaw: 0, pitch: 0, big: 1, lid: 1, look: 0, brow: [0, 0], lift: 0, jaw: 1, tash: 0, hem: [0, 0],
  arms: [-1, 1].map(s => ({ S: [0, 1.13, s * .17], m: [0, 1.03, s * .62], t: [.02, .96, s * 1.09], f: [0, 0, s], up: [1, 0, 0], curl: 0, first: 0 })),
  legs: [-1, 1].map(s => ({ h: [0, .66, s * .09], k: [.03, .291, s * .1], t: [0, -.078, s * .11], y: 0, turn: 0 })),
  board: { p: [1.2, 1, 0], u: [0, 1, 0], n: [0, 0, 1], flap: 0 }, pen: { p: [1.2, .5, 0], d: [0, 1, 0] } };
const set = (o, i, x, y, z, p) => { i *= 12; o[i] = x[0]; o[i + 1] = x[1]; o[i + 2] = x[2]; o[i + 3] = y[0]; o[i + 4] = y[1]; o[i + 5] = y[2]; o[i + 6] = z[0]; o[i + 7] = z[1]; o[i + 8] = z[2]; o[i + 9] = p[0]; o[i + 10] = p[1]; o[i + 11] = p[2]; };
/* y along d, z as near to n as it can be */
const limb = (o, i, p, d, n, along = 1, round = 1) => { const y = unit(d), z = unit(sub(n, sc(y, dot(n, y)))), x = cross(y, z); set(o, i, sc(x, round), sc(y, along), sc(z, round), p); return z; };
/* turn v by the shortest turn that takes a to b */
const swing = (v, a, b) => { const s = add(a, b), k = 1 + dot(a, b); return k < .02 ? v : add(add(v, s, -dot(v, s) / k), b, 2 * dot(v, a)); };
const UP = [0, 1, 0], RA = REST.arms.map(a => unit(sub(a.m, a.S)));
export function bones(P, o = new Float32Array(NAMES.length * 12)) {
  const spine = unit(sub(P.C, P.H0)), nk = unit(sub(P.N, P.C)), tw = (y, a, g = 1) => { const Z = [-Math.sin(a), 0, Math.cos(a)], X = unit(cross(y, Z)); return [sc(X, g), y, sc(unit(cross(X, y)), g)]; };
  const tall = len(sub(P.C, P.H0)) / .4, hip = tw(spine, P.twist * .3); set(o, 0, hip[0], sc(hip[1], tall), hip[2], P.H0); { const a = tw(spine, P.twist * .62); set(o, 1, a[0], sc(a[1], tall), a[2], mix(P.H0, P.C, .45)); } { const a = tw(unit(add(spine, nk, .3)), P.twist, P.chest); set(o, 2, a[0], a[1], a[2], P.C); } { const a = tw(nk, P.twist * .5), l = Math.min(1.6, len(sub(P.N, P.C)) / .17); set(o, 3, a[0], sc(a[1], l), a[2], P.N); }
  /* the shirt hangs from the waist and comes along when it is ready: hem is how far it lags, forward and sideways */
  { const y = unit([spine[0] * .5 - P.hem[0], spine[1], -P.hem[1]]), a = tw(y, P.twist * .4); set(o, at.hem, a[0], a[1], a[2], mix(P.H0, P.C, .3)); }
  const ca = Math.cos(-P.pitch), sa = Math.sin(-P.pitch), cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), K = P.big, rot = v => { const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy; return [x * ca - v[1] * sa, x * sa + v[1] * ca, z]; }, on = v => add(P.H, rot(v), K); set(o, 4, sc(rot([1, 0, 0]), K), sc(rot(UP), K), sc(rot([0, 0, 1]), K), P.H);
  /* a piece on the head: turned about y, then x, then z, then scaled */
  const turn = (v, rz, rx, ry) => { let [x, y, z] = v, c = Math.cos(ry), s = Math.sin(ry); [x, z] = [x * c + z * s, z * c - x * s]; c = Math.cos(rx); s = Math.sin(rx); [y, z] = [y * c - z * s, z * c + y * s]; c = Math.cos(rz); s = Math.sin(rz); return [x * c - y * s, y * c + x * s, z]; };
  const piece = (n, v, rz = 0, rx = 0, k = 1, ky = 1, ry = 0) => { const q = K * Math.max(.002, k); set(o, at[n], sc(rot(turn([1, 0, 0], rz, rx, ry)), q), sc(rot(turn(UP, rz, rx, ry)), q * ky), sc(rot(turn([0, 0, 1], rz, rx, ry)), q), on(v)); };
  piece('gob', HEAD.gob, 0, 0, .15 + .85 * P.jaw, .1 + .9 * P.jaw); piece('tash', add(HEAD.tash, [.01 * P.tash, -.055 * P.tash, .03 * P.tash]), 0, -P.tash * .95);
  /* there are no lids. The back of each eye is skin, and to shut it the eye rolls over inside its own shape, so skin comes down across it from the top */
  S.forEach((n, i) => { const s = i ? 1 : -1, m = v => [v[0], v[1], v[2] * s], l = lim(P.lid, 0, 1.4), wide = 1 + Math.max(0, l - 1) * .3, a = unit([-.36, .6, s * .62]), o0 = unit([.8, .08, s * .62]), f = unit(add(o0, a, -dot(o0, a))), t = Math.acos(lim(2 * l - 1, -1, 1)), c = Math.cos(t), d = Math.sin(t), g = .148 / .094,
      roll = v => { const u = dot(v, a), w = dot(v, f); return add(add(v, a, u * (c - 1) - w * g * d), f, w * (c - 1) + u / g * d); }, axis = v => sc(rot(roll(v)), K * wide); set(o, at['eye' + n], axis([1, 0, 0]), axis(UP), axis([0, 0, 1]), on(add(m(HEAD.eye), [0, P.look * .008, 0]))); const b = m(HEAD.brow); b[1] += P.lift - .035 * (1 - Math.min(1, l)) + .03 * Math.max(0, l - 1); b[0] += .02 * (1 - Math.min(1, l)); piece('brow' + n, b, 0, s * lim(P.brow[i], -.6, .6)); });
  P.arms.forEach((g, i) => { const n = S[i], a = sub(g.m, g.S), b = sub(g.t, g.m), da = unit(a), db = unit(b), back = i ? cross(g.f, g.up) : cross(g.up, g.f), h1 = swing(UP, RA[i], da), h2 = unit(add(h1, back, 1.2)), la = lim(len(a) / HALF.arm, .75, 1.5), lb = lim(len(b) / HALF.fore, .75, 1.6), thin = l => l > 1 ? 1 / Math.sqrt(l) : 1; limb(o, at['arm' + n], g.S, a, h1, la, thin(la)); limb(o, at['el' + n], g.m, add(da, db), add(h1, h2)); limb(o, at['fore' + n], g.m, b, h2, lb, thin(lb));
    const Z = sc(back, i ? -1 : 1), k = g.big || 1; limb(o, at['hand' + n], g.t, g.f, Z, k, k); const crook = q => add(sc(g.f, Math.cos(q)), back, -Math.sin(q)), place = (nm, p, f) => { const y = unit(f), x = g.up, z = cross(x, y); set(o, at[nm + n], sc(x, k), sc(y, k), sc(z, k), p); }, finger = (A, B, kn, c) => { const f1 = crook(c); place(A, kn, f1); place(B, add(kn, f1, .1 * k), crook(c * 2.1)); };
    finger('fin', 'tip', add(g.t, g.f, .09 * k), g.curl); finger('ix', 'iy', add(add(g.t, g.f, .09 * k), g.up, .056 * k), g.first);
    const c = lim(g.curl / 1.3, 0, 1), d = mix(add(sc(g.f, .62), g.up, .78), add(add(sc(g.f, .8), g.up, -.2), back, -.62), c); limb(o, at['th' + n], add(add(g.t, g.up, .05 * k), back, -.012 * k), d, back, k, k); });
  P.legs.forEach((g, i) => { const n = S[i], a = sub(g.h, g.k), b = sub(g.k, g.t); limb(o, at['thigh' + n], g.h, a, [0, 0, 1], len(a) / HALF.leg); limb(o, at['shin' + n], g.k, b, [0, 0, 1], len(b) / HALF.leg);
    const r = (i ? -1 : 1) * .24 + g.turn, u = Math.cos(r), w = Math.sin(r), e = -g.y * .9, ce = Math.cos(e), se = Math.sin(e); set(o, at['foot' + n], [u * ce, u * se, -w], [-se, ce, 0], unit([w, 0, u]), g.t); });
  /* the clipboard: u is up the page, n is out of it. The top sheet turns on the clip */
  { const b = P.board, u = unit(b.u), n = unit(sub(b.n, sc(u, dot(b.n, u)))), x = cross(u, n); set(o, at.board, x, u, n, b.p); const c = Math.cos(b.flap), s = Math.sin(b.flap); set(o, at.page, x, add(sc(u, c), n, -s), add(sc(n, c), u, s), add(b.p, u, .2)); }
  limb(o, at.pen, P.pen.p, P.pen.d, [0, 0, 1]);
  return o;
}
