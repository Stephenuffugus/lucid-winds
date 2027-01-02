/* Baba Yaga in clay. Her stoop is the whole silhouette: the back goes up and over like the top of a question mark and the nose is the hook of it.
   Loose on her: the scarf's knot and both its ends, the bags of her sleeves, the skirt, and a bunch of keys; each arrives a little late. */
import { Upright, vec as V, bend, cl, GAIT } from '../rigs.js';
import { Clay } from './bodies.js';
import { Yagaish } from '../poses-baba.js';
import { REST, HEM } from './baba.js';
const SIZE = .96, SPINE = .46, BIG = 1.14;
const hurtful = key => /hit|snap|reel|fell|stun|air|splat|down|cough/.test(key), unit = a => { const n = Math.hypot(...a) || 1; return a.map(v => v / n); }, up = (a, l, q) => [q[0] + Math.sin(a) * l, q[1] + Math.cos(a) * l, 0];
/* the neck goes forward out of the stoop before it goes up */
const neckOf = (C, lean, pitch) => { const N = up(lean * .55 + .26, .13, C); return [N, up(cl(pitch * .6 + .42, -.5, 2), .2, N)]; };
export class Yagaskin extends Yagaish(Clay) {
  stature() { const A = this.skin.now, M = this.skin.mesh.matrixWorld, o = 57; return Math.min(2.2, V(A[o], A[o + 1], A[o + 2]).applyMatrix4(M).y + .42); }
  constructor(s, f) { super(s, f, 'baba'); this.gait = GAIT.yaga; this.size = SIZE; this.tall = .5; this.lower = .2; this.y = 1; this.crown = .4; this.P = { H0: [0, 0, 0], C: [0, 0, 0], N: [0, 0, 0], H: [0, 0, 0], twist: 0, chest: 1, yaw: 0, pitch: 0, big: BIG, lid: 1, look: 0, brow: [0, 0], lift: 0, jaw: 0, nose: [0, 0], knot: [0, 0], ends: [[0, 0], [0, 0]], tips: [[0, 0], [0, 0]], bag: [[0, 0, 0], [0, 0, 0]], keys: [0, 0], arms: [{}, {}], legs: [{}, {}], hem: HEM.map(q => q.slice()) };
    this.spots = { high: [[.5, 1.3, .08], [.42, 1.4, .1], [.3, 1.48, .12]], mid: [[.3, 1.06, .1], [.26, .94, .1], [.2, 1.12, .16]], low: [[.26, .6, .14], [.24, .46, .16]] }; this.gear(); }
  rounds() { const { H, C, H0 } = this.P; return [[H[0], H[1] + .03, .25], [H[0] + .3 * Math.cos(this.P.yaw || 0), H[1] - .05 - .2 * (this.P.pitch || 0), .07], [C[0], C[1] - .05, .23], [(C[0] + H0[0]) / 2, (C[1] + H0[1]) / 2, .2], [H0[0], H0[1] - .18, .27]]; }
  chest(q) { return [q.hx + Math.sin(q.lean) * SPINE, q.hy + Math.cos(q.lean) * SPINE]; }
  pose(p, dt) { const P0 = this.P, key = this.held || '', calm = /^(idle|own2?|stir2?|ready)$/.test(key), rest = key === 'idle', w = calm ? 1 : 0, hurt = hurtful(key), T = Upright.prototype.stand.call(this, p, { hip: .04, leg: .335 }), P = P0; this.P = P;
    /* never quite still: she breathes, looks the other one up and down, and now and then the nose twitches at something */
    const t = this.t, breath = Math.sin(t * 1.9) * w, glance = (rest ? 1 : 0) * cl(Math.sin(t * .57) * 2.2, -1, 1), sniff = calm && Math.sin(t * .71) > .72 ? Math.sin(t * 15) : 0, lean = p.lean + breath * .01, pitch = p.lean + p.head - breath * .02 + glance * .05, vx = this.v.hx || 0, vy = this.v.hy || 0;
    P.H0 = [p.hx + T.lag, p.hy - T.drop, 0]; P.C = up(lean, SPINE, [p.hx, p.hy - T.drop * .7, 0]); [P.N, P.H] = neckOf(P.C, lean, pitch);
    const wind = /w$|charge|brace/.test(key), hitting = /s$/.test(key) && key !== 'cs', special = /^s[123]/.test(key), cross = wind || hitting || /^block/.test(key), b = p.brow || 0, flat = key === 'down' || key === 'splat';
    P.twist = p.twist; P.pitch = pitch; P.chest = 1 + breath * .014; P.big = BIG; P.yaw = this.ease('yaw', (hitting && !special ? -.34 : -.5) + p.yaw + glance * .1, dt, 24); P.look = cl(-pitch * .45, -.25, .3);
    P.jaw = Math.max(0, this.late('jaw', cl((p.jaw || 0) * 1.25, 0, 1.25)  + (key === 'own' ? .16 * (1 + Math.sin(t * 13)) : 0), dt, 620, .55));
    P.nose[0] = this.late('noseA', cl(-vy * .05 - pitch * .04 + sniff * .07 + (p.jaw || 0) * .1, -.35, .35), dt, 300, .2); P.nose[1] = this.late('noseB', cl(vx * .05 + (hurt ? .2 : 0), -.35, .35), dt, 260, .2);
    P.lid = this.ease('lid', cl((hurt ? 1 : this.lid) * (hurt && key !== 'down' ? Math.max(p.eye, .8) : p.eye) * (rest ? .8 : 1), .05, 1.5), dt, 22);
    P.brow[0] = this.late('browF', (cross ? -.24 : hurt ? .36 : .3) + b * .2, dt, 300, .7); P.brow[1] = this.late('browN', (cross ? -.24 : hurt ? .36 : .16) + b * .2, dt, 300, .7); P.lift = this.late('lift', cl(p.eye - 1, -.3, .6) * .045 + (rest && glance > .9 ? .03 : .004) + (hurt ? .02 : 0) - (cross ? .006 : 0), dt, 260, .6);
    /* the knot goes with the blow and the ends go after the knot; the far one is always a beat behind */
    const hang = flat ? 0 : cl(pitch * .75, -.7, .9), air = cl(-vx * .14 + vy * .12, -.9, .7); P.knot[0] = this.late('knotA', air * .35, dt, 190, .25); P.knot[1] = this.late('knotB', cl(p.twist * .14, -.25, .25), dt, 150, .25);
    for (const i of [0, 1]) { P.ends[i][0] = this.late('endA' + i, hang + air + breath * .03 * (i ? 1 : -1), dt, i ? 90 : 70, .2); P.ends[i][1] = this.late('endB' + i, cl(.06 + p.twist * (i ? .2 : -.2) + Math.abs(vx) * .05, -.3, .5), dt, 80, .22); P.tips[i][0] = this.late('tipA' + i, air * .9 + hang * .25, dt, i ? 60 : 48, .16); P.tips[i][1] = this.late('tipB' + i, cl(Math.abs(vx) * .05, 0, .3), dt, 60, .2); }
    P.keys[0] = this.late('keysA', cl(-vx * .22, -1, 1), dt, 110, .1); P.keys[1] = this.late('keysB', cl(p.twist * .3, -.4, .4), dt, 90, .12);
    const c = Math.cos(p.twist), s = Math.sin(p.twist), W = .195, C = P.C, br = p.br > .5, spoon = p.sp > .5, grips = [];
    [[p.fx, p.fy, p.fz - .05, 0], [p.bx, p.by, p.bz + .05, p.wrist || 0]].forEach((q, i) => { const g = P.arms[i], z = i ? 1 : -1, S = [C[0] - .01 - z * s * W, C[1] - .01, z * c * W], both = !i && !spoon && /^(idle|own2?|win1?)$/.test(key), held = i || spoon || both, poke = !i && /^L1[ws]$/.test(key); let f, u, T2 = [C[0] + q[0], q[1], q[2]];
      if (i || both) { const a = p.pe || 0; if (both) { const e = [C[0] + p.bx, p.by]; T2 = [e[0] - Math.sin(a) * .15, e[1] + Math.cos(a) * .15, p.bz + .05]; } u = [-Math.sin(a), Math.cos(a), 0]; f = unit([Math.cos(a), Math.sin(a), i ? -.25 : .25]); } else if (spoon) { const a = p.la + .5; u = [Math.cos(a), Math.sin(a), 0]; f = [Math.sin(a), -Math.cos(a), .2]; f = unit(f); } else { const r = poke ? .2 : .07; if (hitting && !special && this.gap > 0) T2[0] = Math.min(T2[0], (this.gap - (poke ? .36 : .28)) / SIZE); const d = unit([T2[0] - S[0], T2[1] - S[1] - (calm ? .25 : 0), (T2[2] - S[2]) * .7]); f = d; u = unit([-d[1], d[0], .25]); void r; }
      const dt2 = u[0] * f[0] + u[1] * f[1] + u[2] * f[2]; u = unit(u.map((v, j) => v - f[j] * dt2)); if (held) { const pal = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]].map(v => -v * z); grips[i] = T2.slice(); T2 = T2.map((v, j) => v - f[j] * .075 - pal[j] * .045); } else grips[i] = T2;
      const m = bend(V(...S), V(...T2), .36, -.45, -1, i ? .42 : -.34); g.S = S; g.m = [m.x, m.y, m.z]; g.t = T2; g.f = f; g.up = u;
      const idle = .3 + .1 * Math.sin(t * 1.2 + i * 2.4), cu = held ? 1.08 : poke ? 1.15 : hitting ? .25 : wind ? .6 : hurt ? .4 : /^block/.test(key) ? .7 : idle; g.curl = this.ease('curl' + i, cu, dt, 40); g.first = this.ease('first' + i, poke ? -.05 : held ? cu * .94 : cu * .6, dt, 36); g.big = (i ? 1.12 : 1.06) + (poke && hitting ? .1 : 0);
      const bag = P.bag[i], v = [this.v[i ? 'bx' : 'fx'] || 0, this.v[i ? 'by' : 'fy'] || 0]; bag[0] = this.late('bagX' + i, cl(-(v[0] + vx) * .012, -.07, .07), dt, 120, .22); bag[1] = this.late('bagY' + i, cl(-.03 - v[1] * .012, -.1, .07), dt, 110, .22); if (i) this.hand.position.set(...grips[1]); });
    T.F.forEach((q, i) => { const g = P.legs[i], z = i ? .13 : -.13, h = [P.H0[0], P.H0[1] - .04, i ? .09 : -.09], a = [q[0], q[1] + .03, z], k = bend(V(...h), V(...a), .335, 1, .1); g.h = h; g.k = [k.x, k.y, k.z]; g.a = g.t = a; g.toe = this.step[i].on ? (this.step[i].u >= 0 ? -Math.sin(this.step[i].u * 6.283) * .5 : 0) : cl((q[1] - .08) * 1.4, 0, 1.1); });
    /* the skirt hangs from her hips whatever the back is doing, gives way to a knee, and stops above the boots */
    { const K = P.legs.map(g => g.k[0] - P.H0[0]), A = P.legs.map(g => g.a[0] - P.H0[0]), fore = Math.max(K[0], K[1], A[0] * .7, A[1] * .7), aft = Math.min(K[0], K[1], A[0] * .7, A[1] * .7), sx = this.late('hemX', cl(-vx * .05, -.18, .18), dt, 95, .2), sz = this.late('hemZ', cl(p.twist * .06, -.1, .1), dt, 90, .25), low = flat ? -.52 : -cl(P.H0[1] - .2, .32, .52), rise = this.late('hemY', cl(-vy * .03, -.04, .14), dt, 80, .25);
      HEM.forEach((q, i) => { const o = P.hem[i]; o[0] = q[0] + sx; o[1] = low + rise; o[2] = q[2] + sz; }); P.hem[0][0] = Math.max(P.hem[0][0], fore + .13); P.hem[2][0] = Math.min(P.hem[2][0], aft - .13); const kick = Math.max(0, ...P.legs.map(g => g.k[1] - P.H0[1] + .22)); P.hem[0][1] += kick * .9; }
    this.b = { C, H: P.H0 }; this.head.position.set(...P.H); this.head.rotation.set(0, P.yaw, -P.pitch, 'ZYX'); this.head.scale.setScalar(P.big);
    const o = a => ({ x: a[0], y: a[1], z: a[2] }); this.carry(p, dt, o(grips[0]), o(grips[1]), o(P.H0)); }
  dangle(dt) { this.cloudy && this.cloudy(dt); this.skin.set(this.P); }
}
