/* The clay bodies as fighters. Each one takes the same pose numbers as the old jointed body and hands them to one skin,
   so the rules, the shows, the hats and the hands never know which of the two they are moving. */
import { Rig, vec as V, bend, cl } from '../rigs.js';
import { Skin, ready } from './skin.js';
const R = Math.random, mix = (a, b, t) => a + (b - a) * t;
export class Clay extends Rig {
  constructor(s, f, name) { super(s, f); this.skin = new Skin(ready[name]); this.body.add(this.skin.group); this.mats.push(this.skin.mat); this.held = null; this.sore = 0; this.lag = {}; }
  /* twelve new poses a second at most. A blow leaves a smear for exactly one of them */
  update(dt, key, k, z, over) { const fresh = key !== this.held, blow = fresh && /s$|Ms|Hs/.test(key) && key.length < 4 && key !== 'cs' || key === 'cs' && fresh; this.skin.turn(blow ? 1 : 0); this.fresh = fresh; this.held = key; this.sore = Math.max(0, this.sore - dt * 1.6); const m = this.skin.mat; m.shake.value = .45 + this.sore * 2.4; m.grey.value = this.grey || 0; if (blow) dt = Math.max(dt, .05); super.update(dt, key, k, z, over); }
  /* a part that follows late and settles: hair, tails, whiskers */
  late(n, to, dt, k = 90, z = .3) { const q = this.lag[n] || (this.lag[n] = [to, 0]), h = dt / 6; for (let i = 0; i < 6; i++) { q[1] += ((to - q[0]) * k - q[1] * 2 * z * Math.sqrt(k)) * h; q[0] += q[1] * h; } return q[0]; }
  /* the sculpt and its pictures are shared by every body of that name, so a body only gives back what is its own */
  dispose() { this.body.remove(this.skin.group); this.skin.free(); super.dispose(); }
  struck(mk, big) { this.sore = big ? 1 : .55; const L = this.spots, a = mk === 'U' ? L.high : mk === 'D' ? L.low : L.mid, q = a[R() * a.length | 0]; this.skin.dent(q[0], q[1], q[2], big ? .05 : .03); }
}
const snap = (v, a) => a.reduce((b, c) => Math.abs(c - v) < Math.abs(b - v) ? c : b);
export class Goose extends Clay {
  constructor(s, f) { super(s, f, 'goose'); this.P = { B: [0, 0], H: [0, 0, 0], legs: [{}, {}], wings: [{}, {}], big: 1.16 }; this.dart = { t: 1, yaw: 0, up: 0, x: 0 }; this.spots = { high: [[.52, 1.9, .12], [.5, 1.98, .1], [.43, 1.5, .08]], mid: [[.4, .86, .1], [.36, .98, .14], [.3, .74, .2], [.43, 1.3, .08]], low: [[.2, .55, .14], [.05, .5, .16], [.3, .62, .1]] }; }
  pose(p, dt) { const P = this.P, key = this.held, calm = key === 'idle' || key === 'charge', D = this.dart, clay = Math.max(dt, .016);
    /* a goose never just stands: weight from foot to foot, and the head goes somewhere and stops dead */
    D.t -= dt; if (D.t < 0) { D.t = .5 + R() * 1.4; const q = R(); D.yaw = q < .3 ? 0 : (R() - .4) * .9; D.up = (R() - .5) * .3; D.x = q < .25 ? .09 : (R() - .5) * .08; } const w = calm ? 1 : 0, sway = Math.sin(this.t * 2.3) * .03 * w, dy = this.late('dy', D.yaw * w, clay, 900, .8), du = this.late('du', D.up * w, clay, 900, .8), dx = this.late('dx', D.x * w, clay, 700, .75);
    P.B[0] = p.hx + sway; P.B[1] = p.hy - Math.abs(sway) * .4; P.lean = p.lean + sway * .8; P.puff = p.puff * (1 + Math.sin(this.t * 4.6) * .012 * w); const c = Math.cos(P.lean), s = Math.sin(P.lean), at = (x, y) => [P.B[0] + x * c + y * s, P.B[1] - x * s + y * c, 0];
    const root = at(.36, .2), X = Math.min(p.nx + dx, this.gap > 0 ? Math.max(.5, this.gap - .62) : 9), Y = p.ny - Math.abs(du) * .12, ex = X - root[0], ey = Y - root[1], L = Math.hypot(ex, ey) || 1, slack = Math.max(0, 1.02 - L) * .55 + p.kink; P.H[0] = X; P.H[1] = Y; P.mid = [root[0] + ex / 2 + ey / L * slack * .7 + slack * .3, root[1] + ey / 2 + ex / L * slack * .4, 0];
    P.yaw = -.42 + p.yaw + dy; P.pitch = p.head + du; P.beak = snap(cl(p.beak, 0, 1.1), [0, .22, .6, 1.05]); P.lid = snap(cl(this.lid * p.eye, 0, 1.35), [.05, .5, .78, 1, 1.3]); const cross = /w$|s$|charge|win/.test(key), sad = /hit|stun|air|splat|down/.test(key); P.brow = this.late('brow', cross ? -.3 : sad ? .34 : -.06, clay, 400, .6); P.look = cl(-P.pitch * .5, -.3, .3);
    const vx = cl(this.v.hx + this.v.nx * .3, -9, 9), vy = cl(this.v.ny * .3 + this.v.hy, -9, 9); P.tail = this.late('tail', -.04 - vy * .05 - vx * .03 + (key === 'idle' ? Math.sin(this.t * 1.7) * .05 : 0), clay, 150, .22); P.tuft = this.late('tuft', cl(vx * .09, -.8, .8), clay, 170, .16);
    [[p.ffx, p.ffy, -.17], [p.fbx, p.fby, .17]].forEach((q, i) => { const g = P.legs[i], h = at(-.04, -.24); h[2] = q[2] * .94; const t = V(q[0], q[1] + .07, q[2] * 1.12), k = bend(V(h[0], h[1], h[2]), t, .27, -1, .1); g.h = h; g.k = [k.x, k.y, k.z]; g.t = [t.x, t.y, t.z]; g.y = q[1]; g.turn = q[1] > .05 ? .3 : 0; });
    [0, 1].forEach(i => { const z = i ? 1 : -1, g = P.wings[i], S = at(.14, .13); S[2] = z * .27; const tip = [P.B[0] + p.wx, p.wy + (i ? 0 : p.wd), z * (.35 + p.wo)], m = bend(V(...S), V(...tip), .42, -.2, .8, z * .55); g.S = S; g.m = [m.x, m.y, m.z]; g.tip = tip; const out = cl((Math.abs(tip[2]) - .3) * 2.2, 0, 1); g.n = [0, .25 + out * .9, -z * (1 - out * .8)]; if (i) { this.hand.position.set(...tip); this.hand.rotation.z = Math.atan2(tip[1] - m.y, tip[0] - m.x); } });
    const sp = Math.hypot(this.v.nx, this.v.ny); P.tall = this.fresh ? cl(1 - sp * .012, .82, 1) : 1; this.skin.set(P); this.head.position.set(X, Y, 0); this.head.rotation.set(0, P.yaw, -P.pitch, 'ZYX'); this.head.scale.setScalar(P.big); }
}
