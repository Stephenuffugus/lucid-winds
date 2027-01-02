/* John Henry's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, Keep The Beat: he taps the boards beside them, twice, and the boards do the rest. He is only keeping time.
   Forward, End Of The Line: he puts a track down in front of them, and off they go. There is a buffer at the end, because he thinks of people.
   Back, Wait For The Signal: a signal by their side, the arm down, the lamp red, and him a good way off. Nobody argues with a signal. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import './poses-henry.js';
import { SCENES } from './finishshow.js';
import { toon, solid, ball } from './rigs.js';
import { HALF } from './sim.js';
import { ROD } from './clay/henry.js';
const { sin, cos, PI, abs, max, min, floor } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b)), pop = k => k <= 0 ? .001 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const run = (k, s = 1) => ({ ffx: .04 - cos(k) * .4 * s, ffy: .04 + max(0, sin(k)) * .22 * s, fbx: .02 + cos(k) * .4 * s, fby: .04 + max(0, -sin(k)) * .22 * s });

Object.assign(POSES.steel, {
  /* down: the near hammer, straight over the top, and no harder than it has to be */
  FDw: { hy: .97, lean: -.12, hx: -.08, twist: .5, bx: -.08, by: 1.88, bz: .12, na: 2.15, fx: .5, fy: 1.08, fa: .1, head: .06, ffx: .36, fbx: -.38, brow: -.3, sq: 1.05 }, FDs: { hy: .74, lean: .52, hx: .22, twist: -.6, bx: .72, by: 1.18, bz: 0, na: -.24, fx: -.24, fy: 1.06, fz: -.3, fa: -2.6, head: -.3, ffx: .56, fbx: -.5, brow: -.7, sq: .96 },
  hntapw: { hy: .84, lean: .22, hx: .02, twist: .1, bx: .34, by: 1.36, bz: .46, na: 1.5, fx: .1, fy: .96, fz: -.34, fa: -2.3, head: .04, eye: .9, brow: .6, ffx: .44, fbx: -.4 }, hntap: { hy: .68, lean: .62, hx: .1, twist: -.1, bx: .62, by: .52, bz: .5, na: -.5, fx: -.04, fy: .96, fz: -.36, fa: -2.5, head: -.2, eye: .7, brow: .4, ffx: .48, fbx: -.44, sq: .97 },
  hnhear: { hy: .88, lean: .12, hx: 0, twist: .1, bx: .3, by: 1.04, bz: .3, na: -1.1, fx: .24, fy: 1.0, fz: -.2, fa: -1.2, head: .22, yaw: .2, eye: .45, brow: .9 },
  /* forward: both heads side by side, level, and all of him behind them */
  FMw: { lean: -.04, hy: .78, hx: -.18, twist: 0, fx: .1, fy: 1.22, fz: -.16, fa: .1, bx: .06, by: 1.18, bz: .16, na: .1, ffx: .3, fbx: -.46, brow: -.4, sq: .97 }, FMs: { lean: .46, hx: .26, hy: .78, twist: 0, fx: .74, fy: 1.24, fz: -.13, fa: .02, bx: .72, by: 1.2, bz: .13, na: 0, head: -.3, ffx: .6, fbx: -.56, sq: 1.03, brow: -.7 },
  hnsee: { hy: .93, lean: -.02, hx: 0, twist: .2, fx: .5, fy: 1.54, fz: -.1, fa: 1.45, bx: -.26, by: 1.0, na: -2.5, head: .02, eye: .7, brow: .9, ffx: .34, fbx: -.34 },
  /* back: the far one, flat, from the hip, and he is already leaving */
  FBw: { hy: .84, lean: .02, hx: -.06, twist: -.9, fx: -.2, fy: 1.2, fz: -.3, fa: 2.9, bx: .46, by: 1.1, na: .2, head: -.02, ffx: .34, fbx: -.42 }, FBs: { hy: .9, lean: .14, hx: .14, twist: .8, fx: .8, fy: 1.36, fz: -.04, fa: .12, bx: -.4, by: 1.0, na: -2.7, head: -.1, ffx: .46, fbx: -.4, eye: .8, brow: -.2 },
  hnset: { hy: .74, lean: .48, hx: .08, twist: .5, fx: .66, fy: .8, fz: -.1, fa: -.4, bx: -.34, by: .96, na: -2.7, head: -.2, ffx: .46, fbx: -.42, eye: .8, brow: .5 },
  hnpalm: { hy: .93, lean: -.02, hx: 0, twist: .3, fx: .58, fy: 1.5, fz: -.06, fa: 1.57, bx: -.3, by: 1.0, na: -2.5, head: .12, eye: .6, brow: 1, ffx: .32, fbx: -.34 }
});

const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; }, add = (g, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };
const TIE = 0x6b452b, RAIL = 0x8a95a3, RED = 0xc4392c, CREAM = 0xf3e3c4, INK = 0x2b2430, BRASS = 0xdba43c, EMBER = 0xff9a3a, GREEN = 0x62b35a, box = (x, y, z, c, o = .012) => solid(new THREE.BoxGeometry(x, y, z), toon(c), o), cyl = (a, b, h, c, o = .012, n = 16) => solid(new THREE.CylinderGeometry(a, b, h, n), toon(c), o);
const iron = (rig, i) => { const H = rig.P && rig.P.ham && rig.P.ham[i]; return H && H.p ? rig.body.localToWorld(V(H.p[0] + cos(H.a) * ROD, H.p[1] + sin(H.a) * ROD, H.p[2])) : null; };

/* a yard of track, over and over: one tie and two lengths of rail, with a spike head at each crossing */
const GAUGE = .42, YARD = .52, yard = i => { const g = new THREE.Group(); const t = add(g, box(.2, .08, 1.24, i % 3 ? TIE : 0x7d5538), 0, .05); t.rotation.y = .05 * sin(i * 4.7); for (const z of [1, -1]) { add(g, box(YARD + .02, .07, .075, RAIL, .009), 0, .13, z * GAUGE); add(g, ball(.035, toon(INK), 0, 0, 0, .004), 0, .12, z * (GAUGE + .07)); } return g; };
/* the buffer: two posts, a red beam, two soft round pads on springs, facing -x */
const buffer = () => { const g = new THREE.Group(); for (const z of [1, -1]) { add(g, box(.16, .8, .16, TIE, .014), .1, .4, z * GAUGE); const s = add(g, box(.1, .7, .1, TIE, .01), .34, .3, z * GAUGE); s.rotation.z = .6; } add(g, box(.16, .28, 1.3, RED, .016), 0, .68); for (const z of [.42, 0, -.42]) add(g, box(.02, .28, .16, CREAM, 0), -.085, .68, z); const p = g.pads = new THREE.Group(); for (const z of [1, -1]) { const r = add(p, cyl(.055, .055, .2, RAIL), -.16, .68, z * GAUGE * .8); r.rotation.z = PI / 2; const d = add(p, cyl(.17, .17, .09, INK, .014, 20), -.29, .68, z * GAUGE * .8); d.rotation.z = PI / 2; } g.add(p); return g; };
/* a signal: a cream post with a cap, one red arm that falls, one lamp. Seen from the seats */
const signal = () => { const g = new THREE.Group(); add(g, cyl(.24, .3, .14, 0x9a8672, .016, 14), 0, .07); add(g, cyl(.06, .075, 2.3, CREAM, .014), 0, 1.25); add(g, cyl(.02, .1, .2, RED, .012), 0, 2.5); for (const y of [.5, .8]) add(g, cyl(.082, .084, .14, INK, .006), 0, y);
  const a = g.arm = new THREE.Group(); a.position.set(0, 2.08, .11); add(a, box(.92, .24, .05, RED, .014), .44); add(a, box(.11, .245, .056, CREAM, 0), .68); add(a, cyl(.075, .075, .07, BRASS, .01), 0).rotation.x = PI / 2; g.add(a);
  add(g, cyl(.15, .15, .12, INK, .014, 20), -.2, 1.74, .1).rotation.x = PI / 2; g.red = add(g, new THREE.Mesh(new THREE.SphereGeometry(.105, 16, 10), new THREE.MeshBasicMaterial({ color: 0xff4a34 })), -.2, 1.74, .15); g.red.scale.z = .5; g.green = add(g, new THREE.Mesh(g.red.geometry, new THREE.MeshBasicMaterial({ color: 0x7de07a })), -.2, 1.74, .15); g.green.scale.z = .5; return g; };

SCENES.henry = {
  /* one, and two. Every tap of his is a bounce of theirs, and by the second they are in time. Practised, there is a third, and that one is for a friend */
  D: {
    me: [[4, null], [10, 'hntapw', 700, .7], [17, 'hntap', 1700, .62], [22.5, 'hntapw', 900, .7], [29, 'hntap', 1700, .62], [33.5, 'hntapw', 900, .7], [43, 'hntap', 1700, .62], [72, 'hnhear', 220, .8]], foe: [[4, null], [64, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie } = c, two = s.more, mid = o.vx + d * lie[0], on = ease(span(T, 4, 12)) * (1 - ease(span(T, two ? 50 : 38, two ? 62 : 46))); q.stay = two ? 64 : 48; A.x = (mid - d * 1.15 - f.vx) * on; A.z = .12 * on; B.z = -.14 * on;
      if (!two && T > 30) q.ov = null;
      const B1 = hump(T, 14, 25), B2 = hump(T, 26, 36), B3 = two ? hump(T, 38, 52) : 0; B.y = .2 * B1 + .26 * B2 + .62 * B3; B.tip = .07 * sin(T * .55) * (B1 + B2) + (two ? d * .0 + .22 * sin((T - 38) * .45) * B3 : 0);
      const tap = (t, k) => c.at(t, () => { const p = c.mine && iron(c.me, 1), x = p ? p.x : mid - d * .2, z = p ? p.z : .6; v.puff(x, 5 + 4 * k, .8 + .3 * k, null, z); v.chip('cone', x, .2, EMBER, 3 + 3 * k, -d); v.c.shake = max(v.c.shake, .14 + .14 * k); v.cheer = max(v.cheer, .8 + .6 * k); });
      tap(14, 0); tap(26, .6); if (two) tap(38, 2); const land = (t, k) => c.at(t, () => { c.foe.v && (c.foe.v.sq = -2 - 2 * k); v.puff(mid, 4 + 5 * k, .9 + .3 * k); }); land(25, 0); land(36, .6); if (two) land(52, 1.6);
    } },
  /* the track goes down a yard at a time, just ahead of them, and they have no say in it */
  M: {
    me: [[4, null], [90, 'FMs', 420, .7]], foe: [[4, null], [90, 'fspin', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, on = ease(span(T, 3, 8)), off = ease(span(T, t1 + 8, t1 + 16)), k = T * .8, ride = on * (1 - ease(span(T, t1 + 6, t1 + 12))); q.stay = t1 + 40; q.ov = T > 4 && T < t1 ? { ...run(k), y: .03 * abs(sin(k)) } : null;
      q.fov = T > 4 && T < t1 ? { ffx: .5, ffy: .03, fbx: -.1, fby: .03, lean: -.34 + .1 * sin(T * .9) } : null;
      if (c.mine) A.x = (o.vx - d * (o.def.rig === 'bird' ? 1.9 : 1.55) - f.vx) * on * (1 - off); B.y = .17 * ride + .035 * abs(sin(T * 1.9)) * ride * (T < t1 ? 1 : 0); B.tip = T < t1 ? .07 * sin(T * .7) * on : 0;
      const wall = d * (HALF + .62), x0 = q.x0 ?? (q.x0 = s.dx - d * .5), n = q.n ?? (q.n = max(3, Math.ceil(abs(wall - x0) / YARD))), gone = ease(span(T, t1 + 24, t1 + 38));
      for (let i = 0; i < n; i++) { const Y = put(v, q, 'y' + i, () => yard(i)), x = x0 + d * YARD * (i + .5), t = min(t1 - 4, 1 + 5 * (i < 3 ? i / 3 : 1) + (i > 2 ? max(0, (i - 2) / n * s.n * .72) : 0)), p = pop(span(T, t, t + 5)) * (1 - gone); Y.visible = p > .02; Y.position.set(x, .5 * (1 - span(T, t, t + 4)) ** 2, 0); Y.scale.setScalar(max(.01, p)); }
      const E = put(v, q, 'buf', buffer), e = pop(span(T, t1 - 9, t1 - 3)) * (1 - gone), hit = T >= t1 ? sin((T - t1) * .9) * Math.exp(-(T - t1) / 7) : 0; E.visible = e > .02; E.position.set(wall + d * .1 * hit, .04, 0); E.rotation.y = d > 0 ? 0 : PI; E.scale.setScalar(max(.01, e) * 1.1); E.pads.scale.x = 1 - .5 * max(0, hit); E.rotation.z = -d * .0;
      if (T < t1 && T > 6 && (q.sp = (q.sp || 0) + c.k) > 2.4) { q.sp = 0; v.chip('cone', o.vx - d * .1, .24, floor(T) % 2 ? EMBER : 0xffd35a, 3, -d); }
      c.at(5, () => v.puff(o.vx, 6, .9)); c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 12, 1.5); v.chip('cone', o.vx + d * .2, .7, EMBER, 9, -d); v.star(o.vx + d * .4, 1, 0, 0xffe9b0); v.c.shake = max(v.c.shake, .56); v.cheer = 2; }); },
    mine: (T, t1) => T >= t1 + 9 && T < t1 + 32 ? ['hnsee', 320, .65] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 22 ? ['fheap', 420, .5] : null
  },
  /* he taps it in, the arm drops, and he walks off backwards with one hammer held up: wait there, friend */
  B: {
    me: [[3, null], [9, 'hnset', 620, .65], [30, 'hnset', 420, .7], [58, 'hnpalm', 280, .7]], foe: [[4, null], [40, 'fsat', 380, .5], [46, null]],
    play(v, c) { const { T, A, B, d, f, o, q, lie } = c, k = T * .7; q.stay = 74; q.ov = T > 9 && T < 25 ? { ...run(-k), hy: .88, lean: .08 } : null;
      const S = put(v, q, 'sig', signal), up = pop(span(T, 5, 11)) * (1 - ease(span(T, 64, 73))), drop = span(T, 15, 19), b = T > 19 ? sin((T - 19) * .9) * Math.exp(-(T - 19) / 5) * .2 : 0, go = ease(span(T, 54, 60)); S.visible = up > .02; S.position.set(o.vx - d * .5, 0, -.55); S.scale.set(1, max(.01, up), 1); const an = lerp(1.05 * (1 - drop * drop) + b, 1.05, go); S.arm.rotation.z = d > 0 ? PI - an : an; S.children.forEach(e => { if (abs(abs(e.position.x) - .2) < .01) e.position.x = .2 * d; }); S.red.visible = T > 18 && go < .5; S.green.visible = !S.red.visible; S.red.scale.setScalar(1 + .35 * abs(sin(T * .25))); S.red.scale.z = .5;
      B.z = .1 * ease(span(T, 4, 10)) * (1 - ease(span(T, 42, 50)));
      c.at(7, () => { v.puff(S.position.x, 6, .9, null, -.4); v.c.shake = max(v.c.shake, .2); }); c.at(19, () => { v.chip('cone', S.position.x - d * .4, 2, RED, 4); v.c.shake = max(v.c.shake, .22); v.cheer = max(v.cheer, 1.6); });
    } }
};
