// The painted room. It only ever reads the game: where things are comes in, a picture goes out.
import { T, DEV, shared, canvasMat, strokeMat } from './oil.js';
import { Heap, C, mix, sm, star, post, sheaf, wall, fence, mill, boat, gate, cottage, moon, wind, lampStar, whirl, flower, core, LONG, MID, DRY, reseed } from './paint.js';
import { land, outline, rim, country, rang, loot, key, bird, block, bomb, halo, wanted, RANGS } from './things.js';
import { Flow, pack, geoOf } from './flow.js';
import { createRide } from './ride.js';
import { Pace } from './pace.js';

const ART = new URL('./art/', import.meta.url).href, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), hex = new Map(), col = c => { let v = hex.get(c); if (!v) hex.set(c, v = C(c)); return v; };
// What flies off a bounce takes the colour of the thing hit, and never the colour of a boomerang: thrown out of a mint cloud, the mint one was lost.
const CHIP = { '#ff8b7a': '#b7a67c', '#ff9f43': '#a4822f', '#4fe0c2': '#3f78b0', '#cfd3da': '#37845c', '#fff': '#9fcbd0', '#8ee08a': '#2f62ab', '#ff7ac0': '#c9b98c' };
const GOLD = col('#ffd24a'), LAMP2 = col('#ffb52c'), CREAM = col('#fff3cf'), RED = col('#ff5426'), DARK = col('#0a1440'), BONE = col('#efe0b8');
const longT = i => i % 12, midT = i => 12 + (i % 8), dabT = i => 20 + (i % 8), dryT = i => 28 + (i % 4), dice = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };

async function pictures(gl) {
  const max = Math.min(4, gl.capabilities.getMaxAnisotropy());
  const one = async n => { const im = new Image(); im.src = ART + n + '.webp'; await im.decode(); const t = new T.Texture(im); t.colorSpace = T.NoColorSpace; t.anisotropy = max; t.needsUpdate = true; t.name = n; return t; };
  const names = ['ground-c', 'ground-n', 'ground-t', 'ground-d', 'world-c', 'world-n', 'world-t', 'world-d', 'lock-c', 'lock-n', 'strokes-c', 'strokes-n'], got = await Promise.all(names.map(one)); return Object.fromEntries(names.map((n, i) => [n, got[i]]));
}
// When the brush reaches a place of the country: read once from the same picture the canvas itself uses.
function clock(tex) { const im = tex.image, c = document.createElement('canvas'), w = c.width = im.width, h = c.height = im.height, g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, w, h).data; return (x, d) => { const u = clamp((x + 48) / 96), v = clamp((d + 12) / 96); return Math.min(.985, D[(Math.min(h - 1, Math.floor((1 - v) * h)) * w + Math.min(w - 1, Math.floor(u * w))) * 4] / 255); }; }
function sheet() {
  const X = [], Y = []; for (const x of [48, 42, 36, 31, 27.5]) X.push(-x); for (let x = -25; x < -7; x++) X.push(x); X.push(-7, -6.5, -5.6, -3, 0, 3, 5.6, 6.5, 7); for (let x = 8; x <= 25; x++) X.push(x); X.push(27.5, 31, 36, 42, 48);
  for (let v = -12; v < 34; v++) Y.push(v); for (let v = 34; v < 62; v += 1.5) Y.push(v); Y.push(63, 67, 72, 78, 84);
  const p = [], u = [], ix = [], n = X.length; Y.forEach((v, j) => X.forEach((x, i) => { p.push(...land(x, v)); u.push((x + 48) / 96, (v + 12) / 96); if (i && j) { const a = j * n + i; ix.push(a - n - 1, a - n, a - 1, a - 1, a - n, a); } }));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
function slab() { const R = outline(), p = [0, 0, -15], n = [0, 1, 0], ix = []; R.forEach(([x, d], i) => { p.push(x, 0, -d); n.push(0, 1, 0); if (i) ix.push(0, i + 1, i); }); ix.push(0, 1, R.length); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); return g; }

// One table, built of strokes. Every device is a number the paint shader moves about by itself.
function floorOf(CB, devs) {
  reseed(7); const B = new Heap(), id = new Map(); let n = 0;
  for (const o of devs) {
    const i = ++n; if (i >= DEV) break; id.set(o.id, i); let D = o; if (o.kind === 'target') D = { ...o, a: o.h ? [o.x, o.d - o.h / 2] : [o.x - o.w / 2, o.d], b: o.h ? [o.x, o.d + o.h / 2] : [o.x + o.w / 2, o.d] }; B.as(i);
    if (o.kind === 'bumper') star(B, D, o.x < 0 ? 1 : -1); else if (o.kind === 'post') post(B); else if (o.kind === 'sling') sheaf(B, D); else if (o.kind === 'wall') wall(B, D); else if (o.kind === 'target') fence(B, D); else if (o.kind === 'mill') mill(B, D); else if (o.kind === 'mover') boat(B, D); else if (o.kind === 'gate') gate(B, D); else if (o.kind === 'door') cottage(B, [0, 0, -.35], 1.5, 2, 1.05); else if (o.kind === 'lock') { moon(B, D); halo(B, D, i); } else if (o.kind === 'ramp') wind(B, D); else if (o.kind === 'star') lampStar(B, D); else if (o.kind === 'vortex') whirl(B, o.r, 1); else if (o.kind === 'portal') whirl(B, o.r, 0);
    if (!['door', 'bumper', 'target', 'post', 'wall'].includes(o.kind)) wanted(B, i, (o.r || o.len || o.w / 2 || .6) + .35); B.as(0).wet(0);
  }
  return { geo: geoOf(B), id, spin: new Float32Array(DEV) };
}

export async function createRoom({ canvas, CB, fail }) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); gl.toneMapping = T.NoToneMapping; gl.outputColorSpace = T.LinearSRGBColorSpace; gl.info.autoReset = false; gl.sortObjects = false; gl.setClearColor('#0b1230', 1);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); fail && fail(); });
  const X = await pictures(gl), late = clock(X['world-t']), U = shared(), S3 = new T.Scene(), dark = new T.Scene(), far = new T.Scene(), eye = new T.PerspectiveCamera(), flat = new T.Camera(); S3.matrixWorldAutoUpdate = dark.matrixWorldAutoUpdate = far.matrixWorldAutoUpdate = false; eye.matrixAutoUpdate = true;
  const target = (w, h) => new T.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: false }), shT = target(512, 1152), shW = target(1024, 1024); U.uSh.value = shT.texture; U.uShW.value = shW.texture;
  const strokes = { c: X['strokes-c'], n: X['strokes-n'] }, mesh = (g, m, to = S3) => { const o = new T.Mesh(g, m); o.frustumCulled = false; to.add(o); return o; };
  const paint = (g, to = dark) => { const m = strokeMat(U, strokes); const o = mesh(g, m); o.dark = mesh(g, m.userData.dark, to); o.A = m.userData.own.uA.value; o.B = m.userData.own.uB.value; o.SH = m.userData.own.uSH; return o; };
  // what flies
  const flow = new Flow(), air = paint(flow.geo); air.dark.geometry = flow.dark; for (const m of [air.material, air.dark.material]) m.defaultAttributeValues = { k: [0, 0, 0, 0], t: [0] }; air.dark.material.uniforms.uDrop.value = 1;
  const M = { rang: RANGS.map((_, i) => pack(B => rang(B, i, 1))), loot: pack(loot), key: pack(key), bomb: pack(bomb), block: [pack(B => block(B, 0)), pack(B => block(B, 1))], bird: Object.fromEntries(['drone', 'weaver', 'dart', 'brute', 'bird'].map(k => [k, pack(B => bird(B, k))])) };
  // three flowers and, when there is one, the storm
  const P = new Heap(); reseed(19); for (let i = 1; i < 4; i++) flower(P.as(i)); core(P.as(4), 1.3); P.as(0); const pads = paint(geoOf(P));
  const none = new T.BufferGeometry(), now = paint(none), old = paint(none), made = new Map(); old.visible = old.dark.visible = false;
  const F = new Heap(); reseed(5); rim(F, late); country(F, late); const still = paint(geoOf(F), far); still.dark.material.uniforms.uBox.value.set(-26, -8, 52, 52);
  const seam = new T.Vector2(-9, 32), table = mesh(slab(), canvasMat(U, { c: X['ground-c'], n: X['ground-n'], t: X['ground-t'], d: X['ground-d'] }, { table: 1, seam, dim: .78 }));
  const pg = new T.PlaneGeometry(7.9, 9.9); pg.rotateX(-Math.PI / 2); pg.translate(0, .012, -27); const patch = mesh(pg, canvasMat(U, { c: X['lock-c'], n: X['lock-n'], t: X['ground-t'], d: X['ground-d'] }, { patch: 1, seam, dim: .78 })); patch.visible = false;
  mesh(sheet(), canvasMat(U, { c: X['world-c'], n: X['world-n'], t: X['world-t'], d: X['world-d'] }, { back: 1, dim: .9 }));

  let W = 1, H = 1, cam = null, clk = 0, share = -1, sharedAt = -9, wetF = 0, lastFloor = null, lastRun = null, calls = 0, tris = 0; const trail = new Map(), Q = new Float32Array(60), pool = { a: 0, x: 0, d: 0 };
  const R = { gl, U, seam, patch, eye, ride: null, trauma: 0, fine: () => Math.pow(.92, R.pace.q), pace: new Pace(), uPaint: () => share, want: null, stats: () => ({ calls, tris }) };
  R.size = (w, h, ratio, c) => { W = w; H = h; cam = c; gl.setPixelRatio(ratio); gl.setSize(w, h, false); };
  R.aim = (px, py, pz, q, f, cy) => { const n = .5; eye.position.set(px, py, pz); eye.quaternion.copy(q); eye.updateMatrixWorld(true); eye.projectionMatrix.makePerspective(-W / 2 / f * n, W / 2 / f * n, cy / f * n, (cy - H) / f * n, n, 260); eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert(); U.uEye.value.set(px, py, pz); };
  const E0 = new T.Euler(), Q0 = new T.Quaternion(), Q1 = new T.Quaternion();
  const build = T0 => { let f = made.get(T0); if (!f) made.set(T0, f = floorOf(CB, T0)); return f; };

  function floor(o, devs, v, t, dt, SH, len, was) {
    const f = build(devs), sim = v.sim, S = sim.S; o.geometry = o.dark.geometry = f.geo; o.SH.value = SH;
    for (const D of devs) {
      const i = f.id.get(D.id); if (!i) continue; const s = was ? null : S.dev[D.id], hit = s && t >= s.at ? Math.exp(-(t - s.at) * 7) : 0; let x = D.x, d = D.d, a = 0, k = 1, st = 0, y = 0, want = !was && sim.wants(D) ? 1 : 0;
      if (D.kind === 'mill') { const e = CB.ends(D, t); a = Math.atan2(e[3] - e[1], e[2] - e[0]); } else if (D.kind === 'mover') x = sim.devX(D, t); else if (D.kind === 'lock') st = was ? 0 : v.moment ? R.ride.sockets(v.moment) : S.locks.length; else if (D.kind === 'star') { st = s && s.on ? 1 : 0; a = clk * .8; } else if (D.kind === 'target') { st = s && s.down ? 1 : 0; } else if (D.kind === 'door') { const G = was ? { done: 1 } : S.doors[D.n] || {}; st = G.done ? 1 : 0; want = 0; } else if (D.kind === 'vortex' || D.kind === 'portal') { f.spin[i] += dt * (hit > .08 ? 14 : 4) * (D.kind === 'portal' ? 1.4 : 1); a = f.spin[i]; } else if (D.kind === 'bumper') { f.spin[i] += dt * (.5 + 9 * hit); a = f.spin[i]; k = 1 + .30 * hit; }
      const e = d + SH; if (SH) { k *= Math.min(sm(32.6, 31.2, e), sm(-1.4, -.4, e)); if (Math.abs(x) > 2.2 && e > 27.7) k *= sm(-.2, .6, 4.4 - Math.hypot(Math.abs(x) - 2.2, e - 27.7)); }
      o.A[i].set(x, d, a, k); o.B[i].set(hit, want, st, y);
    }
  }
  const at = (r, sim, t) => sim.posOf(r, t), K = CB.TUNING;
  function trailOf(r, p, t) { let h = trail.get(r.id); if (!h) trail.set(r.id, h = { n: 0, i: 0, x: new Float32Array(64), y: new Float32Array(64), d: new Float32Array(64), t: new Float32Array(64), s: new Float32Array(64) }); const j = (h.i + 63) & 63; let step = h.n ? Math.hypot(p.x - h.x[j], p.d - h.d[j]) : 0; if (h.n && (step > 1.9 || t < h.t[j] - .001)) { h.n = 0; step = 0; } if (h.n && step < .10) return h; h.x[h.i] = p.x; h.y[h.i] = p.y; h.d[h.i] = p.d; h.t[h.i] = t; h.s[h.i] = h.n ? h.s[j] + step : 0; h.i = (h.i + 1) & 63; h.n = Math.min(64, h.n + 1); return h; }
  // Wet paint left in the air: seven strands, each cut into strokes that stay where they were laid.
  function wake(h, kind, t, life = .46) {
    if (h.n < 3) return; const last = (h.i + 63) & 63, first = (h.i + 64 - h.n) & 63, head = h.s[last], c = RANGS[kind].map(col), find = s => { let a = last, g = 0; while (g < h.n - 2) { const b = (a + 63) & 63; if (h.s[b] <= s) return [b, a]; a = b; g++; } return [first, (first + 1) & 63]; };
    for (let b = -3; b <= 3; b++) { const off = ((b + 3) * .73) % 1.6, k1 = Math.floor((head - .3 - off) / 1.6); for (let k = k1; k > k1 - 9; k--) { const s0 = Math.max(off + k * 1.6, h.s[first]), s1 = Math.min(off + k * 1.6 + 1.42, head - .35 - Math.abs(b) * .10); if (s1 - s0 < .25) continue; const [m0] = find((s0 + s1) / 2), age = clamp((t - h.t[m0]) / life); if (age >= 1) break; const n = 4, spread = b * .092 * (1.15 - .95 * age);
        for (let e = 0; e < n; e++) { const s = s0 + (s1 - s0) * e / (n - 1), [i, j] = find(s), u = clamp((s - h.s[i]) / Math.max(.001, h.s[j] - h.s[i])); const dx = h.x[j] - h.x[i], dd = h.d[j] - h.d[i], l = Math.hypot(dx, dd) || 1; Q[e * 3] = h.x[i] + dx * u - dd / l * spread; Q[e * 3 + 1] = h.y[i] + (h.y[j] - h.y[i]) * u - .25 + .012 * (b + 3); Q[e * 3 + 2] = h.d[i] + dd * u + dx / l * spread; }
        const w = .20 * (1 - .80 * age), q = dice(k, b); flow.ribbon(Q, n, w * .85, w, age > .55 ? dryT(k + b + 40) : longT(Math.floor(q * 12)), c[q < .45 ? 0 : q < .8 ? 1 : 2], c[q < .6 ? 1 : 0], .30 * (1 - age)); } }
  }
  // never smaller on the glass than a thumb can follow
  const big = p => Math.max(1.12, 15.5 / (cam.f / Math.max(4, (p.d + cam.z0) * cam.cp + (cam.h - p.y) * cam.sp))) * .95;
  function flying(v, t, dt) {
    const sim = v.sim, S = sim.S; flow.reset(); const ups = [];
    for (const r of S.rangs) { if (v.moment && R.ride.hide.has(r.id)) continue; const kind = v.hue(r.id), p = at(r, sim, t), inAir = r.state === 'air'; ups.push([r, kind, p, inAir]); const spin = t * (inAir ? 16 : 2) + r.id, s = big(p) * (v.moment ? 1 - 1.1 * R.ride.away(v.moment) : 1); if (s < .06) continue; flow.stamp(M.rang[kind], p.x, p.y + (inAir ? 0 : .55), p.d, spin, s, 0, inAir ? .22 : .05, null, 0, inAir ? .22 : .30); if (r.key) flow.stamp(M.key, p.x, p.y + .5, p.d, 0, .7); }
    if (S.blocks) for (const b of S.blocks) { const h = t >= b.at ? Math.exp(-(t - b.at) * 9) : 0, hot = b.d < 5 ? .45 + .25 * Math.sin(clk * 9) : 0; flow.stamp(M.block[b.hp > 1 ? 1 : 0], b.x, 0, b.d, 0, 1 + .18 * h, 0, 0, h > .1 ? CREAM : RED, Math.max(h * .8, hot), h * .7 + hot * .3); }
    if (S.bugs) for (const b of S.bugs) { if (b.d > S.table.length + .6) continue; const h = t >= b.at ? Math.exp(-(t - b.at) * 9) : 0, hot = b.d < 5 && b.kind !== 'bird' ? .4 + .2 * Math.sin(clk * 9) : 0; flow.stamp(M.bird[b.kind] || M.bird.drone, b.x, .5 + .12 * Math.sin(clk * 5 + b.d), b.d, .12 * Math.sin(clk * 3 + b.x), 1.15 + .3 * h, 0, .1 * Math.sin(clk * 4 + b.x * 3), h > .1 ? CREAM : RED, Math.max(h * .8, hot), h * .6, .55 + .75 * Math.sin(clk * 17 + b.x * 5)); }
    if (S.loot) for (const L of S.loot) { const u = clamp((t - L.t) / .35), left = K.lootLife ? L.t + K.lootLife - t : 9; if (left < 2.5 && Math.sin(t * 16) < -.2) continue; flow.stamp(M.loot, L.fx + (L.x - L.fx) * u, .4 + Math.sin(u * 3.1) * 1.5, L.fd + (L.d - L.fd) * u, clk * 1.5 + L.x, 1.1, 0, 0, null, 0, .3); }
    if (S.key) flow.stamp(M.key, S.key.x, .5, S.key.d, .3 * Math.sin(clk * 2), 1.3, 0, 0, null, 0, .4);
    if (S.shots) for (const o of S.shots) flow.stamp(M.bird.dart, o.x, .7, o.d, 0, 1.1, 0, 0, RED, .5, .3);
    for (const r of S.rangs) if (r.bomb && r.state === 'air' && r.f) { const p = at(r, sim, t); flow.stamp(M.bomb, p.x, p.y + .5, p.d, clk * 3, .8); }
    if (v.moment) R.ride.solid(v.moment, (kind, p, spin, s) => flow.stamp(M.rang[kind], p.x, p.y, p.d, spin, s, 0, .22, null, 0, .3), big);
    flow.split();
    // from here on it lies flat
    for (const [r, kind, p, inAir] of ups) { const c = RANGS[kind].map(col); if (!inAir) { trail.delete(r.id); continue; } const h = trailOf(r, p, t); wake(h, kind, t);
      if (!r.f || r.loose) continue; const left = r.f.arrive - t, pad = S.hands[r.f.hand]; if (left < -.1 || !pad) continue; if (left < .95) { const q = 1.32 + Math.max(0, left) * 2.4, w = .24 + .10 * (1 - clamp(left / .95)), cc = r.bomb ? [RED, DARK] : [c[0], c[1]]; for (let e = 0; e < 5; e++) flow.arc(pad.x, .22, 0, q, e / 5 * 6.283 + .3, 1.04, w, longT(e + 3), cc[0], cc[1], .35); if (r.bomb) for (const e of [.785, -.785]) flow.dab(pad.x, .4, 0, e, 2.4, .3, midT(3), RED, RED, .4); }
      for (let k = 1; k < 15; k++) { const q = r.f.arrive - k * .075; if (q < t + .10) break; const a = at(r, sim, q), b = at(r, sim, q - .02); flow.dab(a.x, .14, a.d, Math.atan2(a.d - b.d, a.x - b.x), .34, .15, dabT(k), c[0], c[1], .30); } }
    for (let i = 0; i < S.hands.length; i++) { const h = S.hands[i]; if (!h.held && h.held !== 0) continue; const r = S.rangs.find(q => q.state === 'held' && q.hand === i); if (!r || !h.fuse) continue; const u = clamp((t - h.since) / K.hold); if (u < .4) continue; const n = 12, full = (1 - u) / .6 * n; for (let e = 0; e < full; e++) flow.arc(h.x, .5, 0, 1.62, 1.57 + e / n * 6.283, .40, .22, midT(e), mix(GOLD, RED, clamp((u - .4) * 2)), RED, .5, 3); }
    for (const o of v.arrows) { const h = S.hands[o.h], u = o.t / .35, L = 1.2 + 3 * o.p, sa = Math.sin(o.a), ca = Math.cos(o.a); for (let b = -1; b <= 1; b++) { const g = 5; for (let e = 0; e < g; e++) { const q = .9 + (L - .9 - Math.abs(b) * .5) * (u * .35 + (1 - u * .35) * e / (g - 1)); Q[e * 3] = h.x + sa * q + ca * b * .24; Q[e * 3 + 1] = .5; Q[e * 3 + 2] = ca * q - sa * b * .24; } flow.ribbon(Q, g, .32 * (1 - u), .16 * (1 - u), longT(b + 5), CREAM, BONE, .5); } }
    for (const o of v.bits) { const u = 1 - o.a / o.l, c = col(CHIP[o.c] || o.c); flow.dab(o.x, .9 + o.a * 1.2 - o.a * o.a * 3, o.d, Math.atan2(o.vd, o.vx || .001), .30 + .34 * u, .10 + .15 * u, dabT(Math.floor(o.l * 97)), c, c, .5 * u); }
    if (S.shots) for (const o of S.shots) { const h = S.hands[o.h]; for (let k = 1; k < 8; k++) { const u = k / 8; flow.dab(o.x + (h.x - o.x) * u, .16, o.d * (1 - u), Math.atan2(-o.d, h.x - o.x), .4, .16, dabT(k), RED, RED, .3); } }
    if (S.beam && !S.rise) { const b = S.beam; for (let k = 0; k < 9; k++) { const x = -5.6 + k * 1.4 + .3 * Math.sin(clk * 7 + k); flow.dab(x, .35, b.d + .05 * Math.sin(clk * 13 + k * 2), 0, b.on ? 1.9 : .5, b.on ? .34 : .12, b.on ? longT(k) : dabT(k), RED, b.on ? CREAM : DARK, b.on ? .8 : .1); } }
    if (S.mode === 'climb' && !S.rise) for (let k = 0; k < 9; k++) flow.dab(-5.7 + k * 1.42, .1, 1.6, 0, .9, .14, dryT(k), RED, RED, .15);
    if (S.boss && !S.rise) { const b = S.boss, n = 18, q = Math.ceil(clamp(b.hp / b.max) * n); for (let e = 0; e < q; e++) flow.arc(b.x, .25, b.d, b.r + .85, 1.57 + e / n * 6.283, .27, .26, midT(e), RED, LAMP2, .4, 3); }
    if (S.key) { const q = 1 + .15 * Math.sin(clk * 8); for (let e = 0; e < 5; e++) flow.arc(S.key.x, .12, S.key.d, q, e / 5 * 6.283 + clk, 1, .2, midT(e), GOLD, LAMP2, .5); }
    if (v.moment) R.ride.flat(v.moment, flow, S.hands); flow.done();
  }
  R.draw = (t, dt, v) => {
    const sim = v.sim, S = sim.S, D = S.table, len = D.length; clk += dt || v.rt || 0; U.uTime.value = clk % 1000; gl.info.reset();
    // the picture paints itself: a little more for each floor won, a fresh canvas for each new machine
    const many = S.floors ? S.floors.length : 1, goal = v.paint ?? (many > 1 ? .58 + .48 * clamp((S.floor || 0) / (many - 1)) : 1.06), run = v.sim; if (run !== lastRun) { lastRun = run; share = Math.min(goal, share < 0 ? goal : .30); trail.clear(); sharedAt = -9; } if (share < goal) { share = Math.min(goal, share + Math.max(.02, (goal - share) * 1.6) * Math.min(.05, dt || v.rt || 0)); wetF = Math.min(1, wetF + .08); } else { share = goal; wetF = Math.max(0, wetF - (dt || 0) * .8); } U.uPaint.value = share; U.uWetF.value = wetF;
    const rise = S.rise ? clamp((t - S.rise.t0) / S.rise.dur) : 1, ez = rise * rise * (3 - 2 * rise); old.visible = old.dark.visible = !!S.rise; if (S.rise) floor(old, S.prev.devices, v, t, dt, -len * ez, len, 1); floor(now, D.devices, v, t, dt, S.rise ? len * (1 - ez) : 0, len, 0); seam.set(S.rise ? len * (1 - ez) : -9, len);
    S.hands.forEach((h, i) => { const f = Math.max(v.flash[i] || 0, v.moment ? 1.2 * R.ride.lit(v.moment, i) : 0); pads.A[i + 1].set(h.x, 0, .12 * Math.sin(clk * .7 + i), 1 + .14 * f + (h.on ? .05 : 0)); pads.B[i + 1].set(f * .25, 0, h.on || h.held ? 1 : 0, 0); }); for (let i = S.hands.length; i < 3; i++) pads.A[i + 1].set(0, 0, 0, 0);
    if (S.boss) { const b = S.boss, h = t >= b.at ? Math.exp(-(t - b.at) * 8) : 0; pads.A[4].set(b.x, b.d + (S.rise ? len * (1 - ez) : 0), clk * 1.1, b.r / 1.3 * (1 + .12 * h)); pads.B[4].set(h, 0, 0, 0); } else pads.A[4].set(0, 0, 0, 0);
    flying(v, t, dt);
    const glow = v.moment ? R.ride.moon(v.moment) : 0;
    // the lamps: the moon, a flower under a thumb, the last thing struck
    const L = D.devices.find(q => q.kind === 'lock'), pt = U.uPt.value, w = L && sim.wants(L); if (L) pt[0].set(L.x, -(L.d + now.SH.value), (w ? .85 + .25 * Math.sin(clk * 6) : .42) + .22 * S.locks.length + glow, 6.5 + glow * 5); else pt[0].z = 0; S.hands.forEach((h, i) => pt[i + 1].set(h.x, 0, (h.on ? .42 : 0) + Math.max(v.flash[i] || 0, v.moment ? R.ride.lit(v.moment, i) : 0) * .8, 4.6)); let best = null, bt = -9; for (const q of D.devices) { const s = S.dev[q.id]; if (s && s.at > bt && s.at <= t && q.kind !== 'post' && q.kind !== 'wall') { bt = s.at; best = q; } } if (best) pt[4].set(best.x, -best.d, .9 * Math.exp(-(t - bt) * 6), 4); else pt[4].z = 0;
    U.uMood.value.set(1, 1, clamp(Math.min(1, (S.heat || 0) / 12) * .22 + Math.max(0, v.boomT || 0) * .6 + (v.hurtT > 0 ? .18 : 0)), 1);
    // the camera: exactly the one the thumb learned, plus a short shiver
    const a = Math.atan2(cam.sp, cam.cp); E0.set(-a, 0, 0); Q0.setFromEuler(E0); let px = 0, py = cam.h, pz = cam.z0, f = cam.f, cy = cam.cy; R.trauma = Math.max(0, R.trauma - (dt || v.rt || 0) * 1.4); if (R.trauma > 0) { const s = R.trauma * R.trauma * .5, q = clk * 30; px += s * Math.sin(q * 1.7); pz += s * .7 * Math.sin(q * 2.3); } if (v.moment) R.ride.lens(v.moment, W, H)(R, px, py, pz, Q0, f, cy); else { patch.visible = false; R.aim(px, py, pz, Q0, f, cy); }
    if (Math.abs(share - sharedAt) > .006 || (share === goal && sharedAt !== goal)) { sharedAt = share; gl.setRenderTarget(shW); gl.setClearColor('#ffffff', 1); gl.clear(); gl.render(far, flat); } gl.setRenderTarget(shT); gl.setClearColor('#ffffff', 1); gl.render(dark, flat); gl.setRenderTarget(null); gl.setClearColor('#0b1230', 1); gl.render(S3, eye); calls = gl.info.render.calls; tris = gl.info.render.triangles;
  };
  // Everything the first minute needs is made and warmed now, so nothing stops for breath in play.
  R.warm = list => { for (const D of list) build(D.devices); }; R.M = M; R.trail = trail; R.at = at; R.flow = flow; R.ride = createRide(R); return R;
}
