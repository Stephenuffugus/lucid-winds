// Everything in the room is made of strokes: ribbons of thick paint lying along lines, each cut out of one sheet of real
// strokes (art/strokes). This file makes them. No three.js in here: plain numbers in, plain arrays out. x right, y up, z = -d.
export const V = (x, y, d) => [x, y, -d];
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const len = a => Math.hypot(a[0], a[1], a[2]);
export const nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
export const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const UP = [0, 1, 0], HEX = new Map();
export const C = h => { if (typeof h !== 'string') return h; let c = HEX.get(h); if (!c) { const n = parseInt(h.slice(1), 16); HEX.set(h, c = [n >> 16 & 255, n >> 8 & 255, n & 255]); } return c; };
let seed = 7; export const reseed = s => { seed = s >>> 0; };
export const rnd = () => { seed = seed + 0x6D2B79F5 >>> 0; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const ru = (a, b) => a + (b - a) * rnd(), pick = a => a[Math.floor(rnd() * a.length)];
export const LONG = () => Math.floor(ru(0, 12)), MID = () => Math.floor(ru(12, 20)), DAB = () => Math.floor(ru(20, 28)), DRY = () => Math.floor(ru(28, 32));
export const seg = (a, b, n = 3) => Array.from({ length: n }, (_, i) => mix(a, b, i / (n - 1)));

// A heap of strokes. k: which device it belongs to, how fast it turns, whether it swings, and for which state it shows
// (0 always, n from state n on, -n before state n). t: when it is painted in, 0 first and 1 last.
export class Heap {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.k = []; this.t = []; this.i = []; this.K = [0, 0, 0, 0]; this.g = 0; this.T = 0; }
  as(dev = 0, spin = 0, swing = 0, part = 0) { this.K = [dev, spin, swing, part]; return this; }
  wet(g = 0) { this.g = g; return this; }                 // g: how much of its own light it carries, 0 to 1
  get verts() { return this.p.length / 3; } get tris() { return this.i.length / 3; }
  vert(P, N, u, v, c, a = 1) { this.p.push(P[0], P[1], P[2]); this.n.push(N[0], N[1], N[2]); this.u.push(u, v); this.c.push(c[0], c[1], c[2], Math.round(255 * Math.min(1, this.g))); this.k.push(...this.K); this.t.push(this.T); return this.verts - 1; }
}
// One stroke along pts, lying on a surface that faces nr.
export function card(B, pts, nr, w, tile, c1, c2, o = {}) {
  const n = pts.length, base = B.verts, k1 = C(c1), k2 = C(c2), j = 1 + ru(-.10, .10), col = tile % 4, row = tile >> 2, many = Array.isArray(nr[0]);
  for (let q = 0; q < n; q++) {
    const t = nrm(sub(pts[Math.min(n - 1, q + 1)], pts[Math.max(0, q - 1)])), N = many ? nr[q] : nr, b = nrm(cross(N, t)), s = q / (n - 1), hw = w * .5 * (1 - (o.taper || 0) * s), up = o.lift ? o.lift * Math.sin(Math.PI * s) : 0;
    for (const e of [1, -1]) { const k = e > 0 ? k1 : k2, u = (col + .004 + .992 * s) / 4, v = 1 - (row + (e > 0 ? .02 : .98)) / 8; B.vert(add(add(pts[q], b, hw * e), N, up), N, u, v, k.map(x => Math.min(255, x * j))); }
    if (q) { const v = base + q * 2; B.i.push(v - 2, v - 1, v, v, v - 1, v + 1); }
  }
}
// A plain undercoat: a turned shape, or a flat sided one. u = -1 tells the paint there is no stroke here, only colour.
export function lathe(B, at, prof, c, n = 10) {
  const k = C(c), m = prof.length, base = B.verts;
  for (let a = 0; a <= n; a++) for (let j = 0; j < m; j++) { const A = a / n * 6.2832, p = prof[j], q0 = prof[Math.max(0, j - 1)], q1 = prof[Math.min(m - 1, j + 1)], N = nrm([Math.cos(A) * (q1[1] - q0[1]), -(q1[0] - q0[0]), Math.sin(A) * (q1[1] - q0[1])]); B.vert([at[0] + Math.cos(A) * p[0], at[1] + p[1], at[2] + Math.sin(A) * p[0]], N, -1, -1, k); }
  for (let a = 0; a < n; a++) for (let j = 1; j < m; j++) { const v = base + a * m + j, w = v + m; B.i.push(v - 1, v, w - 1, w - 1, v, w); }
}
export function box(B, o, ax, up, side, c) { const k = C(c); // centre of the foot, half length, height, half depth
  const q = (a, b, e) => add(add(add(o, ax, a), up, b), side, e), f = (P, N) => { const v = P.map(p => B.vert(p, nrm(N), -1, -1, k)); B.i.push(v[0], v[1], v[2], v[0], v[2], v[3]); };
  f([q(-1, 0, 1), q(1, 0, 1), q(1, 1, 1), q(-1, 1, 1)], side); f([q(1, 0, -1), q(-1, 0, -1), q(-1, 1, -1), q(1, 1, -1)], side.map(x => -x)); f([q(-1, 1, 1), q(1, 1, 1), q(1, 1, -1), q(-1, 1, -1)], up); f([q(1, 0, 1), q(1, 0, -1), q(1, 1, -1), q(1, 1, 1)], ax); f([q(-1, 0, -1), q(-1, 0, 1), q(-1, 1, 1), q(-1, 1, -1)], ax.map(x => -x)); }
// A round thing covered in strokes running round it.
export function round(B, at, prof, cols, o = {}) {
  lathe(B, at, prof.map(p => [Math.max(.001, p[0] * .95), p[1] * .96]), o.under || '#101a3a', o.n || 10);
  const pr = prof.map(p => [p[0], p[1], 0]); let s = 0; pr.forEach((p, i) => { if (i) s += Math.hypot(p[0] - pr[i - 1][0], p[1] - pr[i - 1][1]); p[2] = s; });
  const along = h => { for (let i = 1; i < pr.length; i++) if (h <= pr[i][2]) { const u = (h - pr[i - 1][2]) / (pr[i][2] - pr[i - 1][2]); return [pr[i - 1][0] + (pr[i][0] - pr[i - 1][0]) * u, pr[i - 1][1] + (pr[i][1] - pr[i - 1][1]) * u, pr[i][0] - pr[i - 1][0], pr[i][1] - pr[i - 1][1]]; } return [0, pr[pr.length - 1][1], -1, 0]; };
  const P = (h, a) => { const [r, y, dr, dy] = along(Math.max(0, Math.min(s, h))); return [[at[0] + Math.cos(a) * r, at[1] + y, at[2] + Math.sin(a) * r], nrm([Math.cos(a) * dy, -dr, Math.sin(a) * dy])]; }, L = o.w || .16;
  for (let h = L * .45; h < s - L * .2; h += L * .78) { const r = Math.max(.05, along(h)[0]), n = Math.max(2, Math.round(r * 6.283 / (o.l || .42))), a0 = ru(0, 6); for (let q = 0; q < n; q++) { const a = a0 + q / n * 6.283, da = 6.283 / n * 1.14, l = [0, .5, 1].map(u => P(h + (o.spin || 0) * u, a + da * u)); card(B, l.map(e => e[0]), l.map(e => e[1]), L * ru(.95, 1.3), DAB(), pick(cols), pick(cols), { lift: .02 }); } }
}
const O = [0, 0, 0];
// ---- the pieces of the machine, each round its own middle ----
// A star that turns. Pale straw and blue: warm, but never the lamp gold, which belongs to what you want now.
export function star(B, D, way) {
  const r = D.r, i = B.K[0], Y = q => (q < 1 ? .30 * Math.pow(1 - q * q, .7) + .06 : .05);
  B.as(i); lathe(B, O, [[r * .95, 0], [r * .88, .14], [r * .6, .26], [.001, .32]], '#8f7a3a', 12);
  const ring = (q0, n, w, c1, c2, spin, y, tilt = .16) => { B.as(i, spin); const o = ru(0, 6); for (let k = 0; k < n; k++) { const a0 = o + k / n * 6.283, sp = 6.283 / n * 1.26, P = [], N = []; for (let e = 0; e <= 3; e++) { const q = q0 + (e / 3 - .5) * tilt, a = a0 + way * sp * e / 3; P.push([Math.cos(a) * r * q, Y(q) + y, Math.sin(a) * r * q]); N.push(nrm([Math.cos(a) * Math.min(1, q) * .8, 1.1, Math.sin(a) * Math.min(1, q) * .8])); } card(B, P, N, r * w, MID(), pick(c1), pick(c2), { taper: .3, lift: .025 }); } };
  B.wet(.05); ring(1.62, 12, .17, ['#7fb8c4', '#a9d0c4', '#c9d3a0'], ['#5f9ec0', '#8fc6cc'], .35, 0); ring(1.32, 11, .21, ['#dcd6a2', '#bcd3b4', '#ece2ae'], ['#c9c48e', '#93c0b8'], .6, 0);
  B.wet(.12); ring(1.0, 9, .32, ['#dcb45c', '#e3c272', '#cfa148'], ['#c4923c', '#e0bb68'], .9, .02); ring(.70, 7, .34, ['#ead08c', '#f1dda2'], ['#dcb964', '#ead08c'], 1.2, .03);
  B.wet(.26); ring(.38, 5, .40, ['#fff6d2', '#fdeebc'], ['#f3e0a4', '#fff6d2'], 1.6, .05); B.as(i).wet(0);
}
export function post(B, few) { // a small cypress
  const rr = u => .25 * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + .84 * u)), .7) * (1 - .35 * u), H = 1.35, n = few ? 13 : 20; lathe(B, O, [0, .25, .55, .8, 1].map(u => [Math.max(.001, rr(u) * .85), u * H * .96]), '#123c38', 7);
  for (let k = 0; k < n; k++) { const a = k * 2.4, u0 = (k % 5) * .15, tw = ru(-.4, .4), lit = Math.cos(a - 3.5) > -.1, P = [], N = []; for (let e = 0; e <= 3; e++) { const u = Math.min(1.08, u0 + e * .17), b = a + tw * e / 3, q = rr(Math.min(1, u)) * 1.05 + .015 * e; P.push([Math.cos(b) * q, u * H, -Math.sin(b) * q]); N.push(nrm([Math.cos(b), .5, -Math.sin(b)])); } card(B, P, N, .16, pick([MID(), DRY()]), lit ? pick(['#b9c45a', '#93b552', '#cfcf72']) : pick(['#37845c', '#4b9560', '#277066']), lit ? '#6fa050' : '#205a5a', { taper: .5 }); } }
const line = D => { const h = [(D.b[0] - D.a[0]) / 2, 0, -(D.b[1] - D.a[1]) / 2], l = len(h), dir = nrm(h); return { A: add([D.a[0] - D.x, 0, -(D.a[1] - D.d)], O), l: l * 2, dir, nr: [-dir[2], 0, dir[0]] }; };
export function sheaf(B, D) { // a sling: corn tied with red
  const { A, l, dir, nr } = line(D), at = (u, a, r, y) => add(add(add(A, dir, u * l), nr, Math.cos(a) * r), UP, y + Math.sin(a) * r * .95), RR = u => .20 + .26 * Math.pow(Math.abs(u - .42) / .58, 1.4), gold = ['#c9962f', '#d9ac44', '#b07c26', '#e6c676', '#bf8628'];
  box(B, add(A, dir, l / 2), dir.map(x => x * l * .46), [0, .40, 0], nr.map(x => x * .18), '#6f4f1c');
  for (let ly = 0; ly < 2; ly++) for (let k = 0; k < 11; k++) { const a = -.25 + k / 10 * 3.64 + ru(-.08, .08), u0 = ru(-.04, .10), u1 = ru(.84, 1.02), P = [0, .25, .5, .75, 1].map(e => at(u0 + (u1 - u0) * e, a, RR(u0 + (u1 - u0) * e), .24)); card(B, P, nrm(add(nr.map(x => x * Math.cos(a)), UP, .3 + Math.sin(a))), .17, LONG(), pick(gold), pick(gold), { lift: .02 + .03 * ly }); }
  for (let k = 0; k < 15; k++) { const a = -.2 + k / 14 * 3.54, u = ru(.86, 1), P = at(u, a, RR(u), .24), Q = add(add(P, dir, ru(.22, .38)), nr, Math.cos(a) * .14); card(B, [P, Q], nrm(add(nr.map(x => x * Math.cos(a)), UP, .4 + Math.sin(a))), .17, DAB(), pick(['#f0dc9c', '#dfbc62', '#cd9d3e']), pick(['#b9812a', '#d9ac44'])); }
  for (const u of [.36, .46]) for (let k = 0; k < 3; k++) { const a0 = -.2 + k * 1.2; card(B, [0, .5, 1].map(e => at(u, a0 + 1.35 * e, .31, .24)), UP, .15, MID(), '#b03d24', '#8d2d20'); } }
export function wall(B, D) { const { A, l, dir, nr } = line(D); box(B, add(A, dir, l / 2), dir.map(x => x * l / 2), [0, .5, 0], nr.map(x => x * .10), '#3a3322'); card(B, seg(add(A, UP, .55), add(add(A, dir, l), UP, .55), 4), UP, .30, MID(), '#d8c48c', '#a98f56', { lift: .05 }); for (const s of [1, -1]) card(B, seg(add(add(A, nr, s * .12), UP, .28), add(add(add(A, dir, l), nr, s * .12), UP, .28), 3), nrm(add(nr.map(x => x * s), UP, .3)), .5, MID(), '#a98f56', '#76683c'); }
// A clay fence that goes down flat. State 0 stands, 1 is down (the whole piece sinks, and a flat stroke shows where it was).
export function fence(B, D) { const { A, l, dir, nr } = line(D), H = .85, pal = ['#a85f44', '#bd7750', '#8c4a3a', '#cb9264'], i = B.K[0]; box(B, add(A, dir, l / 2), dir.map(x => x * l * .48), [0, H, 0], nr.map(x => x * .09), '#36201c');
  for (const sd of [1, -1]) for (let q = 0; q < 4; q++) { const P = add(add(A, dir, (q + .5) / 4 * l), nr, sd * .11); card(B, [P, add(P, UP, H + ru(-.02, .07))], nrm(add(nr.map(x => x * sd), UP, .2)), l / 4 * 1.3, MID(), pick(pal), pick(pal), { lift: .02 }); } card(B, seg(add(A, UP, H + .04), add(add(A, dir, l), UP, H + .04), 3), UP, .27, MID(), '#ecd2a6', '#cda078', { lift: .05 }); }
export function mill(B, D) { const i = B.K[0]; round(B, O, [[.34, 0], [.26, .5], [.2, .86], [0, 1]], ['#6f9ab0', '#a5c3ba', '#4d7694'], { w: .2, l: .42, under: '#1c2a44', n: 8 }); B.as(i, 1); box(B, [0, .95, 0], [D.len, 0, 0], [0, .06, 0], [0, 0, .06], '#4a3a28');
  for (const e of [1, -1]) for (const w of [-.13, .09]) card(B, seg([e * .14, 1.03, w], [e * D.len, 1.03, w], 3), UP, .25, MID(), '#f3ead0', '#cdc296', { lift: .03 }); card(B, seg([-.14, 1.09, 0], [.14, 1.09, 0]), UP, .26, DAB(), '#8a5a34', '#6a4428', { lift: .04 }); B.as(i); }
export function boat(B, D) { const w = D.w / 2, hull = (y, r) => Array.from({ length: 9 }, (_, q) => { const a = q / 8 * 6.2832; return [Math.cos(a) * w * r, y + .10 * Math.cos(a) ** 2, Math.sin(a) * .36 * r]; }); lathe(B, O, [[.001, .1]], '#1d4a3e', 3);
  { const k = C('#173c34'), v = B.verts; for (let q = 0; q <= 10; q++) { const a = q / 10 * 6.2832, c = Math.cos(a), s = Math.sin(a); B.vert([c * w * .6, .02, s * .16], nrm([c, .2, s]), -1, -1, k); B.vert([c * w, .44 + .10 * c * c, s * .36], nrm([c, .4, s]), -1, -1, k); if (q) { const b = v + q * 2; B.i.push(b - 2, b - 1, b, b, b - 1, b + 1); } } const f = B.vert([0, .16, 0], UP, -1, -1, C('#3a2a20')); for (let q = 1; q <= 10; q++) B.i.push(f, v + q * 2 - 1, v + q * 2 + 1); }
  for (const e of [1, -1]) for (let k = 0; k < 2; k++) card(B, Array.from({ length: 6 }, (_, q) => { const u = -1 + q / 2.5; return [u * w, .46 - k * .2 + .10 * u * u, -e * (.37 - k * .05) * Math.sqrt(Math.max(0, 1 - u * u))]; }), nrm([0, .75 - k * .4, -e]), .2, LONG(), k ? '#3f9a6a' : '#f3e6c0', k ? '#22705a' : '#d9c68e');
  for (const u of [-.35, .05, .42]) card(B, seg([u * w, .42, .27], [u * w, .42, -.27]), UP, .17, DAB(), '#c4522f', '#9a3a26'); }
export function gate(B, D) { const i = B.K[0], a = D.w / 2; for (const e of [-a, a]) round(B, [e, 0, 0], [[.12, 0], [.11, .9], [0, 1]], ['#cdb67a', '#e6d59c', '#ab9054'], { w: .16, l: .3, under: '#1a1710', n: 6 }); B.as(i, 0, 1); box(B, [0, .60, 0], [a, 0, 0], [0, .3, 0], [0, 0, .03], '#4a3e28'); for (const z of [.05, -.05]) card(B, seg([-a, .75, z], [a, .75, z], 4), nrm([0, .5, Math.sign(z)]), .34, MID(), '#cdb374', '#a58c54'); card(B, seg([-a, .93, 0], [a, .93, 0], 4), UP, .16, MID(), '#eee0b4', '#d4bf86', { lift: .02 }); B.as(i); }
const LAMP = ['#ffc531', '#ffdc6a', '#ff9f24', '#ffe9a0'];
// A cottage. lit: 0 dark, 1 warm windows, 2 the machine's own door (dark, then a lit one when its job is done).
export function cottage(B, at, w, lit, dep = 1.3, ry = 0, wallC = ['#efe3bb', '#d5dcc6', '#fbeec4', '#a9c4cc'], roof = ['#b85a34', '#d67a42', '#96482c', '#e89a58'], fine = 1) {
  const Hh = w * .50, Rr = w * .62, cs = Math.cos(ry), sn = Math.sin(ry), G = p => [at[0] + p[0] * cs - p[2] * sn, at[1] + p[1], at[2] - (p[0] * sn + p[2] * cs)], N = p => nrm(sub(G(p), at)), a = w / 2, b = dep / 2, top = u => Hh + Rr * (1 - Math.abs(u) / a), i = B.K[0], k = C('#1e2c44');
  const q = [[-a, 0, -b], [a, 0, -b], [a, Hh, -b], [0, Hh + Rr, -b], [-a, Hh, -b], [-a, 0, b], [a, 0, b], [a, Hh, b], [0, Hh + Rr, b], [-a, Hh, b]].map(p => G([p[0] * .95, p[1] * .96, p[2] * .95])), f = [[0, 1, 2, 4], [1, 6, 7, 2], [5, 0, 4, 9], [4, 3, 8, 9], [3, 2, 7, 8]];
  for (const s of f) { const n = nrm(cross(sub(q[s[1]], q[s[0]]), sub(q[s[3]], q[s[0]]))), v = s.map(j => B.vert(q[j], n, -1, -1, k)); B.i.push(v[0], v[1], v[2], v[0], v[2], v[3]); } { const n = N([0, 0, -1]), v = [4, 2, 3].map(j => B.vert(q[j], n, -1, -1, k)); B.i.push(...v); }
  const R = fine ? 3 : 2, Q = fine ? 4 : 3; for (const e of [-1, 1]) for (let r = 0; r < R; r++) for (let c = 0; c < Q; c++) { const z = -b * 1.12 + (c + ru(.3, .7)) / Q * dep * 1.12, g = u => G([e * a * 1.14 * Math.min(1, u), Hh + Rr * (1 - 1.14 * Math.min(1, u)) + .05, z]); card(B, [g(r / R), g((r + 1.3) / R)], N([e * .75, .7, 0]), dep / Q * 1.45, MID(), pick(roof), pick(roof)); }
  card(B, seg(G([0, Hh + Rr + .07, -b * 1.14]), G([0, Hh + Rr + .07, b * 1.1])), UP, w * .15, MID(), '#e8bd7c', '#c98f56', { lift: .02 }); if (fine) for (const e of [-1, 1]) card(B, seg(G([e * a * 1.12, Hh - Rr * .12, -b * 1.13]), G([0, Hh + Rr + .06, -b * 1.13])), N([0, .5, -1]), w * .12, MID(), '#e2b070', '#c78c50');
  for (let c = 0; c < (fine ? 6 : 3); c++) { const n = fine ? 6 : 3, u = -a + (c + .5) / n * w; card(B, [G([u, 0, -b]), G([u, top(u), -b])], N([0, .3, -1]), w / n * 1.4, MID(), pick(wallC), pick(wallC)); } for (const e of [-1, 1]) for (let c = 0; c < 2; c++) { const z = -b + (c + .5) / 2 * dep; card(B, [G([e * a, 0, z]), G([e * a, Hh, z])], N([e, .1, 0]), dep / 2 * 1.35, MID(), pick(wallC), pick(wallC)); }
  const win = (c1, c2, g, part) => { B.as(i, 0, 0, part).wet(g); for (let c = 0; c < 3; c++) card(B, [G([(c - 1) * w * .15, 0, -b - .08]), G([(c - 1) * w * .15, Hh * (c === 1 ? 1.22 : 1), -b - .08])], N([0, .3, -1]), w * .20, DAB(), c1, c2); B.as(i).wet(0); };
  if (lit === 2) { win('#14244c', '#1c3468', 0, -1); win('#ffc531', '#ff9f24', .9, 1); } else if (lit) win('#ffc23a', '#ff9b2a', .7, 0); else win('#14244c', '#1c3468', 0, 0);
}
// The moon in its nest: a gold ring round a dark well, three cups beside it that fill as the lock fills.
export const CUPS = [[-1.62, -.15], [1.62, -.15], [0, 1.55]];
export function moon(B, D) { const i = B.K[0]; B.wet(.62); round(B, O, [[1.02, 0], [1.02, .3], [.92, .46], [.78, .40], [.62, .12], [0, .06]], LAMP, { w: .2, l: .5, under: '#7a4408', n: 18 });
  for (let k = 0; k < 9; k++) { const a = 2.2 + k / 9 * 3.6, r = .80; card(B, [0, .5, 1].map(u => V(Math.cos(a + u * .5) * r, .56 + .1 * Math.sin((k + u) / 9 * 3.14), Math.sin(a + u * .5) * r)), UP, .16 + .30 * Math.sin((k + .5) / 9 * 3.14), DAB(), '#fff3bd', '#ffd348', { lift: .05 }); }
  B.wet(0); B.as(i, -2.4); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; card(B, [0, .5, 1].map(u => V(Math.cos(a + u * .6) * (.44 - .1 * u), .17, Math.sin(a + u * .6) * (.44 - .1 * u))), UP, .26, DAB(), pick(['#122a66', '#2a55a0']), '#0b1a48'); } B.as(i);
  CUPS.forEach(([x, d], k) => { const o = V(x, 0, d); lathe(B, o, [[.44, 0], [.42, .16], [.34, .20], [.26, .10], [.001, .06]], '#0c1a42', 12); B.wet(.10); for (let q = 0; q < 6; q++) { const a = q / 6 * 6.283; card(B, [0, .5, 1].map(u => add(o, [Math.cos(a + 1.15 * u) * .39, .21, Math.sin(a + 1.15 * u) * .39])), UP, .16, DAB(), '#c9a24e', '#a87c34'); }
    B.as(i, 0, 0, k + 1).wet(.7); for (let q = 0; q < 6; q++) { const a = q / 6 * 6.283; card(B, [0, .5, 1].map(u => add(o, [Math.cos(a + 1.15 * u) * .41, .25, Math.sin(a + 1.15 * u) * .41])), UP, .2, DAB(), '#ffc531', '#ff9f24'); } lathe(B, o, [[.26, .13], [.12, .17], [.001, .18]], '#ffb12a', 8); B.as(i).wet(0); }); }
// The orbit: two streams of wind over the top. o.via runs on from the piece's own middle.
export function wind(B, D) { const c = [[0, 0, 0], ...D.via.map((v, k) => V(v[0] - D.x, [2.4, 2.8, 2.2][k], v[1] - D.d))], P = u => { const v = 1 - u, b = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; return [0, 1, 2].map(k => c.reduce((s, p, i) => s + p[k] * b[i], 0)); }, wd = D.w / 2;
  for (const [off, w, thin] of [[-wd, .20, 1], [wd, .20, 1], [-wd * .45, .62, 0], [wd * .45, .62, 0]]) { let u = ru(0, .03); while (u < .97) { const du = thin ? ru(.05, .08) : ru(.07, .11), pts = [], ns = []; for (let e = 0; e <= 5; e++) { const q = Math.min(1, u + du * e / 5), t = nrm(sub(P(Math.min(1, q + .01)), P(Math.max(0, q - .01)))), sd = nrm(cross(UP, t)); pts.push(add(P(q), sd, off)); let n = nrm(cross(t, sd)); if (n[1] < 0) n = n.map(x => -x); ns.push(n); } card(B, pts, ns, w * (.35 + .65 * sm(0, .2, u)), thin ? LONG() : pick([LONG(), DRY()]), thin ? '#c9dcc8' : '#5f9ab8', thin ? '#93bdba' : '#3f78b0'); u += du * (thin ? ru(1.5, 2.1) : ru(1.4, 2.0)); } } }
export function lampStar(B, o, n = 5) { const i = B.K[0], r = o.r * .62; for (const [part, c1, c2, g] of [[-1, '#7fb8d8', '#3f78b0', .04], [1, '#ffeeb4', '#ffd76a', .45]]) { B.as(i, .25, 0, part).wet(g); for (let k = 0; k < n; k++) { const a = k / n * 6.283; card(B, [[Math.cos(a) * .05, .10, Math.sin(a) * .05], [Math.cos(a) * r, .07, Math.sin(a) * r]], UP, .22, DAB(), c1, c2, { taper: .75 }); } card(B, seg([-.12, .13, 0], [.12, .13, 0]), UP, .24, DAB(), part > 0 ? '#fff6dc' : '#bfe0ea', part > 0 ? '#fff0c0' : '#8fc0d8'); } B.as(i).wet(0); }
export function whirl(B, r, big) { const i = B.K[0]; for (let g = 0; g < 3; g++) { B.as(i, big ? 1 + g * .5 : 1); const n = big ? 5 : 4; for (let k = 0; k < n; k++) { const a0 = k / n * 6.283 + g * .5, q0 = r * (1.35 - g * .38), P = [0, 1, 2, 3].map(e => { const u = e / 3, q = q0 * (1 - .32 * u); return [Math.cos(a0 + u * 1.5) * q, .06 + .02 * g, Math.sin(a0 + u * 1.5) * q]; }); card(B, P, UP, r * .36, LONG(), pick(big ? ['#9fcbd0', '#d5e8e0', '#6aa7cc'] : ['#b9a2d8', '#8f86c8', '#d9c8e8']), pick(big ? ['#4b86bd', '#2f62ab'] : ['#5a56a8', '#41418c']), { taper: .5 }); } } B.as(i); lathe(B, [0, .03, 0], [[r * .42, 0], [.001, .02]], '#0b1638', 10); }
// A pad: a sunflower, folded and dark without a thumb (state 0), wide open and gold with one (state 1).
export function flower(B) { const i = B.K[0]; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + .3; card(B, [0, .5, 1].map(u => [Math.cos(a) * (.8 + u * .85), .15 - u * .06, Math.sin(a) * (.8 + u * .85)]), UP, .55, MID(), '#3c6a34', '#274a2a', { taper: .5 }); }
  for (const o of [0, 1]) { B.as(i, 0, 0, o ? 1 : -1).wet(o ? .42 : 0); const n = o ? 21 : 16; for (let ly = 0; ly < 2; ly++) for (let k = 0; k < n; k++) { const a = (k + ly * .5) / n * 6.283 + ru(-.06, .06), r0 = .50, r1 = (o ? 1.34 : 1.08) - ly * .16 + ru(-.05, .05), up = o ? .16 : .42; card(B, [0, .5, 1].map(u => [Math.cos(a) * (r0 + (r1 - r0) * u), .24 + ly * .10 + up * Math.sin(u * 2.6) - (o ? .1 * u : 0), Math.sin(a) * (r0 + (r1 - r0) * u)]), nrm([Math.cos(a) * .25, 1, Math.sin(a) * .25]), o ? .34 : .36, MID(), pick(o ? ['#ffb81f', '#ffcf3e', '#f79a1a'] : ['#7d6c2c', '#94803a', '#645a28']), pick(o ? ['#f0861a', '#ffc231', '#ffdf74'] : ['#564f24', '#7a6a2e', '#4a4a26']), { taper: .45 }); }
    round(B, [0, .06, 0], [[.60, 0], [.58, .22], [.40, .34], [0, .30]], o ? ['#5a2f16', '#7a4218', '#3a2012', '#94581e'] : ['#33261a', '#443222', '#271e18'], { w: .19, l: .3, under: '#1e120c', n: 12 }); } B.as(i).wet(0); }
// The core at the top of the machine: a red whirl in a black ring.
export function core(B, r) { const i = B.K[0]; round(B, O, [[r * 1.1, 0], [r * 1.05, .5], [r * .8, .9], [0, 1.1]], ['#3a1a2a', '#5a2232', '#241530'], { w: .34, l: .7, under: '#170c1c', n: 16 }); for (let g = 0; g < 4; g++) { B.as(i, 1.4 - g * .25).wet(.35); for (let k = 0; k < 7; k++) { const a0 = k / 7 * 6.283 + g * .4, q0 = r * (1.22 - g * .28), P = [0, 1, 2, 3].map(e => { const u = e / 3, q = q0 * (1 - .22 * u); return [Math.cos(a0 + u * 1.2) * q, .62 + .16 * g, Math.sin(a0 + u * 1.2) * q]; }); card(B, P, UP, r * .3, LONG(), pick(['#ff5426', '#e23a1c', '#ff7a3c']), pick(['#a8281c', '#d63a18']), { taper: .5 }); } } B.as(i).wet(0); }
