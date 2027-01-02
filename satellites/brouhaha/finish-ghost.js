/* The Ghost's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, Lights Out: a pillow, a quilt, up to the chin. Then he pinches out the candle. With practice there is a story first.
   Forward, Shaken Out: you are a crumb in a tablecloth, and the cloth is shaken out at the boards.
   Back, Not At Home: an old curtain on a rail comes down between you. When it goes up again there is only a card. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import './poses-ghost.js';
import { SCENES } from './finishshow.js';
import { toon, solid } from './rigs.js';
const { sin, cos, PI, abs, max, min } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b)), pop = k => k <= 0 ? .001 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
const GLOW = 0xa8ff9a, CREAM = 0xf3efdc, PLUM = 0x7a2f4c, GREEN = 0x6fa85a, GOLD = 0xd9a432;

Object.assign(POSES.ghost, {
  /* down: both hands high, and a whole armful of bedding comes down with them */
  FDw: { hy: 1.06, hx: -.1, lean: -.16, head: .1, fx: .26, fy: 2.06, fz: -.16, bx: .2, by: 2.0, bz: .22, twist: 0, eye: 1.1, ru: .5, sq: 1.06 }, FDs: { hy: .68, hx: .26, lean: .7, head: -.1, fx: .92, fy: .9, fz: -.12, bx: .8, by: .84, bz: .2, twist: 0, eye: .4, ru: 1.2, sq: .92, fbx: -.5 },
  gtuck: { hy: .78, hx: .12, lean: .58, head: .1, fx: .74, fy: .78, fz: -.14, bx: .36, by: .9, bz: .24, twist: 0, eye: .7, fbx: -.3 }, gread: { hy: 1.0, lean: .1, head: .26, fx: .46, fy: 1.5, fz: -.14, bx: .44, by: 1.44, bz: .18, twist: 0, eye: .8 }, gpinch: { hy: 1.0, lean: .06, head: .1, fx: .46, fy: 1.66, cd: 1, bx: .2, by: 1.2, twist: .1, eye: .35 },
  /* forward: wound up like somebody with a carpet and a grudge */
  FMw: { hy: .92, hx: -.2, lean: -.2, head: .14, twist: .9, fx: -.1, fy: 1.6, bx: -.3, by: 1.5, bz: .2, eye: .7, ru: -.4 }, FMs: { hy: .92, hx: .3, lean: .44, head: -.1, twist: -.9, fx: .7, fy: 1.3, fz: -.1, bx: .96, by: 1.36, bz: .1, eye: 1.1, ru: 1.3, fbx: -.5 },
  gshake: { hy: 1.0, hx: .04, lean: .14, head: .04, twist: -.3, fx: .74, fy: 1.6, fz: -.1, bx: .72, by: 1.56, bz: .2, eye: .7, fbx: -.24 }, gdust: { hy: 1.04, lean: -.1, head: -.12, twist: 0, fx: .34, fy: 1.36, fz: -.02, bx: .34, by: 1.24, bz: .1, eye: .6 },
  /* back: one hand up for the cord */
  FBw: { hy: 1.0, hx: -.06, lean: -.06, head: -.2, twist: .3, fx: .3, fy: 2.1, fz: -.1, bx: .1, by: 1.16, bz: .2, eye: .9, ru: .3 }, FBs: { hy: .88, hx: .1, lean: .22, head: .1, twist: -.2, fx: .5, fy: 1.1, fz: -.1, bx: .2, by: 1.1, bz: .2, eye: .5, ru: 1 },
  gaway: { hy: 1.06, hx: -.1, lean: -.12, head: .2, fx: .18, fy: 1.4, fz: .04, bx: .16, by: 1.34, bz: .1, twist: 0, eye: .5, sq: 1.05 }
});
const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; }, add = (g, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };
const words = (t, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); if (x) { x.fillStyle = '#f6f1dc'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a2f4c'; x.lineWidth = 7; x.strokeRect(11, 11, w - 22, h - 22); x.fillStyle = '#26303a'; x.font = 'italic 700 54px Georgia, serif'; x.textAlign = 'center'; t.forEach((s, i) => x.fillText(s, w / 2, h / 2 + 18 + (i - (t.length - 1) / 2) * 58, w - 44)); } const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: m }); };
/* a ball pressed square, the way a stuffed patch is */
const plump = geo => { const A = geo.attributes.position, q = v => Math.sign(v) * .5 * (abs(v) * 2) ** .5; for (let i = 0; i < A.count; i++) A.setXYZ(i, q(A.getX(i)), A.getY(i), q(A.getZ(i))); geo.computeVertexNormals(); return geo; };
/* a quilt of squares, each of them plump, over whatever is under it */
const quilt = (L, H) => { const g = new THREE.Group(), C = [0x7a2f4c, 0x6fa85a, 0xe2d6b0, 0x3f6f8a, 0xd9a432], geo = plump(new THREE.SphereGeometry(.5, 20, 14)); for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const a = (j / 4 - .5) * 2.5, m = solid(geo, toon(C[(i * 2 + j * 3) % 5]), .012); m.scale.set(L / 6 * 1.0, .17, .345); m.position.set((i + .5) / 6 * L - L / 2, H * (.3 + .7 * cos(a * .62)) + .05, sin(a * .62) * .72); m.rotation.x = a * .55; g.add(m); } return g; };
const pillow = () => solid(new THREE.SphereGeometry(.34, 20, 14).scale(.72, .4, 1.25), toon(CREAM), .014);
const book = () => { const g = new THREE.Group(); for (const s of [-1, 1]) { const p = add(g, new THREE.Group()); add(p, solid(new THREE.BoxGeometry(.36, .03, .5), toon(PLUM), .012), s * .18, 0); add(p, solid(new THREE.BoxGeometry(.33, .045, .46), toon(CREAM), .006), s * .17, .034); for (let i = 0; i < 4; i++) add(p, solid(new THREE.BoxGeometry(.22, .008, .02), toon(0x6a6f76), 0), s * .17, .06, -.15 + i * .1); p.rotation.z = s * .22; } g.leaf = add(g, solid(new THREE.BoxGeometry(.31, .01, .45).translate(.155, 0, 0), toon(0xfffbec), .004), 0, .075); return g; };
const gingham = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); if (x) { x.fillStyle = '#f6efdb'; x.fillRect(0, 0, 128, 128); x.fillStyle = 'rgba(196,58,58,.55)'; x.fillRect(0, 0, 64, 128); x.fillRect(0, 0, 128, 64); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 7); t.colorSpace = THREE.SRGBColorSpace; return t; };
/* the tablecloth, knotted: one big soft lump with four ears, and something in it that objects */
const bundle = () => { const g = new THREE.Group(), geo = new THREE.SphereGeometry(.8, 34, 24), A = geo.attributes.position; for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i), a = Math.atan2(z, x), up = cl((y + .1) / .9), k = 1 + (.03 + .13 * up) * sin(a * 11 + y * 2) - .5 * up * up; A.setXYZ(i, x * k, y * (1 + .1 * up), z * k); } geo.computeVertexNormals(); add(g, solid(geo, toon(0xffffff, { map: gingham() }), .02)); add(g, solid(new THREE.TorusGeometry(.2, .065, 10, 22).rotateX(PI / 2), toon(GREEN), .012), 0, .86); for (let i = 0; i < 4; i++) { const e = solid(new THREE.ConeGeometry(.13, .46, 10).translate(0, .2, 0), toon(0xe9b9a6), .012); e.rotation.set(sin(i * PI / 2 + .5) * .85, 0, cos(i * PI / 2 + .5) * .85); add(g, e, 0, .88); } return g; };
const curtain = () => { const g = new THREE.Group(), geo = new THREE.PlaneGeometry(1.7, 2.5, 60, 10).translate(0, -1.25, 0), A = geo.attributes.position; for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i); A.setXYZ(i, x * (1 - .05 * sin(-y * 1.2)), y - .05 * abs(sin(x * 9)) * (y < -2.4 ? 1 : 0), .085 * sin(x * 17) * (.5 - y * .25)); } geo.computeVertexNormals(); g.cloth = add(g, new THREE.Mesh(geo, toon(PLUM, { side: THREE.DoubleSide }))); add(g.cloth, solid(new THREE.CapsuleGeometry(.045, 1.6, 5, 12).rotateZ(PI / 2), toon(GOLD), .01), 0, -2.42, .03); add(g, solid(new THREE.CapsuleGeometry(.05, 1.9, 6, 12).rotateZ(PI / 2), toon(GOLD), .012)); for (const s of [-1, 1]) add(g, solid(new THREE.SphereGeometry(.11, 16, 12), toon(GOLD), .012), s * 1.03, 0); for (let i = 0; i < 7; i++) add(g, solid(new THREE.TorusGeometry(.075, .018, 8, 16).rotateY(PI / 2), toon(0xf0d48a), .006), (i / 6 - .5) * 1.6, -.02); return g; };
const card = () => { const g = new THREE.Group(); add(g, solid(new THREE.BoxGeometry(.98, .62, .04), toon(PLUM), .014)); add(g, new THREE.Mesh(new THREE.PlaneGeometry(.94, .58), words(['Not at', 'home'], 256, 158)), 0, 0, .024); return g; };

SCENES.ghost = {
  /* tucked in on both sides, and told to sleep */
  D: {
    me: [[4, null], [22, 'gtuck', 420, .65], [30, 'gpinch', 360, .7]], foe: [[4, null], [70, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie } = c, two = s.more, out = two ? 60 : 30, mid = o.vx + d * lie[0], on = ease(span(T, 3, 9)) * (1 - ease(span(T, out + 2, out + 11))); q.show.me.length = 3; if (two) q.show.me[2] = [64, 'gread', 340, .7]; else q.show.me[2] = [32, 'gpinch', 360, .7];
      if (c.mine) { A.x = (mid - d * 1.25 - f.vx) * on; A.z = -.3 * on; } q.stay = out + 14; const go = ease(span(T, out + 3, out + 12)), g = put(v, q, 'bed', () => { const G = new THREE.Group(); G.q = add(G, quilt(1.5, .62)); G.p = add(G, pillow()); return G; });
      const down = span(T, 7, 13), flap = hump(T, 13, 20); g.visible = T > 5 && go < 1; g.position.set(mid, -go * 1.1, .05); g.q.position.y = (1 - down * down) * 2.2; g.q.rotation.z = d * .3 * (1 - down); g.q.scale.set(1, 1 + .22 * flap + (T > 20 ? .05 * sin(T * .22) : 0), 1); g.p.position.set(d * .95, .2 + (1 - pop(span(T, 5, 10))) * 1.2, 0);
      q.ov = T > 13 && T < 22 ? { fy: .78 + .12 * abs(sin(T * .9)), by: .9 + .12 * abs(cos(T * .9)) } : null;
      if (two) { const b = put(v, q, 'book', book), k = span(T, 24, 29) * (1 - span(T, 55, 59)); b.visible = k > .02; b.position.set(f.vx + d * .62, 1.52 + .02 * sin(T * .2), .1); b.rotation.set(.75, 0, -d * .12); b.scale.setScalar(max(.01, pop(k)) * 1.15); b.leaf.rotation.z = PI * .92 * ease(((T - 30) / 12) % 1); }
      c.at(13, () => { v.puff(mid, 9, 1.2); v.c.shake = max(v.c.shake, .3); c.foe.v && (c.foe.v.sq = 4); }); c.at(out, () => { v.puff(f.vx + d * .5, 4, .6, 0xdfe8d8, 1.85); v.ring(mid, .5, .6, GLOW, .3, 1.5, .4); v.cheer = 2; }); } },
  /* gathered up by the corners, and out at the back door */
  M: {
    me: [[4, null], [90, 'gshake', 420, .7]], foe: [[4, null], [90, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, bird = o.def.rig === 'bird', on = ease(span(T, 3, 8)), off = ease(span(T, t1 + 8, t1 + 16)), shut = ease(span(T, 2, 6)), open = span(T, t1 - 1, t1 + 5); if (c.mine) A.x = (o.vx - d * 1.5 - f.vx) * on * (1 - off); q.stay = t1 + 20;
      const g = put(v, q, 'sack', bundle), y = .84 + .2 * abs(sin(T * .5)) * on; B.y = .36 * on * (1 - open) + .2 * abs(sin(T * .5)) * on * (1 - open); B.fat = 1 - .3 * shut * (1 - open); B.tip = T < t1 ? d * .25 * sin(T * .55) * on : 0; g.visible = T > 1 && open < 1; g.position.set(o.vx, y, .05); g.rotation.z = d * .28 * sin(T * .55); const k = pop(span(T, 1, 6)) * (bird ? 1.12 : 1.3) * (1 + .55 * open); g.scale.set(k * (1 + .07 * sin(T * 1.7)), k * (1 - .06 * sin(T * 1.7)) * (1 - .75 * open), k);
      q.ov = T > 5 && T < t1 ? { fy: 1.6 + .2 * sin(T * 1.1), by: 1.56 + .2 * sin(T * 1.1), lean: .14 + .1 * sin(T * 1.1) } : null;
      c.at(6, () => v.puff(o.vx, 6, .9, 0xe8ecdf, 1)); c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 16, 1.7); v.star(o.vx + d * .2, 1.3, 0, GLOW); v.chip('cone', o.vx, 1.2, CREAM, 8); v.c.shake = max(v.c.shake, .55); v.cheer = 2; }); },
    mine: (T, t1) => T >= t1 && T < t1 + 22 ? ['gdust', 420, .6] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 22 ? ['fheap', 420, .5] : null },
  /* the cord, the curtain, the card */
  B: {
    me: [[3, null], [30, 'gaway', 360, .7]], foe: [[8, 'fspin', 700, .5], [40, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, q, o } = c, x = (q.x0 ?? (q.x0 = (f.vx + o.vx) / 2)) , g = put(v, q, 'drape', curtain), K = put(v, q, 'card', card), fall = span(T, 4, 9), up = ease(span(T, 29, 36)), go = ease(span(T, 48, 56)); q.stay = 58; B.turn = -d * PI * 2 * ease(span(T, 0, 9)); if (c.mine) A.x = -d * .55 * ease(span(T, 9, 20));
      g.visible = T > 1 && go < 1; g.position.set(x, 2.62 + (1 - pop(span(T, 1, 5))) * 1.6 + go * 2.2, .35); g.rotation.y = -d * .5; g.cloth.scale.y = max(.05, fall * fall * (1 - .93 * up)) * (1 + .05 * hump(T, 9, 14)); g.cloth.rotation.z = .03 * sin(T * .5) * (1 - span(T, 9, 28));
      K.visible = T > 31 && go < 1; K.position.set(x, 1.5 + .0 * d + go * 2.2, .4); K.rotation.set(0, -d * .2, .3 * sin((T - 31) * .5) * (1 - span(T, 31, 46))); K.scale.setScalar(max(.01, pop(span(T, 31, 36))));
      c.at(9, () => { v.puff(x, 7, 1); v.c.shake = max(v.c.shake, .25); }); c.at(31, () => { v.ring(x, 1.5, .5, GLOW, .3, 1.3, .35); v.cheer = max(v.cheer, 1.6); c.foe.v && (c.foe.v.sq = 4); }); } }
};
