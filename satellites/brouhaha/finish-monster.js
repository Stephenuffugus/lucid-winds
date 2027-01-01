/* The Creature's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, Story Time: in the book he teaches himself to read behind a poor family's wall. Now he has somebody to read to.
   Forward, To The Rescue: in the book he carries a girl out of a river. He carries everybody, and he does not look where he is going.
   Back, Further North: in the book he walks off over the ice and is not seen again. He does look back, once. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import './poses-monster.js';
import { SCENES } from './finishshow.js';
import { toon, solid } from './rigs.js';
const { sin, cos, PI, abs, max, min } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b)), dice = n => { const q = sin(n * 91.7 + 7.3) * 43758.5453; return q - Math.floor(q); };
const walk = (k, s = 1) => ({ ffx: .05 - cos(k) * .4 * s, ffy: .04 + max(0, sin(k)) * .2 * s, fbx: .05 + cos(k) * .4 * s, fby: .04 + max(0, -sin(k)) * .2 * s });

Object.assign(POSES.patch, {
  /* down: both palms, and a push on the top of the head, as one puts a child to bed */
  FDw: { hy: 1.08, lean: -.12, fx: .16, fy: 2.3, bx: .1, by: 2.16, bz: .16, twist: 0, head: .1, ffx: .32, fbx: -.32, eye: 1.2 }, FDs: { hy: .82, lean: .58, hx: .2, fx: 1.02, fy: 1.2, bx: .96, by: 1.1, bz: .04, twist: 0, head: .1, ffx: .54, fbx: -.46, sq: .96 },
  msit: { hx: -.28, hy: .4, lean: -.02, fx: .62, fy: 1.06, fz: .06, bx: .58, by: 1.02, bz: .02, twist: 0, head: .4, eye: .8, jaw: .1, ffx: .62, ffy: .05, fbx: .46, fby: .04 },
  mread: { hx: -.28, hy: .4, lean: .04, fx: .64, fy: 1.12, fz: .06, bx: .6, by: 1.08, bz: .02, twist: 0, head: .24, eye: 1, jaw: .8, brow: 1.2, ffx: .62, ffy: .05, fbx: .46, fby: .04 },
  mshut: { hx: -.24, hy: .42, lean: .14, fx: .74, fy: 1.1, fz: -.06, bx: .74, by: 1.06, bz: -.06, twist: 0, head: .1, eye: .1, jaw: .2, ffx: .62, ffy: .05, fbx: .46, fby: .04, sq: 1.04 },
  /* forward: he has picked them up before they know it */
  FMw: { hy: .76, lean: .46, fx: .5, fy: .8, bx: .44, by: .7, bz: .1, twist: 0, head: .2, ffx: .36, fbx: -.36, eye: 1.2 }, FMs: { hy: .9, lean: .36, hx: .22, fx: 1.1, fy: 1.16, bx: 1.04, by: 1.0, bz: 0, twist: 0, head: .1, ffx: .58, fbx: -.48 },
  mcarry: { hy: .98, lean: -.16, hx: 0, fx: .74, fy: 1.2, fz: .2, bx: .68, by: 1.14, bz: -.1, twist: .1, head: .5, eye: .8, brow: 1.1, jaw: .15, ffx: .3, fbx: -.3 },
  moops: { hy: .98, lean: -.22, hx: -.14, fx: .3, fy: 1.84, fz: -.1, bx: .26, by: 1.74, bz: .14, twist: 0, head: .3, eye: 1.7, jaw: .9, brow: 1.4, ffx: .2, fbx: -.34 },
  /* back: one push, with a flat hand, and he has had enough of company */
  FBw: { hy: .98, lean: -.16, twist: .9, bx: -.3, by: 1.5, fx: .3, fy: 1.2, hx: -.1, head: .2, ffx: .3, fbx: -.36 }, FBs: { hy: .96, lean: .36, hx: .24, twist: -1.1, bx: 1.26, by: 1.5, bz: -.08, fx: -.1, fy: 1.1, head: .06, ffx: .56, fbx: -.5 },
  mtrudge: { hy: .94, lean: .3, hx: .04, fx: .22, fy: 1.24, fz: .14, bx: .2, by: 1.14, bz: -.1, twist: 0, head: .5, eye: .5, ffx: .3, fbx: -.3 },
  mlook: { hy: .98, lean: .02, hx: 0, fx: .14, fy: 1.0, bx: .06, by: .96, twist: .2, head: .16, eye: 1.1, brow: 1.4, ffx: .2, fbx: -.24 },
  mwave: { hy: 1, lean: .02, hx: 0, fx: .5, fy: 1.94, fz: -.2, bx: .04, by: .96, twist: .2, head: .1, eye: 1, jaw: .3, brow: 1.4, ffx: .2, fbx: -.24 }
});

const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; };
/* a fat old book with a hinge: leather outside, a gold frame and a gold apple on the cover, a thumb of paper inside */
const LEATHER = 0xa8432f, GOLD = 0xe9b94a, PAPER = 0xf6ead0;
const book = () => { const g = new THREE.Group(), W = .46, H = .64; g.half = [-1, 1].map(s => { const h = new THREE.Group(), add = (geo, c, x, y, z, o = 0) => { const m = solid(geo, toon(c), o); m.position.set(x, y, z); m.castShadow = true; h.add(m); return m; };
    add(new THREE.BoxGeometry(W, H, .045), LEATHER, W / 2, 0, .02 * s, .02); add(new THREE.BoxGeometry(W * .88, H * .9, .09), PAPER, W * .47, 0, -.045 * s, 0);
    for (const y of [-1, 1]) add(new THREE.BoxGeometry(W * .74, .022, .012), GOLD, W * .52, y * H * .39, .048 * s); for (const x of [.15, .89]) add(new THREE.BoxGeometry(.022, H * .8, .012), GOLD, W * x, 0, .048 * s);
    const a = add(new THREE.SphereGeometry(.095, 14, 10), GOLD, W * .52, -.02, .044 * s); a.scale.set(1, .95, .28); const t = add(new THREE.BoxGeometry(.022, .07, .014), GOLD, W * .55, .1, .05 * s); t.rotation.z = -.4;
    for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(W * (.66 - .1 * (i % 2)), .018, .006), 0x8b7a66, W * .46, H * (.28 - .14 * i), -.092 * s); g.add(h); return h; });
  const sp = solid(new THREE.CylinderGeometry(.06, .06, H, 10), toon(LEATHER), .02); g.add(sp); g.open = k => { g.half[0].rotation.y = -k; g.half[1].rotation.y = k; }; return g; };
const palms = r => r.P && r.P.arms && r.P.arms[0].t ? r.P.arms.map(a => r.body.localToWorld(new THREE.Vector3(...a.t))) : null;
const FLAKES = 46, flakes = () => { const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.034, 0), toon(0xffffff, { emissive: 0x8aa4b8 }), FLAKES); m.frustumCulled = false; return m; }, O = new THREE.Object3D();

SCENES.monster = {
  /* he sits down at their feet, finds the page, and does the voices. The sad part is loud */
  D: {
    me: [[4, null], [17, 'msit', 420, .75], [33, 'mread', 360, .6], [47, 'mshut', 900, .6], [54, 'msit', 300, .7]], foe: [[4, null], [36, 'fpin', 360, .6], [60, 'fsat', 1500, .35]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie } = c, two = s.more, end = two ? 53 : 32; B.z = .1 * ease(span(T, 2, 8)); if (!c.mine) { if (q.book) q.book.visible = false; return; }
      q.ov = T > 17 && T < 34 ? { head: .24 + .1 * sin(T * .42), jaw: .25 + .7 * abs(sin(T * .55)) } : null; A.turn = -d * .42 * ease(span(T, 5, 14)) * (1 - ease(span(T, end, end + 8)));
      const b = put(v, q, 'book', book), P = palms(c.me), up = span(T, 7, 12) * (1 - span(T, end, end + 5)), shut = two ? ease(span(T, 33, 36)) : 0; b.visible = up > .02 && !!P; if (!b.visible) return;
      const x = (P[0].x + P[1].x) / 2, y = (P[0].y + P[1].y) / 2, z = (P[0].z + P[1].z) / 2; b.scale.setScalar(max(.01, up * 1.12)); b.position.set(x + d * .2, y + .16 + .02 * sin(T * .3), z + .24); b.open(lerp(1.02, .06, max(shut, 1 - ease(span(T, 11, 17))))); b.rotation.set(0, d > 0 ? PI - .55 : .55, 0); b.rotation.z = d * .2;
      c.at(18, () => { v.chip('cone', x + d * .5, y + .5, 0xbfefff, 6); });
      if (two) c.at(36, () => { v.puff(x + d * .3, 9, 1.1, 0xf6ead0, y); v.star(o.vx + d * lie[0], .7, 0, 0xffffff); v.c.shake = max(v.c.shake, .4); v.cheer = 2; c.foe.v && (c.foe.v.sq = 5); });
      B.y = two ? .42 * hump(T, 36, 46) : 0;
    } },
  /* both arms, and he looks at them the whole way. He should have looked at the boards */
  M: {
    me: [[4, null], [90, 'mcarry', 420, .7]], foe: [[4, null], [90, 'fsat', 520, .5]],
    play(v, c) { const { T, B, d, f, o, s, q, lie } = c, t1 = 7 + s.n, up = ease(span(T, 3, 9)) * (1 - ease(span(T, t1, t1 + 6))), bird = o.def.rig === 'bird', hold = f.vx + d * (bird ? .2 : .62) - (o.vx + d * (lie[0] - .1)), step = abs(sin(T * .36)); q.ov = T > 4 && T < t1 ? walk(T * .72, 1.05) : null; 
      if (c.mine || T > t1) { B.x = hold * up; B.y = (bird ? 1.12 : .92) * up + .07 * step * up + .25 * hump(T, t1, t1 + 8); B.z = .34 * up; B.tip = -d * (.1 * sin(T * .36)) * up; }
      if (T < t1 && (q.dust = (q.dust || 0) + c.k) > 7) { q.dust = 0; v.puff(f.vx - d * .3, 4, .9); v.c.shake = max(v.c.shake, .12); }
      c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 15, 1.7); v.star(o.vx + d * .3, 1.5, 0, 0xffffff); v.c.shake = max(v.c.shake, .6); v.cheer = 2; });
    },
    mine: (T, t1) => T >= t1 && T < t1 + 24 ? ['moops', 620, .5] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 22 ? ['fheap', 420, .5] : null
  },
  /* one push and he has gone for a walk, and the weather goes with him. Then he looks back, to see if anybody is coming */
  B: {
    me: [[3, null], [23, 'mtrudge', 420, .7], [31, 'mlook', 300, .6], [50, 'mwave', 320, .55]], foe: [[13, 'fspin', 560, .5], [30, null]],
    play(v, c) { const { T, A, d, f, q, o } = c; q.stay = 58; const away = T > 5 && T < 27; A.flip = away ? 1 : 0; A.fat = 1 - .8 * max(hump(T, 3, 7), hump(T, 25, 29)); q.ov = T > 4 && T < 23 ? walk(T * .62, 1.1) : T > 33 ? { fz: -.2 + .22 * sin(T * .45) } : null;
      const m = put(v, q, 'snow', flakes), on = span(T, 4, 12) * (1 - span(T, 46, 57)), x = q.at = lerp(q.at ?? f.vx, f.vx, .3); m.visible = on > .01;
      for (let i = 0; i < FLAKES; i++) { const u = (T / (38 + 22 * dice(i)) + dice(i + 60)) % 1; O.position.set(x + (dice(i + 120) - .5) * 2.3 + d * .5 * u + .1 * sin(T * .1 + i), 3.1 * (1 - u), -.7 + 1.7 * dice(i + 180)); O.scale.setScalar(max(.001, on * (.6 + dice(i + 240)) * min(1, u * 8))); O.updateMatrix(); m.setMatrixAt(i, O.matrix); } m.instanceMatrix.needsUpdate = true;
      if (T < 23 && (q.dust = (q.dust || 0) + c.k) > 6) { q.dust = 0; v.puff(f.vx, 3, .7, 0xe6f4fb); } c.at(3, () => { v.puff(o.vx - d * .3, 7, 1); v.cheer = max(v.cheer, 1.2); }); } }
};
