/* The Alien in clay. The bones and the sculpt are in alien.js; this file says how a pose of his is worn.
   Three things are always a little behind the rest of him: the head on its stalk, the moustache on its one good corner, and the shirt. */
import * as THREE from '../vendor/three.module.min.js';
import { Upright, vec as V, bend, cl, GAIT } from '../rigs.js';
import { Clay } from './bodies.js';
import { Visitor } from '../poses-alien.js';
import { REST } from './alien.js';
const SPINE = .4, up = (a, l, o) => [o[0] + Math.sin(a) * l, o[1] + Math.cos(a) * l, 0], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, KINDS = ['L', 'M', 'H', 'U', 'S'];
const TICK = new THREE.PlaneGeometry(.03, .03), M4 = new THREE.Matrix4(), DARK = new THREE.Color(0x2b2350), LOUD = new THREE.Color(0xe23b6a);
export class Alienskin extends Visitor(Clay) {
  constructor(s, f) { super(s, f, 'alien'); this.gait = GAIT.alien; this.size = 1; this.tall = .5; this.lower = .2; this.y = 1;
    this.P = { H0: [0, 0, 0], C: [0, 0, 0], N: [0, 0, 0], H: [0, 0, 0], brow: [0, 0], hem: [0, 0], arms: [{}, {}], legs: [{}, {}], board: { p: [0, 0, 0], u: [0, 1, 0], n: [0, 0, 1], flap: 0 }, pen: { p: [0, 0, 0], d: [0, 1, 0] } };
    this.spots = { high: [[.3, 1.4, .1], [.26, 1.34, .05], [.22, 1.62, .14]], mid: [[.18, .98, .08], [.19, .88, .04], [.17, 1.06, .1]], low: [[.12, .5, .12], [.08, .36, .12]] };
    /* what is on the page is what is in his notes: a row for each kind, three ticks to a row */
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.012, .002, 0, -.003, -.011, 0, -.005, -.002, 0, -.003, -.011, 0, .016, .014, 0, -.005, -.002, 0], 3)); this.tickG = g; this.tickM = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }); this.ticks = new THREE.InstancedMesh(g, this.tickM, 15); this.ticks.count = 0; this.ticks.frustumCulled = false; this.ticks.matrixAutoUpdate = false; this.body.add(this.ticks); this.wrote = ''; }
  dispose() { this.body.remove(this.ticks); this.ticks.dispose(); this.tickG.dispose(); this.tickM.dispose(); super.dispose(); }
  rounds() { const { H, C, H0 } = this.P; return [[H[0] - .03, H[1] + .07, .3], [H[0] + .09, H[1] - .14, .15], [C[0], C[1] - .06, .18], [(C[0] + H0[0]) / 2, (C[1] + H0[1]) / 2 - .02, .2], [H0[0], H0[1] - .06, .18]]; }
  chest(q) { return [q.hx + Math.sin(q.lean) * SPINE, q.hy + Math.cos(q.lean) * SPINE]; }
  pose(p, dt) { const A = this.act; this.act = null; if (A) p = { ...p, ...A }; const P = this.P, key = A ? A.as : this.held, calm = /^(idle|write|nod|seen|sure)$/.test(key), hurt = /^(hit|blocked|snap|reel|down|fall|stun)/.test(key), _ = key === 'idle' && (p = { ...p, by: p.by - .13, fy: p.fy - .07, bx: p.bx + .05 }), __ = /^block/.test(key) && (p = { ...p, fx: Math.max(p.fx, .52), fy: p.fy + .02, bx: Math.max(p.bx, .46) }), T = Upright.prototype.stand.call(this, p, { hip: .06, leg: .37 }); this.P = P;
    /* at rest he sways like a balloon on a stick, and looks from his page to you and back */
    const t = this.t, w = calm ? 1 : 0, sway = Math.sin(t * 1.3) * w, lean = p.lean + Math.sin(t * 1.9) * .01 * w, butt = key === 'Ms', wind = /w$|charge/.test(key), hitting = /s$/.test(key), foot = /^(Hs|L3s|sweeps)$/.test(key);
    P.H0 = [p.hx, p.hy - T.drop * .7, 0]; P.C = up(lean, SPINE, P.H0); P.H0[0] += T.lag; P.H0[1] -= T.drop * .3;
    /* the neck: what the pose asks for is where the head is going, not where it is. Only his own head butt arrives on time */
    const want = lean + p.head, late = this.late('hd', want, dt, butt ? 900 : hurt ? 210 : 130, butt ? .9 : .24), a = butt ? want : want * .3 + late * .7, pitch = a + sway * .03; P.N = up(lean * 1.15, .17, P.C); P.H = up(a + sway * .05, .25, P.N); P.H[1] = Math.max(P.H[1], .29);
    if (this.gap > 0 && this.gap < 3 && !hurt && !butt) { const far = cl(Math.max(P.H[0] + .33 - (this.gap - .5), 0), 0, .6); for (const [q, m] of [[P.H0, foot ? 0 : .6], [P.C, foot ? .3 : .9], [P.N, 1], [P.H, 1]]) q[0] -= far * m; }
    this.tall = this.ease('tall', cl(.5 + (P.H[1] - 1.54) * 1.6, .24, 1.2), dt, 7);
    P.twist = p.twist; P.chest = this.late('chest', 1 + Math.sin(t * 1.9) * .012 * w + (wind ? .04 : 0) - (hurt ? .05 : 0), dt, 260, .5); P.pitch = pitch; P.big = 1.04;
    P.yaw = this.ease('yaw', (butt ? -.14 : hurt ? -.42 : hitting ? -.34 : -.5) + p.yaw + w * .1 * cl(Math.sin(t * .7) * 2, -1, 1), dt, 24); P.look = cl((p.lk || 0) * 1.0 - pitch * .3, -1.2, 1.2);
    P.lid = this.ease('lid', cl((hurt ? 1 : this.lid) * p.eye, .03, 1.5), dt, 26); P.jaw = this.ease('jaw', cl((p.jaw || 0) + (hurt ? .55 : 0) + (butt ? .0 : hitting ? .25 : 0), .06, 1.15), dt, 30);
    const b = p.brow || 0, cross = wind || hitting || key === 'block'; P.brow[0] = this.late('browF', (cross ? -.24 : hurt ? .4 : .1) - b * .22, dt, 300, .7); P.brow[1] = this.late('browN', (cross ? -.24 : hurt ? .4 : .16) - b * .22, dt, 300, .7); P.lift = this.late('lift', cl(p.eye - 1, -.3, .6) * .05 + (calm ? .014 * sway : 0), dt, 260, .6);
    /* it was never straight, and every knock makes it less so */
    P.tash = this.late('tash', cl(.12 + (p.sl || 0) + this.sore * .5, 0, 1.25), dt, 90, .16); P.hem[0] = this.late('hemx', cl((this.v.hx || 0) * .075, -.5, .5), dt, 95, .2); P.hem[1] = this.late('hemz', cl((this.v.twist || 0) * .05 + p.twist * .05, -.4, .4), dt, 80, .2);
    const c = Math.cos(p.twist), s = Math.sin(p.twist), W = .17, C = P.C, soft = /charge|win|^sl|^s[123]|^c|Us|lure/.test(key);
    [[p.fx, p.fy, (p.fz || 0) - .08, 0], [p.bx, p.by, (p.bz || 0) + .08, p.wrist || 0]].forEach((q, i) => { const g = P.arms[i], z = i ? 1 : -1, S = [C[0] - z * s * W, C[1] + .01, z * c * W], T2 = [Math.min(C[0] + q[0], hitting && !this.aimed && !foot && this.gap > 0 ? this.gap - .3 : 9), q[1], q[2] + z * .03], L = Math.hypot(T2[0] - S[0], T2[1] - S[1], T2[2] - S[2]), m = bend(V(...S), V(...T2), .48, -.5, -1, i ? .45 : -.35); g.S = S; g.m = [m.x, m.y, m.z]; g.t = T2; const out = hitting && L > .6 && !foot && !butt;
      const an = Math.atan2(T2[1] - m.y, T2[0] - m.x) + q[3] + (out ? 0 : calm ? (i ? -.15 : .2) : hurt ? .3 : .1), sd = (T2[2] - m.z) * .8; g.f = unit([Math.cos(an), Math.sin(an), sd]); const u = [-Math.sin(an), Math.cos(an), -z * .3], k = u[0] * g.f[0] + u[1] * g.f[1] + u[2] * g.f[2]; g.up = unit(u.map((v, j) => v - g.f[j] * k));
      /* the far hand holds the board and the near one the pen, so they close on something. The thumb and the first finger do the holding */
      const loose = i && (soft || butt || foot), rest = .5 + .08 * Math.sin(t * 1.2 + i * 2.4); g.curl = this.ease('curl' + i, loose ? .3 : i ? (out ? 1.1 : .95) : .16, dt, 34); g.first = this.ease('first' + i, loose ? .12 : i ? .72 : .1, dt, 30); g.big = (i ? 1.1 : 1.02) + (out ? .12 : 0);
      if (i) { this.hand.position.set(T2[0] + g.f[0] * .09, T2[1] + g.f[1] * .09, T2[2]); const kp = .05 * g.big; for (let j = 0; j < 3; j++) { P.pen.d[j] = g.f[j] * .9 - g.up[j] * (out ? .12 : .42); P.pen.p[j] = T2[j] + g.f[j] * .1 + g.up[j] * kp; } } });
    /* the board. cb 0 is flat on the hand like a tray, 1 is up in front of his eyes; it is always turned a little to us, because he is proud of it */
    { const g = P.arms[0], r = this.late('cb', 1.35 * (1 - cl(p.cb ?? .3, 0, 1.3)) + .15, dt, 260, .45), q = P.board, sn = Math.sin(r), cs = Math.cos(r); q.u[0] = sn; q.u[1] = cs; q.u[2] = .1; q.n[0] = -cs * .62; q.n[1] = sn * .62; q.n[2] = .9; { const n = unit(q.n), f = g.f, k = n[0] * f[0] + n[1] * f[1] + n[2] * f[2], h = unit(f.map((v, j) => v - n[j] * k)); g.f = h; g.up = [n[1] * h[2] - n[2] * h[1], n[2] * h[0] - n[0] * h[2], n[0] * h[1] - n[1] * h[0]]; }   /* his palm is flat to the back of it */
      for (let j = 0; j < 3; j++) q.p[j] = g.t[j] + g.f[j] * .06 + unit(q.u)[j] * .1 + unit(q.n)[j] * .055; q.flap = cl(this.late('flap', cl((this.v.fx || 0) * .05 + (this.v.fy || 0) * .05, -.05, 1.1), dt, 70, .14), -.02, 1.3); }
    T.F.forEach((q, i) => { const g = P.legs[i], f = V(q[0], q[1] + .06, i ? .13 : -.13), h = [P.H0[0], P.H0[1] - .06, i ? .09 : -.09], k = bend(V(...h), f, .37, 1, .15); g.h = h; g.k = [k.x, k.y, k.z]; g.t = [f.x, f.y, f.z]; g.y = this.step[i].on ? 0 : cl(q[1], 0, .9) + (foot && q[1] > .3 ? .7 : 0); g.turn = 0; });
    this.b = { C, H: P.H0 }; this.head.position.set(...P.H); this.head.rotation.set(0, P.yaw, -P.pitch, 'ZYX'); this.head.scale.setScalar(P.big); }
  /* ink on the page: written over only when something in the notes has changed */
  ink() { const m = this.f.mem || {}, K = m.marks; if (!K) { this.ticks.count = 0; return; } const now = KINDS.map(k => K[k]).join('') + m.known; if (now !== this.wrote) { this.wrote = now; let n = 0; KINDS.forEach((k, r) => { const c = Math.min(3, m.known === k ? 3 : K[k] || 0); for (let i = 0; i < c; i++) { M4.makeScale(1.7, 1.7, 1).setPosition(-.02 + i * .047, .09 - r * .05, .0135); this.ticks.setMatrixAt(n, M4); this.ticks.setColorAt(n++, m.known === k ? LOUD : DARK); } }); this.ticks.count = n; this.ticks.instanceMatrix.needsUpdate = true; if (this.ticks.instanceColor) this.ticks.instanceColor.needsUpdate = true; }
    const A = this.skin.now, o = 12 * 37; this.ticks.matrix.set(A[o], A[o + 3], A[o + 6], A[o + 9], A[o + 1], A[o + 4], A[o + 7], A[o + 10], A[o + 2], A[o + 5], A[o + 8], A[o + 11], 0, 0, 0, 1).multiply(M4.makeTranslation(0, -.0, 0)); this.ticks.matrixWorldNeedsUpdate = true; }
  dangle(dt) { this.cloudy && this.cloudy(dt); this.skin.set(this.P); this.ink(); }
}
