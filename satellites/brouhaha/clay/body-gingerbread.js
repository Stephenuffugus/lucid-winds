/* The Gingerbread Man in clay. The bones and the sculpt are in gingerbread.js; this file says how a pose of his is worn.
   His feet never stop. The curl of icing, the coat tails and the mitts are always a little behind, and a corner that has come off him stays off. */
import { Upright, vec as V, bend, cl, GAIT } from '../rigs.js';
import { Clay } from './bodies.js';
import { Biscuit } from '../poses-gingerbread.js';
import { REST, W } from './gingerbread.js';
const SPINE = .4, up = (a, l, o) => [o[0] + Math.sin(a) * l, o[1] + Math.cos(a) * l, 0], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
export class Gingerskin extends Biscuit(Clay) {
  constructor(s, f) { super(s, f, 'gingerbread'); this.gait = GAIT.gingerbread; this.size = 1; this.tall = .42; this.lower = .2; this.y = 1;
    this.P = { ...REST, H0: [0, 0, 0], C: [0, 0, 0], N: [0, 0, 0], H: [0, 0, 0], brow: [0, 0], hem: [0, 0], curl: [0, 0], bits: [1, 1, 1], arms: [{}, {}], legs: [{}, {}] };
    this.spots = { high: [[.14, 1.38, .16], [.12, 1.26, .12], [.12, 1.5, .16]], mid: [[.14, .9, .12], [.14, .8, .08], [.12, 1.0, .14]], low: [[.12, .4, .12], [.08, .28, .12]] }; }
  rounds() { const { H, C, H0 } = this.P; return [[H[0], H[1] + .01, .25], [C[0], C[1] - .04, .18], [(C[0] + H0[0]) / 2, (C[1] + H0[1]) / 2 - .02, .17], [H0[0], H0[1] - .04, .16]]; }
  chest(q) { return [q.hx + Math.sin(q.lean) * SPINE, q.hy + Math.cos(q.lean) * SPINE]; }
  pose(p, dt) { const P = this.P, key = this.held, t = this.t, hurt = /^(hit|blocked|snap|reel|down|fall|stun|splat|air)/.test(key), flat = /^(slflat|down|air|splat)/.test(key), wind = /w$|charge/.test(key), hitting = /s$/.test(key), foot = /^(L3s|sweeps)$/.test(key), belly = key === 'Hs';
    /* the jog on the spot: one foot and then the other, and everything above it bounces */
    const rn = this.ease('rn', p.rn || 0, dt, 12), j = this.jog || 0, hop = rn * .022 * Math.abs(Math.sin(j)); if (rn > .05) p = { ...p, hy: p.hy + hop, ffy: p.ffy + rn * .075 * Math.max(0, Math.sin(j)), fby: p.fby + rn * .075 * Math.max(0, -Math.sin(j)), fx: p.fx + rn * .03 * Math.sin(j), bx: p.bx - rn * .05 * Math.sin(j), by: p.by + rn * .02 * Math.sin(j * 2), lean: p.lean + rn * .02 * Math.sin(j) };
    const T = Upright.prototype.stand.call(this, p, { hip: .08, leg: .26 }); this.P = P;
    P.H0 = [p.hx, p.hy - T.drop * .7, 0]; P.C = up(p.lean, SPINE, P.H0); P.H0[0] += T.lag; P.H0[1] -= T.drop * .3;
    const want = p.lean + p.head, late = this.late('hd', want, dt, hurt ? 300 : 210, .32), a = want * .45 + late * .55; P.N = up(p.lean * 1.05, .1, P.C); P.H = up(a, .25, P.N); P.H[1] = Math.max(P.H[1], .26);
    if (this.gap > 0 && this.gap < 3 && !hurt && !belly) { const far = cl(Math.max(P.H[0] + .28 - (this.gap - .45), 0), 0, .6); for (const [q, m] of [[P.H0, foot ? 0 : .6], [P.C, foot ? .3 : .9], [P.N, 1], [P.H, 1]]) q[0] -= far * m; }
    this.tall = this.ease('tall', cl(.42 + (P.H[1] - 1.39) * 1.5, .2, 1.1), dt, 7);
    P.twist = p.twist; P.chest = this.late('chest', 1 + (wind ? .03 : 0) - (hurt ? .05 : 0) + (hitting ? .03 : 0), dt, 260, .5); P.pitch = a + (this.late('nod', 0, dt, 200, .3) || 0); P.big = 1.06;
    /* the face is a disc, so it is kept toward the seats whatever the shoulders are doing. Only Side On lets it go */
    const edge = /^c[we]$/.test(key); P.yaw = this.ease('yaw', edge ? -.1 + p.yaw * .1 : (hurt ? -.7 : -.78) - .16 * cl(p.twist - .9, -1, .6) + p.yaw * .5, dt, edge ? 40 : 22); P.look = cl((p.lk || 0) - a * .2, -1.2, 1.2);
    P.lid = this.ease('lid', cl(this.lid * p.eye, .05, 1.4), dt, 30); P.jaw = this.ease('jaw', cl((p.jaw || 0) + (hurt ? .3 : 0) + (hitting ? .2 : 0), 0, 1.15), dt, 30);
    const b = p.brow || 0, cross = wind || hitting; P.brow[0] = this.late('browF', (cross ? -.26 : hurt ? .4 : .12) + b * .3, dt, 300, .7); P.brow[1] = this.late('browN', (cross ? -.26 : hurt ? .4 : .2) + b * .3, dt, 300, .7); P.lift = this.late('lift', cl(p.eye - 1, -.3, .5) * .06, dt, 260, .6);
    P.curl[0] = this.late('curlx', cl((this.v.hx || 0) * .09 + (this.v.head || 0) * .03 + a * .25, -.7, .7), dt, 150, .14); P.curl[1] = this.late('curlz', cl((this.v.twist || 0) * .05, -.5, .5) + rn * .12 * Math.sin(j), dt, 130, .14);
    P.hem[0] = this.late('hemx', cl((this.v.hx || 0) * .12 - Math.cos(p.twist) * (.08 + rn * .05) * 1, -.8, .8) * 1, dt, 90, .18); P.hem[1] = this.late('hemz', cl((this.v.twist || 0) * .06 - Math.sin(p.twist) * .1, -.6, .6), dt, 80, .18);
    const gone = (this.f.mem && this.f.mem.bits) || 0; for (let i = 0; i < 3; i++) P.bits[i] = gone > i ? 0 : 1;
    const c = Math.cos(p.twist), s = Math.sin(p.twist), C = P.C, soft = /^(idle|rude|back|dash|win|L|coat|s2|s3|sl|up|rise|Hf|lure)/.test(key) || belly;
    [[p.fx, p.fy, p.fz || 0, 0], [p.bx, p.by, p.bz || 0, p.wrist || 0]].forEach((q, i) => { const g = P.arms[i], z = i ? 1 : -1, S = [C[0] - z * s * W, C[1] + .01, z * c * W], T2 = [Math.min(C[0] + q[0], hitting && !this.aimed && !foot && !belly && this.gap > 0 ? this.gap - .26 : 9), q[1], q[2] + z * .03], L = Math.hypot(T2[0] - S[0], T2[1] - S[1], T2[2] - S[2]), m = bend(V(...S), V(...T2), .36, -.35, -1, i ? .55 : -.4); g.S = S; g.m = [m.x, m.y, m.z]; g.t = T2; const out = hitting && L > .55 && !foot;
      const fw = unit([T2[0] - m.x, T2[1] - m.y, (T2[2] - m.z) * .9]), an = (out ? 0 : hurt ? .3 : .25) + q[3], f = unit([fw[0] * Math.cos(an) - fw[1] * Math.sin(an), fw[1] * Math.cos(an) + fw[0] * Math.sin(an), fw[2]]); g.f = f; let u = Math.abs(f[1]) > .8 ? [-Math.sign(f[1]) * (i ? 1 : 1), .2, 0] : [0, 1, 0]; u = [u[0], u[1], u[2] - z * .2]; const k = u[0] * f[0] + u[1] * f[1] + u[2] * f[2]; g.up = unit(u.map((v, j) => v - f[j] * k));
      /* open for a slap and for being rude, shut for anything with weight in it */
      const lead = /^(L1|E|spin)/.test(key) ? 0 : 1, shut = /^(M|U|cs|ct|charge|s1|block|thrust|sweep)/.test(key); g.curl = this.ease('curl' + i, hurt ? .25 : shut ? 1.28 : key === 'idle' ? (i ? 1.15 : .95) : soft && hitting ? .02 : soft ? .22 : .5, dt, 30); g.big = (i ? 1.18 : 1.1) + (out && i === lead ? .14 : 0);
      if (i) this.hand.position.set(T2[0] + f[0] * .08, T2[1] + f[1] * .08, T2[2]); });
    T.F.forEach((q, i) => { const g = P.legs[i], z = i ? 1 : -1, hs = Math.sin(p.twist * .8), hc = Math.cos(p.twist * .8), f = V(q[0] - z * hs * (flat ? .06 : 0), q[1] + .01, z * .13), h = [P.H0[0] - z * hs * .09, P.H0[1] - .04, z * .09 * Math.max(.5, hc)], k = bend(V(...h), f, .26, 1, .1); g.h = h; g.k = [k.x, k.y, k.z]; g.t = [f.x, f.y, f.z]; g.y = this.step[i].on ? 0 : cl(q[1], 0, .9) + (foot && q[1] > .25 ? .8 : 0); });
    this.b = { C, H: P.H0 }; this.head.position.set(...P.H); this.head.rotation.set(0, P.yaw, -P.pitch, 'ZYX'); this.head.scale.setScalar(P.big); }
  dangle(dt) { this.cloudy && this.cloudy(dt); this.skin.set(this.P); }
}
