/* The switch of sides, drawn. The Goose's Duck is the one move that puts the two fighters on each other's side, so it is shown whole, in one steady picture:
   she sinks while his blow goes over her, runs under his arm on the near side of him while his own swing carries him past, comes up behind him, turns, and bites.
   He stands with his back to her for as long as the rules leave him open, and he has only got round again when it is over.
   The rules know nothing of this. They swap the two at one tick (fighters.js, Duck: 6 ticks of held breath, the swap and the bite at 24, control back at 40).
   All the times below count from the catch, T = 0 to 46, so the bite is at T 30. Nothing here writes to the world but f.vx, which is the view's own.
     duck(v, w, alpha, dt)  called every picture before the bodies are posed
     duckPose(v, w, f)      the pose of either of them meanwhile, or nothing
   After any change of sides a gold clay pointer stands over YOUR fighter for a moment (v.mine, seconds). */
import * as THREE from './vendor/three.module.min.js'; import { toon, solid } from './rigs.js'; import { POSES } from './poses.js'; import './poses2.js'; import { SHOW } from './poses3.js'; import { SLIP } from './fighters.js'; import { pumpkin } from './rigs2.js';
const cl = (q, a = 0, b = 1) => Math.max(a, Math.min(b, q)), lerp = (a, b, k) => a + (b - a) * k, ease = q => { q = cl(q); return q * q * (3 - 2 * q); }, hump = (t, a, b) => t <= a || t >= b ? 0 : Math.sin((t - a) / (b - a) * Math.PI), PI = Math.PI, TEAL = 0x7ee0d0;
const BREATH = 6, BITE = 30, HOME = 38, END = 46;   // BREATH is the held tick count of a catch in sim.js
const REST = 2.1, EDGE = 8.25;                      // how far apart they stand while she bites, and how near the boards a body may be drawn

/* ---- the poses ---- */
for (const k of ['bird', 'flamingo']) Object.assign(POSES[k], {
  dkdown: { hy: .42, lean: .1, nx: .66, ny: .52, kink: .12, head: .05, eye: 1.5, wx: -.5, wy: .62, wo: .34, sq: .84, ffx: .3, fbx: -.24 },
  dkrun: { hy: .44, hx: .06, lean: .16, nx: 1.08, ny: .46, head: -.12, eye: 1.25, wx: -.86, wy: .56, wo: .16, sq: .86 },
  dkrise: { hy: .7, lean: -.16, nx: .3, ny: 1.5, head: .05, eye: 1.3, wx: -.2, wy: 1.5, wo: .62, sq: 1.08, ffx: .24, fbx: -.24 },
  dkbite: { hy: .66, hx: .16, lean: .34, nx: 1.2, ny: .98, head: .1, beak: .16, eye: .7, wx: -.62, wy: 1.45, wo: .42, ffx: .46, fbx: -.4 },
  dkyelp: { hy: .92, y: .1, lean: -.1, nx: .34, ny: 1.75, head: -.4, beak: .5, eye: 1.8, wx: -.2, wy: 1.7, wo: .7, sq: 1.08 },
  dksore: { hy: .74, lean: .12, nx: .5, ny: 1.4, head: .1, beak: .2, eye: 1.5, wx: -.7, wy: .95, wo: .3 }
});
/* any body with two arms: his blow finds nobody and takes him with it, then she has hold of him from behind, then he stands with both hands on the place */
for (const k in POSES) if ('fx' in (POSES[k].idle || {}) || POSES[k].slams && !('nx' in (POSES[k].slams))) Object.assign(POSES[k], {
  dkover: { lean: .62, hx: .2, hy: .8, head: .1, fx: 1.02, fy: .98, bx: -.5, by: 1.5, twist: .5, eye: 1.4, ffx: .5, fbx: -.42 },
  dkyelp: { lean: -.12, hx: .16, hy: 1.02, y: .08, head: -.5, fx: .62, fy: 1.95, bx: .3, by: 2.0, twist: 0, eye: 1.8, jaw: .9, ffx: .2, ffy: .16, fbx: -.12, fby: .24, sq: 1.08 },
  dksore: { lean: .3, hx: .12, hy: .94, head: -.35, fx: -.3, fy: .86, bx: -.42, by: .8, twist: 0, eye: 1.5, jaw: .5, ffx: .24, fbx: -.22 }
});

/* a whole turn on the spot, always round by the side we are looking from. The body is mirrored at the moment it faces us, where it cannot be seen */
const round = (r, from, k) => { k = cl(k); r.mirror = k < .5 ? from : -from; r.turn = k < .5 ? -from * PI * k : from * PI * (1 - k); };

/* which one is me. A gold ring lies on the floor under your own fighter from the first tick to well after, so the way across can be followed with no head or bar in the way.
   The gold arrow comes over the head as well, but only while there is room for it between the top of the head and the bars; the taller the head, the sooner it bows out */
const halo = () => { const g = new THREE.Group(); [[.46, .66, 0x3a1d3e], [.505, .615, 0xffcf3f]].forEach(([a, b, c], i) => { const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 - i, polygonOffsetUnits: -20 - 20 * i })); m.renderOrder = 1 + i; g.add(m); }); return g; };   // gold with a dark edge, or it is lost on the sawdust
const TOP = { bigfoot: .64, monster: .5, mummy: .5, monkey: .6, wolf: .6 };   // how far the top of a head stands over the middle of it, .44 for the rest
TOP.baba = .5;
TOP.humpty = .62;
TOP.minotaur = .6;
TOP.piper = .6;
TOP.cyclops = .62;
TOP.phoenix = .7;
function pointer(v, w, dt) {
  const m = v.arrow || (v.arrow = new THREE.Mesh(new THREE.ConeGeometry(.21, .4, 9, 1).rotateX(PI), toon(0xf2b632, { emissive: 0xf2a020, emissiveIntensity: .35, depthTest: false }))), g = v.halo || (v.halo = halo()), r = v.rigs[0], on = v.mine > 0 && !w.cine && !w.over, q = [v.pass, v.past].find(q => q && q.i === 0 && !q.done);
  if (!m.parent) { v.s.add(m); m.renderOrder = 9; } if (!g.parent) v.s.add(g); v.mine = Math.max(0, (v.mine || 0) - dt);
  g.k = cl((g.k || 0) + ((on || q && !w.cine && !w.over) && !(q && q.id === 'dracula' && q.T > DROP - 2 && q.T < BACK - 3) ? 7 : -5) * dt); g.visible = g.k > 0; const s = ease(g.k); g.position.set(r.f.vx, .085, (r.z || 0) + .03); g.scale.setScalar((1.9 - .9 * s) * (1 + .05 * Math.sin(v.clock * 9))); for (const n of g.children) n.material.opacity = s;
  m.k = cl((m.k || 0) + (on ? 6 : -6) * dt); if (!(m.visible = m.k > 0)) return; r.head.getWorldPosition(P); const y = P.y + (TOP[r.f.id] || .44) + .34; m.x = m.fresh ? lerp(m.x, r.f.vx, 1 - Math.exp(-22 * dt)) : P.x; m.y = m.fresh ? Math.max(lerp(m.y, y, 1 - Math.exp(-14 * dt)), y - .1) : y; m.fresh = on;
  const at = h => (1 - P.set(m.x, h, r.z || 0).project(v.cam).y) / 2 * v.h, t = m.y + .2, a = at(t), room = (a - 68) / (at(t - 1) - a);   // 68 pixels: the lower edge of the bars. room is what is left over it, in floor lengths
  m.fit = m.k < .2 ? +(room > .04) : cl((m.fit || 0) + (room > (m.fit > .5 ? 0 : .08) ? 7 : -12) * dt);
  m.position.set(m.x, m.y + Math.abs(Math.sin(v.clock * 6)) * cl(room, 0, .1), r.z || 0); m.scale.setScalar(ease(m.k) * ease(m.fit) * (v.cam.aspect > 1.2 ? 1 : 1.25)); m.visible = m.scale.x > .01; m.rotation.y = v.clock * 2;
}
const P = new THREE.Vector3();
/* from the moment they have changed places the picture goes, k from 0 to 1, to the very one the fight is seen in, so that it stands still by the time control is back */
function settle(v, w, W, k, least = 0) {
  const asp = v.cam.aspect, port = asp < 1, tan = Math.tan(v.cam.fov * PI / 360), [a, b] = w.f, span = Math.max(least, port ? 3.7 : Math.max(4.8, 3.62 * asp), Math.abs(a.vx - b.vx) + (port ? 2.8 : 3.4)), z = span / 2 / (tan * asp), u = v.under || 0;
  W.y = lerp(W.y, 1.75 + z * .02 - u * .08, k); W.ty = lerp(W.ty, (port ? 1.85 : 1.38) - u * .08, k); W.span = lerp(W.span, span * (1 - u * .11), k); return W;
}
/* the beat itself: the ring a catch opens with, now on the new side, and the seats go up */
function beat(v, me, f, d) { v.ring(f.vx + d * .1, 1.15, -.75, TEAL, .5, 1.5, .24, 0, 0, 1); v.cheer = Math.max(v.cheer, 1.5); }
/* what he leaves behind him: the sawdust swept into one long track, thin where he set out and wide where he is, so for a second or two the floor itself says who went where. Laid as he goes, and straighter than he walks on the near side, or it would run out under the bottom of a low screen; nothing while he is off the floor, and it fills in again by itself */
const ACROSS = [[-1, .96, .82, .6, 0], [-.74, .96, .82, .6, .75], [-.5, .17, .055, .02, .78], [.5, .17, .055, .02, .78], [.74, .96, .82, .6, .75], [1, .96, .82, .6, 0]], LONG = 28;
function mark(v, q, x, z, up, T, to) {
  let m = v.track; if (!m) { const g = new THREE.BufferGeometry(), n = ACROSS.length, ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LONG * n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(LONG * n * 4), 4)); for (let i = 0; i < LONG - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; ix.push(a, b, a + 1, a + 1, b, b + 1); } g.setIndex(ix);
    m = v.track = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -30 })); m.frustumCulled = false; m.renderOrder = 1; m.pts = []; v.s.add(m); }
  if (!v.track.parent) v.s.add(m); if (m.q !== q) { m.q = q; m.pts = []; m.age = 0; m.d = q.d; } if (T > to) return; if (up > .06) { m.pts = []; return; }
  const p = m.pts, l = p[p.length - 1]; if (!l || (x - l[0]) * q.d > .1) { p.push([x, z > 0 ? z * .4 : z]); if (p.length > LONG) p.shift(); m.age = 0; }
}
function sweep(v, w, dt) {
  const m = v.track; if (!m) return; m.age += dt; const p = m.pts, n = p.length, o = cl((1.9 - m.age) / .9); m.visible = n > 2 && o > 0 && !w.cine; if (!m.visible) return; m.material.opacity = o;
  const P = m.geometry.attributes.position, C = m.geometry.attributes.color; p.forEach(([x, z], i) => { const k = i / (n - 1), h = .44 * Math.min(1, .15 + k * 2.6) * (1 + .16 * Math.sin(x * 9.1) + .1 * Math.sin(x * 23)); ACROSS.forEach(([e, r, g, b, a], j) => { const c = i * ACROSS.length + j; P.setXYZ(c, x, .08, z + e * h); C.setXYZW(c, r, g, b, a * Math.min(1, k * 5)); }); });
  P.needsUpdate = C.needsUpdate = true; m.geometry.setDrawRange(0, (n - 1) * (ACROSS.length - 1) * 6);
}
/* every head in the house goes with the one who passes, and the people behind him come up off the bench as he goes by, so the whole crowd points at where he is. They only jump when he is across */
function house(v, w, dt) {
  const q = v.pass || v.past, on = q && !w.cine && !w.over ? 1 : 0; if (on) v.eyes = w.f[q.i].vx; v.watch = cl((v.watch || 0) + (on ? 1 : -1) * dt * (on ? 9 : 2.5)); if (!v.watch && !v.watched) return; v.watched = v.watch > 0; const k = v.watch, c = v.want ? v.want.x : 0;
  for (const s of v.seats) { if (s.own === undefined) { s.own = s.turn; s.low = s.y; } const to = Math.atan2((v.eyes - s.x) * 1.5, -s.z) + s.a + Math.PI / 2, by = (s.x - c - (v.eyes - c) * 1.9) / 1.1; s.turn = s.own * (1 - k) + Math.atan2(Math.sin(to), Math.cos(to)) * k; s.y = s.low + (v.calm ? 0 : .46 * k * (on && !q.done ? 1 : 0) * Math.exp(-by * by)); }
}
export function duck(v, w, alpha, dt) {
  const was = v.pass, old = v.past; pass(v, w, alpha); past(v, w, alpha); const q = was || old; if (q && !v.pass && !v.past) { /* cut short, by the bell or a last bite: nobody jumps, both are eased to where the rules have them */ if (!w.cine && q.w === w && q.k < 1) v.ends = { q, k: 0, t0: v.rigs[1 - q.i].turn, o: [0, 1].map(i => q.vx ? q.vx[i] - w.f[i].x : 0) }; }
  else if (v.pass || v.past) { (v.pass || v.past).vx = w.f.map(f => f.vx); }
  const E = v.ends; if (E) { E.k += dt * 6; if (E.k >= 1 || w.cine || E.q.w !== w) v.ends = null; else { const s = 1 - ease(E.k); w.f.forEach((f, i) => { f.vx += E.o[i] * s; }); round(v.rigs[1 - E.q.i], -E.q.d, Math.max(E.q.k, E.k)); } }
  if (!v.past) { for (const m of [v.tossed, v.capeM, v.husk]) if (m) m.visible = false; for (const r of v.rigs) r.bald = r.shut = 0; }   // a slip cut short leaves nothing in the air or on the floor
  pointer(v, w, dt); house(v, w, dt); sweep(v, w, dt);
}
function pass(v, w, alpha) {
  let q = v.pass; if (q && q.w !== w) q = v.pass = null; const c = w.snap; v.rigs.forEach(r => { r.turn = r.z = 0; });
  if (c && w.f[c.i].def.counter.name === 'Duck' && (!q || q.done)) { const f = w.f[c.i], o = w.f[1 - c.i]; q = v.pass = { w, i: c.i, d: o.x > f.x ? 1 : -1, a: f.x, b: o.x, a0: f.vx, b0: o.vx, did: new Set(), k: 0, T: 0 }; }
  if (!q) return; const f = w.f[q.i], o = w.f[1 - q.i], me = v.rigs[q.i], foe = v.rigs[1 - q.i], d = q.d, at = (n, fn) => { if (q.T >= n && !q.did.has(n)) { q.did.add(n); fn(); } };
  if (w.cine || (w.over && !c) || (c && c.i !== q.i) || (!c && !q.done && q.T < HOME)) { v.pass = null; return; }
  if (c) {
    const T = q.T = c.t ? BREATH + c.t - 1 + alpha : Math.max(q.T, BREATH - w.stop - 1 + alpha);
    /* the two ways. Her end is his place and his is hers, a little wider while she bites, and both home to where the rules have them before control is back */
    const g = Math.abs(q.b - q.a), near = Math.max(0, 1.42 - g) * .42, side = Math.min(.2, near), rest = 'nx' in foe.p ? REST + .5 : REST, ex = Math.max(0, rest - g) / 2, hb = q.b + d * side, ha = q.a - d * side;
    let mb = q.b + d * ex, ma = q.a - d * ex; if (mb * d > EDGE) { ma -= mb - d * EDGE; mb = d * EDGE; } if (ma * -d > EDGE) { mb -= ma + d * EDGE; ma = -d * EDGE; }
    const run = ease((T - 8) / 16), go = ease((T - 10) / 16), home = ease((T - HOME + 2) / (END - HOME)); f.vx = lerp(lerp(q.a0, mb, run), hb, home); o.vx = lerp(lerp(q.b0, ma, go), ha, home); if (T > BITE) v.apart = [side, side];
    me.z = .62 * hump(T, 8, 26); foe.z = -.34 * hump(T, 8, 27); mark(v, q, f.vx, me.z, 0, T, 28);
    if (T < BITE - 1) v.cheer = Math.min(v.cheer, .1); at(BITE - 1, () => { v.cheer = Math.max(v.cheer, 1.5); });   /* the house holds its breath while the blow goes over, and is on its feet as she bites */
    round(me, d, ease((T - 19) / 9)); if (o.st === 'ko') q.k = Math.min(1, q.k + .12); round(foe, -d, q.k);   /* a last bite: he comes round as he goes, and falls away from her */
    /* one steady picture from the side, no cut: it closes in on the blow going over, and opens as they cross */
    if (!w.over) v.shotNow = null; const wide = v.cam.aspect > 1.2, mid = (q.a + q.b) / 2; if (!w.over) v.want = { x: mid, y: wide ? 1.35 : 2.5, ty: lerp(wide ? 1.12 : 1, wide ? 1.42 : 1.2, ease((T - 18) / 12)), span: lerp(wide ? 6.7 : 4.6, wide ? 8 : 5.5, ease((T - 12) / (wide ? 16 : 11))), k: 9 }; if (v.want && T > BITE + 5) settle(v, w, v.want, ease((T - BITE - 5) / 9));
    foe.head.getWorldPosition(P); if (T < 10) q.h = Math.max(q.h || 0, P.y + (TOP[o.id] || .44));   /* a tall one is thrown up by the bite, so the picture opens a little for him, or his head goes under the bars */
    if (v.want && !w.over && wide) { const u = cl((q.h - 2.15) / .4) * ease((T - BITE + 6) / 6) * (1 - ease((T - BITE - 7) / 8)); v.want.span += u * .9; v.want.ty += u * .16; }
    at(BITE + 2, () => { v.mine = 1.6; });   /* the arrow once, when she is down from her full height; the ring has had her from the start */
    at(0, () => { v.ring(q.a + d * .45, 1.0, -.75, TEAL, .5, 1.55, .3, 0, 0, 1); v.chip('cone', q.a + d * .7, 1.75, TEAL, 5, d); });
    for (let n = 10; n < 24; n += 3) at(n, () => v.puff(f.vx - d * .35, 1, .55)); at(16, () => v.chip('feather', f.vx, .8, 0xffffff, 5)); at(23, () => v.puff(o.vx - d * .3, 3, .7)); at(26, () => v.puff(f.vx + d * .3, 4, .8)); q.seq = o.seqHit || 0; return;
  }
  /* control is back. She plants both feet, and he is still turned away: that is the opening, and it ends as he comes round */
  if (!q.done) { q.done = 1; q.at = f.seq; v.puff(f.vx, 5, .8); me.v.sq = -7; }
  const left = o.st === 'hit' && (o.seqHit || 0) === q.seq ? o.dur - o.t : -1; q.k = left > 15 ? 0 : left >= 0 ? Math.max(q.k, ease((15 - left) / 12)) : q.k + 1 / 6;
  if (q.k >= 1) { v.pass = null; return; } q.back = left > 9; round(foe, -d, q.k);
}
export function duckPose(v, w, f) {
  if (v.past) return pastPose(v, w, f);
  const q = v.pass; if (!q || w.cine) return; const T = q.T, P = POSES[f.def.rig]; let a = null;
  if (w.snap && (f.i === q.i || f.st !== 'ko')) { if (f.i === q.i) { a = T < 9 ? { key: 'dkdown', k: 620, z: .62 } : T < 20 ? { key: 'dkrun', k: 560, z: .7 } : T < BITE - 1 ? { key: 'dkrise', k: 430, z: .55 } : T < 41 ? { key: 'dkbite', k: 1500, z: .55 } : { key: 'idle', k: 260, z: .5 };
      if (T >= 9 && T < 21) { const s = (T - 9) * .95; a.ov = { ffx: .06 - Math.cos(s) * .36, ffy: .05 + Math.max(0, Math.sin(s)) * .16, fbx: .06 + Math.cos(s) * .36, fby: .05 + Math.max(0, -Math.sin(s)) * .16 }; } }
    else a = T < 11 ? { key: 'Ms', k: 700, z: .8 } : T < BITE - 1 ? { key: 'dkover', k: 260, z: .7 } : T < 39 ? { key: 'dkyelp', k: 900, z: .5 } : { key: 'dksore', k: 220, z: .6 }; }
  else if (!w.snap && f.i !== q.i && q.back) a = { key: 'dksore', k: 220, z: .6, ov: { lean: (P.dksore.lean || 0) + Math.sin(v.clock * 11) * .08 } };
  return a && P[a.key] ? a : null;
}

/* ---- the slips on trial (SLIPS in fighters.js) ----
   The same steady picture and the same turning round as the Duck, smaller: no bite, and he is round again in a third of a second.
   Each fighter with a slip has a PATH below: who is where at T. Bigfoot has one hand on the head from T 9 to 21 and lands at 28. The Horseman's head leaves his hands at 7 and is back in them at 29. The rules swap the two at 24 and hand control back at 39. */
const HELD = SLIP.stop, LAND = 28, TOSS = 7, CATCH = 29, HAND = [9, 21], WRAP = 3, GONE = 10.5, DROP = 12, RISE = 24, BACK = 28, OUT = 34;   // Dracula: the cloth comes up behind him, closes with him in it, is empty, falls, stands up again, he is in it, and it opens
const BRUSH = [29, 34];   // Rasputin: the two strokes at his shoulder, each of them five ticks
const SURE = { bigfoot: 14, horseman: CATCH + 1, medusa: 28, rasputin: 22, dracula: 31, monster: 15, mummy: 15, monkey: 23, wolf: 21 };   // when the gold pointer comes up over your own fighter
SURE.robin = 20;
SURE.baba = 21;
SURE.humpty = 20;
const MOMENT = { bigfoot: LAND, horseman: CATCH, medusa: 29, rasputin: 29, dracula: 32, monster: 27, mummy: 28, monkey: 24, wolf: 23 };   // when it is plain that he is across
MOMENT.robin = 24;
MOMENT.baba = 25;
MOMENT.humpty = 24;
const ROOM = { bigfoot: [5.2, 5.2, .15], medusa: [5.6, 5.5, .15], dracula: [5.6, 5.6, .3], monster: [5.6, 5.4, .15], mummy: [5.6, 5.4, .15], monkey: [5.6, 5.4, .1], wolf: [5.6, 5.5, .15] };     // held upright: how wide the picture is before and after, and how far it leans to the new side, where the cape or the tail is
TOP.alien = .62; SURE.alien = 18; MOMENT.alien = 26; ROOM.alien = [5.6, 5.5, .1];
TOP.gingerbread = .3; SURE.gingerbread = 20; MOMENT.gingerbread = 24; ROOM.gingerbread = [5.2, 5, .1];
TOP.rumpel = .6; SURE.rumpel = 20; MOMENT.rumpel = 24; ROOM.rumpel = [5.6, 5.4, .15];
TOP.ghost = .62; SURE.ghost = 18; MOMENT.ghost = 26; ROOM.ghost = [5.6, 5.5, .1];
ROOM.robin = [5.6, 5.5, .15];
ROOM.baba = [5.6, 5.5, .15];
ROOM.humpty = [5.6, 5.5, .15];
TOP.mothman = .62; SURE.mothman = 18; MOMENT.mothman = 26; ROOM.mothman = [5.8, 5.6, .15];
ROOM.minotaur = [5.6, 5.4, .15];
ROOM.piper = [5.6, 5.4, .15];
ROOM.cyclops = [5.6, 5.2, .15];
ROOM.phoenix = [5.7, 5.5, .15];
ROOM.kraken = [5.6, 5.2, .15];
const PATH = {
  /* the mortar bowls past on the near side of them, rocking, with her sitting in it. The pestle pushes off twice, and it stops with a bump */
  baba(v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) { const a = ease((T - 7) / 19); f.vx = lerp(lerp(q.a0 - d * .16 * hump(T, 0, 9), mb, a), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 14) / 14)), ha, home); me.z = 1.02 * hump(T, 4, 29); foe.z = -.3 * hump(T, 5, 30); me.fly = .2 * Math.abs(Math.sin(PI * cl((T - 7) / 20) * 3)) * (1 - cl((T - 24) / 4)); me.tip += T > 5 && T < 30 ? -d * (.2 * Math.sin((T - 5) * .5)) * hump(T, 5, 30) : 0; for (const n of [7, 13.5, 20]) at(n, () => { v.puff(f.vx - d * .4, 4, .8); me.v.sq = -5; }); at(27, () => { me.v.sq = -7; v.puff(f.vx, 7, 1.1); if (!v.calm) v.c.shake = Math.max(v.c.shake, .16); }); },
  /* round the far side of them on tiptoe, bent low, and they never see him go. Then the cap put straight, and a bow */
  wolf(v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) { const a = ease((T - 3) / 19); f.vx = lerp(lerp(q.a0 - d * .1 * hump(T, 0, 6), mb, a), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 11) / 16)), ha, home); me.z = -.9 * hump(T, 2, 25); foe.z = .34 * hump(T, 3, 29); for (let n = 6; n < 22; n += 4) at(n + .5, () => v.puff(f.vx - d * .3, 1, .5)); at(23, () => { me.v.sq = 4; }); },
  /* down, up, and once round over their heads on a cloud that comes to meet him half way. All the going about is his */
  monkey(v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) { const a = cl((T - 3) / 20); f.vx = lerp(lerp(q.a0 - d * .12 * hump(T, 0, 7), mb, a * a * (3 - 2 * a)), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 17) / 13)), ha, home); me.fly = 1.72 * Math.sin(PI * a) ** .8; me.z = .46 * hump(T, 2, 30); foe.z = -.12 * hump(T, 4, 28); at(3, () => v.puff(q.a0, 6, 1)); at(23, () => { me.v.sq = -5; v.puff(f.vx, 4, .7); }); },
  /* a rope comes down out of nowhere, he goes over them on it, and bows. Nobody has found the other end */
  robin(v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) { const a = cl((T - 5) / 19), s = a * a * (3 - 2 * a); f.vx = lerp(lerp(q.a0 - d * .3 * hump(T, 0, 9), mb, s), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 16) / 13)), ha, home); me.fly = 1.3 * Math.sin(PI * a) ** .8; me.z = .5 * hump(T, 2, 28); foe.z = -.14 * hump(T, 4, 28); at(4, () => v.puff(f.vx, 3, .6)); at(24, () => { me.v.sq = 5; v.puff(f.vx, 5, .8); }); },
  /* he walks up to them, takes them under the arms, lifts them over his head and sets them down where he was. All the going about is theirs: he takes two steps. His hands stay on them from the first to the last */
  /* out through the near side of his own wrappings in two whole turns. What stands there keeps his shape just long enough to be hit, and then it remembers that it is empty */
  mummy(v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) {
    f.vx = lerp(lerp(q.a0, mb, ease((T - 12) / 17)), hb, home); o.vx = lerp(lerp(lerp(q.b0, q.a0 + d * .9, ease((T - 5) / 8)), ma, ease((T - 20) / 9)), ha, home); me.z = .74 * hump(T, 9, 32); foe.z = -.2 * hump(T, 10, 30); q.spin = T > 9 && T < 30 ? d * PI * 4 * ease((T - 9) / 20) : 0;
    const m = v.husk || (v.husk = husk()), on = T >= 11; if (!m.parent) v.s.add(m); m.visible = on; if (on) m.pose(q.a0, me.size || 1, d, T, q.end);
    at(11, () => { me.v.sq = 6; v.puff(q.a0, 3, .7); }); at(15, () => { foe.jolt = .08; v.chip('cone', q.a0 + d * .1, 1.5, 0xe9dcbb, 5, -d); }); at(27, () => v.puff(q.a0, 6, 1.1)); at(29, () => { me.v.sq = -7; v.puff(f.vx, 4, .8); if (!v.calm) v.c.shake = Math.max(v.c.shake, .12); }); at(40, () => { me.v.sq = 4; });
  },
  monster(v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) {
    const S = me.size || 1, to = q.b0 - d * .9, step = ease((T - 1) / 7), walk = ease((T - 10) / 17), a = cl((T - 8) / 19), A = PI * a * a * (3 - 2 * a), y = Math.sin(A) ** .7; foe.head.getWorldPosition(P); if (T < 8) q.tall = P.y; const top = Math.min(1.16, Math.max(.7, 3.32 - (q.tall || 2)));
    f.vx = lerp(lerp(lerp(q.a0, to, step), mb, walk), hb, home); const held = f.vx + d * .78 * Math.cos(A); o.vx = lerp(lerp(T < 8 ? q.b0 : lerp(q.b0, held, ease((T - 8) / 4)), ma, ease((T - 24) / 8)), ha, home);
    foe.fly = T < 27 ? top * y : 0; foe.z = -.46 * hump(T, 2, 30); me.z = .24 * hump(T, 2, 32); /* she goes by behind his shoulder, never through his coat */ if (T > 8 && T < 27) foe.jolt = Math.sin(T * 1.1) * .05;
    if (T > 3 && T < 30 && me.p) { const C = me.chest(me.p), k = ease((T - 3) / 5) * (1 - ease((T - 27) / 3)), x = cl((o.vx - d * .16 * Math.cos(A) - f.vx) * d / S - C[0], -.95, .95), h = (foe.fly + 1.34 - .1 * y) / S; me.p.fx = lerp(me.p.fx, x, k); me.p.bx = lerp(me.p.bx, x - .03, k); me.p.fy = lerp(me.p.fy, h, k); me.p.by = lerp(me.p.by, h - .06, k); }
    at(8, () => { foe.v.sq = 6; v.puff(o.vx, 3, .6); }); at(27, () => { foe.v.sq = -7; me.v.sq = -3; v.puff(o.vx - .2, 4, .8); v.puff(o.vx + .2, 4, .8); if (!v.calm) v.c.shake = Math.max(v.c.shake, .12); });
  },
  /* up on him, over the top of him, and down behind him. He is held where he stands, bent double, until the push off sends him stumbling the other way */
  bigfoot(v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) {
    const up = ease((T - HAND[0] + 1) / 8), down = cl((T - HAND[1]) / (LAND - HAND[1])), S = me.size || 1; const held = q.b0 - d * .12 * ease((T - HAND[0]) / 8); o.vx = lerp(lerp(held, ma, ease((T - 18) / 9)), ha, home);
    foe.head.getWorldPosition(P); if (T < HAND[1]) q.crown = (q.crown ?? P.x) + (P.x - (q.crown ?? P.x)) * (T < HAND[0] ? 1 : .25); const top = q.crown, on = top - d * .98, off = top + d * .74; f.vx = T < HAND[0] ? lerp(q.a0, on, ease((T - 1) / (HAND[0] - 1))) : lerp(T < HAND[1] ? lerp(on, off, cl((T - HAND[0]) / (HAND[1] - HAND[0]))) : lerp(off, mb, ease((down + .25) / 1.25)), hb, home);
    me.fly = .74 * up * (1 - down * down); me.z = .3 * hump(T, 3, 32); foe.z = -.1 * hump(T, 6, 30);
    /* the hand goes to the crown and stays there while all of him goes over it: led by where the head really is, so any head will do */
    if (T > 4 && T < HAND[1] + 1 && me.p) { const c = cl(me.p.sq || 1, .35, 1.9), C = me.chest(me.p), dy = P.y - (q.py ?? P.y), k = ease((T - 5) / (HAND[0] - 5)); q.py = P.y; q.hand = { x: cl((P.x - f.vx) * d / (S / Math.sqrt(c)) - C[0], -1, 1.1), y: (P.y + dy + .3 - me.fly) / (S * c) }; me.p.bx = lerp(me.p.bx, q.hand.x, k); me.p.by = lerp(me.p.by, q.hand.y, k); } else q.hand = null;
    at(HAND[0], () => { v.puff(o.vx, 4, .7); foe.v.sq = -13; if (!v.calm) v.c.shake = Math.max(v.c.shake, .14); }); at(LAND, () => { me.v.sq = -8; v.puff(f.vx - .4, 6, 1.1); v.puff(f.vx + .4, 6, 1.1); if (!v.calm) v.c.shake = Math.max(v.c.shake, .42); foe.v.y = 1.6; }); at(HAND[1], () => { foe.v.sq = 8; });
  },
  /* the head goes first, so it shows the way before he takes a step, and waits over the place where he will be. The head goes over, he goes by. The other one's blow meets nothing, and he walks on under the head with his face turned up to it */
  horseman(v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) {
    f.vx = lerp(lerp(q.a0, mb, cl((T - 7.5) / 20.5)), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 8) / 18)), ha, home); me.z = .54 * hump(T, 2, 31); foe.z = -.3 * hump(T, 8, 29);
    at(TOSS, () => v.puff(q.a0, 3, .6)); at(CATCH, () => { me.v.sq = -5; }); for (let n = 10; n < 24; n += 5) at(n + .5, () => v.puff(f.vx - d * .3, 1, .5));
  },
  /* she pours past low on the near side and her tail follows in the track she made, so it lies on both sides of him until she draws it in */
  medusa(v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) {
    const s = ease((T - 5) / 19); q.track = n => [lerp(q.a0, mb, n), .92 * hump(n, 0, 1)]; q.s = s; const g = q.track(s); f.vx = lerp(g[0], hb, home); me.z = g[1]; o.vx = lerp(lerp(q.b0, ma, ease((T - 12) / 17)), ha, home); foe.z = -.26 * hump(T, 6, 34);
    q.long = lerp(1, 2.5, ease((T - 6) / 12)) * (1 - ease((T - 27) / 9)); q.pour = ease((T - 5) / 3) * (1 - ease((T - 32) / 6)); trail(v, me, q);
    for (let n = 9; n < 24; n += 4) at(n + .5, () => v.puff(f.vx - d * .5, 1, .55)); at(27, () => { me.v.sq = 5; });
  },
  /* it lands on him and he does not care. One even walk along the far side, upright, and he turns as he goes so that his eyes never leave theirs */
  rasputin(v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) {
    f.vx = lerp(lerp(q.a0 - d * .3 * ease((T - 4) / 4), mb, cl((T - 9) / 20)), hb, home); me.z = -.95 * hump(T, 5, 33); o.vx = lerp(lerp(q.b0, ma, ease((T - 9) / 17)), ha, home); foe.z = .42 * hump(T, 6, 31); me.jolt = -.16 * hump(T, 5, 11);
    if (me.p && T > 9) { me.root.updateMatrixWorld(true); foe.head.getWorldPosition(P); const e = me.body.worldToLocal(P), h = me.head.position, x = e.x - h.x, y = e.y - h.y, z = e.z - h.z, k = ease((T - 9) / 4); q.gaze = { yaw: cl(Math.atan2(-z, x), -1.75, -.3) * k + .5 * k, head: cl(Math.atan2(-y, Math.hypot(x, z)), 0, .55) * k - (me.p.lean || 0) }; } else q.gaze = null;
    at(5, () => { v.puff(q.a0 + d * .3, 5, .8, null, 1.3); me.flash = .4; if (!v.calm) v.c.shake = Math.max(v.c.shake, .2); }); for (const n of BRUSH) at(n + 2.5, () => v.puff(f.vx - d * .5, 4, .75, 0xd9cdb8, 1.45));
  },
  /* he pulls it round himself, the collar goes up past his eyes, it stands a moment with nobody in it and drops. It slides past under their eyes, stands up on the other side, and he opens it */
  dracula(v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) {
    const off = d * .2 * ease((T - 2) / 6); f.vx = lerp(lerp(q.a0 - off, mb, ease((T - 15) / (RISE - 14))), hb, home); me.z = .34 * hump(T, 1, 22) + .1 * hump(T, 20, 34); o.vx = lerp(lerp(q.b0 + off * .6, ma, ease((T - 11) / 17)), ha, home); foe.z = -.46 * hump(T, 3, 32);
    if (T >= GONE && T < BACK) me.show(false); cape(v, q, f, me, T); at(DROP + 4, () => { v.puff(f.vx - .5, 3, .8); v.puff(f.vx + .5, 3, .8); }); at(BACK, () => { me.v.sq = 6; }); at(OUT - 3, () => v.puff(f.vx, 3, .7));
  }
};
/* feet in, round behind them like a ball that knows the way, and then the tie put straight */
PATH.humpty = (v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) => { const a = ease((T - 5) / 18); f.vx = lerp(lerp(q.a0 - d * .14 * hump(T, 0, 8), mb, a), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 13) / 15)), ha, home); me.z = -1.05 * hump(T, 3, 27); foe.z = .32 * hump(T, 4, 29); me.fly = .12 * Math.abs(Math.sin(PI * cl((T - 5) / 19) * 3)); for (const n of [8, 14, 20]) at(n, () => v.puff(f.vx - d * .3, 3, .7)); at(24, () => { me.v.sq = -6; v.puff(f.vx, 6, 1); if (!v.calm) v.c.shake = Math.max(v.c.shake, .14); }); };
/* a beam takes him up, carries him over and puts him down behind them, facing the wrong way. He turns round and ticks a box */
PATH.alien = (v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) => { const a = ease((T - 6) / 15); f.vx = lerp(lerp(q.a0, mb, a), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 14) / 14)), ha, home); me.fly = 1.22 * ease((T - 3) / 7) * (1 - ease((T - 18) / 6) ** 2); me.z = -.5 * hump(T, 2, 27); foe.z = .2 * hump(T, 3, 29); for (let n = 3; n < 24; n += 3) at(n, () => v.chip('spark', f.vx, me.fly + .1, 0xaee6c8, 2)); at(3, () => v.ring(q.a0, .06, 0, 0xaee6c8, .3, 1.1, .3, 0, 0, 1)); at(24, () => { me.v.sq = -6; v.puff(f.vx, 4, .7); v.ring(f.vx, .06, 0, 0xaee6c8, .3, 1.2, .3, 0, 0, 1); }); };
/* Paul Bunyan: one enormous step, right over the top of them. His boot finds something soft half way (their head) and he looks about for who said ouch */
TOP.bunyan = .6; SURE.bunyan = 15; MOMENT.bunyan = 26; ROOM.bunyan = [5.6, 5.5, .15];
PATH.bunyan = (v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) => { f.vx = lerp(lerp(q.a0 - d * .08 * hump(T, 0, 7), mb, ease((T - 5) / 20)), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 10) / 15)), ha, home); foe.head.getWorldPosition(P); q.top = Math.max(q.top || 0, T < 8 ? P.y : 0); me.fly = cl(q.top - 1, .25, .75) * Math.sqrt(Math.max(0, hump(T, 5, 26))); foe.z = .1 * hump(T, 8, 24); at(5.5, () => v.puff(f.vx, 3, .7)); at(15, () => { foe.v.sq = -7; foe.v.hy = -2.5; }); at(26, () => { me.v.sq = -5; me.fly = 0; v.puff(f.vx, 8, 1.1); }); };
/* John Henry: one long step round the near side of them, in time, with the hammers out like a man on a rail. His heel comes down on the beat and that is the end of it */
TOP.henry = .5; SURE.henry = 15; MOMENT.henry = 25; ROOM.henry = [5.7, 5.5, .15];
TOP.kraken = .62;
PATH.henry = (v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) => { f.vx = lerp(lerp(q.a0 - d * .07 * hump(T, 0, 7), mb, ease((T - 5) / 17)), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 11) / 15)), ha, home); me.z = .62 * hump(T, 3, 27); foe.z = -.24 * hump(T, 4, 29); me.fly = .1 * hump(T, 6, 21); at(5, () => v.puff(f.vx, 4, .7)); at(21, () => { me.v.sq = -4; v.puff(f.vx, 6, .9); v.ring(f.vx, .06, 0, 0xffa24a, .25, 1.1, .3, 0, 0, 1); }); };
PATH.gingerbread = (v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) => { const a = ease((T - 5) / 14); f.vx = lerp(lerp(q.a0, mb, a), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 12) / 14)), ha, home); me.fly = .03 * hump(T, 4, 20); me.z = .1 * hump(T, 4, 22); foe.fly = .5 * hump(T, 6, 20); foe.tip = .14 * d * hump(T, 6, 22); for (let n = 5; n < 20; n += 3) at(n, () => v.puff(f.vx - d * .5, 1, .5, 0xfff6e6, .08)); at(20, () => { foe.v && (foe.v.sq = -5); v.puff(o.vx, 4, .8); v.ring(f.vx, .06, 0, 0xff9cc6, .2, 1, .25, 0, 0, 1); }); };
PATH.rumpel = (v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) => { const a = ease((T - 5) / 15); f.vx = lerp(lerp(q.a0, mb, a), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 12) / 14)), ha, home); me.fly = .02 * hump(T, 4, 20); me.z = .1 * hump(T, 4, 22); foe.fly = .55 * hump(T, 6, 20); foe.tip = .14 * d * hump(T, 6, 22); [7, 11, 15].forEach(n => at(n, () => v.puff(f.vx, 3, .6))); at(20, () => { v.puff(o.vx, 6, .9); v.puff(f.vx, 4, .7); }); };
/* stairs nobody else can see: down through the boards on this side, a light going along under the floor, up the other flight behind them */
PATH.ghost = (v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) => { const a = ease((T - 9) / 11); f.vx = lerp(lerp(q.a0, mb, a), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 14) / 14)), ha, home); me.fly = -2.5 * ease((T - 3) / 9) * (1 - ease((T - 17) / 9)); me.z = -.35 * hump(T, 2, 28); foe.z = .2 * hump(T, 3, 29); at(4, () => v.ring(q.a0, .05, 0, 0x9fe0a4, .25, .9, .3, 0, 0, 1)); for (let n = 8; n < 20; n += 2) at(n, () => v.chip('spark', f.vx, .08, 0x9fe0a4, 2)); at(18, () => v.ring(f.vx, .05, 0, 0x9fe0a4, .25, 1.0, .3, 0, 0, 1)); at(27, () => { v.puff(f.vx, 3, .6); }); };
/* up, once round the light, and down behind them. The lamp comes for the occasion and goes again */
PATH.mothman = (v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) => { const a = ease((T - 5) / 18); f.vx = lerp(lerp(q.a0, mb, a), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 14) / 14)), ha, home); me.fly = (1.05 + .12 * Math.sin(T * .9)) * ease((T - 2) / 8) * (1 - ease((T - 19) / 7)); me.z = -.75 * hump(T, 3, 27); foe.z = .26 * hump(T, 3, 29); me.tip += d * .3 * Math.sin((T - 4) / 22 * PI * 2) * hump(T, 4, 26); for (const n of [6, 12, 18]) at(n, () => { v.puff(f.vx, 3, .7, 0xe0b98a); v.chip('feather', f.vx, me.fly + .9, 0xf6dfba, 2); }); at(26, () => { me.v.sq = -6; v.puff(f.vx, 6, .9); }); };
/* down he goes with both hands on the sheep, three flat little steps under their arm on the near side, and up again behind them like a cork. The sheep leaves his head for a moment and comes down where it was */
/* the Minotaur goes round behind them, a trot and a half, and pulls up short: he is as surprised as they are */
SURE.minotaur = 19; MOMENT.minotaur = 25;
PATH.minotaur = (v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) => { const a = ease((T - 5) / 18); f.vx = lerp(lerp(q.a0 - d * .07 * hump(T, 0, 7), mb, a), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 12) / 15)), ha, home); me.z = -1.05 * hump(T, 3, 27); foe.z = .34 * hump(T, 4, 29); me.fly = .08 * Math.abs(Math.sin(PI * cl((T - 5) / 18) * 3)); for (const n of [6, 11, 16, 21]) at(n, () => v.puff(f.vx - d * .3, 3, .8)); at(24, () => { me.v.sq = -5; v.puff(f.vx, 6, 1); }); };
/* the Piper skips round behind them on his toes, two little hops, one to a note */
SURE.piper = 18; MOMENT.piper = 24;
PATH.piper = (v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) => { const a = ease((T - 5) / 17); f.vx = lerp(lerp(q.a0 - d * .05 * hump(T, 0, 7), mb, a), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 13) / 15)), ha, home); me.z = -.8 * hump(T, 3, 27); foe.z = .28 * hump(T, 4, 29); me.fly = .26 * Math.abs(Math.sin(PI * cl((T - 5) / 17) * 2)); for (const n of [5, 13, 22]) at(n, () => v.puff(f.vx, 2, .5)); at(23, () => { me.v.sq = 5; }); };
/* the Phoenix bows himself out in front of them, low and sweeping, and is back on from the other side before they have looked */
SURE.phoenix = 18; MOMENT.phoenix = 24;
PATH.phoenix = (v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) => { const a = ease((T - 5) / 17); f.vx = lerp(lerp(q.a0 - d * .09 * hump(T, 0, 7), mb, a), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 12) / 15)), ha, home); me.z = .85 * hump(T, 3, 27); foe.z = -.3 * hump(T, 4, 29); me.fly = .12 * hump(T, 7, 22); at(5, () => v.puff(f.vx, 3, .6)); at(14, () => v.ring(f.vx, .06, 0, 0xffa24a, .2, .9, .3, 0, 0, 1)); at(22, () => { me.v.sq = -3; v.puff(f.vx, 4, .7); }); };
SURE.cyclops = 18; MOMENT.cyclops = 25;
PATH.cyclops = (v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) => { const a = ease((T - 5) / 18); f.vx = lerp(lerp(q.a0 - d * .06 * hump(T, 0, 7), mb, a), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 12) / 15)), ha, home); me.z = .78 * hump(T, 2, 27); foe.z = -.34 * hump(T, 3, 29); me.fly = .05 * Math.abs(Math.sin(PI * cl((T - 5) / 18) * 3)); for (const n of [7, 13, 19]) at(n, () => v.puff(f.vx - d * .3, 3, .7)); at(13, () => v.chip('feather', f.vx, .9, 0xf6ead0, 3)); at(24, () => { me.v.sq = 6; me.v.y = 1.1; v.puff(f.vx, 6, .9); if (!v.calm) v.c.shake = Math.max(v.c.shake, .1); }); };
SURE.kraken = 17; MOMENT.kraken = 24;
PATH.kraken = (v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at }) => { const a = ease((T - 5) / 20); f.vx = lerp(lerp(q.a0 - d * .1 * hump(T, 0, 8), mb, a), hb, home); o.vx = lerp(lerp(q.b0, ma, ease((T - 12) / 15)), ha, home); me.z = .8 * hump(T, 3, 29); foe.z = -.36 * hump(T, 4, 30); for (const n of [8, 12, 16, 20]) at(n, () => v.chip('tear', f.vx - d * .35, .1, 0x8fe0dc, 3)); at(14, () => v.puff(f.vx - d * .3, 2, .5)); at(25, () => { v.chip('tear', f.vx, .5, 0x8fe0dc, 6); v.shake = Math.max(v.shake, .1); }); };   // the tub goes by on its own puddle, half turned, and stops where he meant it to
/* the wrappings with nobody in them: bands stacked in the shape of a man. [height, width, how much it tips] */
const BANDS = [[0.08, 0.17, 0.3], [0.24, 0.16, -0.26], [0.4, 0.17, 0.2], [0.56, 0.19, -0.34], [0.72, 0.21, 0.24], [0.88, 0.23, -0.2], [1.02, 0.22, 0.3], [1.16, 0.22, -0.26], [1.3, 0.26, 0.2], [1.44, 0.31, -0.34], [1.57, 0.31, 0.24], [1.69, 0.24, -0.2], [1.79, 0.14, 0.21], [1.9, 0.2, -0.182], [2.02, 0.245, 0.14], [2.14, 0.235, -0.238], [2.25, 0.17, 0.168]];
function husk() {
  const g = new THREE.Group(), C = [0xcfbb8c, 0xb89d69, 0xdccb9f].map(c => toon(c, { side: THREE.DoubleSide })); g.b = BANDS.map(([y, r, tip], i) => { const m = solid(new THREE.CylinderGeometry(r * (i % 2 ? 1 : .94), r * (i % 2 ? .95 : 1.02), .215, 18, 1, true, i * 2.1, 5.9), C[i % 3], .012); m.scale.z = .84; m.rotation.z = tip; g.add(m); return m; });
  g.pose = (x, S, d, T, end) => { g.position.set(x, 0, -.05); g.scale.setScalar(S); const hit = cl((T - 15) / 4) * (1 - cl((T - 22) / 8)); g.b.forEach((m, i) => { const [y, r, tip] = BANDS[i], k = i / (BANDS.length - 1), t = T - 22 - (1 - k) * 2.5, fall = t > 0 ? t * t * .014 : 0, low = .07 + i * .026, Y = Math.max(low, y - fall), down = 1 - cl((Y - low) / .3), swell = 1 + .5 * (1 - cl((T - 10) / 5)) ** 2, gone = 1 - ease((T - end + 5) / 5); m.position.set(-d * k * k * .34 * hit + Math.sin(i * 2.4) * .16 * down, Y, Math.cos(i * 2.4) * .12 * down); m.rotation.z = tip * (1 + down * .6) - d * hit * k * .3; m.scale.set(swell * (1 + down * .35) * gone + .001, 1 - .45 * down, .84 * swell * (1 + down * .35) * gone + .001); }); };
  return g;
}
function past(v, w, alpha) {
  let q = v.past; if (q && q.w !== w) q = v.past = null; const c = w.slip;
  if (c && (!q || q.done)) { const f = w.f[c.i], o = w.f[1 - c.i]; q = v.past = { w, i: c.i, id: f.id, end: HELD + SLIP[f.id].len, open: Math.max(6, Math.round(SLIP.open * SLIP.wear ** f.slips)), d: o.x > f.x ? 1 : -1, a: f.x, b: o.x, a0: f.vx, b0: o.vx, did: new Set(), k: 0, T: 0 }; }
  if (!q) return; const f = w.f[q.i], o = w.f[1 - q.i], me = v.rigs[q.i], foe = v.rigs[1 - q.i], d = q.d, at = (n, fn) => { if (q.T >= n && !q.did.has(n)) { q.did.add(n); fn(); } };
  if (w.cine || w.snap || (w.over && !c) || (!c && !q.done && q.T < q.end - 2)) { v.past = null; return; }
  if (c) {
    const T = q.T = c.t ? HELD + c.t - 1 + alpha : Math.max(q.T, HELD - w.stop - 1 + alpha), wide = v.cam.aspect > 1.2;
    const g = Math.abs(q.b - q.a), near = Math.max(0, 1.42 - g) * .42, side = Math.min(.2, near), ex = Math.max(0, REST - g) / 2, hb = q.b + d * side, ha = q.a - d * side;
    let mb = q.b + d * ex, ma = q.a - d * ex; if (mb * d > EDGE) { ma -= mb - d * EDGE; mb = d * EDGE; } if (ma * -d > EDGE) { mb -= ma + d * EDGE; ma = -d * EDGE; }
    const home = ease((T - 33) / (q.end - 33)), mid = (q.a + q.b) / 2;
    PATH[q.id](v, { q, T, f, o, me, foe, d, ma, mb, ha, hb, home, at });
    if (q.id !== 'dracula' || T > DROP + 3) mark(v, q, f.vx, me.z || 0, me.fly || 0, T, 32); if (T > 30) v.apart = [side, side]; round(me, d, q.id === 'rasputin' ? ease((T - 9) / 21) : q.id === 'dracula' ? T > 20 : ease((T - 30) / 8)); me.turn += q.spin || 0; q.k = turned(q, q.end + q.open - T); round(foe, -d, q.k);
    if (!w.over) { const M = MOMENT[q.id], low = cl((v.cam.aspect - 1.8) / .4), up = ROOM[q.id] || [4.7, 4.9, 0]; v.shotNow = null; v.want = settle(v, w, { x: mid + (wide ? 0 : d * up[2] * hump(T, 22, 44)), y: wide ? 1.7 : 2.7, ty: wide ? 1.84 - low * .1 : 1.5, span: lerp(wide ? 8.7 + low * .65 : up[0], wide ? 8.2 + low * (q.id === 'medusa' ? 1 : .4) : up[1], ease((T - 24) / 14)), k: 14 }, ease((T - M) / (q.end - 1 - M)), wide ? 0 : up[2] && up[1]); }   /* wide enough that a head thrown up, or his own, stays under the bars at the top */
    at(MOMENT[q.id] + .01, () => beat(v, me, f, d));
    at(SURE[q.id] + .02, () => { v.mine = 1.9; }); q.seq = o.seqHit || 0; head(v, q, me, f, T); return;
  }
  if (!q.done) { q.done = 1; if (q.id !== 'rasputin') v.puff(f.vx, 3, .6); head(v, q, me, f, 99); q.pour = 0; }
  const left = o.st === 'hit' && (o.seqHit || 0) === q.seq ? o.dur - o.t : -1; q.k = left >= 0 ? Math.max(q.k, turned(q, left)) : q.k + 1 / 6; if (q.k >= 1) { v.past = null; return; } q.back = left > 5; if (left >= 0 && left <= 11 && !q.woke) { q.woke = 1; foe.v.y = 1.5; foe.v.sq = 4; } round(foe, -d, q.k);
}
const turned = (q, left) => ease((11 - left) / 10);   // his turn takes the last ten ticks he is open
/* the head in the air: our own copy, so any body may wear any head. While it is off, a body that has a pumpkin and flames of its own shows the flames */
function head(v, q, me, f, T) {
  if (q.id !== 'horseman' || !me.f) return; const off = T >= TOSS - 2 && T < 36, m = v.tossed || (v.tossed = pumpkin(.27)); if (!m.parent) v.s.add(m); m.visible = off; me.bald = off;
  if (me.extras && !me.lent) { me.lent = 1; const own = me.extras; me.extras = function (p, b, dt) { own.call(this, p, b, dt); if (!this.bald) return; if (this.pump) this.pump.visible = false; this.flame && this.flame.forEach((k, i) => { k.visible = true; k.scale.y = 1.25 + Math.sin(this.t * 14 + i) * .3; }); }; }
  if (!off) return; const d = q.d, lift = 1.72, hx = f.vx + d * .42;
  if (T < TOSS) { const k = ease((T - TOSS + 2) / 2); m.position.set(q.a0 + d * lerp(.12, .42, k), lift + k * .72, me.z); q.y0 = m.position.y; q.x0 = m.position.x; }
  else if (T < CATCH) { const k = (T - TOSS) / (CATCH - TOSS), y1 = 1.55; m.position.set(lerp(q.x0 ?? q.a0, q.b + d * .42, 1 - (1 - k) ** 2.1) + (hx - q.b - d * .42) * ease(k * 3 - 2), lerp(q.y0 ?? 2.2, y1, k) + 4 * 1.05 * k * (1 - k), .2); }
  else { const k = ease((T - CATCH - 2) / 5); m.position.set(lerp(hx, f.vx, k), lerp(1.55, lift, k) + .25 * hump(k, 0, 1), me.z + .1); }
  m.rotation.set(0, d > 0 ? -.35 : PI + .35, -d * ease((T - TOSS) / (CATCH - TOSS)) * PI * 2); m.mouth.scale.y = 1 + .8 * hump(T, TOSS, CATCH);
}
/* her tail in the track of her body. The rig lays it down as it always does, and for these few ticks every point of it is led back along the way she came */
function trail(v, me, q) {
  if (me.trailed || !me.tail) { me.trailed = q; return; } me.trailed = q; const own = me.tail.set, L = new THREE.Vector3();
  me.tail.set = function (pts, rad) { const c = me.trailed; if (c && c.pour > .01 && v.past === c) { me.root.updateMatrixWorld(true); const n = pts.length - 1, far = Math.abs(c.track(1)[0] - c.track(0)[0]) || 1; pts.forEach((p, i) => { const u = i / n, g = c.track(c.s - u * c.long / far); me.body.localToWorld(L.copy(p)); const y = Math.max(.17 * (1 - u) + .03, L.y * (1 - ease(u * 4))); L.set(g[0], y, g[1] + Math.sin(u * 9 - c.s * 7) * .09 * u); me.body.worldToLocal(L); p.lerp(L, c.pour * ease(u * 3)); }); } return own.call(this, pts, rad); };
}
/* the cape with nobody in it: one round cloth that can stand like a tent, lie flat with its red lining turned out at the hem, and slide with a lump under it */
const RING = 11, SEG = 36;
const HEADR = [0, .15, .22, .21, .34, .43, .45, .47, .5, .54, .6], HEADY = [1, .985, .92, .83, .765, .69, .56, .42, .28, .13, .0], NECKR = [.4, .37, .33, .29], NECKY = [.985, .94, .88, .81], shape = (r, A) => { const k = r * (A.length - 1), i = Math.min(A.length - 2, k | 0); return lerp(A[i], A[i + 1], k - i); };   // standing: a head, a neck and shoulders under it, then folds down to the floor. NECK is the same cloth as a collar that stands open
/* the cloak he wears hangs straight down his back while the other one is round him, and opens out of it again */
function hang(me, q) {
  const C = me.sim || me.cloak; me.shut = q; if (!C || C.hung) return; C.hung = 1; const own = C.update, D = new THREE.Vector3(); C.update = function (dt, tops, dirs, stiff, back) { const s = me.shut || 0; if (s > .01) { dirs.forEach(n => n.lerp(D.set(-.1 * me.f.dir, -1, 0), s).normalize()); stiff = lerp(stiff, .8, s); } return own.call(this, dt, tops, dirs, stiff, back); };
}
function cape(v, q, f, me, T) {
  hang(me, T > 20 ? 1 - ease((T - BACK - 1) / 5) : ease((T - 1) / 3));
  const on = T >= WRAP && T < OUT; let m = v.capeM; if (!m) { if (!on) return; const b = new THREE.BufferGeometry(), n = RING * (SEG + 1), idx = [], col = new Float32Array(n * 3), k = new THREE.Color(); for (let i = 0; i < RING; i++) for (let j = 0; j <= SEG; j++) { k.set(i > RING - 3 ? 0xb02a33 : 0x2c2540).toArray(col, (i * (SEG + 1) + j) * 3); if (i < RING - 1 && j < SEG) { const a = i * (SEG + 1) + j, c = a + SEG + 1; idx.push(a, a + 1, c, c, a + 1, c + 1); } } b.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); b.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); b.setAttribute('color', new THREE.BufferAttribute(col, 3)); b.setIndex(idx); m = v.capeM = solid(b, toon(0xffffff, { vertexColors: true, side: THREE.FrontSide }), 0); m.frustumCulled = false; const red = new THREE.Mesh(b, toon(0xb02a33, { side: THREE.BackSide })); red.frustumCulled = false; m.add(red); }
  if (!m.parent) v.s.add(m); m.visible = on; if (!on) return; const p = m.geometry.attributes.position, fall = cl((T - DROP) / 5), flat = T < 20 ? fall * fall : 1 - ease((T - RISE) / 4), lump = hump(T, 15, RISE + 1), go = ease((T - 15) / (RISE - 14)), air = .3 * Math.sin(PI * flat) * (T < 20 ? 1 : .3);
  /* wrap: how far round him it has been pulled, from a strip down his back to shut. hood: the collar, from standing open to closed over his head. full: with him in it, it is as big as he is */
  /* lag: his hands pull the collar round first and the hem comes after. sweep: while it moves its two edges swing out from him, lift off the floor and ripple, so it is cloth and never a board */
  const late = T > 20, wrapAt = lag => late ? lerp(1, .3, ease((T - BACK - lag * 2) / (OUT - BACK))) : lerp(.3, 1, ease((T - WRAP - lag * 2.4) / 4.6)), sweep = late ? hump(T, BACK - 1, OUT + 2) : hump(T, WRAP - 2.5, WRAP + 8.5), hood = late ? 1 - ease((T - BACK + .5) / 3) : ease((T - 6.5) / 3.5), full = late ? ease((T - RISE - 1) / 3) : 1 - ease((T - GONE) / 3), H = lerp(1.85, 2.12, full), D = late ? -q.d : q.d, front = D > 0 ? .55 : PI - .55;
  for (let i = 0; i < RING; i++) for (let j = 0; j <= SEG; j++) { const r = i / (RING - 1), e = Math.abs(j / SEG * 2 - 1), loose = sweep * e * e * r, a = front + PI + (j / SEG * 2 - 1) * PI * wrapAt(r) + loose * .16 * Math.sin(r * 7 - T * 1.1), c = Math.cos(a), s = Math.sin(a), u = cl((r - .35) / .65), n = i < 4 ? 1 - hood : 0;
    const R1 = lerp(shape(r, HEADR) * (i && i < 4 ? 1 + .55 * full : 1), NECKR[i] || 0, n) * (r > .5 ? 1 + .13 * Math.sin(a * 9) * u : 1) * (1 + loose * (.62 + .2 * Math.sin(r * 6 + T))), y1 = H * lerp(shape(r, HEADY), NECKY[i] || 0, n) + (r > .9 ? .05 + .04 * Math.sin(a * 5) : 0) + loose * loose * .34;
    const R0 = r * (.86 + .07 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 7 + T * .25)), y0 = .05 + .05 * r * (1 + Math.sin(a * 5 + r * 6 - T * .5)) + .42 * lump * Math.exp(-((r * c - .1 * q.d) ** 2 * 7 + (r * s) ** 2 * 9)) + air * (1 - r * r); p.setXYZ(i * (SEG + 1) + j, lerp(R1 * c, R0 * c * 1.18 - q.d * r * r * .22 * lump, flat), lerp(y1, y0, flat), lerp(R1 * s, R0 * s * .62, flat)); }
  p.needsUpdate = true; m.geometry.computeVertexNormals(); m.position.set(f.vx, 0, me.z + .02);
}
function pastPose(v, w, f) {
  const q = v.past, P = POSES[f.def.rig]; if (w.cine || (f.i !== q.i && f.st === 'ko')) return; const mine = f.i === q.i, T = q.T; if (!w.slip && (mine || !q.back)) return;
  const s = SHOW[q.id][mine ? 'me' : 'foe'], n = s.find(e => T < e[0]) || s[s.length - 1], a = { key: n[1], k: n[2], z: n[3] };
  if (mine && q.id === 'bigfoot' && q.hand) { a.ov = { bx: q.hand.x, by: q.hand.y }; a.k = 2600; a.z = .9; }   /* the hand on his head is the one the player can see */
  if (mine && q.gaze && T < 39) a.ov = q.gaze;
  if (/^sl(stroll|flat|gape|spin|fist|peer|walk)$/.test(a.key)) { const k = (T - 9) * (mine ? .62 : .8); a.ov = a.key === 'slwalk' ? { ffx: .06 - Math.cos(k * .7) * .3, ffy: .04 + Math.max(0, Math.sin(k * .7)) * .2, fbx: -.04 + Math.cos(k * .7) * .3, fby: .04 + Math.max(0, -Math.sin(k * .7)) * .2, ...a.ov } : { ffx: .05 - Math.cos(k) * .34, ffy: .04 + Math.max(0, Math.sin(k)) * .2, fbx: .05 + Math.cos(k) * .34, fby: .04 + Math.max(0, -Math.sin(k)) * .2 }; }
  /* nobody home: he looks for him on the wrong side, first up then down, and rocks on his feet, until he is woken by it and comes round */
  if (!mine && T > 31 && /^(slhuh|slrub)$/.test(a.key)) { const p = P[a.key], k = q.back || w.slip ? Math.sin(v.clock * 11) : 0; a.ov = { ...a.ov, lean: (p.lean || 0) + k * .13, head: (p.head || 0) - Math.cos(v.clock * 11) * .2 }; }
  return P[a.key] ? a : null;
}
