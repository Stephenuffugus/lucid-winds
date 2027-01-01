/* The Mummy's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, Itemised: the nearest seat is the rival. He sits, and writes all of it up, and the bill is longer than the rival is.
   Forward, Return To Sender: four turns of string and a label. Nobody asked him to deliver it by hand. He prefers to.
   Back, Out Of Office: a flick, a sign on a stick, and a sandwich he packed some time ago. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import './poses-mummy.js';
import { SCENES } from './finishshow.js';
import { strap, PAPER } from './shows-mummy.js';
import { toon, solid } from './rigs.js';
const { sin, cos, PI, abs, max, min, floor } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b)), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const step = k => ({ ffx: .05 - cos(k) * .26, ffy: .04 + max(0, sin(k)) * .13, fbx: .05 + cos(k) * .26, fby: .04 + max(0, -sin(k)) * .13 }), F = { fx: .2, fy: 1.56, fz: .25 }, N = { bx: .25, by: 1.44, bz: -.22 };
const SIT = { hx: -.05, hy: .42, twist: 0, ffx: .5, ffy: -.1, fbx: .42, fby: -.16, wrist: .1 }, PUSH = { hy: .76, lean: .74, hx: .06, twist: 0, head: -.5, wrist: .3, fx: .82, fy: .74, fz: .16, bx: .78, by: .66, bz: -.14 };

Object.assign(POSES.wrap, {
  /* down: both hands, flat, as one closes a heavy book */
  FDw: { hy: 1.05, lean: -.14, fx: .2, fy: 2.3, fz: .12, bx: .14, by: 2.18, bz: -.12, twist: 0, head: 0, ffx: .28, fbx: -.3 }, FDs: { hy: .84, lean: .56, hx: .2, fx: 1.04, fy: 1.16, fz: .06, bx: 1, by: 1.08, bz: -.06, twist: 0, head: -.2, ffx: .54, fbx: -.48, sq: .96 },
  tsit: { ...SIT, lean: -.04, ...N, ...F, head: .1, eye: .9 }, twrite: { ...SIT, lean: .12, fx: .56, fy: 1.5, fz: .16, bx: .52, by: 1.3, bz: -.16, head: .5, eye: .8, brow: .6 },
  tfind: { ...SIT, lean: -.04, fx: .3, fy: 1.9, fz: .1, bx: .54, by: 1.42, bz: -.16, head: .2, eye: 1.5, brow: 1.2, jaw: .3 }, tstamp: { ...SIT, lean: .34, fx: .62, fy: 1.3, fz: .06, bx: .54, by: 1.16, bz: -.14, head: .3, eye: .5, sq: .95 },
  /* forward: both palms, low, and a shove */
  FMw: { hy: .82, lean: .44, hx: -.08, fx: .2, fy: .9, fz: .2, bx: .16, by: .8, bz: -.18, twist: 0, head: -.1, ffx: .3, fbx: -.42 }, FMs: { hy: .88, lean: .42, hx: .22, fx: 1.12, fy: 1.14, fz: .06, bx: 1.06, by: 1, bz: -.06, twist: 0, head: -.1, ffx: .58, fbx: -.5 },
  tpush: PUSH, tdust: { hy: 1.02, lean: -.08, hx: -.06, fx: .56, fy: 1.5, fz: .06, bx: .56, by: 1.38, bz: -.06, twist: 0, head: .3, eye: .7, ffx: .2, fbx: -.24 },
  /* back: the near wrist, once, like somebody shaking out a napkin */
  FBw: { ...F, hy: .98, lean: -.06, hx: -.08, bx: -.3, by: 1.7, bz: -.2, twist: 1.1, head: .1, ffx: .26, fbx: -.34 }, FBs: { ...F, hy: .97, lean: .2, hx: .18, bx: 1.18, by: 1.62, bz: -.02, twist: -1.1, head: -.02, ffx: .48, fbx: -.44 },
  tstroll: { ...F, ...N, hy: 1, lean: -.05, twist: .1, head: -.1, eye: .7 }, tlunch: { ...N, hy: 1.01, lean: -.02, fx: .52, fy: 1.76, fz: .1, twist: .1, head: .22, eye: .8, ffx: .17, fbx: -.19 }, tbite: { ...N, hy: 1.01, lean: .04, fx: .34, fy: 1.98, fz: .06, twist: .1, head: .2, eye: .3, jaw: .9, ffx: .17, fbx: -.19 },
  /* and when the joke is on him: as stiff as he was the day they finished him */
  fdrag: { rot: 1.42, y: .2, lean: .06, hx: 0, fx: .2, fy: 2.02, bx: -.1, by: 1.95, ffx: .2, ffy: .12, fbx: .08, fby: .06, head: .2, eye: 1.3 }, fsat: { rot: 1.5, y: .2, lean: .26, hx: 0, fx: .7, fy: 1.5, bx: .6, by: 1.3, ffx: .5, ffy: .34, fbx: .36, fby: .22, head: .5, eye: 1.5, sq: .96 },
  fpin: { rot: 1.5, y: .2, lean: 0, hx: 0, fx: .1, fy: 2, bx: -.1, by: 1.9, ffx: .14, ffy: .1, fbx: -.04, fby: .04, head: .06, eye: .15 }, fheap: { rot: .5, y: .04, hx: -.5, hy: .4, lean: .44, head: .5, fx: .3, fy: .6, bx: -.36, by: .4, ffx: .54, ffy: .1, fbx: .38, fby: .05, eye: .15 },
  fspin: { lean: -.3, hx: -.1, hy: .9, head: -.4, fx: .7, fy: 1.75, fz: .3, bx: -.6, by: 1.6, ffx: .3, ffy: .2, fbx: -.16, fby: .02, eye: .15 }
});

const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; }, palms = r => r.P && r.P.arms && r.P.arms[0].t ? r.P.arms.map(a => r.body.localToWorld(V(...a.t))) : null;
const LINEN = 0xeadfc2, RUST = 0xc4492c, TEAL = 0x2e9c93, WOOD = 0x9a6a3c, INK = '#3a2b22';
const box = (w, h, d, c, o = .016) => solid(new THREE.BoxGeometry(w, h, d), toon(c), o);
/* a board with words on it, in the letters of the show */
const board = (rows, w, h, bg, ink = INK) => { const c = document.createElement('canvas'); c.width = 512; c.height = 512 * h / w | 0; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = ink; g.lineWidth = 12; g.strokeRect(20, 20, c.width - 40, c.height - 40); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = rows.length; rows.forEach(([t, s], i) => { g.font = `400 ${s}px Slab, Georgia, serif`; const k = min(1, 420 / g.measureText(t).width); g.font = `400 ${s * k | 0}px Slab, Georgia, serif`; g.fillText(t, 256, c.height * (i + 1) / (n + 1) + (n > 1 ? (i - (n - 1) / 2) * 14 : 4)); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon(0xffffff, { map: t })); return m; };
/* the bill: a sheet in his hand, and the rest of it, which goes on down over the side */
const ROWS = [...Array(30)].map((_, i) => [...Array(7)].map((_, j) => i % 2 || j === 0 || j === 6 ? PAPER : i % 10 === 8 ? RUST : j === 5 || j < 2 + (i * 7 % 4) ? 0x6b5a48 : PAPER));
const bill = () => { const g = new THREE.Group(); g.s = strap({ g }, PAPER, 60, .36, ROWS); return g; };
const stamp = () => { const g = new THREE.Group(), a = solid(new THREE.CylinderGeometry(.055, .075, .24, 12), toon(WOOD), .018), k = solid(new THREE.SphereGeometry(.085, 14, 10), toon(WOOD), .018), b = solid(new THREE.CylinderGeometry(.14, .14, .07, 16), toon(RUST), .018); a.position.y = -.02; k.position.y = .13; b.position.y = -.16; g.add(a, k, b); return g; };
const inked = () => { const g = new THREE.Group(), m = toon(RUST, { side: THREE.DoubleSide }); g.add(new THREE.Mesh(new THREE.RingGeometry(.085, .12, 24), m)); for (const r of [.7, -.7]) { const x = new THREE.Mesh(new THREE.PlaneGeometry(.14, .032), m); x.rotation.z = r; g.add(x); } return g; };
/* a parcel: turns of linen round whoever it is, string over them, and a label */
const parcel = () => { const g = new THREE.Group(); g.turns = [...Array(5)].map((_, i) => { const m = solid(new THREE.CylinderGeometry(1, 1, 1, 26, 1, true), toon(i % 2 ? 0xd9caa4 : LINEN, { side: THREE.DoubleSide }), 0); m.rotation.z = PI / 2; m.castShadow = true; const h = new THREE.Group(); h.add(m); h.band = m; g.add(h); return h; }); g.cord = solid(new THREE.TorusGeometry(1, .05, 8, 30), toon(RUST), 0); g.cord.rotation.y = PI / 2; g.add(g.cord);
  g.knot = new THREE.Group(); for (const s of [-1, 1]) { const l = solid(new THREE.TorusGeometry(.13, .038, 8, 18), toon(RUST), .01); l.position.set(s * .14, .06, 0); l.scale.y = .66; l.rotation.z = s * .5; g.knot.add(l); } g.add(g.knot); g.tag = new THREE.Group(); g.tag.add(board([['RETURN', 120], ['TO SENDER', 100]], .62, .36, '#f4e7c4', '#a8331f')); g.add(g.tag); return g; };
const notice = () => { const g = new THREE.Group(), post = box(.075, 1.5, .075, WOOD), back = box(1.18, .74, .06, WOOD, .022), face = board([['Out to lunch', 92], ['Back in 1000 years', 62]], 1.08, .64, '#f4e7c4'); post.position.y = .7; back.position.set(0, 1.42, .05); face.position.set(0, 1.42, .085); for (const m of [post, back]) m.castShadow = true; g.add(post, back, face); return g; };
const lunch = () => { const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-.16, -.1); s.lineTo(.16, -.1); s.lineTo(0, .14); s.closePath(); const slab = (c, d, z, k = 1) => { const m = solid(new THREE.ExtrudeGeometry(s, { depth: d, bevelThickness: .012, bevelSize: .014, bevelSegments: 2 }), toon(c), .012); m.position.z = z; m.scale.setScalar(k); g.add(m); }; slab(0xf0d7a0, .035, -.065); slab(0x7fb24a, .016, -.012, 1.1); slab(0xd8563c, .016, .014, 1.04); slab(0xf0d7a0, .035, .045); return g; };

SCENES.mummy = {
  D: {
    me: [[4, null], [15, 'tsit', 460, .7], [33, 'twrite', 420, .6], [40, 'tfind', 460, .55], [56, 'tstamp', 1000, .6]], foe: [[4, null], [66, 'fpin', 360, .6]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie } = c, two = s.more, end = two ? 58 : 38, on = ease(span(T, 3, 11)) * (1 - ease(span(T, end, end + 8))), hop = .5 * hump(T, 3, 11) + .4 * hump(T, end, end + 8); if (!c.mine) { for (const k of ['bill', 'stamp', 'mark']) if (q[k]) q[k].visible = false; return; }
      A.x = (o.vx + d * (lie[0] - .12) - f.vx) * on; A.y = (lie[1] - .1) * on + hop; A.turn = -d * .3 * on; if (!two && T > 33) q.ov = null; else q.ov = T > 15 && T < 33 ? { fy: 1.5 + .05 * sin(T * 1.5), fx: .56 + .05 * sin(T * .8), head: .46 + .06 * sin(T * .4) } : null;
      c.at(11, () => { v.puff(o.vx + d * lie[0], 6, .9); v.c.shake = max(v.c.shake, .2); c.foe.v && (c.foe.v.sq = 4); }); B.y = two ? .2 * hump(T, 42, 49) : 0;
      const P = palms(c.me), show = span(T, 13, 17) * (1 - span(T, end - 2, end + 4)), b = put(v, q, 'bill', bill); b.visible = show > .02 && !!P; const st = two && put(v, q, 'stamp', stamp), mk = two && put(v, q, 'mark', inked); if (st) { st.visible = b.visible && T > 32; mk.visible = b.visible && T >= 42; } if (!b.visible) return;
      const h = P[1], long = .3 + 2.6 * ease(span(T, 15, 33)), Z = h.z + .3, top = V(h.x + d * .1, h.y + .34 * show, h.z + .04), L = [top, V(h.x + d * .13, h.y + .1, h.z + .09), V(h.x + d * .17, h.y - .14, h.z + .16)]; let x = h.x + d * .2, y = h.y - .14, left = long; for (let i = 1; i <= 9; i++) { const go = long / 9, floorY = .05; if (y - go > floorY) { y -= go; x += d * .02 * sin(i + T * .2); } else { y = floorY + .03 * (i % 2); x += d * go * .9; } L.push(V(x, y, Z + .04 * sin(i * 1.3 + T * .12))); } b.s.set(L, V(.94, 0, -.34 * d), show);
      if (st) { const g = P[0]; st.position.set(g.x + d * .04, g.y + .02, g.z + .08); st.rotation.z = -d * (T > 40 ? .5 : .1); mk.position.set(h.x + d * .17, h.y - .2, h.z + .24); mk.rotation.set(0, d * .1, .2); mk.scale.setScalar(1.25 + .9 * (1 - span(T, 42, 47))); c.at(42, () => { v.c.shake = max(v.c.shake, .36); v.cheer = 2; c.foe.v && (c.foe.v.sq = 5); }); }
    } },
  M: {
    me: [[4, null], [90, 'tpush', 460, .7]], foe: [[4, null], [90, 'fpin', 520, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q, lie } = c, t1 = 7 + s.n, done = T >= t1, R = max(.34, lie[1] * .64), roll = abs(sin(T * .34)); q.ov = T > 4 && !done ? step(T * .8) : null;
      if (!done) { B.y = .1 * ease(span(T, 4, 8)) + .05 * roll; A.x = d * max(0, abs(o.vx - f.vx) - .95) * ease(span(T, 4, 9)); } else B.y = .3 * hump(T, t1, t1 + 8);
      const p = put(v, q, 'parcel', parcel), gone = ease(span(T, t1 + 2, t1 + 9)), cx = o.vx + d * lie[0], cy = lie[1] * .5 + .1 + (done ? 0 : B.y); p.visible = gone < 1; p.position.set(cx, cy, 0);
      p.turns.forEach((h, i) => { const k = ease(span(T, 1 + i * 1.3, 5 + i * 1.3)), w = .24, r = R * (1 + .05 * (i % 2)) * (1 + gone * .7); h.visible = k > .02; h.position.x = d * (i - 2) * .2; h.rotation.z = .1 * (i % 2 ? 1 : -1); h.band.scale.set(r * (1 + .5 * (1 - k)), w * (1 - gone), r * (1 + .5 * (1 - k))); });
      const tie = ease(span(T, 6, 10)); p.cord.visible = p.knot.visible = p.tag.visible = tie > .02; const r = R * 1.1 * (1 + gone * .7); p.cord.scale.set(r, r, 1.2); p.knot.position.set(0, r, 0); p.knot.scale.setScalar(tie * 1.3 * (1 - gone) + .01); p.tag.position.set(d * .02, .03, r * 1.02); p.tag.rotation.set(-.12, 0, .1 + .07 * sin(T * .7)); p.tag.scale.setScalar(tie * 1.25 * (1 - gone) + .01);
      if (!done && (q.dust = (q.dust || 0) + c.k) > 6) { q.dust = 0; v.puff(o.vx + d * lie[0] * 2, 4, .9); }
      c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 14, 1.7); v.star(o.vx + d * .3, 1, 0, 0xffffff); v.chip('cone', o.vx, .7, LINEN, 9, -d); v.c.shake = max(v.c.shake, .6); v.cheer = 2; });
    },
    mine: (T, t1) => T >= t1 && T < t1 + 22 ? ['tdust', 420, .6] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 22 ? ['fheap', 420, .5] : null
  },
  B: {
    me: [[3, null], [23, 'tstroll', 420, .7], [33, 'tlunch', 320, .6], [37, 'tbite', 700, .6], [43, 'tlunch', 420, .6], [47, 'tbite', 700, .6], [56, 'tlunch', 360, .6]], foe: [[13, 'fspin', 560, .5], [30, null]],
    play(v, c) { const { T, A, d, f, q, o, s } = c; q.stay = 62; A.flip = T > 5 && T < 26 ? 1 : 0; A.fat = 1 - .8 * max(hump(T, 3, 7), hump(T, 24, 28)); q.ov = T > 4 && T < 23 ? step(T * .62) : null;
      const g = put(v, q, 'sign', notice), k = span(T, 4, 10), off = span(T, 54, 61), x = s.ax + d * .1; g.visible = k > 0 && off < 1; g.position.set(x, -1.9 * (1 - ease(k)) - 1.9 * off * off + .12 * hump(T, 10, 15), -.62); g.scale.setScalar(1.25); g.rotation.set(0, 0, d * (.16 * sin((T - 10) * .7) * (1 - span(T, 10, 24)) - .04));
      c.at(9, () => { v.puff(x, 7, .9); v.c.shake = max(v.c.shake, .16); }); c.at(3, () => { v.puff(o.vx - d * .3, 7, 1); v.cheer = max(v.cheer, 1.2); });
      const P = palms(c.me), l = put(v, q, 'lunch', lunch), bites = (T > 35) + (T > 45); l.visible = !!P && c.mine && T > 24 && T < 58; if (!l.visible) return; l.position.copy(P[0]).add(V(d * .04, .13, .1)); l.rotation.set(0, d * .4, d * .3); l.scale.setScalar(1.9 * ease(span(T, 24, 29)) * (1 - .22 * bites) * (1 - span(T, 52, 58)) + .01);
      for (const t of [35, 45]) c.at(t, () => v.chip('cone', l.position.x, l.position.y, 0xf0d7a0, 4, d)); } }
};
