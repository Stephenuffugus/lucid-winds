/* Rumpelstiltskin's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, Spun Up: you go round on the floor like a bobbin until you are wound in his thread. The second time he sits down on you for a rest.
   Forward, Downhill: he sits on your stomach and rides you to the boards like a sledge, with his beard for a whip.
   Back, Nobody In: a small front door comes down between you, with a card on it that says he is out. He is standing beside it. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import './poses-rumpel.js';
import { SCENES } from './finishshow.js'; import { slab } from './shows-rumpel.js';
import { toon, solid } from './rigs.js';
const { sin, cos, PI, abs, max, min } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b)), pop = k => k <= 0 ? .001 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
const GOLD = 0xffc02c, BERRY = 0xb81f42, WOOD = 0x6f4a2c, WOODL = 0xa9743f, CREAM = 0xfff1d0;
const patter = k => ({ ffx: .04 - cos(k) * .2, ffy: .03 + max(0, sin(k)) * .16, fbx: -.02 + cos(k) * .2, fby: .03 + max(0, -sin(k)) * .16 });

Object.assign(POSES.rumpel, {
  /* down: up on his toes, and both fists straight down */
  FDw: { y: .1, hx: -.08, hy: .58, lean: -.2, head: -.2, twist: .9, fx: .2, fy: 1.5, fz: -.16, bx: .04, by: 1.5, bz: .22, eye: 1.2, brow: -.8, jaw: .5, ffx: .2, fbx: -.24, sq: 1.08 }, FDs: { hx: .22, hy: .34, lean: .84, head: -.34, twist: .5, fx: .78, fy: .44, fz: -.14, bx: .7, by: .42, bz: .2, eye: .4, brow: -1, jaw: .9, ffx: .34, fbx: -.34, sq: .9 },
  /* forward: coiled up small, then all of him at once */
  FMw: { hx: -.24, hy: .34, lean: .5, head: .2, twist: 1.1, fx: -.16, fy: .6, fz: -.2, bx: -.4, by: .64, bz: .26, eye: 1, brow: -.9, jaw: .2, ffx: .08, fbx: -.36, sq: .86 }, FMs: { y: .12, hx: .34, hy: .5, lean: .9, head: -.5, twist: .4, fx: .96, fy: .84, fz: -.2, bx: .9, by: .74, bz: .24, eye: .4, brow: -1, jaw: 1, ffx: -.06, ffy: .2, fbx: -.5, fby: .1, sq: 1.06 },
  /* back: turned half away, and the flat of the back hand as he goes */
  FBw: { hx: -.12, hy: .46, lean: -.04, head: -.1, twist: 1.6, fx: .1, fy: .8, fz: -.2, bx: -.56, by: 1.06, bz: .2, eye: .8, brow: -.5, jaw: .2, ffx: .2, fbx: -.28, sq: .96 }, FBs: { hx: .2, hy: .48, lean: .3, head: -.2, twist: -.5, fx: .1, fy: .7, fz: -.2, bx: .98, by: 1.08, bz: .06, eye: .3, brow: -1, jaw: .8, ffx: .34, fbx: -.34, sq: 1.04 },
  rreel: { hx: .02, hy: .46, lean: .1, head: -.1, twist: .6, fx: .5, fy: .9, fz: -.08, bx: .36, by: .86, bz: .16, eye: .7, brow: -.3, jaw: .3, ffx: .26, fbx: -.26 }, rtug: { hx: -.2, hy: .42, lean: -.3, head: .1, twist: .8, fx: .2, fy: 1.1, fz: -.08, bx: .0, by: 1.0, bz: .2, eye: .2, brow: -1, jaw: .7, ffx: .36, fbx: -.24 },
  rsit: { hx: 0, hy: .2, lean: -.1, head: .04, twist: .8, fx: .3, fy: .5, fz: -.1, bx: -.3, by: .5, bz: .3, eye: .2, brow: .5, jaw: .3, ffx: .42, ffy: .04, fbx: .38, fby: .02, sq: .95 }, rride: { hx: -.04, hy: .22, lean: .2, head: -.24, twist: .6, fx: .5, fy: .74, fz: -.16, bx: -.3, by: 1.4, bz: .2, eye: 1.2, brow: .2, jaw: 1, ffx: .44, ffy: .1, fbx: .4, fby: .06 },
  rout: { hx: -.08, hy: .5, lean: -.14, head: -.1, yaw: .5, twist: 1.3, fx: .1, fy: .74, bx: -.34, by: .7, bz: .26, eye: .25, brow: .7, jaw: .1, ffx: .2, fbx: -.22 }, rspill: { y: .06, hx: -.16, hy: .5, lean: -.44, head: -.1, twist: .9, fx: .4, fy: 1.5, bx: -.4, by: 1.5, bz: .2, eye: 1.4, brow: .4, jaw: 1, ffx: .5, ffy: .2, fbx: .1 }
});
const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; }, add = (g, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };
const wound = () => { const g = new THREE.Group(); g.r = []; for (let i = 0; i < 13; i++) { const m = solid(new THREE.TorusGeometry(1, .05, 7, 30).rotateY(PI / 2), toon(GOLD, { emissive: 0x8a5206, emissiveIntensity: .35 }), 0); m.rotation.z = .16 * sin(i * 2.6); m.rotation.y = .12 * cos(i * 1.9); g.add(m); g.r.push(m); } return g; };
const line = () => solid(new THREE.CylinderGeometry(.024, .024, 1, 6), toon(GOLD), 0), UP = new THREE.Vector3(0, 1, 0), A3 = new THREE.Vector3(), B3 = new THREE.Vector3(), tie = (m, a, b) => { m.position.copy(a).add(b).multiplyScalar(.5); B3.copy(b).sub(a); m.scale.set(1, max(.01, B3.length()), 1); m.quaternion.setFromUnitVectors(UP, B3.normalize()); };
/* the front door of somebody small: a round top, a letter box at knee height, a step, and the card on a nail */
const door = () => { const g = new THREE.Group(), sh = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h - w); s.absarc(0, h - w, w, 0, PI, false); return s; }, ex = (s, d, c) => solid(new THREE.ExtrudeGeometry(s, { depth: d, bevelThickness: .015, bevelSize: .015, bevelSegments: 2 }), toon(c), .014); add(g, ex(sh(.56, 1.66), .12, WOODL), 0, 0, -.1); add(g, ex(sh(.44, 1.52), .1, BERRY), 0, .03, -.02); for (const x of [-.22, 0, .22]) add(g, new THREE.Mesh(new THREE.BoxGeometry(.014, 1.16, .012), toon(0x6e1030)), x, .66, .1); add(g, solid(new THREE.SphereGeometry(.05, 12, 10), toon(GOLD), .01), .32, .72, .12); add(g, solid(new THREE.BoxGeometry(1.3, .1, .36), toon(0xb8a890), .014), 0, .05, .06); const c = g.card = add(g, new THREE.Group(), 0, 1.3, .15); add(c, slab(['OUT'], .62, .3, CREAM, '#451230'), 0, -.17, 0); add(c, solid(new THREE.SphereGeometry(.03, 8, 6), toon(WOOD), .006)); return g; };

SCENES.rumpel = {
  D: {
    me: [[4, null], [26, 'rreel', 420, .65], [33, 'rtug', 700, .5], [42, 'rreel', 420, .6], [66, 'rsit', 420, .55]], foe: [[4, null], [70, 'fpin', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie, me } = c, two = s.more, end = two ? 50 : 32, r = lie[1] * .55 + .05, mid = o.vx + d * lie[0], on = ease(span(T, 3, 9)) * (1 - ease(span(T, end, end + 9))), go = ease(span(T, two ? 54 : 36, two ? 62 : 46)), sit = two ? ease(span(T, 33, 38)) * (1 - ease(span(T, 48, 54))) : 0, spin = PI * 6 * ease(span(T, 6, 27)) ** 1.1;
      A.x = (lerp(mid - d * 1.5, mid - d * .1, sit) - f.vx) * on; A.z = .1 * on; A.y = (r * 2 + .02) * sit + (two ? .5 * hump(T, 33, 39) : 0); q.stay = 66; q.ov = T > 8 && T < 26 ? { fx: .5 + .12 * cos(T * 1.3), fy: .9 + .14 * sin(T * 1.3), bx: .38 - .12 * cos(T * 1.3), by: .86 - .14 * sin(T * 1.3) } : null;
      /* they turn about their own middle */ const a = T < 29 ? spin * d : 0; B.turn = a; B.x = (1 - cos(a)) * d * lie[0]; B.z = sin(a) * d * lie[0] * (d > 0 ? 1 : 1); B.y = .06 * hump(T, 6, 27); B.fat = 1 - .08 * ease(span(T, 10, 28)); const g = put(v, q, 'wound', wound); g.position.set(mid, r + .02 + B.y, 0); g.rotation.y = a;
      g.r.forEach((m, i) => { const k = span(T, 7 + i * 1.5, 10 + i * 1.5), w = r * (1.06 + .1 * sin(i * 1.3)); m.visible = k > 0 && go < 1; m.position.set((i - 6) * .1 * (lie[0] + .25), -go * r * .8, 0); m.scale.set(1, w * (1 - go * .8) * lerp(1.6, 1, pop(k)), w * (1 + go * .3)); });
      const h = put(v, q, 'line', line); h.visible = T > 7 && T < 33; if (h.visible) tie(h, me.hand ? me.hand.getWorldPosition(A3) : A3.set(f.vx + d * .4, .6, .1), new THREE.Vector3(mid - d * .2 * cos(a), r * 1.6, r));
      for (const t of [9, 15, 21, 27]) c.at(t, () => { v.puff(mid, 4, .8); }); c.at(28, () => { v.c.shake = max(v.c.shake, .25); v.cheer = 1.6; c.foe.v && (c.foe.v.sq = 3); }); if (two) c.at(39, () => { v.puff(mid, 9, 1.1); v.c.shake = max(v.c.shake, .34); c.foe.press = 1; c.me.v && (c.me.v.sq = -4); c.foe.v && (c.foe.v.sq = 5); v.cheer = 2; });
    } },
  M: {
    me: [[4, null], [90, 'rride', 420, .6]], foe: [[4, null], [90, 'fdrag', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q, lie } = c, t1 = 7 + s.n, k = T * .8, on = ease(span(T, 2, 7)), fly = span(T, t1, t1 + 11), off = ease(span(T, t1 + 12, t1 + 21)); q.ov = T > 5 && T < t1 ? { by: 1.3 + .3 * sin(k), bx: -.2 + .2 * cos(k), tx: -.5 + .5 * sin(k), ty: 1.2 + .5 * cos(k), lean: .16 + .12 * sin(k) } : null; q.stay = t1 + 20;
      const seat = lie[1] * 1.1; if (c.mine) { A.x = (o.vx + d * lie[0] * .8 - d * 1.9 * ease(fly) - f.vx) * on * (1 - off); A.y = T < t1 ? seat * on + .3 * hump(T, 2, 7) + .05 * abs(sin(T * .7)) : lerp(seat, 0, fly) + .7 * hump(T, t1, t1 + 11); A.tip = T >= t1 ? d * .5 * hump(T, t1, t1 + 11) : 0; } B.y = .03 * abs(sin(T * .9)) * on; B.tip = T < t1 ? .05 * sin(T * .7) : 0;
      for (const t of [6, 9, 12, 15, 18]) if (t < t1) c.at(t, () => v.puff(o.vx - d * .1, 4, .8)); c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 16, 1.7); v.star(o.vx + d * .2, 1.1, 0, GOLD); v.c.shake = max(v.c.shake, .6); v.cheer = 2; }); c.at(t1 + 11, () => { v.puff(f.vx, 6, 1); c.me.v && (c.me.v.sq = -4); }); },
    mine: (T, t1) => T >= t1 && T < t1 + 12 ? ['rspill', 560, .5] : T >= t1 + 12 && T < t1 + 26 ? ['rout', 340, .6] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 22 ? ['fheap', 420, .5] : null
  },
  B: {
    me: [[3, null], [13, 'FBs', 380, .7], [50, 'rout', 320, .6]], foe: [[8, 'fspin', 700, .5], [44, 'fsat', 420, .5], [50, null]],
    play(v, c) { const { T, A, B, d, f, q, o, lie } = c, on = ease(span(T, 3, 8)) * (1 - ease(span(T, 14, 32))), at = 15, go = ease(span(T, 46, 56)); q.stay = 58; if (c.mine) { A.x = (o.vx + d * lie[0] * .62 - d * 1.5 - f.vx) * on; A.z = .1 * on; }
      B.turn = -d * PI * 2 * ease(span(T, 0, 9)); B.y = .2 * hump(T, 0, 9); q.ov = T > 15 && T < 32 ? patter(-T * .9) : null; if (T >= at && q.at === undefined) q.at = o.vx - d * .55;
      const D = put(v, q, 'door', door), k = span(T, at - 6, at); D.visible = k > 0 && go < 1; D.position.set(q.at ?? o.vx - d * .55, (1 - k * k) * 3.4 - go * 2, -.1); D.rotation.set(0, -d * .5, .05 * sin((T - at) * 1.2) * (1 - span(T, at, at + 9)) * (T > at ? 1 : 0)); D.scale.y = 1 - .14 * hump(T, at, at + 5); D.card.rotation.z = T > at ? .5 * sin((T - at) * .5) * max(0, 1 - (T - at) / 26) : 0;
      c.at(1, () => v.puff(o.vx, 4, .7)); c.at(at, () => { v.puff(q.at, 12, 1.3); v.c.shake = max(v.c.shake, .34); v.cheer = 1.7; c.foe.v && (c.foe.v.sq = 2.5); }); }
  }
};
