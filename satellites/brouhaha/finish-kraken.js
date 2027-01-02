/* The Kraken's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, Behind The Ears: he has the water, he has the arms, and somebody ought to. They are scrubbed on the spot and come up soft.
   Forward, Man Overboard: one wave, and it only goes one way.
   Back, Drop Anchor: it lands on them, they stay there, and it goes back up by itself when nobody is holding it. The second time the gulls are told. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import { SEA, FOAM, IRON, WOOD } from './poses-kraken.js';
import { SCENES } from './finishshow.js';
import { toon, solid } from './rigs.js';
import { wave } from './shows-kraken.js';
const { sin, cos, PI, abs, max, min } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b));
Object.assign(POSES.kraken, {
  FDw: { hy: .68, hx: -.1, lean: -.14, head: .08, fx: .36, fy: 1.84, fz: -.36, bx: .28, by: 1.8, bz: .4, twist: 0, eye: 1.2, brow: -.4, ffx: .3, fbx: -.3, sq: 1.05, curl: .3, tub: -.14, hat: .1 },
  FDs: { hy: .46, hx: .2, lean: .5, head: -.14, fx: .96, fy: .5, fz: -.3, bx: .7, by: .6, bz: .36, twist: -.3, eye: .5, brow: .8, ffx: .46, fbx: -.42, sq: .94, curl: .5, tub: .2, thin: .5 },
  FDr: { hy: .48, hx: .2, lean: .48, head: -.06, fx: .68, fy: .62, fz: -.3, bx: .98, by: .46, bz: .34, twist: .3, eye: .6, brow: .5, ffx: .46, fbx: -.42, sq: .96, curl: .5, tub: .12, thin: -.5 },
  FMs: { hy: .5, hx: .2, lean: .36, head: -.02, fx: 1.0, fy: 1.1, fz: -.26, bx: 1.0, by: 1.0, bz: .3, twist: 0, eye: .7, brow: 1, ffx: .48, fbx: -.42, sq: .96, curl: -.2, tub: .34 },
  FBs: { hy: .6, hx: .04, lean: .12, head: .04, fx: .3, fy: 1.1, fz: -.4, bx: .8, by: 1.9, bz: .1, twist: -.5, eye: .9, brow: .6, ffx: .4, fbx: -.36, sq: 1.03, curl: .1, tub: .06 },
  FBq: { hy: .58, hx: -.08, lean: -.08, head: .1, yaw: .25, fx: .24, fy: 1.14, fz: -.34, bx: .24, by: 1.1, bz: .5, twist: 0, eye: .35, brow: -.6, ffx: .28, fbx: -.3, curl: 1, tub: -.08, thin: .8, hat: .08 }
});
const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; };
/* soap, and nobody asks where he keeps it */
const suds = () => { const g = new THREE.Group(), m = toon(FOAM); for (let i = 0; i < 26; i++) { const a = i * 2.399, r = Math.sqrt((i + .5) / 26), b = solid(new THREE.IcosahedronGeometry(.1 + .05 * sin(i * 5.3), 1), m, .008); b.position.set(r * cos(a) * .62, .1 * (1 - r * r) + .04 * sin(i * 3.1), r * sin(a) * .34); g.add(b); } return g; };
const anchor = () => { const g = new THREE.Group(), m = toon(IRON), w = toon(WOOD), add = (geo, x, y, rz = 0, mm = m) => { const q = solid(geo, mm, .014); q.position.set(x, y, 0); q.rotation.z = rz; g.add(q); return q; };
  add(new THREE.CylinderGeometry(.075, .09, 1.05, 10), 0, .62); add(new THREE.CylinderGeometry(.06, .06, .74, 10), 0, 1.0, PI / 2, w); for (const s of [-1, 1]) add(new THREE.SphereGeometry(.085, 10, 8), s * .37, 1.0, 0, w); add(new THREE.TorusGeometry(.13, .04, 8, 18), 0, 1.28);
  const arc = add(new THREE.TorusGeometry(.5, .085, 9, 22, PI), 0, .6, PI); arc.scale.y = .98; for (const s of [-1, 1]) { const f = add(new THREE.ConeGeometry(.17, .3, 4), s * .5, .68, s * -.12); f.scale.z = .5; }
  for (let i = 0; i < 9; i++) { const l = add(new THREE.TorusGeometry(.085, .027, 6, 12), 0, 1.47 + i * .15); l.scale.y = 1.3; l.rotation.y = i % 2 ? PI / 2 : 0; } return g; };
SCENES.kraken = {
  D: {
    me: [[5, null], [14, 'FDw', 300, .65], [22, 'FDs', 460, .6], [30, 'FDr', 460, .6], [38, 'FDs', 460, .6], [46, 'FDr', 460, .6], [60, 'idle', 260, .7]], foe: [[4, null], [60, 'fpin', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie } = c, mid = o.vx + d * lie[0], top = lie[1] * .75, on = ease(span(T, 3, 9)) * (1 - ease(span(T, 48, 60))), end = s.more ? 58 : 48; q.stay = 64; A.x = (mid - d * 1.2 - f.vx) * on; B.z = .05 * on; B.fat = 1 + .1 * hump(T, 16, 48); B.turn = T > 15 && T < 48 ? sin(T * .8) * .1 : 0;
      const g = put(v, q, 'suds', suds), k = ease(span(T, 15, 30)) * (1 - ease(span(T, end, end + 5))); g.visible = k > .02; g.position.set(mid + d * .06 * sin(T * .8), top + .02, .12); g.scale.set((.55 + lie[0] * .7) * k, 1.5 * k, 1.25 * k);
      c.at(14, () => { v.chip('wet', mid, top + .5, SEA, 14, d); v.chip('wet', mid, top + .7, FOAM, 6, -d); v.c.shake = max(v.c.shake, .4); v.cheer = 1.5; c.foe.v && (c.foe.v.sq = 4); }); for (let i = 0; i < 4; i++) c.at(20 + i * 8, () => { v.chip('wet', mid + d * .2 * (i % 2 ? 1 : -1), top + .2, FOAM, 4, i % 2 ? d : -d); v.c.shake = max(v.c.shake, .12); c.foe.v && (c.foe.v.sq = 2); });
      c.at(end, () => { v.chip('wet', mid, top + .4, SEA, 16, d); v.c.shake = max(v.c.shake, .3); c.foe.v && (c.foe.v.sq = 3); }); } },
  M: {
    me: [[4, null], [60, 'FMs', 520, .6]], foe: [[4, null], [90, 'fspin', 520, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, ride = T < t1; q.ov = null; B.turn = ride ? -d * PI * 2 * span(T, 3, t1) : 0; B.y = ride ? .34 * hump(T, 1, t1) + .06 * sin(T) * span(T, 2, 5) : 0; if (!s.more || c.mine) A.x = 0;
      const W = put(v, q, 'wv', () => wave({ d: {}, g: { add() {} } })), up = ease(span(T, 0, 5)) * (1 - ease(span(T, t1, t1 + 9))); W.visible = up > .02; if (ride) q.wx = o.vx - d * .55; W.position.set(q.wx ?? o.vx, -.05, 0); W.scale.set(-d * .85, max(.01, up * .9), .85);
      c.at(1, () => { const x = o.vx - d * .35; v.star(x, 1.2, .2, FOAM); v.chip('wet', x, 1, SEA, 14, d); }); for (const t of [5, 8, 11, 14]) if (t < t1) c.at(t, () => v.chip('wet', o.vx - d * .3, .9, FOAM, 4, -d));
      c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.chip('wet', o.vx, 1.2, SEA, 18, -d); v.chip('wet', o.vx, 1.4, FOAM, 10, -d); v.puff(o.vx, 8, 1.4); v.c.shake = max(v.c.shake, .55); v.cheer = 2; }); },
    mine: (T, t1) => T < t1 + 6 ? ['FMs', 520, .6] : T < t1 + 30 ? ['FBq', 300, .65] : T < t1 + 40 ? ['idle', 240, .7] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 20 ? ['fheap', 420, .5] : null },
  B: {
    me: [[3, null], [13, 'FBs', 380, .7], [52, 'FBq', 300, .65]], foe: [[8, 'fspin', 700, .5], [52, 'fpin', 420, .5]],
    play(v, c) { const { T, A, B, d, f, q, o, s, lie } = c, mid = o.vx + d * lie[0] * 1.1, on = ease(span(T, 3, 8)) * (1 - ease(span(T, 14, 46))), two = s.more, go = two ? 58 : 48; q.stay = 64; if (c.mine) A.x = (o.vx + d * lie[0] * .6 - d * 1.75 - f.vx) * on; A.y = T > 14 && T < 46 ? .05 * abs(sin(T * .3)) : 0;
      B.turn = -d * PI * 2 * ease(span(T, 0, 9)); B.y = .2 * hump(T, 0, 9); B.fat = 1 + .14 * hump(T, 14, 24);
      const G = put(v, q, 'an', anchor), k = span(T, 6, 14), up = ease(span(T, go, go + 14)), top = lie[1] * .5; G.visible = k > 0 && up < 1; G.position.set(mid, top + (1 - k * k) * 3 + up * 3.6 + .12 * hump(T, 14, 20), .1); G.rotation.z = d * (.16 * (1 - k) + .1 * sin(T * .5) * max(0, 1 - (T - 14) / 20) * (T > 14 ? 1 : 0) + (T > 14 ? .12 * (1 - up) : 0)); G.rotation.y = .35; G.scale.set(1, T > 14 ? 1 - .12 * hump(T, 14, 19) : 1, 1);
      c.at(14, () => { v.puff(mid, 14, 1.5); v.chip('spark', mid, .7, 0xffd27a, 8, d); v.c.shake = max(v.c.shake, .6); v.cheer = 1.7; c.foe.v && (c.foe.v.sq = 4); }); c.at(go, () => { v.chip('wet', mid, .6, SEA, 5, d); c.foe.v && (c.foe.v.sq = -2); }); } }
};
