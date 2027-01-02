/* The Visitor's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, Parts Of A Local: he plants a little flag by each end of you, so that nobody back home mixes them up.
   Forward, This Way Please: you ride to the boards on a tray that floats. He pushes it with one finger. The tray knows where to stop.
   Back, Do Not Tap The Glass: a glass dome, like the one on a cheese. He stands well back and writes you down. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import './poses-alien.js';
import { SCENES } from './finishshow.js';
import { toon, solid } from './rigs.js';
const { sin, cos, PI, abs, max, min } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b)), pop = k => k <= 0 ? .001 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, dice = n => { const q = sin(n * 91.7 + 7.3) * 43758.5453; return q - Math.floor(q); };
/* small quick careful steps, as if the floor might object */
const trot = k => ({ ffx: .05 - cos(k) * .26, ffy: .03 + max(0, sin(k)) * .15, fbx: -.02 + cos(k) * .26, fby: .03 + max(0, -sin(k)) * .15 });

Object.assign(POSES.alien, {
  /* down: the board goes up in both hands and comes down flat, like a stamp on a form */
  FDw: { hy: .82, hx: -.1, lean: -.16, head: -.04, lk: .5, fx: .2, fy: 1.98, fz: -.14, bx: .12, by: 1.96, bz: .2, cb: 0, twist: 0, eye: 1.25, ffx: .22, fbx: -.24, sq: 1.05 }, FDs: { hy: .54, hx: .24, lean: .72, head: -.1, lk: -.5, fx: .96, fy: .86, fz: -.08, bx: .92, by: .8, bz: .1, cb: 0, twist: 0, eye: .3, ffx: .44, fbx: -.42, sq: .92 },
  aplant: { hy: .5, hx: .06, lean: .42, head: .2, lk: -.8, fx: .3, fy: .98, cb: .6, bx: .74, by: .72, bz: .2, twist: -.1, eye: .9, ffx: .3, fbx: -.3 }, astep: { hy: .7, hx: -.04, lean: .02, head: .32, lk: -.7, fx: .36, fy: 1.3, cb: 1, bx: .42, by: 1.34, bz: .14, twist: .1, eye: .8 },
  /* forward: one long finger out in front, and the whole of him behind it */
  FMw: { hy: .68, hx: -.18, lean: -.12, head: .08, twist: .9, bx: -.34, by: 1.24, bz: .1, fx: .3, fy: 1.14, cb: .6, eye: 1.2, ffx: .16, fbx: -.34 }, FMs: { hy: .66, hx: .28, lean: .36, head: -.2, twist: -.9, bx: 1.16, by: 1.2, bz: 0, fx: -.06, fy: 1.06, cb: .2, eye: .6, ffx: .42, fbx: -.46, sq: 1.02 },
  apush: { hy: .7, hx: .06, lean: .2, head: -.02, lk: .1, twist: -.7, bx: 1.02, by: 1.16, bz: .06, fx: .16, fy: 1.2, cb: .8, eye: .9 }, abrake: { hy: .6, hx: -.12, lean: -.2, head: -.1, lk: .1, twist: -.2, bx: .5, by: 1.66, bz: .16, fx: .2, fy: 1.2, cb: .6, eye: 1.35, ffx: .34, fbx: -.24, sq: .96 },
  /* back: lifted on, like a lid */
  FBw: { hy: .6, hx: -.1, lean: .1, head: .1, twist: 0, fx: .36, fy: .8, fz: -.16, bx: .34, by: .78, bz: .2, cb: 0, eye: .8, ffx: .24, fbx: -.28, sq: .94 }, FBs: { hy: .8, hx: .2, lean: .24, head: -.1, twist: 0, fx: .94, fy: 1.5, fz: -.18, bx: .96, by: 1.52, bz: .2, cb: 0, eye: .5, ffx: .4, fbx: -.36, sq: 1.05 },
  alid: { hy: .68, hx: .06, lean: .3, head: .1, lk: -.3, twist: 0, fx: .74, fy: 1.5, fz: -.16, bx: .76, by: 1.5, bz: .2, cb: 0, eye: .8, ffx: .28, fbx: -.28 }, apeer: { hy: .6, hx: .1, lean: .44, head: .1, lk: -.1, twist: 0, fx: .34, fy: 1.1, cb: .7, bx: .1, by: 1.0, bz: -.2, eye: 1.35, ffx: .3, fbx: -.34 }
});

const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; }, add = (g, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; }, clear = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false });
const MINT = 0xaee6c8, ORANGE = 0xf0752a, CREAM = 0xfbeecb;
const words = (t, h) => { const c = document.createElement('canvas'); c.width = 256; c.height = 112; const x = c.getContext('2d'); if (x) { x.fillStyle = '#fbf3dc'; x.fillRect(0, 0, 256, 112); x.fillStyle = h; x.fillRect(0, 0, 256, 14); x.fillStyle = '#2a2430'; x.font = '700 64px Georgia, serif'; x.textAlign = 'center'; x.fillText(t, 128, 86, 236); } const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: m }); };
/* one flag: a stick, a bead on top, a card. The card always faces the seats */
const flag = (t, tall) => { const g = new THREE.Group(); add(g, solid(new THREE.CylinderGeometry(.022, .026, tall, 10).translate(0, tall / 2, 0), toon(0x9a6a3c), .008)); add(g, solid(new THREE.SphereGeometry(.05, 12, 10), toon(ORANGE), .01), 0, tall + .02); add(g, solid(new THREE.BoxGeometry(.64, .3, .04), toon(ORANGE), .012), 0, tall - .2, .04); add(g, new THREE.Mesh(new THREE.PlaneGeometry(.6, .262), words(t, '#f0752a')), 0, tall - .2, .064); return g; };
const tray = () => { const g = new THREE.Group(), p = [[.02, -.12], [.5, -.11], [.86, 0], [.95, .08], [.9, .11], [.02, .06]].map(a => new THREE.Vector2(...a)); add(g, solid(new THREE.LatheGeometry(p, 40), toon(0x8fc9b4), .016)); add(g, solid(new THREE.TorusGeometry(.92, .045, 10, 40).rotateX(PI / 2), toon(ORANGE), .01), 0, .09); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; add(g, solid(new THREE.SphereGeometry(.065, 12, 8), toon(0xffe08a, { emissive: 0xffb02e, emissiveIntensity: .7 }), .008), cos(a) * .6, -.11, sin(a) * .6); } g.glow = add(g, new THREE.Mesh(new THREE.CircleGeometry(.8, 32).rotateX(-PI / 2), clear(0xbff5d6, .5)), 0, -.3); return g; };
const dome = () => { const g = new THREE.Group(), p = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI / 2; p.push(new THREE.Vector2(max(.01, cos(a)) * 1.0, .62 + sin(a) * .74)); } p.unshift(new THREE.Vector2(1, 0)); g.top = add(g, new THREE.Group()); const shell = new THREE.Mesh(new THREE.LatheGeometry(p, 48), clear(0xcff7ea, .2)); shell.renderOrder = 5; g.top.add(shell);
  for (const [a, w, o] of [[.62, .05, .8], [.86, .025, .55], [2.5, .035, .5]]) { const L = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * 1.1, r = 1.005 * (u < .25 ? 1 : cos((u - .25) * 1.15)), y = u < .25 ? .3 + u * 1.28 : .62 + sin((u - .25) * 1.15) * .745; L.push(new THREE.Vector3(cos(a) * r, y, sin(a) * r)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 20, w, 6), clear(0xffffff, o)); m.renderOrder = 6; g.top.add(m); }
  add(g.top, solid(new THREE.SphereGeometry(.1, 16, 12), toon(ORANGE), .012), 0, 1.46); add(g.top, solid(new THREE.TorusGeometry(1.0, .05, 10, 48).rotateX(PI / 2), toon(0xe9f3ea), .01), 0, .04); return g; };

SCENES.alien = {
  /* three flags, and with practice a fourth one that he has to think about */
  D: {
    me: [[4, null], [26, 'aplant', 460, .65], [34, 'astep', 340, .65], [42, 'aplant', 460, .6], [60, 'astep', 300, .65]], foe: [[4, null], [60, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie } = c, two = s.more, end = two ? 53 : 32, mid = o.vx + d * lie[0], on = ease(span(T, 3, 9)) * (1 - ease(span(T, end, end + 9))), walk = T < 26 ? lerp(-.5, .5, ease(span(T, 9, 23))) : 0;
      A.x = (mid - d * (.95 - walk * .5) - f.vx) * on; A.z = -.55 * on; B.z = .08 * on; q.stay = 64; const n = T > 9 && T < 25 ? (T - 9) / 5 : T > 33 && T < 42 && two ? (T - 34) / 6 : 0, u = n % 1; q.ov = n > 0 ? { by: 1.06 - .5 * hump(u, .1, .8), bx: .66 + .2 * hump(u, 0, 1), head: .2 - .1 * hump(u, .1, .8) } : null;
      const g = put(v, q, 'flags', () => { const G = new THREE.Group(); ['TOP', 'MIDDLE', 'FEET', 'KEEP?'].forEach((t, i) => G.add(flag(t, [1.0, .84, 1.0, 1.5][i]))); return G; }), go = ease(span(T, two ? 54 : 34, two ? 62 : 42));
      g.children.forEach((m, i) => { const at = i < 3 ? 11 + i * 5 : 37; m.visible = T > at && (i < 3 || two) && go < 1; const k = pop(span(T, at, at + 4)), x = i < 3 ? (i - 1) * .74 : .1; m.position.set(mid + d * x, (1 - span(T, at, at + 2)) * .5 - go * 1.6, i < 3 ? .62 + (i === 1 ? .1 : 0) : -.5); m.scale.setScalar(max(.01, k)); m.rotation.z = .24 * sin((T - at) * .9) * (1 - span(T, at, at + 14)) + (i - 1) * -.05; });
      for (let i = 0; i < 3; i++) c.at(12.5 + i * 5, () => { v.puff(mid + d * (i - 1) * .74, 3, .6); v.c.shake = max(v.c.shake, .12); c.foe.v && (c.foe.v.sq = 2.4); }); if (two) c.at(38.5, () => { v.puff(mid, 6, .9); v.c.shake = max(v.c.shake, .25); v.cheer = 2; c.foe.v && (c.foe.v.sq = 4); });
    } },
  /* mind the gap. He brakes, the tray brakes, and that leaves one of them */
  M: {
    me: [[4, null], [90, 'apush', 420, .7]], foe: [[4, null], [90, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, on = ease(span(T, 3, 8)), bird = o.def.rig === 'bird', off = ease(span(T, t1 + 8, t1 + 16)), k = T * .95, ride = on * (1 - span(T, t1 - 1, t1 + 4)); q.ov = T > 4 && T < t1 ? { ...trot(k), y: .03 * abs(sin(k)) } : null; q.stay = t1 + 34;
      if (c.mine) A.x = (o.vx - d * 1.72 - f.vx) * on * (1 - off); B.y = (bird ? .62 : .46) * ride + .05 * sin(T * .35) * ride; B.tip = T < t1 ? d * .08 * sin(T * .3) * on : 0;
      if (T < t1 && T > 5) q.tx = o.vx + d * .1; if (T >= t1 && q.stop === undefined) q.stop = q.tx ?? o.vx; const D = put(v, q, 'tray', tray), x = T < t1 ? o.vx + d * .1 : q.stop - d * (.55 * ease(span(T, t1, t1 + 9))), go = ease(span(T, t1 + 16, t1 + 27));
      D.visible = T > 2 && go < 1; D.scale.setScalar(max(.01, pop(span(T, 2, 7)) * (1 - go * .9))); D.position.set(x, .42 + .04 * sin(T * .35) + go * 2.6, -1.15 * ease(span(T, t1 + 1, t1 + 12))); D.rotation.set(0, T * .05, d * (T < t1 ? -.1 * on : .42 * (1 - span(T, t1, t1 + 12)) * cos((T - t1) * .7)));
      c.at(6, () => v.puff(o.vx, 6, .9)); c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 14, 1.6); v.star(o.vx + d * .2, 1.3, 0, MINT); v.c.shake = max(v.c.shake, .55); v.cheer = 2; }); },
    mine: (T, t1) => T >= t1 && T < t1 + 12 ? ['abrake', 620, .5] : T >= t1 + 12 && T < t1 + 32 ? ['astep', 360, .65] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 22 ? ['fheap', 420, .5] : null
  },
  /* on goes the lid. One look from close by, and then he remembers the distance in the handbook */
  B: {
    me: [[3, null], [12, 'alid', 420, .7], [20, 'apeer', 360, .65], [33, 'astep', 340, .7], [50, 'write', 320, .65]], foe: [[8, 'fspin', 700, .5], [40, 'fsat', 420, .5], [48, null]],
    play(v, c) { const { T, A, B, d, f, q, o, lie } = c, bird = o.def.rig === 'bird', mid = o.vx + d * (bird ? .5 : lie[0]), on = ease(span(T, 3, 8)) * (1 - ease(span(T, 19, 33))), k = T * .9; q.stay = 60; if (c.mine) { A.x = (mid - d * 1.5 - f.vx) * on; A.z = -.1 * on; }
      const fat = cl(lie[1] / .46, 1, 1.5), fog = hump(T, 14, 40); B.turn = -d * PI * 2 * ease(span(T, 0, 9)); B.y = .26 * hump(T, 0, 9) + .06 * abs(sin(T * .6)) * span(T, 12, 16) * (1 - span(T, 36, 40)); B.fat = 1 - .1 * ease(span(T, 10, 13)) * (1 - ease(span(T, 40, 44)));
      q.ov = T > 20 && T < 32 ? trot(-k) : T > 12 && T < 20 ? { head: .1 + .08 * sin(T * .8), yaw: .14 * sin(T * .5) } : T >= 33 ? { bx: .42 + .05 * sin(T * 1.7), by: 1.34 + .03 * cos(T * 2.3) } : null;
      const g = put(v, q, 'dome', dome), drop = span(T, 6, 11), off = T > 40 ? T - 40 : 0; g.visible = T > 5 && off < 22; g.position.set(mid, 0, 0); g.scale.setScalar((bird ? 1.02 : 1.16) * (.94 + .1 * fat)); g.top.position.set(d * .05 * off, lerp(2.6, 0, drop * drop) + .05 * hump(T, 11, 15) + .36 * off - .014 * off * off, 0); g.top.rotation.z = -d * .07 * off + (T > 14 && T < 40 ? .018 * sin(T * 1.9) : 0); g.top.scale.setScalar(off ? max(.01, 1 - ease(span(off, 13, 21))) : 1); g.top.scale.y *= 1 - .08 * hump(T, 10.6, 14);
      g.top.children[0].material.opacity = .2 + .22 * fog;
      c.at(11, () => { v.puff(mid - d, 5, .9); v.puff(mid + d, 5, .9); v.c.shake = max(v.c.shake, .3); }); c.at(40.5, () => { v.puff(mid, 9, 1.3); v.star(mid, 1.5, .3, MINT); v.c.shake = max(v.c.shake, .3); v.cheer = max(v.cheer, 1.6); c.foe.v && (c.foe.v.sq = 5); });
    } }
};
