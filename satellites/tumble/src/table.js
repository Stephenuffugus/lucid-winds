// Everything on the table: sock and ball entities, their physics bodies, the pose
// each one is drawn with (interpolated physics, held in the hand, in flight, or
// replaying the dump), and the held presentation rule (DESIGN 3.1: the held sock
// renders large and toward the camera).

import * as THREE from 'three';
import { PHYS, HELD } from './config.js';
import { SILHOUETTES, centerline } from './silhouettes.js';

// how wide a sock's contact shadow is (DESIGN-T2 7.7): its own footprint, worked out once from the
// silhouette rather than guessed, so a knee high casts more than an ankle
// the middle of each sock's cuff in its own space (what the hand holds it by), and how the stiff L hangs from there
const CUFF_AT = SILHOUETTES.map((s) => centerline(s, 12).pts[0]);
const HANG_LEAN = -0.10;
const SOCK_SHADOW = SILHOUETTES.map((s) => Math.max(0.055, (Math.max(s.leg, s.foot) + s.w) * 0.34));
import { quatSlerp, clamp, smooth } from './mathx.js';
import { arrivalPlan, playbackEnd, flightPoint } from './arrivals.js';

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();
const _e = new THREE.Euler();
const _q2 = new THREE.Quaternion();
const _up = new THREE.Vector3(0, 1, 0);

export class Table {
  constructor(physics, render) {
    this.P = physics;
    this.R = render;
    this.ents = new Map();      // id -> entity
    this.prev = new Map();      // id -> pose before the last step
    this.cur = new Map();       // id -> pose after the last step
    this.playback = null;
    this.nextId = 1;
    this.heldScale = HELD.scale;
    this.time = 0;
  }

  newId() { return this.nextId++; }

  // ---------- entities ----------
  addSockEntity(sock) {
    // sock: { id, silId, scale, tile, insideOut, ... } from the Load; the entity keeps a ref
    const e = { kind: 'sock', id: sock.id, sock, state: 'hidden', glow: 0, phase: (sock.id * 1.37) % 6.28, flip: 0 };
    this.ents.set(sock.id, e);
    return e;
  }

  addBallEntity(ball) {
    const e = { kind: 'ball', id: ball.id, ball, state: 'hidden', glow: 0, phase: (ball.id * 0.73) % 6.28 };
    this.ents.set(ball.id, e);
    return e;
  }

  remove(id) {
    const e = this.ents.get(id);
    if (e) this.cancelFlight(e);
    if (this.P.has(id)) this.P.remove(id);
    this.ents.delete(id);
    this.prev.delete(id);
    this.cur.delete(id);
  }

  clear() {
    for (const id of [...this.ents.keys()]) this.remove(id);
    this.playback = null;
  }

  // ---------- the dump ----------
  // The heap is worked out once by Physics.dump; HOW it arrives (the door, the clothesline, the hotel cart, the
  // chute) is a plan over that one recording from src/arrivals.js, which may choose only start poses and times
  // (DESIGN-T2 6.2: the same final heap whatever brings it).
  dump(socks, seed, opts = {}) {
    for (const s of socks) this.addSockEntity(s);
    const t0 = performance.now();
    const d = this.P.dump(socks.map((s) => ({ id: s.id, silId: s.silId, scale: s.scale })), { seed, maxSeconds: opts.maxSeconds || 4 });
    const simMs = performance.now() - t0;
    const plan = arrivalPlan(opts.arrival || 'door', d, seed);
    const starts = new Map();
    for (const [id, s] of plan.starts) starts.set(id, { ...s, q: new THREE.Quaternion(s.q.x, s.q.y, s.q.z, s.q.w), spin: new THREE.Vector3(s.spin[0], s.spin[1], s.spin[2]) });
    const frames = d.frames;
    const idx = new Map(d.ids.map((id, i) => [id, i]));
    this.playback = { frames, idx, arrive: plan.arrive, starts, flight: plan.flight, t: 0, end: playbackEnd(plan, frames.length, this.P.dt), simMs, settledAt: d.settledAt, n: d.order.length, arrival: plan.kind, props: plan.props };
    for (const s of socks) this.ents.get(s.id).state = 'dumping';
    this.snapshotAll();
    return this.playback;
  }

  playbackDone() { return !this.playback || this.playback.t >= this.playback.end; }

  finishPlayback() {
    if (!this.playback) return;
    for (const e of this.ents.values()) if (e.state === 'dumping') e.state = 'table';
    this.playback = null;
    this.snapshotAll();
  }

  // ---------- physics bookkeeping ----------
  snapshotOne(id) {
    const p = this.P.pose(id);
    if (!p) return;
    this.prev.set(id, p);
    this.cur.set(id, p);
  }

  // A scripted pose over time (the roll into a ball). fn(k) -> pose, k from 0 to 1.
  anim(e, fn, dur, onDone) {
    this.cancelFlight(e);
    e.state = 'anim';
    e.animState = { fn, dur, t: 0, onDone };
  }

  // A quick turn in place (the flip).
  spin(e, dur) {
    e.spinState = { t: 0, dur };
  }

  // THE HEAP STIRS when a sock is pulled out of it: its near neighbours shift and settle. Drawing only: nothing here
  // moves a body, and picking reads the bodies, never what is drawn.
  stirNear(e, r = 0.14) {
    const p = e.drawn || this.P.pose(e.id);
    if (!p || (this.R && this.R.reduceMotion)) return;
    for (const n of this.ents.values()) {
      if (n === e || n.state !== 'table' || !n.drawn) continue;
      const d = Math.hypot(n.drawn.x - p.x, n.drawn.z - p.z);
      if (d < r) n.stir = { t: 0, k: 1 - d / r, s: n.id % 2 ? 1 : -1, ax: (n.drawn.x - p.x) / (d || 1), az: (n.drawn.z - p.z) / (d || 1) };
    }
  }

  // The dump has landed: the heap lets out its breath. Every sock sinks and shifts a few millimetres, each in its
  // own moment, so the pile never freezes in one frame. Drawing only.
  settleAll() {
    if (this.R && this.R.reduceMotion) return;
    for (const n of this.ents.values()) {
      if (n.kind !== 'sock' || n.state !== 'table') continue;
      const h = Math.sin(n.id * 12.9898) * 43758.5453, u = h - Math.floor(h);
      n.stir = { t: -u * 0.85, k: 0.75 + 0.5 * u, s: n.id % 2 ? 1 : -1, ax: Math.cos(u * 6.28), az: Math.sin(u * 6.28), slow: 1 };
    }
  }

  snapshotAll() {
    for (const id of this.ents.keys()) {
      const p = this.P.pose(id);
      if (!p) continue;
      this.prev.set(id, p);
      this.cur.set(id, p);
    }
  }

  afterStep() {
    for (const [id, rec] of this.P.bodies) {
      if (rec.frozen && this.cur.has(id)) { this.prev.set(id, this.cur.get(id)); continue; }
      const p = this.P.pose(id);
      this.prev.set(id, this.cur.get(id) || p);
      this.cur.set(id, p);
    }
  }

  interp(id, alpha) {
    const a = this.prev.get(id), b = this.cur.get(id);
    if (!a || !b) return this.P.pose(id);
    const q = quatSlerp({ x: a.qx, y: a.qy, z: a.qz, w: a.qw }, { x: b.qx, y: b.qy, z: b.qz, w: b.qw }, alpha);
    return { x: a.x + (b.x - a.x) * alpha, y: a.y + (b.y - a.y) * alpha, z: a.z + (b.z - a.z) * alpha, qx: q.x, qy: q.y, qz: q.z, qw: q.w };
  }

  // ---------- the held presentation ----------
  // Screen point -> world matrix for a sock (or ball) shown in the hand.
  heldPose(e, sx, sy, opts = {}) {
    const R = this.R;
    // DESIGN 3.1: the held sock renders LARGE. Its size is set on screen (about half the screen width for a sock,
    // a quarter for a ball), not as a multiple of its table size, so a short ankle sock reads as well as a knee high.
    const warm = (opts.scale || this.heldScale) / HELD.scale;
    let ext, targetPx;
    if (e.kind === 'sock') {
      const sil = SILHOUETTES[e.sock.silId];
      ext = (Math.max(sil.leg, sil.foot) + sil.w) * (e.sock.scale || 1);
      targetPx = Math.min(R.w * 0.56, R.h * 0.32) * warm;
    } else {
      ext = PHYS.ball.radius * 2;
      targetPx = Math.min(R.w * 0.3, R.h * 0.17) * warm;
    }
    const perM1 = R.h / (2 * Math.tan(THREE.MathUtils.degToRad(R.camera.fov) / 2));
    const dist = Math.max(0.3, (ext * perM1) / targetPx);
    const pxPerM = perM1 / dist;
    let halfPx = 40;
    if (e.kind === 'sock') {
      const sil = SILHOUETTES[e.sock.silId];
      halfPx = (sil.leg + sil.w * 0.6) * (e.sock.scale || 1) * pxPerM * 0.5 + 10;
    } else {
      halfPx = PHYS.ball.radius * pxPerM;
    }
    const lift = opts.lift === undefined ? HELD.liftPx : opts.lift;
    let cy = opts.center ? sy : sy - lift - halfPx;
    cy = clamp(cy, halfPx + 64, R.h - halfPx - 10);
    // keep the whole sock on screen: the foot reaches right of centre, the leg a little left
    let wide = halfPx;
    if (e.kind === 'sock') { const sil = SILHOUETTES[e.sock.silId]; wide = (sil.foot * 0.8 + sil.w * 0.5) * (e.sock.scale || 1) * pxPerM; }
    const cx = clamp(sx, Math.min(R.w / 2, 0.35 * wide + 14), Math.max(R.w / 2, R.w - wide - 8));
    const pos = R.rayPoint(cx, cy, dist);
    // basis: leg (local X) points down the screen, foot (local Z) to the right, face toward the camera
    const cam = R.camera;
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
    const X = up.clone().negate();
    const Z = right.clone();
    const Y = new THREE.Vector3().crossVectors(Z, X);
    const basis = new THREE.Matrix4().makeBasis(X, Y, Z);
    const q = new THREE.Quaternion().setFromRotationMatrix(basis);
    // lean, second look (tilt shows heel/toe) and the flip spin
    const tilt = opts.tilt || 0;
    let spinA = 0;
    if (e.spinState) spinA = Math.PI * 2 * Math.min(1, e.spinState.t / e.spinState.dur);
    const extra = new THREE.Quaternion().setFromAxisAngle(up, tilt + spinA);
    // A sock held by its cuff hangs with its weight under the thumb, so the stiff L leans a little toward its heel.
    const facing = new THREE.Vector3().crossVectors(right, up);
    const lean = new THREE.Quaternion().setFromAxisAngle(facing, (e.kind === 'sock' ? HANG_LEAN : 0.18) + (opts.lean || 0));
    q.premultiply(lean).premultiply(extra);
    if (e.kind === 'sock') {
      // centre the L: shift so the leg sits above the heel point
      const sil = SILHOUETTES[e.sock.silId];
      const off = new THREE.Vector3(-(sil.leg * 0.15), -(sil.t * 0.5), -(sil.foot * 0.25)).multiplyScalar(e.sock.scale || 1).applyQuaternion(q);
      pos.add(off);
      // THE SWING, IN ONE PIECE: the whole sock turns about the middle of its cuff. Its shape never changes in the hand.
      if (opts.swing) {
        R.heldAt?.(pos);
        const a = R.swingLean || 0;
        if (a) {
          const cuff = new THREE.Vector3(CUFF_AT[e.sock.silId].x, 0, CUFF_AT[e.sock.silId].z).multiplyScalar(e.sock.scale || 1).applyQuaternion(q);
          const turn = new THREE.Quaternion().setFromAxisAngle(facing, a);
          pos.add(cuff).sub(cuff.applyQuaternion(turn));
          q.premultiply(turn);
        }
      }
    }
    let sc = 1;
    // the new ball arrives the size of the wad the pair made and springs down to its own size (drawing only)
    if (e.pop) sc = 1 - 0.32 * e.pop * Math.cos((1 - e.pop) * Math.PI * 1.5);
    return { x: pos.x, y: pos.y, z: pos.z, qx: q.x, qy: q.y, qz: q.z, qw: q.w, scale: sc };
  }

  // ---------- drawing ----------
  draw(dt, alpha, hand) {
    const R = this.R;
    this.time += dt;
    R.begin();
    const pb = this.playback;
    if (pb) pb.t += dt;
    for (const e of this.ents.values()) {
      if (e.state === 'hidden' || e.state === 'gone') continue;
      let pose = null, held = false;
      if (e.spinState) { e.spinState.t += dt; if (e.spinState.t >= e.spinState.dur) e.spinState = null; }
      if (e.pop) e.pop = Math.max(0, e.pop - dt * 3.2);
      // reduce motion reshuffle: the pile grows back in place instead of being thrown
      if (e.fade) e.fade = Math.max(0, e.fade - dt * 2.4);
      if (e.nudge) e.nudge = Math.max(0, e.nudge - dt * 5);
      if (e.state === 'anim') {
        const a = e.animState;
        a.t += dt;
        const k = Math.min(1, a.t / a.dur);
        pose = a.fn(k);
        held = true;
        if (k >= 1) { e.state = 'gone'; if (a.onDone) a.onDone(); }
      } else if (e.state === 'dumping' && pb) pose = this._playbackPose(e, pb);
      else if (e.state === 'held' || e.state === 'pocket' || e.state === 'clip') { pose = e.viewPose; held = true; }
      else if (e.state === 'flying') pose = this._flightPose(e, dt);
      else if (e.vis) pose = e.vis;
      else pose = this.interp(e.id, alpha);
      if (!pose) continue;
      e.drawn = pose;
      _q.set(pose.qx, pose.qy, pose.qz, pose.qw);
      const sc = (e.kind === 'sock' ? e.sock.scale || 1 : 1) * (pose.scale || 1) * (e.fade ? 1 - smooth(e.fade) * 0.85 : 1);
      _m.compose(_v.set(pose.x, pose.y, pose.z), _q, pose.gather ? _s.set(sc * pose.gather[0], sc * pose.gather[1], sc * pose.gather[2]) : _s.set(sc, sc, sc));
      if (e.kind === 'sock') {
        // (the 2s place of the flags says how far off the table it is, in eighths: the cloth ripples as it tumbles out
        // of the drum; a sock from her hand never does: it keeps its shape all the way down)
        const air = e.state === 'dumping' && !held && !(R.reduceMotion) ? Math.max(0, Math.min(8, Math.round((pose.y - 0.07) / 0.02))) : 0;
        const flags = (e.sock.insideOut ? 1 : 0) + air * 2;
        // a table sock mid flip turns over in place
        if (!held && e.spinState) {
          const k = e.spinState.t / e.spinState.dur;
          _q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), k * Math.PI * 2));
          _v.y += Math.sin(k * Math.PI) * 0.06;
          _m.compose(_v, _q, _s);
        }
        // a table sock that was just tapped hops once
        if (!held && e.nudge) { _v.y += Math.sin((1 - e.nudge) * Math.PI) * 0.02; _m.compose(_v, _q, _s); }
        // a neighbour of the sock she just pulled out: dragged a little after it, then it settles back
        if (!held && e.stir) {
          const S = e.stir; S.t += dt;
          const k = S.t < 0 ? 0 : S.k * Math.exp(-S.t * (S.slow ? 3.0 : 4.2)), w = Math.sin(S.t * (S.slow ? 9 : 13));
          _q.premultiply(_q2.setFromAxisAngle(_up, w * 0.13 * k * S.s));
          _v.x -= S.ax * 0.012 * k * Math.cos(S.t * 9); _v.z -= S.az * 0.012 * k * Math.cos(S.t * 9);
          _v.y += Math.abs(w) * 0.007 * k;
          _m.compose(_v, _q, _s);
          if (S.t > 1.5) e.stir = null;
        }
        R.sock(e.sock.silId, _m, e.sock.tile, flags, e.glow, e.phase, held || e.nearCam);
        // A CONTACT SHADOW under a sock that is on the table (DESIGN-T2 7.7). Not for the one in her hand:
        // that one is not on the table, it is in front of the camera.
        if (!held && !e.nearCam && pose) R.contact(pose.x, pose.y, pose.z, SOCK_SHADOW[e.sock.silId] || 0.1);
      } else {
        // the new ball lands in the hand with a squash and springs back
        if (e.pop && !(R.reduceMotion)) { const sq = Math.sin(e.pop * Math.PI * 2.4) * 0.13 * e.pop; _m.compose(_v, _q, _s.set(sc * (1 + sq), sc * (1 - sq), sc * (1 + sq))); }
        R.ball(_m, e.ball.tile, e.glow, e.phase, held || e.nearCam);
        if (!held && !e.nearCam && pose) R.contact(pose.x, pose.y, pose.z, 0.075);
      }
    }
    // THE LINE (drawing only): the pairs she has found hang pegged on the cord over the machine
    if (this.line && this.line.length && R.lineUp) R.lineUp(this.line, this.time);
    R.end();
  }

  _playbackPose(e, pb) {
    const t = pb.t, ta = pb.arrive.get(e.id);
    const i = pb.idx.get(e.id);
    const landF = pb.frames[0];
    if (t < ta - pb.flight) return null;
    if (t < ta) {
      const k = (t - (ta - pb.flight)) / pb.flight;
      const s = pb.starts.get(e.id);
      const o = i * 7;
      const f = flightPoint(s, landF[o], landF[o + 1], landF[o + 2], k);
      const kk = f.kk;
      _q.set(landF[o + 3], landF[o + 4], landF[o + 5], landF[o + 6]);
      const spin = new THREE.Quaternion().setFromAxisAngle(s.spin, (1 - kk) * 7);
      const qq = s.q.clone().slerp(_q, kk).premultiply(spin);
      return { x: f.x, y: f.y, z: f.z, qx: qq.x, qy: qq.y, qz: qq.z, qw: qq.w, scale: f.scale };
    }
    const f = pb.frames[Math.min(pb.frames.length - 1, Math.floor((t - ta) / this.P.dt))];
    const o = i * 7;
    if (Number.isNaN(f[o])) return null;
    return { x: f[o], y: f[o + 1], z: f[o + 2], qx: f[o + 3], qy: f[o + 4], qz: f[o + 5], qw: f[o + 6] };
  }

  // A flight blends from a start pose to a (possibly moving) target pose.
  // A flight that is replaced or cut short calls its onAbort, so a caller counting flights can let go of it.
  fly(e, from, toFn, dur, onDone, opts = {}) {
    this.cancelFlight(e);
    e.state = 'flying';
    e.flight = { from, toFn, dur, t: 0, onDone, onAbort: opts.onAbort || null, arc: opts.arc || 0, spin: opts.spin || 0, near: !!opts.near };
    e.nearCam = !!opts.near;
  }

  cancelFlight(e) {
    const f = e.flight;
    if (!f) return;
    e.flight = null;
    e.nearCam = false;
    if (f.onAbort) f.onAbort();
  }

  _flightPose(e, dt) {
    const f = e.flight;
    if (!f) return e.drawn;
    f.t += dt;
    const k = clamp(f.t / f.dur, 0, 1);
    const kk = smooth(k);
    const to = f.toFn();
    // a flight can start from a partial pose (a lob's launch point has no rotation) or none at all (released before
    // the first held frame): the missing parts come from the target
    if (!f.filled) { f.from = { ...to, ...(f.from || {}) }; if (f.from.qx === undefined) Object.assign(f.from, { qx: to.qx, qy: to.qy, qz: to.qz, qw: to.qw }); f.filled = true; }
    const a = f.from;
    const q = quatSlerp({ x: a.qx, y: a.qy, z: a.qz, w: a.qw }, { x: to.qx, y: to.qy, z: to.qz, w: to.qw }, kk);
    const pose = {
      x: a.x + (to.x - a.x) * kk,
      y: a.y + (to.y - a.y) * kk + Math.sin(k * Math.PI) * f.arc,
      z: a.z + (to.z - a.z) * kk,
      qx: q.x, qy: q.y, qz: q.z, qw: q.w,
      scale: (a.scale || 1) + ((to.scale || 1) - (a.scale || 1)) * kk,
    };
    if (k >= 1) {
      e.flight = null;
      e.nearCam = false;
      const cb = f.onDone;
      e.state = 'table';
      e.drawn = pose;
      if (cb) cb(pose);
    }
    return pose;
  }
}
