/* Mothman's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, Left The Light On: he hangs a lamp over the two of you and cannot keep his hands off it. It swings, and where it swings is your head.
   Forward, Excuse My Wings: there is a lot of wing and not much room. You go along with it, all the way to the boards.
   Back, Only A Coat: he dusts you, backs away, hangs himself on a peg, and hopes that nobody looks. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import './poses-mothman.js';
import { SCENES } from './finishshow.js';
import { toon, solid } from './rigs.js';
import { hangLamp, HUSH } from './mothlamp.js';
const { sin, cos, PI, abs, max } = Math, cl = (v, a = 0, b = 1) => max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b)), pop = k => k <= 0 ? .001 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;

Object.assign(POSES.moth, {
  /* down: both palms, from the top, as one shuts a suitcase */
  FDw: { hy: .96, hx: -.1, lean: -.16, head: .1, fx: .2, fy: 2.1, fz: -.16, bx: .1, by: 2.06, bz: .2, twist: 0, wg: .8, wa: 2.1, fl: .6, eye: 1.2, ffx: .24, fbx: -.3 }, FDs: { hy: .66, hx: .2, lean: .86, head: -.1, fx: .86, fy: .86, fz: -.1, bx: .88, by: .8, bz: .12, twist: 0, wg: .7, wa: 1.2, fl: -1, eye: .2, ffx: .46, fbx: -.42, sq: .94 },
  mhang: { hy: .96, lean: .06, head: -.36, lk: .9, fl: 1, eye: 1.4, fx: .6, fy: 1.9, fz: -.06, bx: .3, by: 1.2, bz: .14, twist: -.1, wg: .2, wa: .4, jaw: .5 }, mbat: { hy: .94, lean: .2, head: -.2, lk: .6, fl: .9, eye: 1.5, fx: .86, fy: 1.66, fz: -.02, bx: .2, by: 1.2, bz: .12, twist: .4, wg: .3, wa: .6, jaw: .5 },
  mpull: { hy: .8, lean: .1, head: -.3, lk: .8, fl: .6, eye: 1.3, fx: .56, fy: 1.3, bx: .5, by: 1.5, bz: .04, twist: 0, wg: .3, wa: .5 }, moops: { hy: .86, lean: -.1, head: .36, fl: -1, eye: .7, lk: -.6, fx: .3, fy: 1.66, fz: .0, bx: .28, by: 1.6, bz: .04, twist: 0, wg: .1, wa: .0, jaw: .6 },
  /* forward: he only wanted to turn round */
  FMw: { hy: .84, hx: -.14, twist: -1.1, lean: .04, head: .2, fx: -.2, fy: 1.3, bx: .1, by: 1.5, wg: .9, wa: 2.0, fl: .4, eye: 1 }, FMs: { hy: .86, hx: .24, twist: .9, lean: .36, head: 0, fx: 1.04, fy: 1.5, bx: .5, by: 1.3, bz: .2, wg: 1.05, wa: -.8, fl: -1, eye: .5, ffx: .42, fbx: -.4, sq: 1.02 },
  mflap: { hy: .88, hx: .08, lean: .34, head: .2, yaw: -.4, fx: .5, fy: 1.5, fz: -.1, bx: .46, by: 1.4, bz: .14, twist: 0, wg: 1, wa: .6, fl: -.6, eye: .5 },
  /* back: a good shake of the coat */
  FBw: { hy: .84, hx: -.1, lean: .24, head: .3, fx: .0, fy: 1.0, bx: -.06, by: .96, bz: .12, twist: .4, wg: .7, wa: .8, fl: -.2, eye: .8, fbx: -.34 }, FBs: { hy: .92, hx: .14, lean: -.1, head: -.1, fx: .96, fy: 1.66, fz: -.04, bx: .9, by: 1.5, bz: .1, twist: 0, wg: 1.05, wa: 1.9, fl: -.8, eye: .3, ffx: .38, fbx: -.34, sq: 1.04 },
  mcoat: { y: .42, hy: .96, hx: 0, lean: .1, head: .66, yaw: 0, fx: .1, fy: .74, fz: .06, bx: .06, by: .7, bz: .06, twist: 0, wg: .34, wa: -.12, fl: -1, eye: .04, ffx: .04, fbx: -.05, sq: 1.05 }, mpeek: { y: .42, hy: .96, hx: 0, lean: .1, head: .5, yaw: 0, fx: .1, fy: .74, fz: .06, bx: .06, by: .7, bz: .06, twist: 0, wg: .34, wa: -.12, fl: .5, eye: .9, lk: .1, ffx: .04, fbx: -.05, sq: 1.05 }
});

const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(), g = m.g || m; v.s.add(g); q.bits.push(g); return q[k] = m; };
/* bentwood, a brass hook, three feet: the stand that stands in every hall */
const stand = () => { const g = new THREE.Group(), w = toon(0x8a4f2e, { roughness: .6 }), b = toon(0xe0a63a, { roughness: .35 }), tube = (p, r, m) => solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q))), 18, r, 8), m, .014); g.add(tube([[0, .1, 0], [0, 1.2, 0], [0, 2.46, 0]], .05, w), solid(new THREE.SphereGeometry(.09, 14, 10).translate(0, 2.52, 0), b, .01)); for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .5, c = cos(a), s = sin(a); g.add(tube([[c * .46, .04, s * .46], [c * .3, .1, s * .3], [c * .04, .44, s * .04]], .04, w), tube([[0, 2.2, 0], [c * .26, 2.16, s * .26], [c * .36, 2.34, s * .36], [c * .3, 2.46, s * .3]], .032, b)); } return g; };

SCENES.mothman = {
  /* dink, dink, dink. And if there is more, he gives the cord a pull */
  D: {
    me: [[5, null], [10, 'mhang', 420, .7], [40, 'mbat', 620, .6], [46, 'mpull', 900, .6], [64, 'moops', 420, .6]], foe: [[9, null], [46, 'fsat', 520, .5], [54, 'fheap', 620, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie } = c, two = s.more, end = two ? 56 : 34, mid = o.vx + d * lie[0], on = ease(span(T, 3, 10)) * (1 - ease(span(T, end, end + 9))); A.x = (mid - d * .98 - f.vx) * on; A.z = -.3 * on; B.z = .1 * on; q.stay = 66;
      const L = put(v, q, 'lamp', () => hangLamp(1.05, 4.6, 0xc8452c)), inn = ease(span(T, 4, 11)), fall = two ? ease(span(T, 43, 46.5)) ** 2 : 0, gone = ease(span(T, two ? 58 : 36, two ? 66 : 46)), low = 1.16, kx = mid + d * .3; if (T < end + 6) HUSH.n = 2;
      L.g.visible = gone < 1; const dt = Math.min(.04, max(0, T - (q.lt ?? T)) / 60); q.lt = T; L.tick(dt * 1.6); if (fall > 0) L.sw.rotation.z *= 1 - fall; L.line.visible = fall < .9; L.g.position.set(lerp(kx, mid + d * .42, fall), lerp(lerp(4.4, low, inn), 1.02, fall) + (two ? 0 : 3.4 * gone), .12); L.g.rotation.z = fall * d * .2; L.g.scale.setScalar(1.05 * (two ? max(.01, 1 - gone) : 1)); L.on(fall > .95 ? (Math.floor(T / 2) % 3 ? .1 : .7) * (T < 54 ? 1 : 0) : 1);
      if (T > 10 && T < 34) { const u = ((T - 11) / 7.5) % 1; q.ov = { fx: lerp(.62, .98, hump(u, 0, .5)), fy: 1.7 - .18 * hump(u, 0, .5), twist: .2 + .4 * hump(u, 0, .5) }; } else q.ov = null;
      [13, 20.5, 28].forEach((n, i) => c.at(n, () => { L.hit(d * .85); v.chip('spark', kx, low + .1, 0xffd36a, 5); v.c.shake = max(v.c.shake, .16); c.foe.v && (c.foe.v.sq = 2.5); }));
      if (two) c.at(46, () => { v.puff(mid + d * .4, 9, 1.2); v.chip('spark', mid + d * .5, .6, 0xffb347, 14); v.c.shake = max(v.c.shake, .5); v.cheer = 2; c.foe.v && (c.foe.v.sq = 6); }); } },

  /* left, right, excuse me, left, right, excuse me */
  M: {
    me: [[4, null], [90, 'mflap', 480, .7]], foe: [[4, null], [90, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, bird = o.def.rig === 'bird', on = ease(span(T, 3, 8)), off = ease(span(T, t1 + 8, t1 + 16)), k = T * .6, w = sin(T * .78); q.stay = t1 + 34;
      q.ov = T > 4 && T < t1 ? { wa: .5 - 1.25 * w, wg: 1, lean: .3 + .1 * w, hy: .88 + .04 * w, fx: .6 + .1 * w, ffx: .05 - cos(k) * .32, ffy: .04 + max(0, sin(k)) * .16, fbx: -.03 + cos(k) * .32, fby: .04 + max(0, -sin(k)) * .16 } : null;
      if (c.mine) A.x = (o.vx - d * (1.45 + (bird ? .1 : 0)) - f.vx) * on * (1 - off); B.y = (.26 + .1 * w) * on * (1 - span(T, t1, t1 + 5)); B.tip = T < t1 ? -d * (.16 + .16 * w) * on : 0;
      if (T < t1 && T > 4 && w > .7 && !q.up) { q.up = 1; v.puff(o.vx - d * .3, 5, 1, 0xe0b98a); v.chip('feather', o.vx - d * .2, 1.2, [0xc8452c, 0xf6dfba][Math.floor(T) % 2], 3, d); c.foe.v && (c.foe.v.sq = 2); } if (w < 0) q.up = 0;
      c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 15, 1.7, 0xe0b98a); v.chip('feather', o.vx, 1, 0xf6dfba, 8, -d); v.star(o.vx + d * .2, 1.2, 0, 0xffffff); v.c.shake = max(v.c.shake, .6); v.cheer = 2; }); },
    mine: (T, t1) => T >= t1 + 4 && T < t1 + 30 ? ['moops', 380, .6] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 22 ? ['fheap', 420, .5] : null },

  /* nobody here but a coat */
  B: {
    me: [[6, null], [20, 'back', 420, .7], [40, 'mcoat', 560, .62], [60, 'mpeek', 300, .7]], foe: [[10, 'fspin', 700, .5], [34, null], [46, 'fsat', 620, .5]],
    play(v, c) { const { T, A, B, d, f, q } = c; q.stay = 62; B.turn = -d * PI * 2 * ease(span(T, 0, 12)); B.x = d * .2 * hump(T, 4, 30); if (c.mine && T < 21) A.y = .16 * abs(sin(PI * span(T, 6, 20) * 2));
      const S = put(v, q, 'stand', stand), up = pop(span(T, 14, 21)) * (1 - ease(span(T, 54, 62))); S.visible = up > .02 && T > 14; S.position.set(f.vx - d * .46 + A.x, 0, -.2); S.scale.set(1.3, max(.01, up) * 1.3, 1.3); S.rotation.z = .07 * sin((T - 22) * .5) * max(0, 1 - (T - 22) / 20) * (T > 22 ? 1 : 0); if (c.mine && T > 22) A.tip = S.rotation.z * .8;
      c.at(1, () => { v.puff(f.vx + d * .9, 12, 1.5, 0xe0b98a); v.chip('feather', f.vx + d * .9, 1.5, 0xf6dfba, 5, d); }); c.at(21, () => { v.puff(f.vx, 5, .9); v.cheer = max(v.cheer, 1.6); }); } }
};
