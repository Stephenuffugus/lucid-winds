/* The Phoenix as a skeleton. Both the sculpting tool and the game read this file, so the clay always fits the bones.
   bones(P) turns a pose in points into one frame per bone: 12 numbers, three axes and a place.
   The neck is three bones on one bent line. Every wing has four long feathers that open like a hand of cards, and the train is five flames of three bones each.
   The heap, the egg and the small white flag are bones too. Either he is there or they are: what is not there has no size at all. */
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => sc(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => add(sc(a, 1 - t), b, t), lim = (x, a, b) => Math.max(a, Math.min(b, x));
const S = ['F', 'N'], each = f => S.flatMap(s => f.map(n => n + s)), STR = [0, 1, 2, 3, 4];
/* in front of x and above y nothing smears, so his face stays readable */
export const FACE = [.1, 1.86];
export const NAMES = ['hips', 'waist', 'chest', 'neck', 'neck2', 'neck3', 'head', 'jaw', 'crest0', 'crest1', 'crest2', ...STR.flatMap(i => ['a', 'b', 'c'].map(k => 't' + i + k)), ...each(['arm', 'fore', 'hand', 'q0', 'q1', 'q2', 'q3', 'thigh', 'shin', 'foot', 'eye', 'lid', 'brow']), 'heap', 'egg', 'flag'];
const at = Object.fromEntries(NAMES.map((n, i) => [n, i])), GONE = NAMES.length - 3;
/* places on the head, from its centre. z is for the near side */
export const HEAD = { eye: [.062, .035, .088], brow: [.085, .105, .075], jaw: [.07, -.055, 0], crest: [[-.0, .125, 0], [-.06, .105, 0], [-.1, .06, 0]] };
export const RUMP = [-.13, .05], SEG = [.4, .39, .42], AWAY = [1.5, 0, 0], HALF = { arm: .33, leg: .42 };
const wing = s => ({ S: [0, 1.36, s * .2], m: [0, 1.36, s * .53], t: [0, 1.36, s * .86], f: [0, 0, s], up: [0, -1, 0], wg: .5, lag: 0 });
export const REST = { H0: [0, .94, 0], C: [0, 1.34, 0], H: [.1, 2.07, 0], twist: 0, turn: 0, chest: 1, bow: .5, yaw: 0, pitch: 0, big: 1, lid: 1, look: 0, brow: [0, 0], lift: 0, jaw: 0, crest: [0, 0, 0], tail: STR.map(i => ({ e: [(i - 2) * .42, (i - 2) * .42, (i - 2) * .42], az: 0 })), here: 1, nest: { heap: 1, egg: 1, flag: 1, rock: 0, p: AWAY },
  arms: [wing(-1), wing(1)], legs: [-1, 1].map(s => ({ h: [0, .9, s * .1], k: [0, .49, s * .1], t: [0, .08, s * .1], y: 0, turn: 0 })) };
const set = (o, i, x, y, z, p) => { i *= 12; o[i] = x[0]; o[i + 1] = x[1]; o[i + 2] = x[2]; o[i + 3] = y[0]; o[i + 4] = y[1]; o[i + 5] = y[2]; o[i + 6] = z[0]; o[i + 7] = z[1]; o[i + 8] = z[2]; o[i + 9] = p[0]; o[i + 10] = p[1]; o[i + 11] = p[2]; };
/* y along d, z as near to n as it can be */
const limb = (o, i, p, d, n, along = 1, round = 1) => { const y = unit(d), z = unit(sub(n, sc(y, dot(n, y)))), x = cross(y, z); set(o, i, sc(x, round), sc(y, along), sc(z, round), p); };
/* the line the neck lies on: out over the chest first, back under the head after. The shorter he pulls it in, the more of an S it is */
export const throat = P => { const t = P.turn || 0, X = [Math.cos(t), 0, -Math.sin(t)], on = (p, x, y) => add(add(p, X, x), [0, 1, 0], y), b = P.bow, c = Math.cos(P.pitch * .5), s = Math.sin(P.pitch * .5), rot = (x, y) => [x * c + y * s, y * c - x * s], A = on(P.C, .03, .03), q = rot(-.05, -.07), D = on(P.H, q[0], q[1]), r = rot(-.03 - .17 * b, -.2); return [A, on(A, .05 + .26 * b, .17 - .05 * b), on(D, r[0], r[1]), D]; };
export const along = (N, t) => { const u = 1 - t; return [0, 1, 2].map(j => u * u * u * N[0][j] + 3 * u * u * t * N[1][j] + 3 * u * t * t * N[2][j] + t * t * t * N[3][j]); };
export const NODE = [.02, .36, .7, 1];
/* long feather j of a wing: where it is rooted and which way it points */
export const quill = (g, j) => { const a = (j - .6) * (.1 + .34 * g.wg) + g.lag * (.3 + j * .25), c = Math.cos(a), s = Math.sin(a); return { p: add(add(g.t, g.f, .07 - j * .035), g.up, -.01 + j * .03), y: add(sc(g.f, c), g.up, s), x: add(sc(g.up, c), g.f, -s) }; };
const REST_N = throat(REST), RL = [0, 1, 2].map(k => len(sub(along(REST_N, NODE[k + 1]), along(REST_N, NODE[k])))), UP = [0, 1, 0];
export function bones(P, o = new Float32Array(NAMES.length * 12)) {
  const T = P.turn || 0, a0 = -T, spine = unit(sub(P.C, P.H0)), tw = (y, a, g = 1) => { const Z = [-Math.sin(a), 0, Math.cos(a)], X = unit(cross(y, Z)); return [sc(X, g), y, sc(unit(cross(X, y)), g)]; }, tall = len(sub(P.C, P.H0)) / .4, side = [Math.sin(T), 0, Math.cos(T)], put = (n, f, p, k = 1) => set(o, at[n], f[0], sc(f[1], k), f[2], p);
  const hip = tw(spine, a0 + P.twist * .25); put('hips', hip, P.H0, tall); put('waist', tw(spine, a0 + P.twist * .6, P.chest * .5 + .5), mix(P.H0, P.C, .45), tall); put('chest', tw(spine, a0 + P.twist * .85, P.chest), P.C);
  const N = throat(P), L = NODE.map(t => along(N, t)); for (let k = 0; k < 3; k++) { const d = sub(L[k + 1], L[k]), l = lim(len(d) / RL[k], .7, 1.5); limb(o, at.neck + k, L[k], d, side, l, 1 / Math.sqrt(l)); }
  /* the head: nods first, then looks round */
  const yw = P.yaw + T, ca = Math.cos(-P.pitch), sa = Math.sin(-P.pitch), cy = Math.cos(yw), sy = Math.sin(yw), K = P.big, rot = v => { const x = v[0] * ca - v[1] * sa, y = v[0] * sa + v[1] * ca; return [x * cy + v[2] * sy, y, -x * sy + v[2] * cy]; }, on = v => add(P.H, rot(v), K); set(o, at.head, sc(rot([1, 0, 0]), K), sc(rot(UP), K), sc(rot([0, 0, 1]), K), P.H);
  const piece = (n, v, rz = 0, rx = 0, k = 1, ky = 1) => { const c = Math.cos(rz), s = Math.sin(rz), C = Math.cos(rx), Q = Math.sin(rx), q = K * Math.max(.002, k); set(o, at[n], sc(rot([c, s * C, s * Q]), q), sc(rot([-s, c * C, c * Q]), q * ky), sc(rot([0, -Q, C]), q), on(v)); };
  piece('jaw', HEAD.jaw, -P.jaw * .5); HEAD.crest.forEach((v, k) => piece('crest' + k, v, P.crest[k]));
  const X = [Math.cos(T), 0, -Math.sin(T)], r0 = add(add(P.H0, hip[0], RUMP[0]), hip[1], RUMP[1]); STR.forEach(i => { const q = P.tail[i], t = q.az, B = [-Math.cos(t), 0, Math.sin(t)], W = [Math.sin(t), 0, Math.cos(t)]; let p = add(r0, W, (i % 2 ? .035 : -.02) * (i - 2 || .5)); ['a', 'b', 'c'].forEach((n, k) => { const e = q.e[k], y = add(sc(B, Math.cos(e)), UP, Math.sin(e)), x = cross(y, W); set(o, at['t' + i + n], x, y, W, p); p = add(p, y, SEG[k]); }); });
  S.forEach((n, i) => { const s = i ? 1 : -1, m = v => [v[0], v[1], v[2] * s], wide = 1 + Math.max(0, P.lid - 1) * .35, b = m(HEAD.brow); piece('eye' + n, m(HEAD.eye), P.look, 0, wide); piece('lid' + n, m(HEAD.eye), -1.5 * (1 - Math.min(1.12, P.lid)), 0, wide); b[1] += P.lift * (i ? 1 : .6); piece('brow' + n, b, P.brow[i] * .6, s * lim(P.brow[i], -.6, .6)); });
  P.arms.forEach((g, i) => { const n = S[i], a = sub(g.m, g.S), b = sub(g.t, g.m), la = lim(len(a) / HALF.arm, .7, 1.6), lb = lim(len(b) / HALF.arm, .7, 1.7), thin = l => l > 1 ? 1 / Math.sqrt(l) : 1; limb(o, at['arm' + n], g.S, a, g.up, la, thin(la)); limb(o, at['fore' + n], g.m, b, g.up, lb, thin(lb)); limb(o, at['hand' + n], g.t, g.f, g.up); for (let j = 0; j < 4; j++) { const q = quill(g, j), k = g.big || 1; set(o, at['q' + j + n], sc(q.x, k), sc(q.y, k), sc(cross(q.x, q.y), k), q.p); } });
  P.legs.forEach((g, i) => { const n = S[i], a = sub(g.h, g.k), b = sub(g.k, g.t); limb(o, at['thigh' + n], g.h, a, [0, 0, 1], len(a) / .41); limb(o, at['shin' + n], g.k, b, [0, 0, 1], len(b) / .41); const r = (i ? -1 : 1) * .18 + g.turn, u = Math.cos(r), w = Math.sin(r), e = -g.y * 1.1, ce = Math.cos(e), se = Math.sin(e); set(o, at['foot' + n], [u * ce, se, -w], [-se * u, ce, se * w], unit([w, 0, u]), g.t); });
  /* burned: all of him in one small place, and the place is under the heap */
  const q = P.nest; if (P.here < .999) { const k = Math.max(.001, P.here), c = [q.p[0], q.p[1] + .05, q.p[2]]; for (let i = 0; i < GONE; i++) for (let j = 0; j < 12; j++) o[i * 12 + j] = j < 9 ? o[i * 12 + j] * k : c[j - 9] + (o[i * 12 + j] - c[j - 9]) * k; }
  const z = (n, k, v = [0, 0, 0], r = 0) => { k = Math.max(.001, k); const c = Math.cos(r) * k, s = Math.sin(r) * k; set(o, at[n], [c, s, 0], [-s, c, 0], [0, 0, k], add(q.p, v)); }; z('heap', q.heap); z('egg', q.egg, [-.2 * q.rock, 0, 0], q.rock); z('flag', q.flag, [.3, .06, .1], q.rock * .4);
  return o; }
