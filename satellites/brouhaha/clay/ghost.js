/* The Ghost as a skeleton. Both the sculpting tool and the game read this file, so the clay always fits the bones.
   bones(P) turns a pose in points into one frame per bone: 12 numbers, three axes and a place.
   Nothing on him is in a hurry: the sheet hangs on two rings of strings, and the lower ring waits for the upper one; the top of it nods, and the ball goes where the ball goes. */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => sc(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lim = (v, a, b) => Math.max(a, Math.min(b, v));
const S = ['F', 'N'], each = f => S.flatMap(s => f.map(n => n + s));
/* in front of x and above y nothing smears, so the face stays readable */
export const FACE = [.06, 1.52];
export const NAMES = ['hips', 'waist', 'chest', 'neck', 'head', 'peak', 'ptip', 'jaw', 'mono', 'ruff', ...each(['arm', 'el', 'fore', 'bag', 'hand', 'fin', 'tip', 'ix', 'iy', 'th', 'eye', 'lid', 'brow']), 'sk0', 'sk1', 'sk2', 'sk3', 'hm0', 'hm1', 'hm2', 'hm3', 'ball', 'l0', 'l1', 'l2', 'candle'];
const at = Object.fromEntries(NAMES.map((n, i) => [n, i]));
/* places on the head, from its centre. z is for the near side */
export const HEAD = { peak: [-.05, .2, 0], ptip: [-.17, .365, 0], jaw: [.0, -.1, 0], eye: [.118, .03, .07], brow: [.15, .1, .07], mono: [.172, .03, .084] };
const HEAD0 = [.05, 1.68, 0];
/* the sheet: a ring at the waist, a ring at the knee, a ring at the hem */
const ring = (r, q, y) => [[r, 0], [0, q], [-r, 0], [0, -q]].map(([x, z]) => [x, y, z]);
export const WAIST = ring(.15, .16, 0), KNEE = ring(.24, .24, -.32), HEM = ring(.33, .31, -.64);
/* where the loose things lie while they are being made */
export const BALL = [-.9, .3, 0], LINK = [[-.9, .6, 0], [-.9, .72, 0], [-.9, .84, 0]], CANDLE = [-.9, 1.1, 0];
export const HALF = { arm: .34, fore: .38 }, REST = { H0: [0, .72, 0], C: [0, 1.28, 0], N: [.02, 1.45, 0], H: HEAD0, twist: 0, chest: 1, yaw: 0, pitch: 0, big: 1, lid: 1, look: 0, brow: [0, 0], lift: 0, jaw: 0, peak: [0, 0], ptip: [0, 0], mono: [0, 0, 0], ruff: [1, 1, 0], bag: [[0, 0, 0], [0, 0, 0]],
  arms: [-1, 1].map(s => ({ S: [0, 1.26, s * .19], m: [0, 1.175, s * .519], t: [.01, 1.08, s * .887], f: [0, 0, s], up: [1, 0, 0], curl: 0, first: 0 })), knee: KNEE.map(q => q.slice()), hem: HEM.map(q => q.slice()),
  ball: [...BALL, 0, 1], links: LINK.map(q => [...q, 0]), candle: [...CANDLE, 0, 1] };
const set = (o, i, x, y, z, p) => { i *= 12; o[i] = x[0]; o[i + 1] = x[1]; o[i + 2] = x[2]; o[i + 3] = y[0]; o[i + 4] = y[1]; o[i + 5] = y[2]; o[i + 6] = z[0]; o[i + 7] = z[1]; o[i + 8] = z[2]; o[i + 9] = p[0]; o[i + 10] = p[1]; o[i + 11] = p[2]; };
/* y along d, z as near to n as it can be */
const limb = (o, i, p, d, n, along = 1, round = 1) => { const y = unit(d), z = unit(sub(n, sc(y, dot(n, y)))), x = cross(y, z); set(o, i, sc(x, round), sc(y, along), sc(z, round), p); return z; };
/* turn v by the shortest turn that takes a to b */
const swing = (v, a, b) => { const s = add(a, b), k = 1 + dot(a, b); return k < .02 ? v : add(add(v, s, -dot(v, s) / k), b, 2 * dot(v, a)); };
const UP = [0, 1, 0], RA = REST.arms.map(a => unit(sub(a.m, a.S)));
export function bones(P, o = new Float32Array(NAMES.length * 12)) {
  const spine = unit(sub(P.C, P.H0)), nk = unit(sub(P.N, P.C)), tw = (y, a, g = 1) => { const Z = [-Math.sin(a), 0, Math.cos(a)], X = unit(cross(y, Z)); return [sc(X, g), y, sc(unit(cross(X, y)), g)]; };
  const tall = len(sub(P.C, P.H0)) / .56, hip = tw(spine, P.twist * .3); set(o, 0, hip[0], sc(hip[1], tall), hip[2], P.H0); { const a = tw(spine, P.twist * .62, 1 + (P.chest - 1) * .35); set(o, 1, a[0], sc(a[1], tall), a[2], mix(P.H0, P.C, .45)); } { const a = tw(unit(add(spine, nk, .3)), P.twist, P.chest); set(o, 2, a[0], a[1], a[2], P.C); } { const a = tw(nk, P.twist * .5), l = Math.min(1.5, len(sub(P.N, P.C)) / .17); set(o, 3, a[0], sc(a[1], l), a[2], P.N); }
  const ca = Math.cos(-P.pitch), sa = Math.sin(-P.pitch), cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), K = P.big, rot = v => { const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy; return [x * ca - v[1] * sa, x * sa + v[1] * ca, z]; }, on = v => add(P.H, rot(v), K); set(o, 4, sc(rot([1, 0, 0]), K), sc(rot(UP), K), sc(rot([0, 0, 1]), K), P.H);
  const turn = (v, rz, rx, ry) => { let [x, y, z] = v, c = Math.cos(ry), s = Math.sin(ry); [x, z] = [x * c + z * s, z * c - x * s]; c = Math.cos(rx); s = Math.sin(rx); [y, z] = [y * c - z * s, z * c + y * s]; c = Math.cos(rz); s = Math.sin(rz); return [x * c - y * s, y * c + x * s, z]; };
  const piece = (n, v, rz = 0, rx = 0, k = 1, ky = 1, ry = 0) => { const q = K * Math.max(.002, k); set(o, at[n], sc(rot(turn([1, 0, 0], rz, rx, ry)), q), sc(rot(turn(UP, rz, rx, ry)), q * ky), sc(rot(turn([0, 0, 1], rz, rx, ry)), q), on(v)); };
  piece('jaw', HEAD.jaw, -P.jaw * .42); piece('peak', HEAD.peak, P.peak[0], P.peak[1]); piece('ptip', add(HEAD.peak, turn(sub(HEAD.ptip, HEAD.peak), P.peak[0], P.peak[1], 0)), P.peak[0] + P.ptip[0], P.peak[1] + P.ptip[1]); piece('mono', add(HEAD.mono, [P.mono[0], P.mono[1], 0]), P.mono[2]);
  { const a = tw(unit(add(nk, rot(UP), .6)), P.twist * .5 + P.ruff[2], P.ruff[0]); set(o, at.ruff, a[0], sc(a[1], P.ruff[1]), a[2], P.N); }
  S.forEach((n, i) => { const s = i ? 1 : -1, m = v => [v[0], v[1], v[2] * s], wide = 1 + Math.max(0, P.lid - 1) * .4; piece('eye' + n, m(HEAD.eye), P.look, 0, wide); piece('lid' + n, m(HEAD.eye), -1.5 * (1 - Math.min(1.12, P.lid)), 0, wide); const b = m(HEAD.brow); b[1] += P.lift * (i ? 1 : .5); piece('brow' + n, b, 0, s * lim(P.brow[i], -.6, .6)); });
  P.arms.forEach((g, i) => { const n = S[i], a = sub(g.m, g.S), b = sub(g.t, g.m), da = unit(a), db = unit(b), back = i ? cross(g.f, g.up) : cross(g.up, g.f), h1 = swing(UP, RA[i], da), h2 = unit(add(h1, back, 1.2)), la = lim(len(a) / HALF.arm, .75, 1.5), lb = lim(len(b) / HALF.fore, .75, 1.6), thin = l => l > 1 ? 1 / Math.sqrt(l) : 1; limb(o, at['arm' + n], g.S, a, h1, la, thin(la)); limb(o, at['el' + n], g.m, add(da, db), add(h1, h2)); limb(o, at['fore' + n], g.m, b, h2, lb, thin(lb));
    const Z = sc(back, i ? -1 : 1), k = g.big || 1; limb(o, at['hand' + n], g.t, g.f, Z, k, k); const crook = q => add(sc(g.f, Math.cos(q)), back, -Math.sin(q)), place = (nm, p, f) => { const y = unit(f), x = g.up, z = cross(x, y); set(o, at[nm + n], sc(x, k), sc(y, k), sc(z, k), p); }, finger = (A, B, kn, c) => { const f1 = crook(c); place(A, kn, f1); place(B, add(kn, f1, .1 * k), crook(c * 2.1)); };
    finger('fin', 'tip', add(g.t, g.f, .09 * k), g.curl); finger('ix', 'iy', add(add(g.t, g.f, .09 * k), g.up, .056 * k), g.first);
    const c = lim(g.curl / 1.3, 0, 1), d = mix(add(sc(g.f, .62), g.up, .78), add(add(sc(g.f, .8), g.up, -.2), back, -.62), c); limb(o, at['th' + n], add(add(g.t, g.up, .05 * k), back, -.012 * k), d, back, k, k); });
  /* the sleeve hangs from the forearm and gets there after it */
  S.forEach((n, i) => { const a = at['fore' + n] * 12, b = at['bag' + n] * 12; for (let q = 0; q < 12; q++) o[b + q] = o[a + q]; for (let q = 0; q < 3; q++) o[b + 9 + q] += P.bag[i][q]; });
  for (let i = 0; i < 4; i++) { const a = add(P.H0, WAIST[i]), m = add(P.H0, P.knee[i]), e = add(P.H0, P.hem[i]), n = i % 2 ? [1, 0, 0] : [0, 0, 1]; limb(o, at['sk' + i], a, sub(a, m), n, len(sub(a, m)) / len(sub(WAIST[i], KNEE[i]))); limb(o, at['hm' + i], m, sub(m, e), n, len(sub(m, e)) / len(sub(KNEE[i], HEM[i]))); }
  const hang = (n, q, k = 1, f = k) => { const c = Math.cos(q[3]), s = Math.sin(q[3]); set(o, at[n], [c * k, s * k, 0], [-s * f, c * f, 0], [0, 0, k], q); };
  hang('ball', P.ball, P.ball[4]); P.links.forEach((q, i) => hang('l' + i, q)); hang('candle', P.candle, Math.max(.002, P.candle[4]));
  return o; }
