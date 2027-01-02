/* Mothman in clay. The bones and the sculpt are in mothman.js; this file says how a pose of his is worn.
   Three things are always a little behind the rest of him: the feelers, the tips of the wings, and the end of the scarf. The fore wing and the hind wing lie on each other while the coat is shut, and come apart as it opens: that is when the red shows. */
import * as THREE from '../vendor/three.module.min.js';
import { Upright, vec as V, bend, cl, GAIT } from '../rigs.js';
import { Clay } from './bodies.js';
import { Shy } from '../poses-mothman.js';
import { REST } from './mothman.js';
import { hangLamp, HUSH } from '../mothlamp.js';
const SIZE = 1.1, SPINE = .52, W = .24, up = (a, l, o) => [o[0] + Math.sin(a) * l, o[1] + Math.cos(a) * l, 0], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
export class Mothskin extends Shy(Clay) {
  constructor(s, f) { super(s, f, 'mothman'); this.gait = GAIT.moth; this.size = SIZE; this.tall = .5; this.lower = .2; this.y = 1; this.crown = .6; this.room = .07;
    this.P = { H0: [0, 0, 0], C: [0, 0, 0], N: [0, 0, 0], H: [0, 0, 0], mood: [0, 0], feel: [0, 0], arms: [{}, {}], legs: [{}, {}], wing: [{ p: [0, 0, 0] }, { p: [0, 0, 0] }], tail: { p: [0, 0, 0], d: [0, -1, 0], e: [0, -1, 0] } };
    this.spots = { high: [[.36, 1.52, .1], [.32, 1.46, .05], [.28, 1.72, .14]], mid: [[.24, 1.08, .08], [.25, .96, .04], [.23, 1.16, .1]], low: [[.14, .5, .12], [.1, .36, .12]] }; }
  rounds() { const { H, C, H0 } = this.P; return [[H[0], H[1] + .02, .27], [H[0] + .12, H[1] - .11, .14], [C[0], C[1], .22], [(C[0] + H0[0]) / 2, (C[1] + H0[1]) / 2, .23], [H0[0], H0[1], .2]]; }
  chest(q) { return [q.hx + Math.sin(q.lean) * SPINE, q.hy + Math.cos(q.lean) * SPINE]; }
  pose(p, dt) { const A = this.act; this.act = null; if (A) p = { ...p, ...A }; const P = this.P, key = A ? A.as : this.held, calm = /^(idle|stare|astare|fed|nod|sorry)$/.test(key), hurt = /^(hit|blocked|snap|reel|down|fall|stun)/.test(key), T = Upright.prototype.stand.call(this, p, { hip: .06, leg: .42 }); this.P = P;
    const t = this.t, w = calm ? 1 : 0, lean = p.lean + Math.sin(t * 1.5) * .014 * w, face = key === 'bumps', wind = /w$|charge/.test(key), hitting = /s$/.test(key) && !/^(idles|fuss)$/.test(key), foot = /^sweeps$/.test(key);
    P.H0 = [p.hx, p.hy - T.drop * .7, 0]; P.C = up(lean, SPINE, P.H0); P.H0[0] += T.lag; P.H0[1] -= T.drop * .3;
    const want = lean + p.head, a = face ? want : want * .5 + this.late('hd', want, dt, hurt ? 240 : 190, .42) * .5; P.N = up(lean * 1.15, .14, P.C); P.H = up(a, .22, P.N); P.H[1] = Math.max(P.H[1], .29);
    /* his big soft face stays on his own side of things, but for the once */
    if (this.gap > 0 && this.gap < 3 && !hurt) { const far = cl(P.H[0] + (face ? .2 : .31) - (this.gap - (face ? .3 : .46)) / SIZE, 0, .6); for (const [q, m] of [[P.H0, foot ? 0 : .6], [P.C, foot ? .3 : .9], [P.N, 1], [P.H, 1]]) q[0] -= far * m; }
    P.twist = p.twist; P.chest = this.late('chest', 1 + Math.sin(t * 1.5) * .014 * w + (wind ? .05 : 0) - (hurt ? .05 : 0), dt, 260, .5); P.pitch = a; P.big = 1.06;
    P.yaw = this.ease('yaw', (face ? -.1 : hurt ? -.42 : hitting ? -.3 : -.48) + p.yaw + w * .05 * Math.sin(t * .8), dt, 24); P.look = cl((p.lk || 0) - a * .3 + w * .06 * Math.sin(t * .9), -1, 1); P.side = this.ease('side', w * .16 * cl(Math.sin(t * .63) * 3, -1, 1), dt, 9);
    P.lid = this.ease('lid', cl((hurt ? 1 : this.lid) * (p.eye < .12 ? p.eye : .22 + p.eye * .58), .0, 1.12), dt, 26); P.jaw = this.ease('jaw', cl((p.jaw || 0) + (hurt ? .7 : 0) + (hitting ? .45 : .16), .1, 1.15), dt, 30);
    { const q = (wind || hitting) && !hurt ? -.16 : .2 - (p.brow || 0) * .1; P.mood[0] = this.late('m0', q, dt, 260, .7); P.mood[1] = this.late('m1', q, dt, 260, .7); }
    /* the feelers: root first, then the tip of them, and a shiver when he likes something */
    { const k = -.95 * (p.fl - .55) + (this.v.hx || 0) * .05, hum = (key === 'fed' ? .07 * Math.sin(t * 22) : 0) + w * .03 * Math.sin(t * 2.1); P.feel[0] = -this.late('f0', k * -.75, dt, 120, .2) + hum; P.feel[1] = -this.late('f1', k * -.6, dt, 62, .13) - hum * 1.5; }
    const c = Math.cos(p.twist), s = Math.sin(p.twist), C = P.C;
    [[p.fx, p.fy, (p.fz || 0) - .09, 0], [p.bx, p.by, (p.bz || 0) + .09, p.wrist || 0]].forEach((q, i) => { const g = P.arms[i], z = i ? 1 : -1, S = [C[0] + .02 - z * s * W, C[1] + .0, z * c * W], T2 = [Math.min(C[0] + q[0], hitting && !this.aimed && !foot && this.gap > 0 ? (this.gap - .32) / SIZE : 9), q[1], q[2] + z * .02], L = Math.hypot(T2[0] - S[0], T2[1] - S[1], T2[2] - S[2]), m = bend(V(...S), V(...T2), .48, -.5, -1, i ? .5 : -.4); g.S = S; g.m = [m.x, m.y, m.z]; g.t = T2; const out = hitting && L > .6 && !foot, flat = /^(L1|L4|M|shove|s1|bump)/.test(key);
      /* a push is two palms, so the fingers stand up; a swipe follows the arm */
      const an = Math.atan2(T2[1] - m.y, T2[0] - m.x) + q[3] * (calm ? 1 : .2) + (/^(L4|shove|bump)s/.test(key) ? 1.1 : calm ? (i ? -.7 : -.5) : hurt ? .3 : .08), sd = (T2[2] - m.z) * .8; g.f = unit([Math.cos(an), Math.sin(an), sd]); const u = [-Math.sin(an), Math.cos(an), -z * .35], k = u[0] * g.f[0] + u[1] * g.f[1] + u[2] * g.f[2]; g.up = unit(u.map((v, j) => v - g.f[j] * k));
      g.curl = this.ease('curl' + i, (flat && hitting ? .1 : out ? 1.15 : wind ? .5 : calm ? .62 + .1 * Math.sin(t * 2.3 + i * 2) : .4), dt, 34); g.big = 1.1 + (out ? .14 : 0); if (i) this.hand.position.set(T2[0] + g.f[0] * .09, T2[1] + g.f[1] * .09, T2[2]); });
    T.F.forEach((q, i) => { const g = P.legs[i], f = V(q[0], q[1] + .06, i ? .14 : -.14), h = [P.H0[0], P.H0[1] - .06, i ? .1 : -.1], k = bend(V(...h), f, .42, 1, .15); g.h = h; g.k = [k.x, k.y, k.z]; g.t = [f.x, f.y, f.z]; g.y = this.step[i].on ? 0 : cl(q[1], 0, .9) + (foot && q[1] > .3 ? .7 : 0); g.turn = 0; });
    { const [wa, wg, lag] = this.sail(p, dt), b = this.late('tip', wa, dt, 70, .2) - wa, o = cl(wg, 0, 1); P.wing.forEach((g, i) => { const z = i ? 1 : -1, out = .255 + .06 * o + .07 * cl(wa - 1.3, 0, 1); g.p[0] = C[0] - .1 * c - z * s * out * .7; g.p[1] = C[1] - .03; g.p[2] = z * out * (.6 + .4 * c) - s * .05; const far = i ? 0 : .14 * o; const front = cl(1 + wa * 1.5, 0, 1); /* thrown forward they go in under his chin, never over his face */ g.f = wa + (.5 - .3 * (1 - front)) * o + far; g.h = wa - (.42 * front - .5 * (1 - front)) * o + far; g.q = -.06 + .2 * o + .03 * Math.sin(t * 1.5) * w; g.b = cl(b * .9 + lag * .5, -.7, .7); g.c = .05 - .22 * o; }); }
    { const d = P.tail, x = cl(-(this.v.hx || 0) * .16 - lean * .55, -1.2, 1.2), q = this.late('t0', x, dt, 80, .18), r = this.late('t1', x * 1.4, dt, 42, .13) + w * .05 * Math.sin(t * 1.9); d.p[0] = P.N[0] + .15; d.p[1] = P.N[1] - .05; d.p[2] = .17; d.d = unit([q + .22, -1, .1]); d.e = unit([r + .06, -1, .05]); }
    this.b = { C, H: P.H0, N: P.N }; this.head.position.set(...P.H); this.head.rotation.set(0, P.yaw, -P.pitch, 'ZYX'); this.head.scale.setScalar(P.big); }
  dangle(dt) { this.cloudy && this.cloudy(dt); this.skin.set(this.P); this.hang(dt); }
  /* the lamp a flash leaves behind. It comes down on its cord, burns for as long as the rules say, and goes dark when he has eaten it */
  hang(dt) { const m = this.f.mem || {}, on = m.lamp > 0 && !(HUSH.n > 0 && HUSH.n--) && !(this.f.st === 'atk' && this.f.mv && this.f.mv.cost); if (!this.lit && !on) return; const q = this.lit || (this.lit = Object.assign(hangLamp(.8, 5), { u: 0 })); if (q.g.parent !== this.root) this.root.add(q.g); if (on && m.at !== q.at) { q.at = m.at; q.u *= .4; q.hit(.8); }
    q.u = cl(q.u + Math.min(dt, .04) * (on ? 4.5 : -3.2), 0, 1); q.g.visible = q.u > .01; if (!q.g.visible) return; const e = 1 - (1 - q.u) ** 3; q.on(on ? Math.min(1, m.lamp / 30) * (m.lamp < 34 && m.lamp % 9 < 3 ? .35 : 1) : 0); q.tick(dt); const w = this.root.worldToLocal(V(q.at, 2.62 + (1 - e) * 2.4, -.35)); q.g.position.copy(w); q.g.scale.set(.8 / Math.abs(this.root.scale.x || 1), .8 / (this.root.scale.y || 1), .8); }
}
