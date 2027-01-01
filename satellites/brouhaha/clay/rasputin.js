/* Rasputin as a skeleton. Both the sculpting tool and the game read this file, so the clay always fits the bones.
   bones(P) turns a pose in points into one frame per bone: 12 numbers, three axes and a place.
   His robe is one closed ring of 32 points, his beard a chain of six, each lock of hair a chain of three. */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => sc(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lim = (v, a, b) => Math.max(a, Math.min(b, v));
const S = ['F', 'N'], each = f => S.flatMap(s => f.map(n => n + s));
/* in front of x and above y nothing smears, so his eyes stay readable */
export const FACE = [-.08, 1.8];
export const ROUND = 8, ROWS = 4, MOUTHS = 4, BEARD = 6, LOCKS = ['F', 'N', 'B'];
export const NAMES = ['hips', 'waist', 'chest', 'neck', 'head', 'jaw', ...each(['arm', 'el', 'fore', 'cuff', 'hand', 'fin', 'tip', 'thigh', 'shin', 'foot', 'eye', 'lid', 'brow', 'whisk', 'cheek']), ...[...Array(BEARD).keys()].map(i => 'b' + i), ...LOCKS.flatMap(n => [0, 1, 2].map(i => 'l' + n + i)), 'cross', ...[0, 1, 2, 3].map(i => 'mouth' + i), ...[...Array(ROUND * ROWS).keys()].map(i => 'r' + i)];
const at = Object.fromEntries(NAMES.map((n, i) => [n, i]));
/* places on the head, from its centre. z is for the near side */
export const HEAD = { jaw: [.02, -.1, 0], eye: [.142, .04, .09], brow: [.195, .13, .085], whisk: [.25, -.125, .012], cheek: [.05, -.09, .04], mouth: [.182, -.2, 0], beard: [.14, -.2, 0], lock: { F: [-.0, .02, -.17], N: [-.0, .02, .17], B: [-.17, .0, 0] } };
/* the robe as it hangs: a is the angle round him (0 in front, a quarter turn is his near side), u runs from the hips to the hem */
export const HEM = .17, TOP = 1.02, robeAt = (a, u, k = 1) => { const r = (.196 + .165 * u + .02 * Math.sin(u * 3.1)) * k; return [-.01 * u + Math.cos(a) * r, TOP + (HEM - TOP) * u, Math.sin(a) * r]; };
const ring = () => [...Array(ROUND)].map((_, c) => [...Array(ROWS)].map((_, r) => robeAt(c / ROUND * 6.28319, r / (ROWS - 1))));
const HEAD0 = [0, 2.04, 0], on0 = v => add(HEAD0, v);
/* every step of the beard is .092 long and every step of a lock .13, at head size 1 */
export const HAIRS = { beard: [[0, 0], [.028, -.088], [.04, -.179], [.044, -.271], [.044, -.363], [.04, -.455]], lock: { F: [[0, 0, 0], [-.012, -.128, -.018], [-.02, -.256, -.022]], N: [[0, 0, 0], [-.012, -.128, .018], [-.02, -.256, .022]], B: [[0, 0, 0], [-.03, -.126, 0], [-.045, -.255, 0]] } };
export const REST = { H0: [0, 1.0, 0], C: [0, 1.56, 0], N: [0, 1.76, 0], H: HEAD0, twist: 0, chest: 1, yaw: 0, pitch: 0, big: 1, lid: 1, look: 0, brow: [0, 0], lift: 0, whisk: 0, cheek: 1, jaw: 0, mouth: -1, bare: 0,
  arms: [-1, 1].map(s => ({ S: [0, 1.57, s * .24], m: [0, 1.42, s * .64], t: [.02, 1.35, s * 1.06], f: [0, 0, s], up: [1, 0, 0], curl: 0, sag: [0, 0, 0] })),
  legs: [-1, 1].map(s => ({ h: [0, .94, s * .11], k: [.06, .5, s * .14], t: [0, .06, s * .17], y: 0, turn: 0 })), robe: ring(), beard: HAIRS.beard.map(q => on0(add(HEAD.beard, [q[0], q[1], 0]))), locks: LOCKS.map(n => HAIRS.lock[n].map(q => on0(add(HEAD.lock[n], q)))), cross: { p: [.2, 1.3, .085], d: [0, -1, 0], n: [0, 0, 1] } };
const set = (o, i, x, y, z, p) => { i *= 12; o[i] = x[0]; o[i + 1] = x[1]; o[i + 2] = x[2]; o[i + 3] = y[0]; o[i + 4] = y[1]; o[i + 5] = y[2]; o[i + 6] = z[0]; o[i + 7] = z[1]; o[i + 8] = z[2]; o[i + 9] = p[0]; o[i + 10] = p[1]; o[i + 11] = p[2]; };
/* y along d, z as near to n as it can be */
const limb = (o, i, p, d, n, along = 1, round = 1) => { const y = unit(d), z = unit(sub(n, sc(y, dot(n, y)))), x = cross(y, z); set(o, i, sc(x, round), sc(y, along), sc(z, round), p); return z; };
/* turn v by the shortest turn that takes a to b */
const swing = (v, a, b) => { const s = add(a, b), k = 1 + dot(a, b); return k < .02 ? v : add(add(v, s, -dot(v, s) / k), b, 2 * dot(v, a)); };
const UP = [0, 1, 0], RA = REST.arms.map(a => unit(sub(a.m, a.S)));
export function bones(P, o = new Float32Array(NAMES.length * 12)) {
  const spine = unit(sub(P.C, P.H0)), nk = unit(sub(P.N, P.C)), tw = (y, a, g = 1) => { const Z = [-Math.sin(a), 0, Math.cos(a)], X = unit(cross(y, Z)); return [sc(X, g), y, sc(unit(cross(X, y)), g)]; };
  const tall = len(sub(P.C, P.H0)) / .56; { const a = tw(spine, P.twist * .3); set(o, 0, a[0], sc(a[1], tall), a[2], P.H0); } { const a = tw(spine, P.twist * .62, P.chest * .5 + .5); set(o, 1, a[0], sc(a[1], tall), a[2], mix(P.H0, P.C, .45)); } { const a = tw(unit(add(spine, nk, .4)), P.twist, P.chest); set(o, 2, a[0], a[1], a[2], P.C); } { const a = tw(nk, P.twist * .5), l = Math.min(1.5, len(sub(P.N, P.C)) / .2); set(o, 3, a[0], sc(a[1], l), a[2], P.N); }
  const ca = Math.cos(-P.pitch), sa = Math.sin(-P.pitch), cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), K = P.big, rot = v => { const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy; return [x * ca - v[1] * sa, x * sa + v[1] * ca, z]; }, on = v => add(P.H, rot(v), K); set(o, 4, sc(rot([1, 0, 0]), K), sc(rot(UP), K * (P.tall || 1)), sc(rot([0, 0, 1]), K), P.H);
  /* a piece on the head: first turned about z, then about x, then scaled */
  const piece = (n, v, rz = 0, rx = 0, k = 1, ky = 1) => { const c = Math.cos(rz), s = Math.sin(rz), C = Math.cos(rx), Q = Math.sin(rx), q = K * Math.max(.002, k); set(o, at[n], sc(rot([c, s * C, s * Q]), q), sc(rot([-s, c * C, c * Q]), q * ky), sc(rot([0, -Q, C]), q), on(v)); };
  piece('jaw', [HEAD.jaw[0], HEAD.jaw[1] - P.jaw * .045, 0], -P.jaw * .16);
  S.forEach((n, i) => { const s = i ? 1 : -1, m = v => [v[0], v[1], v[2] * s], wide = 1 + Math.max(0, P.lid - 1) * .4; piece('eye' + n, m(HEAD.eye), P.look, 0, wide); piece('lid' + n, m(HEAD.eye), -1.5 * (1 - Math.min(1.12, P.lid)), 0, wide); const b = m(HEAD.brow); b[1] += P.lift * (i ? 1 : .35); b[0] -= Math.max(0, b[1] - HEAD.brow[1]) * .75; piece('brow' + n, b, 0, s * Math.max(-.34, Math.min(.34, P.brow[i]))); const h = P.bare ? .001 : 1;
    piece('whisk' + n, m(HEAD.whisk), 0, s * P.whisk, P.bare ? .001 : 1); piece('cheek' + n, m(HEAD.cheek), 0, 0, P.cheek); });
  for (let i = 0; i < MOUTHS; i++) piece('mouth' + i, HEAD.mouth, 0, 0, P.mouth < 0 || P.mouth === i ? 1 : .001);
  /* hair hangs in chains: each bone looks down the line, half way between the step before it and the step after */
  const side = rot([0, 0, 1]), chain = (name, L, l) => L.forEach((q, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)]; limb(o, at[name + i], q, sub(b, a), side, K * lim(len(sub(b, a)) / (Math.min(L.length - 1, i + 1) - Math.max(0, i - 1)) / (l * K), .7, 1.4), K); }); chain('b', P.beard, .092); LOCKS.forEach((n, i) => chain('l' + n, P.locks[i], .129));
  /* the cross hangs from the end of the chain, wherever his chest and belly have taken it */
  { const q = REST.cross.p, on = (i, y) => [0, 1, 2].map(j => o[i * 12 + 9 + j] + o[i * 12 + j] * q[0] + o[i * 12 + 3 + j] * (q[1] - y) + o[i * 12 + 6 + j] * q[2]); limb(o, at.cross, mix(on(1, 1.252), on(2, 1.56), .4), P.cross.d, P.cross.n); }
  P.arms.forEach((g, i) => { const n = S[i], a = sub(g.m, g.S), b = sub(g.t, g.m), da = unit(a), db = unit(b), back = i ? cross(g.f, g.up) : cross(g.up, g.f), h1 = swing(UP, RA[i], da), h2 = unit(add(h1, back, 1.2)), la = lim(len(a) / .427, .75, 1.5), lb = lim(len(b) / .427, .75, 1.6), thin = l => l > 1 ? 1 / Math.sqrt(l) : 1; limb(o, at['arm' + n], g.S, a, h1, la, thin(la)); limb(o, at['el' + n], g.m, add(da, db), add(h1, h2)); limb(o, at['fore' + n], g.m, b, h2, lb, thin(lb)); limb(o, at['cuff' + n], mix(g.m, g.t, .5), add(db, g.sag), add(UP, h2, .7), lb);
    const Z = sc(back, i ? -1 : 1), k = g.big || 1; limb(o, at['hand' + n], g.t, g.f, Z, k, k); const kn = add(g.t, g.f, .094 * k), bend = q => add(sc(g.f, Math.cos(q)), back, -Math.sin(q)), f1 = bend(g.curl), f2 = bend(g.curl * 2.1), side = q => cross(g.up, q); const place = (nm, p, f) => { const y = unit(f), x = g.up, z = cross(x, y); set(o, at[nm + n], sc(x, k), sc(y, k), sc(z, k), p); }; place('fin', kn, f1); place('tip', add(kn, f1, .11 * k), f2); });
  P.legs.forEach((g, i) => { const n = S[i], a = sub(g.h, g.k), b = sub(g.k, g.t); limb(o, at['thigh' + n], g.h, a, [0, 0, 1], len(a) / .445); limb(o, at['shin' + n], g.k, b, [0, 0, 1], len(b) / .445); const r = (i ? -1 : 1) * .22 + g.turn, u = Math.cos(r), w = Math.sin(r), e = -g.y * .9, ce = Math.cos(e), se = Math.sin(e); set(o, at['foot' + n], [u * ce, u * se, -w], [-se, ce, 0], unit([w, 0, u]), g.t); });
  /* the robe: a closed net of 32 points, each bone stretched between its neighbours */
  const G = P.robe; for (let c = 0; c < ROUND; c++) for (let r = 0; r < ROWS; r++) { const c0 = (c + ROUND - 1) % ROUND, c1 = (c + 1) % ROUND, r0 = Math.max(0, r - 1), r1 = Math.min(ROWS - 1, r + 1), y = sc(sub(G[c][r1], G[c][r0]), 1 / (r1 - r0)), z = sc(sub(G[c1][r], G[c0][r]), .5); set(o, at.r0 + c * ROWS + r, unit(cross(y, z)), y, z, G[c][r]); }
  return o; }
