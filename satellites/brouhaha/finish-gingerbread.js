/* The Gingerbread Man's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, The Whole Bag: a piping bag as big as he is, and all of it goes on your shoes, in a neat swirl, with a cherry.
   Forward, Through The Letter Box: you go to the boards lying on an envelope, and the stamp goes on when you get there.
   Back, Rolled Thin: one trip over you with the pin, and then he signs the edge with a fork, as one does with a pie. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import './poses-gingerbread.js';
import { SCENES } from './finishshow.js'; import { pin } from './shows-gingerbread.js';
import { toon, solid } from './rigs.js';
const { sin, cos, PI, abs, max, min } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b)), pop = k => k <= 0 ? .001 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
/* quick little steps with the knees up, the way he goes everywhere */
const trot = k => ({ ffx: .05 - cos(k) * .3, ffy: .03 + max(0, sin(k)) * .24, fbx: -.02 + cos(k) * .3, fby: .03 + max(0, -sin(k)) * .24 });
const PINK = 0xff4f9a, ROSE = 0xff9cc6, CREAM = 0xfbf0d8, FLOUR = 0xfff6e6, STEEL = 0xc9d2da;

Object.assign(POSES.gingerbread, {
  /* down: both mitts up together and a slap on the top of the head */
  FDw: { y: .06, hy: .7, hx: -.08, lean: -.16, head: -.06, twist: 1, fx: .24, fy: 1.84, fz: .1, bx: .04, by: 1.8, bz: .24, eye: 1.3, jaw: .4, ffx: .2, fbx: -.24, sq: 1.06 }, FDs: { hy: .46, hx: .24, lean: .6, head: -.24, twist: .7, fx: .94, fy: .78, fz: 0, bx: .88, by: .74, bz: .2, eye: .5, jaw: 1, ffx: .4, fbx: -.42, sq: .9 },
  /* forward: wound up edge on, then the whole flat of him */
  FMw: { hy: .56, hx: -.2, lean: -.14, head: 0, twist: 1.6, fx: .1, fy: 1.2, fz: .2, bx: -.66, by: 1.24, bz: .1, eye: 1.1, jaw: .2, ffx: .16, fbx: -.36 }, FMs: { hy: .54, hx: .3, lean: .44, head: -.2, twist: .5, fx: 1.0, fy: 1.24, fz: -.1, bx: .98, by: 1.0, bz: .14, eye: .6, jaw: 1, ffx: .46, fbx: -.5, sq: 1.02 },
  /* back: a swipe at the ankles with both mitts */
  FBw: { hy: .48, hx: -.1, lean: .2, head: .04, twist: 1.3, fx: -.1, fy: .7, fz: .2, bx: -.56, by: .84, bz: .16, eye: .9, jaw: .2, ffx: .24, fbx: -.3, sq: .92 }, FBs: { hy: .5, hx: .2, lean: .3, head: -.1, twist: .6, fx: .92, fy: 1.0, fz: -.1, bx: .84, by: .74, bz: .16, eye: .6, jaw: 1, ffx: .42, fbx: -.38, sq: 1.04 },
  gpour: { hy: .62, hx: .06, lean: .24, head: .14, lk: -.6, twist: .9, fx: .62, fy: 1.5, fz: -.08, bx: .6, by: 1.18, bz: .2, eye: .9, jaw: .5, ffx: .24, fbx: -.26 }, gpush: { hy: .54, hx: .1, lean: .5, head: -.2, twist: .8, fx: .84, fy: .92, fz: -.1, bx: .8, by: .84, bz: .2, eye: .9, jaw: .8, ffx: .2, fbx: -.3 },
  gbrake: { hy: .5, hx: -.16, lean: -.3, head: .1, twist: 1, fx: .5, fy: 1.5, fz: .1, bx: -.3, by: 1.5, bz: .2, eye: 1.3, jaw: .8, ffx: .44, fbx: .1, sq: .94 }, gfork: { hy: .46, hx: .06, lean: .5, head: .1, lk: -.8, twist: .9, fx: .7, fy: .78, fz: .1, bx: -.2, by: .8, bz: .3, eye: .8, jaw: .2, ffx: .28, fbx: -.3 }
});

const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; }, add = (g, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };
const turned = (p, c, o = .014, n = 28) => solid(new THREE.LatheGeometry(p.map(a => new THREE.Vector2(...a)), n), toon(c), o);
/* the bag: cloth with a twist at the top, a steel nozzle below, and it gets thinner */
const bag = () => { const g = new THREE.Group(); g.cloth = add(g, turned([[0, .16], [.06, .16], [.13, .3], [.22, .52], [.25, .66], [.2, .78], [.07, .86], [.06, .9], [.13, 1.0], [.1, 1.03], [0, .98]], CREAM, .016)); g.fill = add(g, turned([[.1, .24], [.145, .32], [.236, .53], [.262, .64], [.24, .66]], ROSE, 0)); add(g, turned([[0, 0], [.03, 0], [.075, .17], [.075, .2], [0, .2]], STEEL, .01)); return g; };
/* the swirl: a pleated paper case round the shoes, one rope of icing in it, then sprinkles and a cherry. It must read as a cake at a glance */
const swirl = () => { const L = [], n = 70, g = new THREE.Group(); for (let i = 0; i <= n; i++) { const u = i / n, a = u * PI * 2 * 2.7, r = .36 * (1 - u) ** .7 + .01; L.push(new THREE.Vector3(cos(a) * r, .4 + u * .32, sin(a) * r)); }
  const cup = new THREE.LatheGeometry([[0, 0], [.32, 0], [.46, .4], [.43, .4], [.3, .05]].map(a => new THREE.Vector2(...a)), 48), P = cup.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), k = 1 + .05 * (Math.round(Math.atan2(z, x) / PI * 24) & 1 ? 1 : -1); P.setX(i, x * k); P.setZ(i, z * k); } cup.computeVertexNormals(); g.cup = add(g, solid(cup, toon(CREAM), .014)); add(g.cup, turned([[.385, .15], [.41, .15], [.435, .22], [.405, .22]], 0x46b8a8, 0, 48));
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 130, .115, 9); g.rope = add(g, new THREE.Mesh(geo, toon(ROSE))); g.all = geo.index.count; g.tip = add(g, new THREE.Group()); add(g.tip, solid(new THREE.SphereGeometry(.12, 18, 14), toon(0xd81f2e), .012), 0, .86); add(g.tip, turned([[0, 0], [.012, 0], [.016, .2], [0, .2]], 0x5c7a2a, 0, 8), .02, .96).rotation.z = -.3;
  const C = [0xffd23e, 0x46b8a8, 0xffffff, 0x8a5cd0]; for (let i = 0; i < 22; i++) { const u = (i + .5) / 22 * .8, q = L[Math.floor(u * n)], a = Math.atan2(q.z, q.x), m = add(g.tip, new THREE.Mesh(new THREE.CapsuleGeometry(.014, .05, 3, 6), toon(C[i % 4])), q.x + cos(a) * .085, q.y + .07, q.z + sin(a) * .085); m.rotation.set(i * 1.7, i, i * 2.3); } return g; };
const letter = () => { const g = new THREE.Group(); add(g, solid(new THREE.BoxGeometry(1.9, .07, 1.25), toon(CREAM), .014)); const line = (x1, z1, x2, z2) => { const m = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(x2 - x1, z2 - z1), .012, .03), toon(0xc9a878)); m.rotation.y = -Math.atan2(z2 - z1, x2 - x1); add(g, m, (x1 + x2) / 2, .04, (z1 + z2) / 2); }; line(-.93, -.6, 0, .12); line(.93, -.6, 0, .12); add(g, turned([[0, 0], [.13, 0], [.15, .02], [.13, .045], [0, .05]], PINK, .008), 0, .036, .12); return g; };
/* the stamp: bitten all round the edge, with a very small likeness of himself */
const stamp = () => { const g = new THREE.Group(), s = new THREE.Shape(), W = .36, H = .44, P = []; const side = (x1, y1, x2, y2, n) => { for (let i = 0; i < n * 6; i++) { const u = i / (n * 6), k = .03 * (i % 6 < 3 ? 1 : -1) * abs(sin(i % 3 / 3 * PI + .5)); P.push([lerp(x1, x2, u) + (x1 === x2 ? k : 0), lerp(y1, y2, u) + (y1 === y2 ? k : 0)]); } }; side(-W, -H, W, -H, 6); side(W, -H, W, H, 7); side(W, H, -W, H, 6); side(-W, H, -W, -H, 7); s.moveTo(...P[0]); P.slice(1).forEach(p => s.lineTo(...p)); add(g, solid(new THREE.ExtrudeGeometry(s, { depth: .035, bevelEnabled: false }), toon(0xfffaf0), .012));
  add(g, new THREE.Mesh(new THREE.PlaneGeometry(.58, .74), toon(PINK)), 0, 0, .04); const disc = (r, x, y, sx = 1, c = 0xe0a055, z = .048) => { const m = add(g, new THREE.Mesh(new THREE.CircleGeometry(r, 20), toon(c)), x, y, z); m.scale.x = sx; return m; }; disc(.12, 0, .17); disc(.14, 0, -.03, .8); for (const x of [-1, 1]) { disc(.06, x * .14, .03, 1.7); disc(.07, x * .075, -.2, .8).scale.y = 1.7; disc(.018, x * .045, .19, 1, 0x3a1c10, .054); } disc(.02, 0, .03, 1, 0xffffff, .054); disc(.02, 0, -.06, 1, 0xffffff, .054); return g; };
const fork = () => { const g = new THREE.Group(); add(g, turned([[0, .3], [.03, .3], [.035, .5], [.05, .9], [.03, 1.0], [0, 1.01]], STEEL, .01, 14)); add(g, solid(new THREE.BoxGeometry(.24, .07, .04), toon(STEEL), .01), 0, .28); for (let i = 0; i < 4; i++) add(g, solid(new THREE.CylinderGeometry(.018, .01, .27, 8), toon(STEEL), .008), (i - 1.5) * .066, .13); return g; };

SCENES.gingerbread = {
  /* a neat job, finished with a flick. With practice he finds there was a little left in the corner */
  D: {
    me: [[4, null], [44, 'gpour', 460, .65], [66, 'rude', 360, .6]], foe: [[4, null], [60, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s } = c, end = s.more ? 44 : 38, on = ease(span(T, 3, 10)) * (1 - ease(span(T, end + 2, end + 12))), feet = o.vx - d * .1, k = T * 1.1, grown = ease(span(T, 13, end - 4)); q.stay = 66;
      A.x = (feet - d * .74 - f.vx) * on; A.z = -.1 * on; B.z = .05 * on; q.ov = T > 4 && T < 11 || T > end + 2 && T < end + 12 ? trot(k) : T < end ? { fy: 1.5 + .05 * sin(T * .9), by: 1.16 - .07 * abs(sin(T * .5)) } : null;
      const g = put(v, q, 'bag', bag), up = pop(span(T, 5, 10)) * (1 - ease(span(T, end, end + 6))), w = T * .28; g.visible = T > 5 && T < end + 6; g.scale.setScalar(max(.01, up)); g.position.set(feet + cos(w) * .14 * (1 - grown), .6 + .3 * grown, .1 + sin(w) * .14 * (1 - grown)); g.rotation.z = d * (.12 + .05 * sin(T * .9)); const full = 1 - .45 * grown; g.cloth.scale.set(full, 1, full); g.fill.scale.set(full, 1, full);
      const m = put(v, q, 'swirl', swirl), off = span(T, 56, 64); m.visible = T > 12 && off < 1; m.position.set(feet, 0, .1); m.cup.scale.setScalar(pop(span(T, 12, 17))); m.rope.geometry.setDrawRange(0, Math.floor(m.all / 3 * cl(grown + .02)) * 3); m.tip.visible = grown > .97; const wob = 1 + .07 * sin((T - end) * .9) * Math.exp(-max(0, T - end) * .12) * (T > end ? 1 : 0); m.scale.set((2 - wob) * (1 - off), wob * (1 - off) + .001, (2 - wob) * (1 - off));
      for (const t of [14, 22, 30]) c.at(t, () => { v.chip('spark', feet, .4, ROSE, 4, d); c.foe.v && (c.foe.v.sq = 1.6); }); c.at(end - 3, () => { v.c.shake = max(v.c.shake, .2); v.ring(feet, .06, 0, ROSE, .3, 1.4, .3, 0, 0, 1); v.cheer = 2; c.foe.v && (c.foe.v.sq = 3); }); } },
  /* he runs behind, pushing, and lets go in good time. The post does not */
  M: {
    me: [[4, null], [90, 'gpush', 440, .7]], foe: [[4, null], [90, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, on = ease(span(T, 3, 8)), off = ease(span(T, t1 + 8, t1 + 16)), k = T * 1.25, ride = on * (1 - span(T, t1 - 1, t1 + 4)); q.ov = T > 4 && T < t1 ? { ...trot(k), y: .05 * abs(sin(k)) } : null; q.stay = t1 + 36;
      if (c.mine) A.x = (o.vx - d * 1.55 - f.vx) * on * (1 - off); B.y = .1 * ride + .04 * abs(sin(T * .8)) * ride; if (T >= t1 && q.stop === undefined) q.stop = o.vx;
      const E = put(v, q, 'letter', letter), x = T < t1 ? o.vx + d * .25 : q.stop - d * .5 * ease(span(T, t1, t1 + 9)), go = ease(span(T, t1 + 26, t1 + 34)); E.visible = T > 3 && go < 1; E.scale.setScalar(max(.01, pop(span(T, 3, 8)) * (1 - go))); E.position.set(x, .06 + .05 * abs(sin(T * .8)) * ride, .12); E.rotation.set(.05, 0, d * .07 * ride * sin(T * .9));
      const P = put(v, q, 'stamp', stamp), u = span(T, t1 + 2, t1 + 7), fall = span(T, t1 + 22, t1 + 34); P.visible = T > t1 + 2 && fall < 1; P.scale.setScalar(lerp(3, 1.15, u * u)); P.position.set((q.stop ?? o.vx) - d * (.1 + .2 * fall), 1.02 + 1.1 * (1 - u) - .96 * fall * fall, .74 + .5 * (1 - u)); P.rotation.set(-1.4 * fall * fall, 0, -d * .2 + .5 * (1 - u) + .3 * sin(fall * 5));
      if (T < t1 && T > 6 && Math.floor(T) % 4 === 0) v.puff(o.vx - d * .8, 1, .5, FLOUR, .1);
      c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 12, 1.5); v.c.shake = max(v.c.shake, .5); v.cheer = 2; }); c.at(t1 + 7, () => { c.foe.v && (c.foe.v.sq = 5); v.star(o.vx, 1.1, .7, ROSE); v.c.shake = max(v.c.shake, .4); }); },
    mine: (T, t1) => T >= t1 && T < t1 + 14 ? ['gbrake', 620, .5] : T >= t1 + 14 && T < t1 + 34 ? ['win3', 340, .6] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 30 ? ['fheap', 420, .5] : null
  },
  /* there and no further. Then four neat marks along the edge, because he was taught properly */
  B: {
    me: [[3, null], [9, 'gpour', 420, .7], [26, 's2s', 420, .7], [34, 'gbrake', 360, .65], [52, 'gfork', 460, .65], [64, 'rude', 340, .6]], foe: [[7, 'fspin', 700, .5], [46, 'fsat', 420, .5], [56, null]],
    play(v, c) { const { T, A, B, d, f, q, o, lie } = c, mid = o.vx + d * lie[0], on = ease(span(T, 2, 7)) * (1 - ease(span(T, 52, 62))), go = ease(span(T, 10, 25)), x = lerp(mid - d * 1.45, mid + d * 1.5, go), back = ease(span(T, 27, 34)), up = ease(span(T, 6, 10)) * (1 - ease(span(T, 24, 29))), over = hump(go, .16, .84), h = max(.2, lie[1]); q.stay = 64;
      A.x = (lerp(x, mid - d * .98, back) - f.vx) * on; A.z = -.06 * on; A.y = (.42 + h * .55 * over) * up + .2 * hump(T, 24, 32); q.ov = T > 9 && T < 26 ? trot(-T * 1.4) : T > 27 && T < 34 ? trot(-T * 1.2) : T > 34 && T < 52 ? { fy: .72 + .16 * abs(cos((T - 34) * PI / 4.5)) } : null;
      const G = put(v, q, 'pin', () => { const g = new THREE.Group(); g.P = pin({ d: {}, g }); return g; }), P = G.P, roll = T > 25 ? (T - 25) * .09 : 0; G.visible = T > 3 && T < 46; G.scale.setScalar(max(.01, pop(span(T, 3, 8)) * (1 - ease(span(T, 38, 46))))); G.position.set(x + d * roll, .21 + h * .55 * over, .08); P.position.set(0, 0, 0); P.scale.setScalar(1); P.r.rotation.z = -(x + d * roll) / .21;
      const thin = ease(span(go, .2, .7)) * (1 - ease(span(T, 48, 54))); q.thin = thin; c.foe.shrink = lerp(1, .5, thin); c.foe.squeeze = lerp(1, 1.15, thin) / c.foe.shrink; B.turn = -d * PI * 2 * ease(span(T, 0, 7)); B.y = .2 * hump(T, 0, 7);
      const K = put(v, q, 'fork', fork), tap = abs(cos((T - 34) * PI / 4.5)); K.visible = T > 33 && T < 54; K.scale.setScalar(max(.01, pop(span(T, 33, 37)) * (1 - span(T, 50, 54)))); K.position.set(mid - d * (.3 - .05 * Math.floor((T - 34) / 4.5)), .06 + .16 * tap, .42); K.rotation.set(-.2, 0, d * .5);
      for (const t of [12, 16, 20]) c.at(t, () => { v.puff(x, 4, .8, FLOUR, .2); v.c.shake = max(v.c.shake, .22); }); c.at(18, () => { v.cheer = 2; }); for (let i = 0; i < 4; i++) c.at(36.25 + i * 4.5, () => { v.chip('spark', mid - d * .2, .2, FLOUR, 3, d); c.foe.v && (c.foe.v.sq = 1.8); }); } }
};
