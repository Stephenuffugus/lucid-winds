/* The Goose as a skeleton. Both the sculpting tool and the game read this file, so the clay always fits the bones.
   bones(P) turns a pose in points into one frame per bone: 12 numbers, three axes and a place. */
const V = (a, b, c) => [a, b, c], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const NAMES = ['trunk', 'tail', 'n0', 'n1', 'n2', 'n3', 'n4', 'head', 'bill', 'jaw', 'eyeF', 'eyeN', 'lidF', 'lidN', 'brow', 'armF', 'bendF', 'foreF', 'wristF', 'handF', 'armN', 'bendN', 'foreN', 'wristN', 'handN', 'thighF', 'shinF', 'footF', 'thighN', 'shinN', 'footN', 'tuft', 'hat', 'propA', 'propB'];
export const HEAD = { bill: [.04, .03, 0], jaw: [.05, -.045, 0], eye: [.135, .088, .128], brow: [.0, .185, 0], tuft: [-.19, .1, 0],
  /* the beanie: where its rim lies, which way is up for it (pushed back, and a little over the near ear), and the pin its propeller turns on, which is not quite straight */
  cap: [-.045, .17, .008], up: [-.2, .97, .12], pin: [-.092, .382, .034], axle: [-.32, .93, .18] };
/* in front of x and above y nothing smears, so her eyes stay readable */
export const FACE = [.3, 1.76];
export const REST = { B: [0, .8], lean: 0, puff: 1, H: [.4, 1.92, 0], yaw: 0, pitch: 0, beak: 0, lid: 1, brow: 0, tail: 0, look: 0, tuft: 0, eyes: [[0, 0], [0, 0]], spin: 0, flop: 0, hat: 1,
  legs: [{ h: [-.04, .56, -.16], k: [-.06, .3, -.19], t: [0, .07, -.2], y: 0, turn: 0 }, { h: [-.04, .56, .16], k: [-.06, .3, .19], t: [0, .07, .2], y: 0, turn: 0 }],
  wings: [{ S: [.14, .93, -.27], m: [.02, 1.06, -.63], tip: [-.1, 1.14, -1.0], n: [0, 1, 0] }, { S: [.14, .93, .27], m: [.02, 1.06, .63], tip: [-.1, 1.14, 1.0], n: [0, 1, 0] }] };
const set = (o, i, x, y, z, p) => { i *= 12; o[i] = x[0]; o[i + 1] = x[1]; o[i + 2] = x[2]; o[i + 3] = y[0]; o[i + 4] = y[1]; o[i + 5] = y[2]; o[i + 6] = z[0]; o[i + 7] = z[1]; o[i + 8] = z[2]; o[i + 9] = p[0]; o[i + 10] = p[1]; o[i + 11] = p[2]; };
const sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
/* y along d, z as near to n as it can be */
const limb = (o, i, p, d, n, along = 1, round = 1) => { const y = unit(d), z = unit(sub(n, sc(y, dot(n, y)))), x = cross(y, z); set(o, i, sc(x, round), sc(y, along), sc(z, round), p); };
/* v turned about the axis a */
const turned = (v, a, w) => { const c = Math.cos(w), s = Math.sin(w), q = cross(a, v), d = dot(a, v) * (1 - c); return [v[0] * c + q[0] * s + a[0] * d, v[1] * c + q[1] * s + a[1] * d, v[2] * c + q[2] * s + a[2] * d]; };
/* the two blades lie across her, so that they are seen from the side when they stand still */
export const AXLE = unit(HEAD.axle), BLADE = unit(cross(cross(AXLE, [.94, 0, .34]), AXLE));
const L0 = {}; let out = null;
export const root = P => { const c = Math.cos(P.lean), s = Math.sin(P.lean); return [P.B[0] + .36 * c + .2 * s, P.B[1] - .36 * s + .2 * c, 0]; };
/* The neck is one curve in the game and in the sculpting tool alike. It leaves the chest the way the chest looks and goes up into the back of the
   skull the way the skull stands, so no pose can set her head on the end of a pipe. P.bow pushes a slack neck out of line, mostly low down. */
export const NAPE = [-.07, -.08, 0];
export function neckOf(P) {
  const ca = Math.cos(-P.pitch), sa = Math.sin(-P.pitch), cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), K = P.big || 1, rot = v => { const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy; return [x * ca - v[1] * sa, x * sa + v[1] * ca, z]; }, on = v => add(P.H, rot(v), K);
  const c = Math.cos(P.lean), s = Math.sin(P.lean), R = root(P), A = on(NAPE), g = sub(A, R), L = len(g) || .01, e = sc(g, 1 / L), w = P.bow || [0, 0], h = L * .34;
  const a = unit(add([.5 * c + .8 * s, -.5 * s + .8 * c, 0], e, .45)), b = unit(add(sc(rot([.1, 1, 0]), .85), e, .7)), B = add(add(R, a, h), [w[0], w[1], 0], .8), C = add(add(A, b, -h), [w[0], w[1], 0], .2);
  const mix4 = (k0, k1, k2, k3) => [R[0] * k0 + B[0] * k1 + C[0] * k2 + A[0] * k3, R[1] * k0 + B[1] * k1 + C[1] * k2 + A[1] * k3, R[2] * k0 + B[2] * k1 + C[2] * k2 + A[2] * k3];
  const q = t => { const u = 1 - t; return mix4(u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t); }, d = t => { const u = 1 - t, v = mix4(-u * u, u * u - 2 * u * t, 2 * u * t - t * t, t * t); return len(v) < .004 ? [0, 1, 0] : v; };
  let long = 0, was = R; for (let i = 1; i <= 8; i++) { const p = q(i / 8); long += len(sub(p, was)); was = p; }
  return { R, q, d, long, rot, on, K }; }
const LONG = neckOf(REST).long;
/* A wing is a fat strip of clay: one curve from the shoulder to the wrist, round where the elbow would be, with five frames spaced evenly along it.
   Two straight bones and a corner tore it open: on the inside of a sharp fold there is no room for the feathers. */
export const WAYS = [0, .25, .5, .75, 1];
export function wingOf(w) { const a = w.S, e = w.tip, B = add(a, sub(w.m, a), .76), C = add(e, sub(w.m, e), .76), N = 16, S = [0], q = t => { const u = 1 - t, k0 = u * u * u, k1 = 3 * u * u * t, k2 = 3 * u * t * t, k3 = t * t * t; return [a[0] * k0 + B[0] * k1 + C[0] * k2 + e[0] * k3, a[1] * k0 + B[1] * k1 + C[1] * k2 + e[1] * k3, a[2] * k0 + B[2] * k1 + C[2] * k2 + e[2] * k3]; };
  let long = 0, was = a; for (let i = 1; i <= N; i++) { const p = q(i / N); S.push(long += len(sub(p, was))); was = p; }
  const p = [], d = []; for (const f of WAYS) { let i = 1; while (i < N && S[i] < f * long) i++; const t = f && f < 1 ? (i - 1 + (f * long - S[i - 1]) / (S[i] - S[i - 1] || 1)) / N : f; p.push(q(t)); d.push(unit(sub(q(Math.min(1, t + .03)), q(Math.max(0, t - .03))))); }
  return { p, d, long }; }
const WING = REST.wings.map(w => wingOf(w).long);
export function bones(P, o = new Float32Array(NAMES.length * 12)) {
  const c = Math.cos(P.lean), s = Math.sin(P.lean), X = [c, -s, 0], Y = [s, c, 0], Z = [0, 0, 1], at = (x, y) => [P.B[0] + x * c + y * s, P.B[1] - x * s + y * c, 0], b = P.puff;
  set(o, 0, sc(X, .5 + b * .5), sc(Y, b), sc(Z, b), at(0, 0)); { const a = P.tail, u = Math.cos(a), v = Math.sin(a); set(o, 1, [X[0] * u + Y[0] * v, X[1] * u + Y[1] * v, 0], [Y[0] * u - X[0] * v, Y[1] * u - X[1] * v, 0], [0, 0, 1], at(-.52, .18)); }
  const { R, q, d, long, rot, on, K } = neckOf(P), H = P.H, hz = rot([0, 0, 1]), pull = long / LONG, thin = Math.min(1.2, Math.max(.76, 1 / Math.sqrt(pull)));
  for (let i = 0; i < 5; i++) { const t = i / 5 + .02; limb(o, 2 + i, q(t), d(t), Z, Math.min(1.7, Math.max(.6, pull)), thin); }
  set(o, 7, sc(rot([1, 0, 0]), K), sc(rot([0, 1, 0]), K * (P.tall || 1)), sc(hz, K), H);
  const hinge = (i, v, a, k = 1) => { k *= K; const u = Math.cos(a), w = Math.sin(a); set(o, i, sc(rot([u, w, 0]), k), sc(rot([-w, u, 0]), k), sc(hz, k), on(v)); }; const gape = Math.max(0, P.beak);
  hinge(8, HEAD.bill, gape * .26); hinge(9, HEAD.jaw, -gape * .6);
  for (let i = 0; i < 2; i++) { const e = [HEAD.eye[0], HEAD.eye[1], HEAD.eye[2] * (i ? 1 : -1)], big = 1 + Math.max(0, P.lid - 1) * .5; { const g = P.eyes[i], a = P.look + g[0], ey = v => { const q = turned(turned(v, [0, 0, 1], a), [0, 1, 0], g[1]); return sc(rot(q), big * K); }; set(o, 10 + i, ey([1, 0, 0]), ey([0, 1, 0]), ey([0, 0, 1]), on(e)); }

    /* a lid tips over the eye the way the eye looks, never round the side of it */ const t = 2 * (1 - Math.min(1.25, P.lid)), n = i ? 1 : -1, l = [.717, 0, .697 * n], f = [.697 * n, 0, -.717], u = Math.cos(t), w = Math.sin(t), tip = v => { const y = v[1], z = l[0] * v[0] + l[2] * v[2], x = f[0] * v[0] + f[2] * v[2]; return sc(rot([f[0] * x + l[0] * (z * u + y * w), y * u - z * w, f[2] * x + l[2] * (z * u + y * w)]), big * K); }; set(o, 12 + i, tip([1, 0, 0]), tip([0, 1, 0]), tip([0, 0, 1]), on(e)); }
  hinge(14, HEAD.brow, Math.max(-.14, Math.min(.3, P.brow * .5))); hinge(31, HEAD.tuft, P.tuft);
  /* the beanie is the head's own frame, so it can neither float nor sink; under another hat it is folded away to nothing */
  { const T = P.tall || 1, k = K * Math.max(.001, P.hat), up = v => rot([v[0], v[1] * T, v[2]]), pin = up(HEAD.pin), hy = up([0, 1, 0]); set(o, 32, sc(rot([1, 0, 0]), k), sc(hy, k), sc(hz, k), P.hat > .5 ? H : add(H, pin, K * .6));
    for (let i = 0; i < 2; i++) { const d = sc(BLADE, i ? -1 : 1), t = cross(d, AXLE), f = P.flop * (i ? 1 : .8), v = a => sc(up(turned(turned(a, t, -f), AXLE, P.spin)), k); set(o, 33 + i, v([1, 0, 0]), v([0, 1, 0]), v([0, 0, 1]), add(H, pin, P.hat > .5 ? K : K * .6)); } }
  P.wings.forEach((w, i) => { const q = wingOf(w), pull = q.long / WING[i], z = []; const n = w.n || [0, 0, i ? 1 : -1];
    /* the flat of the wing is set at the elbow and carried along the curve both ways without a twist, so shoulder and hand can never face opposite ways */
    const y = q.d[2], u = sub(n, sc(y, dot(n, y))); z[2] = unit(len(u) > .02 ? u : cross(y, [y[1], y[2], y[0]])); for (const [f, t] of [[2, 1], [1, 0], [2, 3], [3, 4]]) { const g = add(q.d[f], q.d[t]); z[t] = unit(sub(z[f], sc(g, dot(z[f], q.d[t]) / Math.max(.05, 1 + dot(q.d[f], q.d[t]))))); }
    const along = Math.min(1.5, Math.max(.62, pull)), fat = Math.min(1.16, Math.max(1, 1 / Math.sqrt(pull))); for (let k = 0; k < 5; k++) limb(o, 15 + i * 5 + k, q.p[k], q.d[k], z[k], k < 4 ? along : 1, k < 4 ? fat : 1); });
  P.legs.forEach((g, i) => { const j = 25 + i * 3, a = sub(g.h, g.k), b2 = sub(g.k, g.t); limb(o, j, g.h, a, Z, len(a) / .262); limb(o, j + 1, g.k, b2, Z, len(b2) / .238); const r = (i ? -1 : 1) * .3 + g.turn, u = Math.cos(r), w = Math.sin(r), e = -g.y * .8, ce = Math.cos(e), se = Math.sin(e), l = g.land || 0 /* slap: the web spreads where it comes down */, a1 = 1 + .2 * l, a2 = 1 - .4 * l, q = unit([w, 0, u]); set(o, j + 2, [u * ce * a1, u * se * a1, -w * a1], [-se * a2, ce * a2, 0], [q[0] * a1, q[1] * a1, q[2] * a1], [g.t[0], g.t[1] - .025 * l, g.t[2]]); });
  return o; }
