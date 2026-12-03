// The window in 3D (docs/ART.md, renderer R1). It reads the simulation and the animation state and draws; it changes nothing.
// A canvas of its own sits under the 2D canvas, which leaves the window's part of the screen clear when this is on.
import { VERT, FRAG, CAM } from './shader.js';
import { U } from '../sim/fixed.js';
import { moodOf } from '../sim/guests.js';

const FORM = { Tuber: 1, Fish: 2, Plant: 3, Walker: 3, Egg: 5, Bone: 6 };
const FIXT = { 'Potato Vine': 10, Nest: 11, 'Rib Fence': 12, Tree: 13, 'Lantern Fish': 14 };
const BECOME_MS = 950, MAXM = 24;
const wx = (x) => (x / U - 3.5) * 8, wz = (z) => z / U * 8;

export function makeWindow3D(root, before) {
  const cv = document.createElement('canvas');
  cv.id = 'w';
  cv.style.cssText = 'position:absolute;left:0;top:0;display:block;pointer-events:none';
  root.insertBefore(cv, before);
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) { cv.remove(); return null; }
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(s)); return s; };
  let pr;
  try {
    pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(pr));
  } catch (e) { console.error(String(e.message || e)); window.__imagoShaderError = String(e.message || e); cv.remove(); return null; }
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(pr, n);
  const UN = { res: u('uRes'), time: u('uTime'), phase: u('uPhase'), cellA: u('uCellA'), cellB: u('uCellB'), movA: u('uMovA'), movB: u('uMovB'), movC: u('uMovC'), movN: u('uMovN'), ring: u('uRing'), aim: u('uAim'), vp: u('uVP'), port: u('uPort'), port2: u('uPort2'), light: u('uLight'), hand: u('uHand') };
  const cellA = new Float32Array(56 * 4), cellB = new Float32Array(56 * 4);
  const movA = new Float32Array(MAXM * 4), movB = new Float32Array(MAXM * 4), movC = new Float32Array(MAXM * 4), ring = new Float32Array(16), light = new Float32Array(24);
  const dbg = { lights: null, hand: null, moths: null, cells: null, husks: null }; // set by hand for stills: lights [[x,z,shape,strength]], hand [x,z,along,strength], moths [[x,z,carried,solid]]
  const becoming = new Map();   // thing id -> { from: form code, t0 }
  const heading = new Map();    // thing id -> yaw, kept while it stands still
  const born = new Map();       // thing id -> when it was laid or made: it swells into being, it never pops
  const seenHome = new Set();   // Things that have had their close shot at the glass
  let shot = null;              // { id, t0 } while a close shot is showing
  const SHOT_MS = 3600;
  // ?q=0.5 fixes the sharpness (for stills and tests); without it the window adjusts itself to stay smooth
  const fixed = +(new URLSearchParams(location.search).get('q') || 0);
  const holdShot = +(new URLSearchParams(location.search).get('shot') || 0);
  let scale = fixed || 0.55, cssW = 0, cssH = 0, slow = 0, fast = 0, lastT = 0, frames = 0, crawl = 0, off = false;

  // The Spare Room keeps a drawer in its belly: pulled out while it is empty (.25), pushed home once it holds someone (.4)
  // at the glass a Fish and a Plant stand side on (their eye is on the near flank, and end on they read as a streak); the rest look straight in, leaning a little to the middle
  const three = (body, order) => { const f = Math.floor(body + 0.01); return f === 2 || f === 3 ? -Math.PI / 2 + 0.3 : -0.12 * order; };
  const door = (t) => (t.variant === 'The Spare Room' ? (t.pay && t.pay.length ? 0.4 : 0.25) : 0);
  const watch = (t) => (t.fam === 'Tuber' && t.variant === 'Watcher' ? 0.7 : 0); // the Watcher: a potato with all its eyes open
  const formOf = (t) => (t.fix && FIXT[t.fix.kind]) || (FORM[t.fam] || 1) + door(t) + watch(t);
  // a Thing on legs wears the body of what it was before it had them
  function bodyOf(t) {
    if (t.fam !== 'Walker') return (FORM[t.fam] || 1) + door(t) + watch(t);
    for (let i = t.lineage.length - 1; i >= 0; i--) { const f = t.lineage[i][0] || t.lineage[i]; if (f !== 'Walker' && FORM[f]) return FORM[f] + door(t); }
    return 3 + door(t);
  }
  // everything out there is big: a potato the size of a house
  const BIG = 1.3;
  const sizeOf = (t) => (t.fix && t.fix.kind === 'Rib Fence' ? 1 : BIG * Math.min(1.08, 1 + 0.03 * ((t.gen || 1) - 1)));
  const seedOf = (t) => ((t.mark | 0) % 12 + 0.5) / 12;

  const hands = []; // yesterday's hands reaching in: { cell, at (the tick its throw falls), rehearsal, roof, night }
  let fedAt = 0; // the newest clock a tick handed us: a frame's own clock can run behind it, and must never draw the past
  function feed(S, events, now) {
    if (now > fedAt) fedAt = now;
    for (const e of events) {
      if (e.t === 'lay' && e.thing) born.set(e.thing, now);
      if (e.t === 'hand') { hands.push({ cell: e.cell, at: e.at, rehearsal: !!e.rehearsal, roof: !!e.roof, night: S.night }); if (hands.length > 8) hands.shift(); }
      if (e.t !== 'become') continue;
      const from = FIXT[e.from] || FORM[e.from];
      if (from) becoming.set(e.id, { from, t0: now });
    }
  }
  function resize(L) {
    cssW = L.W; cssH = Math.round(L.sy - L.sill / 2);
    cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px';
  }
  // world point -> css pixel in the window (the same camera as the shader)
  function project(x, y, z) {
    const c = Math.cos(CAM.pitch), s = Math.sin(CAM.pitch);
    const dx = x - CAM.ro[0], dy = y - CAM.ro[1], dz = z - CAM.ro[2];
    const depth = dy * s + dz * c, upc = dy * c - dz * s;
    const ux = dx / depth * CAM.focal, uy = upc / depth * CAM.focal;
    return [cssW / 2 + ux * cssH / 2, cssH / 2 - uy * cssH / 2, depth];
  }
  const cellPoint = (cell) => project(((cell % 7) + 0.5 - 3.5) * 8, 0, (Math.trunc(cell / 7) + 0.5) * 8);

  function render(S, L, V) {
    const now = Math.max(V.now, fedAt), dt = Math.max(0, now - (lastT || now)); lastT = now;
    // keep it smooth: give up sharpness before smoothness
    if (dt > 45) { slow++; fast = 0; } else if (dt < 22) { fast++; slow = 0; }
    if (!fixed && slow > 24 && scale > 0.3) { scale = Math.max(0.3, scale * 0.86); slow = 0; }
    // a phone that cannot hold it even at its softest gets the flat window back, for good this visit
    if (!fixed) { crawl = scale <= 0.3 && dt > 140 ? crawl + 1 : 0; if (crawl > 45) { off = true; cv.style.display = 'none'; return; } }
    if (!fixed && fast > 90 && scale < 1) { scale = Math.min(1, scale * 1.1); fast = 0; }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(2, Math.round(cssW * scale * Math.min(dpr, 1.5))), H = Math.max(2, Math.round(cssH * scale * Math.min(dpr, 1.5)));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    gl.viewport(0, 0, W, H);
    // ---- cells ----
    cellA.fill(0); cellB.fill(0);
    for (let c = 0; c < 56; c++) {
      const id = S.occ[c], o = c * 4;
      if (id) {
        const t = S.things[id];
        if (t && t.owner.k === 'world' && t.mode !== 'walk') {
          const code = formOf(t); let from = code, k = 1;
          const b = becoming.get(id);
          if (b) { const p = Math.max(0, (now - b.t0) / BECOME_MS); if (p >= 1) becoming.delete(id); else { from = b.from; k = p * p * (3 - 2 * p); } }
          cellA[o] = code; cellA[o + 1] = from; cellA[o + 2] = k; cellA[o + 3] = seedOf(t);
          let grow = 1; const bt = born.get(id);
          if (bt !== undefined) { const p = Math.max(0, (now - bt) / 520); if (p >= 1) born.delete(id); else grow = 0.25 + 0.75 * (1 - Math.pow(1 - p, 3)) + 0.12 * Math.sin(p * Math.PI) ; }
          cellB[o] = sizeOf(t) * grow; cellB[o + 1] = t.fix && t.fix.produce ? Math.max(0, t.fix.produce.max - t.fix.produce.made) : 0;
        }
      }
      const ter = S.ter[c];
      if (ter && ter.k === 'fix') { const tt = S.things[ter.id]; cellB[o + 2] = tt && tt.fix && tt.fix.kind === 'The Previous Version' ? 2 : 1; cellB[o + 3] = tt ? seedOf(tt) : 0; }
    }
    if (dbg.cells) for (const [c, code, size] of dbg.cells) { const o = c * 4; cellA[o] = code; cellA[o + 1] = code; cellA[o + 2] = 0; cellA[o + 3] = 0.4; cellB[o] = size || BIG; }
    // ---- movers ----
    let n = 0;
    const put = (x, y, z, s, kind, a, b, k, seed, ph, leg, aux) => { if (n >= MAXM) return; const o = n * 4;
      movA[o] = x; movA[o + 1] = y; movA[o + 2] = z; movA[o + 3] = s; movB[o] = kind; movB[o + 1] = a; movB[o + 2] = b; movB[o + 3] = k;
      movC[o] = seed; movC[o + 1] = ph; movC[o + 2] = leg; movC[o + 3] = aux; n++; };
    const at = (key, x, z) => { const p = V.prev.get(key); return p ? [p[0] + (x - p[0]) * V.alpha, p[1] + (z - p[1]) * V.alpha] : [x, z]; };
    for (const vid of S.visitorIds) {
      const v = S.visitors[vid];
      if (v.kind === 'moths') { // The Moth Choir: a cloud, thin in the dark, solid with its Eggs showing where light falls
        if (v.state === 'walk') { const [x, z] = at('v' + vid, v.x, v.z); put(wx(x), 0, wz(z), BIG, 5, v.stack.length, v.solid ? 1 : 0, 0, 0, 0, 0, 0); }
        else if (v.state === 'husk') put(wx(v.x), 0, wz(v.z), BIG, 3, 1, 0, 0, 0, 0, 0, 0); // its husk is a streetlamp
        continue;
      }
      if (v.state === 'walk') { const [x, z] = at('v' + vid, v.x, v.z); put(wx(x), 0, wz(z), BIG, 2, Math.max(1, v.stack.length), 0, 0, 0, (64 - wz(z)) / (6 * BIG), 0, 0); }
      else if (v.state === 'husk') put(wx(v.x), 0, wz(v.z), BIG, 3, 0, 0, 0, 0, 0, 0, 0);
    }
    for (const f of S.flights) {
      const t = S.things[f.id]; if (!t) continue;
      const p = Math.max(0, Math.min(1, (S.tick + V.alpha - (f.land - 12)) / 12));
      const tx = f.roof ? 0 : ((f.cell % 7) + 0.5 - 3.5) * 8, tz = f.roof ? -3 : (Math.trunc(f.cell / 7) + 0.5) * 8;
      const x = tx * p, z = -9 + (tz + 9) * p, y = 3 + (1 - p) * 0 + Math.sin(Math.PI * p) * (10 + tz * 0.22) - 3 * p;
      put(x, Math.max(0, y), z, (0.35 + 0.65 * p) * sizeOf(t), 4, bodyOf(t), 0, 0, seedOf(t), p * 5, 0, 0);
    }
    const gcount = Math.min(5, S.guests.length);
    for (let i = 0; i < gcount; i++) {
      const t = S.things[S.guests[i]]; if (!t) continue;
      const order = [0, -1, 1, -2, 2][i];
      const beat = knock(t.knock, (now + t.id * 977) % 3600);
      let mood = 'polite'; try { mood = moodOf(S, t); } catch (_) {}
      const fid = mood === 'bored' ? Math.sin(now / 90 + t.id) * 0.22 : mood === 'up' ? Math.sin(now / 28 + t.id) * 0.3 : 0;
      const hop = mood === 'up' ? Math.abs(Math.sin(now / 70)) * 0.9 : mood === 'bored' ? Math.abs(Math.sin(now / 260 + t.id)) * 0.35 : 0;
      put(order * 7.4 + fid * 0.6, beat * 0.5 + hop, 1.2 - Math.abs(order) * 0.6, sizeOf(t) * (i ? 0.92 : 1), 1, bodyOf(t), 0, 0, seedOf(t), 0, 3.0 + beat * 0.3, Math.PI / 2 + three(bodyOf(t), order) + fid);
    }
    const walkers = [];
    for (const id of S.thingIds) { const t = S.things[id]; if (t.owner.k === 'world' && t.mode === 'walk') walkers.push(t); }
    walkers.sort((a, b) => a.z - b.z || a.id - b.id);
    for (const t of walkers) {
      const [x, z] = at(t.id, t.x, t.z); const p = V.prev.get(t.id);
      let yaw = heading.get(t.id); if (yaw === undefined) yaw = Math.PI / 2;
      if (p && (Math.abs(t.x - p[0]) + Math.abs(t.z - p[1])) > 8) { const hx = t.x - p[0], hz = t.z - p[1], l = Math.hypot(hx, hz); yaw = Math.atan2(-hz / l, hx / l); heading.set(t.id, yaw); }
      const body = bodyOf(t); let b2 = body, k = 0;
      const bc = becoming.get(t.id);
      if (bc) { const q = (now - bc.t0) / BECOME_MS; if (q >= 1) becoming.delete(t.id); else { b2 = body; k = 0; } }
      const small = t.lineage && t.lineage.length && (t.lineage[0][0] || t.lineage[0]) === 'Egg' && t.fam === 'Walker' && (t.gen || 1) === 1 && t.lineage.length <= 2;
      put(wx(x), 0, wz(z), sizeOf(t) * (small ? 0.62 : 1), 1, body, b2, k, seedOf(t), (t.x + t.z) / U * 2.4 + 0.01, small ? 2.0 : 3.0, yaw);
    }
    for (const id of [...heading.keys()]) if (!S.things[id] || S.things[id].mode !== 'walk') heading.delete(id);
    // ---- pools of light and yesterday's hand ----
    light.fill(0); let ln = 0;
    const lit = (x, z, shape, k) => { if (ln < 6) { light.set([x, z, shape, k], ln * 4); ln++; } };
    const cx = (cell) => ((cell % 7) + 0.5 - 3.5) * 8, cz = (cell) => (Math.trunc(cell / 7) + 0.5) * 8;
    let hand = [0, 0, 0, 0];
    if (S.lamp && S.lamp.cell >= 0) lit(cx(S.lamp.cell), cz(S.lamp.cell), S.lamp.bent ? 2 : 1, 1);
    for (const id of S.thingIds) { const t = S.things[id]; if (t.fix && t.fix.kind === 'Lantern Fish' && t.fix.cells && t.fix.cells.length) lit(cx(t.fix.cells[0]), cz(t.fix.cells[0]), 4, 0.8); }
    for (const vid of S.visitorIds) { const v = S.visitors[vid]; if (v.kind === 'moths' && v.state === 'husk') lit(wx(v.x), wz(v.z), 3, 0.9); }
    const tk0 = S.tick + V.alpha;
    for (let i = hands.length - 1; i >= 0; i--) {
      const h = hands[i], p = (tk0 - (h.at - 60)) / 60;
      if (h.night !== S.night || p > 1.45) { hands.splice(i, 1); continue; }
      if (p < 0 || hand[3]) continue;
      const hx = h.roof ? 0 : cx(h.cell), hz = h.roof ? -3 : cz(h.cell);
      hand = [hx, hz, p, h.rehearsal ? 0.45 : 1];
      if (!h.rehearsal && p > 0.5 && p < 1) { // the throw itself, let go of for the last of the reach
        const e = (S.sky || []).find((e) => e.tick === h.at && e.cell === h.cell);
        if (e && e.snap) { const q = (p - 0.5) / 0.5; put(hx, 44 * (1 - q * q), hz, sizeOf(e.snap), 4, bodyOf(e.snap), 0, 0, seedOf(e.snap), q * 4, 0, 0); }
      }
    }
    if (dbg.lights) for (const l of dbg.lights) lit(l[0], l[1], l[2], l[3]);
    if (dbg.hand) hand = dbg.hand;
    if (dbg.moths) for (const m of dbg.moths) put(m[0], 0, m[1], BIG, 5, m[2], m[3], 0, 0, 0, 0, 0);
    if (dbg.husks) for (const h of dbg.husks) put(h[0], 0, h[1], BIG, 3, h[2], 0, 0, 0, 0, 0, 0);
    // ---- rings, aim, light ----
    ring.fill(0);
    V.anim.rings.slice(-4).forEach((r, i) => { const o = i * 4; ring[o] = ((r.cell % 7) + 0.5 - 3.5) * 8; ring[o + 1] = (Math.trunc(r.cell / 7) + 0.5) * 8; ring[o + 2] = Math.max(0.001, (now - r.t0) / 600); ring[o + 3] = r.soft ? 1 : 0; });
    const d = V.drag;
    const aim = d && d.active && d.cell >= 0 ? [((d.cell % 7) + 0.5 - 3.5) * 8, (Math.trunc(d.cell / 7) + 0.5) * 8, 1, 0] : [0, 0, 0, 0];
    const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const tk = S.tick + V.alpha;
    gl.uniform2f(UN.res, W, H); gl.uniform4f(UN.vp, 0, 0, W, H); gl.uniform4f(UN.port, 0, 0, 0, 0); gl.uniform1f(UN.time, now / 1000); gl.uniform4f(UN.phase, sm(240, 900, tk), sm(6700, 7150, tk), 0, 0);
    gl.uniform4fv(UN.cellA, cellA); gl.uniform4fv(UN.cellB, cellB);
    gl.uniform4fv(UN.movA, movA); gl.uniform4fv(UN.movB, movB); gl.uniform4fv(UN.movC, movC); gl.uniform1i(UN.movN, n);
    gl.uniform4fv(UN.ring, ring); gl.uniform4f(UN.aim, aim[0], aim[1], aim[2], aim[3]);
    gl.uniform4fv(UN.light, light); gl.uniform4f(UN.hand, hand[0], hand[1], hand[2], hand[3]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // the first time a Thing comes home: a close shot at the glass. It looks at you, down at the sack, at you again.
    const g0 = S.guests.length ? S.things[S.guests[0]] : null;
    if (!shot && g0 && !seenHome.has(g0.id)) { seenHome.add(g0.id); shot = { id: g0.id, t0: now }; }
    if (holdShot && g0) shot = { id: g0.id, t0: now - holdShot }; // ?shot=1300 holds the close shot at that age, for stills
    if (shot) {
      const t = S.things[shot.id], age = Math.max(0, now - shot.t0);
      if (!t || age > SHOT_MS || S.guests.indexOf(shot.id) < 0 && age > 600) shot = null;
      else {
        const grow = Math.min(1, age / 260) * Math.min(1, (SHOT_MS - age) / 300), ease = grow * grow * (3 - 2 * grow);
        const D = Math.round(Math.min(W * 0.46, H * 0.7) * (0.3 + 0.7 * ease)), x0 = Math.round(W / 2 - D / 2), y0 = Math.round(H * 0.02);
        const glance = sm(1100, 1500, age) * (1 - sm(2300, 2700, age));
        gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, y0, D, D); gl.viewport(x0, y0, D, D);
        gl.uniform4f(UN.vp, x0, y0, D, D); gl.uniform4f(UN.port, 1, bodyOf(t), seedOf(t), glance);
        gl.uniform4f(UN.port2, knock(t.knock, (now + t.id * 977) % 3600), age / 1000, 3.0, ease);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, W, H);
      }
    }
    frames++;
  }
  function knock(k, ms) { let t = 0; for (const c of (k || 'LSS')) { const dd = c === 'L' ? 380 : 180; if (ms < t + dd) { const q = (ms - t) / dd; return q < 0.5 ? Math.sin(q * Math.PI * 2) : 0; } t += dd + 60; } return 0; }
  return { feed, resize, render, project, cellPoint, canvas: cv, isOff: () => off, shot: () => shot, reshoot: (id) => { seenHome.delete(id); }, stats: () => ({ scale, frames, w: cv.width, h: cv.height, off }), debug: dbg };
}
