/* The Ghost in clay. A tall curtain that stands on nothing: no feet to slide, so everything that says weight is in the hem, which wants to be under him and gets there late.
   Thin, he is a lit edge with the room showing through the middle of him and the sheet hangs clear of the floor. To hurt anybody he has to be there: he drops, the hem spreads,
   and the whole outline of him snaps hard and bright first. That edge is the thing to hit. */
import * as THREE from '../vendor/three.module.min.js';
import { Upright, vec as V, bend, cl, GAIT } from '../rigs.js';
import { Clay } from './bodies.js';
import { Spook } from '../poses-ghost.js';
import { REST, HEM, KNEE, HEAD } from './ghost.js';
const SPINE = .56, NECK = .17, UP = .25, BIG = 1.1, BALLR = .14;
const hurtful = key => /hit|snap|reel|fell|stun|air|splat|down|cough/.test(key), unit = a => { const n = Math.hypot(...a) || 1; return a.map(v => v / n); }, up = (a, l, q) => [q[0] + Math.sin(a) * l, q[1] + Math.cos(a) * l, 0];
/* his own two lines in the shader: how much of him is there, and how bright the edge of it is */
const haunt = m => { const was = m.onBeforeCompile, u = m.here = { value: new THREE.Vector4(1, 0, 0, 1) }; m.customProgramCacheKey = () => 'skin-ghost'; m.onBeforeCompile = (s, r) => { was && was.call(m, s, r); s.uniforms.uHere = u; const E = [1, -1].map(z => `length(vRest - vec3(${(REST.H[0] + HEAD.eye[0]).toFixed(4)}, ${(REST.H[1] + HEAD.eye[1]).toFixed(4)}, ${(z * HEAD.eye[2]).toFixed(4)}))`);
  s.fragmentShader = 'uniform vec4 uHere;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `{ float nv = clamp(abs(dot(normal, normalize(vViewPosition))), 0., 1.), rim = 1. - nv, lit = max(step(min(${E.join(', ')}), .0525), step(vRest.x, -.8) * step(1.222, vRest.y));
    outgoingLight += vec3(.26, 1., .3) * (smoothstep(.5, .95, rim) * .55 * (1. - uHere.x) + smoothstep(.52, .66, rim) * uHere.y) * (1. - lit);
    outgoingLight = mix(outgoingLight, diffuseColor.rgb * 1.5, lit * .8);
    diffuseColor.a *= mix(max(lit, mix(.3, .92, smoothstep(.15, .85, rim)) * smoothstep(-.02, .5, vRest.y + .12 + step(vRest.x, -.5))), 1., uHere.x); }
#include <opaque_fragment>`); }; m.needsUpdate = true; return u; };
export class Ghostskin extends Spook(Clay) {
  constructor(s, f) { super(s, f, 'ghost'); this.gait = GAIT.ghost; this.size = 1; this.tall = .5; this.y = 1; this.crownUp = .4; this.glowing = haunt(this.skin.mat); this.P = { H0: [0, 0, 0], C: [0, 0, 0], N: [0, 0, 0], H: [0, 0, 0], twist: 0, chest: 1, yaw: 0, pitch: 0, big: BIG, lid: 1, look: 0, brow: [0, 0], lift: 0, jaw: 0, peak: [0, 0], ptip: [0, 0], mono: [0, 0, 0], ruff: [1, 1, 0], bag: [[0, 0, 0], [0, 0, 0]], arms: [{}, {}], legs: [{}, {}], knee: KNEE.map(q => q.slice()), hem: HEM.map(q => q.slice()), ball: [0, 0, 0, 0, 1], links: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], candle: [0, 0, 0, 0, 0] };
    this.spots = { high: [[.28, 1.62, .1], [.24, 1.7, .1], [.2, 1.5, .14]], mid: [[.22, 1.16, .1], [.2, 1.04, .12], [.2, 1.28, .12]], low: [[.3, .55, .14], [.3, .4, .16]] }; }
  stature() { const A = this.skin.now, M = this.skin.mesh.matrixWorld, o = 57; return Math.min(2.5, V(A[o], A[o + 1], A[o + 2]).applyMatrix4(M).y + .4); }
  rounds() { const { H, C, H0 } = this.P; return [[H[0], H[1] + .04, .2], [H[0] + .2, H[1] - .04, .06], [C[0], C[1] - .06, .19], [(C[0] + H0[0]) / 2, (C[1] + H0[1]) / 2, .17], [H0[0], H0[1] - .1, .2], [H0[0], H0[1] - .32, .24]]; }
  chest(q) { return [q.hx + Math.sin(q.lean) * SPINE, q.hy + Math.cos(q.lean) * SPINE]; }
  pose(p, dt) { const P = this.P, key = this.held || '', calm = /^(idle|own2?|stir2?|ready)$/.test(key), rest = key === 'idle', w = calm ? 1 : 0, hurt = hurtful(key), flat = key === 'down' || key === 'splat', on = this.here(dt), thin = 1 - on, d = Math.min(dt, .04), T = Upright.prototype.stand.call(this, p, { hip: .04, leg: .7 }); this.P = P; T.F.forEach((q, i) => P.legs[i].t = [q[0], q[1], i ? .12 : -.12]);
    /* thin, he rides up and down on nothing; solid, the floor has him */
    const t = this.t, breath = Math.sin(t * 1.5) * w, glance = (rest ? 1 : 0) * cl(Math.sin(t * .49) * 2.4, -1, 1), bob = flat ? 0 : thin * (.045 + Math.sin(t * 2.4) * .022), lean = p.lean + breath * .012, pitch = p.lean + p.head + glance * .04, vx = this.v.hx || 0, vy = this.v.hy || 0;
    P.H0 = [p.hx, p.hy + bob, 0]; P.C = up(lean, SPINE, P.H0); P.N = up(lean * 1.15, NECK, P.C); P.H = up(pitch, UP, P.N);
    const wind = /w$|charge|brace/.test(key), hitting = /s$/.test(key) && key !== 'cs', special = /^s[123]/.test(key), cross = wind || hitting || /^block/.test(key), b = p.brow || 0;
    P.twist = p.twist; P.pitch = pitch; P.chest = 1 + breath * .012; P.yaw = this.ease('yaw', (hitting && !special ? -.3 : -.46) + p.yaw + glance * .12, dt, 24); P.look = cl(-pitch * .4, -.25, .3);
    P.jaw = Math.max(0, this.late('jaw', cl((p.jaw || 0) * 1.3, 0, 1.4), dt, 560, .55));
    P.lid = this.ease('lid', cl((hurt ? 1 : this.lid) * (hurt && key !== 'down' ? Math.max(p.eye, .8) : p.eye) * (rest ? .74 : 1), .05, 1.5), dt, 22);
    P.brow[0] = this.late('browF', (cross ? -.28 : hurt ? .4 : .34) + b * .2, dt, 300, .7); P.brow[1] = this.late('browN', (cross ? -.28 : hurt ? .4 : -.06) + b * .2, dt, 300, .7); P.lift = this.late('lift', cl(p.eye - 1, -.3, .6) * .05 + (rest ? .012 + (glance > .9 ? .022 : 0) : .004) + (hurt ? .026 : 0) - (cross ? .007 : 0), dt, 260, .6);
    /* the top of him nods after everything he does, and the tip of it nods after that */
    P.peak[0] = this.late('peakA', cl(pitch * .5 + vx * .09 - vy * .06, -.9, .9) + breath * .03, dt, 85, .2); P.peak[1] = this.late('peakB', cl(p.twist * .2, -.3, .3), dt, 80, .2); P.ptip[0] = this.late('ptipA', cl(vx * .12 - vy * .12 + pitch * .2, -1.1, 1.1) + Math.sin(t * 1.5 - .8) * .06, dt, 48, .15); P.ptip[1] = this.late('ptipB', cl(p.twist * .2, -.4, .4), dt, 50, .18);
    /* the eyeglass leaves his eye whenever he is surprised, and is put back by nobody */
    const pop = hurt ? 1 : p.eye > 1.25 ? .5 : 0; P.mono[0] = this.late('monoX', pop * .05, dt, 260, .3); P.mono[1] = this.late('monoY', -pop * .085 + cl(vy * .006, -.02, .02), dt, 210, .25); P.mono[2] = this.late('monoR', -pop * .5 + cl(vx * .05, -.2, .2), dt, 150, .2);
    const ru = this.late('ru', cl(p.ru || 0, -.6, 1.6), dt, 340, .4); P.ruff[0] = 1 + ru * .15; P.ruff[1] = Math.max(.5, 1 + ru * .6); P.ruff[2] = this.late('ruT', -p.twist * .2, dt, 120, .25);
    const c = Math.cos(p.twist), s = Math.sin(p.twist), W = .195, C = P.C, lit = p.cd > .1, grips = [];
    [[p.fx, p.fy, p.fz - .05], [p.bx, p.by, p.bz + .05]].forEach((q, i) => { const g = P.arms[i], z = i ? 1 : -1, S = [C[0] - .01 - z * s * W, C[1] - .02, z * c * W], T2 = [C[0] + q[0], q[1] + bob * .6, q[2]], held = i || lit, flick = !i && !lit; let f, u;
      if (hitting && !special && !lit && !i && this.gap > 0) T2[0] = Math.min(T2[0], this.gap - .26);
      if (i) { const a = this.sg ? this.sg.a : -1.57, e = cl(p.ch, 0, 1); f = unit([.75 + .2 * e, -.5 + e * .45 * Math.sin(a), -.3]); u = [-f[1], f[0], .0]; } else if (lit) { const a = -p.lean * .4 - (key === 'Ms' ? .55 : 0); f = unit([.8, .1, .5]); u = [Math.sin(-a), Math.cos(a), 0]; }
      else { const e = unit([T2[0] - S[0], T2[1] - S[1] - (calm ? .3 : 0), (T2[2] - S[2]) * .7]); f = calm ? unit([e[0], e[1] * .5 - .1, e[2] + .25]) : e; u = unit([-f[1], f[0], .35]); }
      const k = u[0] * f[0] + u[1] * f[1] + u[2] * f[2]; u = unit(u.map((v, j) => v - f[j] * k)); grips[i] = T2.slice(); let at = T2; if (held) { const pal = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]].map(v => -v * z); at = T2.map((v, j) => v - f[j] * .075 - pal[j] * .045); }
      const m = bend(V(...S), V(...at), .37, -.45, -1, i ? .42 : -.34); g.S = S; g.m = [m.x, m.y, m.z]; g.t = at; g.f = f; g.up = u; g.big = i ? 1.14 : 1.08;
      const idle = .34 + .12 * Math.sin(t * 1.1 + i * 2.4), cu = held ? 1.1 : hitting ? .12 : wind ? .55 : hurt ? .3 : /^block/.test(key) ? .2 : idle; g.curl = this.ease('curl' + i, cu, dt, 40); g.first = this.ease('first' + i, held ? cu * (calm && i ? .7 : .95) : cu * .45, dt, 36);
      const bag = P.bag[i], v = [this.v[i ? 'bx' : 'fx'] || 0, this.v[i ? 'by' : 'fy'] || 0]; bag[0] = this.late('bagX' + i, cl(-(v[0] + vx) * .018, -.12, .12), dt, 85, .18); bag[1] = this.late('bagY' + i, cl(-.02 - v[1] * .018, -.12, .12), dt, 80, .18); if (i) this.hand.position.set(...grips[1]); void flick; });
    /* the ball hangs from his fist; the chain is as long as the pose says, and pays out evenly */
    { const G = grips[1], a = this.chain(p, G[0], G[1], dt), L = p.cn, e = [G[0] + Math.cos(a) * L, Math.max(BALLR, G[1] + Math.sin(a) * L), G[2]], r = Math.atan2(e[1] - G[1], e[0] - G[0]); P.ball = [...e, r, 1]; const n = Math.max(.02, Math.hypot(e[0] - G[0], e[1] - G[1]) - .19); P.links.forEach((q, i) => { const u = (.03 + (i + .5) / 3 * (n - .03)); q[0] = G[0] + Math.cos(r) * u; q[1] = G[1] + Math.sin(r) * u; q[2] = G[2]; q[3] = r; }); }
    { const G = grips[0], a = -p.lean * .4 - (key === 'Ms' ? .55 : 0), k = this.ease('cand', lit ? cl(p.cd, .01, 1.15) : 0, dt, 30); P.candle = [G[0], G[1] + .03, G[2], a, k]; }
    /* the sheet. It wants to be under him, it gets there late, the knee before the hem; on the floor it spreads; and when he snaps it, it goes exactly where he sends it */
    { const F = T.F, flick = /^L3[sf]$/.test(key), low = flat ? .07 : .085 + thin * (.13 + Math.sin(t * 2.4 - .9) * .03), mx = (F[0][0] + F[1][0]) / 2, tx = flick ? p.ffx - .04 : mx * .55 + P.H0[0] * .45 - p.lean * .2, ty = low + Math.max(0, (flick ? p.ffy : (F[0][1] + F[1][1]) / 2) - .1), q = this.hem || (this.hem = { x: tx, y: ty, v: 0, w: 0 });
      if (flick) { q.x += (tx - q.x) * .7; q.y += (ty - q.y) * .7; q.v = q.w = 0; } else for (let i = 0; i < 3; i++) { const h = d / 3; q.v += ((tx - q.x) * 78 - q.v * 7.2) * h; q.w += ((ty - q.y) * 120 - q.w * 11) * h; q.x += q.v * h; q.y += q.w * h; }
      const ox = q.x - P.H0[0], oy = Math.max(.07, q.y) - P.H0[1], wide = .88 + on * .2 + Math.min(.16, Math.abs(q.w) * .05), sz = this.late('hemZ', cl(p.twist * .1, -.14, .14), dt, 60, .2), kx = this.late('kneeX', ox * .42, dt, 130, .3);
      HEM.forEach((r, i) => { const o = P.hem[i], n = P.knee[i], wave = Math.sin(t * 2.1 + i * 1.57) * .014 * (.4 + thin); o[0] = r[0] * wide + ox; o[1] = oy + wave + (flick ? (i ? .1 : 0) : cl((i === 0 ? -1 : i === 2 ? 1 : 0) * q.v * .03, -.0, .12)); o[2] = r[2] * wide + (i % 2 ? sz : 0); n[0] = KNEE[i][0] * (.95 + on * .07) + kx; n[1] = oy * .5; n[2] = KNEE[i][2] + (i % 2 ? sz * .4 : 0); }); }
    /* the edge: a hard flash as he arrives, and it stays lit for as long as he can be hit */
    const m = this.f.mem || {}, now = !!m.solid && !this.f.plain; if (now && !this.wasSolid) this.edge = 2.8; this.wasSolid = now; this.edge = Math.max(now ? 1.15 : 0, (this.edge || 0) * Math.exp(-dt * 7)); this.glowing.value.set(on, this.edge, 0, 1); const mat = this.skin.mat, see = on < .97; if (mat.transparent !== see) { mat.transparent = see; mat.needsUpdate = true; }
    this.b = { C, H: P.H0 }; this.head.position.set(...P.H); this.head.rotation.set(0, P.yaw, -P.pitch, 'ZYX'); this.head.scale.setScalar(P.big); }
  dangle(dt) { this.cloudy && this.cloudy(dt); this.skin.set(this.P); }
}
