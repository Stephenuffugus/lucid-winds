/* The Phoenix's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, Keep It Warm: he sits on you, the way one sits on an egg. He has had a great deal of practice at being on the other side of it.
   Forward, Get The Hook: off to the boards, and a long crook comes out of the wings and has you by the neck.
   Back, Leave Them Wanting More: a ring of fire goes up round you, and he backs away from it, bowing. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import './poses-phoenix.js';
import { SCENES } from './finishshow.js';
import { toon, solid, ball } from './rigs.js';
const { sin, cos, PI, abs, max, min } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b)), pop = k => k <= 0 ? .001 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
const ROSE = 0xe2336f, FLAME = 0xff7a1f, EMBER = 0xffc145, ASH = 0x9a95a3, CREAM = 0xfff0cf, GOLD = 0xe8b04a;
/* long careful steps, the foot hangs a moment before it is put down */
const stalk = k => ({ ffx: .08 - cos(k) * .3, ffy: .03 + max(0, sin(k)) * .34, fbx: -.02 + cos(k) * .3, fby: .03 + max(0, -sin(k)) * .34 });
Object.assign(POSES.phoenix, {
  FDw: { hy: 1.02, hx: -.1, lean: -.1, nk: -.1, nl: 1.1, head: -.3, fx: .1, fy: 1.86, fz: -.6, bx: 0, by: 1.84, bz: .66, twist: 0, eye: .6, cr: 1, ffx: .3, ffy: .5, fbx: -.14, wg: 1, tl: .6, tf: 1 },
  FDs: { hy: .8, hx: .2, lean: .4, nk: .6, nl: 1, head: .3, fx: .3, fy: .8, fz: -.5, bx: .1, by: .8, bz: .56, twist: 0, eye: .2, cr: .2, ffx: .74, ffy: .06, fbx: -.3, wg: .7, tl: .9, tf: .8, sq: .94 },
  psit: { hy: .5, hx: 0, lean: -.06, nk: -.1, nl: .84, head: -.1, fx: .14, fy: .76, fz: -.5, bx: .0, by: .74, bz: .54, twist: 0, eye: .1, cr: .5, ffx: .3, ffy: .1, fbx: .08, fby: .1, wg: .7, tl: .7, tc: .5, tf: 1, sq: .9 },
  ppeep: { hy: .78, hx: -.1, lean: .7, nk: 1.2, nl: 1.1, head: .8, fx: .2, fy: 1.1, fz: -.6, bx: -.2, by: 1.1, bz: .64, twist: 0, eye: 1.3, cr: 1, ffx: .36, fbx: -.24, wg: .6, tl: .9, tf: 1 },
  FMw: { hy: .84, hx: -.2, lean: -.1, nk: -.2, nl: .9, head: -.2, twist: 1, fx: -.3, fy: 1.5, fz: -.7, bx: -.2, by: 1, bz: .5, eye: .5, cr: -.3, ffx: .2, fbx: -.34, wg: .8, tl: .4, tf: .3 },
  FMs: { hy: .88, hx: .3, lean: .34, nk: .3, nl: 1, head: -.1, twist: -.7, fx: 1, fy: 1.24, fz: -.2, bx: -.5, by: 1.5, bz: .7, eye: .2, cr: 1, jaw: .6, ffx: .5, fbx: -.5, wg: 1, tl: .8, tf: 1 },
  pshoo: { hy: .9, hx: .16, lean: .3, nk: .2, nl: 1.06, head: -.2, twist: -.3, fx: .96, fy: 1.2, fz: -.26, bx: .86, by: 1.14, bz: .34, eye: .1, cr: .6, wg: .9, tl: .8, tf: .7 },
  ppoint: { hy: 1, hx: -.06, lean: -.14, nk: -.1, nl: 1.1, head: -.3, twist: 0, fx: .9, fy: 1.66, fz: -.2, bx: -.1, by: 1, bz: .5, eye: .1, cr: 1, ffx: .2, fbx: -.2, wg: .7, tl: .6, tf: .8 },
  FBw: { hy: .84, hx: -.16, lean: -.2, nk: -.4, nl: .8, head: -.1, twist: 0, fx: -.2, fy: 1.74, fz: -.7, bx: -.3, by: 1.7, bz: .76, eye: .3, cr: .3, ffx: .24, fbx: -.3, wg: 1, tl: .2, tf: .4, sq: 1.05 },
  FBs: { hy: .86, hx: .2, lean: .3, nk: .5, nl: 1.06, head: -.1, twist: 0, fx: .98, fy: 1.2, fz: -.2, bx: .94, by: 1.14, bz: .24, eye: .2, cr: 1, jaw: .8, ffx: .48, fbx: -.44, wg: 1, tl: .9, tf: 1, sq: .96 }
});
const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; }, add = (g, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };
const DROP = new THREE.LatheGeometry(new THREE.SplineCurve([[.001, 0], [.1, .03], [.18, .15], [.18, .3], [.12, .55], [.05, .8], [.001, 1]].map(q => new THREE.Vector2(...q))).getPoints(18).map(q => q.set(max(.001, q.x), q.y)), 16), flame = c => { const m = solid(DROP, toon(c), .012); m.traverse(q => { q.castShadow = false; }); return m; };
/* an egg with a pattern of its own. It was not there a moment ago, and nobody is more surprised than he is */
const egg = () => { const g = new THREE.Group(), e = ball(.2, toon(CREAM), 0, 0, 0, .012); e.scale.y = 1.28; g.add(e); for (let i = 0; i < 7; i++) { const a = i * 2.4, y = -.15 + i * .05, r = .2 * Math.sqrt(1 - (y / .256) ** 2); add(g, ball(.026, toon([ROSE, FLAME][i % 2]), 0, 0, 0, 0), cos(a) * r, y, sin(a) * r).scale.z = .5; } return g; };
/* the crook: a good three yards of it, with a band where somebody off stage is holding on */
const crook = () => { const g = new THREE.Group(), P = new THREE.CatmullRomCurve3([[3.6, .5], [2.4, .42], [1.2, .36], [.46, .34], [.06, .36], [-.3, .24], [-.4, -.06], [-.24, -.34], [.06, -.38]].map(p => new THREE.Vector3(p[0], p[1], 0))); g.add(solid(new THREE.TubeGeometry(P, 54, .055, 10), toon(GOLD), .012), ball(.07, toon(GOLD), .06, -.38, 0, .012)); for (const u of [.18, .34]) { const p = P.getPoint(u), m = solid(new THREE.CylinderGeometry(.07, .07, .2, 12), toon(ROSE), .01); m.rotation.z = PI / 2; m.position.copy(p); g.add(m); } return g; };
const hoop = () => { const g = new THREE.Group(); g.b = [...Array(16)].map((_, i) => { const f = flame([ROSE, FLAME, EMBER][i % 3]); f.a = i / 16 * PI * 2; g.add(f); return f; }); return g; };
SCENES.phoenix = {
  D: {
    me: [[4, null], [9, 'FDw', 520, .7], [34, 'psit', 420, .55], [46, 'psit', 420, .55], [60, 'ppeep', 380, .6]], foe: [[4, null], [60, 'fpin', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie } = c, two = s.more, end = two ? 50 : 32, mid = o.vx + d * lie[0], on = ease(span(T, 3, 10)) * (1 - ease(span(T, end, end + 9))), low = ease(span(T, 9, 14)) * (1 - ease(span(T, two ? 35 : 30, two ? 40 : 36))), wig = low * (T < 30 ? 1 : .4);
      A.x = (mid - d * .12 - f.vx - (two ? d * .95 * ease(span(T, 35, 41)) : 0)) * on; A.z = .04 * on; A.y = .55 * hump(T, 4, 13) + lie[1] * .62 * low + .03 * abs(sin(T * .6)) * wig; A.tip = .07 * sin(T * .6) * wig; B.z = .02 * on; B.fat = 1 - .2 * low - .05 * abs(sin(T * .6)) * wig; q.stay = 64; q.ov = T > 13 && T < 30 ? { fy: .76 + .2 * abs(sin(T * .6)), by: .74 + .2 * abs(cos(T * .6)), yaw: .4 * sin(T * .22) } : null;
      c.at(13, () => { v.puff(mid, 12, 1.4); v.chip('spark', mid, .7, FLAME, 9, d); v.c.shake = max(v.c.shake, .32); v.cheer = 1.5; c.foe.v && (c.foe.v.sq = 4); }); for (const t of [18, 23, 28]) c.at(t, () => { v.chip('spark', mid + d * (t - 23) * .06, .6, t % 2 ? EMBER : ROSE, 3, t % 2 ? d : -d); v.puff(mid, 2, .7, ASH, .7); });
      if (two) { const g = put(v, q, 'egg', egg), k = span(T, 35, 39), go = ease(span(T, 54, 62)); g.visible = k > 0 && go < 1; g.position.set(mid - d * .05 * (1 - k), lie[1] * .85 + .24 + .12 * hump(T, 36, 42), .1); g.rotation.z = .3 * sin(T * .75) * span(T, 40, 42) * (1 - span(T, 50, 56)); g.scale.setScalar(max(.01, pop(k) * (1 - go))); c.at(37, () => { v.star(mid, lie[1] + .5, .1, CREAM); v.cheer = 2; }); c.at(55, () => v.puff(mid, 6, .9, ASH, lie[1] + .2)); } } },
  M: {
    me: [[4, null], [90, 'pshoo', 420, .7]], foe: [[4, null], [90, 'fdrag', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, on = ease(span(T, 2, 7)), off = ease(span(T, t1 + 10, t1 + 19)), k = T * .9, ride = on * (1 - span(T, t1 - 1, t1 + 3)); q.ov = T > 4 && T < t1 ? { ...stalk(k), fy: 1.2 + .3 * sin(k * 1.5), by: 1.14 - .3 * sin(k * 1.5) } : null; q.stay = t1 + 44;
      if (c.mine) A.x = (o.vx - d * 1.45 - f.vx) * on * (1 - off); B.y = .06 * abs(sin(k)) * ride; B.tip = T < t1 ? -d * .12 * ride : 0; if (T >= t1 && q.stop === undefined) q.stop = o.vx;
      const C = put(v, q, 'crook', crook), x = q.stop ?? o.vx, inn = ease(span(T, t1 + 6, t1 + 13)), tug = hump(T, t1 + 15, t1 + 20) + hump(T, t1 + 21, t1 + 26), out = ease(span(T, t1 + 30, t1 + 40)), h = cl(c.foe.head ? c.foe.head.getWorldPosition(new THREE.Vector3()).y - .32 : 1, .45, 1.9); C.visible = T > t1 + 6 && out < 1; C.position.set(x + d * ((1 - inn) * 3.4 + .16 * tug + out * 3.6), h + .5 * (1 - inn), .34); C.scale.set(d, 1, 1); C.rotation.z = d * (.16 * (1 - inn) + .04 * sin(T * .6)); if (T > t1 + 14 && T < t1 + 30) { B.x = d * .12 * tug; B.tip = d * .1 * tug; }
      for (const t of [6, 10, 14]) if (t < t1) c.at(t, () => { v.puff(f.vx, 4, .9); v.chip('spark', o.vx - d * .4, 1.2, EMBER, 4, d); }); c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 15, 1.7); v.chip('spark', o.vx, 1.2, ROSE, 10, -d); v.c.shake = max(v.c.shake, .55); v.cheer = 1.6; }); c.at(t1 + 15, () => { v.cheer = 2; c.foe.v && (c.foe.v.sq = 3); }); },
    mine: (T, t1) => T >= t1 && T < t1 + 10 ? ['FMs', 460, .6] : T >= t1 + 10 && T < t1 + 34 ? ['ppoint', 340, .65] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 28 ? ['fheap', 420, .5] : null },
  B: {
    me: [[3, null], [13, 'FBs', 420, .65], [32, 'ppoint', 320, .65], [50, 's3b', 320, .65]], foe: [[8, 'fspin', 700, .5], [44, 'fsat', 420, .5], [50, null]],
    play(v, c) { const { T, A, B, d, f, q, o, lie } = c, mid = o.vx + d * lie[0] * 1.2, on = ease(span(T, 3, 8)) * (1 - ease(span(T, 14, 32))), r = .85 + lie[0] * .4, out = ease(span(T, 44, 54)); q.stay = 64; if (c.mine) { A.x = (o.vx + d * lie[0] * .62 - d * 1.75 - f.vx) * on; A.z = .1 * on; }
      B.turn = -d * PI * 2 * ease(span(T, 0, 9)); B.y = .22 * hump(T, 0, 9); q.ov = T > 15 && T < 32 ? stalk(-T * .6) : null; const G = put(v, q, 'hoop', hoop); G.visible = T > 7 && out < 1; G.position.set(mid, 0, 0);
      G.b.forEach((m, i) => { const at = 8 + ((i * 5) % 16) * .45, k = pop(span(T, at, at + 7)) * (1 - out), w = .82 + .26 * sin(T * .55 + i * 1.9), front = sin(m.a) > .2; m.position.set(cos(m.a) * r, 0, sin(m.a) * .72); m.scale.set(max(.01, 1.1 * k), max(.01, (front ? .62 : 1.45) * k * w), max(.01, .9 * k)); m.rotation.z = .18 * sin(T * .4 + i) - cos(m.a) * .12; });
      c.at(8, () => { v.puff(mid, 10, 1.4); v.chip('spark', mid, .6, EMBER, 14, d); v.c.shake = max(v.c.shake, .34); }); for (const t of [18, 26, 34, 40]) c.at(t, () => v.chip('spark', mid + (t % 4 - 1.5) * .4, .5, [EMBER, ROSE, FLAME][t % 3], 4, t % 3 ? d : -d)); c.at(34, () => { v.cheer = 2; }); c.at(48, () => { v.puff(mid - r * .7, 6, 1.2, ASH); v.puff(mid + r * .7, 6, 1.2, ASH); v.puff(mid, 6, 1.2, ASH); }); } }
};
