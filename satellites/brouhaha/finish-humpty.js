/* The egg's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, Now Keep Warm: he was sat on once himself, and he remembers how it goes. Forward, All Downhill: he tucks his feet in and rolls them to the boards.
   Back, Good Neighbours: a low wall comes up between the two of them. He pats the top of it and steps away. */
import { POSES } from './poses.js'; import './poses-humpty.js';
import { SCENES } from './finishshow.js';
import { wall } from './shows-humpty.js';
const { sin, cos, PI, abs, max, min } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b));
const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; };

Object.assign(POSES.humpty, {
  /* down: both gloves up, and then the whole of him */
  FDw: { hy: .46, hx: -.08, lean: -.16, head: -.1, fx: .3, fy: 1.66, fz: -.36, bx: .3, by: 1.64, bz: .44, twist: 0, eye: 1.2, brow: .7, ffx: .2, fbx: -.2, sq: 1.05 }, FDs: { hy: .3, hx: .2, lean: .5, head: .1, fx: .92, fy: .8, fz: -.3, bx: .9, by: .78, bz: .36, twist: 0, eye: .35, brow: -.8, jaw: .5, ffx: .3, fbx: -.3, sq: .92 },
  perch: { hy: .34, hx: 0, lean: -.06, head: -.04, fx: .5, fy: .74, fz: -.5, bx: .5, by: .72, bz: .56, twist: 0, eye: .5, brow: .6, ffx: .42, ffy: .2, fbx: .38, fby: .16 }, snug: { hy: .3, hx: 0, lean: .04, head: .06, fx: .5, fy: 1.1, fz: -.2, bx: .46, by: 1.08, bz: .3, twist: 0, eye: .16, brow: .8, ffx: .42, ffy: .16, fbx: .38, fby: .2 },
  /* forward: a glove each side of the tie, chin in */
  FMw: { hy: .36, hx: -.24, lean: -.2, head: -.1, fx: .3, fy: 1.1, fz: -.2, bx: .2, by: 1.0, bz: .3, twist: .2, eye: 1.1, brow: -.5, ffx: .2, fbx: -.36 }, FMs: { hy: .4, hx: .32, lean: .4, head: .1, fx: .8, fy: 1.0, fz: -.2, bx: .76, by: .96, bz: .3, twist: 0, eye: .4, brow: -.9, ffx: .4, fbx: -.4, sq: .96 },
  rollon: { hy: .3, hx: .04, lean: 0, head: 0, fx: .4, fy: .9, fz: -.3, bx: .4, by: .88, bz: .36, twist: 0, eye: .3, brow: -.6, ffx: .05, ffy: .16, fbx: .02, fby: .16 },
  /* back: one flat glove, palm out, like somebody stopping a cart */
  FBw: { hy: .42, hx: -.1, lean: -.08, head: 0, fx: .1, fy: 1.2, fz: -.1, bx: .3, by: .8, bz: .3, twist: .5, eye: .9, brow: .4, ffx: .18, fbx: -.22 }, FBs: { hy: .44, hx: .2, lean: .18, head: -.04, fx: 1.16, fy: 1.14, fz: 0, bx: .2, by: .8, bz: .36, twist: -.5, eye: .8, brow: -.5, ffx: .34, fbx: -.3 },
  raise: { hy: .46, hx: 0, lean: -.1, head: -.06, fx: .6, fy: 1.5, fz: -.3, bx: .56, by: 1.48, bz: .4, twist: 0, eye: 1.2, brow: .8, ffx: .2, fbx: -.2 }, pats: { hy: .4, hx: .06, lean: .12, head: .04, fx: .84, fy: .96, fz: -.1, bx: .1, by: .78, bz: .4, twist: -.3, eye: .5, brow: .7, ffx: .22, fbx: -.22 }
});

SCENES.humpty = {
  /* he sits. He shuffles. With practice he shuts his eyes and gets comfortable */
  D: {
    me: [[4, null], [12, 'raise', 420, .65], [34, 'perch', 420, .6], [52, 'snug', 260, .6], [70, 'sltie', 260, .65]], foe: [[4, null], [70, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie } = c, two = s.more, end = two ? 54 : 34, on = ease(span(T, 3, 10)) * (1 - ease(span(T, end, end + 11))), seat = max(.16, lie[1] - .2), sat = T > 11 && T < end, k = (T - 12) * .55;
      q.stay = end + 30; A.x = (o.vx + d * lie[0] * .8 - f.vx) * on; A.z = .1 * on; A.y = seat * on + .62 * hump(T, 3, 11.5) + .34 * hump(T, end, end + 11) + (sat ? .035 * abs(sin(k)) : 0); A.tip = sat ? .11 * sin(k) * (two && T > 38 ? .3 : 1) : 0;
      B.fat = sat ? 1.1 + .03 * sin(k * 2) : 1; c.at(11.5, () => { v.puff(o.vx + d * lie[0], 9, 1.3, undefined, .2); v.c.shake = max(v.c.shake, .45); v.cheer = max(v.cheer, 1.6); c.foe.v && (c.foe.v.sq = 6); });
      if (two) c.at(38, () => { v.puff(o.vx + d * lie[0], 5, .9); v.c.shake = max(v.c.shake, .25); v.cheer = 2; c.foe.v && (c.foe.v.sq = 4); }); c.at(end + 11, () => v.puff(f.vx, 5, .8)); } },
  /* he goes round, they go along. The boards stop them, and he rocks to a stop a step behind */
  M: {
    me: [[4, null], [90, 'rollon', 420, .7]], foe: [[4, null], [90, 'fheap', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s } = c, t1 = 7 + s.n, on = ease(span(T, 3, 8)), off = ease(span(T, t1 + 6, t1 + 18)); q.stay = t1 + 30;
      if (c.mine) A.x = (o.vx - d * 1.02 - f.vx) * on * (1 - off) - d * .4 * hump(T, t1, t1 + 14); A.y = T < t1 ? .07 * abs(sin(T * .8)) * on : 0; A.tip = T >= t1 && T < t1 + 24 ? d * .3 * cos((T - t1) * .6) * Math.exp(-(T - t1) * .12) : 0;
      B.y = T < t1 ? (.12 + .1 * abs(sin(T * .8 + .6))) * on : 0; B.tip = T < t1 ? -d * (.3 + .1 * sin(T * .8)) * on : 0; if (T > 5 && T < t1 && (q.dust = (q.dust || 0) + (c.k || 1)) > 3) { q.dust = 0; v.puff(f.vx + (c.mine ? A.x : 0) - d * .4, 2, .7); }
      c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 14, 1.6); v.star(o.vx + d * .2, 1.2, 0, 0xffe08a); v.c.shake = max(v.c.shake, .55); v.cheer = 2; }); },
    mine: (T, t1) => T >= t1 && T < t1 + 12 ? ['rocka', 420, .55] : T >= t1 + 12 && T < t1 + 30 ? ['sltie', 260, .65] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 22 ? ['fheap', 420, .5] : null },
  /* up it comes, and they are on the other side of it */
  B: {
    me: [[3, null], [13, 'raise', 420, .6], [27, 'pats', 300, .6], [40, 'sltie', 260, .65]], foe: [[8, 'fspin', 700, .5], [38, 'fsat', 420, .5], [46, null]],
    play(v, c) { const { T, A, B, d, f, o, q } = c, on = ease(span(T, 2, 6)) * (1 - ease(span(T, 24, 38))), at = q.at0 ?? (q.at0 = o.vx - d * .1), up = ease(span(T, 4, 13)), down = ease(span(T, 44, 56)), G = put(v, q, 'fence', () => { const g = wall(3.2, 4); g.rotation.y = PI / 2; return g; }); q.stay = 58;
      if (c.mine) A.x = (at - d * 1.05 - f.vx) * on; A.y = T > 14 && T < 26 ? .03 * abs(sin(T * .8)) : 0; B.turn = -d * PI * 2 * ease(span(T, 0, 10)); B.y = .34 * hump(T, 3, 12); B.x = d * .75 * ease(span(T, 3, 12)) * (1 - ease(span(T, 44, 56)));
      G.visible = T > 3 && down < 1; G.position.set(at, -1.05 * (1 - up) - 1.1 * down, 0); G.rotation.z = .03 * sin(T * .9) * (1 - span(T, 12, 24)); for (const n of [5, 9]) c.at(n, () => v.puff(at, 7, 1.1)); c.at(13, () => { v.c.shake = max(v.c.shake, .35); v.cheer = max(v.cheer, 1.6); }); for (const n of [17, 21.5]) c.at(n, () => v.puff(at, 2, .4, undefined, .95)); c.at(46, () => v.puff(at, 6, 1)); } }
};
