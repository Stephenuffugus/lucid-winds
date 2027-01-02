/* Paul Bunyan's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, Ask The Beaver: he whistles for a colleague, who is small, quick and very good with wood. That is one notch, and he does not charge for it.
   Forward, Log Drive: he stands them on a log and walks it down to the mill. The mill is the boards.
   Back, Plant Another One: he takes one down, so he puts one back. Hole, rival, soil, a drop of water. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import './poses-bunyan.js';
import { SCENES } from './finishshow.js';
import { toon, solid, ball } from './rigs.js';
const { sin, cos, PI, abs, max, min } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b)), pop = k => k <= 0 ? .001 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const run = (k, s = 1) => ({ ffx: .04 - cos(k) * .4 * s, ffy: .04 + max(0, sin(k)) * .24 * s, fbx: .02 + cos(k) * .4 * s, fby: .04 + max(0, -sin(k)) * .24 * s });

Object.assign(POSES.jack, {
  /* down: a flat hand on top of the head, as you would put a post in */
  FDw: { hy: .92, lean: -.14, hx: -.1, twist: .6, fx: .2, fy: 2.16, fz: -.1, bx: .1, by: 1.0, bz: .3, ra: -.72, head: .0, ffx: .3, fbx: -.34, eye: 1.2, sq: 1.04 }, FDs: { hy: .66, lean: .66, hx: .24, twist: .5, fx: .98, fy: .84, fz: 0, bx: -.04, by: .9, bz: .3, ra: -.7, head: -.44, ffx: .6, fbx: -.5, eye: .5, sq: .95 },
  /* two fingers and a whistle, and then he points it out */
  jwhist: { hy: .84, lean: -.12, hx: -.06, twist: .3, fx: .34, fy: 1.66, fz: -.02, bx: .2, by: 1.0, bz: .26, ra: -.66, head: .16, eye: .15, brow: .9, br: .5 }, jpoint: { hy: .74, lean: .36, hx: 0, twist: .4, fx: .82, fy: .92, fz: -.1, bx: .1, by: .96, bz: .28, ra: -.68, head: .1, eye: 1.2, brow: .8 }, jproud: { hy: .88, lean: -.14, hx: -.02, twist: -.1, fx: .2, fy: 1.04, fz: -.26, bx: .34, by: 1.0, bz: .2, ra: -.66, head: .08, eye: .6, brow: .6, jaw: .4 },
  /* forward: both hands on the haft, and a good push */
  FMw: { lean: -.02, hy: .76, hx: -.18, twist: .2, bx: .12, by: 1.16, bz: .1, ra: -1.5, rod: .6, gp: 1, ffx: .3, fbx: -.44 }, FMs: { lean: .5, hx: .28, hy: .78, twist: 0, bx: .86, by: 1.18, bz: 0, ra: -1.45, rod: .6, gp: 1, head: -.3, ffx: .62, fbx: -.56, sq: 1.03, eye: .5 },
  jwave: { hy: .88, lean: -.02, hx: -.02, twist: .2, fx: .62, fy: 1.9, fz: -.16, bx: .28, by: 1.02, bz: .24, ra: -.66, head: -.02, eye: 1.2, jaw: .5, brow: .8 },
  /* back: an open hand, upwards, and there is room for a tree */
  FBw: { hy: .68, lean: .4, hx: -.1, twist: .6, fx: .2, fy: .7, fz: -.1, bx: -.04, by: .96, bz: .3, ra: -.72, head: -.2, ffx: .34, fbx: -.4 }, FBs: { hy: .92, lean: -.06, hx: .2, twist: -.2, fx: .9, fy: 1.74, fz: 0, bx: .1, by: 1.1, bz: .3, ra: -.72, head: -.1, ffx: .54, fbx: -.42, sq: 1.05, eye: .5 },
  jpat: { hy: .6, lean: .72, hx: .1, twist: .1, fx: .8, fy: .5, fz: -.06, bx: .1, by: .9, bz: .3, ra: -.7, head: -.34, ffx: .46, fbx: -.4, eye: .8, brow: .5 }, jpour: { hy: .86, lean: .16, hx: .04, twist: .5, fx: .84, fy: 1.9, fz: .1, bx: .08, by: 1.0, bz: .28, ra: -.66, head: -.04, ffx: .4, fbx: -.34, eye: .7, brow: .5, jaw: .2 }
});

const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; }, add = (g, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };
const hand = (r, i) => { const a = r.P && r.P.arms && r.P.arms[i]; return a && a.t ? r.body.localToWorld(V(a.t[0] + a.f[0] * .13, a.t[1] + a.f[1] * .13, a.t[2])) : null; }, blob = (r, c, x, y, z, sx, sy, sz, o = .012) => { const m = ball(r, toon(c), x, y, z, o); m.scale.set(sx, sy, sz); return m; };
const crown = foe => { const h = foe.head.getWorldPosition(V()); let y = h.y + .2; try { const m = foe.marks()[0]; y = m[1] + m[2] * .95; } catch (_) {} return V(h.x, y, h.z); };

/* a beaver, all business. He looks along +x */
const FUR = 0x8a5230, beaver = () => { const g = new THREE.Group(), b = g.b = new THREE.Group(); g.add(b); b.add(blob(.25, FUR, -.06, .27, 0, 1.15, 1.05, .95, .016), blob(.17, 0xc08a5a, .04, .24, 0, 1.1, 1, 1, 0)); const H = g.h = new THREE.Group(); H.position.set(.2, .5, 0); H.add(blob(.18, FUR, 0, .03, 0, 1.05, .95, 1, .014), blob(.11, 0xc08a5a, .13, -.03, 0, 1, .8, 1.15, .01), blob(.04, 0x2b2430, .24, .02, 0, 1, .8, 1.2, 0)); for (const z of [1, -1]) H.add(blob(.05, FUR, -.06, .19, z * .12, 1, 1, .7, .01), blob(.038, 0xffffff, .12, .09, z * .1, 1, 1.2, .8, .006), blob(.02, 0x2b2430, .15, .09, z * .115, 1, 1.2, .8, 0), blob(.055, FUR, .1, -.24, z * .15, 1.5, .8, .9, .01)); g.teeth = add(H, solid(new THREE.BoxGeometry(.04, .1, .1), toon(0xfff3d6), .008), .19, -.13); b.add(H);
  const T = g.t = new THREE.Group(); T.add(blob(.2, 0x4a3328, -.24, 0, 0, 1.45, .2, .85, .014)); T.position.set(-.28, .12, 0); g.add(T); for (const z of [1, -1]) g.add(blob(.08, 0x4a3328, .02, .05, z * .15, 1.5, .6, .9, .01)); return g; };
/* a log lying across, to roll: bark, rings at both ends, knots and one twig that has not noticed yet */
const R = .36, log = () => { const g = new THREE.Group(), w = 1.7; g.add(solid(new THREE.CylinderGeometry(R, R, w, 20).rotateX(PI / 2), toon(0x7b5636), .02)); for (const z of [1, -1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(R * .9, 24), toon(0xe9bf80)); e.position.z = z * (w / 2 + .012); if (z < 0) e.rotation.y = PI; g.add(e); for (const r of [.24, .14]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, .016, 6, 24), toon(0xa8743c)); t.position.z = z * (w / 2 + .014); g.add(t); } } for (const [a, z] of [[.4, .5], [2.3, -.4], [4.2, .2], [5.4, -.6]]) { const k = add(g, solid(new THREE.CylinderGeometry(.06, .08, .1, 9), toon(0x8d6643), .01), cos(a) * R, sin(a) * R, z); k.rotation.z = a - PI / 2; } g.add(blob(.1, 0x83ba4a, cos(1.4) * (R + .1), sin(1.4) * (R + .1), .74, 1, 1.5, .4)); return g; };
const mound = () => { const g = new THREE.Group(); for (let i = 0; i < 13; i++) { const a = i / 13 * PI * 2, r = .5 + .08 * sin(i * 5); g.add(blob(.24 + .05 * sin(i * 3.1), i % 3 ? 0x6a432a : 0x7d5234, cos(a) * r, .08, sin(a) * r * .8, 1.1, .8, 1, .014)); } g.add(blob(.5, 0x5a3722, 0, .02, 0, 1.1, .5, .9, 0)); return g; };
const can = () => { const g = new THREE.Group(), m = toon(0x62aee2), k = toon(0xf2b632); g.add(solid(new THREE.CylinderGeometry(.17, .2, .32, 18), m, .014)); const s = add(g, solid(new THREE.CylinderGeometry(.035, .05, .42, 10), m, .01), .3, .06); s.rotation.z = -.95; const r = add(g, solid(new THREE.CylinderGeometry(.1, .05, .07, 14), k, .01), .48, .19); r.rotation.z = -.95; const h = add(g, solid(new THREE.TorusGeometry(.15, .028, 8, 18, PI), k, .008), -.02, .15); h.rotation.z = .2; return g; };
const sapling = () => { const g = new THREE.Group(); add(g, solid(new THREE.CylinderGeometry(.022, .034, .34, 8), toon(0x7b5636), .008), 0, .17); [[.17, .24, .28], [.13, .38, .24], [.085, .51, .2]].forEach(([r, y, h], i) => add(g, solid(new THREE.ConeGeometry(r, h, 12), toon(i % 2 ? 0x83ba4a : 0x5d9a3c), .012), 0, y)); return g; };

SCENES.bunyan = {
  /* the expert comes in from behind him, sees to it, and goes home. With practice he brings the wife, and she has the tail */
  D: {
    me: [[4, null], [15, 'jwhist', 460, .65], [32, 'jpoint', 340, .7], [70, 'jproud', 300, .65]], foe: [[4, null], [64, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie } = c, two = s.more, mid = o.vx + d * lie[0], top = lie[1], on = ease(span(T, 3, 10)) * (1 - ease(span(T, two ? 54 : 34, two ? 64 : 44))); A.x = (mid - d * 1.95 - f.vx) * on; A.z = -.42 * on; B.z = -.06 * on; q.stay = two ? 72 : 56;
      const b = put(v, q, 'bv', beaver), inn = ease(span(T, 7, 15)), bye = two ? span(T, 53, 68) : span(T, 31, 48), gn = T > 15 && T < 30 ? 1 : 0, go = bye > 0, k = T * 1.5; b.visible = T > 7 && bye < 1; b.position.set(lerp(mid - d * 3, mid - d * .98, inn) - d * 3.4 * bye ** 1.3, .1 * abs(sin(k)) * (inn < 1 || go ? 1 : 0), lerp(.5, .3, inn)); b.rotation.y = (d > 0 ? 0 : PI) + (go ? PI * ease(bye * 6) : -d * .3 * inn); b.scale.setScalar(1.15); b.h.rotation.z = gn ? -.25 + .3 * sin(T * 2.6) : T >= 30 && !go ? .25 : 0; b.h.position.x = .2 + (gn ? .07 * sin(T * 2.6 + 1) : 0); b.b.rotation.z = gn ? -.1 : 0; b.t.rotation.z = -.3 * abs(sin(T * .9)); b.teeth.scale.y = gn ? 1.4 : 1;
      if (gn && (q.ch = (q.ch || 0) + c.k) > 2.6) { q.ch = 0; v.chip('cone', mid - d * .5, top * .7, 0xe9bf80, 3, -d); } B.y = gn ? .025 * sin(T * 2.6) : 0;
      c.at(18, () => { c.foe.v && (c.foe.v.sq = 3); v.cheer = max(v.cheer, 1); }); c.at(29, () => { v.chip('cone', mid, top + .2, 0xe9bf80, 9); v.c.shake = max(v.c.shake, .16); });
      if (two) { const w = put(v, q, 'bw', beaver), i2 = ease(span(T, 24, 33)), up = ease(span(T, 32, 36)) * (1 - ease(span(T, 41, 46))), slap = span(T, 36, 38.5); w.visible = T > 24 && bye < 1; w.position.set(lerp(mid + d * 3.4, mid + d * .95, i2) + d * 3.2 * bye ** 1.3, .1 * abs(sin(k + 1)) * (i2 < 1 || go ? 1 : 0) + .5 * hump(T, 32, 38.5), .28); w.rotation.y = (d > 0 ? 0 : PI) + (go || T < 32 ? (T < 32 ? PI : 0) : 0); w.scale.setScalar(1.05); w.t.rotation.z = -1.5 * up + 1.75 * slap * up; w.t.scale.setScalar(1 + .7 * up); w.h.rotation.z = .2 * up; w.h.rotation.y = 0;
        c.at(38, () => { v.puff(mid, 9, 1.2); v.star(mid + d * .2, top * .6, -.3, 0xffe9b0); v.c.shake = max(v.c.shake, .42); v.cheer = 2; c.foe.v && (c.foe.v.sq = 5); }); }
    } },
  /* log rolling is mostly footwork. Nobody has told them that it is */
  M: {
    me: [[4, null], [90, 'FMs', 420, .7]], foe: [[4, null], [90, 'fspin', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, on = ease(span(T, 3, 8)), off = ease(span(T, t1 + 8, t1 + 16)), k = T * .8, ride = on * (1 - span(T, t1, t1 + 5)); q.ov = T > 4 && T < t1 ? { ...run(k), y: .04 * abs(sin(k)) } : null; q.fov = T > 4 && T < t1 ? run(-T * 1.5, .8) : null; q.stay = t1 + 36;
      if (c.mine) A.x = (o.vx - d * (o.def.rig === 'bird' ? 2.15 : 1.8) - f.vx) * on * (1 - off); B.y = (2 * R - .04) * ride + .05 * abs(sin(T * 1.5)) * ride; B.tip = T < t1 ? .3 * sin(T * .45) * on : 0;
      if (T < t1 && T > 6 && (q.dust = (q.dust || 0) + c.k) > 4) { q.dust = 0; v.puff(o.vx - d * .4, 3, .8); }
      if (T < t1) q.lx = o.vx; const L = put(v, q, 'log', log), u = T - t1, x = u < 0 ? o.vx : (q.lx ?? o.vx) - d * (.5 + 2.6 * (1 - Math.exp(-max(0, u) / 15))), go = ease(span(u, 24, 34)); if (q.px === undefined) q.px = x; q.roll = (q.roll || 0) - (x - q.px) / R; q.px = x; L.visible = T > 2 && go < 1; L.position.set(x, R * max(.01, pop(span(T, 2, 7))) + .3 * hump(u, 0, 9), .08 + .5 * ease(span(u, 2, 16))); L.rotation.z = q.roll; L.scale.setScalar(max(.01, pop(span(T, 2, 7)) * (1 - go)));
      c.at(6, () => v.puff(o.vx, 6, .9)); c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 15, 1.7); v.chip('cone', o.vx - d * .2, .6, 0x7b5636, 10, -d); v.star(o.vx + d * .2, 1.3, 0, 0xffffff); v.c.shake = max(v.c.shake, .6); v.cheer = 2; }); },
    mine: (T, t1) => T >= t1 + 9 && T < t1 + 32 ? ['jwave', 360, .6] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 22 ? ['fheap', 420, .5] : null
  },
  /* in to the knees, pat pat, and a drop to drink. He is a good way off before it takes */
  B: {
    me: [[3, null], [12, 'jpat', 460, .7], [30, 'jpour', 420, .65], [46, 'jproud', 300, .65]], foe: [[40, 'fspin', 700, .5], [46, null]],
    play(v, c) { const { T, A, B, d, f, q, o, lie } = c, bird = o.def.rig === 'bird', x = o.vx, on = ease(span(T, 3, 8)) * (1 - ease(span(T, 27, 39))), k = T * .7, deep = ease(span(T, 6, 10)) * (1 - ease(span(T, 40, 45))), pat = T > 10 && T < 15 ? abs(sin((T - 10) * 1.3)) : 0; q.stay = 62; if (c.mine) { A.x = (x - d * 1.5 - f.vx) * on; A.z = -.1 * on; }
      B.turn = -d * PI * 2 * ease(span(T, 0, 8)); B.y = .5 * hump(T, 0, 8) - (bird ? .34 : .62) * deep - .05 * pat; B.tip = (T > 24 ? .09 * sin(T * .5) : 0) * deep; q.ov = T > 9 && T < 13 ? { fy: .5 + .3 * abs(cos((T - 9) * 1.2)) } : T > 28 && T < 39 ? run(-k) : T >= 39 ? { jaw: .4 + .2 * sin(T * .5) } : null;
      const M = put(v, q, 'mound', mound), m = pop(span(T, 5, 10)) * (1 - ease(span(T, 50, 60))); M.visible = m > .02; M.position.set(x, 0, .04); M.scale.set(max(.01, m) * 1.05, max(.01, m) * (1 - .25 * pat), max(.01, m)); const h = crown(c.foe);
      const S = put(v, q, 'sap', sapling), gr = pop(span(T, 21, 30)) * (1 - span(T, 41, 45)); S.visible = gr > .01; S.position.set(h.x, h.y - .06, h.z); S.scale.setScalar(max(.01, gr) * 1.5); S.rotation.z = .12 * sin(T * .5);
      const K = put(v, q, 'can', can), P = hand(c.me, 0), use = span(T, 11, 14) * (1 - span(T, 26, 30)); K.visible = !!P && c.mine && use > 0; if (P) { K.position.set(P.x + d * .1, P.y - .18, P.z + .05); K.rotation.set(0, d > 0 ? 0 : PI, -.75 * ease(span(T, 13, 16))); K.scale.setScalar(max(.01, use) * 1.25); }
      const W = put(v, q, 'rain', () => { const g = new THREE.Group(); for (let i = 0; i < 9; i++) g.add(blob(.045, 0x7fd0f2, 0, 0, 0, 1, 1.5, 1, .006)); return g; }); W.visible = T > 15 && T < 25; if (W.visible && P) W.children.forEach((e, i) => { const u = (T * .12 + i / 9) % 1, a = P.x + d * .72, y = P.y - .05; e.position.set(lerp(a, h.x + .1 * sin(i * 4), min(1, u * 1.3)), y - (y - h.y) * u * u, P.z * (1 - u) + .12 * sin(i * 7)); });
      c.at(8.5, () => { v.puff(x, 9, 1.3, 0x9a6b45); v.chip('cone', x, .2, 0x6a432a, 8); v.c.shake = max(v.c.shake, .34); c.foe.v && (c.foe.v.sq = 4); }); c.at(28, () => { v.chip('cone', h.x, h.y + .5, 0x83ba4a, 6); v.cheer = max(v.cheer, 1.6); }); c.at(42, () => { v.puff(x, 8, 1.2, 0x9a6b45); v.c.shake = max(v.c.shake, .2); });
    } }
};
