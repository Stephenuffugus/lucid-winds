/* The Monkey King as a skeleton. Both the sculpting tool and the game read this file, so the clay always fits the bones.
   bones(P) turns a pose in points into one frame per bone: 12 numbers, three axes and a place.
   Two plumes of seven points, a tail of seven, two flaps of tiger skin, a first finger and a thumb of their own, and the staff, which can be any length. */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => sc(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lim = (v, a, b) => Math.max(a, Math.min(b, v));
const S = ['F', 'N'], each = f => S.flatMap(s => f.map(n => n + s)), count = (n, k) => [...Array(k)].map((_, i) => n + i);
/* in front of x and above y nothing smears, so his eyes stay readable */
export const FACE = [-.04, 1.46];
export const KNOTS = 7, MOUTHS = 4;
export const NAMES = ['hips', 'waist', 'chest', 'neck', 'head', 'jaw', ...each(['arm', 'el', 'fore', 'hand', 'fin', 'tip', 'ix', 'iy', 'th', 'thigh', 'shin', 'foot', 'eye', 'lid', 'brow']), ...count('pF', KNOTS), ...count('pN', KNOTS), ...count('tail', KNOTS), ...count('mouth', MOUTHS), 'flapA', 'flapB', 'rod', 'capA', 'capB'];
const at = Object.fromEntries(NAMES.map((n, i) => [n, i]));
/* places on the head, from its centre. z is for the near side */
export const HEAD = { jaw: [.04, -.1, 0], eye: [.136, .03, .079], brow: [.178, .103, .078], mouth: [.279, -.112, 0], plume: { F: [-.05, .235, -.07], N: [-.05, .235, .07] } };
const HEAD0 = [0, 1.64, 0], on0 = v => add(HEAD0, v);
/* plumes: straight while they are sculpted, and a long bow up, back and over when he wears them. One step is LINK long at head size 1 */
export const LINK = .225, TAIL = .215, LINE = { F: unit([-.34, .94, -.16]), N: unit([-.34, .94, .16]) }, ROOT = [-.12, .84, 0];
export const BOW = s => { let a = 1.78, x = 0, y = 0; return [...Array(KNOTS)].map((_, i) => { const q = [x, y, s * (.03 * i + .012 * i * i)]; x += Math.cos(a) * LINK; y += Math.sin(a) * LINK; a += [.16, .28, .36, .4, .34, .2, 0][i]; return q; }); };
export const HALF = { arm: .44, leg: .43 }, REST = { H0: [0, .84, 0], C: [0, 1.28, 0], N: [0, 1.4, 0], H: HEAD0, twist: 0, chest: 1, yaw: 0, pitch: 0, big: 1, lid: 1, look: 0, brow: [0, 0], lift: 0, jaw: 0, mouth: -1, flap: [0, 0], rod: { p: [0, -.5, 0], d: [1, 0, 0], r: 1, a: .4, b: .4, on: 1 },
  arms: [-1, 1].map(s => ({ S: [0, 1.28, s * .22], m: [0, 1.143, s * .6382], t: [.02, 1.065, s * 1.071], f: [0, 0, s], up: [1, 0, 0], curl: 0, first: 0 })),
  legs: [-1, 1].map(s => ({ h: [0, .78, s * .1], k: [.03, .351, s * .11], t: [0, -.078, s * .12], y: 0, turn: 0 })),
  plumes: ['F', 'N'].map(n => [...Array(KNOTS)].map((_, i) => add(on0(HEAD.plume[n]), LINE[n], LINK * i))), tail: [...Array(KNOTS)].map((_, i) => [ROOT[0] - TAIL * i, ROOT[1], 0]) };
const set = (o, i, x, y, z, p) => { i *= 12; o[i] = x[0]; o[i + 1] = x[1]; o[i + 2] = x[2]; o[i + 3] = y[0]; o[i + 4] = y[1]; o[i + 5] = y[2]; o[i + 6] = z[0]; o[i + 7] = z[1]; o[i + 8] = z[2]; o[i + 9] = p[0]; o[i + 10] = p[1]; o[i + 11] = p[2]; };
/* y along d, z as near to n as it can be */
const limb = (o, i, p, d, n, along = 1, round = 1) => { const y = unit(d), z = unit(sub(n, sc(y, dot(n, y)))), x = cross(y, z); set(o, i, sc(x, round), sc(y, along), sc(z, round), p); return z; };
/* turn v by the shortest turn that takes a to b */
const swing = (v, a, b) => { const s = add(a, b), k = 1 + dot(a, b); return k < .02 ? v : add(add(v, s, -dot(v, s) / k), b, 2 * dot(v, a)); };
const UP = [0, 1, 0], RA = REST.arms.map(a => unit(sub(a.m, a.S)));
export function bones(P, o = new Float32Array(NAMES.length * 12)) {
  const spine = unit(sub(P.C, P.H0)), nk = unit(sub(P.N, P.C)), tw = (y, a, g = 1) => { const Z = [-Math.sin(a), 0, Math.cos(a)], X = unit(cross(y, Z)); return [sc(X, g), y, sc(unit(cross(X, y)), g)]; };
  const tall = len(sub(P.C, P.H0)) / .44, hip = tw(spine, P.twist * .3); set(o, 0, hip[0], sc(hip[1], tall), hip[2], P.H0); { const a = tw(spine, P.twist * .62, P.chest * .5 + .5); set(o, 1, a[0], sc(a[1], tall), a[2], mix(P.H0, P.C, .45)); } { const a = tw(unit(add(spine, nk, .4)), P.twist, P.chest); set(o, 2, a[0], a[1], a[2], P.C); } { const a = tw(nk, P.twist * .5), l = Math.min(1.5, len(sub(P.N, P.C)) / .12); set(o, 3, a[0], sc(a[1], l), a[2], P.N); }
  /* tiger skin: the front flap turns with the knee that is further forward, the back one with the other */
  P.flap.forEach((a, i) => { const c = Math.cos(a), s = Math.sin(a), X = hip[0], Y = hip[1]; set(o, at[i ? 'flapB' : 'flapA'], add(sc(X, c), Y, s), add(sc(Y, c), X, -s), hip[2], P.H0); });
  const ca = Math.cos(-P.pitch), sa = Math.sin(-P.pitch), cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), K = P.big, rot = v => { const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy; return [x * ca - v[1] * sa, x * sa + v[1] * ca, z]; }, on = v => add(P.H, rot(v), K); set(o, 4, sc(rot([1, 0, 0]), K), sc(rot(UP), K), sc(rot([0, 0, 1]), K), P.H);
  /* a piece on the head: first turned about z, then about x, then scaled */
  const piece = (n, v, rz = 0, rx = 0, k = 1, ky = 1) => { const c = Math.cos(rz), s = Math.sin(rz), C = Math.cos(rx), Q = Math.sin(rx), q = K * Math.max(.002, k); set(o, at[n], sc(rot([c, s * C, s * Q]), q), sc(rot([-s, c * C, c * Q]), q * ky), sc(rot([0, -Q, C]), q), on(v)); };
  piece('jaw', [HEAD.jaw[0], HEAD.jaw[1] - P.jaw * .035, 0], -P.jaw * .2);
  S.forEach((n, i) => { const s = i ? 1 : -1, m = v => [v[0], v[1], v[2] * s], wide = 1 + Math.max(0, P.lid - 1) * .45; piece('eye' + n, m(HEAD.eye), P.look, 0, wide); piece('lid' + n, m(HEAD.eye), -1.5 * (1 - Math.min(1.12, P.lid)), 0, wide); const b = m(HEAD.brow); b[1] += P.lift * (i ? 1 : .3); b[0] -= Math.max(0, b[1] - HEAD.brow[1]) * .5; piece('brow' + n, b, 0, s * lim(P.brow[i], -.5, .5)); });
  for (let i = 0; i < MOUTHS; i++) piece('mouth' + i, HEAD.mouth, 0, 0, P.mouth < 0 || P.mouth === i ? 1 : .001);
  /* each bone of a chain looks down the line, half way between the step before it and the step after */
  const chain = (name, L, l, side, k) => L.forEach((q, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)]; limb(o, at[name + i], q, sub(b, a), side, k * lim(len(sub(b, a)) / (Math.min(L.length - 1, i + 1) - Math.max(0, i - 1)) / (l * k), .7, 1.5), k); }), flatways = rot([0, 0, 1]);
  chain('pF', P.plumes[0], LINK, flatways, K); chain('pN', P.plumes[1], LINK, flatways, K); chain('tail', P.tail, TAIL, [0, 0, 1], 1);
  P.arms.forEach((g, i) => { const n = S[i], a = sub(g.m, g.S), b = sub(g.t, g.m), da = unit(a), db = unit(b), back = i ? cross(g.f, g.up) : cross(g.up, g.f), h1 = swing(UP, RA[i], da), h2 = unit(add(h1, back, 1.2)), la = lim(len(a) / HALF.arm, .75, 1.5), lb = lim(len(b) / HALF.arm, .75, 1.6), thin = l => l > 1 ? 1 / Math.sqrt(l) : 1; limb(o, at['arm' + n], g.S, a, h1, la, thin(la)); limb(o, at['el' + n], g.m, add(da, db), add(h1, h2)); limb(o, at['fore' + n], g.m, b, h2, lb, thin(lb));
    const Z = sc(back, i ? -1 : 1), k = g.big || 1; limb(o, at['hand' + n], g.t, g.f, Z, k, k); const bend = q => add(sc(g.f, Math.cos(q)), back, -Math.sin(q)), place = (nm, p, f) => { const y = unit(f), x = g.up, z = cross(x, y); set(o, at[nm + n], sc(x, k), sc(y, k), sc(z, k), p); }, finger = (A, B, kn, c) => { const f1 = bend(c); place(A, kn, f1); place(B, add(kn, f1, .1 * k), bend(c * 2.1)); };
    finger('fin', 'tip', add(g.t, g.f, .09 * k), g.curl); finger('ix', 'iy', add(add(g.t, g.f, .09 * k), g.up, .056 * k), g.first);
    const c = lim(g.curl / 1.3, 0, 1), d = mix(add(sc(g.f, .62), g.up, .78), add(add(sc(g.f, .8), g.up, -.2), back, -.62), c); limb(o, at['th' + n], add(add(add(g.t, g.f, .0), g.up, .05 * k), back, -.012 * k), d, back, k, k); });
  P.legs.forEach((g, i) => { const n = S[i], a = sub(g.h, g.k), b = sub(g.k, g.t); limb(o, at['thigh' + n], g.h, a, [0, 0, 1], len(a) / HALF.leg); limb(o, at['shin' + n], g.k, b, [0, 0, 1], len(b) / HALF.leg); const r = (i ? -1 : 1) * .2 + g.turn, u = Math.cos(r), w = Math.sin(r), e = -g.y * .9, ce = Math.cos(e), se = Math.sin(e); set(o, at['foot' + n], [u * ce, u * se, -w], [-se, ce, 0], unit([w, 0, u]), g.t); });
  /* the staff: a shaft pulled to the length it has, and two gold ends that keep theirs */
  { const g = P.rod, k = Math.max(.001, g.on), r = g.r * k, L = (g.a + g.b) / .8 * k, d = unit(g.d); limb(o, at.rod, add(g.p, d, (g.a - g.b) / 2), d, [0, 0, 1], L, r); limb(o, at.capA, add(g.p, d, g.a), d, [0, 0, 1], k * (.6 + .4 * g.r), r); limb(o, at.capB, add(g.p, d, -g.b), d, [0, 0, 1], k * (.6 + .4 * g.r), r); }
  return o; }
