// What stands round the table and what flies over it, all built of the strokes in paint.js.
import { V, C, add, sub, nrm, cross, mix, sm, rnd, ru, pick, reseed, seg, card, lathe, box, round, cottage, LONG, MID, DAB, DRY } from './paint.js';
const UP = [0, 1, 0];
// The country is one big sheet that climbs up behind the table into the sky.
export function curl(v) { const R = 17, v0 = 33; if (v <= v0) return [0, v]; const a = Math.min((v - v0) / R, 1.35), left = Math.max(0, v - v0 - R * 1.35); return [R * (1 - Math.cos(a)) + left * Math.sin(1.35), v0 + R * Math.sin(a) + left * Math.cos(1.35)]; }
export function inside(x, d, hw = 6.6, L = 32.1, R = 4.4) { const X = Math.abs(x), a = Math.min(hw - X, L - d, d + 1.6); if (X > hw - R && d > L - R) return Math.min(a, R - Math.hypot(X - hw + R, d - L + R)); return a; }
export function land(x, v) {
  const e = Math.max(0, Math.abs(x) - 7.6) * (1 - sm(9, 15, x)), hill = v < 33 ? Math.min(1, e / 6) * (1.6 * Math.exp(-(((v - 17) / 5) ** 2)) + .5 * Math.sin(x * .5) * Math.sin(v * .4)) : 0, [y, d] = curl(v);
  return [x * (1 + 1.7 * sm(12, 62, v)), y + hill - .03 - .75 * sm(0, 1, Math.min(inside(x, v) + .1, v + 3.6) / 1.1), -d];
}
export function outline(hw = 6.6, L = 32.1, R = 4.4, step = .24) {
  const P = []; for (let d = -1.6; d < L - R; d += step) P.push([-hw, d]); const n = Math.round(R * 1.5708 / step);
  for (let i = 0; i <= n; i++) { const a = Math.PI - i / n * Math.PI / 2; P.push([-(hw - R) + Math.cos(a) * R, L - R + Math.sin(a) * R]); }
  for (let x = -(hw - R) + step; x < hw - R; x += step) P.push([x, L]);
  for (let i = 0; i <= n; i++) { const a = Math.PI / 2 - i / n * Math.PI / 2; P.push([hw - R + Math.cos(a) * R, L - R + Math.sin(a) * R]); } for (let d = L - R - step; d >= -1.6; d -= step) P.push([hw, d]); return P;
}
// The raised edge of the table, laid in thick strokes: sky colours above, field colours below.
export function rim(B, late) {
  const R = outline(), at = (q, side, y) => { const i = Math.max(0, Math.min(R.length - 1, q)), a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nd = (b[0] - a[0]) / l; return [V(R[i][0] + nx * side, y, R[i][1] + nd * side), nx, nd]; };
  const pr = [[-.02, 0], [.05, .30], [.20, .42], [.36, .32], [.46, 0]], base = B.verts; B.T = 0;
  R.forEach((p, q) => { const c = C(p[1] > 18.8 ? '#24508f' : '#6a5a28'); pr.forEach((s, j) => { const [P, nx, nd] = at(q, s[0], s[1]), a = pr[Math.max(0, j - 1)], b = pr[Math.min(4, j + 1)], N = nrm([-nx * (a[1] - b[1]) * -1, b[0] - a[0], nd * (a[1] - b[1]) * -1]); B.vert(P, N, -1, -1, c); }); if (q) for (let j = 1; j < 5; j++) { const v = base + q * 5 + j, w = v - 5; B.i.push(w - 1, w, v - 1, v - 1, w, v); } });
  const sky = [['#2f62ab', '#4b86bd', '#3a74b0'], ['#9fcbd0', '#d5e0c0', '#7fb6cc', '#efe6b4'], ['#1d3f86', '#2a55a0', '#1a3678']], field = [['#7a7a34', '#94883a', '#5f6a30'], ['#d8b04a', '#ecc868', '#b8963e', '#f3dc94'], ['#4a4a26', '#5c5628', '#3a4424']];
  for (const [side, y, k, tilt] of [[.02, .23, 0, .55], [.20, .43, 1, .02], [.40, .24, 2, -.6]]) for (let q = Math.floor(ru(0, 3)); q < R.length - 2; q += 3) { const L = Math.floor(ru(5, 10)), P = [], N = [], c = (R[q][1] > 18.8 + ru(-1.4, 1.4) ? sky : field)[k]; for (let e = 0; e < 4; e++) { const [p, nx, nd] = at(Math.min(R.length - 1, q + Math.round(L * e / 3)), side, y); P.push(p); N.push(nrm([-nx * tilt, .7, nd * tilt])); } B.T = late(R[q][0], R[q][1]); card(B, P, N, k === 1 ? .23 : .30, MID(), pick(c), pick(c), { lift: .02 }); }
  B.T = 0;
}
export function cypress(B, x, d, H, R, lean, n) {
  const ax = u => V(x + lean * H * u * u + .25 * R * Math.sin(u * 7 + x), H * u, d), rad = u => R * Math.pow(Math.sin(Math.PI * Math.min(1, .10 + .90 * u)), .75) * (1 - .55 * u) + .03, base = B.verts, m = 9, k = C('#0a1614');
  for (let j = 0; j <= m; j++) { const c = ax(j / m), r = rad(j / m) * .8; for (let a = 0; a <= 7; a++) { const A = a / 7 * 6.2832; B.vert(add(c, [Math.cos(A) * r, 0, Math.sin(A) * r]), [Math.cos(A), .1, Math.sin(A)], -1, -1, k); } }
  for (let j = 0; j < m; j++) for (let a = 0; a < 7; a++) { const v = base + j * 8 + a; B.i.push(v, v + 8, v + 1, v + 1, v + 8, v + 9); }
  const G1 = ['#1f5040', '#2f6a48', '#1c4048', '#4a824a'], G2 = ['#17403a', '#285f48', '#24466e'], G3 = ['#a8a84a', '#8fa04a', '#c2b45a'];
  for (let q = 0; q < n; q++) { const u0 = Math.pow(rnd(), .9) * .9, a0 = ru(0, 6.283), l = ru(1.6, 3.1), P = [], N = [], w = ru(-.5, .5), hot = rnd() < .18; for (let e = 0; e < 5; e++) { const u = Math.min(1, u0 + l * e / 4 / H), a = a0 + w * e / 4, r = rad(u) * (1 + .22 * (e / 5) ** 2), c = ax(u); P.push(add(c, [Math.cos(a) * r, 0, Math.sin(a) * r])); N.push(nrm([Math.cos(a), .25, Math.sin(a)])); } card(B, P, N, ru(.22, .38) * (H > 9 ? 1.35 : 1), pick([MID, LONG])(), pick(hot ? G3 : G1), hot ? '#5f8a4a' : pick(G2), { taper: .5, lift: .03 }); }
}
const bush = (B, x, y, d, r) => round(B, V(x, y, d), [[.7 * r, 0], [r, .5 * r], [.85 * r, 1.05 * r], [.4 * r, 1.4 * r], [0, 1.5 * r]], ['#3f6a3c', '#6b8a44', '#27503a', '#9aa450', '#1f3f34'], { w: .34 * r, l: .8 * r, under: '#1a3324', n: 8 });
const stack = (B, x, y, d, r) => round(B, V(x, y, d), [[.92 * r, 0], [1.12 * r, .75 * r], [.98 * r, r], [.52 * r, 1.6 * r], [0, 2.15 * r]], ['#e8bc50', '#f6d672', '#d2a23e', '#ffe9a0'], { w: .30 * r, l: r, under: '#c0923a', spin: .1, n: 8 });
// The village, the church, the fields and the tall cypress. late(x, d): when the brush gets to that place.
export function country(B, late) {
  reseed(41); const at = (x, d, f) => { B.T = Math.min(.985, late(x, d)); f(); B.T = 0; };
  for (const [x, d, H, R, l, n] of [[-7.75, 21, 13, .95, .21, 170], [-7.75, 18.4, 6.4, .62, .03, 70], [-13.5, 12, 13, 1.5, .01, 190], [-15.6, 13.4, 8, 1.1, 0, 90]]) at(x, d, () => cypress(B, x, d, H, R, l, n));
  [[-9.6, 19.6, 1.7, .2], [-12.2, 20.6, 2.1, -.15], [-14.8, 19.2, 1.8, .35], [-17.6, 21.2, 2.2, .1], [-11, 17.6, 1.6, -.3], [-20.8, 19.8, 1.9, -.2], [-16.4, 17.4, 1.7, .25], [-23.6, 21.4, 2.1, .1], [8.9, 18.6, 1.6, -.2]].forEach(([x, d, w, ry], i) => at(x, d, () => cottage(B, V(x, Math.min(1, (Math.abs(x) - 7.6) / 6), d), w, i % 3 !== 1 ? 1 : 0, w * .85, ry, ['#a9b3a6', '#8fa5ac', '#c4bf9e', '#7690a2'], [['#6d4a34', '#8a5d3a', '#543a30'], ['#3a5570', '#4d6c86', '#2c4460'], ['#7a5a3a', '#94713f', '#5d4530']][i % 3])));
  at(-14.2, 22.4, () => round(B, V(-14.2, 1, 22.4), [[.55, 0], [.52, 2.6], [.60, 2.7], [.30, 4.4], [0, 6.4]], ['#6b8294', '#8398a0', '#4d6a88', '#3a5570'], { w: .3, l: .6, under: '#1c2c42', n: 8 }));
  for (const [x, d, r] of [[-9.4, 15.2, .9], [-18.8, 16, 1.3], [-10.8, 14.2, .7], [-21.6, 17.2, 1.5], [-25, 18.8, 1.4], [8.7, 15.2, .45], [10.2, 13.8, .7], [-8.6, 21.8, .8], [-19.2, 22.6, 1.3]]) at(x, d, () => bush(B, x, land(x, d)[1], d, r));
  for (const [x, d, r] of [[-10.5, 6, .9], [-14.5, 8.4, 1.1], [-19, 5.2, 1.2], [-12.2, 1.6, 1], [9.8, 5.6, .9], [14.6, 8.2, 1], [17.4, 3.4, 1.15], [-24, 10, 1.2]]) at(x, d, () => stack(B, x, land(x, d)[1], d, r));
}

// ---- what flies ----
// Seven boomerangs: vermilion, cream, mint, rose, lime, sky, violet. Each its own colour and its own shape.
export const RANGS = [['#ff5426', '#ff7a3c', '#ffd2a0'], ['#fff4d6', '#ffe6b0', '#ffffff'], ['#5ff0c4', '#a4ffd8', '#ffffff'], ['#ff86b8', '#ffb0d0', '#ffffff'], ['#c6f04a', '#e4ff8a', '#ffffff'], ['#6fd0ff', '#b4ecff', '#ffffff'], ['#c79aff', '#e2c8ff', '#ffffff']];
const ARMS = [[[-.82, -.40], [-.44, .06], [-.10, .42], [.10, .42], [.44, .06], [.82, -.40]], [[0, 0], [.26, .03], [.50, .02], [.74, -.09]], [[-.60, -.46], [-.50, .22], [-.06, .50], [.36, .30], [.44, -.04]], [[-.72, -.12], [-.3, .28], [.1, .30], [.5, .02], [.70, -.40]], [[-.5, -.55], [-.42, .1], [0, .42], [.42, .1], [.5, -.55]], [[-.80, .10], [-.36, .34], [0, .06], [.36, -.22], [.80, .04]], [[-.66, -.52], [-.52, .02], [-.30, .40], [.30, .40], [.52, .02], [.66, -.52]]];
function spline(P, n) { const g = i => P[Math.max(0, Math.min(P.length - 1, i))], out = []; for (let q = 0; q < n; q++) { const s = q / (n - 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), u = s - i, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), f = k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3); out.push([f(0), f(1)]); } return out; }
export function rang(B, kind, sc = 1) {
  reseed(90 + kind); const col = RANGS[kind], three = kind === 1, S = 1.5 * sc, wd = sc * .40;
  for (let arm = 0; arm < (three ? 3 : 1); arm++) {
    const A = arm * 2.0944 + .4, turn = three ? ([x, y]) => [x * Math.cos(A) - y * Math.sin(A), x * Math.sin(A) + y * Math.cos(A)] : p => p, path = spline(ARMS[kind].map(turn), 60).map(p => [p[0] * S, p[1] * S]);
    const at = u => { const s = Math.max(0, Math.min(1, u)) * 59, i = Math.min(58, Math.floor(s)), q = s - i; return [path[i][0] + (path[i + 1][0] - path[i][0]) * q, path[i][1] + (path[i + 1][1] - path[i][1]) * q]; }, side = u => { const a = at(u - .02), b = at(u + .02), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    const cap = u => { const a = three ? 1 : Math.min(1, u / .10), b = Math.min(1, (1 - u) / (three ? .16 : .10)); return Math.sqrt(1 - (1 - a) ** 2) * Math.sqrt(1 - (1 - b) ** 2) + .02; }, wide = (w, u) => w * (.80 + .20 * Math.sin(Math.PI * Math.min(1, .12 + .8 * u))) * cap(u);
    const hull = (w, y0, y1, c, n) => { const X = [[-1, 0], [-.90, .7], [-.42, 1], [.42, 1], [.90, .7], [1, 0]], base = B.verts, k = C(c); for (let i = 0; i <= n; i++) { const u = i / n, p = at(u), s = side(u), W = wide(w, u); for (const [a, h] of X) B.vert([p[0] + s[0] * a * W, y0 + (y1 - y0) * h * Math.min(1, cap(u) * 1.2), -(p[1] + s[1] * a * W)], nrm([s[0] * a * .8, h + .1, -s[1] * a * .8]), -1, -1, k); if (i) for (let j = 1; j < 6; j++) { const v = base + i * 6 + j, q = v - 6; B.i.push(q - 1, q, v - 1, v - 1, q, v); } } };
    B.wet(0); hull(wd * 1.62, -.11 * sc, -.05 * sc, '#0a1440', 14); B.wet(.20); hull(wd, -.04 * sc, .095 * sc, col[0], 14); const dk = C(col[0]).map(v => v * .62), pale = mix(C(col[2]), C('#fff4d8'), .35), n = three ? 5 : 8;
    B.wet(.34); for (const [row, y] of [[-.56, .098], [.56, .098], [0, .108]]) for (let i = 0; i < n; i++) { const u0 = (i + ru(-.1, .1)) / n, l = 1.25 / n, P = []; for (let e = 0; e < 4; e++) { const u = Math.max(.015, Math.min(.985, u0 + l * e / 3)), p = at(u), s = side(u), W = wide(wd, u) * row; P.push([p[0] + s[0] * W, y * sc, -(p[1] + s[1] * W)]); } card(B, P, nrm([0, 1, 0]), .44 * wd * 1.7, MID(), row < 0 ? pale : pick(col.slice(0, 2)), row > 0 ? dk : pick(col.slice(0, 2)), { lift: .012 }); }
    if (kind !== 1) for (const u of [.15, .25, .75, .85]) { const p = at(u), s = side(u), W = wide(wd, u) * .92, c = kind === 0 ? ['#fff3cf', '#ffe2a0'] : kind === 2 || kind === 4 ? ['#1d5f86', '#2a7f9a'] : ['#2a3f8a', '#3b4fa8']; card(B, seg([p[0] - s[0] * W, .125 * sc, -(p[1] - s[1] * W)], [p[0] + s[0] * W, .125 * sc, -(p[1] + s[1] * W)], 3), UP, .15 * sc, DAB(), c[0], c[1], { lift: .02 }); }
  }
  if (three) for (let q = 0; q < 3; q++) { const a = q * 2.09, c = Math.cos(a) * .08 * sc, s = Math.sin(a) * .08 * sc; card(B, seg([c - s * 2, .14 * sc, s + c * 2], [c + s * 2, .14 * sc, s - c * 2], 3), UP, .24 * sc, DAB(), '#f0a32c', '#d8781e', { lift: .03 }); } B.wet(0);
}
const dab = (B, x, y, z, a, l, w, c1, c2, o) => card(B, seg([x - Math.cos(a) * l / 2, y, z - Math.sin(a) * l / 2], [x + Math.cos(a) * l / 2, y, z + Math.sin(a) * l / 2], 3), UP, w, DAB(), c1, c2, { lift: .02, ...o });
export function loot(B) { B.wet(.5); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; dab(B, Math.cos(a) * .24, .06, Math.sin(a) * .24, a, .40, .22, '#fff8e0', '#ffeeb0'); } dab(B, 0, .12, 0, .4, .26, .26, '#ffffff', '#fff3cf'); B.wet(0); }
export function key(B) { B.wet(.7); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; dab(B, Math.cos(a) * .34 - .5, .1, Math.sin(a) * .34, a + 1.57, .40, .20, '#ffd24a', '#ffb52c'); } for (let k = 0; k < 3; k++) dab(B, .1 + k * .32, .12, 0, 0, .46, .20, '#ffe27a', '#ffb52c'); dab(B, .55, .12, .2, 1.57, .34, .16, '#ffd24a', '#ffb52c'); dab(B, .82, .12, .22, 1.57, .38, .16, '#ffd24a', '#ffb52c'); B.wet(0); }
// Crows and swallows. d is the way they fly: towards the thumb.
export function bird(B, kind) {
  const [body, wing, light, s] = { drone: ['#141c3e', '#24386a', '#5f86b8', .62], weaver: ['#1b3f7a', '#3a74b0', '#a8dcd8', .62], dart: ['#c24a1c', '#f0823a', '#ffd9a0', .58], brute: ['#3a1f58', '#6a3f92', '#c79aff', 1.05], bird: ['#c9962f', '#f0c860', '#fff3cf', .62] }[kind];
  round(B, [0, .06 * s, 0], [[.20 * s, 0], [.30 * s, .16 * s], [.18 * s, .36 * s], [0, .44 * s]], [body, wing], { w: .2 * s, l: .4 * s, under: body, n: 7 });
  for (const e of [-1, 1]) { for (let q = 0; q < 4; q++) { const a = .15 + q * .24; card(B, [[e * .12 * s, .30 * s, -.05 * s], [e * (.55 + .1 * q) * s, .36 * s, (-.30 + a * .9) * s], [e * (1.10 - q * .10) * s, .20 * s, (-.12 + a * 1.1) * s]], UP, .26 * s, MID(), q ? wing : light, body, { taper: .45 }); } card(B, [[e * .05 * s, .22 * s, -.2 * s], [e * .20 * s, .20 * s, -.72 * s]].map(p => p), UP, .18 * s, DAB(), wing, body, { taper: .3 }); }
  card(B, seg([0, .30 * s, .22 * s], [0, .20 * s, .52 * s], 3), UP, .16 * s, DAB(), '#f0a32c', '#c9702a', { taper: .6 });
}
export function block(B, tough) {
  box(B, [0, 0, 0], [.70, 0, 0], [0, .52, 0], [0, 0, .40], tough ? '#33245e' : '#3d5570'); const top = tough ? ['#7a5ab0', '#9a78cc', '#5f4596'] : ['#8fa5b8', '#a9bccb', '#7690a8'], front = tough ? ['#4c3580', '#5f4596'] : ['#54708c', '#648098'];
  for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) card(B, seg([-.70 + q * .68, .54, -.27 + r * .27], [-.70 + q * .68 + ru(.72, .8), .54, -.27 + r * .27 + ru(-.05, .05)], 3), UP, .32, MID(), pick(top), pick(top), { lift: .03 });
  for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) card(B, seg([-.70 + q * .68, .14 + r * .25, .42], [-.70 + q * .68 + .74, .14 + r * .25, .42], 3), [0, .1, 1], .28, MID(), pick(front), pick(front), { lift: .02 });
}
export function bomb(B) { round(B, [0, -.42, 0], [[.10, 0], [.36, .12], [.42, .42], [.30, .74], [.12, .86], [.16, .96], [0, .98]], ['#1b2450', '#26346e', '#151a3a'], { w: .22, l: .5, under: '#0c1026', n: 9 }); B.wet(.9); card(B, seg([0, .5, 0], [.16, .78, -.1], 3), [0, .2, 1], .16, DAB(), '#ffd24a', '#ff5426'); B.wet(0); }
// The rings the lock wears on the sky: cold outside, lamp gold at the rim.
export function halo(B, D, dev) {
  B.as(0); for (const [r, w, cols, g] of [[3.0, .23, ['#2c61a4', '#3f7fb0', '#244f92'], 0], [2.6, .23, ['#5d93ad', '#86b0a0', '#4a86ab'], 0], [2.2, .23, ['#a8a75c', '#c0a04a', '#7f9f84'], .05], [1.80, .24, ['#f0a92c', '#e58a22', '#ffc53a'], .25]]) { const n = Math.round(r * 6.283 / .66), a0 = ru(0, 1); for (let q = 0; q < n; q++) { const a = a0 + q / n * 6.283, da = .74 / r, P = [0, .5, 1].map(u => V(D.x + Math.cos(a + da * u) * r, .035, D.d + Math.sin(a + da * u) * r)); B.wet(g); card(B, P, UP, w * 1.25, MID(), pick(cols), pick(cols), { lift: .02 }); } } B.wet(0);
}
// A ring of brush dabs round anything the game wants now. Part 9: the paint shader shows it only while it is wanted.
export function wanted(B, dev, R) { B.as(dev, 0, 0, 9); B.wet(.8); const n = Math.max(5, Math.round(R * 6.283 / 1.0)); for (let q = 0; q < n; q++) { const a = q / n * 6.283, da = 6.283 / n * .72, P = [0, .33, .66, 1].map(u => [Math.cos(a + da * u) * R, .07, -Math.sin(a + da * u) * R]); card(B, P, UP, .24, MID(), '#ffd24a', '#ffb52c', { lift: .03 }); } B.wet(0); B.as(0); }
