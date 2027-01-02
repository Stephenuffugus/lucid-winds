/* The Minotaur's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, Follow The String: he winds his own red string round and round you, so that he can find you again.
   Forward, This Must Be The Way: horns first to the boards, and a sign comes up that says EXIT. It turns round when it has had a look at him.
   Back, Mind The Walls: three walls come down about you. He backs off with the map, and is sure he knows this corner. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import './poses-minotaur.js';
import { SCENES } from './finishshow.js';
import { toon, solid } from './rigs.js';
const { sin, cos, PI, abs, max, min } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b)), pop = k => k <= 0 ? .001 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
const RED = 0xe0263c, STONE = 0xf0dcb4, STONE2 = 0xe3c894, TERRA = 0xc2603a, WOOD = 0x8a5632;
/* short heavy steps, hooves well apart */
const plod = k => ({ ffx: .04 - cos(k) * .3, ffy: .03 + max(0, sin(k)) * .18, fbx: -.02 + cos(k) * .3, fby: .03 + max(0, -sin(k)) * .18 });

Object.assign(POSES.minotaur, {
  FDw: { hy: .9, hx: -.1, lean: -.2, head: -.3, fx: .24, fy: 1.9, fz: -.24, bx: .18, by: 1.86, bz: .28, twist: 0, eye: 1.2, ear: -.4, ffx: .26, fbx: -.3, sq: 1.05 },
  FDs: { hy: .58, hx: .26, lean: .96, head: .1, fx: .9, fy: .74, fz: -.24, bx: .88, by: .7, bz: .26, twist: 0, eye: .3, ear: -.9, ffx: .5, fbx: -.5, sq: .93 },
  mwind: { hy: .6, hx: .04, lean: .74, head: -.1, fx: .78, fy: .8, fz: -.16, bx: .7, by: .74, bz: .2, twist: 0, eye: .9, ear: .1, ffx: .32, fbx: -.34 },
  mtug: { hy: .72, hx: -.22, lean: -.12, head: .06, fx: .3, fy: 1.16, fz: -.1, bx: .12, by: 1.1, bz: .22, twist: .2, eye: .5, ear: -.3, ffx: .42, fbx: -.34, sq: 1.02 },
  FMw: { hy: .68, hx: -.28, lean: .5, head: .34, fx: -.2, fy: .9, fz: -.4, bx: -.3, by: .86, bz: .46, twist: 0, eye: .7, ear: -.9, ffx: .2, fbx: -.46, sq: .94 },
  FMs: { hy: .78, hx: .32, lean: .84, head: .24, fx: -.56, fy: .94, fz: -.44, bx: -.64, by: .9, bz: .48, twist: 0, eye: .2, ear: -1, ffx: .6, fbx: -.56, sq: 1.04 },
  mpush: { hy: .74, hx: .16, lean: .9, head: .3, fx: -.4, fy: .88, fz: -.44, bx: -.46, by: .84, bz: .48, twist: 0, eye: .3, ear: -1 },
  FBw: { hy: .8, hx: -.18, lean: -.06, head: 0, twist: .9, fx: .1, fy: 1.2, fz: -.3, bx: -.5, by: 1.24, bz: .3, eye: .8, ear: -.3, ffx: .2, fbx: -.34, sq: .97 },
  FBs: { hy: .8, hx: .26, lean: .34, head: -.1, twist: -.9, fx: -.1, fy: 1.06, fz: -.3, bx: 1.14, by: 1.3, bz: 0, eye: .3, ear: -.8, ffx: .5, fbx: -.46, sq: 1.03 }
});

const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; }, add = (g, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };
const words = t => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); if (x) { x.fillStyle = '#fbf1dc'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#a8342a'; x.font = '700 72px Georgia, serif'; x.textAlign = 'center'; x.fillText(t, 128, 74, 236); } const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: m }); };
/* the string: turns of it, and a bow for the top */
const loops = () => { const g = new THREE.Group(); g.r = []; for (let i = 0; i < 7; i++) { const m = solid(new THREE.TorusGeometry(1, .075, 9, 34).rotateY(PI / 2), toon(RED), 0); m.rotation.z = (i % 2 ? .13 : -.1); g.add(m); g.r.push(m); } const b = g.bow = add(g, new THREE.Group()); for (const s of [1, -1]) { const l = add(b, solid(new THREE.TorusGeometry(.15, .042, 9, 22), toon(RED), .008), s * .17, .07); l.scale.y = .72; l.rotation.z = s * .35; const e = add(b, solid(new THREE.CapsuleGeometry(.036, .2, 4, 8), toon(RED), .008), s * .12, -.1, .06); e.rotation.z = s * .6; } b.add(solid(new THREE.SphereGeometry(.075, 12, 10), toon(RED), .01)); return g; };
/* the sign: a post, and one arrow that turns on it */
const sign = () => { const g = new THREE.Group(); add(g, solid(new THREE.CylinderGeometry(.05, .065, 2.95, 12).translate(0, 1.475, 0), toon(WOOD), .012)); const a = g.arm = add(g, new THREE.Group(), 0, 2.6, .09), sh = new THREE.Shape([[-.5, -.2], [.42, -.2], [.72, 0], [.42, .2], [-.5, .2]].map(p => new THREE.Vector2(...p))); a.add(solid(new THREE.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: false }).translate(0, 0, -.035), toon(0xfbf1dc), .016)); for (const s of [1, -1]) { const f = add(a, new THREE.Mesh(new THREE.PlaneGeometry(.76, .285), words('EXIT')), -.03, 0, s * .042); if (s < 0) f.rotation.y = PI; } add(g, solid(new THREE.SphereGeometry(.085, 12, 10), toon(TERRA), .012), 0, 2.98); return g; };
/* a corner of the maze: one wall at the head, one at the feet, one behind */
const corner = () => { const G = new THREE.Group(), BX = new THREE.BoxGeometry(.4, .38, .44); G.w = [0, 1, 2].map(k => { const g = add(G, new THREE.Group()), back = k === 2, n = back ? 5 : 2; for (let r = 0; r < (back ? 4 : 3); r++) for (let c = 0; c < n; c++) { const m = solid(BX, toon(r === (back ? 2 : 1) ? TERRA : (r + c + k & 1) ? STONE : STONE2), .012), w = (c - (n - 1) / 2) * .46 + (r & 1 ? .05 : -.05); m.traverse(q => { q.receiveShadow = false; }); if (back) { m.rotation.y = PI / 2; m.position.set(w, .2 + r * .385, 0); } else m.position.set(0, .2 + r * .385, w); g.add(m); } return g; }); return G; };

SCENES.minotaur = {
  D: {
    me: [[4, null], [31, 'mwind', 420, .65], [44, 'mtug', 420, .7], [60, 'lost1', 320, .65]], foe: [[4, null], [60, 'fpin', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie } = c, two = s.more, end = two ? 50 : 32, r = lie[1] * .6 + .06, mid = o.vx + d * lie[0], on = ease(span(T, 3, 9)) * (1 - ease(span(T, end, end + 9))), u = span(T, 8, 29), walk = lerp(-.42, .42, ease(u));
      A.x = (mid - d * (1.02 - walk * .5) - f.vx) * on; A.z = -.42 * on; B.z = .06 * on; q.stay = 64; const tug = two ? hump(T, 36, 42) : hump(T, 29, 34) * .6;
      if (T > 8 && T < 30) { const k = u * 7 * PI * 2; q.ov = { fx: .8 + .13 * cos(k), fy: .86 + .24 * sin(k), bx: .74 - .13 * cos(k), by: .8 - .24 * sin(k), ...plod(T * .55) }; B.turn = .1 * sin(k); } else q.ov = null;
      B.fat = 1 - .1 * ease(span(T, 10, 30)) - .07 * tug; B.x = -d * .22 * (two ? ease(span(T, 36, 41)) : 0);
      const g = put(v, q, 'loops', loops), go = ease(span(T, two ? 53 : 36, two ? 62 : 46)); g.position.set(mid + B.x * (c.on ? 1 : 0), r * .8, .06); g.scale.setScalar(1);
      g.r.forEach((m, i) => { const k = span(T, 9 + i * 2.9, 12 + i * 2.9), e = pop(k); m.visible = k > 0 && go < 1; m.position.set(d * (i - 3) * .155, (1 - k) * .55 - go * r * .75, 0); const w = r * (1.02 - .07 * tug) * lerp(1.5, 1, e); m.scale.set(1, w * (1 - go * .8), w * (1 + go * .25)); });
      const at = two ? 41 : 31; g.bow.visible = T > at && go < 1; g.bow.position.set(0, r * 1.02 - go * r * 1.3, r * .42); g.bow.scale.setScalar(max(.01, pop(span(T, at, at + 5)) * (two ? 1.7 : 1.15) * (1 - go * .6))); g.bow.rotation.z = .12 * sin((T - at) * .8) * (1 - span(T, at, at + 14));
      for (const t of [11, 17, 23, 29]) c.at(t, () => { v.puff(mid + d * lerp(-.42, .42, (t - 11) / 18), 3, .6); c.foe.v && (c.foe.v.sq = 1.8); }); c.at(at, () => { v.puff(mid, two ? 8 : 5, 1); v.c.shake = max(v.c.shake, two ? .3 : .18); v.cheer = two ? 2 : 1.4; c.foe.v && (c.foe.v.sq = two ? 4.5 : 3); });
    } },
  M: {
    me: [[4, null], [90, 'mpush', 420, .7]], foe: [[4, null], [90, 'fdrag', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, on = ease(span(T, 2, 7)), off = ease(span(T, t1 + 10, t1 + 19)), k = T * .95, ride = on * (1 - span(T, t1 - 1, t1 + 3)); q.ov = T > 4 && T < t1 ? { ...plod(k), y: .04 * abs(sin(k)) } : null; q.stay = t1 + 40;
      if (c.mine) A.x = (o.vx - d * 1.5 - f.vx) * on * (1 - off); B.y = .1 * ride + .05 * abs(sin(k)) * ride; B.tip = T < t1 ? -d * .1 * ride : 0;
      if (T >= t1 && q.stop === undefined) q.stop = o.vx;
      const D = put(v, q, 'sign', sign), go = ease(span(T, t1 + 31, t1 + 39)), up = pop(span(T, t1 + 2, t1 + 8)), turn = ease(span(T, t1 + 15, t1 + 23)); D.visible = T > t1 + 2 && go < 1; D.position.set((q.stop ?? o.vx) - d * .95, (up - 1) * 3 - go * 3.1, -.95); D.arm.rotation.set(0, (d > 0 ? 0 : PI) + PI * turn + .25 * sin((T - t1 - 23) * .9) * span(T, t1 + 22, t1 + 23) * (1 - span(T, t1 + 23, t1 + 34)), 0); D.rotation.z = .1 * sin((T - t1) * 1.1) * (1 - span(T, t1 + 6, t1 + 16));
      for (const t of [6, 10, 14]) if (t < t1) c.at(t, () => v.puff(f.vx, 5, .9)); c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 16, 1.7); v.star(o.vx + d * .2, 1.3, 0, 0xffd9a0); v.c.shake = max(v.c.shake, .6); v.cheer = 2; }); c.at(t1 + 3, () => v.puff((q.stop ?? o.vx) - d * .95, 6, .9)); },
    mine: (T, t1) => T >= t1 && T < t1 + 10 ? ['skid', 560, .55] : T >= t1 + 10 && T < t1 + 34 ? [T < t1 + 21 ? 'lost1' : 'lost3', 340, .65] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 22 ? ['fheap', 420, .5] : null
  },
  B: {
    me: [[3, null], [13, 'FBs', 380, .7], [32, 'lost1', 320, .65], [50, 'lost3', 300, .65]], foe: [[8, 'fspin', 700, .5], [44, 'fsat', 420, .5], [50, null]],
    play(v, c) { const { T, A, B, d, f, q, o, lie } = c, mid = o.vx + d * lie[0] * 1.2, on = ease(span(T, 3, 8)) * (1 - ease(span(T, 14, 32))), half = .8 + lie[0] * .36; q.stay = 64; if (c.mine) { A.x = (o.vx + d * lie[0] * .62 - d * 1.75 - f.vx) * on; A.z = .1 * on; }
      B.turn = -d * PI * 2 * ease(span(T, 0, 9)); B.y = .2 * hump(T, 0, 9); q.ov = T > 15 && T < 32 ? plod(-T * .8) : null;
      const G = put(v, q, 'corner', corner); G.position.set(mid, 0, 0); G.w.forEach((w, i) => { const at = [14, 18, 9][i], k = span(T, at - 5, at), off = T - 46 - [0, 3, 6][i], fall = off > 0 ? ease(off / 11) : 0; w.visible = k > 0 && fall < 1; w.position.set(i === 2 ? 0 : (i ? -d : d) * half, (1 - k * k) * 3.4 + .06 * hump(T, at, at + 5) - fall * 1.7, i === 2 ? -.72 : -.12); w.rotation.y = i === 2 ? 0 : .3 * (i ? -1 : 1) * -d; w.rotation.z = (fall ? .04 * sin(T * 2.3) : .05 * sin((T - at) * 1.2) * (1 - span(T, at, at + 9)) * (T > at ? 1 : 0));
        c.at(at + .01, () => { v.puff(mid + w.position.x, 7, 1.1); v.c.shake = max(v.c.shake, .34); c.foe.v && (c.foe.v.sq = 3); if (i === 1) v.cheer = max(v.cheer, 1.6); }); c.at(47 + i * 3, () => v.puff(mid + w.position.x, 5, 1)); });
    } }
};
