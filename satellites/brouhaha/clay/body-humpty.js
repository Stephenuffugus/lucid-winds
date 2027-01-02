/* Humpty Dumpty in clay. The bones and the sculpt are in humpty.js; this file says how a pose of his is worn.
   The egg is always a little behind his feet, and the tie is always a little behind the egg. Every crack he has been given stays where it was given. */
import { Upright, vec as V, bend, cl, GAIT } from '../rigs.js';
import { Clay } from './bodies.js';
import { Egg } from '../poses-humpty.js';
const unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, PLACES = ['brow', 'belly', 'back'];
export class Eggskin extends Egg(Clay) {
  constructor(s, f) { super(s, f, 'humpty'); this.gait = GAIT.humpty; this.size = 1; this.tall = .5; this.lower = .2; this.y = 1;
    this.P = { H: [0, 1, 0], lids: [1, 1], brow: [0, 0], tie: [0, 0], tail: [0, 0], cracks: [0, 0, 0], open: 0, hinge: 0, up: 0, squawk: 0, wrong: 0, spin: 0, arms: [{}, {}], legs: [{}, {}] };
    this.spots = { high: [[.46, 1.26, .2], [.5, 1.1, .2], [.44, 1.3, .08]], mid: [[.53, .8, .12], [.5, .72, .16], [.54, .9, .05]], low: [[.42, .55, .15], [.34, .46, .14]] }; }
  rounds() { const { H } = this.P; return [[H[0], H[1] - .1, .53], [H[0], H[1] + .22, .46], [H[0], H[1] - .22, .4]] /* the last lies wholly inside the first: others ask for a third place, and the Goose's uppercut broke the picture without one */; }
  pose(p, dt) { const A = this.act; this.act = null; if (A) p = { ...p, ...A }; const P = this.P, key = A ? A.as : this.held, m = this.f.mem || {}, calm = /^(idle|mad|fine|write|nod|seen|sure)$/.test(key), hurt = /^(hit|blocked|snap|reel|down|fall|stun)/.test(key), T = Upright.prototype.stand.call(this, p, { hip: .05, leg: .27 }); this.P = P;
    const t = this.t, w = calm ? 1 : 0, own = /^(Ms|Hs|Hf)$/.test(key), wind = /w$|charge/.test(key), hitting = /s$/.test(key), rolls = key === 'Ms' || key === 'sltuck', open = this.ease('open', m.open ? 1 : 0, dt, 60);
    /* at rest he tips from foot to foot, slowly, the way a full thing does */
    const sway = Math.sin(t * 1.6) * w, q = { ...p, lean: p.lean + sway * .022 }; q.head = own ? p.head : p.head * .4 + .6 * this.late('hd', p.head + q.lean * .25, dt, hurt ? 190 : 120, .2) - q.lean * .15; { const full = this.ease('full', this.f.st === 'charge' ? cl(this.f.t / 26, 0, 1) : 0, dt, 30); q.lean -= full * .2; q.hy -= full * .06; q.hx -= full * .08; if (this.f.st === 'charge') q.lean += Math.sin(t * 48) * .022 * full; }   // a held heavy: further and further back, and he begins to shake
    q.hx += T.lag; q.hy -= T.drop + (1 - Math.cos(t * 3.2)) * .004 * w; const C = this.chest(q), M = this.middle(q);
    if (this.gap > 0 && this.gap < 3 && !hurt && !own) { const far = cl(M[0] + .54 - (this.gap - .5), 0, .5); C[0] -= far * .9; M[0] -= far; q.hx -= far * .6; }
    P.H = [M[0], M[1], 0]; this.tall = this.ease('tall', cl(.5 + (M[1] - 1.01) * 1.4, .24, 1.1), dt, 7); P.spin = this.turnover || 0; P.pitch = q.lean * .9 + q.head; P.look = cl(-P.pitch * .5 + (key === 'idle' && open > .5 ? .7 : 0), -.8, .8);
    P.yaw = this.ease('yaw', rolls || this.back > .2 ? -.25 : (own ? -.3 : hurt ? -.6 : hitting ? -.5 : -.74) - p.twist * .22 + p.yaw + w * .1 * cl(Math.sin(t * .7) * 2, -1, 1), dt, 22);
    /* his own face gives up when the shell opens: it only watches what is going on upstairs */
    const lid = this.ease('lid', cl((hurt ? 1 : this.lid) * p.eye * (calm ? .8 : 1), .03, 1.35), dt, 26); P.lids[0] = lid * .97; P.lids[1] = lid; P.jaw = this.ease('jaw', cl((p.jaw || 0) + (hurt ? .6 : 0) + (hitting && !own ? .3 : 0) + (open > .5 ? .35 : 0), .0, 1.15), dt, 30);
    const b = p.brow || 0, cross = (wind || hitting || key === 'block') && open < .5; P.brow[0] = this.late('browF', (cross ? -.3 : hurt ? .45 : .06) - b * -.26 + open * .3, dt, 300, .7); P.brow[1] = this.late('browN', (cross ? -.3 : hurt ? .45 : .2) - b * -.26 + open * .3, dt, 300, .7); P.lift = this.late('lift', cl(p.eye - 1, -.3, .6) * .05 + .01 * sway, dt, 260, .6);
    P.tie[0] = this.late('tie', cl(-P.pitch * .8 + (this.v.hx || 0) * -.09 + (this.v.lean || 0) * -.05, -1.2, 1.4), dt, 110, .17); P.tie[1] = this.late('tiez', cl((this.v.twist || 0) * .05 + sway * .05, -.5, .5), dt, 90, .2); P.tail[0] = P.tie[0] * .4 + this.late('tail', P.tie[0], dt, 75, .12) * .8; P.tail[1] = P.tie[1] * 1.4;
    /* the cracks he has: each opens with a jump, and then it is there for good */
    for (let i = 0; i < 3; i++) { const has = m.at && m.at.includes(PLACES[i]) ? 1 : 0; P.cracks[i] = cl(this.late('c' + i, has, dt, has ? 520 : 200, .38), 0, 1.3); if (P.cracks[i] < .02) P.cracks[i] = 0; } P.wrong = this.ease('wrong', m.wrong ? 1 : 0, dt, 9);
    const mad = open > .5; P.open = mad ? 1 : 0; P.hinge = this.late('hinge', mad ? 1.5 + (calm ? .06 * Math.sin(t * 6) : 0) + (this.v.hx || 0) * .05 : 0, dt, 150, .2); P.up = this.late('up', mad ? .3 + .02 * Math.sin(t * 7) * w : -.12, dt, 210, .26); P.squawk = this.ease('squawk', mad ? cl((hitting || hurt ? 1 : 0) + .25 + .4 * Math.max(0, Math.sin(t * 9)) * w, 0, 1.1) : 0, dt, 24);
    const c = Math.cos(p.twist), s = Math.sin(p.twist), W = .47;
    [[p.fx, p.fy, (p.fz || 0) - .1, 0], [p.bx, p.by, (p.bz || 0) + .1, p.wrist || 0]].forEach((h, i) => { const g = P.arms[i], z = i ? 1 : -1, S = [C[0] - z * s * W * .8, C[1] - .04, z * (.36 + .1 * c)], T2 = [Math.min(C[0] + h[0], hitting && !this.aimed && !own && this.gap > 0 ? this.gap - .3 : 9), h[1], h[2] + z * .05];
      /* a glove never goes into the shell: it is pushed out round the side of it */
      { const d = [T2[0] - M[0], T2[1] - M[1], T2[2]], l = Math.hypot(d[0] / .7, d[1] / .9, d[2] / .7); if (l < 1) { const k = Math.sqrt(Math.max(0, 1 - (d[1] / .9) ** 2)) * .7, r = Math.hypot(d[0], d[2]) || .01, a = Math.atan2(z * Math.max(.02, Math.abs(d[2])), d[0]); if (r < k) { T2[0] = M[0] + Math.cos(a) * k; T2[2] = Math.sin(a) * k; } } }
      const e = bend(V(...S), V(...T2), .43, -.5, -1, i ? .8 : -.8); g.S = S; g.m = [e.x, e.y, e.z]; g.t = T2; const an = Math.atan2(T2[1] - e.y, T2[0] - e.x) + h[3] + (hitting ? 0 : .25); g.f = unit([Math.cos(an), Math.sin(an), (T2[2] - e.z) * .8]); const u = [-Math.sin(an), Math.cos(an), -z * .3], k = u[0] * g.f[0] + u[1] * g.f[1] + u[2] * g.f[2]; g.up = unit(u.map((v, j) => v - g.f[j] * k)); g.big = this.ease('glove' + i, hitting && T2[0] - C[0] > .8 ? 1.16 : 1, dt, 30); if (i) this.hand.position.set(T2[0] + g.f[0] * .1, T2[1] + g.f[1] * .1, T2[2]); });
    T.F.forEach((f, i) => { const g = P.legs[i], z = i ? 1 : -1, a = V(f[0], f[1] + .06, z * .15), h = [q.hx, q.hy - .02, z * .13], k = bend(V(...h), a, .145, 1, .25); g.h = h; g.k = [k.x, k.y, k.z]; g.t = [a.x, a.y, a.z]; g.y = this.step[i].on ? 0 : cl(f[1], 0, .9); g.turn = 0; });
    this.b = { C, H: [q.hx, q.hy, 0] }; this.head.position.set(P.H[0], P.H[1] + .2, 0); this.head.rotation.set(0, P.yaw, -P.pitch, 'ZYX'); this.head.scale.setScalar(1); }
  dangle(dt) { this.cloudy && this.cloudy(dt); this.skin.set(this.P); }
}
