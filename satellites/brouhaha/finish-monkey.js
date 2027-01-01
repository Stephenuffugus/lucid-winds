/* The Monkey King's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, Autograph: in the book he writes his own name at the end of the world. So now he signs people.
   Forward, Out Of My Orchard: in the book heaven gives him the peach garden to look after. He looks after it.
   Back, Peach Break: in the book he then eats all the peaches. From his cloud, where he can watch you get up. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import './poses-monkey.js';
import { SCENES } from './finishshow.js';
import { toon, solid, ball } from './rigs.js';
const { sin, cos, PI, abs, max, min } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b)), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), dice = n => { const q = sin(n * 91.7 + 7.3) * 43758.5453; return q - Math.floor(q); };
const run = (k, s = 1) => ({ ffx: .04 - cos(k) * .46 * s, ffy: .04 + max(0, sin(k)) * .32 * s, fbx: .02 + cos(k) * .46 * s, fby: .04 + max(0, -sin(k)) * .32 * s });

Object.assign(POSES.king, {
  /* down: up on his toes with the staff over his head, and it comes down flat */
  FDw: { hy: .9, y: .1, lean: -.16, bx: -.06, by: 1.86, fx: .1, fy: 1.92, twist: .1, head: -.1, ffx: .26, fbx: -.24, rod: .66, rb: .2, ra: 2.3, rt: 1.5, eye: 1.2, jaw: .5 }, FDs: { hy: .6, lean: .6, hx: .2, bx: .78, by: .96, bz: .08, fx: .6, fy: .98, twist: -.3, head: -.46, ffx: .54, fbx: -.5, rod: .74, rb: .3, ra: -.34, rt: 1.8, sq: .96, jaw: .7 },
  ksign: { hy: .44, hx: .06, lean: .42, bx: .62, by: .74, bz: .26, fx: .02, fy: .86, fz: -.3, twist: -.3, head: -.16, ffx: .44, fbx: -.26, rod: .2, rb: .26, ra: -.9, rt: .8, eye: .7, jaw: .1, brow: 1 },
  kback: { hy: .84, lean: -.2, hx: -.1, bx: .3, by: 1.5, bz: .2, fx: -.16, fy: .96, twist: .1, head: -.1, ffx: .26, fbx: -.3, rod: .34, rb: .5, ra: 1.3, rt: .9, eye: 1.2, jaw: .8, brow: 1 },
  kdot: { hy: .7, lean: .5, hx: .14, bx: .66, by: 1.0, bz: .2, fx: .5, fy: 1.06, twist: -.2, head: -.3, ffx: .46, fbx: -.4, rod: .56, rb: .6, ra: -1.1, rt: 1.8, jaw: .9, sq: .97 },
  /* forward: the thrust, and he does not stop walking */
  FMw: { hy: .7, lean: .02, hx: -.12, bx: -.42, by: 1.0, fx: .46, fy: 1.14, twist: 1.1, head: -.1, ffx: .3, fbx: -.4, rod: .2, rb: .3, ra: .06, rt: 1.3, eye: 1.2 }, FMs: { hy: .7, lean: .46, hx: .22, bx: .76, by: 1.02, bz: .08, fx: .34, fy: 1.1, twist: -1, head: -.36, ffx: .56, fbx: -.5, rod: .7, rb: .6, ra: .02, rt: 1.5, jaw: .6 },
  kshove: { hy: .74, lean: .46, hx: .1, bx: .6, by: 1.04, bz: .1, fx: .44, fy: 1.08, fz: .02, twist: -.6, head: -.4, rod: .62, rb: .6, ra: .02, rt: 1.5, eye: 1.2, jaw: .9, brow: -1 },
  kdust: { hy: .86, lean: -.12, hx: -.04, bx: .46, by: 1.24, bz: .06, fx: .46, fy: 1.2, fz: -.06, twist: 0, head: -.1, ffx: .22, fbx: -.26, eye: .6, jaw: .1, brow: 1 },
  /* back: both feet, and away */
  FBw: { hy: .56, lean: .2, hx: -.1, fx: -.1, fy: .96, bx: -.3, by: .9, twist: .3, head: -.2, ffx: .26, fbx: -.3, sq: .9, eye: 1.2 }, FBs: { hy: .84, y: .34, lean: -.62, hx: .08, fx: -.2, fy: 1.24, bx: -.4, by: 1.1, twist: 0, head: .4, ffx: 1.0, ffy: .62, fbx: .96, fby: .5, jaw: .7 },
  kflip: { rot: 3.14, y: .7, hy: .7, lean: .7, fx: .5, fy: .8, bx: .46, by: .7, twist: 0, head: .4, ffx: .3, ffy: .3, fbx: .1, fby: .28, eye: .4 },
  keat: { rot: 6.283, hy: .36, hx: 0, y: .34, lean: -.06, fx: .1, fy: .86, fz: .1, bx: .46, by: 1.12, bz: .16, twist: -.1, head: -.02, ffx: .5, ffy: .5, fbx: .36, fby: .42, eye: .8, jaw: .4 },
  ktoss: { rot: 6.283, hy: .36, hx: 0, y: .34, lean: .1, fx: -.06, fy: .84, fz: .1, bx: .74, by: 1.3, bz: .02, twist: -.4, head: -.1, ffx: .5, ffy: .5, fbx: .36, fby: .42, eye: .9, jaw: .9, brow: 1 }
});

const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; };
const GOLD = 0xffc63a, CREAM = 0xfff0d8, hand = (r, i) => { const a = r.P && r.P.arms && r.P.arms[i]; return a && a.t ? r.body.localToWorld(V(a.t[0] + a.f[0] * .13, a.t[1] + a.f[1] * .13, a.t[2])) : null; };
/* his name, as he signs it: a big loop, a tail that goes round twice and a line under it */
const NAME = [[-.5, .02], [-.44, .3], [-.36, .04], [-.27, .3], [-.19, .02], [-.08, .16], [-.02, .02], [.08, .16], [.14, .0], [.2, .34], [.22, .02], [.36, .24], [.26, .12], [.42, .0], [.54, .1], [.5, -.12], [.1, -.14], [-.42, -.1]];
const ink = d => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(NAME.map(([x, y]) => V(x, y))), 130, .021, 6), toon(GOLD, { emissive: 0x8a5200, roughness: .35 })); m.all = m.geometry.index.count; m.write = k => m.geometry.setDrawRange(0, Math.floor(m.all * cl(k) / 36) * 36); m.scale.setScalar(1.12); return m; };
const cloud = () => { const g = new THREE.Group(), m = toon(CREAM, { roughness: .95, emissive: 0x5a402c }); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = .15 * Math.sqrt(i), q = ball(.2 + .1 * dice(i), m, cos(a) * r * 1.25, .06 * dice(i + 9), sin(a) * r * .6, 0); q.scale.y = .72; g.add(q); } return g; };
const peach = () => { const g = new THREE.Group(), m = toon(0xffa06a, { roughness: .7 }); g.add(ball(.13, m, 0, 0, -.03, 0), ball(.13, m, 0, 0, .03, 0)); g.red = ball(.105, toon(0xf0604a, { roughness: .7 }), .045, .035, 0, 0); g.add(g.red); const l = ball(.07, toon(0x5f9a3c), -.05, .15, 0, 0); l.scale.set(1.3, .3, .6); l.rotation.z = .5; g.add(l); g.bite = ball(.085, toon(0xffe2a0), .08, .05, .07, 0); g.add(g.bite); g.pit = ball(.055, toon(0x8a4a2a), 0, 0, 0, 0); g.add(g.pit); return g; };

SCENES.monkey = {
  /* down on one knee, the tongue out, all the flourishes. And then it turns out he forgot a dot */
  D: {
    me: [[4, null], [25, 'ksign', 420, .7], [34, 'kback', 320, .6], [42, 'kdot', 900, .6], [56, 'kback', 300, .6]], foe: [[4, null], [60, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie } = c, two = s.more, end = two ? 53 : 32, mid = o.vx + d * lie[0], on = ease(span(T, 3, 8)) * (1 - ease(span(T, end, end + 9)));
      A.x = (mid - d * .62 - f.vx) * on; A.z = -.1 * on; B.z = .08 * on; B.y = two ? .36 * hump(T, 36, 46) : 0; const k = span(T, 8, 24); q.ov = T > 7 && T < 25 ? { bx: .5 + .34 * k + .05 * sin(T * 1.7), by: .72 + .1 * sin(T * 1.25), head: -.16 + .06 * sin(T * .6) } : null;
      const n = put(v, q, 'ink', () => ink(d)), fly = ease(span(T, two ? 44 : 30, two ? 62 : 46)); n.visible = T > 8 && fly < 1; n.write(k); n.position.set(mid + d * .02, .66 + (two ? .3 * hump(T, 36, 46) : 0) + .5 * fly, .52); n.scale.setScalar(1.12 * (1 + .14 * hump(T, 24, 30)) * max(.01, 1 - fly)); q.stay = 62;
      c.at(25, () => { v.chip('cone', mid + d * .5, .8, GOLD, 8); v.cheer = max(v.cheer, 1.3); });
      if (two) c.at(36, () => { v.puff(mid, 10, 1.2); v.star(mid + d * .3, .7, 0, 0xffffff); v.chip('cone', mid + d * .3, .8, GOLD, 9); v.c.shake = max(v.c.shake, .4); v.cheer = 2; c.foe.v && (c.foe.v.sq = 5); });
    } },
  /* out, all the way, with the end of the staff. Then he dusts off his hands */
  M: {
    me: [[4, null], [90, 'kshove', 420, .7]], foe: [[4, null], [90, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, k = T * .78, on = ease(span(T, 3, 8)), bird = o.def.rig === 'bird', off = ease(span(T, t1 + 8, t1 + 16)); q.ov = T > 4 && T < t1 ? { ...run(k, 1), y: .05 * abs(sin(k)) } : null;
      if (c.mine) A.x = (o.vx - d * (1.4 + (bird ? .1 : 0)) - f.vx) * on * (1 - off); B.y = (bird ? .5 : .3) * on * (1 - span(T, t1, t1 + 5)) + .05 * abs(sin(T * .5)) * on * (T < t1 ? 1 : 0); B.tip = T < t1 ? -d * .2 * on : 0;
      if (T < t1 && T > 6 && (q.dust = (q.dust || 0) + c.k) > 4) { q.dust = 0; v.puff(o.vx - d * .1, 4, .9); v.puff(f.vx - d * .7, 2, .7); }
      c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 15, 1.7); v.star(o.vx + d * .2, 1.3, 0, 0xffffff); v.c.shake = max(v.c.shake, .6); v.cheer = 2; }); },
    mine: (T, t1) => T >= t1 + 9 && T < t1 + 30 ? ['kdust', 420, .6] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 22 ? ['fheap', 420, .5] : null
  },
  /* off their chest with both feet, over backwards, and the cloud is already there. So is lunch */
  B: {
    me: [[3, null], [13, 'kflip', 1300, .9], [36, 'keat', 420, .7], [52, 'ktoss', 520, .6]], foe: [[13, 'fspin', 560, .5], [30, null]],
    play(v, c) { const { T, A, B, d, f, q, o } = c; q.stay = 64; A.y = 1.05 * hump(T, 2, 19) + (T > 12 ? .07 * sin(T * .2) * span(T, 14, 20) : 0); B.turn = -d * PI * 2 * ease(span(T, 0, 12)); q.ov = T > 2 && T <= 13 ? { rot: 6.283 * span(T, 1, 11) } : T > 16 && T < 36 ? { by: 1.02 + .12 * max(0, sin(T * .6)), jaw: .3 + .6 * max(0, sin(T * .6 + .6)), ffy: .5 + .08 * sin(T * .3), fby: .42 - .08 * sin(T * .3) } : null;
      const g = put(v, q, 'seat', cloud), on = ease(span(T, 4, 12)) * (1 - ease(span(T, 50, 57))), P = hand(c.me, 1); g.visible = c.mine && on > .02; g.position.set(f.vx - d * .02, .34 + .07 * sin(T * .2), 0); g.scale.setScalar(max(.01, on * 1.15));
      const e = put(v, q, 'peach', peach); e.visible = c.mine && T > 13 && T < 60; const n = Math.floor(span(T, 18, 35) * 3); if (T < 40) { if (P) { q.from = P; e.position.copy(P); e.position.y += .07; e.position.z += .05; } } else { const u = span(T, 40, 52), a = q.from || V(f.vx, 1.4, 0); e.position.set(lerp(a.x, o.vx, u), lerp(a.y, 1.5, u) + .9 * sin(PI * u) - (T > 52 ? ((T - 52) * .05) ** 2 * 5 : 0), .2); if (T > 52) e.position.x -= d * (T - 52) * .05; }
      e.rotation.z = T > 40 ? T * .5 : .1 * n; e.children.forEach(m => { m.visible = m === e.pit ? T >= 36 : T < 36; }); e.scale.setScalar(ease(span(T, 13, 17)) * (T < 36 ? 1 - .14 * n : 1.5)); e.bite.scale.setScalar(.6 + .3 * n);
      for (const t of [21, 27, 33]) c.at(t, () => P && v.chip('cone', P.x, P.y + .1, 0xffb27a, 3, -d)); c.at(14, () => v.puff(f.vx, 6, .9, CREAM, .4)); c.at(52, () => { if (!c.mine) return; c.foe.v && (c.foe.v.sq = 2); v.chip('cone', o.vx, 1.5, 0x8a4a2a, 4); v.cheer = max(v.cheer, 1.4); }); } }
};
