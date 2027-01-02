/* Robin Hood's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, A Job Offer: the ballads say he hires whoever he fights. He shows them the contract, and his other hand is in their pocket.
   Forward, Free Ride: one glove arrow in the middle of them, and he comes along for the trip.
   Back, What Goes Up: he shoots one straight up and strolls off. It comes down. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import { GLOVE, PLUM, GREEN } from './poses-robin.js';
import { SCENES } from './finishshow.js';
import { toon, ball, solid } from './rigs.js';
const { sin, cos, PI, abs, max, min, sign } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b)), pop = k => k <= 0 ? .001 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const draw = { bf: 1, gl: 1 }, stave = { bw: 1 }, GOLD = 0xf2bd3a, ASH = 0xe2c48c, CREAM = 0xf6efe0, INK = 0x4a3a52;

Object.assign(POSES.hood, {
  /* down: the bow comes over the top and lies them flat, quite gently for a bow */
  FDw: { ...stave, ba: 2.2, lean: -.18, hx: -.1, hy: 1.06, twist: .3, bx: -.06, by: 2.04, bz: .12, fx: .14, fy: 2.06, head: .04, ffx: .3, fbx: -.36, eye: 1.3, brow: .6, sq: 1.02 }, FDs: { ...stave, ba: -.5, lean: .66, hx: .22, hy: .76, twist: -.3, bx: .5, by: 1.06, bz: .04, fx: .4, fy: 1.1, head: -.5, ffx: .6, fbx: -.5, brow: .3, sq: .96 },
  rread: { hy: .52, lean: .42, hx: 0, twist: -.3, fx: .5, fy: 1.24, fz: -.1, bx: .5, by: .62, bz: .2, head: -.12, ffx: .38, fbx: -.36, brow: 1.2, eye: 1.1, jaw: .5 },
  rpick: { hy: .5, lean: .56, hx: .06, twist: -.6, fx: .46, fy: 1.28, fz: -.1, bx: .84, by: .4, bz: .22, head: .06, yaw: .5, ffx: .38, fbx: -.36, brow: 1.5, eye: 1.3, jaw: .1 },
  rcoin: { hy: .58, lean: .06, hx: -.06, twist: .1, fx: .5, fy: 1.1, fz: -.1, bx: .24, by: 1.86, bz: .24, head: .16, ffx: .38, fbx: -.36, brow: 1.2, eye: 1.1, jaw: .6 },
  rseal: { hy: .6, lean: -.1, hx: -.06, twist: .6, fx: .3, fy: 1.1, fz: -.1, bx: -.1, by: 1.96, bz: .24, head: .0, ffx: .38, fbx: -.36, brow: 1, eye: 1.3, jaw: .4 }, rbonk: { hy: .46, lean: .7, hx: .1, twist: -.5, fx: .3, fy: .9, fz: -.1, bx: .8, by: .6, bz: .16, head: -.4, ffx: .38, fbx: -.36, brow: .6, eye: .4, jaw: .7, sq: .96 },
  /* forward: drawn low, let go from as near as is polite, and then he gets on */
  FMw: { ...draw, gx: .6, gy: 1.36, hx: -.2, hy: .84, lean: -.18, twist: 1.0, fx: .64, fy: 1.38, bx: -.5, by: 1.4, bz: .2, head: .08, ffx: .5, fbx: -.56, eye: .6, brow: -.6, sq: .97 }, FMs: { ...draw, gx: 1.3, gy: 1.3, hx: .18, hy: .92, lean: .26, twist: .5, fx: .8, fy: 1.36, bx: -.6, by: 1.5, bz: .36, head: -.1, ffx: .56, fbx: -.56, eye: 1.2, jaw: .4, sq: 1.03 },
  rride: { hy: .7, lean: -.2, hx: -.06, twist: .5, fx: .72, fy: 1.5, fz: -.2, bx: -.66, by: 1.6, bz: .2, head: .04, ffx: .36, fbx: -.34, eye: 1.3, brow: 1.1, jaw: .9 }, rhop: { hy: .96, lean: .1, fx: .4, fy: 1.9, bx: -.2, by: 1.96, bz: .2, twist: .1, head: .06, ffx: .2, fbx: -.12, ffy: .2, fby: .28, jaw: .8, brow: 1, eye: 1.2 },
  /* back: a boot, then one for the ceiling, then nothing to do with him */
  FBw: { hy: .92, lean: -.2, hx: -.14, twist: .2, fx: .2, fy: 1.4, bx: -.06, by: 1.3, bz: .2, ffx: .3, ffy: .56, fbx: -.2, head: .0, eye: 1.2, brow: .4 }, FBs: { hy: .96, lean: -.42, hx: .12, twist: -.2, fx: .1, fy: 1.6, bx: -.4, by: 1.3, bz: .3, ffx: .98, ffy: .84, fbx: -.16, head: .2, jaw: .5, brow: .6, sq: 1.03 },
  rup: { bf: 1, gl: 0, hy: .88, lean: -.44, hx: -.1, twist: .5, fx: .2, fy: 2.24, fz: -.06, bx: -.16, by: 1.4, bz: .22, head: .5, yaw: 0, ffx: .34, fbx: -.44, eye: .6, brow: -.3 }, rlet: { bf: 1, gl: 0, hy: 1.02, lean: -.36, hx: -.06, twist: .5, fx: .2, fy: 2.3, fz: -.06, bx: -.34, by: 1.1, bz: .3, head: .6, ffx: .34, fbx: -.4, eye: 1.3, jaw: .5 },
  rstroll: { hy: 1.0, lean: -.2, hx: 0, twist: .1, fx: -.2, fy: 1.1, fz: .22, bx: -.3, by: 1.06, bz: .1, head: .2, eye: .8, brow: 1.2, jaw: .25 }, rlook: { hy: .98, lean: -.1, hx: -.02, twist: .2, fx: .3, fy: 1.8, fz: -.14, bx: -.1, by: 1.08, bz: .3, head: .1, ffx: .24, fbx: -.24, eye: 1.3, brow: 1.4, jaw: .4 }
});

const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; };
const hand = (r, i) => { const a = r.P && r.P.arms && r.P.arms[i]; return a && a.t ? r.body.localToWorld(V(a.t[0] + a.f[0] * .13, a.t[1] + a.f[1] * .13, a.t[2])) : null; };
let SOFT; const soft = () => { if (SOFT) return SOFT; const g = new THREE.SphereGeometry(1, 14, 10), A = g.attributes.position, f = v => sign(v) * abs(v) ** .3 * .5; for (let i = 0; i < A.count; i++) A.setXYZ(i, f(A.getX(i)), f(A.getY(i)), f(A.getZ(i))); g.computeVertexNormals(); return SOFT = g; };
const MATS = {}, clay = c => MATS[c] ||= toon(c, { roughness: .9 }), lump = (c, x, y, z, w, h, t, r = 0) => { const m = new THREE.Mesh(soft(), clay(c)); m.position.set(x, y, z); m.scale.set(w, h, t); m.rotation.z = r; m.castShadow = true; return m; };

/* the contract: two rolls, a sheet between them that lets itself down, six lines nobody has read, a line to sign on and a seal */
const paper = () => { const g = new THREE.Group(), S = g.sheet = new THREE.Group(); S.add(lump(CREAM, 0, -.34, 0, .52, .7, .03)); for (let i = 0; i < 6; i++) S.add(lump(INK, i % 3 === 2 ? -.06 : 0, -.1 - i * .062, .02, i % 3 === 2 ? .26 : .38, .022, .012)); S.add(lump(PLUM, .14, -.58, .024, .12, .12, .03)); g.add(S);
  g.sign = [0, 1, 2, 3, 4].map(i => { const m = lump(GREEN, -.18 + i * .055, -.55 + (i % 2) * .035, .026, .075, .022, .014, i % 2 ? -.9 : .9); S.add(m); return m; }); g.top = lump(0xe6d8b4, 0, 0, .01, .62, .085, .085); g.low = lump(0xe6d8b4, 0, -.68, .01, .6, .1, .1); g.add(g.top, g.low); return g; };
const coin = () => { const g = new THREE.Group(), c = solid(new THREE.CylinderGeometry(.115, .115, .035, 18), clay(GOLD), .012); c.rotation.x = PI / 2; g.add(c, lump(0xfff0b0, 0, 0, .02, .09, .09, .02, .78)); return g; };
/* the long arrow: a glove as big as a hat on one end, room for two feet on the rest */
const ride = (L, k) => { const g = new THREE.Group(), sh = solid(new THREE.CylinderGeometry(.045, .045, L, 9), clay(ASH), .012); sh.rotation.z = PI / 2; sh.position.x = -L / 2; g.add(sh); for (const s of [-1, 1]) { const f = lump(PLUM, -L + .16, s * .1, 0, .34, .15, .03, -s * .2); g.add(f); } const p = ball(.15 * k, clay(GLOVE), 0, 0, 0); p.scale.set(1.15, 1, .95); const th = ball(.062 * k, clay(GLOVE), -.02 * k, .11 * k, .09 * k), cf = solid(new THREE.CylinderGeometry(.088 * k, .1 * k, .08 * k, 12), clay(CREAM), .012); cf.rotation.z = PI / 2; cf.position.x = -.16 * k; g.add(p, th, cf); return g; };

SCENES.robin = {
  /* one hand holds it where they can read it. The other one is working */
  D: {
    me: [[4, null], [12, 'rread', 420, .7], [18, 'rpick', 420, .65], [29, 'rcoin', 420, .6], [35, 'rseal', 500, .6], [47, 'rbonk', 1100, .6], [60, 'rcoin', 320, .6]], foe: [[4, null], [60, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie, me } = c, two = s.more, end = two ? 53 : 34, bird = o.def.rig === 'bird', mid = o.vx + d * lie[0], on = ease(span(T, 3, 9)) * (1 - ease(span(T, end, end + 9)));
      A.x = (mid - d * .82 - f.vx) * on; A.z = -.34 * on; B.z = .1 * on; q.stay = 62; if (T > 6 && T < 12) q.ov = { jaw: .5 * abs(sin(T * .9)) }; else q.ov = null;
      const g = put(v, q, 'deal', paper), H = hand(me, 0), n = hand(me, 1), open = pop(span(T, 7, 12)), roll = two ? ease(span(T, 29, 33)) : ease(span(T, 27, 32)), k = open * (1 - roll), gone = two ? pop(1 - span(T, 50, 55)) : pop(1 - span(T, 32, 37)); g.visible = T > 5 && gone > .02; const held = two && T > 31 ? n || H : H; if (held) g.position.copy(held); g.position.z += .16; g.position.x += d * .1 * (1 - roll); g.position.y += .1;
      g.scale.setScalar(1.12 * max(.01, min(gone, pop(span(T, 5, 8))))); g.rotation.set(0, -.16 * d, two ? d * (T < 36 ? .5 * roll : -.5 * roll) * 1 : 0); g.sheet.scale.y = max(.02, k); g.sheet.visible = k > .04; g.low.position.y = -.68 * k - .06 * (1 - k);
      g.sign.forEach((m, i) => { m.visible = two && T > 20 + i * 1.6; });
      const K = put(v, q, 'coin', coin), fl = span(T, 28, 35); K.visible = T > 17 && fl < 1 && !!n; if (n) { K.position.copy(n); K.position.y += .16; if (fl > 0) { K.position.x = lerp(K.position.x, f.vx + A.x, fl); K.position.y = lerp(2.05, .95, fl) + .6 * sin(PI * fl); } K.position.z += .1; } K.rotation.y = T * .35; K.scale.setScalar(pop(span(T, 16, 20)) * 1.25);
      c.at(18, () => { v.star(mid, .6, .3, GOLD); v.chip('cone', mid, .6, GOLD, 4); }); c.at(7, () => v.puff(f.vx + A.x + d * .4, 2, .5));
      if (two) c.at(36.5, () => { v.puff(mid, 9, 1.1); v.star(mid, .7, .3, PLUM); v.chip('cone', mid, .8, CREAM, 8); v.c.shake = max(v.c.shake, .4); v.cheer = 2; c.foe.v && (c.foe.v.sq = 5); });
    } },
  /* they go to the boards on the front of it. He goes on the back */
  M: {
    me: [[3, null], [90, 'rride', 460, .65]], foe: [[4, null], [90, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q, me } = c, t1 = 7 + s.n, on = ease(span(T, 2, 7)), bird = o.def.rig === 'bird', off = ease(span(T, t1 + 2, t1 + 12)), up = bird ? .52 : .7, bob = .05 * sin(T * .5), fly = T < t1 ? 1 : 0; q.stay = t1 + 30; if (me.kit) me.kit.away = 2;
      if (c.mine) { A.x = (o.vx - d * 1.28 - f.vx) * on * (1 - off); A.y = T < t1 ? (up - .02 + bob) * on + .1 * hump(T, 1, 8) : (up + .03) * (1 - span(T, t1 + 2, t1 + 10) ** 2) + .2 * hump(T, t1, t1 + 10); A.tip = T < t1 ? -d * .1 * on : d * .25 * hump(T, t1, t1 + 6); A.flip = 0; }
      B.y = (bird ? .4 : .26) * on * (1 - span(T, t1, t1 + 6)) + bob * on * fly; B.tip = T < t1 ? d * .16 * on : 0; q.ov = T > 4 && T < t1 ? { bx: -.66 + .1 * sin(T * .7), by: 1.6 + .16 * sin(T * .9), fy: 1.5 + .14 * cos(T * .8), hy: .6 + .04 * sin(T), y: .1 /* off the ground, or his feet run to keep up */, ffx: .36, fbx: -.34, ffy: 0, fby: 0 } : null;
      const r = put(v, q, 'ride', () => ride(1.9, 2)), a = T - t1, fall = a > 2 ? (a - 2) / 60 : 0; r.visible = T > .5 && a < 26; r.position.set(o.vx - d * (bird ? .5 : .4), max(.08, (up + bob) * (.5 + .5 * on) + .35 * (1 - on) - 5 * fall * fall), .0); r.rotation.set(0, d > 0 ? 0 : PI, a > 0 && a < 12 ? .1 * sin(a * 2.4) * (1 - a / 12) : 0); r.scale.setScalar(pop(span(T, 0, 5)) * max(.01, 1 - ease(span(a, 19, 26))));
      if (T < t1 && T > 5 && (q.dust = (q.dust || 0) + c.k) > 3) { q.dust = 0; v.puff(o.vx - d * 2.2, 2, .7); v.puff(o.vx - d * .2, 2, .6); }
      c.at(2, () => { v.star(o.vx - d * .3, 1.2, .3, GLOVE); v.puff(o.vx - d * .3, 6, 1); }); c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 15, 1.7); v.star(o.vx + d * .2, 1.3, 0, GOLD); v.chip('cone', o.vx, 1.2, GLOVE, 8, -d); v.c.shake = max(v.c.shake, .6); v.cheer = 2; }); c.at(t1 + 10.5, () => { v.puff(f.vx, 5, .8); me.v.sq = 4; }); },
    mine: (T, t1) => T >= t1 && T < t1 + 10 ? ['rhop', 460, .6] : T >= t1 + 10 && T < t1 + 30 ? ['win2', 360, .6] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 22 ? ['fheap', 420, .5] : null
  },
  /* the ceiling has done nothing to him. Three steps, hands behind his back, and he does not need to look */
  B: {
    me: [[3, null], [9, 'rup', 520, .65], [14, 'rlet', 900, .6], [35, 'rstroll', 340, .7], [50, 'rlook', 420, .6]], foe: [[6, null], [33, null], [43, 'fsat', 800, .45]],
    play(v, c) { const { T, A, B, d, f, q, o, lie, me } = c, bird = o.def.rig === 'bird', mid = o.vx + d * (bird ? .5 : lie[0] + .14), k = T * .5, walk = T > 14 && T < 34; q.stay = 52; if (me.kit) me.kit.away = 2; A.turn = -d * .9 * ease(span(T, 13, 17)) * (1 - ease(span(T, 34, 38)));
      q.ov = walk ? { ffx: cos(k) * .3, ffy: .04 + max(0, -sin(k)) * .2, fbx: -cos(k) * .3, fby: .04 + max(0, sin(k)) * .2, jaw: .2, y: .03 * abs(sin(k)) } : null; if (c.mine) A.x = -d * .5 * ease(span(T, 14, 34)) * (1 - ease(span(T, 40, 50)));
      const r = put(v, q, 'ride', () => ride(1.2, 2.3)), H = hand(me, 0), dn = span(T, 27, 33), hit = T - 33, top = lie[1] + (bird ? .16 : .24); r.visible = T > 3 && T < 50 && !(T > 19 && T < 27); const sz = T < 19 ? .62 : 1.15; r.scale.setScalar(sz * pop(span(T, 3, 7)) * max(.01, 1 - ease(span(T, 44, 50))));
      if (T < 27) { if (T < 9) { if (H) { q.hx = H.x; q.hy = H.y; } } r.position.set(q.hx || f.vx, (q.hy || 2.2) + .1 - .16 * hump(T, 4, 13) + max(0, T - 9) ** 1.5 * .32, .05); r.rotation.set(0, 0, PI / 2); } else { const w = hit > 0 ? ease(span(hit, 3, 9)) : 0; r.position.set(mid + d * .5 * w, hit < 0 ? lerp(7.5, top, dn * dn) : max(.16, top + .34 * hump(hit, 1, 8) - (top - .1) * w), .12 + .2 * w); r.rotation.set(0, 0, -PI / 2 - d * 1.35 * w); }
      const S = put(v, q, 'mark', () => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 26), new THREE.MeshBasicMaterial({ color: 0x241430, transparent: true, opacity: .45, depthWrite: false })); m.rotation.x = -PI / 2; m.renderOrder = 2; return m; }), g = ease(span(T, 17, 33)); S.visible = T > 17 && T < 35; S.position.set(mid, .03, .35); S.scale.set(.15 + .5 * g, .1 + .34 * g, 1); S.material.opacity = .1 + .42 * g;
      B.y = .3 * hump(T, 33, 41); B.fat = 1 + .25 * hump(T, 32, 38); c.at(9.5, () => { v.puff(q.hx || f.vx, 2, .6, undefined, 2); });
      c.at(33, () => { v.puff(mid, 12, 1.4); v.star(mid, .8, .3, GOLD); v.chip('cone', mid, .8, GLOVE, 8); v.c.shake = max(v.c.shake, .5); v.cheer = max(v.cheer, 1.8); c.foe.v && (c.foe.v.sq = 6); });
    } }
};
