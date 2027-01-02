/* Rumpelstiltskin in clay: a beard with boots. What is late on him is most of him: the beard, the cap with the thimble on its end, the nose, and the tail of the coat.
   The thread on the spindle grows with every length he spins, and each length also winds itself round the beard, so a loaded one is plain to see. */
import { Upright, vec as V, bend, cl, GAIT } from '../rigs.js';
import { Clay } from './bodies.js';
import { BOOT } from './rumpel.js';
import { Temper, SIZE, SPIN } from '../poses-rumpel.js';
import { signed } from '../sign-rumpel.js';
const SPINE = .4, W = .25, ARM = .3, LEG = .24, TOP = .22, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const n = Math.hypot(...a) || 1; return a.map(v => v / n); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], up = (a, l, q, x = 0) => [q[0] + Math.sin(a) * l + Math.cos(a) * x, q[1] + Math.cos(a) * l - Math.sin(a) * x, 0];
const hurtful = key => /hit|snap|reel|fell|stun|air|splat|down/.test(key);
export class Spinner extends Temper(Clay) {
  constructor(s, f) { super(s, f, 'rumpel'); this.gait = GAIT.rumpel; this.size = SIZE; this.tall = .4; this.lower = .3; this.y = 1; this.crown = .34; this.P = { H0: [0, 0, 0], C: [0, 0, 0], N: [0, 0, 0], H: [0, 0, 0], brow: [0, 0], nose: [0, 0], cap: [0, 0], skirt: 0, gold: 0, cop: 1, side: -1, beard: Array.from({ length: 7 }, (_, i) => [.2, 1 - i * .18, 0]), reel: { p: [0, 0, 0], a: 0 }, arms: [{}, {}], legs: [{}, {}] };
    this.spots = { high: [[.28, 1.4, .1], [.44, 1.27, .06], [.24, 1.24, .16]], mid: [[.27, .94, .1], [.25, .8, .12], [.26, .88, .16]], low: [[.1, .3, .12], [.08, .16, .12]] }; }
  rounds() { const { H, C, H0 } = this.P; return [[H[0], H[1], .3], [C[0], C[1] - .08, .26], [(C[0] + H0[0]) / 2, (C[1] + H0[1]) / 2, .25], [H0[0], H0[1] - .04, .26]]; }
  chest(q) { return [q.hx + Math.sin(q.lean) * SPINE, q.hy + Math.cos(q.lean) * SPINE]; }
  pose(p, dt) { signed(this, this.held, dt); const A = this.act; this.act = null; p = { ...p, ...A }; const P = this.P, key = A ? A.as : this.held, rest = key === 'idle', w = rest ? 1 : 0, hurt = hurtful(key) && !this.fast, t = this.t, T = Upright.prototype.stand.call(this, p, { hip: .06, leg: LEG }); this.P = P; this.p = p;
    /* at rest he huffs: short angry breaths, and the cheeks go with them */
    const huff = Math.sin(t * 4.2) * w, lean = p.lean + huff * .008, pitch = p.lean + p.head - huff * .02;
    P.H0 = [p.hx, p.hy - T.drop * .7, 0]; P.C = up(lean, SPINE, P.H0); P.H0[0] += T.lag; P.H0[1] -= T.drop * .3; P.N = up(lean * 1.15, .08, P.C); P.H = up(pitch, .27, P.N, .03);
    if (this.gap > 0 && this.gap < 3 && !hurt) { const k = cl(P.H[0] + .42 - (this.gap - .5) / SIZE, 0, .5) * (/s$/.test(key) ? .4 : 1); for (const [q, m] of [[P.H0, .7], [P.C, 1], [P.N, 1], [P.H, 1]]) q[0] -= k * m; }
    const wind = /w$|charge/.test(key), hitting = /s$/.test(key), b = p.brow || 0;
    P.chest = this.late('chest', 1 + huff * .02 + (wind ? .06 : 0), dt, 260, .5); P.twist = p.twist; P.pitch = pitch; P.big = 1 + .03 * cl(p.ck || 0, 0, 1); P.yaw = this.ease('yaw', (hurt ? -.42 : -.45) + p.yaw, dt, 24); P.look = cl(-pitch * .5, -.3, .3); P.puff = cl(p.ck || 0, 0, 1.2) + Math.max(0, huff) * .12;
    P.lid = this.ease('lid', cl((hurt ? 1 : this.lid) * (hurt && key !== 'down' ? Math.max(p.eye, .9) : p.eye) * 1.06, .05, 1.5), dt, 22);
    /* one brow up, one brow down: he trusts nobody */
    const br = hitting ? -.26 : wind ? -.16 : hurt ? .34 : -.06; P.brow[0] = this.late('browF', br - b * .16 + (rest ? .16 : 0), dt, 300, .6); P.brow[1] = this.late('browN', br - b * .16, dt, 300, .6); P.lift = this.late('lift', cl(p.eye - 1, -.3, .6) * .045 + b * .012 - (hitting ? .008 : 0), dt, 260, .55); P.jaw = cl(this.late('jaw', cl(p.jaw || 0, 0, 1.2) + (hurt ? .25 : 0), dt, 700, .6), 0, 1.3);
    const c = Math.cos(p.twist), s = Math.sin(p.twist), C = P.C, u = cl(p.sp || 0, 0, 1);
    [0, 1].forEach(i => { const z = i ? 1 : -1, g = P.arms[i], grip = i ? cl(u * 2 - 1, 0, 1) : 0, q = i ? [C[0] + p.bx, p.by, p.bz] : [C[0] + p.fx, p.fy, p.fz], S = [C[0] - z * s * W, C[1] - .02, z * c * W], fore = m => unit([q[0] - m.x, q[1] - m.y, q[2] - m.z]), f0 = fore(bend(V(...S), V(...q), ARM, -.35, -1, i ? .5 : -.5)); let f = f0, n = [-f0[1], f0[0], -z * .3]; n = unit(n.map((v, j) => v - f[j] * dot(n, f))); let t2 = q;
      if (grip > 0) { const a = -.25 - 1.32 * u, d = [-Math.sin(a), Math.cos(a), 0], old = this.hold || [0, 0, 1], k = dot(f0, d), h0 = f0.map((v, j) => v - d[j] * k + old[j] * .3), e = dot(h0, d), h = unit(h0.map((v, j) => v - d[j] * e)); this.hold = h; f = unit(f.map((v, j) => v + (h[j] - v) * grip)); n = n.map((v, j) => v + (d[j] - v) * grip); const o = dot(n, f); n = unit(n.map((v, j) => v - f[j] * o)); const back = cross(f, n); t2 = q.map((v, j) => v + (-f[j] * .08 + back[j] * .06) * grip); }
      const m = bend(V(...S), V(...t2), ARM, -.35, -1, i ? .5 : -.5), out = hitting && Math.hypot(q[0] - S[0], q[1] - S[1], q[2] - S[2]) > .45, fist = rest ? (i ? .55 : 1.2) : /^(block|para)/.test(key) ? 1.2 : wind || hitting ? 1.3 : hurt ? .45 : key === 'win' || /^(win|s3)/.test(key) ? .25 : .7;
      g.S = S; g.m = [m.x, m.y, m.z]; g.t = t2; g.f = f; g.up = n; g.big = 1 + (i ? .03 : 0) + (out ? .06 : 0); g.curl = this.ease('curl' + i, 1.3 * grip + fist * (1 - grip), dt, 34); if (i) { this.hand.position.set(t2[0] + f[0] * .07, t2[1] + f[1] * .07, t2[2] + f[2] * .07); this.fist = q; } });
    T.F.forEach((q, i) => { const g = P.legs[i], z = i ? 1 : -1, on = this.step[i].on, tap = !i && on ? (this.tapping || 0) : 0, h = [P.H0[0], P.H0[1] - .06, z * .085], t3 = [q[0], q[1] + .06 * BOOT, z * .095], k = bend(V(...h), V(...t3), LEG, 1, z * .15); g.h = h; g.k = [k.x, k.y, k.z]; g.t = t3; g.y = on ? tap * .5 : cl(q[1] * 1.1, 0, .8); g.turn = 0; });
    this.b = { C, H: P.H0 }; this.head.position.set(...P.H); this.head.rotation.set(0, P.yaw, -P.pitch, 'ZYX'); this.head.scale.setScalar(P.big); }
  /* what hangs on him */
  dangle(dt) { const P = this.P, p = this.p, v = this.v || {}, vx = v.hx || 0, vy = v.hy || 0, d = Math.min(dt, .1), L = (n, to, k, z, a, b) => cl(this.late(n, to, d, k, z), a, b), turn = cl(v.lean || 0, -9, 9);
    P.nose[0] = L('nz', cl(vy * .05 - turn * .03, -.3, .3), 260, .2, -.4, .4); P.nose[1] = L('ny', cl(-(v.yaw || 0) * .03, -.3, .3), 220, .2, -.4, .4);
    P.cap[0] = L('ca', cl(vx * .07 - vy * .05 + turn * .04, -.7, .7), 130, .24, -.9, .9); P.cap[1] = L('cb', cl(vx * .14 - vy * .12 + turn * .07 + P.pitch * .5, -1.2, 1.2), 70, .17, -1.5, 1.5);
    const th = Math.max(...P.legs.map(g => Math.atan2(g.k[0] - g.h[0], g.h[1] - g.k[1]))); P.skirt = L('sk', cl(th * .3 - .18, -.1, .5) + cl(-vx * .04 - vy * .03, -.25, .25), 150, .28, -.5, .7);
    const { H0: H, C } = P, a = P.pitch, x = P.H, at = [x[0] + Math.cos(a) * .2 - Math.sin(a) * .2, x[1] - Math.sin(a) * .2 - Math.cos(a) * .2, 0], n = this.threads();
    this.beard(dt, at, [.55, -.83], y => y > C[1] + .1 ? -9 : H[0] + (C[0] - H[0]) * cl((y - H[1]) / (C[1] - H[1] || .1), 0, 1) + .35 - .05 * cl((y - H[1]) / .4, 0, 1)).forEach((q, i) => { const o = P.beard[i]; o[0] = q.x; o[1] = q.y; o[2] = q.z; });
    P.gold = n; P.cop = L('cop', .5 + n * .22, 240, .3, .3, 1.5);
    const u = cl(p.sp || 0, 0, 1), e = this.fist || [0, 1, .3], r = -.25 - 1.32 * u + (1 - u) * L('sw', cl(-vx * .12, -.6, .6), 90, .15, -.9, .9), k = SPIN - TOP; P.reel.a = r; [H[0] - .02, H[1] - .1, .37].forEach((w, j) => { P.reel.p[j] = w + (e[j] + (j ? j > 1 ? 0 : Math.cos(r) : -Math.sin(r)) * k - w) * u; });
    P.side = (this.mirror || this.f.dir) < 0 ? 1 : -1; this.skin.set(P); }
}
