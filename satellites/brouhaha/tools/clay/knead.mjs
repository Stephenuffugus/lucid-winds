/* Small words for sculpting: everything here pushes soft shapes into a Volume from implicit.js. Offline only, never loaded by the game. */
import { frame, Volume } from './implicit.js'; import { gzipSync } from 'node:zlib'; import { writeFileSync } from 'node:fs';
/* every small file goes out twice: plain, and packed for the way to the phone */
export const ship = (path, b) => { writeFileSync(path + '.bin', b); writeFileSync(path + '.z.bin', gzipSync(b, { level: 9 })); };
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), mul = (a, k) => a.map(v => v * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), unit = a => mul(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function rng(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const other = d => (Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0]);
/* a ball pushed into an egg: r is [side, along axis, front] */
export const blob = (v, o, r, axis = [0, 1, 0], k = .05, front = [0, 0, 1], op) => v.ellipsoid(frame(o, axis, Math.abs(dot(unit(axis), unit(front))) > .95 ? other(axis) : front), typeof r === 'number' ? [r, r, r] : r, k, op);
/* a rolled sausage through points, each with its own thickness. flat < 1 presses it, front is then the way it stays wide */
export function roll(v, pts, rad, k = .03, { flat = 1, front, op } = {}) { for (let i = 0; i + 1 < pts.length; i++) { const d = sub(pts[i + 1], pts[i]); v.cone(frame(pts[i], d, front || other(unit(d))), len(d), rad[i], rad[i + 1], i ? Math.max(k, .02) : k, op, flat); } return v; }
/* walk from outside to the skin of a volume along -n. Gives the place and the true normal there */
export function touch(v, from, dir) { let p = from.slice(); for (let i = 0; i < 60; i++) { const d = v.at(...p); if (d < .001) break; p = add(p, dir, Math.min(d * .8, .1)); } return { p, n: slope(v, p) }; }
export function slope(v, p, e = .004) { const [x, y, z] = p, a = v.at(x + e, y - e, z - e), b = v.at(x - e, y - e, z + e), c = v.at(x - e, y + e, z - e), d = v.at(x + e, y + e, z + e); return unit([a - b - c + d, c - a - b + d, b - a - c + d]); }
/* one feather or tuft: a pad of clay pressed on at its root, the tip left standing up a little, one tool line down it */
export function petal(v, at, n, flow, L, W, T = .02, { lift = .16, k = .012, line = .0055, sink = .35 } = {}) { if (Math.abs(at[2]) > 2 || at.some(isNaN)) return at; const f = unit(sub(flow, mul(n, dot(flow, n)))), ax = unit(add(f, n, lift)), up = unit(sub(n, mul(ax, dot(n, ax)))), o = add(add(at, ax, L * .55), up, T * (1 - sink) - T * .6);
  v.ellipsoid(frame(o, ax, up), [W, L, T], k); if (line) v.cone(frame(add(add(o, ax, -L * .35), up, T * 1.02), ax, up), L * 1.05, line, line * .5, .006, 'cut'); return add(o, ax, L); }
/* thumb marks, finger prints and tool nicks: pushes on the finished skin, kept in a list so that they are few and placed */
export function presses(list) { return (x, y, z) => { let d = 0; for (const q of list) { const X = x - q.p[0], Y = y - q.p[1], Z = z - q.p[2], r2 = X * X + Y * Y + Z * Z, R = q.r * 1.7; if (r2 > R * R) continue; const u = X * q.a[0] + Y * q.a[1] + Z * q.a[2], w = X * q.b[0] + Y * q.b[1] + Z * q.b[2], s = q.s || 1, r = Math.sqrt(u * u / (s * s) + w * w) / q.r; if (r > 1.6) continue;
  const flat = 1 - smooth(.25, 1.12, r), rim = Math.exp(-(((r - 1.16) / .2) ** 2)); d += q.d * (flat - rim * (u > 0 ? .26 : .08)); if (q.print) { const X2 = u + q.r * .75, wv = Math.sqrt(X2 * X2 * .4 + w * w * 1.1) + .1 * q.r * Math.sin(u * 26 + w * 31); d += q.print * Math.sin(wv * 6.283 / .0125) * (1 - smooth(.35, .95, r)) * smooth(-.6, .1, noise(x * 21, y * 21, z * 21)); } } return d; }; }
/* put a press on a volume: aim at a point from outside */
export function thumb(v, from, dir, r, d, o = {}) { const { p, n } = touch(v, from, unit(dir)); let a = o.along || [0, 1, 0]; a = sub(a, mul(n, dot(a, n))); a = len(a) < .1 ? unit(cross(n, [1, 0, 0])) : unit(a); return { p, a, b: unit(cross(n, a)), r, d, s: o.s || 1.35, print: o.print || 0 }; }
/* slow uneven surface: the clay was never a perfect ball */
const h3 = (i, j, k) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1440662683) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export function noise(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = t => t * t * (3 - 2 * t), a = s(x - i), b = s(y - j), c = s(z - k), L = (p, q, t) => p + (q - p) * t; return L(L(L(h3(i, j, k), h3(i + 1, j, k), a), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), a), b), L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), a), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), a), b), c) * 2 - 1; }
export { frame, Volume };
