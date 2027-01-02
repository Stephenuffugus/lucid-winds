/* The Kraken as a skeleton. Both the sculpting tool and the game read this file, so the clay always fits the bones.
   bones(P) turns a pose in points into one frame per bone: 12 numbers, three axes and a place.
   There is not an elbow in him. Every limb is a row of short bones laid along a curve, and the turn from one end to the other is shared out evenly among them, so nothing ever kinks.
   The last five bones of each fist roll up like a fern. The tub, the water in it and the line on its little window are three separate things, because they do not agree. */
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => sc(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => add(sc(a, 1 - t), b, t), lim = (x, a, b) => Math.max(a, Math.min(b, x));
const S = ['F', 'N'], row = (n, k) => [...Array(k)].map((_, i) => n + i);
export const FACE = [.14, 1.16];
export const NAMES = ['hips', 'water', 'gauge', 'waist', 'chest', 'head', 'hat', 'jaw', 'ship', 'flag', ...S.flatMap(s => ['eye', 'pupil', 'lid', 'brow'].map(n => n + s)), ...S.flatMap(s => [...row('arm' + s, 4), ...row('tip' + s, 5), ...row('leg' + s, 5)]), ...[0, 1, 2].flatMap(i => row('thin' + i, 6))];
const at = Object.fromEntries(NAMES.map((n, i) => [n, i]));
/* places on the head, from its centre; the tub from its own middle; where the toy ship and the small flag wait while they are made */
export const ER = .112, HEAD = { eye: [.2, .045, .2], brow: [.27, .17, .19], jaw: [.2, -.175, 0], hat: [.03, .285, 0] }, TUBE = { lo: -.3, hi: .26, r0: .345, r1: .445, win: [1.12, -.155, .145] }, SHIP = [1.5, .3, 0], FLAG = [-1.5, .4, 0];
/* the lengths the limbs are made at: four pieces of arm, five of curl, four of leg and a toe, six of a thin one */
export const ARMS = [.21, .21, .21, .2], CURL = [.095, .09, .082, .074, .066], LEGS = [.1, .1, .1, .1, .17], THIN = .118;
const Z = [0, 0, 1], run = (p, d, L) => L.reduce((q, l) => [...q, add(q[q.length - 1], d, l)], [p]), TD = unit([-1, .2, 0]);
export const REST = { H0: [0, .62, 0], C: [0, 1.08, 0], H: [.02, 1.37, 0], twist: 0, turn: 0, tub: 0, chest: 1, yaw: 0, pitch: 0, big: 1, bare: 1, bulk: [1, 1], tide: 1, slosh: [0, 0], lid: 1, lids: [1, 1], look: [0, 0], pupil: 1, brow: [0, 0], lift: 0, jaw: 0, hat: [0, 0, 0],
  ship: { p: SHIP, rz: 0, ry: 0, o: 1 }, flag: { p: FLAG, rz: 0, ry: 0, o: 1 },
  arms: [-1, 1].map(s => ({ q: run([0, 1.06, s * .25], [0, 0, s], ARMS), n: [0, -1, 0], f: [0, 0, s], u: [0, -1, 0], curl: 0, k: 1 })),
  legs: [-1, 1].map(s => ({ q: [...run([0, .42, s * .17], [0, -1, 0], LEGS.slice(0, 4)).slice(0, 4), [0, .05, s * .17], [LEGS[4], .05, s * .17]], n: [1, 0, 0] })),
  thin: [-.25, 0, .25].map(z => ({ q: run([-.2, .86, z], TD, Array(6).fill(THIN)), n: [0, -1, 0], k: 1 })) };
const set = (o, i, x, y, z, p) => { i *= 12; o[i] = x[0]; o[i + 1] = x[1]; o[i + 2] = x[2]; o[i + 3] = y[0]; o[i + 4] = y[1]; o[i + 5] = y[2]; o[i + 6] = z[0]; o[i + 7] = z[1]; o[i + 8] = z[2]; o[i + 9] = p[0]; o[i + 10] = p[1]; o[i + 11] = p[2]; };
/* turn v by the shortest turn that takes a to b */
const swing = (v, a, b) => { const s = add(a, b), k = 1 + dot(a, b); return k < .02 ? v : add(add(v, s, -dot(v, s) / k), b, 2 * dot(v, a)); };
const flat = (v, d) => unit(sub(v, sc(d, dot(v, d))));
/* bones laid along points. n is where the suckers look at the root, m where they must look at the end; the twist between is shared out */
const chain = (o, name, q, L, n, m, k = 1, from = 0) => { const N = q.length - 1, d = [], z = []; for (let i = 0; i < N; i++) { d.push(unit(sub(q[i + 1], q[i]))); z.push(i ? swing(z[i - 1], d[i - 1], d[i]) : flat(n, d[0])); }
  let a = 0; if (m) { const e = d[N - 1], w = flat(m, e); a = Math.atan2(dot(cross(z[N - 1], w), e), dot(z[N - 1], w)); }
  for (let i = 0; i < N; i++) { const t = a * i / Math.max(1, N - 1), c = Math.cos(t), s = Math.sin(t), y = d[i], w = cross(y, z[i]), v = add(sc(z[i], c), w, s), l = len(sub(q[i + 1], q[i])) / L[i], r = k * (l > 1 ? 1 / Math.sqrt(l) : 1 + .25 * (1 - l)); set(o, at[name + (i + from)], sc(cross(y, v), r), sc(y, l), sc(v, r), q[i]); } return add(sc(z[N - 1], Math.cos(a)), cross(d[N - 1], z[N - 1]), Math.sin(a)); };
/* the rolled end of an arm: it turns toward the suckers, a little tighter with every bone */
export const roll = (p, f, u, c, k = 1) => { const q = [p]; let a = 0; CURL.forEach((l, i) => { a += c * (i ? 1.16 + .1 * i : .55); q.push(add(add(q[i], f, Math.cos(a) * l * k), u, Math.sin(a) * l * k)); }); return q; };
export function bones(P, o = new Float32Array(NAMES.length * 12)) {
  const tw = (a, t, g = 1) => { const c = Math.cos(a), s = Math.sin(a), C = Math.cos(t), Q = Math.sin(t), y = [-s, c, 0]; return [sc([c * C, s * C, Q], g), y, sc([-c * Q, -s * Q, C], g)]; }, put = (n, f, p, kx = 1, ky = kx, kz = kx) => set(o, at[n], sc(f[0], kx), sc(f[1], ky), sc(f[2], kz), p), on = (f, O, r) => add(add(add(O, f[0], r[0]), f[1], r[1]), f[2], r[2]);
  /* the tub tips by itself; whoever is in it leans as he likes */
  const T = tw(-P.tub, P.turn), O = P.at || P.H0; put('hips', T, O);
  { const k = lim(P.tide, 0, 1), y = -.14 + .375 * k, r = .8 + .2 * k, f = tw(-P.tub + P.slosh[0], 0); let w = f; if (P.slosh[1]) { const c = Math.cos(P.slosh[1]), s = Math.sin(P.slosh[1]); w = [f[0], add(sc(f[1], c), f[2], s), add(sc(f[2], c), f[1], -s)]; } put('water', w, on(T, O, [0, y, 0]), r, 1, r); const [a, lo] = TUBE.win; put('gauge', T, on(T, O, [Math.cos(a) * .4, lo, Math.sin(a) * .4]), 1, .04 + .96 * k, 1); }
  const d = sub(P.C, P.H0), a = -Math.atan2(d[0], d[1]), tall = len(d) / .46, wa = tw(a, P.twist * .5), ch = tw(a, P.twist, P.chest); put('waist', wa, mix(P.H0, P.C, .5), 1, lim(tall, .55, 1.4), 1); put('chest', ch, P.C);
  const ca = Math.cos(-P.pitch), sa = Math.sin(-P.pitch), cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), K = P.big * P.bulk[0], KY = P.big * P.bulk[1], rot = v => { const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy; return [x * ca - v[1] * sa, x * sa + v[1] * ca, z]; }, X = rot([1, 0, 0]), U = rot([0, 1, 0]), W = rot(Z), hd = v => add(add(add(P.H, X, v[0] * K), U, v[1] * KY), W, v[2] * K); set(o, at.head, sc(X, K), sc(U, KY), sc(W, K), P.H);
  const piece = (n, v, rz = 0, rx = 0, k = 1, ky = 1) => { const c = Math.cos(rz), s = Math.sin(rz), C = Math.cos(rx), Q = Math.sin(rx), q = Math.max(.002, k); set(o, at[n], sc(rot([c, s * C, s * Q]), q), sc(rot([-s, c * C, c * Q]), q * ky), sc(rot([0, -Q, C]), q), hd(v)); };
  piece('jaw', [HEAD.jaw[0], HEAD.jaw[1] - P.jaw * .05, 0], -P.jaw * .5); piece('hat', [HEAD.hat[0], HEAD.hat[1] + P.hat[0], 0], P.hat[1], P.hat[2], P.bare);
  S.forEach((n, i) => { const s = i ? 1 : -1, E = [HEAD.eye[0], HEAD.eye[1], s * HEAD.eye[2]], B = [HEAD.brow[0], HEAD.brow[1] + P.lift, s * HEAD.brow[2]], k = P.pupil, l = P.look, c = Math.cos(l[0] ), q = Math.sin(l[0]); piece('eye' + n, E); piece('lid' + n, E, -1.3 * (1 - Math.min(1.15, P.lid * P.lids[i])), 0); piece('brow' + n, B, 0, -s * lim(P.brow[i], -.5, .42), P.bare);
    { const x = rot([c, l[1], -q]), z = rot([q, 0, c]), y = cross(unit(z), unit(x)); set(o, at['pupil' + n], unit(x), sc(y, k), sc(unit(z), k), hd(E)); } });
  for (const [n, Q] of [['ship', P.ship], ['flag', P.flag]]) { const c = Math.cos(Q.rz), s = Math.sin(Q.rz), C = Math.cos(Q.ry), D = Math.sin(Q.ry), k = Math.max(.002, Q.o); set(o, at[n], sc([c * C, s * C, -D], k), sc([-s, c, 0], k), sc([c * D, s * D, C], k), Q.p); }
  P.arms.forEach((g, i) => { const n = S[i], e = chain(o, 'arm' + n, g.q, ARMS, g.n, g.u, g.k), f = unit(g.f), u = flat(g.u, f); chain(o, 'tip' + n, roll(g.q[4], f, u, g.curl, g.k), CURL.map(l => l), e, null, g.k); });
  P.legs.forEach((g, i) => chain(o, 'leg' + S[i], g.q, LEGS, g.n, null)); P.thin.forEach((g, i) => chain(o, 'thin' + i, g.q, Array(6).fill(THIN), g.n, null, g.k));
  return o; }
