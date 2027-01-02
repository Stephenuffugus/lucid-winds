/* The Kraken in clay. He has the jointed Kraken's timing, the same springs, feet and tub, and hands the clay a pose in points.
   What is his own: limbs laid along curves that keep their length, so an arm that is not stretched hangs in a loop; ends that roll up; a sea that stays level when the tub does not, and is never higher than the rule says it is;
   and three thin arms at the back, one that holds the tub, one that sees to the hat and one that talks with its hands. */
import { Upright, vec as V, cl, GAIT } from '../rigs.js';
import { Clay } from './bodies.js';
import { Bather, SPINE, SINK, HEADUP } from '../poses-kraken.js';
import { REST, THIN } from './kraken.js';
const SIZE = 1.06, W = .25, up = (a, l, p) => [p[0] + Math.sin(a) * l, p[1] + Math.cos(a) * l, 0], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hurtful = k => /hit|snap|reel|fell|stun|air|splat|down/.test(k), TURN = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; };
/* n pieces of equal length along a soft curve from a to d */
const N = 20, tmp = [...Array(N + 1)].map(() => [0, 0, 0]);
const curve = (a, b, c, d, n) => { let L = 0; const l = [0]; for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t, q = tmp[i], A = u * u * u, B = 3 * u * u * t, C = 3 * u * t * t, D = t * t * t; for (let k = 0; k < 3; k++) q[k] = A * a[k] + B * b[k] + C * c[k] + D * d[k]; if (i) { const p = tmp[i - 1]; l.push(L += Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])); } }
  const o = [a]; let i = 1; for (let k = 1; k < n; k++) { const s = L * k / n; while (i < N && l[i] < s) i++; o.push(mix(tmp[i - 1], tmp[i], (s - l[i - 1]) / (l[i] - l[i - 1] || 1))); } o.push(d); return o; };
/* a limb of length L from a (leaving along o) to d (arriving along f). What it does not need for the way it spends on a loop toward w */
export const limb = (a, o, d, f, w, L, n) => { const D = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]), s = Math.sqrt(Math.max(0, L * L - D * D)) * .62, r = Math.max(.1, Math.min(L * .36, D * .4)); return curve(a, add(add(a, o, r), w, s), add(add(d, f, -r), w, s * .8), d, n); };

export class Octoskin extends Bather(Clay) {
  constructor(s, f) { super(s, f, 'kraken'); this.gait = GAIT.kraken; this.size = SIZE; this.tall = .5; this.lower = .2; this.y = 1;
    this.P = { ...REST, H0: [0, .6, 0], C: [0, 1.06, 0], H: [0, 1.36, 0], hat: [0, 0, 0], slosh: [0, 0], ship: { p: [0, 1, 0], rz: 0, ry: 0, o: 0 }, flag: { p: [0, 1, 0], rz: 0, ry: 0, o: 0 }, arms: REST.arms.map(a => ({ ...a })), legs: REST.legs.map(a => ({ ...a })), thin: REST.thin.map(a => ({ ...a })) };
    this.spots = { high: [[.26, 1.44, .1], [.3, 1.3, -.08], [.24, 1.52, .0]], mid: [[.3, 1.02, .1], [.28, .94, -.08], [.34, .86, .06]], low: [[.4, .74, .12], [.38, .6, -.1], [.36, .5, .1]] }; }
  rounds() { const { H, C, H0 } = this.P; return [[H[0], H[1] + .04, .32], [C[0], C[1] - .04, .28], [H0[0], H0[1] + .12, .43], [H0[0], H0[1] - .12, .37]]; }
  pose(p, dt) { const A = this.act; this.act = null; p = { ...p, ...A }; const P = this.P, key = A ? A.as : this.held, rest = key === 'idle', w = rest ? 1 : 0, hurt = hurtful(key) && !this.fast, t = this.t, hitting = /s$/.test(key) && !/^(loss|ls)$/.test(key), wind = /w$|^charge/.test(key), lost = /^lost/.test(key) ? 1 : 0, T = Upright.prototype.stand.call(this, p, { hip: .06, leg: .32 }); P.legs = this.P.legs; this.P = P; /* standing makes its own, and his has more in it */
    const breath = Math.sin(t * 1.5) * w, s = Math.sin(p.twist * .7), c = Math.cos(p.twist * .7), sp = SPINE - SINK * cl(p.dunk || 0, 0, 1.3);
    P.H0 = [p.hx, p.hy - T.drop * .7, 0]; P.C = up(p.lean + breath * .014, sp, P.H0); P.H0[0] += T.lag; P.H0[1] -= T.drop * .3; P.H = up(p.lean + p.head * .5, HEADUP - .01, P.C); P.H[0] += .02;
    if (this.gap > 0 && this.gap < 3 && !hurt) { const k = cl(P.H[0] + .4 - (this.gap - .5) / SIZE, 0, .5) * (hitting ? .35 : 1); for (const [q, m] of [[P.H0, .5], [P.C, .9], [P.H, 1]]) q[0] -= k * m; }
    this.tall = this.ease('tall', cl(.5 + (P.H[1] - 1.36) * 1.5, .1, 1.2), dt, 7); P.twist = p.twist * .7; P.pitch = p.lean * .75 + p.head - breath * .02; P.chest = this.late('chest', 1 + breath * .03 + (wind ? .05 : 0), dt, 240, .4);
    /* the tub goes where he goes, and disagrees on the way */
    P.tub = p.tub + p.lean * .2 + this.late('rock', T.lag * 1.2, dt, 120, .22); P.turn = this.ease('turn', -.1 + p.twist * .12, dt, 9);
    const lk = this.ease('lost', lost, dt, 7); this.over = lk; P.bare = lk > .6 ? 0 : 1; /* there is no room in there for a hat */ P.at = null; if (lk > .01) { P.tub = P.tub * (1 - lk) + 3.1416 * lk; P.at = add(mix(P.H0, [P.H[0], P.H[1] + .17, 0], lk), [0, Math.sin(lk * 3.14) * .5, 0]); }
    /* a wet head is a slow head: it swells before he spits and it wobbles when it is hit */
    const pf = this.late('puff', p.puff || 0, dt, 420, .3), wob = this.late('wob', hurt && key !== 'down' ? .1 : 0, dt, 420, .18); P.bulk = [1 + .13 * pf + wob * .6, 1 + .1 * pf - wob + breath * .012];
    P.yaw = this.ease('yaw', (hurt ? -.62 : hitting ? -.5 : -.68) + p.yaw * .7 + w * .16 * cl(Math.sin(t * .4) * 3 - 1.7, 0, 1), dt, 20);
    const far = cl((p.look || 0) * .5 + .24 + (rest ? .1 * Math.sin(t * .7) : 0), -.5, .5), lid = cl((p.lid ? .1 : this.lid) * p.eye, 0, 1.15); P.look = [this.ease('look', far, dt, 20), cl(-P.pitch * .4, -.25, .25)]; P.pupil = this.ease('pup', hurt ? .6 : hitting ? 1.15 : 1, dt, 16); P.lid = 1; P.lids = [this.ease('l0', lid, dt, 30), this.ease('l1', lid * (rest ? .9 : 1), dt, 30)];
    const b = this.late('brow', p.brow, dt, 380, .45); P.brow = [b * .55 + .04, b * .55 - .03 * w]; P.lift = this.late('lift', p.brow < 0 ? -p.brow * .05 : hurt ? .04 : 0, dt, 300, .4); P.jaw = this.late('jaw', cl(p.jaw || 0, 0, 1.2), dt, 480, .5);
    const ht = this.late('hat', p.hat || 0, dt, 260, .35); P.hat = [Math.max(-.02, ht), this.hz || 0, this.hx || 0];
    /* ---- the two big ones */
    const HF = [P.C[0] + p.fx, p.fy, p.fz - .06], HB = [P.C[0] + p.bx, p.by, p.bz + .06]; if (rest) { HF[1] += .02 * Math.sin(t * 1.5 - .6); HB[1] += .024 * Math.sin(t * 1.5 - 1.1); }
    if (this.gap > 0 && this.gap < 3 && /^(idle|walk|block|guard|[a-z]?g|hit)/.test(key)) for (const q of [HF, HB]) q[0] = Math.min(q[0], Math.max(P.C[0] + .1, (this.gap - .42) / SIZE - .2));
    if (!hitting) for (const q of [HF, HB]) for (const [x, y, r] of this.rounds()) { const dx = q[0] - x, dy = q[1] - y, d = Math.hypot(dx, dy, q[2]), R = r + .1; if (d < R && d > .01) { const k = R / d; q[0] = x + dx * k; q[1] = y + dy * k; q[2] *= k; } }
    const cu = this.late('curl', cl(p.curl ?? .9, -.25, 1.15), dt, hitting ? 900 : 260, .5);
    [HF, HB].forEach((q, i) => { const z = i ? 1 : -1, g = P.arms[i], S = [P.C[0] - z * s * W, P.C[1] - .01, z * c * W], d = add(q, S, -1), D = len(d), far = cl((D - .35) / .5, 0, 1), on = p[i ? 'nw' : 'fw'] ?? p.wrist ?? 0;
      let f = TURN(unit(mix([.55, .75, -z * .25], unit(d), .25 + .75 * far)), -on); g.f = f = unit(f); g.u = unit([.35 + f[1] * .7, -1 + Math.abs(f[1]) * .7, -z * .45]); g.curl = .86 * cu + .05 * Math.sin(t * 1.9 + i * 2) * w; const back = .1 + .17 * cl(1 - cu, 0, 1), e = add(add(q, f, -back), g.u, -.07 * cl(cu, 0, 1));
      g.q = limb(S, unit([.25, -.12, z]), e, f, unit([-.15, -.75, z * .8]), .8, 4); g.n = [0, -1, 0]; g.k = this['fat' + i] || 1; if (i) this.hand.position.set(...add(q, f, .05)); });
    /* ---- the two he stands on */
    const root = lk > .01 ? [P.H0[0], P.H0[1], 0] : P.H0, a = -P.tub * (1 - lk) * .6; T.F.forEach((q, i) => { const z = i ? 1 : -1, g = P.legs[i], o = TURN([.02, -.2, 0], a), h = [root[0] + o[0], root[1] + o[1], z * .17], lift = Math.max(0, q[1]), n = TURN([0, 0, 0], 0), ft = (i ? .42 : -.2), pt = cl(lift * 2.4, 0, .9), d = unit([Math.cos(ft), -pt, Math.sin(ft)]), A = [q[0], q[1] + .05 + pt * .05, z * .2], k = [A[0] - pt * .05, A[1] + .075, A[2]], m = limb(h, [0, -1, 0], k, [0, -1, 0], unit([.45, 0, z * .6]), .3, 3); g.q = [...m, A, add(A, d, .17)]; g.n = [1, 0, 0]; });
    P.ship.o = this.ease('ship', p.ship ? 1 : 0, dt, 16); if (P.ship.o > .02) { const g = P.arms[1], e = add(HB, g.f, .06); P.ship.p = add(e, [0, .1, .02]); P.ship.rz = this.late('shz', p.sail || 0, dt, 300, .4); P.ship.ry = -.35; }
    this.sunk = p.dunk || 0; this.lostT = lost ? (this.lostT || 0) + dt : 0;
    this.b = { C: P.C, H: P.H0 }; this.head.position.set(...P.H); this.head.rotation.set(0, P.yaw, -P.pitch, 'ZYX'); this.head.scale.setScalar(P.bulk[0]); }
  dangle(dt) { const P = this.P, p = this.p, v = this.v || {}, vx = v.hx || 0, vy = v.hy || 0, d = Math.min(dt, .1), L = (n, to, k, z, a, b) => cl(this.late(n, to, d, k, z), a, b), t = this.t, key = this.held, calm = key === 'idle' || /^walk|^intro|^ready/.test(key);
    /* the sea wants to be level and is always a little late about it */
    const tide = (this.tide ?? 4) / 4, lk = this.over || 0; P.tide = tide * (1 - lk); P.slosh = [L('sl', P.tub * (1 - lk) + vx * .1, 60, .12, -.24, .24) + lk * 0, L('sm', .05 * Math.sin(t * 1.3) + vy * .05, 46, .1, -.16, .16)];
    this.hz = L('hz', cl(vx * .06 - (p.hat || 0) * .5, -.5, .5), 150, .2, -.6, .6); this.hx = L('hx', cl(vy * .05, -.3, .3), 130, .2, -.35, .35); P.hat[1] = this.hz; P.hat[2] = this.hx;
    /* ---- three at the back. Each has a thing it does, and stops doing it when there is trouble */
    const th = cl(p.thin || 0, -1, 1), C = P.C, H = P.H, rim = this.rim ? [P.H0[0] - .36, P.H0[1] + .29] : C, sc = Math.sin(t * 7) * .03 * cl(Math.sin(t * .53) * 4 - 1.5, 0, 1), talk = Math.sin(t * .9) + .5 * Math.sin(t * 2.3);
    const want = lk > .5 ? [[C[0] - .5, .5, -.3], [C[0] - .46, 1.36 + .1 * Math.sin(t * 6), .1], [C[0] - .42, .5, .44]] : [
      calm ? [H[0] - .2, H[1] + .36 + sc + P.hat[0], -.16 + sc * 2] : [C[0] - .52, C[1] + .3 + .3 * th, -.44], /* the hat */
      calm ? [C[0] - .62 + .08 * talk, C[1] + .26 + .12 * Math.sin(t * .9 + 1), -.02 + .14 * Math.sin(t * .7)] : [C[0] - .58, C[1] + .1 + .5 * th, 0], /* the talker */
      calm && th > -.5 ? [rim[0] + .1, rim[1] + .03, .34] : [C[0] - .5, C[1] - .05 + .5 * th, .48] /* the one that holds on */ ];
    const tip = lk > .5 ? [[-.4, -.9, 0], [.1, 1, 0], [-.3, -.9, 0]] : calm ? [[.9, -.35, .2], [-.25 + .5 * talk, .9, .1], [.55, -.85, -.1]] : [[-.5, .6 * th + .3, -.3], [-.7, .8 * th + .3, 0], [-.5, .6 * th + .2, .3]];
    P.thin.forEach((g, i) => { const z = (i - 1) * .2, r = [C[0] - .17 - Math.sin(p.lean) * -.06, C[1] - .14, z], q = [0, 1, 2].map(k => L('th' + i + k, want[i][k] - (k ? vy * .05 * (k === 1 ? 1 : 0) : vx * .07), 70 - i * 9, .24, -4, 4)), f = unit([0, 1, 2].map(k => L('tf' + i + k, tip[i][k], 60, .25, -2, 2))), e = [C[0] + cl(q[0] - C[0], -.72, .2), q[1], q[2]]; g.q = limb(r, unit([-1, .25, (i - 1) * .4]), e, f, unit([-.7, .5 - i * .1, (i - 1) * .7]), THIN * 6 * .94, 6); g.n = [0, -1, 0]; g.k = 1; });
    /* giving up is done with a flag */
    P.flag.o = cl(lk * 1.6 - .6, 0, 1); if (P.flag.o > 0) { const e = P.thin[1].q[6]; P.flag.p = [e[0], e[1] - .02, e[2] + .02]; P.flag.rz = .1 + .5 * Math.sin(t * 6); P.flag.ry = Math.PI; }
    this.skin.set(P); }
}
