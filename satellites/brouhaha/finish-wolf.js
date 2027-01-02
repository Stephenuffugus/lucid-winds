/* The Big Bad Wolf's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, It Was Like This: he crouches beside you and explains, with exhibits. By the end he has his breath back.
   Forward, Mind The Door: he has never once been let in by one, so he brings his own.
   Back, Grandmother Mode: he tucks you in. He knows that bed, and he knows what it does. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import './poses-wolf.js';
import { SCENES } from './finishshow.js';
import { toon, ball } from './rigs.js';
const { sin, cos, PI, abs, max, min, sign } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b)), pop = k => k <= 0 ? .001 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), dice = n => { const q = sin(n * 91.7 + 7.3) * 43758.5453; return q - Math.floor(q); };
const run = (k, s = 1) => ({ ffx: .04 - cos(k) * .5 * s, ffy: .04 + max(0, sin(k)) * .32 * s, fbx: .02 + cos(k) * .5 * s, fby: .04 + max(0, -sin(k)) * .32 * s });

Object.assign(POSES.wolf, {
  /* down: a bow, and both paws come down with it */
  FDw: { hy: 1.02, lean: -.08, hx: -.1, twist: 0, fx: .16, fy: 2.1, fz: -.16, bx: .06, by: 2.06, bz: .2, head: -.06, ffx: .3, fbx: -.34, brow: 1, ear: .8, jaw: .2 }, FDs: { hy: .72, lean: .92, hx: .24, twist: 0, fx: .9, fy: .96, fz: -.06, bx: .86, by: .84, bz: .06, head: -.6, ffx: .6, fbx: -.5, ear: -.9, tl: .8, sq: .97 },
  wkneel: { hy: .5, lean: .46, hx: 0, twist: -.2, fx: .5, fy: .86, fz: 0, bx: .2, by: .8, bz: .2, head: -.1, ffx: .36, fbx: -.34, brow: 1.1, ear: .3, tl: .2 },
  wshow: { hy: .5, lean: .5, hx: .04, twist: -.4, fx: .1, fy: 1.04, fz: -.2, bx: .74, by: .94, bz: .22, head: -.14, ffx: .36, fbx: -.34, brow: 1.3, ear: .5, jaw: .4, eye: 1.1 },
  wdeep: { hy: .56, lean: .04, hx: -.06, twist: 0, fx: .2, fy: .96, fz: -.3, bx: .1, by: .94, bz: .4, head: -.2, ffx: .36, fbx: -.34, ch: .5, jaw: .5, eye: .5, ear: .9, tl: .6 },
  wtall: { hy: .6, lean: -.06, hx: -.06, twist: 0, fx: .3, fy: 1.9, fz: -.3, bx: .2, by: 1.86, bz: .4, head: -.1, ffx: .36, fbx: -.34, brow: 1.2, ear: 1, eye: 1.3, jaw: .7 }, wflat: { hy: .46, lean: .78, hx: .1, twist: 0, fx: .74, fy: .7, fz: -.14, bx: .72, by: .66, bz: .2, head: -.5, ffx: .36, fbx: -.34, brow: 1, ear: -.6, jaw: .3, sq: .97 }, wups: { hy: .6, lean: .1, hx: -.04, twist: .2, fx: .34, fy: 1.3, fz: -.12, bx: .3, by: 1.24, bz: .2, head: .0, ffx: .36, fbx: -.34, brow: 1.4, ear: -.6, eye: 1.3, ch: .3 },
  /* forward: in with the shoulder, looking where he has been */
  FMw: { lean: .0, hy: .84, hx: -.22, twist: .9, fx: .1, fy: 1.2, bx: -.2, by: 1.0, head: -.2, ffx: .2, fbx: -.5, ear: .9, eye: 1.2 }, FMs: { lean: .8, hx: .32, hy: .84, twist: -1.2, fx: -.3, fy: 1.1, bx: .06, by: 1.0, bz: .22, head: -.3, yaw: -.3, ffx: .66, fbx: -.6, ear: -1, eye: .4, tl: .8, sq: 1.02 },
  wbarge: { lean: .74, hx: .1, hy: .84, twist: -1.1, fx: -.2, fy: 1.1, bx: .1, by: 1.0, bz: .2, head: -.3, yaw: -.3, ear: -1, eye: .3, tl: .9, jaw: .2 },
  wknob: { hy: 1, lean: .12, hx: 0, twist: -.3, fx: .1, fy: 1.1, fz: -.1, bx: .56, by: 1.5, bz: .14, head: -.06, ffx: .26, fbx: -.24, eye: 1.3, ear: -.2, brow: .9, tl: -.2 },
  /* back: as if he were shaking out a sheet */
  FBw: { hy: .8, lean: .5, hx: -.1, twist: 0, fx: .36, fy: .7, fz: -.1, bx: .3, by: .66, bz: .1, head: -.3, ffx: .32, fbx: -.38, brow: 1, ear: .4 }, FBs: { hy: 1.0, lean: .4, hx: .2, twist: 0, fx: 1.04, fy: 1.5, fz: -.06, bx: 1.0, by: 1.42, bz: .06, head: -.36, ffx: .54, fbx: -.46, ear: -.5, sq: 1.03 },
  wtuck: { hy: .8, lean: .9, hx: .06, twist: 0, fx: .6, fy: .8, fz: -.06, bx: .56, by: .76, bz: .16, head: -.5, ffx: .3, fbx: -.34, brow: 1.2, ear: .2, eye: .8 },
  whush: { hy: 1.04, lean: .14, hx: 0, twist: -.1, fx: .36, fy: 1.84, fz: .02, bx: .3, by: 1.3, bz: .3, head: -.06, ffx: .2, fbx: -.2, brow: 1.2, ear: .2, eye: .9, oo: .6 }
});

const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; };
const hand = (r, i) => { const a = r.P && r.P.arms && r.P.arms[i]; return a && a.t ? r.body.localToWorld(V(a.t[0] + a.f[0] * .13, a.t[1] + a.f[1] * .13, a.t[2])) : null; };
/* one soft cornered lump for everything here that was cut, sawn or sewn */
let SOFT; const soft = () => { if (SOFT) return SOFT; const g = new THREE.SphereGeometry(1, 14, 10), A = g.attributes.position, f = v => sign(v) * abs(v) ** .3 * .5; for (let i = 0; i < A.count; i++) A.setXYZ(i, f(A.getX(i)), f(A.getY(i)), f(A.getZ(i))); g.computeVertexNormals(); return SOFT = g; };
const MATS = {}, clay = c => MATS[c] ||= toon(c, { roughness: .9 }), lump = (c, x, y, z, w, h, t, r = 0) => { const m = new THREE.Mesh(soft(), clay(c)); m.position.set(x, y, z); m.scale.set(w, h, t); m.rotation.z = r; m.castShadow = true; return m; };
const grp = (...m) => { const g = new THREE.Group(); if (m.length) g.add(...m); return g; };

/* the exhibits: straw, sticks, bricks, as small as he remembers them */
const MODEL = [
  () => grp(lump(0xe3b94e, 0, .13, 0, .3, .26, .28), lump(0xf0cf6c, -.07, .32, 0, .3, .1, .36, .7), lump(0xf0cf6c, .07, .32, 0, .3, .1, .36, -.7), lump(0x7a4a22, .02, .1, .14, .09, .17, .03)),
  () => grp(...[0, 1, 2].map(i => lump(i % 2 ? 0x8a5a30 : 0xa06c3c, 0, .05 + i * .09, 0, .34, .085, .28)), lump(0x6f4524, -.08, .35, 0, .3, .07, .36, .75), lump(0x6f4524, .08, .35, 0, .3, .07, .36, -.75), lump(0x3e2614, .02, .1, .14, .09, .17, .03)),
  () => grp(...[0, 1, 2, 3, 4, 5].map(i => lump(i % 2 ? 0xb8503c : 0xcc6a50, (i % 2 ? .085 : -.085) + (i % 4 > 1 ? .02 : -.02), .05 + (i >> 1) * .095, 0, .17, .088, .3)), lump(0x5b6780, -.08, .36, 0, .3, .07, .36, .72), lump(0x5b6780, .08, .36, 0, .3, .07, .36, -.72), lump(0xb8503c, .13, .44, 0, .09, .2, .09), lump(0x3d5f9a, .0, .1, .15, .09, .17, .03))
];

/* a front door with nobody's house behind it: posts, lintel, step, and five boards that come apart in the middle */
const door = () => { const g = grp(lump(0x7d5433, -.62, 1.12, 0, .17, 2.3, .2), lump(0x7d5433, .62, 1.12, 0, .17, 2.3, .2), lump(0x8c6039, 0, 2.3, 0, 1.56, .2, .26), lump(0x8b8b98, 0, .04, .08, 1.5, .1, .5)); g.b = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const m = lump(i % 2 ? 0x3f8a72 : 0x4b9a80, -.44 + i * .22, .62 + j * 1.06, 0, .215, 1.06, .1); m.at = m.position.clone(); g.b.push(m); g.add(m); } for (const y of [.5, 1.8]) { const m = lump(0x39404c, -.1, y, .07, .84, .09, .04); m.at = m.position.clone(); g.b.push(m); g.add(m); } g.knob = ball(.085, clay(0xffcf5a), .36, 1.1, .11, 0); g.add(g.knob); return g; };

/* the bed, in two halves with a hinge nobody mentioned. The quilt goes on a patch at a time, from the toes up */
const PATCH = [0xc4506c, 0xf0e2c4, 0x4f74a8, 0xe2a83e], bed = fat => { const g = new THREE.Group(), W = .6, half = s => { const h = grp(lump(0x8a5c36, s * .5, .2, 0, 1.02, .16, 1.24), lump(0xf4ead6, s * .5, .33, 0, 1, .2, 1.14), lump(0x9a683e, s * 1.02, s > 0 ? .56 : .42, 0, .13, s > 0 ? 1.1 : .8, 1.3)); for (const z of [-.56, .56]) h.add(ball(.1, clay(0xb98250), s * 1.02, s > 0 ? 1.12 : .84, z, 0), lump(0x8a5c36, s * .96, .1, z, .12, .22, .12)); if (s > 0) h.add(lump(0xfffaf0, .76, .46, 0, .4, .2, .86)); g.add(h); return h; };
  g.h = [half(-1), half(1)]; g.long = .3 * (1 + (fat - .9) * .55); g.q = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const a = lerp(-1.42, 1.42, j / 6), m = lump(PATCH[(i * 3 + j) % 4], 0, 0, 0, .255, .1, .3); m.home = V(-.86 + i * .24, .36 + cos(a) * .62 * fat, sin(a) * W); m.position.copy(m.home); m.rotation.x = a * .92; m.i = i; m.j = j; g.q.push(m); g.h[i < 4 ? 0 : 1].add(m); } return g; };

SCENES.wolf = {
  /* crouched beside you with the three exhibits. It all comes back to him as he tells it */
  D: {
    me: [[4, null], [9, 'wkneel', 420, .7], [24, 'wshow', 420, .6], [33, 'wdeep', 340, .7], [37, 'wtall', 900, .6], [43, 'wflat', 1100, .6], [60, 'wups', 300, .6]], foe: [[4, null], [60, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie } = c, two = s.more, end = two ? 53 : 32, mid = o.vx + d * lie[0], on = ease(span(T, 3, 9)) * (1 - ease(span(T, end, end + 9)));
      A.x = (mid - d * .74 - f.vx) * on; A.z = -.5 * on; B.z = .1 * on; q.stay = 62; const n = T > 9 && T < 24 ? (T - 9) / 5 : 0, u = n % 1; q.ov = n ? { bx: .5 + .34 * hump(u, 0, 1), by: 1.0 + .26 * hump(u, .1, .9), jaw: .5 * abs(sin(T * .9)), head: -.14 + .1 * sin(T * .7), fy: 1.04 + .16 * sin(T * .6) } : null;
      const g = put(v, q, 'tale', () => grp(...MODEL.map(m => m()))), flat = two ? span(T, 37.5, 39.5) : 0, go = two ? span(T, 50, 56) : span(T, 25, 32); g.visible = go < 1; g.position.set(mid, lie[1] + (o.def.rig === 'bird' ? .1 : .14), .14);
      g.children.forEach((m, i) => { const k = pop(span(T, 10 + i * 5, 14 + i * 5)), w = two ? 0 : ease(span(T, 25 + i * 1.2, 30 + i)); m.visible = T > 10 + i * 5 && w < 1; m.position.set(lerp(d * (i - 1) * .4, -d * .5, w), lerp(0, .72, w) + .22 * hump(T, 10 + i * 5, 14 + i * 5), 0); m.scale.set(k * (1 + .4 * flat) * (1 - w * .8), max(.02, k * (1 - .8 * flat) * (1 - w * .8) * (1 - go * (two ? 1 : 0))), k * (1 + .3 * flat) * (1 - w * .8)); m.rotation.z = d * w * 2.4; m.rotation.y = -.35 * d; });
      for (let i = 0; i < 3; i++) c.at(10.5 + i * 5, () => v.puff(mid + d * (i - 1) * .4, 2, .5));
      if (two) c.at(38, () => { v.puff(mid, 11, 1.3); v.chip('cone', mid - d * .3, .7, 0xe3b94e, 6); v.chip('cone', mid + d * .3, .7, 0xcc6a50, 6); v.c.shake = max(v.c.shake, .4); v.cheer = 2; c.foe.v && (c.foe.v.sq = 5); });
    } },
  /* straight through it. What he is left holding is the knob */
  M: {
    me: [[4, null], [90, 'wbarge', 420, .7]], foe: [[4, null], [90, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, k = T * .78, on = ease(span(T, 3, 8)), bird = o.def.rig === 'bird', off = ease(span(T, t1 + 8, t1 + 16)); q.ov = T > 4 && T < t1 ? { ...run(k, 1), y: .05 * abs(sin(k)) } : null; q.stay = t1 + 36;
      if (c.mine) A.x = (o.vx - d * (1.0 + (bird ? .1 : 0)) - f.vx) * on * (1 - off); B.y = (bird ? .5 : .3) * on * (1 - span(T, t1, t1 + 5)) + .05 * abs(sin(T * .5)) * on * (T < t1 ? 1 : 0); B.tip = T < t1 ? -d * .2 * on : 0;
      if (T < t1 && T > 6 && (q.dust = (q.dust || 0) + c.k) > 4) { q.dust = 0; v.puff(o.vx - d * .1, 4, .9); v.puff(f.vx - d * .7, 2, .7); }
      const D = put(v, q, 'door', () => { const g = door(); q.dx = d > 0 ? min(6.6, s.dx + 2.9) : max(-6.6, s.dx - 2.9); g.position.set(q.dx, 0, -.12); g.rotation.y = -d * .72; return g; });
      if (q.broke === undefined && T > 6 && ((o.vx + d * 1.75 - q.dx) * d > 0 || T >= t1)) { q.broke = T; v.puff(q.dx, 12, 1.4); v.star(q.dx, 1.3, .3, 0xffffff); v.chip('cone', q.dx, 1.2, 0x4b9a80, 9, d); v.c.shake = max(v.c.shake, .45); v.cheer = max(v.cheer, 1.5); }
      const up = pop(span(T, 2, 7)), sink = ease(span(T, t1 + 12, t1 + 22)), b = q.broke === undefined ? 0 : (T - q.broke) / 60; D.scale.set(1, max(.01, up), 1); D.position.y = -2.7 * sink; D.visible = T > 2 && sink < 1;
      D.b.forEach((m, i) => { const a = dice(i + 3), e = dice(i + 41), fl = .9 + e * .5, t = min(b, fl), ca = cos(D.rotation.y), sa = sin(D.rotation.y), X = d * (2.2 + 3.4 * a) * t, Z = (e - .35) * 2.6 * t; m.position.set(m.at.x + X * ca - Z * sa, max(.06 + 0 * b, m.at.y + (1.4 + 2.6 * e) * t - 7.5 * t * t), m.at.z + X * sa + Z * ca); m.rotation.set(t * (a - .5) * 9, t * (e - .5) * 5, -d * t * (3 + 5 * a)); const z = 1 - ease((b - .8) / .25); m.visible = z > .02; if (b) m.scale.set((i < 10 ? .215 : .84) * z, (i < 10 ? 1.06 : .09) * z, (i < 10 ? .1 : .04) * z); });
      D.knob.visible = !b; if (b) { const K = put(v, q, 'knob', () => ball(.085, clay(0xffcf5a), 0, 0, 0, 0)), P = hand(c.me, 1), dr = T - t1 - 29; if (P && dr <= 0) { K.position.copy(P); q.ky = P.y; } else if (dr > 0) { const t = dr / 60, h = q.ky - 9 * t * t; K.position.y = max(.085, h); } K.visible = c.mine && T > t1 + 8 && T < t1 + 36; }
      c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 15, 1.7); v.star(o.vx + d * .2, 1.3, 0, 0xffffff); v.c.shake = max(v.c.shake, .6); v.cheer = 2; }); },
    mine: (T, t1) => T >= t1 + 9 && T < t1 + 31 ? ['wknob', 380, .6] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 22 ? ['fheap', 420, .5] : null
  },
  /* up to the chin. Good night. And one claw to his lips, all the way to the door */
  B: {
    me: [[3, null], [19, 'wtuck', 420, .7], [35, 'whush', 380, .7], [48, 'win2', 380, .6]], foe: [[8, 'fspin', 700, .5], [32, null], [41, 'fsat', 700, .5]],
    play(v, c) { const { T, A, B, d, f, q, o, lie } = c, bird = o.def.rig === 'bird', mid = o.vx + d * (bird ? .5 : lie[0] + .14), on = ease(span(T, 3, 9)) * (1 - ease(span(T, 19, 34))), k = T * .62; q.stay = 56; if (c.mine) { A.x = (mid - d * 1.1 - f.vx) * on; A.z = -.42 * on; }
      const inb = ease(span(T, 7, 12)) * (1 - ease(span(T, 41, 46))), shut = ease(span(T, 33, 37)) * (1 - ease(span(T, 41, 45))); B.turn = -d * PI * 2 * ease(span(T, 0, 10)); B.y = (bird ? .26 : .24) * inb + .3 * hump(T, 0, 10); B.fat = 1 - .22 * shut;
      q.ov = T > 8 && T < 19 ? { fx: .5 + .36 * span(T, 9, 18), bx: .46 + .36 * span(T, 9, 18), by: .8 + .12 * sin(T * 1.2) } : T >= 20 && T < 34 ? { ffx: .1 + cos(k) * .3, ffy: .1 + max(0, sin(k)) * .26, fbx: -.1 - cos(k) * .3, fby: .1 + max(0, -sin(k)) * .26 } : null;
      const g = put(v, q, 'bed', () => bed(cl(lie[1] / .46, .9, 1.45))), up = pop(span(T, 5, 10)) * (1 - ease(span(T, 45, 51))); g.visible = T > 5 && up > .02; g.position.set(mid, 0, 0); g.scale.set(d * 1.14 * max(.01, up), max(.01, up), max(.01, up)); g.h.forEach((h, i) => { h.rotation.z = (i ? 1 : -1) * 1.12 * shut; h.position.y = .1 * shut; });
      for (const m of g.q) { const z = pop(span(T, 10 + m.i * 1.3, 13 + m.i * 1.3)); m.visible = z > .01; m.position.set(m.home.x, m.home.y + (1 - cl(z)) * .4, m.home.z); m.scale.set(.255 * z, .1 * z, g.long * z); }
      c.at(7, () => v.puff(mid, 6, 1)); c.at(36.5, () => { v.puff(mid, 9, 1.2); v.chip('feather', mid, 1.1, 0xffffff, 9); v.c.shake = max(v.c.shake, .35); v.cheer = max(v.cheer, 1.6); c.foe.v && (c.foe.v.sq = 5); });
    } }
};
