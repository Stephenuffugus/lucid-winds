/* The three other endings of a combo, drawn. finishes.js says what they do and when; here two bodies act it out between the blow and the getting up.
   Each fighter has three small scenes, D M and B. A scene is two lists of poses (mine and theirs: [until this tick, pose, how quick, how loose]) and a play(v, c), which writes where the two
   bodies stand besides where the rules have them: c.A mine, c.B theirs { x, z, y, turn, tip, flip }. Everything here is laid over the picture and none of it is told to the rules, so nobody is
   ever hurt, moved or held by a picture. When he does something else, or the scene is over, what was laid over him runs out in a tenth of a second and he stands where he really is. */
import * as THREE from './vendor/three.module.min.js';
import { toon, ball } from './rigs.js';
import { POSES, BASE_POSE } from './poses.js';
import { apart } from './finishes.js';
import { HALF } from './sim.js';
import { pumpkin } from './rigs2.js';
import { horses } from './clay/horse.js';

const PI = Math.PI, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = q => (q = cl(q), q * q * (3 - 2 * q)), lerp = (a, b, t) => a + (b - a) * t, span = (t, a, b) => cl((t - a) / (b - a)), hump = (t, a, b) => Math.sin(PI * span(t, a, b));
const REC = () => ({ x: 0, z: 0, y: 0, turn: 0, tip: 0, flip: 0, fat: 1 });
/* where the middle of somebody lying on his back is, seen from his feet, and how high the top of it */
const LIES = { bird: [.3, .78], squatch: [.82, .62], rider: [.85, .5], puppet: [.85, .42], count: [.85, .46], gorgon: [.64, .44], patch: [.85, .5], wrap: [.85, .44], king: [.72, .48], wolf: [.86, .5] }, lies = f => LIES[f.def.rig] || LIES.puppet;
LIES.alien = [.66, .42];
LIES.gingerbread = [.66, .42];
LIES.ghost = [.66, .42];
LIES.mothman = [.9, .5];
LIES.minotaur = [.84, .52];
LIES.piper = [.88, .46];
LIES.cyclops = [.9, .5];
LIES.rumpel = [.5, .4];
LIES.phoenix = [.8, .5];
LIES.hood = [.85, .46];
LIES.yaga = [.72, .5];
LIES.jack = [.84, .6];
LIES.humpty = [.62, .96];
LIES.steel = [.85, .5];
LIES.kraken = [.9, .5];
const run = (k, s = 1) => ({ ffx: .05 - Math.cos(k) * .34 * s, ffy: .04 + Math.max(0, Math.sin(k)) * .2 * s, fbx: .05 + Math.cos(k) * .34 * s, fby: .04 + Math.max(0, -Math.sin(k)) * .2 * s });
export const SCENES = {};

/* the poses everybody needs for being somebody else's joke: dragged by the feet, sat on, folded up at the foot of the boards */
const all = (P) => { for (const r of ['puppet', 'gorgon', 'rider', 'squatch', 'count']) Object.assign(POSES[r], P); };
all({
  fdrag: { rot: 1.42, y: .2, lean: .12, hx: 0, fx: .2, fy: 2.02, bx: -.1, by: 1.95, ffx: .34, ffy: .18, fbx: .22, fby: .08, head: .2, eye: 1.3 },
  fsat: { rot: 1.5, y: .2, lean: .3, hx: 0, fx: .72, fy: 1.5, bx: .6, by: 1.3, ffx: .55, ffy: .42, fbx: .42, fby: .3, head: .55, eye: 1.5, sq: .96 },
  fpin: { rot: 1.5, y: .2, lean: .02, hx: 0, fx: .1, fy: 2, bx: -.1, by: 1.9, ffx: .2, ffy: .14, fbx: -.06, fby: .05, head: .1, eye: .15 },
  fheap: { rot: .5, y: .04, hx: -.55, hy: .36, lean: .5, head: .6, fx: .3, fy: .5, bx: -.4, by: .3, ffx: .6, ffy: .12, fbx: .42, fby: .06, eye: .15 },
  fspin: { lean: -.3, hx: -.1, hy: .86, head: -.5, fx: .7, fy: 1.75, fz: .3, bx: -.6, by: 1.6, ffx: .3, ffy: .2, fbx: -.16, fby: .02, eye: .15 }
});
Object.assign(POSES.bird, {
  fdrag: { rot: 2.3, y: .95, nx: .5, ny: 1.3, head: .3, wx: -.1, wy: 1.3, wo: .6, ffx: .5, ffy: .16, fbx: .34, fby: .1, eye: 1.3, beak: .8 },
  fsat: { rot: 2.78, y: 1.17, nx: .95, ny: 1, head: -.5, wx: .3, wy: 1.2, wo: .8, ffx: .5, ffy: .3, fbx: .3, fby: .25, eye: 1.5, beak: 1.1 },
  fpin: { rot: 2.78, y: 1.17, nx: .72, ny: 1.3, head: .1, wx: .2, wy: 1.14, wo: .8, ffx: .3, ffy: .1, fbx: .16, fby: .04, eye: .15, beak: .3 },
  fheap: { rot: .8, y: .1, hy: .5, nx: .5, ny: .9, head: .8, wx: -.1, wy: .3, wo: .6, ffx: .5, ffy: .2, fbx: .35, fby: .1, eye: .15, beak: .4 },
  fspin: { lean: -.35, nx: -.2, ny: 1.6, head: -.8, wx: .3, wy: 1.4, wo: .8, beak: 1.1, eye: .15, ffx: .35, ffy: .2 }
});

/* run the scene that goes with w.fin, and put both bodies back when it stops */
export function finish(v, w, alpha, dt) {
  const s = w.fin; let q = v.ending;
  if (s && s !== (q && q.s)) { const f = w.f[s.i], show = SCENES[f.id] && SCENES[f.id][s.k]; if (q) done(v, q); q = v.ending = show && !w.cine ? { s, w, show, i: s.i, T: 0, A: REC(), B: REC(), a: 1, b: 1, did: new Set(), bits: [] } : null; }
  if (!q) return; if (q.w !== w || w.cine || w.snap || v.pass) { done(v, q); return; }
  const on = w.fin === q.s, mine = on && !!q.s.with; if (on) q.T = q.s.t + (w.stop > 0 ? 0 : alpha); else q.T += dt * 60;
  if (!mine) q.a -= dt * 10; if (!on) q.b -= dt * 10; if (q.a <= 0 && q.b <= 0 && !(q.stay > q.T)) { done(v, q); return; }
  const f = w.f[q.i], o = w.f[1 - q.i], me = v.rigs[q.i], foe = v.rigs[1 - q.i], T = q.T, c = { T, q, s: q.s, f, o, me, foe, d: q.s.dir, lie: lies(o), A: mine ? Object.assign(q.A, REC()) : REC(), B: on ? Object.assign(q.B, REC()) : REC(), mine, on, k: dt * 60,
    at: (t, fn) => { if (T >= t && !q.did.has(t) && T < t + 9) { q.did.add(t); fn(); } } };
  if (on || q.stay > T) q.show.play(v, c);
  /* the shot runs a little ahead of whoever is being taken to the boards, so that he is in the picture when he arrives */
  const ahead = on && q.s.k === 'M' ? q.s.dir * .95 * span(T, 3, 9) * (1 - span(T, 7 + q.s.n, 16 + q.s.n)) : on && q.s.k === 'B' && mine ? -q.s.dir * .85 * span(T, 0, 5) * (1 - span(T, 15, 30)) : 0; v.lead = lerp(v.lead || 0, ahead, 1 - Math.exp(-14 * dt));
  [[me, f, q.A, q.a], [foe, o, q.B, q.b]].forEach(([r, g, R, k]) => { k = ease(k); if (!(k > 0) || !r.root) return; g.vx += R.x * k; r.z += R.z * k; r.fly += R.y * k; r.tip += R.tip * k; if (R.fat !== 1) r.fat *= lerp(1, R.fat, k); if (R.turn) r.turn += R.turn * k; if (R.flip && k > .5) r.mirror = -g.dir; });
}
function done(v, q) { q.bits.forEach(m => v.free(m)); q.bits = []; if (q.gone && !v.pass && !v.rigs[q.i].root.visible) v.rigs[q.i].show(true); if (q.bald) v.rigs[q.i].bald = false; v.ending = null; v.lead = 0; }
export function finishPose(v, w, f) {
  const q = v.ending; if (!q || w.fin !== q.s || w.cine || w.snap || w.stop > 0 && q.T < 1) return null; const mine = f.i === q.i; if (mine && !q.s.with) return null;
  const late = (mine ? q.show.mine : q.show.theirs), z = late && q.s.k === 'M' ? late(q.T, 7 + q.s.n) : null, n = z ? [0, ...z] : late && q.T >= 7 + q.s.n ? null : (mine ? q.show.me : q.show.foe).find(e => q.T < e[0]); if (!n || !n[1] || !POSES[f.def.rig][n[1]]) return null; if (!mine && f.st !== 'down' && f.st !== 'ko') return null;
  const a = { key: n[1], k: n[2], z: n[3] }, ov = mine ? q.ov : q.fov; if (ov) a.ov = Object.assign({}, ov); return a;
}
const prop = (v, q, m) => { v.s.add(m); q.bits.push(m); return m; };

/* ---------- the goose ---------- */
Object.assign(POSES.bird, {
  FDw: { nx: -.15, ny: 1.98, head: -.35, wx: -.2, wy: 1.95, wo: .6, lean: -.28, y: .12, puff: 1.1, ffx: .3, ffy: .1 }, FDs: { nx: 1.36, ny: 1, head: .75, beak: .9, wx: .5, wy: 1.5, wo: .6, lean: .5, hx: .16, sq: 1.04, y: .04 },
  FMw: { hy: .46, hx: -.24, lean: -.16, nx: .02, ny: .98, head: .25, wx: -.95, wy: .95, wo: .5, sq: .84, eye: .7 }, FMs: { nx: 1.55, ny: .4, head: .05, beak: 1, lean: .36, hy: .54, hx: .18, wx: -.95, wy: 1.15, wo: .5, ffx: .5, fbx: -.5 },
  FBw: { wx: -.95, wy: 1.25, wo: .5, lean: -.22, hx: -.1, nx: .15, ny: 1.55, head: .25, eye: .8 }, FBs: { wx: 1.18, wy: 1.2, wo: 0, lean: .2, hx: .14, nx: .05, ny: 1.8, head: -.25, beak: .9, ffx: .4, fbx: -.35 },
  gohop: { nx: .62, ny: 1.62, head: .1, wx: -.4, wy: 1.95, wo: .8, lean: -.1, beak: .8, ffx: .3, ffy: .34, fbx: .05, fby: .3, sq: 1.1 },
  gosit: { hy: .36, nx: .34, ny: 1.32, head: .1, wx: -.5, wy: .48, wo: .3, puff: 1.24, sq: .78, lean: -.05, eye: .25, ffx: .34, ffy: .02, fbx: .2, fby: .02 },
  gosmug: { hy: .4, nx: .2, ny: 1.52, head: -.3, yaw: .8, wx: -.52, wy: .55, wo: .18, puff: 1.2, sq: .92, lean: -.12, eye: .2, ffx: .34, ffy: .02, fbx: .2, fby: .02 },
  gotake: { hy: .42, nx: .95, ny: .62, head: .8, beak: .9, wx: -.6, wy: .7, wo: .3, lean: .25, puff: 1.1, ffx: .3, fbx: .1 },
  goshove: { nx: 1.42, ny: .44, head: .05, beak: .3, lean: .4, hy: .52, hx: .14, wx: -1, wy: 1.05, wo: .6 },
  goskid: { nx: .1, ny: 1.55, head: -.3, lean: -.42, hx: -.2, hy: .56, wx: .2, wy: 1.5, wo: .8, beak: .6, ffx: .62, ffy: .02, fbx: .34, fby: .02 },
  gotell: { nx: 1.1, ny: 1.35, head: -.1, beak: 1.3, wx: -.5, wy: 1.75, wo: .6, lean: .18, hx: .06 },
  gofled: { nx: 1.1, ny: .9, head: -.1, beak: .5, lean: .3, hy: .6, wx: -.7, wy: 1.3, wo: .7, eye: 1.4 },
  gohonk: { nx: .95, ny: 1.75, head: -.45, beak: 1.5, wx: -.7, wy: 1.95, wo: .6, lean: .1, y: .03, sq: 1.08 }
});
const EGG = 0xf5ead0;
SCENES.goose = {
  /* up in the air with both wings, and down on the middle of them like something on a nest. A wriggle, a look at the seats. She helps herself and is off. The second time the nest is not empty */
  D: {
    me: [[3, null], [9.5, 'gohop', 700, .6], [13, 'gosit', 900, .4], [18, 'gosmug', 330, .5], [22, 'gotake', 900, .6], [28, 'gohop', 620, .6], [46, 'gotell', 260, .5], [66, 'gosmug', 170, .6]],
    foe: [[3, null], [9.5, 'fpin', 300, .6], [13, 'fsat', 1500, .35], [18, 'fsat', 300, .4], [22, 'fpin', 260, .5], [26, 'fsat', 700, .4]],
    play(v, c) { const { T, A, B, d, lie, f, o, q } = c, on = ease(span(T, 3, 9.5)) * (1 - ease(span(T, 21, 27))), seat = Math.max(0, lie[1] - .2);
      const mid = o.vx + d * lie[0] - f.vx; A.x = mid * on; A.y = seat * ease(span(T, 4, 8)) * (1 - ease(span(T, 23, 27))) + .5 * hump(T, 3, 9.8) + .4 * hump(T, 20.5, 27.5); A.tip = (T > 12 && T < 18 ? Math.sin(T * 1.5) * .1 : 0) - .2 * hump(T, 3, 9.5); A.z = .05 * on;
      c.at(3.5, () => { v.puff(f.vx, 5, 1); v.chip('feather', f.vx, 1.2, 0xffffff, 3); });
      c.at(9.5, () => { c.foe.press = 1; c.foe.wall = false; c.me.v.sq = -5; v.puff(o.vx + d * lie[0], 12, 1.5); v.chip('feather', o.vx + d * lie[0], .9, 0xffffff, 5); v.c.shake = Math.max(v.c.shake, .34); v.cheer = Math.max(v.cheer, 1.5); });
      if (!c.s.more) return; q.stay = 60; if (T < 20) return;
      const ex = o.vx + d * lie[0] * .8; let e = q.egg; if (!e) { e = q.egg = prop(v, q, ball(.2, toon(EGG))); e.scale.set(1, 1.28, 1); q.ex = ex; }
      /* it sits where she sat, rocks, rocks harder, and that is the end of it */
      const roll = span(T, 27, 32), y = lerp(lie[1] + .12, .27, roll * roll), rock = T > 28 ? Math.sin(T * 1.9) * .32 * span(T, 28, 36) : 0; e.position.set(q.ex - d * .55 * roll, y, .34 * roll + .05); e.rotation.z = rock; const grow = T > 32 ? 1 + .18 * span(T, 32, 36) : 1; e.scale.set(grow, 1.28 * grow, grow); e.visible = T < 36;
      c.at(36, () => { const x = e.position.x; v.star(x, .45, 0, 0xffd23f); v.chip('cone', x, .5, EGG, 14); v.chip('feather', x, .9, 0xffffff, 4); v.puff(x, 16, 1.9); v.puff(x, 6, 1.4, null, .8); v.c.shake = Math.max(v.c.shake, .45); v.cheer = 2; c.foe.v.lean = -7; c.foe.v.sq = -4; });
    } },
  /* down at the floor, them by the feet, and a run that has no idea how it will stop */
  M: {
    me: [[5, null], [70, 'goshove', 900, .6]], foe: [[4, null], [90, 'fdrag', 420, .6]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, k = T * 1.25; q.ov = null; q.fov = null;
      const feet = o.vx - d * (o.def.rig === 'bird' ? .5 : .42); if (T < t1) { const on = ease(span(T, 4, 9)); A.x = (feet - d * 1.28 - f.vx) * on; q.ov = T > 5 ? { ...run(k, 1.15), y: Math.abs(Math.sin(k)) * .07, hy: .54 + Math.sin(k * 2) * .03 } : null; B.tip = Math.sin(k) * .04; if (c.on && (q.dust = (q.dust || 0) + c.k) > 3) { q.dust = 0; v.puff(o.vx + d * .9, 2, .8); } }
      else A.x = (feet - d * 1.28 - f.vx) * (1 - ease(span(T, t1, t1 + 5)));
      c.at(t1, () => { c.foe.press = 1; c.foe.wall = false; v.puff(o.vx, 14, 1.7); v.puff(o.vx + d * .4, 8, 1.3, null, 1); v.chip('feather', f.vx, 1, 0xffffff, 7); v.star(o.vx + d * .2, 1, 0, 0xffffff); v.c.shake = Math.max(v.c.shake, .5); v.cheer = Math.max(v.cheer, 1.8); });
    },
    mine: (T, t1) => T < t1 ? null : T < t1 + 7 ? ['goskid', 700, .45] : T < t1 + 22 ? ['gotell', 420, .45] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 20 ? ['fheap', 620, .4] : null
  },
  /* one slap with the whole wing. She is gone before it has finished, and has the last word from over there */
  B: {
    me: [[2, null], [20, 'gofled', 700, .6], [25, 'goskid', 600, .5], [36, 'gohonk', 800, .4], [52, 'gosmug', 200, .6]],
    foe: [[6, 'fspin', 900, .5], [24, null]],
    play(v, c) { const { T, A, B, d, f, o, q } = c, k = T * 1.35; A.flip = T > 3 && T < 20 ? 1 : 0; A.turn = T < 3 ? 0 : T < 6 ? 0 : 0; q.ov = T > 2 && T < 20 ? { ...run(k, 1.2), wy: 1.3 + Math.sin(T * 1.7) * .5 } : T >= 27 && T < 36 ? { head: -.45 + Math.sin(T * 2.4) * .12 } : null; A.y = .12 * Math.abs(Math.sin(T * .5)) * (T < 20 ? 1 : 0);
      B.turn = -d * PI * 2 * ease(span(T, 0, 9)); if (c.mine && T < 20 && (q.dust = (q.dust || 0) + c.k) > 4) { q.dust = 0; v.puff(f.vx, 2, .8); if (T < 12) v.chip('feather', f.vx, 1, 0xffffff, 1); }
      c.at(21, () => v.puff(f.vx - d * .2, 7, 1.1)); c.at(27, () => { v.ring(f.vx + d * .9, 1.75, .2, 0xffffff, .2, 1.1, .3, d * 3, 1); v.ring(f.vx + d * .7, 1.75, .2, 0xffd23f, .12, .8, .36, d * 2, 1); v.cheer = Math.max(v.cheer, 1.2); });
    } }
};

/* ---------- the count ---------- */
Object.assign(POSES.count, {
  FDw: { lean: -.18, hx: -.12, hy: 1.06, twist: 0, fx: .6, fy: 1.95, bx: -.5, by: 1.95, fan: 1.3, head: -.15, jaw: .6, brow: 1.7, stoop: 0, eye: 1.2 },
  FDs: { lean: .62, hx: .3, hy: .86, twist: 0, fx: 1.12, fy: 1.3, bx: 1.02, by: 1.14, bz: .05, fan: 1.2, head: .1, jaw: .8, ffx: .62, fbx: -.5, stoop: .6 },
  FMw: { lean: -.1, hx: -.06, twist: .7, fx: -.1, fy: 1.5, bx: -.3, by: 1.1, head: -.1, brow: 1.6, eye: .7, stoop: .2 },
  FMs: { lean: .3, hx: .2, twist: -.5, fx: 1.14, fy: 1.42, bx: -.3, by: 1.05, head: .05, brow: 1.2, ffx: .5, fbx: -.42, stoop: .2 },
  FBw: { lean: -.12, hx: -.08, twist: 1.1, fx: -.25, fy: 1.7, bx: -.2, by: 1.05, head: .1, eye: .55, stoop: 0 },
  FBs: { lean: .2, hx: .16, twist: -.9, fx: 1.2, fy: 1.6, bx: -.25, by: 1.05, head: .12, eye: .55, ffx: .42, fbx: -.35, stoop: 0 },
  drswoop: { hy: .95, lean: .45, fx: .75, fy: 1.85, bx: -.55, by: 1.85, twist: 0, fan: 1.35, jaw: .7, head: .2, ffx: .4, fbx: -.4, ffy: .1, stoop: .3 },
  drunder: { hy: .46, lean: 1.05, hx: -.12, fx: .78, fy: .62, bx: -.55, by: 1.05, twist: 0, fan: 1.35, jaw: .8, head: .5, ffx: .3, fbx: -.5, stoop: 1 },
  drwipe: { hy: 1, lean: -.14, fx: .34, fy: 1.58, bx: -.3, by: 1.05, twist: 0, fan: .1, jaw: 0, head: -.1, eye: .35, brow: 1.4, stoop: 0 },
  drwalk: { hy: .98, lean: -.06, hx: 0, twist: -.2, fx: .8, fy: 1.66, bx: -.34, by: 1.05, bz: .1, head: -.18, eye: .5, brow: 1.5, stoop: 0 },
  drchuck: { hy: .94, lean: .35, hx: .15, twist: -.6, fx: 1.15, fy: 1.35, bx: -.35, by: 1.1, head: 0, ffx: .5, fbx: -.35, stoop: 0 },
  drdust: { hy: 1, lean: -.08, twist: 0, fx: .36, fy: 1.28, bx: .3, by: 1.2, bz: -.02, head: -.15, eye: .4, brow: 1.5, stoop: 0 },
  drflare: { hy: 1.05, lean: -.12, head: -.15, fx: .7, fy: 1.78, bx: -.7, by: 1.74, twist: 0, fan: 1.3, jaw: .3, brow: 1.7, stoop: 0 },
  dryawn: { hy: .99, lean: -.1, head: -.3, fx: .28, fy: 1.64, bx: -.25, by: 1, twist: 0, fan: 0, jaw: 1, eye: .15, stoop: .1 }
});
/* by the scruff: on his toes, arms all over the place, his own feet running to keep up */
all({ fcollar: { lean: -.16, hx: .05, hy: 1.02, y: .06, head: .3, fx: .55, fy: 1.5, fz: .3, bx: .4, by: 1.1, bz: -.2, twist: 0, eye: 1.4 } }); POSES.bird.fcollar = { ny: 1.75, nx: .12, head: .35, y: .1, hy: .82, lean: -.3, wx: -.4, wy: 1.3, wo: .8, beak: 1, eye: 1.5 };
const DUSK = 0x4a3a63;
/* the cloak when it is over somebody: a round of cloth that stands up over whatever is moving under it, in folds down to the floor */
const SEGS = 40, RINGS = 12;
function tent() { const g = new THREE.BufferGeometry(), P = new Float32Array((SEGS + 1) * (RINGS + 1) * 3), I = []; for (let r = 0; r < RINGS; r++) for (let i = 0; i < SEGS; i++) { const a = r * (SEGS + 1) + i, b = a + SEGS + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } g.addGroup(0, (RINGS - 2) * SEGS * 6, 0); g.addGroup((RINGS - 2) * SEGS * 6, 2 * SEGS * 6, 1); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I);
  const o = new THREE.Group(), m = new THREE.Mesh(g, [toon(0x26222f, { side: THREE.DoubleSide }), toon(0xa32630, { side: THREE.DoubleSide })]); m.castShadow = true; m.frustumCulled = false; o.add(m);
  /* up 0 to 1 how high it stands, w half its length, and two heads under it that go up and down by turns */
  o.lay = (up, w, t) => { let n = 0; for (let r = 0; r <= RINGS; r++) { const u = r / RINGS; for (let i = 0; i <= SEGS; i++) { const a = i / SEGS * PI * 2, c = Math.cos(a), z = Math.sin(a), fold = (Math.pow(.5 + .5 * Math.sin(a * 9 + Math.sin(a * 2) * 1.3 + t * .05), 2) - .35) * .24 * u * u + Math.sin(a * 4 + 1) * .05 * u, R = Math.pow(u, .8) * (1 + fold), x = c * R * w, zz = z * R * .74;
      const k1 = Math.exp(-((x + w * .42) ** 2 + zz * zz) / .3) * (.32 + .2 * Math.sin(t * 1.25)), k2 = Math.exp(-((x - w * .4) ** 2 + zz * zz) / .26) * (.16 + .2 * Math.max(0, Math.sin(t * 1.7 + 2))); P[n++] = x; P[n++] = Math.max(.02, up * ((1 - u ** 2.6) * .72 + k1 + k2) * (1 - u ** 7)) + Math.max(0, fold) * .4 + (r === RINGS ? .1 + .05 * Math.sin(a * 7 + t * .4) : 0); P[n++] = zz; } } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); };
  return o; }
SCENES.dracula = {
  /* the whole cloak goes up, and comes down over both of them. What goes on under there is his business. Out again, a finger to the corner of the mouth */
  D: {
    me: [[3, null], [9, 'drswoop', 600, .6], [21, 'drunder', 560, .7], [27, 'drflare', 520, .6], [30, 'drwipe', 300, .7], [41, 'drunder', 480, .7], [47, 'drflare', 420, .6], [70, 'drwipe', 260, .7]],
    foe: [[3, null], [41, 'fpin', 360, .6]],
    play(v, c) { const { T, A, B, d, lie, f, o, q, s } = c, two = s.more, bird = o.def.rig === 'bird', on = ease(span(T, 3, 9)) * (1 - ease(span(T, 21, 27))) + (two ? ease(span(T, 29, 34)) * (1 - ease(span(T, 41, 47))) : 0); q.ov = null; q.fov = null;
      const mid = o.vx + d * (lie[0] - .5) - f.vx; A.x = mid * on; A.z = -.22 * on; const sip = T > 9 && T < 21 || two && T > 34 && T < 41; if (sip) { q.ov = { head: .5 + Math.sin(T * 1.25) * .16, lean: 1.05 + Math.sin(T * 1.25) * .05 }; const w = Math.sin(T * 1.4); if (T < 41) q.fov = { ffy: .42 + w * .22, fby: .34 - w * .22, ...(bird ? {} : { fx: .28 + w * .2, fy: 2.05, bx: .2 - w * .2, by: 2 }), eye: 1.7 }; }
      const over = T < 27 ? span(T, 8, 11) * (1 - span(T, 20.5, 23.5)) : two ? span(T, 33, 36) * (1 - span(T, 40.5, 43.5)) : 0; if (over > 0 && !q.tent) q.tent = prop(v, q, tent()); if (q.tent) { const t = q.tent, off = T > 20 && T < 27 || T > 40; t.visible = over > .02; t.position.set(o.vx + d * (lie[0] - .18) - (off ? d * 1.1 * (1 - over) : 0), off ? .5 * (1 - over) : 0, .12); t.scale.set(lerp(.5, 1, over), 1, lerp(.5, 1, over)); t.lay(ease(over) * (1.12 + .5 * hump(T, 8, 13)), 1.2, T); } q.under = over > .55; if (q.under || q.gone) { q.gone = q.under ? 1 : 0; c.me.show(!q.under); }
      c.at(9, () => { c.foe.press = 1; c.foe.wall = false; v.puff(o.vx + d * lie[0], 9, 1.2, DUSK); v.c.shake = Math.max(v.c.shake, .22); }); c.at(18, () => v.chip('cone', o.vx + d * lie[0], .7, 0xa9302c, 8)); c.at(36, () => v.chip('cone', o.vx + d * lie[0], .7, 0xa9302c, 8)); c.at(24, () => { v.puff(f.vx, 5, 1, DUSK); v.cheer = Math.max(v.cheer, 1.2); });
    } },
  /* turned about by the collar and walked to the door, one hand behind his back. At the door, a push. Then he dusts his hands */
  M: {
    me: [[3, null], [90, 'drwalk', 420, .7]], foe: [[4, 'fspin', 700, .6], [90, 'fcollar', 460, .5]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, k = T * .95, bird = o.def.rig === 'bird'; q.ov = null; q.fov = null; const on = ease(span(T, 3, 8));
      if (T < t1) { B.flip = T > 5 ? 1 : 0; B.turn = T < 5 ? -d * PI * .5 * span(T, 2, 5) : d * PI * .5 * (1 - span(T, 5, 8)); A.x = (o.vx - d * (bird ? .8 : .98) - f.vx) * on; A.z = -.1 * on; if (T > 4) { q.ov = { ...run(k, .85), y: Math.abs(Math.sin(k)) * .03 }; q.fov = { ...run(k * 1.7 + 1, .75), y: (bird ? .1 : .06) + Math.abs(Math.sin(k * 1.7)) * .05 }; } B.tip = -d * .1 * on; }
      else { B.flip = T < t1 + 5 ? 1 : 0; A.x = (o.vx - d * 1.15 - f.vx) * (1 - ease(span(T, t1, t1 + 8))); }
      c.at(t1 - 1, () => { c.me.v.sq = 3; }); c.at(t1 + 1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 14, 1.6); v.star(o.vx + d * .3, 1.3, 0, 0xffffff); v.c.shake = Math.max(v.c.shake, .45); v.cheer = Math.max(v.cheer, 1.6); });
    },
    mine: (T, t1) => T < t1 - 2 ? null : T < t1 + 7 ? ['drchuck', 1100, .5] : T < t1 + 24 ? ['drdust', 320, .6] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 5 ? ['fcollar', 900, .5] : T < t1 + 22 ? ['fheap', 420, .5] : null
  },
  /* the back of one hand, not even looking. A little cloud where he stood, another far away, and him in it, yawning */
  B: {
    me: [[3, null], [6, 'drflare', 900, .6], [27, 'drflare', 900, .6], [50, 'dryawn', 300, .6], [60, 'drwipe', 200, .7]],
    foe: [[6, 'fspin', 800, .5], [24, null]],
    play(v, c) { const { T, A, B, d, f, o, q } = c; B.turn = -d * PI * 2 * ease(span(T, 0, 10)); const gone = c.mine && T > 5.5 && T < 20; if (gone) { q.gone = 1; c.me.show(false); } else if (q.gone) { q.gone = 0; c.me.show(true); }
      c.at(5, () => { v.puff(f.vx, 18, 1.5, DUSK, 1); v.puff(f.vx, 10, 1.2, DUSK, .3); }); if (gone && (q.dust = (q.dust || 0) + c.k) > 1.6) { q.dust = 0; v.puff(f.vx, 3, .7, DUSK, .5 + .4 * Math.sin(T)); }
      if (T > 20 && T < 24) A.fat = lerp(.7, 1, ease(span(T, 20, 24))); c.at(20, () => { v.puff(f.vx, 16, 1.5, DUSK, 1); c.me.v.sq = 5; v.cheer = Math.max(v.cheer, 1.2); });
    } }
};

/* ---------- medusa ---------- */
Object.assign(POSES.gorgon, {
  FDw: { lean: -.25, hx: -.1, hy: 1.12, twist: 0, fx: .45, fy: 2.1, bx: .3, by: 2.1, head: -.1, eye: .5, sq: 1.08 },
  FDs: { lean: .5, hx: .24, hy: .9, twist: 0, fx: 1.16, fy: 1.28, bx: 1.1, by: 1.2, bz: -.1, head: .3, eye: 1.2, ffx: .5, fbx: -.5 },
  FMw: { lean: -.2, hx: -.14, twist: 0, fx: .2, fy: 1.35, bx: .15, by: 1.2, head: -.05, eye: 1.4 },
  FMs: { lean: .5, hx: .26, twist: 0, fx: 1.15, fy: 1.5, bx: 1.15, by: 1.2, bz: -.05, head: -.05, eye: 1.5, ffx: .55, fbx: -.5 },
  FBw: { lean: .1, hx: -.16, twist: 1.4, fx: -.1, fy: 1.6, bx: -.5, by: 1.5, head: .1, eye: .5 },
  FBs: { hy: .6, lean: -.4, hx: .1, ffx: 1.3, ffy: .5, fbx: -.15, fx: -.3, fy: 1.4, bx: -.6, by: 1, head: -.25, eye: .5 },
  mdlook: { lean: .72, hx: .02, hy: .74, twist: 0, fx: .78, fy: 1.1, bx: .76, by: .98, bz: -.1, head: -.1, eye: 1.5, sq: 1 },
  mdbrush: { lean: -.1, hy: 1, twist: .3, fx: .3, fy: 1.72, bx: -.3, by: 1.1, head: -.25, eye: .5 },
  mdkiss: { lean: .05, hy: 1, twist: 0, fx: .22, fy: 1.66, bx: -.2, by: 1.1, head: .05, eye: .25 },
  mdblow: { lean: .25, hx: .08, hy: 1.02, twist: -.2, fx: .95, fy: 1.55, bx: -.35, by: 1.05, head: -.1, eye: .9 },
  mdpush: { lean: .4, hx: .06, hy: .86, twist: 0, fx: 1.12, fy: 1.42, bx: 1.12, by: 1.12, bz: -.05, head: -.1, eye: .7 },
  mdadmire: { lean: -.2, hy: 1.02, twist: .2, fx: .36, fy: 1.5, bx: -.3, by: 1.15, head: .2, eye: .8 },
  mdgo: { lean: -.06, hy: 1.04, twist: .2, fx: .2, fy: 1.2, bx: -.55, by: 1.9, bz: .1, head: -.3, eye: .35 }
});
all({
  fknee: { hy: .46, hx: -.1, lean: -.06, head: -.35, twist: 0, fx: .3, fy: .85, bx: -.15, by: .8, ffx: .14, ffy: .05, fbx: -.55, fby: .05, eye: 1.6 },
  fknees: { hy: .46, hx: -.1, lean: -.3, head: -.45, twist: 0, fx: .6, fy: 1.35, bx: .45, by: 1.5, ffx: .14, ffy: .05, fbx: -.55, fby: .05, eye: 1.8 },
  fstatue: { hy: .95, hx: 0, lean: -.1, twist: 0, head: -.1, fx: .55, fy: 1.75, bx: .4, by: 1.4, bz: -.2, ffx: .22, ffy: .03, fbx: -.18, fby: .03, eye: 1.7 }
});
Object.assign(POSES.bird, { fknee: { hy: .36, nx: .2, ny: 1.25, head: -.5, wx: -.45, wy: .6, wo: .3, eye: 1.7, beak: .6, lean: 0, ffx: .2, fbx: .05 }, fknees: { hy: .36, nx: .05, ny: 1.35, head: -.7, wx: .4, wy: 1.2, wo: .6, eye: 1.8, beak: 1.2, lean: -.1, ffx: .2, fbx: .05 }, fstatue: { nx: .1, ny: 1.75, head: -.2, wx: .3, wy: 1.5, wo: .9, beak: 1.1, eye: 1.7, hy: .74 } });
const heart = () => { const s = new THREE.Shape(); s.moveTo(0, -.2); s.bezierCurveTo(-.32, .02, -.2, .26, 0, .11); s.bezierCurveTo(.2, .26, .32, .02, 0, -.2); const g = new THREE.ExtrudeGeometry(s, { depth: .06, bevelEnabled: true, bevelThickness: .05, bevelSize: .045, bevelSegments: 4, curveSegments: 10 }); return new THREE.Mesh(g, toon(0xff7f98)); };
const JADE = 0x7fe08a, GRIT = 0xb9bbb0;
SCENES.medusa = {
  /* down by the shoulders until they have to look up. She leans in. Nose to nose, and then they are not moving any more. She leaves them like that and they topple by themselves */
  D: {
    me: [[3, null], [20, 'mdlook', 420, .75], [28, 'mdbrush', 300, .7], [32, 'mdkiss', 460, .7], [42, 'mdblow', 560, .55], [70, 'mdbrush', 200, .7]],
    foe: [[10, 'fknee', 620, .6], [18, 'fknee', 300, .6], [25, 'fknees', 1500, .6], [31, 'fpin', 500, .5]],
    play(v, c) { const { T, A, B, d, f, o, q, s } = c; q.fov = T > 10 && T < 18 ? { fx: .3 + Math.sin(T * 3.1) * .05, bx: -.15 - Math.sin(T * 3.1) * .05 } : null; const bird = o.def.rig === 'bird'; A.x = (o.vx - d * (bird ? 1.45 : 1.36) - f.vx) * ease(span(T, 3, 9)) * (1 - ease(span(T, 21, 28)));
      if (c.on && T > 17 && T < 31) { c.foe.grey = Math.max(c.foe.grey || 0, .85 * span(T, 17, 19) * (1 - span(T, 27, 31))); if (T < 25) c.foe.hold = 1; }
      c.at(8, () => { c.foe.press = .6; c.foe.wall = false; v.puff(o.vx, 7, 1.1); }); c.at(17.5, () => { const x = (f.vx + A.x + o.vx) / 2;  v.chip('cone', o.vx, .6, GRIT, 5); v.c.shake = Math.max(v.c.shake, .2); v.cheer = Math.max(v.cheer, 1.3); }); c.at(28, () => { v.puff(o.vx + d * .9, 9, 1.3); v.chip('cone', o.vx + d * .9, .5, GRIT, 8); });
      if (!s.more) return; q.stay = 56; c.at(34, () => { q.kiss = prop(v, q, heart()); q.kx = f.vx + d * .95; }); if (q.kiss) { const u = span(T, 34, 41), tx = o.vx + d * (T < 38 ? .9 : .5); q.kiss.visible = u < 1; q.kiss.position.set(lerp(q.kx, tx, u), lerp(1.55, .75, u * u) + .25 * hump(u, 0, 1), .35); q.kiss.scale.setScalar(lerp(.5, 1.15, ease(u * 2))); q.kiss.rotation.z = Math.sin(T * .9) * .2; }
      c.at(41, () => { const x = o.vx + d * .5; v.chip('cone', x, .8, 0xff8fa5, 9); v.chip('cone', x, .6, GRIT, 5); c.foe.v.sq = -3; c.foe.v.lean = -4; });
    } },
  /* they have gone stiff in the middle of a shout. She leans them back a little and wheels them out, like moving a statue one has never liked */
  M: {
    me: [[4, null], [90, 'mdpush', 460, .7]], foe: [[90, 'fstatue', 1200, .8]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, on = ease(span(T, 3, 8)); q.ov = null; const reach = o.def.rig === 'squatch' ? 1.72 : 1.58;
      if (T < t1 + 11) { c.foe.hold = T > 4 ? 1 : 0; c.foe.grey = Math.max(c.foe.grey || 0, .8 * span(T, 1, 5) * (1 - span(T, t1 + 8, t1 + 11))); }
      if (T < t1) { A.x = (o.vx - d * reach - f.vx) * on; B.tip = -d * (.24 * on + Math.sin(T * 1.9) * .025); q.ov = { lean: .42 + Math.sin(T * .55) * .07, hy: .86 + Math.sin(T * 1.1) * .03 }; if ((q.dust = (q.dust || 0) + c.k) > 3) { q.dust = 0; v.puff(o.vx - d * .1, 2, .8); } }
      else { const u = T - t1, rock = -.24 * Math.cos(u * .75) * Math.exp(-u * .16); A.x = (o.vx - d * reach - f.vx) * (1 - ease(span(T, t1 + 2, t1 + 12))); B.tip = d * (u < 11 ? rock : 0); }
      c.at(t1, () => { c.foe.press = .7; c.foe.wall = true; v.puff(o.vx, 12, 1.5); v.chip('cone', o.vx, 1.2, GRIT, 12); v.star(o.vx + d * .3, 1.3, 0, 0xffffff); v.c.shake = Math.max(v.c.shake, .42); v.cheer = Math.max(v.cheer, 1.5); }); c.at(t1 + 11, () => v.chip('cone', o.vx, 1, GRIT, 12));
    },
    mine: (T, t1) => T < t1 + 2 ? null : T < t1 + 26 ? ['mdadmire', 260, .7] : null, theirs: (T, t1) => T < t1 + 11 ? null : T < t1 + 24 ? ['fheap', 420, .5] : null
  },
  /* she turns her back, and the tail does the rest. One look over the shoulder, one hand up, and she is gone */
  B: {
    me: [[4, null], [21, 'mdgo', 420, .7], [34, 'mdbrush', 300, .7], [50, 'mdadmire', 160, .8]],
    foe: [[6, 'fspin', 800, .5], [24, null]],
    play(v, c) { const { T, A, B, d, f, o, q } = c; B.turn = -d * PI * 2 * ease(span(T, 0, 10)); B.y = .5 * hump(T, 0, 11);
      if (c.mine) { A.flip = T > 5 && T < 20 ? 1 : 0; A.turn = T < 5 ? -d * PI * .5 * span(T, 3, 5) : T < 8 ? d * PI * .5 * (1 - span(T, 5, 8)) : T > 17 && T < 20 ? -d * PI * .5 * span(T, 17, 20) : T >= 20 && T < 23 ? d * PI * .5 * (1 - span(T, 20, 23)) : 0; } q.ov = T > 5 && T < 20 ? { hx: Math.sin(T * .7) * .07, by: 1.9 + Math.sin(T * 1.2) * .16 } : null;
      c.at(1, () => v.c.shake = Math.max(v.c.shake, .3)); c.at(23, () => v.puff(f.vx, 5, .9));
    } }
};

/* ---------- bigfoot ---------- */
Object.assign(POSES.squatch, {
  FDw: { lean: -.34, hx: -.18, hy: 1, twist: .2, fx: .5, fy: 1.75, bx: -.6, by: 1.6, head: .1, ffx: .5, ffy: .95, fbx: -.2, sq: 1.03 },
  FDs: { lean: -.3, hx: .1, hy: .9, twist: 0, fx: .3, fy: 1.7, bx: -.75, by: 1.45, head: .2, ffx: 1.25, ffy: .95, fbx: -.15, sq: 1.03 },
  FMw: { lean: .25, hx: -.25, hy: .66, twist: .9, fx: .1, fy: .95, bx: -.5, by: 1, head: .2, sq: .9 },
  FMs: { lean: .72, hx: .36, hy: .72, twist: .8, fx: .7, fy: .95, bx: -.3, by: .9, head: .1, ffx: .7, fbx: -.55, sq: 1.02 },
  FBw: { lean: -.25, hx: -.12, twist: 0, fx: .2, fy: 1.45, bx: .1, by: 1.3, head: .1 },
  FBs: { lean: .48, hx: .24, twist: 0, fx: 1.18, fy: 1.45, bx: 1.16, by: 1.3, bz: -.05, head: .05, ffx: .55, fbx: -.5 },
  bgup: { lean: -.3, hy: 1, fx: .6, fy: 1.95, bx: -.7, by: 1.85, twist: 0, head: .35, ffx: .55, ffy: 1, fbx: -.05, fby: .03, sq: 1.06 },
  bgdown: { lean: .2, hx: .06, hy: .86, fx: -.28, fy: .98, bx: -.42, by: .98, twist: 0, head: .45, ffx: .5, ffy: .44, fbx: -.2, fby: .04, sq: .92 },
  bgpose: { lean: -.14, hx: .04, hy: .96, fx: .62, fy: 1.9, bx: -.42, by: 1, twist: -.2, head: -.2, ffx: .5, ffy: .44, fbx: -.2, fby: .04 },
  bgup2: { lean: -.28, hy: 1, fx: .6, fy: 1.95, bx: -.7, by: 1.85, twist: 0, head: .35, fbx: .5, fby: 1, ffx: -.05, ffy: .03, sq: 1.06 },
  bgdown2: { lean: .22, hx: .06, hy: .86, fx: -.28, fy: .98, bx: -.42, by: .98, twist: 0, head: .45, fbx: .52, fby: .44, ffx: -.2, ffy: .04, sq: .92 },
  bgcarry: { lean: .12, hy: .9, hx: 0, twist: 0, fx: .5, fy: 2, bx: -.4, by: 1.95, head: .1, jaw: .5 },
  bgram: { lean: .6, hx: .3, hy: .82, twist: 0, fx: .85, fy: 1.85, bx: .2, by: 1.9, head: .1, ffx: .6, fbx: -.55 },
  bgproud: { lean: -.12, hy: .96, fx: -.24, fy: 1.02, bx: -.4, by: 1.02, twist: 0, head: -.15 },
  bgaway: { lean: .1, hy: .88, hx: -.04, fx: .35, fy: 1, bx: -.45, by: .95, twist: .5, head: -.1, yaw: .5 },
  bgstill: { lean: .05, hy: .9, hx: 0, fx: .5, fy: 1.05, bx: -.5, by: 1, twist: .6, head: .1, yaw: .7, ffx: .4, fbx: -.4, eye: 1.5 }
});
SCENES.bigfoot = {
  /* one foot up, and up, and a look at where it is going. Then down. He stands on it with a hand in the air like a man on a mountain. And he has two of them */
  D: {
    me: [[3, null], [9, 'bgup', 560, .6], [14, 'bgdown', 1500, .5], [22, 'bgpose', 300, .6], [26, null], [34.5, 'bgup2', 460, .6], [41, 'bgdown2', 1500, .5], [62, 'bgproud', 200, .7]],
    foe: [[3, null], [10, 'fpin', 360, .6], [14, 'fsat', 1500, .35], [22, 'fpin', 260, .5], [26, 'fsat', 240, .6]],
    play(v, c) { const { T, A, B, d, lie, f, o, q, s } = c, two = s.more, on = ease(span(T, 3, 9)) * (1 - ease(span(T, 20, 26))) + (two ? ease(span(T, 27, 33)) * (1 - ease(span(T, 40, 47))) : 0); q.ov = null;
      const top = lie[1]; A.x = (o.vx + d * (lie[0] - .5) - f.vx) * on; A.z = -.16 * on; if (T > 9 && T < 22) q.ov = { ffy: top, ffx: .5 + (T > 15 && T < 20 ? Math.sin(T * 1.6) * .07 : 0) }; if (T > 35 && T < 41) q.ov = { fby: top, fbx: .5 };
      const stamp = x => { c.foe.press = 1; c.foe.wall = false; v.puff(x, 16, 1.8); v.chip('puff', x, .5, 0xc9a27a, 6); v.c.shake = Math.max(v.c.shake, .55); v.cheer = Math.max(v.cheer, 1.6); }; c.at(10.5, () => { stamp(o.vx + d * lie[0]); v.star(o.vx + d * lie[0], .5, 0, 0xffffff); });
      if (T > 11 && T < 20) c.foe.press = Math.max(c.foe.press || 0, .35); if (two) { q.stay = 50; c.at(36, () => { stamp(o.vx + d * lie[0]); c.foe.v.sq = -4; }); }
    } },
  /* up on the shoulder, stiff as a log, and the boards are opened with the thick end */
  M: {
    me: [[3, null], [90, 'bgcarry', 560, .6]], foe: [[90, 'flog', 620, .65]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, k = T * .95, bird = o.def.rig === 'bird', high = o.def.rig === 'squatch' ? 1.5 : bird ? 1.2 : 1.62, on = ease(span(T, 2, 8)), mid = lies(o)[0]; q.ov = null; q.fov = null;
      const fall = span(T, t1 + 4, t1 + 11); if (T < t1 + 5) { const ram = T < t1 - 4 ? 0 : T < t1 ? -.35 * span(T, t1 - 4, t1 - 1.5) + .35 * span(T, t1 - 1.5, t1) : 0; B.x = -d * (mid + .42 - ram) * on; A.x = (o.vx - d * (.5 - ram) - f.vx) * on; B.y = high * on + Math.abs(Math.sin(k)) * .07 * on + .5 * hump(T, 2, 9); B.tip = Math.sin(k) * .04; if (T > 4 && T < t1) { q.ov = { ...run(k, 1.1), y: Math.abs(Math.sin(k)) * .07 }; q.fov = { ffy: .2 + Math.sin(k * 2) * .1, fby: .06 - Math.sin(k * 2) * .1 }; } }
      else { B.x = -d * (mid + .42) * (1 - ease(fall)); B.y = high * (1 - fall * fall); A.x = (o.vx - d * .5 - f.vx) * (1 - ease(span(T, t1 + 5, t1 + 12))); }
      c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx + d * .5, 16, 1.8, null, 1.6); v.star(o.vx + d * .7, 1.7, 0, 0xffffff); v.c.shake = Math.max(v.c.shake, .6); v.cheer = 2; }); c.at(t1 + 11, () => { c.foe.press = 1; c.foe.wall = false; v.puff(o.vx, 14, 1.6); v.c.shake = Math.max(v.c.shake, .3); });
    },
    mine: (T, t1) => T < t1 - 1 ? null : T < t1 + 6 ? ['bgram', 900, .5] : T < t1 + 24 ? ['bgproud', 260, .7] : null, theirs: (T, t1) => T < t1 + 10 ? null : T < t1 + 24 ? ['fheap', 380, .5] : null
  },
  /* one shove. And then, as always when anybody looks properly, there is not quite one of him */
  B: {
    me: [[4, null], [21, 'bgaway', 1100, .6], [40, 'bgstill', 300, .7]],
    foe: [[6, 'fspin', 760, .5], [24, null]],
    play(v, c) { const { T, A, B, d, f, o, q } = c, k = T * .42; B.turn = -d * PI * ease(span(T, 0, 6)) * 2; if (c.mine) { A.flip = T > 5 && T < 21 ? 1 : 0; A.turn = T < 5 ? -d * PI * .5 * span(T, 3, 5) : T < 8 ? d * PI * .5 * (1 - span(T, 5, 8)) : T > 18 && T < 21 ? -d * PI * .5 * span(T, 18, 21) : T >= 21 && T < 24 ? d * PI * .5 * (1 - span(T, 21, 24)) : 0; } q.ov = T > 4 && T < 20 ? { ...run(k, 1.5), twist: 0, fx: Math.cos(k) * .95, fy: 1, bx: -Math.cos(k) * .95, by: 1, y: 0 } : null; /* long steps and long arms: the walk in the one photograph there is of him */
      const soft = span(T, 2, 7) * (1 - span(T, 36, 44)); if (c.me.blur) c.me.film = soft; /* out of focus, as in the fight: clay/blur.js */
      c.at(3, () => v.puff(f.vx, 8, 1.2)); c.at(22, () => v.puff(f.vx, 5, .9));
    } }
};
all({ flog: { rot: 1.5, y: .1, hx: 0, hy: .93, lean: 0, twist: 0, fx: .1, fy: 1.05, bx: -.06, by: 1.05, ffx: .14, ffy: .12, fbx: -.06, fby: .06, head: -.1, eye: 1.8 } }); POSES.bird.flog = { rot: 2.78, y: 1.17, nx: .6, ny: 1.55, head: .1, wx: -.3, wy: .9, wo: .1, ffx: .3, ffy: .1, fbx: .16, fby: .05, eye: 1.7, beak: .5 };

/* ---------- the monk ---------- */
Object.assign(POSES.puppet, {
  FDw: { hy: .5, hx: -.1, lean: -.05, twist: 0, fx: .45, fy: 1.3, bx: .4, by: 1.15, bz: .1, head: -.1, ffx: .1, ffy: .2, fbx: -.15, fby: .04, eye: 1.4, sq: .86 },
  FDs: { hy: .46, hx: -.2, lean: -.42, twist: 0, fx: .3, fy: 1.15, bx: -.75, by: .2, head: .25, ffx: 1.28, ffy: .2, fbx: -.1, fby: .04, eye: 1.6, sq: .95 },
  FMw: { hy: 1, lean: -.15, twist: .6, fx: .1, fy: 1.95, bx: -.5, by: 1.75, head: -.2, eye: 1.5 },
  FMs: { hy: .92, lean: .4, hx: .2, twist: -.2, fx: 1.12, fy: 1.4, bx: 1.02, by: 1.1, head: 0, ffx: .55, fbx: -.45, eye: 1.5 },
  FBw: { hy: 1, lean: -.05, twist: .9, fx: .05, fy: 1.9, fz: .2, bx: -.2, by: 1.05, head: .1, eye: .7 },
  FBs: { hy: .98, lean: .24, hx: .14, twist: -.3, fx: 1.1, fy: 1.72, bx: -.25, by: 1.1, head: .12, ffx: .38, fbx: -.3, eye: .7 },
  rkick: { hy: .5, hx: -.12, lean: -.22, twist: 0, fx: .42, fy: 1.2, bx: .38, by: 1.08, bz: .1, head: -.05, ffx: .95, ffy: .42, fbx: -.12, fby: .04, eye: 1.6, sq: .92 },
  rkick2: { hy: .5, hx: -.12, lean: -.22, twist: 0, fx: .42, fy: 1.2, bx: .38, by: 1.08, bz: .1, head: -.05, fbx: .95, fby: .42, ffx: -.12, ffy: .04, eye: 1.6, sq: .92 },
  rleap: { hy: 1.05, lean: -.18, twist: 0, fx: .8, fy: 2.05, bx: -.8, by: 2, head: -.35, ffx: .55, ffy: .5, fbx: -.55, fby: .45, eye: 1.6, sq: 1.08 },
  rhey: { hy: .96, lean: -.15, twist: 0, fx: .7, fy: 1.95, bx: -.62, by: 1.85, head: -.3, ffx: .42, fbx: -.34, eye: 1.4 },
  rhold: { hy: .95, lean: .08, hx: .04, twist: 0, fx: .72, fy: 1.62, bx: .72, by: 1.12, bz: -.1, head: -.1, eye: 1.3 },
  rglide: { hy: .98, lean: .15, twist: 0, fx: .7, fy: 1.35, bx: -.3, by: 1.1, head: .1, eye: .6 },
  rbow: { hy: .8, hx: -.2, lean: 1, twist: 0, fx: .7, fy: .5, bx: -.75, by: 1.5, head: .5, ffx: .5, ffy: .05, fbx: -.3, fby: .05, eye: .3 },
  rnod: { hy: .95, lean: .05, twist: 0, fx: .24, fy: 1.3, bx: -.25, by: 1.05, head: .12, eye: .6 }
});
all({ fwaltz: { hy: .97, lean: -.12, twist: 0, fx: .6, fy: 1.55, bx: .6, by: 1.1, head: -.3, eye: 1.7, ffx: .2, fbx: -.2 } }); POSES.bird.fwaltz = { ny: 1.75, nx: .15, head: -.1, wx: .5, wy: 1.3, wo: .4, eye: 1.7, beak: .8, hy: .8 };
SCENES.rasputin = {
  /* the sweep was only the first step of it. Arms folded, down on his heels, one leg and the other, and every kick finds somebody lying there. Up with a shout */
  D: {
    me: [[2, null], [6, 'rkick2', 700, .6], [10, 'rkick', 900, .55], [14, 'rkick2', 900, .55], [19, 'rkick', 900, .55], [27, 'rleap', 560, .55], [30, 'rhey', 300, .6], [33, 'rkick2', 800, .55], [39, 'rkick', 900, .55], [45, 'rleap', 560, .55], [70, 'rhey', 240, .6]],
    foe: [[3, null], [26, 'fpin', 500, .4]],
    play(v, c) { const { T, A, B, d, lie, f, o, q, s } = c, two = s.more; q.fov = null; const beat = (T - 2) % 4 / 4, on = ease(span(T, 2, 8)) * (1 - ease(span(T, 20, 27))); A.x = (o.vx - d * .72 - f.vx) * on; if (T > 2 && T < 19) A.y = .16 * Math.sin(PI * beat);
      for (const t of [10, 14, 18]) { c.at(t, () => { c.foe.v.sq = 2.6; c.foe.press = .4; c.foe.wall = false; v.puff(o.vx - d * .1, 6, 1.1); v.star(o.vx + d * .1, .45, 0, 0xffffff); v.c.shake = Math.max(v.c.shake, .2); }); if (T >= t && T < t + 4) { B.y += .34 * hump(T, t, t + 4); B.tip += d * .22 * hump(T, t, t + 4); } }
      A.y += .55 * hump(T, 19.5, 27); c.at(21, () => { v.cheer = Math.max(v.cheer, 1.4); }); c.at(27, () => v.puff(f.vx, 8, 1.2));
      if (!two) return; q.stay = 50; if (T > 29 && T < 39) { const on2 = ease(span(T, 29, 33)) * (1 - ease(span(T, 38, 44))); A.x = (o.vx - d * .9 - f.vx) * on2; A.y = .14 * Math.abs(Math.sin(T * .8)); } A.y += .5 * hump(T, 39, 45); c.at(36, () => { c.foe.v.sq = 2.4; c.foe.v.lean = -5; c.foe.press = .4; v.puff(o.vx, 9, 1.3); v.star(o.vx, .6, 0, 0xffffff); v.c.shake = Math.max(v.c.shake, .32); v.cheer = 2; });
    } },
  /* he takes both their hands, which is always a mistake, and it is round and round to the boards, and there he lets go */
  M: {
    me: [[3, null], [90, 'rhold', 480, .7]], foe: [[90, 'fwaltz', 520, .6]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, k = T * 1.15, R = o.def.rig === 'bird' ? .62 : .66, N = Math.max(1, Math.round(s.n / 13)); q.ov = null; q.fov = null; const on = ease(span(T, 2, 7));
      if (T < t1) { const u = span(T, 5, t1), phi = PI * 2 * N * (u * u * .35 + u * .65), mid = o.vx - d * R, cs = Math.cos(phi), sn = Math.sin(phi); A.x = (mid - d * R * cs - f.vx) * on; A.z = d * R * sn * on; B.x = (mid + d * R * cs - o.vx) * on; B.z = -d * R * sn * on; A.turn = phi; B.turn = phi; A.y = .1 * Math.abs(Math.sin(k * .5)); B.y = .14 * Math.abs(Math.sin(k * .5 + 1)); q.ov = { ...run(k, .75) }; q.fov = { ...run(k + 2, .8) }; B.tip = -d * .1; if ((q.dust = (q.dust || 0) + c.k) > 4) { q.dust = 0; v.puff(mid, 3, .9); } }
      else A.x = (o.vx - d * R * 2 - f.vx) * (1 - ease(span(T, t1 + 2, t1 + 9)));
      c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 14, 1.6); v.star(o.vx + d * .3, 1.3, 0, 0xffffff); v.c.shake = Math.max(v.c.shake, .45); v.cheer = Math.max(v.cheer, 1.8); });
    },
    mine: (T, t1) => T < t1 ? null : T < t1 + 18 ? ['rhey', 620, .5] : T < t1 + 30 ? ['rnod', 200, .7] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 20 ? ['fheap', 420, .5] : null
  },
  /* a pat on the cheek, quite kindly meant. He is already leaving, backwards, and bows when he gets there */
  B: {
    me: [[4, null], [18, 'rglide', 420, .7], [34, 'rbow', 420, .65], [60, 'rnod', 180, .75]],
    foe: [[6, 'fspin', 800, .5], [24, null]],
    play(v, c) { const { T, A, B, d, f, o, q } = c; B.turn = -d * PI * 4 * ease(span(T, 0, 13)); q.ov = T > 4 && T < 20 ? { ffx: .05 + Math.sin(T * .8) * .3, fbx: .05 - Math.sin(T * .8) * .3, ffy: .05, fby: .05, fx: .7 + .1 * Math.sin(T * .9), fy: 1.35 + .22 * Math.sin(T * .9) } : null; if (c.mine && T < 20 && (q.dust = (q.dust || 0) + c.k) > 5) { q.dust = 0; v.puff(f.vx + d * .3, 2, .7); }
      c.at(24, () => { v.cheer = Math.max(v.cheer, 1.2); });
    } }
};

/* ---------- the horseman ---------- */
Object.assign(POSES.rider, {
  FDw: { lean: -.25, hx: -.1, twist: 1, fx: .1, fy: 1.95, bx: -.3, by: 1.75, head: .1, ffx: .35, fbx: -.3 },
  FDs: { lean: .62, hx: .24, hy: .84, twist: -.6, fx: 1.02, fy: .98, bx: -.5, by: 1.3, head: .2, ffx: .62, fbx: -.5 },
  FMw: { lean: -.1, hx: -.16, hy: .84, twist: .8, fx: .2, fy: 1.3, bx: -.5, by: 1.2, head: 0, ffx: .2, fbx: -.35 },
  FMs: { lean: .42, hx: .2, twist: 0, fx: 1.12, fy: 1.42, bx: 1.1, by: 1.25, bz: -.05, head: .05, ffx: .55, fbx: -.5 },
  FBw: { lean: -.08, hx: -.08, twist: 0, fx: .3, fy: 1.86, fz: .2, bx: .28, by: 1.84, bz: -.2, head: 0, ffx: .25, fbx: -.3 },
  FBs: { lean: .36, hx: .2, twist: 0, fx: 1.05, fy: 1.42, fz: .18, bx: 1.05, by: 1.38, bz: -.18, head: 0, ffx: .55, fbx: -.45 },
  hcall: { lean: -.2, twist: .3, fx: .34, fy: 1.68, bx: -.5, by: 1.35, head: -.2, ffx: .3, fbx: -.28 },
  hshow: { lean: .1, hx: .05, twist: -.3, fx: 1.15, fy: 1.5, bx: -.4, by: 1.15, head: .05, ffx: .4, fbx: -.3 },
  hfold: { lean: -.08, twist: 0, fx: .3, fy: 1.42, fz: -.1, bx: .28, by: 1.3, bz: .15, head: .05, ffx: .24, fbx: -.22 },
  hride: { hy: .95, lean: .3, hx: 0, twist: 0, fx: .6, fy: 1.3, bx: .55, by: 1.25, bz: -.1, head: -.1, ffx: .28, ffy: .36, fbx: .2, fby: .34 },
  hwhoa: { hy: .98, lean: -.3, hx: -.05, twist: 0, fx: .45, fy: 1.45, bx: -.3, by: 2.05, head: -.1, ffx: .34, ffy: .36, fbx: .24, fby: .34 },
  hback: { lean: .05, twist: 0, fx: .45, fy: 1.25, bx: -.35, by: 1.1, head: 0 },
  hcatch: { lean: -.12, twist: 0, fx: .3, fy: 2, fz: .2, bx: .26, by: 1.98, bz: -.2, head: 0, ffx: .3, fbx: -.3 },
  hset: { lean: -.02, twist: 0, fx: .22, fy: 1.72, fz: .2, bx: .2, by: 1.7, bz: -.2, head: .1 }
});
all({ fholds: { lean: -.16, hx: -.02, twist: 0, fx: .5, fy: 1.3, fz: .14, bx: .48, by: 1.2, bz: -.14, head: .5, eye: 1.8, ffx: .22, fbx: -.24 }, fride: { hy: .95, lean: -.3, hx: .1, twist: 0, fx: -.5, fy: 1.75, bx: -.75, by: 1.5, head: -.3, eye: 1.8, ffx: .6, ffy: .4, fbx: .4, fby: .25 } });
Object.assign(POSES.bird, { fholds: { nx: .25, ny: 1.75, head: .6, wx: .62, wy: 1.25, wo: .5, eye: 1.8, beak: .6 }, fride: { lean: -.3, nx: -.1, ny: 1.7, head: -.6, wx: .1, wy: 1.9, wo: .9, eye: 1.8, beak: 1.1, ffx: .5, ffy: .4, fbx: .3, fby: .3 } });
const mount = (v, q, k, d) => { const h = prop(v, q, horses(k) || Object.assign(new THREE.Group(), { run() {} })); h.scale.set(d * .98, .98, .98); return h; };
SCENES.horseman = {
  /* one blow, and two fingers up to the grin. Everybody hears it before they see it. She goes over the man on the floor as if he were a hedge, and not quite high enough. He only folds his arms */
  D: {
    me: [[3, null], [8, 'hcall', 620, .5], [13, 'hshow', 620, .5], [24, 'hfold', 360, .7], [28, null], [33, 'hcall', 560, .55], [52, 'hfold', 320, .7]],
    foe: [[3, null], [14, 'fpin', 360, .6], [22, 'fsat', 1400, .35]],
    play(v, c) { const { T, B, d, lie, f, o, q, s } = c, two = s.more, mid = o.vx + d * lie[0]; q.ov = null; B.z = .18 * ease(span(T, 2, 8));
      const pass = (t0, t1, way, id) => { if (T < t0 || T > t1) return; const h = q[id] || (q[id] = mount(v, q, 1, d * way)), u = (T - t0) / (t1 - t0), x = mid + d * way * lerp(-7.2, 7.2, u), near = 1 - Math.min(1, Math.abs(x - mid) / 2.6); h.visible = u < .99; h.position.set(x, .55 * ease(near) + Math.abs(Math.sin(T * .3)) * .1, lerp(-.95, .12, ease(near * 1.3))); h.rotation.z = -d * way * .16 * (x - mid) * d * way * ease(near); h.run(T * 1.25); if ((q.dust = (q.dust || 0) + c.k) > 2.5) { q.dust = 0; v.puff(x - d * way * .7, 3, .9); } };
      const hit = () => { c.foe.press = 1; c.foe.wall = false; v.puff(mid, 15, 1.7); v.star(mid, .5, 0, 0xffffff); v.c.shake = Math.max(v.c.shake, .5); v.cheer = 2; };
      pass(5, 23, 1, 'h1'); c.at(14, hit); if (two) { q.stay = 58; pass(29, 46, -1, 'h2'); c.at(37, hit); c.at(36.5, () => { c.foe.v.sq = -4; }); } else q.stay = 26;
    } },
  /* she comes up under him from behind without slowing down, and whoever is in front of her comes along */
  M: {
    me: [[3, null], [90, 'hride', 560, .6]], foe: [[4, null], [90, 'fride', 620, .55]],
    play(v, c) { const { T, A, B, d, f, o, s, q } = c, t1 = 7 + s.n, k = T * .5, bird = o.def.rig === 'bird', h = q.h || (q.h = mount(v, q, 1, d)); q.ov = null; q.wide = T < t1 + 14 ? 1 : 0; const seat = 1.28 + (bird ? -.1 : 0), hop = Math.abs(Math.sin(k)) * .14; q.stay = t1 + 44;
      if (T < t1 + 5) { const x = o.vx - d * seat, up = ease(span(T, 4, 9)), ram = T > t1 - 3 ? .16 * hump(T, t1 - 3, t1 + 3) : 0; q.hx = lerp(o.vx - d * 7, x, 1 - (1 - span(T, 0, 7)) ** 1.6) + d * ram; h.position.set(q.hx, hop, -.04); h.rotation.z = d * .42 * hump(T, t1, t1 + 12); h.run(T * 1.3); A.x = (q.hx - d * .14 - f.vx) * ease(span(T, 3, 7)); A.y = .74 * up + hop * up + .35 * hump(T, 3, 9); B.y = (.5 + hop) * ease(span(T, 4, 8)) * (1 - span(T, t1, t1 + 4)); B.tip = -d * .18 * ease(span(T, 4, 8)) * (1 - span(T, t1, t1 + 4)); if ((q.dust = (q.dust || 0) + c.k) > 3) { q.dust = 0; v.puff(q.hx - d * .8, 4, 1); } }
      else { const u = T - t1 - 5, off = ease(span(u, 3, 11)); if (c.mine) { A.x = (lerp(q.hx - d * .14, f.vx, off) - f.vx); A.y = .74 * (1 - off * off) + .3 * hump(u, 3, 11); } h.rotation.z = d * .42 * hump(T, t1, t1 + 12); const go = Math.max(0, u - 9); h.scale.x = .98 * (u < 7 ? d : u < 11 ? lerp(d, -d, (u - 7) / 4) || .01 : -d); h.position.set(q.hx - d * (go * go * .012 + go * .09), Math.abs(Math.sin(k)) * .1 * (go > 0 ? 1 : 0), -.04 - .8 * ease(span(u, 3, 12))); h.run(go > 0 ? T * 1.2 : 0); }
      c.at(t1, () => { c.foe.press = 1; c.foe.wall = true; v.puff(o.vx, 16, 1.8); v.star(o.vx + d * .5, 1.7, 0, 0xffffff); v.c.shake = Math.max(v.c.shake, .6); v.cheer = 2; });
    },
    mine: (T, t1) => T < t1 ? null : T < t1 + 7 ? ['hwhoa', 700, .5] : T < t1 + 16 ? null : T < t1 + 30 ? ['hfold', 300, .7] : null, theirs: (T, t1) => T < t1 ? null : T < t1 + 22 ? ['fheap', 420, .5] : null
  },
  /* could you hold this for a moment. They do, which is the trouble. He is a long way off before he whistles, and it comes when it is called */
  B: {
    me: [[3, null], [20, 'hback', 420, .7], [27, 'hcall', 520, .55], [35, 'hcatch', 480, .6], [42, 'hset', 420, .6], [56, 'hfold', 240, .7]],
    foe: [[13, 'fholds', 520, .55], [17, 'fspin', 620, .5], [30, null]],
    play(v, c) { const { T, A, B, d, f, o, q } = c, bird = o.def.rig === 'bird', tall = o.def.rig === 'squatch', LAND = 36; q.ov = T > 3 && T < 20 ? { ...run(T * .9, .9), fx: .42, bx: -.35 } : null; const off = c.mine && T < LAND; c.me.bald = off; q.bald = off; if (off && !q.head) q.head = prop(v, q, v.pump && v.pump(.95) || pumpkin(.27)); const m = q.head; if (!m) return; m.visible = off; if (!off) { c.at(LAND, () => { c.me.v.sq = -4; v.puff(f.vx, 6, .9); v.cheer = Math.max(v.cheer, 1.4); }); return; }
      const hx = o.vx - d * (bird ? .5 : tall ? .62 : .46), hy = bird ? 1.2 : 1.28; if (T < 14) { m.position.set(hx, hy + .05 * Math.sin(T * 1.3), .12); m.rotation.set(0, d > 0 ? -.5 : PI + .5, d * .12 * Math.sin(T * 1.3)); q.fx = hx; }
      else if (T < 26) { const u = span(T, 14, 21), b = span(T, 21, 25); m.position.set(lerp(q.fx, q.fx - d * .55, u) - d * .2 * b, Math.max(.24, hy + .9 * u - 2 * u * u) + .16 * hump(b, 0, 1), .45); m.rotation.set(0, d > 0 ? -.5 : PI + .5, d * (u + b * .3) * 5.2); q.gx = m.position.x; }
      else { const u = span(T, 26, LAND); m.position.set(lerp(q.gx, f.vx + d * .1, u), lerp(.24, 1.74, u) + 4 * .95 * u * (1 - u), lerp(.45, .1, u)); m.rotation.set(0, d > 0 ? -.5 : PI + .5, d * (1 - u) * 6.76); }
      m.mouth.scale.y = 1 + .7 * Math.abs(Math.sin(T * .5)); c.at(14, () => { c.foe.press = .6; v.cheer = Math.max(v.cheer, 1.2); }); c.at(26, () => v.puff(q.gx || o.vx, 6, .9));
    } }
};
