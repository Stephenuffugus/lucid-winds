/* Bigfoot as a skeleton. Both the sculpting tool and the game read this file, so the clay always fits the bones.
   bones(P) turns a pose in points into one frame per bone: 12 numbers, three axes and a place. */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => sc(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lim = (v, a, b) => Math.max(a, Math.min(b, v));
const S = ['F', 'N'], each = f => S.flatMap(s => f.map(n => n + s));
/* in front of x and above y nothing smears, so his eyes stay readable */
export const FACE = [-.02, 1.5];
export const MOUTHS = 4;
export const NAMES = ['hips', 'waist', 'chest', 'head', 'jaw', 'crown', 'beardA', 'beardB', ...each(['arm', 'el', 'fore', 'hand', 'fin', 'tip', 'pad', 'thigh', 'shin', 'foot', 'eye', 'lid', 'brow', 'ruff']), ...[0, 1, 2, 3].map(i => 'mouth' + i)];
const at = Object.fromEntries(NAMES.map((n, i) => [n, i]));
/* places on the head, from its centre. z is for the near side */
export const HEAD = { jaw: [.05, -.12, 0], eye: [.212, .062, .088], brow: [.235, .15, .085], crown: [-.07, .27, 0], beardA: [.235, -.215, 0], beardB: [.265, -.375, 0], ruff: [.0, -.08, .23], mouth: [.314, -.135, 0] };
export const REST = { H0: [0, .98, 0], C: [0, 1.48, 0], H: [.12, 1.73, 0], twist: 0, chest: 1, yaw: 0, pitch: 0, big: 1, lid: 1, look: 0, brow: [0, 0], lift: 0, jaw: 0, mouth: -1, crown: [0, 0], beard: [0, 0, 0], ruff: 0, pad: [0, 0],
  arms: [-1, 1].map(s => { const f = unit([.12, -.62, s * .78]), S = [0, 1.46, s * .37], m = add(S, f, .42); return { S, m, t: add(m, f, .42), f, up: unit(sub([1, 0, 0], sc(f, f[0]))), curl: 0 }; }),
  legs: [-1, 1].map(s => ({ h: [0, .92, s * .15], k: [.05, .51, s * .18], t: [0, .1, s * .2], y: 0, turn: 0 })) };
const set = (o, i, x, y, z, p) => { i *= 12; o[i] = x[0]; o[i + 1] = x[1]; o[i + 2] = x[2]; o[i + 3] = y[0]; o[i + 4] = y[1]; o[i + 5] = y[2]; o[i + 6] = z[0]; o[i + 7] = z[1]; o[i + 8] = z[2]; o[i + 9] = p[0]; o[i + 10] = p[1]; o[i + 11] = p[2]; };
/* y along d, z as near to n as it can be */
const limb = (o, i, p, d, n, along = 1, round = 1) => { const y = unit(d), z = unit(sub(n, sc(y, dot(n, y)))), x = cross(y, z); set(o, i, sc(x, round), sc(y, along), sc(z, round), p); return z; };
/* turn v by the shortest turn that takes a to b */
const swing = (v, a, b) => { const s = add(a, b), k = 1 + dot(a, b); return k < .02 ? v : add(add(v, s, -dot(v, s) / k), b, 2 * dot(v, a)); };
const UP = [0, 1, 0], RA = REST.arms.map(a => unit(sub(a.m, a.S))), LT = len(sub(REST.legs[0].h, REST.legs[0].k)), LS = len(sub(REST.legs[0].k, REST.legs[0].t)), H1 = REST.arms.map(a => { const y = unit(sub(a.m, a.S)); return unit(sub(UP, sc(y, dot(UP, y)))); });
export const FIN = .125, TIP = .095;
export function bones(P, o = new Float32Array(NAMES.length * 12)) {
  const spine = unit(sub(P.C, P.H0)), tw = (y, a, g = 1) => { const Z = [-Math.sin(a), 0, Math.cos(a)], X = unit(cross(y, Z)); return [sc(X, g), y, sc(unit(cross(X, y)), g)]; }, put = (n, a, k, p) => set(o, at[n], a[0], sc(a[1], k), a[2], p);
  const tall = len(sub(P.C, P.H0)) / .5; put('hips', tw(spine, P.twist * .25), tall, P.H0); put('waist', tw(spine, P.twist * .6, P.chest * .5 + .5), tall, mix(P.H0, P.C, .45)); put('chest', tw(spine, P.twist, P.chest), 1, P.C);
  const ca = Math.cos(-P.pitch), sa = Math.sin(-P.pitch), cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), K = P.big, rot = v => { const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy; return [x * ca - v[1] * sa, x * sa + v[1] * ca, z]; }, on = v => add(P.H, rot(v), K); set(o, at.head, sc(rot([1, 0, 0]), K), sc(rot(UP), K * (P.tall || 1)), sc(rot([0, 0, 1]), K), P.H);
  /* a piece on the head: first turned about z, then about x, then scaled */
  const piece = (n, v, rz = 0, rx = 0, k = 1, ky = 1) => { const c = Math.cos(rz), s = Math.sin(rz), C = Math.cos(rx), Q = Math.sin(rx), q = K * Math.max(.002, k); set(o, at[n], sc(rot([c, s * C, s * Q]), q), sc(rot([-s, c * C, c * Q]), q * ky), sc(rot([0, -Q, C]), q), on(v)); };
  const drop = P.jaw * .05; piece('jaw', add(HEAD.jaw, [0, -drop, 0]), -P.jaw * .12); piece('crown', HEAD.crown, P.crown[0], P.crown[1]);
  { const [a, b, z] = P.beard, d = sub(HEAD.beardB, HEAD.beardA), c = Math.cos(a), s = Math.sin(a), cz = Math.cos(z), sz = Math.sin(z), A = add(HEAD.beardA, [0, -drop, 0]), x = d[0] * c - d[1] * s, y = d[0] * s + d[1] * c; piece('beardA', A, a, z); piece('beardB', add(A, [x, y * cz, y * sz]), a + b, z * 1.7); }
  S.forEach((n, i) => { const s = i ? 1 : -1, m = v => [v[0], v[1], v[2] * s], wide = 1 + Math.max(0, P.lid - 1) * .5; piece('eye' + n, m(HEAD.eye), P.look, 0, wide); piece('lid' + n, m(HEAD.eye), -1.5 * (1 - Math.min(1.12, P.lid)), 0, wide); const b = m(HEAD.brow); b[1] += P.lift * (i ? 1 : .5); b[0] -= Math.max(0, b[1] - HEAD.brow[1]) * .6; piece('brow' + n, b, 0, s * lim(P.brow[i], -.4, .4)); piece('ruff' + n, m(HEAD.ruff), P.ruff * .5, s * -P.ruff); });
  for (let i = 0; i < MOUTHS; i++) piece('mouth' + i, HEAD.mouth, 0, 0, P.mouth < 0 || P.mouth === i ? 1 : .001);
  const big = tw(spine, P.twist, 1);
  P.arms.forEach((g, i) => { const n = S[i], a = sub(g.m, g.S), b = sub(g.t, g.m), da = unit(a), db = unit(b), back = i ? cross(g.f, g.up) : cross(g.up, g.f), h1 = swing(H1[i], RA[i], da), h2 = unit(add(swing(h1, da, db), back, .7)), la = lim(len(a) / .42, .75, 1.5), lb = lim(len(b) / .42, .75, 1.6), thin = l => l > 1 ? 1 / Math.sqrt(l) : 1; limb(o, at['arm' + n], g.S, a, h1, la, thin(la)); limb(o, at['el' + n], g.m, add(da, db), add(h1, h2)); limb(o, at['fore' + n], g.m, b, h2, lb, thin(lb));
    /* the locks on a shoulder: half with his chest, half with the arm, and they bounce */
    { const s = i ? 1 : -1, y = unit(add(add(big[1], h1, .5), sc(big[2], s), -P.pad[i])), z = sub(big[2], sc(y, dot(big[2], y))); limb(o, at['pad' + n], g.S, y, z); }
    const Z = sc(back, i ? -1 : 1), k = g.big || 1; limb(o, at['hand' + n], g.t, g.f, Z, k, k); const kn = add(g.t, g.f, FIN * k), bend = q => add(sc(g.f, Math.cos(q)), back, -Math.sin(q)), f1 = bend(g.curl), f2 = bend(g.curl * 2.1); const place = (nm, p, f) => { const y = unit(f), x = g.up, z = cross(x, y); set(o, at[nm + n], sc(x, k), sc(y, k), sc(z, k), p); }; place('fin', kn, f1); place('tip', add(kn, f1, TIP * k), f2); });
  P.legs.forEach((g, i) => { const n = S[i], a = sub(g.h, g.k), b = sub(g.k, g.t); limb(o, at['thigh' + n], g.h, a, [0, 0, 1], len(a) / LT); limb(o, at['shin' + n], g.k, b, [0, 0, 1], len(b) / LS); /* g.flat: a foot that lands spreads */ const l = g.flat || 0, r = (i ? -1 : 1) * .2 + g.turn, u = Math.cos(r), w = Math.sin(r), e = -(g.toe ?? g.y * .7), ce = Math.cos(e), se = Math.sin(e); set(o, at['foot' + n], sc([u * ce, u * se, -w], 1 + .12 * l), sc([-se, ce, 0], 1 - .26 * l), sc(unit([w, 0, u]), 1 + .18 * l), [g.t[0], g.t[1] - .026 * l, g.t[2]]); });
  return o; }
