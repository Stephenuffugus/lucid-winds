// The third lock, seen from behind the boomerang. The clock is moment.js; this only turns its time into a camera, a few strokes and light.
import { T } from './oil.js';
import { C, CUPS } from './paint.js';
import { RANGS } from './things.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), io = u => u * u * (3 - 2 * u), out = u => 1 - Math.pow(1 - u, 3), mixn = (a, b, u) => a + (b - a) * u, span = (t, a, b) => cl((t - a) / (b - a));
const GOLD = C('#ffd24a'), LAMP = C('#ffb52c'), PALE = C('#fff3cf'), INK = C('#0b1a48'), NIGHT = C('#1c3f8c'), WIND = C('#7fb8d8');
export function createRide(R) {
  const Q = new T.Quaternion(), E0 = new T.Euler(0, 0, 0, 'YXZ'), line = new Float32Array(42), PAINT = RANGS.map(k => k.map(C));
  const ride = { path: null, kind: 0, three: [], hide: new Set(), lock: null, end3: null };
  const cup = i => ({ x: ride.lock.x + CUPS[i][0], d: ride.lock.d + CUPS[i][1] });
  // The way it really flew in, from the marks its own wet paint left, and on into the empty cup. Too short, or it came round a
  // corner at the end: a straight run in.
  ride.begin = (sim, list, lock, hue) => {
    const last = list[list.length - 1], h = R.trail.get(last.id), p = []; ride.lock = lock; ride.kind = hue(last.id); ride.hide = new Set(list.map(r => r.id)); ride.t0 = sim.S.t;
    ride.three = list.map(r => { const q = R.at(r, sim, sim.S.t); return { id: r.id, kind: hue(r.id), x: q.x, y: q.y, d: q.d }; });
    if (h) for (let k = 1; k <= h.n; k++) { const i = (h.i + 64 - k) & 63; p.push([h.x[i], h.y[i], h.d[i]]); if (h.s[(h.i + 63) & 63] - h.s[i] > 9) break; }
    const far = p[p.length - 1], L = far && Math.hypot(far[0] - lock.x, far[2] - lock.d); if (!far || L < 6 || far[2] > lock.d - 4) { const s = far ? cl((far[0] - lock.x) * .3, -2.2, 2.2) : 1.2; p.length = 0; for (let k = 0; k <= 12; k++) { const u = k / 12; p.push([lock.x + s * u, .9 + Math.sin(u * 3.1416) * .5, lock.d - 9 * u]); } }
    p.reverse(); const c = cup(2); p.push([c.x, .85, c.d]); ride.path = p; const S = [0]; for (let i = 1; i < p.length; i++) S.push(S[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][2] - p[i - 1][2])); ride.S = S; for (const r of list) R.trail.delete(r.id);
  };
  ride.at = u => { const p = ride.path, S = ride.S, s = cl(u) * S[S.length - 1]; let i = 1; while (i < p.length - 1 && S[i] < s) i++; const q = cl((s - S[i - 1]) / Math.max(.001, S[i] - S[i - 1])), a = p[i - 1], b = p[i]; return { x: a[0] + (b[0] - a[0]) * q, y: a[1] + (b[1] - a[1]) * q, d: a[2] + (b[2] - a[2]) * q }; };
  // where along the way in it is: back out along its own path while the camera drops, then in, quicker and quicker
  ride.where = M => { const K = M.K; if (!K.ride) return cl(.55 + .45 * M.t / K.hit); return M.t < K.drop ? 1 - io(M.t / K.drop) : Math.pow(span(M.t, K.drop, K.hit), 1.5); };
  // how far the camera has left the seat the thumb knows: 0 there, 1 right behind the boomerang
  ride.away = M => { const K = M.K, top = K.ride ? 1 : .16; return M.t >= K.home ? 0 : M.t > K.open ? top * (1 - io(span(M.t, K.open, K.home))) : top * io(cl(M.t / (K.ride ? K.drop * 1.35 : K.hit))); };
  // Two things have to be in the picture: the boomerang in its lower part, the moon ahead of it. So the place is behind the
  // boomerang on the line to the moon, and the tilt is worked out from there, so that the moon stands at the height we ask for.
  ride.pose = (M, W, H, px, py, pz, tilt, f, cy) => {
    const e = ride.away(M), K = M.K, L = ride.lock, w = ride.at(ride.where(M)), up = H > W, late = span(M.t, K.hit, K.open), near = K.ride ? M.t < K.drop ? 0 : ride.where(M) : 1, E = 1 - Math.pow(1 - e, 2.4);
    let gx = L.x - w.x, gd = L.d + 3 - w.d; const l = Math.hypot(gx, gd) || 1; gx /= l; gd /= l;
    const n2 = near * near, back = (up ? 7.2 + 3.0 * n2 : 5.6 + 1.7 * n2) + (up ? 1.6 : .8) * io(late), high = (up ? 5.4 : 4.3) + 1.1 * n2 + 2.4 * io(late), side = up ? 0 : .9 * (1 - near);
    const f1 = H / 2 / Math.tan(.489), F = f * Math.pow(f1 / f, e), c1 = mixn(cy, H * .5, e), x = mixn(px, w.x - gx * back + gd * side, e), y = mixn(py, w.y + high, e), z = mixn(pz, -(w.d - gd * back - gx * side), e);
    // where the moon stands now, seen from the seat, and where we want it
    const seat = cy + f * Math.tan(Math.atan2(py - .5, L.d + pz) - tilt), want = mixn(seat, H * (K.ride ? mixn(.29, .47, near * n2) : .46), E), dx = L.x - x, dd = L.d + z, far = Math.hypot(dx, dd);
    return { x, y, z, f: F, cy: c1, yaw: Math.atan2(dx, dd) * E, pitch: Math.atan2(y - .5, far) - Math.atan((want - c1) / F), roll: -.05 * e * Math.sin(3.1416 * near), e };
  };
  ride.lens = (M, W, H) => (R0, px, py, pz, Q0, f, cy) => {
    const c = ride.pose(M, W, H, px, py, pz, -2 * Math.atan2(Q0.x, Q0.w), f, cy); R.patch.visible = c.e > .02; R.patch.material.uniforms.uAlpha.value = cl(c.e * 1.6); if (c.e <= 0) return R.aim(px, py, pz, Q0, f, cy);
    E0.set(-c.pitch, -c.yaw, c.roll); R.aim(c.x, c.y, c.z, Q.setFromEuler(E0), c.f, c.cy);
  };
  // cups that hold one, as the picture should show them: the sim has already let all three go
  ride.sockets = M => M.t < M.K.hit ? 2 : M.t < mixn(M.K.hit, M.K.open, .6) ? 3 : 0;
  ride.moon = M => { const K = M.K; return M.t < K.hit ? .25 * ride.away(M) : mixn(.45, .9, span(M.t, K.hit, K.open)) * (1 - io(span(M.t, K.open, K.end))); };
  // the quick count over the pads: pad i lights at the same moment its note sounds
  ride.lit = (M, i) => { const K = M.K, at = K.back + (K.end - K.back) * i / 3.2; return cl((M.t - at) / .16); };
  // what throws a shadow. Two sit in their cups; the third flies in and sits down beside them; they sink into the moon; out come three.
  ride.solid = (M, stamp, big) => {
    const K = M.K, t = M.t, sink = span(t, mixn(K.hit, K.open, .30), mixn(K.hit, K.open, .62)), n = ride.three.length;
    if (sink < 1) for (let i = 0; i < n; i++) { const mine = i === n - 1; if (mine && t < K.hit) { const w = ride.at(ride.where(M)); stamp(ride.kind, w, t * 15, 1.03); continue; } const c = cup(mine ? 2 : i % 2), q = io(sink), pop = mine ? 1 + .5 * Math.exp(-(t - K.hit) * 14) : 1; stamp(ride.three[i].kind, { x: mixn(c.x, ride.lock.x, q), y: .95 + .1 * pop - .5 * q, d: mixn(c.d, ride.lock.d, q) }, t * 3 + i * 2, .62 * pop * (1 - q) + .02); }
    const go = mixn(K.hit, K.open, .62); if (t > go) for (let i = 0; i < n; i++) { const o = ride.three[i], u = span(t, go + i * .03, K.home), a = Math.sin(3.1416 * Math.pow(u, .8)), s = n < 2 ? 0 : i / (n - 1) * 2 - 1, size = big(o); stamp(o.kind, { x: mixn(ride.lock.x, o.x, io(u)) + s * 1.55 * a, y: mixn(.8, o.y, u) + (2.2 + (s ? 0 : 1.0)) * a, d: mixn(ride.lock.d, o.d, io(u)) - (s ? 1.2 : -.4) * a }, ride.t0 * 16 + o.id - (K.end - t) * 16, mixn(.35, size, out(cl(u * 2.4)))); }
  };
  ride.flat = (M, flow, hands) => {
    const K = M.K, L = ride.lock, t = M.t, own = PAINT[ride.kind], ring = (x, y, d, q, w, c1, c2, g, turn = .3) => { for (let e = 0; e < 5; e++) flow.arc(x, y, d, q, e / 5 * 6.283 + turn, 1.04, w, e + 3, c1, c2, g); };
    if (t < K.hit) {
      // the empty cup calls: the same closing ring that says "it lands here" over a pad
      const c = cup(2), left = 1 - ride.where(M); ring(c.x, .66, c.d, .62 + 1.5 * (K.ride && t < K.drop ? .9 : left), .20, own[0], own[1], .5, t * 2); ring(c.x, .60, c.d, .50 + .05 * Math.sin(t * 24), .13, GOLD, LAMP, .9);
      // wet paint behind it on the way in; on the way back out the same strokes still hold it to the moon
      const u = ride.where(M), S = ride.S[ride.S.length - 1], out0 = K.ride && t < K.drop, long = (out0 ? 5.5 : 1 + 5 * out(span(t, K.drop, K.hit))) / S, n = 8;
      for (let b = -2; b <= 2; b++) { const a0 = out0 ? u + .06 : u - .05, a1 = out0 ? Math.min(1, u + long * (1 - .12 * Math.abs(b))) : Math.max(0, u - long * (1 - .14 * Math.abs(b))); if (Math.abs(a1 - a0) < .02) continue; for (let k = 0; k < n; k++) { const v = k / (n - 1), w = ride.at(a0 + (a1 - a0) * v); line[k * 3] = w.x + b * .24 * (1 - .55 * v); line[k * 3 + 1] = w.y - .22 + .01 * b; line[k * 3 + 2] = w.d; } flow.ribbon(line, n, .24, .06, (b + 2) * 2 + 1, b % 2 ? own[1] : own[0], b ? own[0] : own[2], .35); }
    }
    if (t > K.hit && t < K.end) {
      // it is in: three cups, three rings
      const b = span(t, K.hit, mixn(K.hit, K.open, .55)); if (b < 1) for (let i = 0; i < 3; i++) { const q = cl(b * 1.5 - i * .2), c = cup(i), k = PAINT[(ride.three[i === 2 ? ride.three.length - 1 : i] || ride.three[0]).kind]; if (q > 0 && q < 1) ring(c.x, .7, c.d, .55 + (i === 2 ? 1.7 : 1.0) * out(q), .30 * (1 - q), k[0], k[2], .8, i); }
      const u = span(t, mixn(K.hit, K.open, .30), mixn(K.open, K.home, .75)), o = out(u), fade = 1 - io(cl((u - .55) / .45)); if (u > 0 && fade > .01) {
        for (let e = 0; e < 7; e++) flow.arc(L.x, .3 + e % 3 * .02, L.d, 1.2 + 4.6 * o, e / 7 * 6.283 + u * 1.4, .74, .34 * fade * (1 - .4 * u), 12 + e % 8, GOLD, LAMP, .8);
        for (let e = 0; e < 14; e++) { const a0 = e / 14 * 6.283, n = 6, lead = .7 + 5.2 * out(cl(u * 1.15 - (e % 3) * .06)), tail = Math.max(.7, lead - 2.4 * fade); if (lead - tail < .1) continue; for (let k = 0; k < n; k++) { const r = tail + (lead - tail) * k / (n - 1), a = a0 + r * .42; line[k * 3] = L.x + Math.cos(a) * r; line[k * 3 + 1] = .5 + .9 * Math.sin(cl(r / 6) * 3.1); line[k * 3 + 2] = L.d + Math.sin(a) * r; } flow.ribbon(line, n, .05, .26 * fade, e % 12, e % 3 ? GOLD : PALE, LAMP, .8); } }
      // the moon opens like an eye: two lids of night blue draw apart over rings of lit paint and a dark middle, and shut again
      const g = out(span(t, mixn(K.hit, K.open, .34), mixn(K.open, K.home, .15))) * (1 - io(span(t, mixn(K.open, K.home, .4), K.home))), A = 2.35, h = 1.75 * g; if (g > .01) {
        const lid = x => h * (1 - x * x / (A * A)); for (let r = 0; r < 5; r++) { const q = [.34, .72, 1.08, 1.44, 1.80][r], n = 5 + r * 2, da = 6.283 / n; for (let e = 0; e < n; e++) { const a = e * da + (r % 2 ? -1 : 1) * t * 2.2 + r, mx = Math.cos(a + da / 2) * q, md = Math.abs(Math.sin(a + da / 2) * q); if (Math.abs(mx) > A * .92 || md > lid(mx) + .04) continue; const k = r < 1 ? [INK, INK, 0] : r < 2 ? [NIGHT, GOLD, .4] : e % 3 ? [GOLD, LAMP, .8] : [PALE, GOLD, .8]; flow.arc(L.x + (0), .70 + r * .012, L.d, q, a, da * 1.08, r < 1 ? .62 : .42, (e + r * 3) % 12, k[0], k[1], k[2]); } }
        for (const s of [1, -1]) for (const [off, w, c1, c2, gl] of [[.34, .46, NIGHT, INK, .05], [.14, .30, WIND, NIGHT, .15], [.0, .16, PALE, GOLD, .7]]) { const n = 12; for (let k = 0; k < n; k++) { const x = -A * 1.08 + 2.16 * A * k / (n - 1); line[k * 3] = L.x + x; line[k * 3 + 1] = .80 + (.4 - off) * .1; line[k * 3 + 2] = L.d + s * (Math.max(-.05, lid(x)) + off * Math.sqrt(g)); } flow.ribbon(line, n, w * .5 * g, w * g, off > .3 ? 2 : off > .1 ? 6 : 9, c1, c2, gl); }
      }
    }
    // one stroke of lamp paint runs from the moon to each pad, and the pad lights as it arrives
    hands.forEach((p, i) => { const q = ride.lit(M, i), at = K.back + (K.end - K.back) * i / 3.2, l = K.ride ? .24 : .16, lead = io(span(t, at - l, at + .02)), tail = io(span(t, at - l * .45, at + .15)); if (lead - tail > .02) for (let b = 0; b < 2; b++) { const n = 9; for (let k = 0; k < n; k++) { const v = tail + (lead - tail) * k / (n - 1), bow = Math.sin(v * 3.1416); line[k * 3] = mixn(L.x, p.x, v) + bow * (i - 1) * .9 + (b - .5) * .3; line[k * 3 + 1] = .5 + 1.2 * bow; line[k * 3 + 2] = mixn(L.d - 1, 0, v); } flow.ribbon(line, n, .08, .42, 2 + i * 3 + b, b ? GOLD : PALE, LAMP, .9); }
      if (q > 0) for (let e = 0; e < 5; e++) flow.arc(p.x, .24, 0, 1.32 + .9 * (1 - out(q)), e / 5 * 6.283 + .3, 1.1 * out(q), .34, e, GOLD, LAMP, .8); });
  };
  ride.end = () => { R.patch.visible = false; ride.hide = new Set(); };
  return ride;
}
