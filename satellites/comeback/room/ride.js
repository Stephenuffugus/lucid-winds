// The third lock, seen from behind the boomerang. The clock is moment.js; this only turns its time into a camera, a few strokes and light.
import { T } from './oil.js';
import { C, mix } from './paint.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), io = u => u * u * (3 - 2 * u), out = u => 1 - Math.pow(1 - u, 3), GOLD = C('#ffd24a'), LAMP = C('#ffb52c'), PALE = C('#fff3cf');
export function createRide(R) {
  const P = new T.Vector3(), Q = new T.Quaternion(), M4 = new T.Matrix4(), EYE = new T.Vector3(), TO = new T.Vector3(), UP = new T.Vector3(0, 1, 0), roll = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -.06), A = new T.Vector3(), B = new T.Vector3(), line = new Float32Array(36), z = {};
  const ride = { path: null, kind: 0, hide: new Set(), lock: null, g: [0, 1] };
  // The way it really flew in, from the marks its own wet paint left. Too short, or it came round a corner at the end: a straight run in.
  ride.begin = (sim, list, lock, kind) => {
    const h = R.trail.get(list[list.length - 1].id), p = []; ride.lock = lock; ride.kind = kind; ride.hide = new Set(list.map(r => r.id)); ride.M = null;
    if (h) for (let k = 1; k <= h.n; k++) { const i = (h.i + 64 - k) & 63; p.push([h.x[i], h.y[i], h.d[i]]); if (h.s[(h.i + 63) & 63] - h.s[i] > 10) break; }
    const far = p[p.length - 1], L = far && Math.hypot(far[0] - lock.x, far[2] - lock.d); if (!far || L < 6 || far[2] > lock.d - 4) { const s = far ? cl((far[0] - lock.x) * .3, -2.4, 2.4) : 1.2; p.length = 0; for (let k = 0; k <= 12; k++) { const u = k / 12; p.push([lock.x + s * u, .9 + Math.sin(u * 3.1416) * .5, lock.d - 9.5 * u]); } }
    p.reverse(); p.push([lock.x, .9, lock.d]); ride.path = p; const S = [0]; for (let i = 1; i < p.length; i++) S.push(S[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][2] - p[i - 1][2])); ride.S = S; const x = lock.x - p[0][0], d = lock.d - p[0][2], l = Math.hypot(x, d) || 1; ride.g = [x / l, d / l]; for (const r of list) R.trail.delete(r.id);
  };
  ride.at = u => { const p = ride.path, S = ride.S, s = cl(u) * S[S.length - 1]; let i = 1; while (i < p.length - 1 && S[i] < s) i++; const q = cl((s - S[i - 1]) / Math.max(.001, S[i] - S[i - 1])), a = p[i - 1], b = p[i]; return { x: a[0] + (b[0] - a[0]) * q, y: a[1] + (b[1] - a[1]) * q, d: a[2] + (b[2] - a[2]) * q }; };
  // where along the way in it is: back out along its own path while the camera drops, then in, quicker and quicker
  ride.where = M => { const K = M.K; if (!K.ride) return cl(.55 + .45 * M.t / K.hit); return M.t < K.drop ? 1 - io(M.t / K.drop) : Math.pow(cl((M.t - K.drop) / (K.hit - K.drop)), 1.35); };
  // how far the camera has left the seat the thumb knows: 0 there, 1 right behind the boomerang
  ride.away = M => { const K = M.K, top = K.ride ? 1 : .16; return M.t >= K.back ? 0 : M.t > K.open ? top * (1 - io((M.t - K.open) / (K.back - K.open))) : top * io(cl(M.t / (K.ride ? K.drop : K.hit))); };
  ride.lens = (M, H) => (R0, px, py, pz, Q0, f, cy) => {
    const e = ride.away(M), K = M.K, w = ride.at(ride.where(M)), g = ride.g; R.patch.visible = e > .02; R.patch.material.uniforms.uAlpha.value = cl(e * 1.6); if (e <= 0) return R.aim(px, py, pz, Q0, f, cy);
    const near = M.t > K.hit ? out(cl((M.t - K.hit) / (K.open - K.hit))) * 1.5 : 0, back = 6.8 - near; EYE.set(w.x - g[0] * back + g[1] * 1.6, w.y + 5.6 - near * .7, -(w.d - g[1] * back) + g[0] * 1.6); TO.set(ride.lock.x, .95, -ride.lock.d); M4.lookAt(EYE, TO, UP); Q.setFromRotationMatrix(M4).multiply(roll);
    P.set(px, py, pz).lerp(EYE, e); Q.slerpQuaternions(Q0, Q, e); const f1 = H / 2 / Math.tan(.489), c1 = H * .5; R.aim(P.x, P.y, P.z, Q, f * Math.pow(f1 / f, e), cy + (c1 - cy) * e);
  };
  // sockets held, as the picture should show them: the sim has already let all three go
  ride.sockets = M => M.t < M.K.hit ? 2 : M.t < M.K.back ? 3 : 0;
  ride.moon = M => { const K = M.K; return M.t < K.hit ? .25 * ride.away(M) : 1.1 * (1 - io(cl((M.t - K.open) / (K.end - K.open)))); };
  ride.solid = (M, stamp) => { if (M.t < M.K.hit) { const w = ride.at(ride.where(M)); stamp(ride.kind, w, M.t); } };
  ride.flat = (M, flow, hands) => {
    const K = M.K, L = ride.lock; if (M.t > K.hit && M.t < K.back) { const u = (M.t - K.hit) / (K.back - K.hit), o = out(u), fade = 1 - io(cl((u - .55) / .45));
      for (let e = 0; e < 7; e++) flow.arc(L.x, .3 + e % 3 * .02, L.d, 1.2 + 4.6 * o, e / 7 * 6.283 + u * 1.4, .74, .34 * fade * (1 - .4 * u), 12 + e % 8, GOLD, LAMP, .8);
      for (let e = 0; e < 14; e++) { const a0 = e / 14 * 6.283, n = 6, lead = .7 + 5.2 * out(cl(u * 1.15 - (e % 3) * .06)), tail = Math.max(.7, lead - 2.4 * fade); if (lead - tail < .1) continue; for (let k = 0; k < n; k++) { const r = tail + (lead - tail) * k / (n - 1), a = a0 + r * .42; line[k * 3] = L.x + Math.cos(a) * r; line[k * 3 + 1] = .5 + .9 * Math.sin(cl(r / 6) * 3.1); line[k * 3 + 2] = L.d + Math.sin(a) * r; } flow.ribbon(line, n, .05, .26 * fade, e % 12, e % 3 ? GOLD : PALE, LAMP, .8); } }
    // the quick count: one landing ring after another lights under the thumbs
    if (M.t > K.back) { const u = (M.t - K.back) / (K.end - K.back); hands.forEach((h, i) => { const q = cl(u * 3.2 - i); if (q <= 0) return; for (let e = 0; e < 5; e++) flow.arc(h.x, .24, 0, 1.32 + .9 * (1 - out(q)), e / 5 * 6.283 + .3, 1.1 * out(q), .34, e, GOLD, LAMP, .8); }); }
  };
  ride.end = () => { R.patch.visible = false; ride.hide = new Set(); };
  return ride;
}
