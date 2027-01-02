/* The Gingerbread Man as a skeleton. Both the sculpting tool and the game read this file, so the clay always fits the bones.
   bones(P) turns a pose in points into one frame per bone: 12 numbers, three axes and a place.
   He was cut out of a sheet: in the rest pose everything he has is thin along x. A curl of icing, two coat tails and a mouth are the loose parts, and three corners of him come off. */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => sc(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lim = (v, a, b) => Math.max(a, Math.min(b, v));
const S = ['F', 'N'], each = f => S.flatMap(s => f.map(n => n + s));
/* in front of x and above y nothing smears, so the eyes stay readable */
export const FACE = [-.1, 1.16];
export const NAMES = ['hips', 'waist', 'chest', 'neck', 'head', 'gob', 'curl', ...each(['arm', 'el', 'fore', 'hand', 'fin', 'tip', 'th', 'thigh', 'shin', 'foot', 'eye', 'brow']), 'hem', 'bit0', 'bit1', 'bit2'];
const at = Object.fromEntries(NAMES.map((n, i) => [n, i]));
/* places on the head, from its centre. z is for the near side */
export const HEAD = { gob: [.088, -.085, 0], eye: [.09, .035, .105], brow: [.098, .135, .105], curl: [0, .22, -.04] };
export const HALF = { arm: .35, fore: .345, leg: .255 }, W = .22, REST = { H0: [0, .62, 0], C: [0, 1.02, 0], N: [0, 1.12, 0], H: [0, 1.37, 0], twist: 0, chest: 1, yaw: 0, pitch: 0, big: 1, lid: 1, look: 0, brow: [0, 0], lift: 0, jaw: 1, curl: [0, 0], hem: [0, 0], bits: [1, 1, 1],
  arms: [-1, 1].map(s => ({ S: [0, 1.03, s * W], m: [0, 1.0, s * (W + .35)], t: [0, .97, s * (W + .69)], f: [0, 0, s], up: [0, 1, 0], curl: 0 })),
  legs: [-1, 1].map(s => ({ h: [0, .58, s * .1], k: [0, .325, s * .115], t: [0, .07, s * .13], y: 0 })) };
const set = (o, i, x, y, z, p) => { i *= 12; o[i] = x[0]; o[i + 1] = x[1]; o[i + 2] = x[2]; o[i + 3] = y[0]; o[i + 4] = y[1]; o[i + 5] = y[2]; o[i + 6] = z[0]; o[i + 7] = z[1]; o[i + 8] = z[2]; o[i + 9] = p[0]; o[i + 10] = p[1]; o[i + 11] = p[2]; };
/* y along d, z as near to n as it can be */
const limb = (o, i, p, d, n, along = 1, round = 1) => { const y = unit(d), z = unit(sub(n, sc(y, dot(n, y)))), x = cross(y, z); set(o, i, sc(x, round), sc(y, along), sc(z, round), p); return z; };
/* turn v by the shortest turn that takes a to b */
const swing = (v, a, b) => { const s = add(a, b), k = 1 + dot(a, b); return k < .02 ? v : add(add(v, s, -dot(v, s) / k), b, 2 * dot(v, a)); };
const UP = [0, 1, 0], RA = REST.arms.map(a => unit(sub(a.m, a.S)));
export function bones(P, o = new Float32Array(NAMES.length * 12)) {
  const spine = unit(sub(P.C, P.H0)), nk = unit(sub(P.N, P.C)), tw = (y, a, g = 1) => { const Z = [-Math.sin(a), 0, Math.cos(a)], X = unit(cross(y, Z)); return [sc(X, g), y, sc(unit(cross(X, y)), g)]; };
  const tall = len(sub(P.C, P.H0)) / .4, hip = tw(spine, P.twist * .84); set(o, 0, hip[0], sc(hip[1], tall), hip[2], P.H0); { const a = tw(spine, P.twist * .92); set(o, 1, a[0], sc(a[1], tall), a[2], mix(P.H0, P.C, .5)); } { const a = tw(unit(add(spine, nk, .3)), P.twist, P.chest); set(o, 2, a[0], a[1], a[2], P.C); } { const a = tw(nk, P.twist * .6 - P.yaw * .4), l = lim(len(sub(P.N, P.C)) / .1, .8, 1.6); set(o, 3, a[0], sc(a[1], l), a[2], P.N); }
  /* the coat tails hang from the waist and come along when they are ready */
  { const y = unit([spine[0] - P.hem[0], spine[1], spine[2] - P.hem[1]]), a = tw(y, P.twist * .84); set(o, at.hem, a[0], a[1], a[2], mix(P.H0, P.C, .12)); }
  { const p = add(add(P.H0, hip[2], .17), spine, -.04), k = Math.max(.002, P.bits[2]); set(o, at.bit2, sc(hip[0], k), sc(hip[1], k), sc(hip[2], k), p); }
  const ca = Math.cos(-P.pitch), sa = Math.sin(-P.pitch), cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), K = P.big, rot = v => { const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy; return [x * ca - v[1] * sa, x * sa + v[1] * ca, z]; }, on = v => add(P.H, rot(v), K); set(o, 4, sc(rot([1, 0, 0]), K), sc(rot(UP), K), sc(rot([0, 0, 1]), K), P.H);
  const turn = (v, rz, rx) => { let [x, y, z] = v, c = Math.cos(rx), s = Math.sin(rx); [y, z] = [y * c - z * s, z * c + y * s]; c = Math.cos(rz); s = Math.sin(rz); return [x * c - y * s, y * c + x * s, z]; };
  const piece = (n, v, rz = 0, rx = 0, k = 1, ky = 1) => { const q = K * Math.max(.002, k); set(o, at[n], sc(rot(turn([1, 0, 0], rz, rx)), q), sc(rot(turn(UP, rz, rx)), q * ky), sc(rot(turn([0, 0, 1], rz, rx)), q), on(v)); };
  piece('gob', HEAD.gob, 0, 0, .84 + .16 * P.jaw, .3 + .75 * P.jaw); piece('curl', HEAD.curl, P.curl[0], P.curl[1]); [-1, 1].forEach((s, i) => piece('bit' + i, [0, .0, s * .25], 0, 0, P.bits[i]));
  /* a currant cannot shut, so he squashes it flat, and the icing round it does the rest */
  S.forEach((n, i) => { const s = i ? 1 : -1, l = lim(P.lid, .08, 1.35), e = HEAD.eye, b = HEAD.brow; piece('eye' + n, [e[0], e[1] + P.look * .018 - .02 * (1 - Math.min(1, l)), e[2] * s], 0, 0, 1 + Math.max(0, l - 1) * .4, Math.min(1, l)); piece('brow' + n, [b[0], b[1] + P.lift - .04 * (1 - Math.min(1, l)), b[2] * s], 0, s * lim(P.brow[i], -.6, .6)); });
  P.arms.forEach((g, i) => { const n = S[i], a = sub(g.m, g.S), b = sub(g.t, g.m), da = unit(a), db = unit(b), h1 = swing(UP, RA[i], da), h2 = unit(add(h1, g.up, .8)), la = lim(len(a) / HALF.arm, .6, 1.7), lb = lim(len(b) / HALF.fore, .6, 1.7), thin = l => l > 1 ? 1 / Math.sqrt(l) : 1; limb(o, at['arm' + n], g.S, a, h1, la, thin(la)); limb(o, at['el' + n], g.m, add(da, db), add(h1, h2)); limb(o, at['fore' + n], g.m, b, h2, lb, thin(lb));
    const back = i ? cross(g.f, g.up) : cross(g.up, g.f), k = g.big || 1, place = (nm, p, f, x) => { const y = unit(f), z = cross(x, y); set(o, at[nm + n], sc(x, k), sc(y, k), sc(z, k), p); }, crook = q => add(sc(g.f, Math.cos(q)), back, -Math.sin(q)); place('hand', g.t, g.f, g.up);
    const A = add(g.t, g.f, .065 * k), f1 = crook(g.curl), f2 = crook(g.curl * 2.15); place('fin', A, f1, g.up); place('tip', add(A, f1, .07 * k), f2, g.up);
    /* the thumb lies along the side when he is open, and comes across in front when he shuts */
    const c = lim(g.curl / 1.25, 0, 1), d = unit(mix(g.up, add(add(sc(g.f, .55), g.up, .2), back, -.75), c)); limb(o, at['th' + n], add(add(g.t, g.up, .045 * k), back, -.02 * k * c), d, g.f, k, k); });
  const L = Math.sin(P.twist * .7), M = Math.cos(P.twist * .7); P.legs.forEach((g, i) => { const n = S[i], a = sub(g.h, g.k), b = sub(g.k, g.t); limb(o, at['thigh' + n], g.h, a, [-L, 0, M], lim(len(a) / HALF.leg, .6, 1.7)); limb(o, at['shin' + n], g.k, b, [-L, 0, M], lim(len(b) / HALF.leg, .6, 1.7));
    const r = .3 * P.twist, u = Math.cos(r), w = Math.sin(r), e = -g.y * .9, ce = Math.cos(e), se = Math.sin(e); set(o, at['foot' + n], [u * ce, u * se, w], [-se, ce, 0], unit([-w, 0, u]), g.t); });
  return o;
}
