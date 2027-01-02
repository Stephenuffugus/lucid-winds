/* Baba Yaga's three other endings of a combo, drawn. The rules are in finishes.js, the words in books/data.js.
   Down, Seconds: you are lying down anyway. A bowl on the chest, three ladles out of the pot, and if there is more, the bowl goes on your head.
   Forward, Out You Go: the broom, the whole way to the boards, with everything else that was on the floor.
   Back, Close The Door: one push, the door shuts after you, and she is off in the mortar before you look up. */
import * as THREE from './vendor/three.module.min.js';
import { POSES } from './poses.js'; import { makePot } from './poses-baba.js';
import { SCENES } from './finishshow.js';
import { toon, ball } from './rigs.js';
const { sin, cos, PI, abs, max, min, sign } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), hump = (t, a, b) => sin(PI * span(t, a, b)), pop = k => k <= 0 ? .001 : k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, dice = n => { const q = sin(n * 91.7 + 7.3) * 43758.5453; return q - Math.floor(q); };

Object.assign(POSES.yaga, {
  /* down: the ladle comes over the top, like putting a lid on */
  FDw: { sp: 1, la: 2.5, hy: .8, lean: .18, hx: -.12, twist: -.5, fx: .1, fy: 1.84, bx: .1, by: .94, pe: -.1, head: -.1, ffx: .24, fbx: -.32, brow: 1, eye: 1.1 }, FDs: { sp: 1, la: -.5, hy: .58, lean: .98, hx: .2, twist: .9, fx: .74, fy: .84, bx: .1, by: .9, pe: -.3, head: -.84, ffx: .5, fbx: -.4, sq: .95 },
  bserve: { sp: 1, la: .2, hy: .5, lean: .6, hx: -.04, twist: .5, fx: .5, fy: 1.0, fz: .1, bx: -.14, by: .9, pe: -.2, head: -.4, ffx: .3, fbx: -.3, eye: .8 },
  bbowl: { hy: .6, lean: .5, hx: -.02, twist: .3, fx: .6, fy: 1.5, fz: .0, bx: -.1, by: .92, pe: -.2, head: -.3, ffx: .3, fbx: -.3, eye: 1.1, brow: 1 }, bclap: { hy: .5, lean: .96, hx: .08, twist: .7, fx: .84, fy: .74, bx: -.1, by: .9, pe: -.2, head: -.8, ffx: .36, fbx: -.34, sq: .96, eye: .5 }, bwell: { hy: .7, lean: .44, twist: .1, fx: .34, fy: 1.06, bx: .3, by: .94, pe: 0, head: -.24, eye: .8, brow: -1 },
  /* forward: the broom gets in under him */
  FMw: { br: 1, twist: 1.3, bx: -.36, by: 1.06, pe: -1.1, fx: .06, fy: 1.2, lean: .4, hx: -.16, hy: .72, head: -.3, ffx: .18, fbx: -.38 }, FMs: { br: 1, twist: -1.1, bx: .5, by: .9, pe: 1.0, fx: .44, fy: 1.2, lean: .88, hx: .2, hy: .64, head: -.74, ffx: .52, fbx: -.44, sq: 1.02 },
  bsweep: { br: 1, twist: -.5, bx: .36, by: .92, pe: .5, fx: .34, fy: 1.24, lean: .8, hx: .06, hy: .68, head: -.66 },
  bdust: { br: 1, twist: .1, bx: .3, by: .98, pe: -.05, fx: .36, fy: 1.16, lean: .44, head: -.2, eye: .6, brow: 1 },
  /* back: the flat of one big capable hand */
  FBw: { twist: -1, fx: -.06, fy: 1.24, bx: .2, by: .96, pe: 0, lean: .36, hx: -.14, head: -.3, ffx: .2, fbx: -.34 }, FBs: { twist: 1.1, fx: 1.0, fy: 1.26, bx: .0, by: .94, pe: -.3, lean: .8, hx: .2, hy: .7, head: -.66, ffx: .48, fbx: -.42 },
  bshut: { twist: .8, fx: .74, fy: 1.2, bx: .1, by: .96, pe: -.2, lean: .6, hx: .06, head: -.4, eye: .5, brow: 1 }
});

const put = (v, q, k, make) => { if (q[k]) return q[k]; const m = make(); v.s.add(m); q.bits.push(m); return q[k] = m; };
let SOFT; const soft = () => { if (SOFT) return SOFT; const g = new THREE.SphereGeometry(1, 14, 10), A = g.attributes.position, f = v => sign(v) * abs(v) ** .3 * .5; for (let i = 0; i < A.count; i++) A.setXYZ(i, f(A.getX(i)), f(A.getY(i)), f(A.getZ(i))); g.computeVertexNormals(); return SOFT = g; };
const MATS = {}, clay = c => MATS[c] ||= toon(c, { roughness: .9 }), lump = (c, x, y, z, w, h, t, r = 0) => { const m = new THREE.Mesh(soft(), clay(c)); m.position.set(x, y, z); m.scale.set(w, h, t); m.rotation.z = r; m.castShadow = true; return m; };
const grp = (...m) => { const g = new THREE.Group(); if (m.length) g.add(...m); return g; };
const SOUP = 0xe8772e, STRAW = 0xd9a94a;

/* a big glazed bowl with a poppy red band, and the soup in it, which comes up as it is filled */
const bowl = () => { const P = [[0, 0], [.12, 0], [.13, .03], [.24, .1], [.3, .22], [.31, .25], [.285, .25], [.22, .13], [0, .07]].map(p => new THREE.Vector2(...p)), g = new THREE.Group(), b = new THREE.Mesh(new THREE.LatheGeometry(P, 24), clay(0xf3ead8)), r = new THREE.Mesh(new THREE.TorusGeometry(.285, .022, 8, 28), clay(0xd2342c)); b.material.side = THREE.DoubleSide; b.castShadow = true; r.rotation.x = PI / 2; r.position.y = .185; g.add(b, r, g.soup = ball(.25, clay(SOUP), 0, .1, 0, 0)); g.soup.scale.y = .2; return g; };
/* a front door and its posts. The leaf hangs on the far post and swings */
const door = () => { const g = grp(lump(0x6f4a2c, 0, 1.06, -.6, .2, 2.16, .17), lump(0x6f4a2c, 0, 1.06, .6, .2, 2.16, .17), lump(0x845a36, 0, 2.18, 0, .27, .2, 1.56), lump(0x8b8b98, 0, .04, 0, .5, .1, 1.5)), l = g.leaf = new THREE.Group(); for (let i = 0; i < 5; i++) l.add(lump(i % 2 ? 0x1e6b5f : 0x2a8071, 0, 1.06, .11 + i * .215, .1, 1.98, .21)); for (const y of [.5, 1.7]) l.add(lump(0x39404c, .06, y, .5, .04, .09, .8), lump(0x39404c, -.06, y, .5, .04, .09, .8)); l.add(ball(.07, clay(0xffcf5a), .1, 1.05, .95, 0), ball(.07, clay(0xffcf5a), -.1, 1.05, .95, 0)); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; l.add(ball(.075, clay(0xd2342c), s * .07, 1.5 + sin(a) * .1, .55 + cos(a) * .1, 0)); } for (const s of [-1, 1]) l.add(ball(.05, clay(0xffcf5a), s * .11, 1.5, .55, 0)); l.position.z = -.55; g.add(l); return g; };
/* what was on the floor: straw, dust, a spoon, somebody's sock */
const pile = () => { const g = new THREE.Group(); for (let i = 0; i < 16; i++) g.add(lump([STRAW, 0xbf8f3a, 0x9a8468, 0xe6c06a][i % 4], (dice(i) - .5) * .9, .05 + dice(i + 9) * .2, (dice(i + 21) - .5) * .8, .3 + dice(i + 5) * .2, .09, .1, (dice(i + 33) - .5) * 1.6)); g.add(lump(0xd2342c, .2, .24, .3, .24, .1, .12, .5), lump(0xd2342c, .3, .16, .3, .11, .2, .12, .1)); return g; };

SCENES.baba = {
  /* three ladles, each from higher up. Then the bowl */
  D: {
    me: [[4, null], [26, 'bserve', 420, .7], [34, 'bbowl', 420, .6], [43, 'bclap', 1100, .6], [60, 'bwell', 300, .6]], foe: [[4, null], [60, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s, lie } = c, two = s.more, end = two ? 54 : 32, mid = o.vx + d * lie[0], on = ease(span(T, 3, 9)) * (1 - ease(span(T, end, end + 9)));
      A.x = (mid - d * .86 - f.vx) * on; A.z = -.5 * on; B.z = .1 * on; q.stay = 64; const n = T > 8 && T < 26 ? (T - 8) / 6 : 0, u = n % 1, i = Math.floor(n); q.ov = n ? { fx: lerp(.26, .8, ease(u * 2)), fy: 1.0 + (.24 + i * .12) * hump(u, 0, .7), la: lerp(-1.2, .9, ease(span(u, .25, .7))), head: -.4 + .1 * sin(T * .7), jaw: .4 * abs(sin(T * .8)) } : null;
      const px = mid - d * .36, P = put(v, q, 'kettle', makePot), pk = pop(span(T, 3, 8)) * (1 - ease(span(T, end, end + 7))); P.visible = pk > .02; P.position.set(px, .2 * pk * 1.5, .62); P.scale.setScalar(1.5 * max(.01, pk)); P.puffs.forEach((m, j) => { const a = (T * .03 + j / 3) % 1; m.position.set(.05 * sin(T * .1 + j * 2), .12 + a * .4, 0); m.scale.setScalar(.06 * sin(PI * a) + .001); });
      const W = put(v, q, 'bowl', bowl), up = two ? span(T, 27, 33) : 0, dn = two ? ease(span(T, 34, 37.6)) : 0, head = mid + d * .74, k = pop(span(T, 6, 10)) * (1 - ease(two ? span(T, 54, 60) : span(T, 25, 32))), y0 = lie[1] + .1;
      W.visible = k > .02; W.scale.setScalar(1.15 * max(.01, k)); W.position.set(lerp(mid, head, ease(up)), lerp(lerp(y0, 1.5, ease(up)), .5, dn * dn) + .06 * hump(T, 38, 44), lerp(.14, .2, up)); W.rotation.z = -d * (PI * ease(span(T, 30, 36)) * (two ? 1 : 0)) + .12 * sin((T - 38) * .9) * (T > 38 ? max(0, 1 - (T - 38) / 14) : 0); W.soup.visible = T > 12 && T < 36; W.soup.position.y = .08 + .12 * ease(span(T, 12, 27)); W.soup.scale.set(1, .2, 1).multiplyScalar(.8 + .2 * span(T, 12, 27));
      const S = put(v, q, 'drop', () => ball(.1, clay(SOUP), 0, 0, 0, 0)); S.visible = n > 0 && u > .5 && u < .98; if (S.visible) { const a = span(u, .5, .98); S.position.set(mid - d * .1 * (1 - a), lerp(1.36 + i * .12, y0 + .2, a * a), .16); S.scale.set(.9, 1.5, .9); }
      for (let j = 0; j < 3; j++) c.at(13.8 + j * 6, () => { v.chip('puff', mid, y0 + .3, SOUP, 3); if (c.foe.v) c.foe.v.sq = 2; });
      if (two) c.at(38, () => { v.chip('puff', head, .7, SOUP, 14); v.puff(head, 6, 1); v.star(head, .8, .3, 0xffffff); v.c.shake = max(v.c.shake, .4); v.cheer = 2; c.foe.v && (c.foe.v.sq = 5); });
    } },

  /* short strokes, and he goes along with the rest of it */
  M: {
    me: [[4, null], [90, 'bsweep', 480, .7]], foe: [[4, null], [90, 'fsat', 420, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, bird = o.def.rig === 'bird', on = ease(span(T, 3, 8)), off = ease(span(T, t1 + 8, t1 + 16)), k = T * .74, w = sin(T * .62); q.stay = t1 + 34;
      q.ov = T > 4 && T < t1 ? { twist: -.35 - .75 * w, bx: .3 + .2 * w, pe: .3 + .75 * w, lean: .8 + .1 * w, ffx: .08 - cos(k) * .34, ffy: .04 + max(0, sin(k)) * .2, fbx: -.02 + cos(k) * .34, fby: .04 + max(0, -sin(k)) * .2 } : null;
      if (c.mine) A.x = (o.vx - d * (1.5 + (bird ? .1 : 0)) - f.vx) * on * (1 - off); B.y = .2 * on * (1 - span(T, t1, t1 + 5)) + .05 * abs(sin(T * .6)) * on * (T < t1 ? 1 : 0); B.tip = T < t1 ? -d * (.1 + .1 * w) * on : 0;
      const H = put(v, q, 'pile', pile), up = pop(span(T, 4, 10)) * (1 - ease(span(T, t1 + 14, t1 + 24))); H.visible = up > .02; H.position.set(o.vx + d * (bird ? .2 : .62), .0, .1); H.scale.set(1.35 * up, max(.01, up), 1.1 * max(.01, up)); H.rotation.y = .2 * w;
      if (T < t1 && T > 5 && (q.dust = (q.dust || 0) + c.k) > 5) { q.dust = 0; v.puff(o.vx - d * .3, 4, .9, 0xe9cfa2); v.chip('cone', o.vx + d * .3, .4, STRAW, 2, d); }
      c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 15, 1.7, 0xe9cfa2); v.chip('cone', o.vx, .8, STRAW, 12, -d); v.star(o.vx + d * .2, 1.2, 0, 0xffffff); v.c.shake = max(v.c.shake, .6); v.cheer = 2; }); },
    mine: (T, t1) => T >= t1 + 4 && T < t1 + 30 ? ['bdust', 380, .6] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 22 ? ['fheap', 420, .5] : null
  },

  /* the door, and then the sound of somebody leaving by mortar */
  B: {
    me: [[3, null], [18, 'bshut', 420, .7], [22, 'slmort2', 900, .8], [42, 'slmort', 420, .7], [50, 'win2', 380, .6]], foe: [[10, 'fspin', 700, .5], [32, null], [41, 'fsat', 700, .5]],
    play(v, c) { const { T, A, B, d, f, q, o } = c, go = ease(span(T, 20, 40)); q.stay = 54; B.turn = -d * PI * 2 * ease(span(T, 0, 12)); B.x = d * .24 * hump(T, 4, 30);
      const x = q.dx ??= (f.vx + o.vx) / 2 + d * .1, D = put(v, q, 'door', () => { const g = door(); g.position.set(x, 0, 0); g.scale.x = d; return g; }), up = pop(span(T, 2, 7)), sink = ease(span(T, 42, 52)); D.visible = T > 2 && sink < 1; D.scale.set(d, max(.01, up), 1); D.position.y = -2.5 * sink; D.rotation.y = d * .5; D.leaf.rotation.y = -1.75 * (1 - ease(span(T, 9, 15)) ** 2) + .05 * hump(T, 15, 20);
      if (c.mine && T > 20 && T < 44) { A.y = .2 * abs(sin(PI * span(T, 20, 40) * 3)); A.tip = .16 * d * sin(T * .5); A.z = .3 * hump(T, 20, 42); }
      c.at(15, () => { v.puff(x, 8, 1.1); v.star(x + d * .2, 1.4, .2, 0xffffff); v.c.shake = max(v.c.shake, .4); v.cheer = max(v.cheer, 1.6); c.foe.v && (c.foe.v.sq = 5); }); for (const n of [21, 27, 33]) c.at(n, () => { v.puff(f.vx + d * .4, 4, .9); c.me.v && (c.me.v.sq = -4); }); c.at(41, () => v.puff(f.vx, 6, 1)); }
  }
};
