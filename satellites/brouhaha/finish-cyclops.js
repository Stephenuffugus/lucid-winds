/* The Cyclops's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, Where Did You Go: both hands flat on top of you, and then he looks for you everywhere but there. The sheep gets off and shows him.
   Forward, One Finger: thumb over the finger, one eye shut, and he only has the one. Tick.
   Back, Night Night: turned about, a fleece over the top, and a finger for the crowd: hush. The second time the sheep gets in as well. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import './poses-cyclops.js';
import { SCENES } from './finishshow.js';
import { toon, solid } from './rigs.js';
import { ewe, sign } from './shows-cyclops.js';
const { sin, cos, PI, abs, max, min } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b)), pop = k => k <= 0 ? .001 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
const WOOL = 0xf3e6c8, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/* a big man going quietly */
const tip = k => ({ ffx: .1 - cos(k) * .24, ffy: .04 + max(0, sin(k)) * .24, fbx: -.1 + cos(k) * .24, fby: .04 + max(0, -sin(k)) * .24 });
Object.assign(POSES.cyclops, {
  FDw: { hy: .7, hx: -.08, lean: -.16, head: .1, fx: .34, fy: 2.0, fz: -.3, bx: .26, by: 1.96, bz: .36, twist: 0, eye: 1.3, brow: -.6, iris: 1.2, ffx: .3, fbx: -.3, sq: 1.07 },
  FDs: { hy: .46, hx: .22, lean: .78, head: -.1, fx: .98, fy: .34, fz: -.3, bx: .96, by: .32, bz: .34, twist: 0, eye: .5, brow: .7, ffx: .46, fbx: -.42, sq: .9 },
  FMw: { hy: .54, hx: -.06, lean: .2, head: .1, fx: .74, fy: 1.14, fz: -.1, bx: -.1, by: .66, bz: .5, twist: -.2, eye: .34, brow: 1, iris: .6, ffx: .34, fbx: -.34, sq: .96 },
  FMs: { hy: .58, hx: .22, lean: .34, head: -.06, fx: 1.3, fy: 1.16, fz: -.04, bx: -.3, by: .8, bz: .5, twist: -.5, eye: 1.3, brow: -.5, iris: .8, ffx: .5, fbx: -.42, sq: 1.02, flick: 1 },
  FBw: { hy: .56, hx: -.12, lean: .04, head: 0, twist: .7, fx: .2, fy: 1.1, fz: -.5, bx: -.5, by: 1.16, bz: .4, eye: .9, brow: .2, ffx: .26, fbx: -.34, sq: .97 },
  FBs: { hy: .58, hx: .16, lean: .26, head: 0, twist: -.8, fx: .3, fy: .9, fz: -.4, bx: 1.2, by: 1.24, bz: .06, eye: 1.1, brow: -.2, ffx: .46, fbx: -.4, sq: 1.03 },
  hush: { hy: .54, hx: -.06, lean: .2, head: .06, yaw: -.3, fx: .5, fy: 1.5, fz: .0, bx: .3, by: .96, bz: .5, twist: .2, eye: .6, brow: -.7, ffx: .2, fbx: -.24, flick: 1 }
});
const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; };
/* one of hers, and whatever card goes with it: both live in a group of their own that is cleared away with the rest */
const flock = (v, q) => q.S || (q.S = { d: {}, g: put(v, q, 'g', () => new THREE.Group()) });
const fleece = () => { const g = new THREE.Group(), m = toon(WOOL), n = 46; for (let i = 0; i < n; i++) { const y = 1 - i / n, a = i * 2.399, r = Math.sqrt(1 - y * y), b = solid(new THREE.IcosahedronGeometry(.2 + .035 * sin(i * 7.1), 1), m, .012); b.position.set(r * cos(a), y * .8, r * sin(a)); b.scale.set(1.15, .8, 1.15); g.add(b); } return g; };
const home = me => me.head.getWorldPosition(V()).add(V(0, .48, 0));
SCENES.cyclops = {
  D: {
    me: [[5, null], [22, 'lost1', 320, .65], [38, 'lost2', 300, .65], [60, 's2h', 320, .65]], foe: [[4, null], [60, 'fpin', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie } = c, two = s.more, mid = o.vx + d * lie[0], top = lie[1] * .8, mine = d > 0 ? 0 : PI, on = ease(span(T, 3, 8)) * (1 - ease(span(T, 46, 60))); A.x = (mid - d * 1.15 - f.vx) * on; q.stay = 64; B.z = .05 * on; B.fat = 1 + .16 * (1 - span(T, 4, 30));
      const S = flock(v, q), W = ewe(S, 'w', c.me), end = two ? 50 : 42, out = T > 12 && T < end + 12; c.me.bare = out ? 1 : 0; const h = home(c.me); let x = mid, y = top, z = .12, rz = 0, nod = .1, leg = 0, ry = mine + PI;
      if (T < 22) { const k = ease(span(T, 12, 22)); x = lerp(h.x, mid, k); y = lerp(h.y, top, k) + .5 * hump(T, 12, 22); leg = 1 - k; ry = mine + PI * k; } else if (T < end) { const n = two ? 3 : 2, k = span(T, 23, end - 2) * n, j = k % 1; y = top + (k < n ? .42 * sin(PI * j) : 0); leg = sin(PI * j) * .9; nod = .35; } else { const k = ease(span(T, end, end + 12)); x = lerp(mid, h.x, k); y = lerp(top, h.y, k) + .55 * hump(T, end, end + 12); leg = 1 - k; ry = mine + PI * (1 - k); }
      W.at({ on: out, x, y, z, ry, rz, nod, f: leg, b: -leg });
      c.at(4, () => { v.puff(mid, 14, 1.6); v.c.shake = max(v.c.shake, .5); v.cheer = 1.6; c.foe.v && (c.foe.v.sq = 4); }); const n = two ? 3 : 2; for (let i = 0; i <= n; i++) c.at(22.5 + i * (end - 25) / n, () => { v.puff(mid, 4, .7); v.chip('cone', mid, top + .1, WOOL, 2); v.c.shake = max(v.c.shake, .14); c.foe.v && (c.foe.v.sq = 2.4); }); } },
  M: {
    me: [[4, null], [60, 'FMs', 520, .6]], foe: [[4, null], [90, 'fspin', 520, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, ride = T < t1; q.ov = null; B.turn = ride ? -d * PI * 4 * span(T, 3, t1) : 0; B.y = ride ? .16 * hump(T, 2, t1) : 0; if (!s.more || c.mine) A.x = 0;
      c.at(1, () => { const x = o.vx - d * .35; v.star(x, 1.2, .2, 0xffe2a0); v.chip('spark', x, 1.2, 0x3fd0c0, 10, d); }); for (const t of [5, 8, 11, 14]) if (t < t1) c.at(t, () => v.puff(o.vx - d * .2, 3, .8));
      c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 15, 1.7); v.star(o.vx + d * .2, 1.3, 0, 0xffd9a0); v.c.shake = max(v.c.shake, .55); v.cheer = 2; }); },
    mine: (T, t1) => T < t1 + 6 ? ['FMs', 520, .6] : T < t1 + 26 ? ['lost2', 320, .65] : T < t1 + 36 ? ['idle', 240, .7] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 20 ? ['fheap', 420, .5] : null },
  B: {
    me: [[3, null], [12, 'FBs', 380, .7], [50, 'hush', 300, .65]], foe: [[8, 'fspin', 700, .5], [50, 'fpin', 420, .5]],
    play(v, c) { const { T, A, B, d, f, q, o, s, lie } = c, two = s.more, mid = o.vx + d * lie[0] * 1.1, mine = d > 0 ? 0 : PI, on = ease(span(T, 3, 8)) * (1 - ease(span(T, 14, 46))); q.stay = 64; if (c.mine) A.x = (o.vx + d * lie[0] * .6 - d * 1.75 - f.vx) * on;
      B.turn = -d * PI * 2 * ease(span(T, 0, 9)); B.y = .2 * hump(T, 0, 9); q.ov = T > 15 && T < 46 ? tip(-T * .42) : null;
      const G = put(v, q, 'fl', fleece), k = span(T, 7, 14), go = ease(span(T, 48, 60)), br = 1 + .05 * sin(T * .17) * span(T, 16, 22); G.visible = k > 0 && go < 1; G.position.set(mid - d * go * 1.6, (1 - k * k) * 2.6 + .02 + go * .9, .06 + go * .5); G.rotation.z = d * ((1 - k) * .5 + go * 1.4); const w = .52 + lie[0] * .52, sq = T > 14 ? 1 - .3 * hump(T, 14, 20) : 1; G.scale.set(w * (1 - go * .6), (lie[1] * .5 + .26) * sq * br * (1 - go * .5), .62 * (1 - go * .6));
      const S = flock(v, q), top = (lie[1] * .5 + .26) * .8 * br + .12; if (two) { const W = ewe(S, 'w', c.me), h = home(c.me), out = T > 18 && T < 58, a = ease(span(T, 18, 27)), b = ease(span(T, 47, 58)), u = a * (1 - b); c.me.bare = out ? 1 : 0; W.at({ on: out, x: lerp(h.x, mid, u), y: lerp(h.y, top - .1, u) + .5 * (hump(T, 18, 27) + hump(T, 47, 58)), z: .1 * u, ry: mine + PI * u, nod: -.5 * u, f: 1.3 * u, b: -1.3 * u }); }
      for (let i = 0; i < 2; i++) { const Z = sign(S, 'z' + i, 'Z', '#9fe3da'), p = ((T - 20 - i * 9) % 19) / 19; Z.visible = T > 20 + i * 9 && T < 47 && p > 0; if (Z.visible) { Z.position.set(mid + d * (.35 - p * .3), top + .35 + p * .7, .4); Z.scale.setScalar(.2 + .26 * p); Z.rotation.z = sin(p * 6) * .3; Z.material.opacity = 1 - p * p; } }
      c.at(14, () => { v.puff(mid, 14, 1.5); v.chip('cone', mid, .6, WOOL, 8); v.c.shake = max(v.c.shake, .34); v.cheer = 1.6; c.foe.v && (c.foe.v.sq = 3); }); } }
};
