/* Humpty Dumpty as a skeleton. Both the sculpting tool and the game read this file, so the clay always fits the bones.
   bones(P) turns a pose in points into one frame per bone: 12 numbers, three axes and a place.
   One egg, and everything on it rides on the egg. The pieces that are not always there (three cracks, the opened shell, its lid and who is inside) are made off to one side and brought home when they are wanted. At the very end all of him can be turned about the middle of the egg: that is the roll, and it is how he lies on his back. */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sc = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => sc(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lim = (v, a, b) => Math.max(a, Math.min(b, v));
const S = ['F', 'N'], each = f => S.flatMap(s => f.map(n => n + s));
/* in front of x and above y nothing smears, so his face stays readable */
export const FACE = [.1, .98];
export const NAMES = ['egg', 'broke', 'cap', 'chick', 'beak', 'gob', 'lip', 'tie', 'tail', 'c0', 'c1', 'c2', ...each(['arm', 'el', 'fore', 'hand', 'thigh', 'shin', 'foot', 'eye', 'lid', 'brow']), 'vest'];
const at = Object.fromEntries(NAMES.map((n, i) => [n, i]));
export const TALL = .72, WIDE = .545;
/* places on the egg, from its middle. z is for the near side. away: where the pieces that come and go are made */
export const EGG = { gob: [.5, .035, 0], lip: [.525, .002, 0], eye: [.415, .225, .145], brow: [.5, .355, .14], tie: [.588, -.13, 0], tail: [0, -.17, 0], cap: [-.4, .41, 0], chick: [.02, .36, 0], beak: [.2, .0, 0], c0: [.3, .33, .36], c1: [.33, -.32, .38], c2: [-.15, .1, .5] };
export const AWAY = { broke: [0, 0, -3], cap: [0, 1, -3], chick: [0, 0, 3], beak: [0, 0, 3], c0: [3, 0, 0], c1: [3, 0, 0], c2: [3, 0, 0] };
export const HALF = { arm: .425, leg: .2 }, REST = { rest: 1, H: [0, 1.01, 0], yaw: 0, pitch: 0, spin: 0, lids: [1, 1], look: 0, brow: [0, 0], lift: 0, jaw: 1, tie: [0, 0], tail: [0, 0], cracks: [1, 1, 1], open: 1, hinge: 0, up: 0, squawk: 1, wrong: 0,
  arms: [-1, 1].map(s => ({ S: [0, .91, s * .48], m: [0, .87, s * .903], t: [0, .83, s * 1.326], f: [0, 0, s], up: [1, 0, 0] })),
  legs: [-1, 1].map(s => ({ h: [0, .4, s * .13], k: [.02, .2, s * .135], t: [0, 0, s * .14], y: 0, turn: 0 })) };
const set = (o, i, x, y, z, p) => { i *= 12; o[i] = x[0]; o[i + 1] = x[1]; o[i + 2] = x[2]; o[i + 3] = y[0]; o[i + 4] = y[1]; o[i + 5] = y[2]; o[i + 6] = z[0]; o[i + 7] = z[1]; o[i + 8] = z[2]; o[i + 9] = p[0]; o[i + 10] = p[1]; o[i + 11] = p[2]; };
const limb = (o, i, p, d, n, along = 1, round = 1) => { const y = unit(d), z = unit(sub(n, sc(y, dot(n, y)))), x = cross(y, z); set(o, i, sc(x, round), sc(y, along), sc(z, round), p); return z; };
const swing = (v, a, b) => { const s = add(a, b), k = 1 + dot(a, b); return k < .02 ? v : add(add(v, s, -dot(v, s) / k), b, 2 * dot(v, a)); };
const UP = [0, 1, 0], RA = REST.arms.map(a => unit(sub(a.m, a.S)));
/* how high the middle of an egg is when it has been tipped over by a and lies on the floor */
export const lies = a => Math.sqrt((TALL * Math.cos(a)) ** 2 + (WIDE * Math.sin(a)) ** 2);
export function bones(P, o = new Float32Array(NAMES.length * 12)) {
  const ca = Math.cos(-P.pitch), sa = Math.sin(-P.pitch), cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), rot = v => { const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy; return [x * ca - v[1] * sa, x * sa + v[1] * ca, z]; }, on = v => add(P.H, rot(v)), off = n => P.rest ? AWAY[n] || [0, 0, 0] : [0, 0, 0];
  const turn = (v, rz, rx, ry) => { let [x, y, z] = v, c = Math.cos(ry), s = Math.sin(ry); [x, z] = [x * c + z * s, z * c - x * s]; c = Math.cos(rx); s = Math.sin(rx); [y, z] = [y * c - z * s, z * c + y * s]; c = Math.cos(rz); s = Math.sin(rz); return [x * c - y * s, y * c + x * s, z]; };
  const piece = (n, v, rz = 0, rx = 0, k = 1, ky = 1, ry = 0) => { const q = Math.max(.002, k); set(o, at[n], sc(rot(turn([1, 0, 0], rz, rx, ry)), q), sc(rot(turn(UP, rz, rx, ry)), q * Math.max(.05, ky)), sc(rot(turn([0, 0, 1], rz, rx, ry)), q), on(add(v, off(n)))); };
  const open = P.open > .01, L = EGG; piece('egg', [0, 0, 0], 0, 0, open && !P.rest ? 0 : 1); piece('broke', [0, 0, 0], 0, 0, open ? 1 : 0); piece('vest', [0, 0, 0]); piece('cap', L.cap, P.hinge, 0, open ? 1 : 0, 1, P.wrong * .0);
  { const c = add(L.chick, [0, P.up, 0]), k = open ? 1 : 0; piece('chick', c, -P.hinge * .06, 0, k); piece('beak', add(c, L.beak), -.55 * P.squawk + (P.rest ? .55 : 0), 0, k); }
  piece('gob', L.gob, 0, 0, .12 + .88 * P.jaw, .1 + .9 * P.jaw); piece('lip', add(L.lip, [-.012 * P.jaw, P.rest ? 0 : .012 - .062 * P.jaw, 0]), 0, 0, .9 + .1 * P.jaw);
  piece('tie', L.tie, P.tie[0], P.tie[1]); { const a = add(L.tie, turn(L.tail, P.tie[0], P.tie[1], 0)); piece('tail', a, P.tail[0], P.tail[1]); }
  for (let i = 0; i < 3; i++) piece('c' + i, L['c' + i], 0, 0, P.cracks[i]);
  S.forEach((n, i) => { const s = i ? 1 : -1, m = v => [v[0], v[1], v[2] * s], low = (i ? -1 : 1) * .035 * P.wrong, e = add(m(L.eye), [0, low, 0]), l = lim(P.lids[i], 0, 1.4); piece('eye' + n, e, .5 * P.look, 0, 1, 1, 0); piece('lid' + n, e, P.rest ? 0 : -1.45 * (1 - l) + .1, 0, 1); piece('brow' + n, add(m(L.brow), [0, P.lift + low - .045 * (1 - Math.min(1, l)), 0]), 0, s * (lim(P.brow[i], -.7, .7) + .25 * P.wrong * (i ? 1 : -1))); });
  P.arms.forEach((g, i) => { const n = S[i], a = sub(g.m, g.S), b = sub(g.t, g.m), da = unit(a), db = unit(b), back = i ? cross(g.f, g.up) : cross(g.up, g.f), h1 = swing(UP, RA[i], da), h2 = unit(add(h1, back, 1.2)), la = lim(len(a) / HALF.arm, .6, 1.5), lb = lim(len(b) / HALF.arm, .6, 1.6), thin = l => l > 1 ? 1 / Math.sqrt(l) : 1; limb(o, at['arm' + n], g.S, a, h1, la, thin(la)); limb(o, at['el' + n], g.m, add(da, db), add(h1, h2)); limb(o, at['fore' + n], g.m, b, h2, lb, thin(lb)); const k = g.big || 1; limb(o, at['hand' + n], g.t, g.f, sc(back, i ? -1 : 1), k, k); });
  P.legs.forEach((g, i) => { const n = S[i], a = sub(g.h, g.k), b = sub(g.k, g.t); limb(o, at['thigh' + n], g.h, a, [0, 0, 1], len(a) / HALF.leg); limb(o, at['shin' + n], g.k, b, [0, 0, 1], len(b) / HALF.leg);
    const r = (i ? -1 : 1) * .34 + g.turn, u = Math.cos(r), w = Math.sin(r), e = -g.y * .9, ce = Math.cos(e), se = Math.sin(e); set(o, at['foot' + n], [u * ce, u * se, -w], [-se, ce, 0], unit([w, 0, u]), g.t); });
  if (P.spin) { const c = Math.cos(P.spin), s = Math.sin(P.spin), [X, Y] = P.H, drop = (lies(P.spin) + .02 - Y) * Math.min(1, 1.3 * (1 - c)); for (let i = 0; i < o.length; i += 12) { for (let k = 0; k < 9; k += 3) { const x = o[i + k], y = o[i + k + 1]; o[i + k] = x * c - y * s; o[i + k + 1] = x * s + y * c; } const x = o[i + 9] - X, y = o[i + 10] - Y; o[i + 9] = X + x * c - y * s; o[i + 10] = Y + x * s + y * c + drop; } }
  return o;
}
