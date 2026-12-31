/* Dracula as a skeleton. Both the sculpting tool and the game read this file, so the clay always fits the bones.
   bones(P) turns a pose in points into one frame per bone: 12 numbers, three axes and a place. */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => sc(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lim = (v, a, b) => Math.max(a, Math.min(b, v));
const S = ['F', 'N'], each = f => S.flatMap(s => f.map(n => n + s));
/* in front of x and above y nothing smears, so his eyes stay readable */
export const FACE = [-.08, 1.74];
export const COLS = 7, ROWS = 4, MOUTHS = 4;
export const NAMES = ['hips', 'waist', 'chest', 'neck', 'head', 'jaw', ...each(['arm', 'el', 'fore', 'hand', 'fin', 'tip', 'thigh', 'shin', 'foot', 'eye', 'lid', 'brow', 'tashA', 'tashB', 'cheek', 'ear']), 'lock0', 'lock1', 'lock2', ...[0, 1, 2, 3].map(i => 'mouth' + i), ...[...Array(COLS * ROWS).keys()].map(i => 'c' + i)];
const at = Object.fromEntries(NAMES.map((n, i) => [n, i]));
/* places on the head, from its centre. z is for the near side */
export const HEAD = { jaw: [.02, -.1, 0], eye: [.15, .045, .083], brow: [.195, .135, .085], tashA: [.235, -.1, .015], tashB: [.205, -.15, .165], cheek: [.05, -.09, .04], ear: [-.03, .0, .17], lock: [-.19, -.06, .11], mouth: [.175, -.17, 0] };
/* the cloak as it hangs: a from -1 (far edge) to 1 (near edge), u from 0 (shoulders) to 1 (hem) */
export const cloakAt = (a, u) => { const b = Math.abs(a), d = unit([-.3 - .16 * (1 - b), -1, a * .46]); return [-.06 - Math.sqrt(Math.max(0, 1 - a * a)) * .15 + b * .03 + d[0] * 1.5 * u, 1.69 - b * .1 + d[1] * 1.5 * u, a * .25 + d[2] * 1.5 * u]; };
const hang = () => [...Array(COLS)].map((_, c) => [...Array(ROWS)].map((_, r) => cloakAt(c / (COLS - 1) * 2 - 1, r / (ROWS - 1))));
export const REST = { H0: [0, 1.0, 0], C: [0, 1.56, 0], N: [0, 1.76, 0], H: [0, 2.04, 0], twist: 0, chest: 1, yaw: 0, pitch: 0, big: 1, lid: 1, look: 0, brow: [0, 0], lift: 0, tash: [0, 0], cheek: 1, jaw: 0, mouth: -1, ear: 0, lock: [0, 0, 0], bare: 0,
  arms: [-1, 1].map(s => ({ S: [0, 1.57, s * .24], m: [0, 1.42, s * .64], t: [.02, 1.35, s * 1.06], f: [0, 0, s], up: [1, 0, 0], curl: 0 })),
  legs: [-1, 1].map(s => ({ h: [0, .94, s * .11], k: [.06, .5, s * .14], t: [0, .06, s * .17], y: 0, turn: 0 })), cloak: hang() };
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
  piece('jaw', [HEAD.jaw[0], HEAD.jaw[1] - P.jaw * .045, 0], -P.jaw * .2);
  S.forEach((n, i) => { const s = i ? 1 : -1, m = v => [v[0], v[1], v[2] * s], wide = 1 + Math.max(0, P.lid - 1) * .4; piece('eye' + n, m(HEAD.eye), P.look, 0, wide); piece('lid' + n, m(HEAD.eye), -1.5 * (1 - Math.min(1.12, P.lid)), 0, wide); const b = m(HEAD.brow); b[1] += P.lift * (i ? 1 : .35); piece('brow' + n, b, 0, s * P.brow[i]); const h = P.bare ? .001 : 1;
    piece('tashA' + n, m(HEAD.tashA), 0, s * P.tash[0], h); const r = sub(HEAD.tashB, HEAD.tashA), c = Math.cos(P.tash[0]), w = Math.sin(P.tash[0]); piece('tashB' + n, m(add(HEAD.tashA, [r[0], r[1] * c - r[2] * w, r[1] * w + r[2] * c])), 0, s * (P.tash[0] + P.tash[1]), h); piece('cheek' + n, m(HEAD.cheek), 0, 0, P.cheek); piece('ear' + n, m(HEAD.ear), P.ear, s * P.ear * .4); });
  [-1, 0, 1].forEach((q, i) => piece('lock' + i, [HEAD.lock[0] - (q ? 0 : .03), HEAD.lock[1], q * HEAD.lock[2]], P.lock[i], q * P.lock[i] * .3)); for (let i = 0; i < MOUTHS; i++) piece('mouth' + i, HEAD.mouth, 0, 0, P.mouth < 0 || P.mouth === i ? 1 : .001);
  P.arms.forEach((g, i) => { const n = S[i], a = sub(g.m, g.S), b = sub(g.t, g.m), da = unit(a), db = unit(b), back = i ? cross(g.f, g.up) : cross(g.up, g.f), h1 = swing(UP, RA[i], da), h2 = unit(add(h1, back, 1.2)), la = lim(len(a) / .427, .75, 1.5), lb = lim(len(b) / .427, .75, 1.6), thin = l => l > 1 ? 1 / Math.sqrt(l) : 1; limb(o, at['arm' + n], g.S, a, h1, la, thin(la)); limb(o, at['el' + n], g.m, add(da, db), add(h1, h2)); limb(o, at['fore' + n], g.m, b, h2, lb, thin(lb));
    const Z = sc(back, i ? -1 : 1), k = g.big || 1; limb(o, at['hand' + n], g.t, g.f, Z, k, k); const kn = add(g.t, g.f, .09 * k), bend = q => add(sc(g.f, Math.cos(q)), back, -Math.sin(q)), f1 = bend(g.curl), f2 = bend(g.curl * 2.1), side = q => cross(g.up, q); const place = (nm, p, f) => { const y = unit(f), x = g.up, z = cross(x, y); set(o, at[nm + n], sc(x, k), sc(y, k), sc(z, k), p); }; place('fin', kn, f1); place('tip', add(kn, f1, .085 * k), f2); });
  P.legs.forEach((g, i) => { const n = S[i], a = sub(g.h, g.k), b = sub(g.k, g.t); limb(o, at['thigh' + n], g.h, a, [0, 0, 1], len(a) / .445); limb(o, at['shin' + n], g.k, b, [0, 0, 1], len(b) / .445); const r = (i ? -1 : 1) * .22 + g.turn, u = Math.cos(r), w = Math.sin(r), e = -g.y * .9, ce = Math.cos(e), se = Math.sin(e); set(o, at['foot' + n], [u * ce, u * se, -w], [-se, ce, 0], unit([w, 0, u]), g.t); });
  /* the cloak: a net of 28 points, each bone stretched between its neighbours */
  const G = P.cloak; for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) { const c0 = Math.max(0, c - 1), c1 = Math.min(COLS - 1, c + 1), r0 = Math.max(0, r - 1), r1 = Math.min(ROWS - 1, r + 1), y = sc(sub(G[c][r1], G[c][r0]), 1 / (r1 - r0)), z = sc(sub(G[c1][r], G[c0][r]), 1 / (c1 - c0)); set(o, at.c0 + c * ROWS + r, unit(cross(y, z)), y, z, G[c][r]); }
  return o; }
