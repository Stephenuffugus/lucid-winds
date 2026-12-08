// The window in 3D (docs/ART.md, renderer R1). It reads the simulation and the animation state and draws; it changes nothing.
// A canvas of its own sits under the 2D canvas, which leaves the window's part of the screen clear when this is on.
import { VERT, FRAG, FRAG_PORT, fragBake, CAM } from './shader.js';
import { U } from '../sim/fixed.js';
import { moodOf } from '../sim/guests.js';
import * as SIM from '../sim/index.js'; // wetMap (night four) is asked for by name, so an older set of rules still loads

const FORM = { Tuber: 1, Fish: 2, Plant: 3, Walker: 3, Egg: 5, Bone: 6 };
const FIXT = { 'Potato Vine': 10, Nest: 11, 'Rib Fence': 12, Tree: 13, 'Lantern Fish': 14, 'Yolk Sun': 15, 'The Apology': 16, 'Welcome Tongue': 17, Bloom: 18, "Potato's Breath": 19 };
const VARF = { 'Lifeboat Egg': 21, 'Fish in a Coat': 22, 'Rolling Spud': 23, 'Flying Fish': 24, 'Forwarding Addresses': 25, 'Tumbler': 26, 'Runaway Button': 27, 'The Whistling Finger': 28 }; // variants that are a form of their own (nights four and five)
const ROLL = { 23: 2.15, 26: 2, 27: 2.05 }; // night five: what rolls when a gust moves it, and the height of its middle (form units)
const DXZ = [[0, -1], [0, 1], [-1, 0], [1, 0]]; // a gust's direction on the plain (x, z), as the rules' DIRS
const GROUND = { hold: 16, fast: 17, coral: 20 }; // ground fixtures that are a form lying on their cell (The Apology, Welcome Tongue), by their effect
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
  const NAMES = { res: 'uRes', time: 'uTime', phase: 'uPhase', cells: 'uCells', movA: 'uMovA', movB: 'uMovB', movC: 'uMovC', movN: 'uMovN', ring: 'uRing', aim: 'uAim', vp: 'uVP', port: 'uPort', port2: 'uPort2', light: 'uLight', hand: 'uHand', hand2: 'uHand2', rain: 'uRain', tide: 'uTide', bake: 'uBake', bake2: 'uBake2', gust: 'uGust', clock: 'uClock' };
  // one program for the window, and one each (made when first wanted) for a guest in a peephole and for a piece on the table
  function program(frag) {
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(p));
    const U_ = {}; for (const k in NAMES) U_[k] = gl.getUniformLocation(p, NAMES[k]);
    return { p, U: U_ };
  }
  let P_MAIN, P_PORT = null, UN; const P_BAKE = {};
  const use = (P) => { gl.useProgram(P.p); UN = P.U; };
  const fail = (e) => { console.error(String(e.message || e)); window.__imagoShaderError = String(e.message || e); return false; };
  const lazy = (which) => { // 'port', or the kind of a piece (0 resting, 1 on legs, 2 an Usher, 3 a husk, a streetlamp or an arch, 5 a Moth Choir, 6 the finger, 7 a twin)
    if (which === 'port') { if (P_PORT === null) { try { P_PORT = program(FRAG_PORT); } catch (e) { P_PORT = fail(e); } } return P_PORT; }
    if (P_BAKE[which] === undefined) { try { P_BAKE[which] = program(fragBake(which)); } catch (e) { P_BAKE[which] = fail(e); } }
    return P_BAKE[which];
  };
  try { P_MAIN = program(FRAG); } catch (e) { console.error(String(e.message || e)); window.__imagoShaderError = String(e.message || e); cv.remove(); return null; }
  use(P_MAIN);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  // the cells' table: four rows of 56, kept in one small float texture (shader.js says why and what each row holds)
  const cells = new Float32Array(56 * 4 * 4), cellA = cells.subarray(0, 224), cellB = cells.subarray(224, 448), cellC = cells.subarray(448, 672), cellD = cells.subarray(672, 896);
  const ctex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, ctex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 56, 4, 0, gl.RGBA, gl.FLOAT, cells);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const gust = new Float32Array(16), movA = new Float32Array(MAXM * 4), movB = new Float32Array(MAXM * 4), movC = new Float32Array(MAXM * 4), ring = new Float32Array(16), light = new Float32Array(24);
  const dbg = { roll: null, landlord: null, asUsher: false, lights: null, hand: null, moths: null, cells: null, husks: null, movers: null, guests: null, phase: null, fast: false, rain: null, tide: null, wet: null, gusts: null, weather: null, clock: null, creditors: null, appetites: null, marks: null }; // set by hand for stills: lights [[x,z,shape,strength]], hand [x,z,along,strength], moths [[x,z,carried,solid]]
  const becoming = new Map();   // thing id -> { from: form code, t0 }
  const heading = new Map();    // thing id -> yaw, kept while it stands still
  const born = new Map();       // thing id -> when it was laid or made: it swells into being, it never pops
  const seenHome = new Set();   // Things that have had their close shot at the glass
  let shot = null;              // { id, t0 } while a close shot is showing
  const SHOT_MS = 3600;
  // ?q=0.5 fixes the sharpness (for stills and tests); without it the window adjusts itself to stay smooth
  const fixed = +(new URLSearchParams(location.search).get('q') || 0);
  const holdShot = +(new URLSearchParams(location.search).get('shot') || 0);
  let scale = fixed || 0.55, cssW = 0, cssH = 0, slow = 0, fast = 0, lastT = 0, frames = 0, crawl = 0, off = false, wasBusy = false;

  // The Spare Room keeps a drawer in its belly: pulled out while it is empty (.25), pushed home once it holds someone (.4)
  const door = (t) => (t.variant === 'The Spare Room' ? (t.pay && t.pay.length ? 0.4 : 0.25) : 0);
  const watch = (t) => (t.fam === 'Tuber' && t.variant === 'Watcher' ? 0.7 : 0); // the Watcher: a potato with all its eyes open
  const trou = (t) => (t.variant === 'Trouser Fish' ? 0.8 : 0); // the Trouser Fish: .8 on a body's code puts striped trousers on its legs
  const formOf = (t) => (t.fix && FIXT[t.fix.kind]) || (!t.fix && VARF[t.variant]) || (FORM[t.fam] || 1) + door(t) + watch(t);
  // the count a form shows: a nest's eggs, whether a Lifeboat has its passenger, how many fish are in the coat
  const auxOf = (t) => (t.fix && t.fix.produce ? Math.max(0, t.fix.produce.max - t.fix.produce.made) : t.variant === 'Lifeboat Egg' ? (t.pay && t.pay.length ? 1 : 0) : t.variant === 'Fish in a Coat' ? 1 + (t.coatFish ? t.coatFish.length : 0) : 0);
  // Three Little Excuses are small: each a third of the Fish that made them
  const small = (t) => (t.fam === 'Egg' && !t.fix && !t.variant && t.lineage && t.lineage.length && t.lineage[t.lineage.length - 1][1] === 'Three Little Excuses' ? 0.62 : 1);
  // a Thing on legs wears the body of what it was before it had them
  function bodyOf(t) {
    if (t.fam !== 'Walker') return (VARF[t.variant] >= 23 ? VARF[t.variant] : (FORM[t.fam] || 1) + door(t) + watch(t) + trou(t)); // a Wind form on legs keeps its own body (night five)
    for (let i = t.lineage.length - 1; i >= 0; i--) { const f = t.lineage[i][0] || t.lineage[i]; if (f !== 'Walker' && FORM[f]) return FORM[f] + door(t); }
    return 3 + door(t);
  }
  // everything out there is big: a potato the size of a house
  const BIG = 1.3;
  const sizeOf = (t) => (t.fix && t.fix.kind === 'Rib Fence' ? 1 : BIG * small(t) * Math.min(1.08, 1 + 0.03 * ((t.gen || 1) - 1)));
  const seedOf = (t) => ((t.mark | 0) % 12 + 0.5) / 12;

  // ---- the table's pieces (docs/ART.md, "the table is the same world drawn small") ----
  // Each form is drawn once by the same shader, lit by the room, into a small picture; the 2D table then places pictures.
  // Nothing here runs per frame once a piece is made: a phone pays for a piece one time.
  const EL = 0.92, PPU = 16, BK = 384;      // how steeply a piece is looked down on (radians), picture pixels per metre, the largest picture
  let fbo = null, btex = null; const minis = new Map(), mq = [];
  const FRAME = { 11: [7.6, 6.2, 0.72], 12: [6.4, 4.9, 1.15], 10: [9.2, 7.6, 0.82], 0: [7, 4, 1.5], 1: [7.5, 4.6, 1.3], 2: [12, 8.6, 0.72], 3: [7.5, 5.2, 1.3], 5: [8, 6.6, 1.1], 6: [7, 6, 1.1], 7: [9, 7, 0.9], 8: [5, 1.4, 2.4], 9: [6.6, 3.3, 1.1] }; // by kind: half height, middle height, width over height
  function bakeOne(key, sp) {
    if (!fbo) {
      fbo = gl.createFramebuffer(); btex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, btex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, BK, BK, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, btex, 0);
    }
    const PB = lazy(sp.kind); if (!PB) { minis.set(key, false); return; }
    use(PB);
    const [Hh, cy, asp] = FRAME[sp.kind] || FRAME[0];
    const h = Math.min(BK, Math.round(2 * Hh * PPU)), w = Math.min(BK, Math.round(h * asp));
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, w, h); gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const seed = sp.seed || 0.04;
    gl.uniform1f(UN.time, (((0.3 - (seed * 7.3) % 1) + 1) % 1) / 0.21);   // a moment when its eye is open
    gl.uniform4f(UN.vp, 0, 0, w, h); gl.uniform4f(UN.port, 2, sp.code || 1, seed, 0);
    gl.uniform4f(UN.bake, sp.kind, sp.n || 0, sp.leg || 0, Hh); gl.uniform4f(UN.bake2, cy, EL, sp.solid || 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); use(P_MAIN);
    // keep only where it is: the picture is cut to the piece, and remembers where its feet are
    let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { minis.set(key, false); return; }
    const cw2 = x1 - x0 + 1, ch2 = y1 - y0 + 1, img = document.createElement('canvas'); img.width = cw2; img.height = ch2;
    const c2 = img.getContext('2d'), id = c2.createImageData(cw2, ch2);
    for (let y = 0; y < ch2; y++) for (let x = 0; x < cw2; x++) {
      const si = ((y1 - y) * w + (x0 + x)) * 4, di = (y * cw2 + x) * 4, a = px[si + 3];   // the buffer's first row is the picture's last
      if (a) { const k = 255 / a; id.data[di] = Math.min(255, px[si] * k); id.data[di + 1] = Math.min(255, px[si + 1] * k); id.data[di + 2] = Math.min(255, px[si + 2] * k); id.data[di + 3] = a; }
    }
    c2.putImageData(id, 0, 0);
    // the ground under its middle sits at this height in the uncut picture (from the top), by the same sum the shader does
    const groundY = h * (0.5 + 0.5 * cy * Math.cos(EL) / Hh);
    minis.set(key, { img, w: cw2, h: ch2, ax: w / 2 - x0, ay: groundY - (h - 1 - y1), ppu: PPU });
  }
  function bakeSome(max) { let n = 0; while (mq.length && n < max) { const [key, sp] = mq.shift(); try { bakeOne(key, sp); } catch (e) { minis.set(key, false); gl.bindFramebuffer(gl.FRAMEBUFFER, null); use(P_MAIN); } n++; } }
  function miniOf(key, sp) { const m = minis.get(key); if (m !== undefined) return m || null; minis.set(key, null); mq.push([key, sp]); return null; }
  // a Thing as a piece: what stands still is its form; what has legs stands on them
  function mini(t) {
    const legged = t.fam === 'Walker' || (t.traits && t.traits.indexOf('Legged') >= 0);
    const seed = seedOf(t);
    if (!t.fix && t.mode !== 'walk' && VARF[t.variant] >= 23) { const code = VARF[t.variant]; return miniOf('r' + code + ':' + seed.toFixed(3), { kind: 0, code, seed }); } // a Wind form (a Tumbler is a Walker, but a ball)
    if (!t.fix && legged) { const code = bodyOf(t); return miniOf('w' + code.toFixed(2) + ':' + seed.toFixed(3), { kind: 1, code, seed, leg: 2.3 }); }
    const code = formOf(t), n = auxOf(t);
    return miniOf('r' + code.toFixed(2) + ':' + seed.toFixed(3) + ':' + n, { kind: 0, code, seed, n });
  }
  // one of the room's own things as a picture (shader.js, propD): 1 the sack, 2 the lamp, 3 the glass, 4 the model house
  const prop = (sel, a, bent) => miniOf('p' + sel + ':' + (a || 0) + ':' + (bent ? 1 : 0), { kind: 9, n: sel, leg: a || 0, solid: bent ? 1 : 0 });
  // a visitor as a piece: an Usher with one bulge for each Thing inside, its husk, a Moth Choir (thin in the dark, white in light), a streetlamp
  function miniVisitor(v) {
    if (v.kind === 'tide') return v.state === 'husk' ? false : miniOf('tide' + v.stack.length, { kind: 8, n: v.stack.length });
    if (v.kind === 'twins') { const right = v.x >= 3.5 * U, n = v.captive ? 3 : Math.min(2, v.stack.length); return v.state === 'husk' ? miniOf('arch', { kind: 3, n: 2 }) : miniOf('t' + n + (right ? 'r' : 'l'), { kind: 7, n, solid: right ? 1 : 0 }); }
    if (v.kind === 'weather') { // night five: a cloud on stilts; its husk a weathervane, baked for eight ways its arrow can point
      if (v.state !== 'husk') return miniOf('wx' + Math.min(4, v.stack.length), { kind: 10, n: Math.min(4, v.stack.length) });
      const tn = Math.round(vaneTurn(v, true) * 8) % 8 / 8; return miniOf('vane' + tn, { kind: 3, n: 3 + tn });
    }
    if (v.kind === 'creditor') return v.state === 'husk' ? miniOf('sundial', { kind: 3, n: 5 }) : miniOf('cr' + Math.min(4, v.stack.length), { kind: 11, n: Math.min(4, v.stack.length) }); // night six: a coat with a clock on its back; a sundial
    if (v.kind === 'appetite') { if (v.state !== 'husk') return miniOf('ap' + Math.min(4, v.stack.length), { kind: 12, n: Math.min(4, v.stack.length) }); // a mouth on legs; a well, with what is down it
      const w = Math.min(4, wellCount(v)); return miniOf('well' + w, { kind: 3, n: 6 + w / 10 + 0.001 }); }
    if (v.kind === 'landlord') return v.state === 'husk' ? miniOf('door', { kind: 3, n: 7 }) : false; // night seven: on the table the flat bar across its row (as wide as the table); its husk a door
    if (v.kind === 'moths') return v.state === 'husk' ? miniOf('lamp', { kind: 3, n: 1 }) : miniOf('m' + v.stack.length + (v.solid ? 's' : 'd'), { kind: 5, n: v.stack.length, solid: v.solid ? 1 : 0 });
    return v.state === 'husk' ? miniOf('husk', { kind: 3, n: 0 }) : miniOf('u' + Math.max(1, v.stack.length), { kind: 2, n: Math.max(1, v.stack.length) });
  }

  // a weathervane's arrow points at the far edge of the column where the next visitor enters (a turn, 0 to 1; 0 is +x, as a
  // walker's heading). On the table the picture is seen from the near side, so it points the same way across the board.
  function vaneTurn(v, table) {
    const S = S0; if (!S) return 0.25;
    const nx = SIM.nextArrival ? SIM.nextArrival(S) : null; if (!nx) return 0.25;   // no one else tonight: it points at the far edge
    const dx = (nx.col + 0.5 - 3.5) * 8 - wx(v.x), dz = 64 - wz(v.z);
    const a = Math.atan2(table ? dz : -dz, dx) / (2 * Math.PI); return ((a % 1) + 1) % 1;
  }
  let S0 = null;
  const wellCount = (v) => { const S = S0; if (!S) return 0; let n = 0; for (const id of S.thingIds) { const o = S.things[id].owner; if (o.k === 'well' && o.at === v.id) n++; } return n; };
  // What stands nearest a point of the window (css pixels), by this camera: for a tap. The flat window's own sums do not fit here.
  function pick(S, px, py, radius) {
    let best = null, bd = radius;
    const see = (x, y, z, obj, grow) => { const p = project(x, y, z), d = Math.hypot(p[0] - px, p[1] - py) / grow; if (p[2] > 0 && d < bd) { bd = d; best = obj; } };
    for (const id of S.thingIds) {
      const t = S.things[id]; if (t.owner.k !== 'world') continue;
      if (t.fix && t.fix.cells && t.fix.cells.length) { for (const c of t.fix.cells) see(((c % 7) + 0.5 - 3.5) * 8, 3, (Math.trunc(c / 7) + 0.5) * 8, { thing: id }, 1); }
      else see(wx(t.x), t.mode === 'walk' ? 5 : 3, wz(t.z), { thing: id }, 1);
    }
    for (const vid of S.visitorIds) { const v = S.visitors[vid];
      if (v.kind === 'landlord' && v.state === 'walk') { for (let c = 0; c < 7; c++) { see((c + 0.5 - 3.5) * 8, 5, wz(v.z), { visitor: vid }, 1.5); see((c + 0.5 - 3.5) * 8, 1.5, wz(v.z), { visitor: vid }, 1.2); } continue; } // night seven: its whole row is its body
      if (v.state === 'walk' || v.state === 'husk') { see(wx(v.x), 12, wz(v.z), { visitor: vid }, 1.5); see(wx(v.x), 4, wz(v.z), { visitor: vid }, 1.2); } }
    return best;
  }

  const hands = []; // yesterday's hands reaching in: { cell, at (the tick its throw falls), rehearsal, roof, night }
  const presses = []; // the finger coming down: { cell, t0 }
  const gulps = [], sinks = [], flips = []; // night six: what an Appetite swallows, what drops down a well, an Appetite turning inside out
  let turnAt = 0; // night seven: when the room turned (0: it has not, this visit)
  let clockEv = null; // the clock's last wind or sorry, as the rules told it
  let fedAt = 0; // the newest clock a tick handed us: a frame's own clock can run behind it, and must never draw the past
  function feed(S, events, now) {
    if (now > fedAt) fedAt = now;
    for (const e of events) {
      if (e.t === 'lay' && e.thing) born.set(e.thing, now);
      if (e.t === 'eat') { const t = S.things[e.id]; if (t) gulps.push({ id: e.id, vid: e.visitor, cell: e.cell, t0: now, body: formOf(t), s: sizeOf(t), seed: seedOf(t) }); if (gulps.length > 6) gulps.shift(); }
      if (e.t === 'well') { const t = S.things[e.id], v = S.visitors[e.visitor]; if (t && v) sinks.push({ x: wx(v.x), z: wz(v.z), t0: now, body: formOf(t), s: sizeOf(t), seed: seedOf(t) }); if (sinks.length > 6) sinks.shift(); }
      if (e.t === 'insideOut') { const v = S.visitors[e.visitor]; if (v) flips.push({ x: wx(v.x), z: wz(v.z), t0: now, n: (e.ids || []).length }); for (const id of (e.ids || [])) born.set(id, now + 250); }
      if (e.t === 'wellBack' && e.cell !== undefined) born.set(e.id, now);
      if (e.t === 'tock' || e.t === 'sorry') clockEv = { row: e.row, bent: e.t === 'sorry' || !!e.bent, t: e.t, tick: S.tick, at: e.at };
      if (e.t === 'press') { presses.push({ cell: e.cell, t0: now }); if (presses.length > 4) presses.shift(); }
      if (e.t === 'roomTurn') turnAt = now; // night seven: the Landlord sat at the table
      if (e.t === 'hand') { hands.push({ cell: e.cell, at: e.at, rehearsal: !!e.rehearsal, roof: !!e.roof, night: S.night }); if (hands.length > 8) hands.shift(); }
      if (e.t !== 'become') continue;
      const from = FIXT[e.from] || VARF[e.from] || FORM[e.from];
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
    S0 = S;
    const now = Math.max(V.now, fedAt), dt = Math.max(0, now - (lastT || now)); lastT = now;
    const busy = mq.length > 0 || (frames >= 2 && frames <= 9);   // this frame also makes a piece or builds a small program
    if (mq.length) bakeSome(dbg.fast ? 999 : 1);   // at most one new piece a frame: a piece costs about as much as the window does (a still asks for them all at once)
    // the two small programs are built while the player is still looking at the first dusk, not at the first knock
    if (frames >= 2 && frames <= 8) lazy([9, 0, 2, 'port', 1, 3, 5][frames - 2]);
    // keep it smooth: give up sharpness before smoothness
    // a frame that also made a piece for the table, or built one of the small programs, is slow for that reason: it says nothing
    // about how sharp the window can be, so it is not counted (dt is the time since the last frame, so last frame's work counts)
    const prevBusy = wasBusy; wasBusy = busy;
    if (!prevBusy) { if (dt > 45) { slow++; fast = 0; } else if (dt < 22) { fast++; slow = 0; } }
    if (!fixed && slow > 24 && scale > 0.3) { scale = Math.max(0.3, scale * 0.86); slow = 0; }
    // a phone that cannot hold it even at its softest gets the flat window back, for good this visit
    if (!fixed) { crawl = prevBusy ? crawl : scale <= 0.3 && dt > 140 ? crawl + 1 : 0; if (crawl > 45) { off = true; cv.style.display = 'none'; return; } }
    if (!fixed && fast > 90 && scale < 1) { scale = Math.min(1, scale * 1.1); fast = 0; }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(2, Math.round(cssW * scale * Math.min(dpr, 1.5))), H = Math.max(2, Math.round(cssH * scale * Math.min(dpr, 1.5)));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    gl.viewport(0, 0, W, H);
    // ---- cells ----
    cells.fill(0);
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
          cellB[o] = sizeOf(t) * grow; cellB[o + 1] = auxOf(t);
        }
      }
      const ter = S.ter[c];
      if (ter && ter.k === 'fix') {
        const tt = S.things[ter.id], fx = tt && tt.fix, eff = fx ? fx.effect : '';
        // what lies on the ground here: 1 Yesterday's Doormat, 2 The Previous Version, 3 Salt, 4 a Chalk Line; The Apology and Welcome Tongue are forms, drawn while nothing stands on them
        cellB[o + 2] = fx && fx.kind === 'The Previous Version' ? 2 : eff === 'salt' ? 3 : eff === 'chalk' ? 4 : GROUND[eff] ? 0 : 1; cellB[o + 3] = tt ? seedOf(tt) : 0;
        if (GROUND[eff] && !cellA[o]) { cellA[o] = GROUND[eff]; cellA[o + 1] = GROUND[eff]; cellA[o + 2] = 1; cellA[o + 3] = seedOf(tt); cellB[o] = BIG; }
      }
    }
    // husks are part of the land now (one a cell, the newest wins): a signpost, a streetlamp that lights its cell, an arch
    for (const vid of S.visitorIds) {
      const v = S.visitors[vid]; if (v.state !== 'husk' || v.kind === 'tide') continue; // a Tide's husk is a pond: wet ground, nothing standing
      const col = Math.max(0, Math.min(6, Math.floor(v.x / U))), row = Math.max(0, Math.min(7, Math.floor(v.z / U))), o = (row * 7 + col) * 4;
      const kind = v.kind === 'moths' ? 2 : v.kind === 'twins' ? 3 : v.kind === 'weather' ? 4 : v.kind === 'creditor' ? 6 : v.kind === 'appetite' ? 7 : v.kind === 'landlord' ? 8 : 1, room = kind === 3 || kind === 8 ? 0 : kind === 7 ? 1.2 : kind === 2 || kind === 6 ? 2.2 : 2.6;
      cellC[o] = kind; cellC[o + 1] = Math.max(-room, Math.min(room, wx(v.x) - ((col + 0.5 - 3.5) * 8))); cellC[o + 2] = kind === 3 ? 0 : kind === 8 ? 2.1 /* the door stands at the back of its square: what rests there stands in its light, not in the doorway */ : Math.max(0.4, Math.min(room, wz(v.z) - (row + 0.5) * 8 + 1.6));
      if (kind === 2) cellC[o + 3] = 0.9;
      if (kind === 4) cellC[o] = 4 + Math.min(0.995, vaneTurn(v));   // the fraction is where its arrow points
      if (kind === 7) cellC[o] = 7 + Math.min(4, wellCount(v)) / 10 + 0.001;   // a well: the fraction is how many Things are down it
    }
    for (const id of S.thingIds) { const t = S.things[id]; if (t.fix && t.fix.effect === 'sun' && t.owner.k === 'world' && t.fix.cells && t.fix.cells.length) cellC[t.fix.cells[0] * 4 + 3] = 0.85; }
    if (dbg.husks) for (const h of dbg.husks) { const col = Math.max(0, Math.min(6, Math.floor((h[0] + 28) / 8))), row = Math.max(0, Math.min(7, Math.floor(h[1] / 8))), o = (row * 7 + col) * 4; cellC[o] = (h[2] || 0) + 1 + (h[2] === 3 ? Math.min(0.995, h[3] || 0) : 0); cellC[o + 2] = h[2] === 2 ? 0 : 1.6; if (h[2] === 1) cellC[o + 3] = 0.9; }
    // wet ground (rain, a Tide's three cells, a pond): the rules' own map
    { const wm = dbg.wet ? null : (SIM.wetMap ? SIM.wetMap(S) : null); if (wm) for (let c = 0; c < 56; c++) if (wm[c]) cellD[c * 4] = 1; if (dbg.wet) for (const c of dbg.wet) cellD[c * 4] = 1; }
    // night six: a walking Creditor's reach (the ground goes old round it) and an Appetite's next bite (teeth marks)
    for (const vid of S.visitorIds) { const v = S.visitors[vid]; if (v.state !== 'walk' || v.z >= 8 * U) continue;
      const c0 = Math.max(0, Math.min(6, Math.floor(v.x / U))), r0 = Math.max(0, Math.min(7, Math.trunc(v.z / U)));
      if (v.kind === 'creditor') for (let r = r0 - 1; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) if (r >= 0 && r < 8 && c >= 0 && c < 7 && cellD[(r * 7 + c) * 4 + 3] < 1.5) cellD[(r * 7 + c) * 4 + 3] = 1.9;
      if (v.kind === 'appetite' && v.tx >= 0) { const c = Math.max(0, Math.min(6, Math.floor(v.tx / U))) + 7 * Math.max(0, Math.min(7, Math.trunc(v.tz / U))); if (c !== r0 * 7 + c0) cellD[c * 4 + 3] = 2; } }
    if (dbg.marks) for (const [c, k] of dbg.marks) cellD[c * 4 + 3] = k;
    // night five: the gusts blowing now (the breath's first, then a Weather's), and a Weather's two second tell ahead of it.
    // Packed from the first entry: the shader asks the first one whether there is any.
    gust.fill(0); let gn = 0;
    const gput = (cell, dir, who, life) => { if (gn < 4) { gust.set([((cell % 7) + 0.5 - 3.5) * 8, (Math.trunc(cell / 7) + 0.5) * 8, dir + 4 * who, life], gn * 4); gn++; } };
    const tkg = S.tick + V.alpha;
    for (const g of (S.gusts || [])) {
      const life = Math.max(0, Math.min(1, (g.until - tkg) / 15)) * Math.min(1, (tkg - g.at + 1) / 3); if (life <= 0) continue;
      for (const p of g.parts) { if (!p.cells.length) continue; gput(p.cells[0], p.dir, g.by === 'breath' ? 0 : 1, life);
        const [dx, dz] = DXZ[p.dir]; for (const c of p.cells) { cellD[c * 4 + 1] = dx * life; cellD[c * 4 + 2] = dz * life; } }
    }
    for (const vid of S.visitorIds) { const v = S.visitors[vid];
      if (v.kind !== 'weather' || v.state !== 'walk' || !v.blowAt || v.blowAt - S.tick > 60 || v.z >= 8 * U) continue;
      const c = Math.max(0, Math.min(55, Math.trunc(v.z / U) * 7 + Math.max(0, Math.min(6, Math.floor(v.x / U))))); if (c >= 7) gput(c - 7, 0, 2, 1 - (v.blowAt - tkg) / 60); }
    if (dbg.gusts) for (const g of dbg.gusts) { gput(g[0], g[1], g[2], g[3] === undefined ? 1 : g[3]); if (g[2] < 2) { const [dx, dz] = DXZ[g[1]]; let col = g[0] % 7, row = Math.trunc(g[0] / 7); while (col >= 0 && col < 7 && row >= 0 && row < 8) { const c = row * 7 + col; cellD[c * 4 + 1] = dx; cellD[c * 4 + 2] = dz; col += dx; row += dz; } } }
    if (dbg.cells) for (const [c, code, size, aux] of dbg.cells) { const o = c * 4; cellA[o] = code; cellA[o + 1] = code; cellA[o + 2] = 0; cellA[o + 3] = 0.4; cellB[o] = size || BIG; cellB[o + 1] = aux || 0; }
    // ---- movers ----
    let n = 0, farZ = 0; // farZ: night seven, how far out into the desert the board's box must reach (a Landlord walking in)
    const put = (x, y, z, s, kind, a, b, k, seed, ph, leg, aux) => { if (n >= MAXM) return; const o = n * 4;
      movA[o] = x; movA[o + 1] = y; movA[o + 2] = z; movA[o + 3] = s; movB[o] = kind; movB[o + 1] = a; movB[o + 2] = b; movB[o + 3] = k;
      movC[o] = seed; movC[o + 1] = ph; movC[o + 2] = leg; movC[o + 3] = aux; n++; };
    const at = (key, x, z) => { const p = V.prev.get(key); return p ? [p[0] + (x - p[0]) * V.alpha, p[1] + (z - p[1]) * V.alpha] : [x, z]; };
    const tides = [];
    for (const vid of S.visitorIds) {
      const v = S.visitors[vid];
      if (v.kind === 'moths') { // The Moth Choir: a cloud, thin in the dark, solid with its Eggs showing where light falls
        if (v.state === 'walk') { const [x, z] = at('v' + vid, v.x, v.z); put(wx(x), 0, wz(z), BIG, 5, v.stack.length, v.solid ? 1 : 0, 0, 0, 0, 0, 0); }
        continue;
      }
      if (v.kind === 'tide') { // a puddle three cells wide: the water is drawn on the ground (uTide), its eyes and what it carries stand above it
        if (v.state === 'walk' && tides.length < 2) { const [x, z] = at('v' + vid, v.x, v.z); tides.push([wx(x), wz(z), v.stack.length, 1]); put(wx(x), 0, wz(z), 1, 8, v.stack.length, 0, 0, 0, 0, 0, 0); }
        continue;
      }
      if (v.kind === 'twins') { // half of one tall thin person each; the left one keeps its left half, so the faces they were cut along look at each other
        const side = v.x < 3.5 * U ? -1 : 1;
        if (v.state === 'walk') { const [x, z] = at('v' + vid, v.x, v.z); put(wx(x), 0, wz(z), BIG, 7, v.captive ? 3 : Math.min(2, v.stack.length), side, 0, 0, (64 - wz(z)) / (5 * BIG), 0, 0); }
        continue;
      }
      if (v.kind === 'weather') { // a cloud on stilts with a face; through its two second tell it swells, darkens and puffs its cheeks
        if (v.state === 'walk') { const [x, z] = at('v' + vid, v.x, v.z), left = v.blowAt ? v.blowAt - (S.tick + V.alpha) : 99, after = v.blowAt ? (S.tick + V.alpha) - (v.blowAt - 300) : 99;
          const puff = left <= 60 && left > 0 ? Math.pow(1 - left / 60, 0.7) : after >= 0 && after < 8 ? 1 - after / 8 : 0;
          put(wx(x), 0, wz(z), BIG, 9, Math.min(4, v.stack.length), puff, 0, 0.3, (64 - wz(z)) / (6 * BIG), 0, 0); }
        continue;
      }
      if (v.kind === 'creditor') { // night six: seen from behind (it walks backwards), a long-case clock on its back, one weight for each Thing it carries
        if (v.state === 'walk') { const [x, z] = at('v' + vid, v.x, v.z); put(wx(x), 0, wz(z), BIG, 10, Math.min(4, v.stack.length), 0, 0, 0, (64 - wz(z)) / (4.6 * BIG), 0, 0); }
        continue;
      }
      if (v.kind === 'landlord') { // night seven: a terrace of seven house fronts on ten legs, as wide as the plain; its windows lit for what it still carries
        if (v.state === 'walk' && dbg.asUsher) { const [x, z] = at('v' + vid, v.x, v.z); put(wx(x), 0, wz(z), BIG, 2, Math.max(1, v.stack.length), 0, 0, 0, (64 - wz(z)) / (6 * BIG), 0, 0); } // the build before night seven's 3D: an Usher stood in (for frame times)
        else if (v.state === 'walk') { const [, z] = at('v' + vid, v.x, v.z); put(0, 0, wz(z), 1, 12, v.stack.length, 0, 0, 0, (64 - wz(z)) / 3.4, 0, 0); }
        else if (v.state === 'dormant' && S.turned && S.turned.visitor === v.id) put(0, 0, 24, 1, 12, v.stack.length, 1, 0, 0, 0, 0, 0); // it sat at the table: the room turned. Far enough out that all of it and its table fit the tipped window (at 3.2, by the sill, half was cut off, 8 Dec), on the line between two rows
        continue;
      }
      if (v.kind === 'appetite') { // night six: a mouth on legs, chewing; its belly swells with what it has eaten
        if (v.state === 'walk') { const [x, z] = at('v' + vid, v.x, v.z); put(wx(x), 0, wz(z), BIG, 11, Math.min(4, v.stack.length), 0, 0, 0, (64 - wz(z)) / (3.6 * BIG), 0, 0); }
        continue;
      }
      if (v.state === 'walk') { const [x, z] = at('v' + vid, v.x, v.z); put(wx(x), 0, wz(z), BIG, 2, Math.max(1, v.stack.length), 0, 0, 0, (64 - wz(z)) / (6 * BIG), 0, 0); }
    }
    // night five: what a gust moves glides (a Flying Fish and the envelopes of Forwarding Addresses through the air; a Rolling Spud,
    // a Tumbler and a Runaway Button roll along the ground, turning about their middles as they go)
    for (const id of S.thingIds) {
      const t = S.things[id]; if (t.mode !== 'glide' || t.owner.k !== 'world' || !t.glide) continue;
      const g = t.glide, [x, z] = at(t.id, t.x, t.z), code = formOf(t), s = sizeOf(t), [dx, dz] = DXZ[g.dir] || [0, -1];
      const yaw = Math.atan2(-dz, dx), rem = (Math.abs(g.x - x) + Math.abs(g.z - z)) / U;
      if (ROLL[code]) { const along = (wx(x) * dx + wz(z) * dz); put(wx(x), 0, wz(z), s, 4, code, ROLL[code], 0, seedOf(t), -along / (ROLL[code] * s), yaw, 0); }
      else { const air = Math.min(1, rem * 1.4), y = air * (code === 25 ? 5.5 : 3.6) + Math.sin(now / 160 + t.id) * 0.5 * air;
        put(wx(x), y, wz(z), s, 4, code, 0, 0, seedOf(t), code === 25 ? Math.sin(now / 210 + t.id * 2) * 0.35 : 0.12 * Math.sin(now / 300), yaw, 0); }
    }
    for (const f of S.flights) {
      const t = S.things[f.id]; if (!t) continue;
      const p = Math.max(0, Math.min(1, (S.tick + V.alpha - (f.land - 12)) / 12));
      const tx = f.roof ? 0 : ((f.cell % 7) + 0.5 - 3.5) * 8, tz = f.roof ? -3 : (Math.trunc(f.cell / 7) + 0.5) * 8;
      const x = tx * p, z = -9 + (tz + 9) * p, y = 3 + (1 - p) * 0 + Math.sin(Math.PI * p) * (10 + tz * 0.22) - 3 * p;
      put(x, Math.max(0, y), z, (0.35 + 0.65 * p) * sizeOf(t), 4, bodyOf(t), 0, 0, seedOf(t), p * 5, 0, 0);
    }
    // night six: an Appetite swallowing what rested on its square (it goes up into the mouth, shrinking), a Thing dropping down a well,
    // an Appetite on Salt turning inside out and sinking into the well it becomes. Nothing pops.
    for (let i = gulps.length - 1; i >= 0; i--) { const g = gulps[i], p = (now - g.t0) / 650; if (p >= 1 || p < 0) { if (p >= 1) gulps.splice(i, 1); continue; }
      const v = S.visitors[g.vid], e = p * p * (3 - 2 * p), x0 = ((g.cell % 7) + 0.5 - 3.5) * 8, z0 = (Math.trunc(g.cell / 7) + 0.5) * 8;
      const x1 = v ? wx(v.x) : x0, z1 = v ? wz(v.z) - 3.2 * BIG : z0, y1 = 6.4 * BIG;
      put(x0 + (x1 - x0) * e, y1 * Math.sin(e * Math.PI * 0.5) * e, z0 + (z1 - z0) * e, g.s * (1 - 0.8 * e), 4, g.body, 0, 0, g.seed, e * 3, 0, 0); }
    for (let i = sinks.length - 1; i >= 0; i--) { const g = sinks[i], p = (now - g.t0) / 800; if (p >= 1 || p < 0) { if (p >= 1) sinks.splice(i, 1); continue; }
      put(g.x, 5 * (1 - p) * (1 - p) - 1.2 * p, g.z, g.s * (1 - 0.75 * p), 4, g.body, 0, 0, g.seed, p * 2, 0, 0); }
    for (let i = flips.length - 1; i >= 0; i--) { const f = flips[i], p = (now - f.t0) / 1500; if (p >= 1 || p < 0) { if (p >= 1) flips.splice(i, 1); continue; }
      put(f.x, 0, f.z, BIG, 11, Math.min(4, f.n), Math.min(1, p * 1.15), 0, 0, 0, 0, 0); }
    // guests are not on the plain: each waits in a peephole on the sill (drawn after the plain, below)
    // ---- the finger: a fingertip the size of a hill comes down on the pressed square, rests, and lifts away ----
    for (let i = presses.length - 1; i >= 0; i--) {
      const pr = presses[i], a = Math.max(0, now - pr.t0);
      if (a > 700) { presses.splice(i, 1); continue; }
      const down = Math.min(1, a / 170), up = Math.max(0, (a - 380) / 320);
      const h = 48 * (1 - down * down) + 48 * up * up;
      put(((pr.cell % 7) + 0.5 - 3.5) * 8, h + 0.3, (Math.trunc(pr.cell / 7) + 0.5) * 8, 1.05, 6, 0, 0, 0, 0, 0, 0, 0);
    }
    // ---- pools of light and yesterday's hand ----
    // (before the walkers: on a crowded night they fill every place in the list, and yesterday's throw must not be the one left out)
    light.fill(0); let ln = 0;
    const lit = (x, z, shape, k) => { if (ln < 6) { light.set([x, z, shape, k], ln * 4); ln++; } };
    const cx = (cell) => ((cell % 7) + 0.5 - 3.5) * 8, cz = (cell) => (Math.trunc(cell / 7) + 0.5) * 8;
    let hand = [0, 0, 0, 0];
    if (S.lamp && S.lamp.cell >= 0) lit(cx(S.lamp.cell), cz(S.lamp.cell), S.lamp.bent ? 2 : 1, 1);
    for (const id of S.thingIds) { const t = S.things[id]; if (t.fix && t.fix.kind === 'Lantern Fish' && t.fix.cells && t.fix.cells.length) lit(cx(t.fix.cells[0]), cz(t.fix.cells[0]), 4, 0.8); }
    for (const vid of S.visitorIds) { const v = S.visitors[vid]; if (v.kind === 'landlord' && v.state === 'husk') { const c = Math.max(0, Math.min(55, Math.trunc(v.z / U) * 7 + 3)); lit(cx(c), cz(c), 3, 0.75); } } // night seven: the door's light on the ground
    const tk0 = S.tick + V.alpha;
    for (let i = hands.length - 1; i >= 0; i--) {
      const h = hands[i], p = (tk0 - (h.at - 60)) / 60;
      if (h.night !== S.night || p > 1.45) { hands.splice(i, 1); continue; }
      if (p < 0 || hand[3]) continue;
      const hx = h.roof ? 0 : cx(h.cell), hz = h.roof ? -3 : cz(h.cell);
      hand = [hx, hz, p, h.rehearsal ? 0.45 : 1];
      if (!h.rehearsal && p > 0.5 && p < 1) { // the throw itself, let go of for the last of the reach
        const e = (S.sky || []).find((e) => e.tick === h.at && e.cell === h.cell);
        if (e && e.snap) { const q = (p - 0.5) / 0.5; put(hx, 44 * (1 - q * q), hz, sizeOf(e.snap), 4, bodyOf(e.snap), 0, 0, seedOf(e.snap), q * 4, 0, 1); }
      }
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
      if (bc) { const q = (now - bc.t0) / BECOME_MS; if (q >= 1) becoming.delete(t.id); else { const f = bc.from === 3 && t.fam === 'Walker' ? body : bc.from; b2 = f; k = Math.max(0.001, 1 - q * q * (3 - 2 * q)); } }   // night six: a walker that ages blends from its old body too
      const small = t.lineage && t.lineage.length && (t.lineage[0][0] || t.lineage[0]) === 'Egg' && t.fam === 'Walker' && (t.gen || 1) === 1 && t.lineage.length <= 2;
      put(wx(x), 0, wz(z), sizeOf(t) * (small ? 0.62 : 1), 1, body, b2, k, seedOf(t), (t.x + t.z) / U * 2.4 + 0.01, small ? 2.0 : 3.0, yaw);
    }
    for (const id of [...heading.keys()]) if (!S.things[id] || S.things[id].mode !== 'walk') heading.delete(id);
    for (const id of S.thingIds) { const t = S.things[id]; if (t.fix && t.fix.effect === 'breath' && t.owner.k === 'world' && t.fix.cells && t.fix.cells.length) lit(cx(t.fix.cells[0]), cz(t.fix.cells[0]), 5, 1); } // Potato's Breath: a cloud
    const rains = []; for (const r of (S.rains || [])) if (r.at <= S.tick && S.tick < r.until && rains.length < 2) rains.push([cx(r.cell), cz(r.cell), Math.min(1, (S.tick - r.at + 1) / 8), 0]);
    // Who is coming. For the twenty seconds before an arrival steps onto the far row it can be seen walking in across the desert
    // (the rules keep the plain empty through dusk; the desert beyond the far row is the picture's own, and nothing out there
    // can be thrown at). A new player's first second shows a figure on the horizon, not an empty plain. Listed last: on a full
    // night these are the first left out.
    for (const e of (S.schedule || [])) {
      const left = e.tick - tk0; if (!(left > 0 && left <= 600)) continue;
      const z = 60 + 46 * Math.pow(left / 600, 1.5);
      if (e.type === 'Usher') put((e.col + 0.5 - 3.5) * 8, 0, z, BIG, 2, 3, 0, 0, 0, (64 - z) / (6 * BIG), 0, 0);
      else if (e.type === 'Twins') { const c0 = e.col === 3 ? 2 : e.col; for (const c of [c0, 6 - c0]) put((c + 0.5 - 3.5) * 8, 0, z, BIG, 7, 2, c < 3 ? -1 : 1, 0, 0, (64 - z) / (5 * BIG), 0, 0); }
      else if (e.type === 'The Weather') put((e.col + 0.5 - 3.5) * 8, 0, z, BIG, 9, 3, 0, 0, 0.3, (64 - z) / (6 * BIG), 0, 0);
      else if (e.type === 'The Creditor') put((e.col + 0.5 - 3.5) * 8, 0, z, BIG, 10, 3, 0, 0, 0, (64 - z) / (4.6 * BIG), 0, 0);
      else if (e.type === 'The Appetite') put((e.col + 0.5 - 3.5) * 8, 0, z, BIG, 11, 1, 0, 0, 0, (64 - z) / (3.6 * BIG), 0, 0);
      else if (e.type === 'Moth Choir') put((e.col + 0.5 - 3.5) * 8, 0, z, BIG, 5, 4, 0, 0, 0, 0, 0, 0);
      else if (e.type === 'The Landlord') { put(0, 0, z, 1, 12, 12, 0, 0, 0, (64 - z) / 3.4, 0, 0); farZ = Math.max(farZ, z + 3); } // night seven: the board's box reaches out to it
    }
    if (dbg.rain) for (const r of dbg.rain) rains.push(r);
    if (dbg.tide) for (const t of dbg.tide) { tides.push([t[0], t[1], t[2], 1]); put(t[0], 0, t[1], 1, 8, t[2], 0, 0, 0, 0, 0, 0); }
    if (dbg.lights) for (const l of dbg.lights) lit(l[0], l[1], l[2], l[3]);
    if (dbg.hand) hand = dbg.hand;
    if (dbg.weather) for (const w of dbg.weather) put(w[0], 0, w[1], BIG, 9, w[2] || 0, w[3] || 0, 0, 0.3, w[4] || 0, 0, 0);
    if (dbg.creditors) for (const w of dbg.creditors) put(w[0], 0, w[1], BIG, 10, w[2] || 0, 0, 0, 0, w[3] || 0, 0, 0);
    if (dbg.appetites) for (const w of dbg.appetites) put(w[0], 0, w[1], BIG, 11, w[2] || 0, w[4] || 0, 0, 0, w[3] || 0, 0, 0);
    if (dbg.moths) for (const m of dbg.moths) put(m[0], 0, m[1], BIG, 5, m[2], m[3], 0, 0, 0, 0, 0);
    if (dbg.landlord) for (const w of dbg.landlord) { put(0, 0, w[0], 1, 12, w[1], w[2] || 0, 0, 0, w[3] || 0, 0, 0); if (w[0] > 61) farZ = Math.max(farZ, w[0] + 3); } // [[z, lit windows, sitting, phase]]
    if (dbg.movers) for (const m of dbg.movers) put(...m);
    // ---- rings, aim, light ----
    ring.fill(0);
    V.anim.rings.slice(-4).forEach((r, i) => { const o = i * 4; ring[o] = ((r.cell % 7) + 0.5 - 3.5) * 8; ring[o + 1] = (Math.trunc(r.cell / 7) + 0.5) * 8; ring[o + 2] = Math.max(0.001, (now - r.t0) / 600); ring[o + 3] = r.soft ? 1 : 0; });
    const d = V.drag;
    // what the landing will cover, by the rules' own sizes: generations 3 to 5 a plus of five, 6 and up three by three; the lamp three by three, or its row when Bent
    const gen = d && d.thing ? (d.thing.gen || 1) : 1;
    const shape = !d ? 0 : d.from === 'lamp' ? (S.lamp && S.lamp.bent ? 3 : 2) : gen >= 6 ? 2 : gen >= 3 ? 1 : 0;
    const aim = d && d.active && d.cell >= 0 ? [((d.cell % 7) + 0.5 - 3.5) * 8, (Math.trunc(d.cell / 7) + 0.5) * 8, 1, shape] : [0, 0, 0, 0];
    const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const tk = S.tick + V.alpha;
    gl.uniform2f(UN.res, W, H); gl.uniform4f(UN.vp, 0, 0, W, H); gl.uniform4f(UN.port, 0, 0, 0, 0); gl.uniform1f(UN.time, now / 1000);
    const ph0 = dbg.phase ? dbg.phase[0] : sm(240, 900, tk), ph1 = dbg.phase ? dbg.phase[1] : sm(6700, 7150, tk);
    // night seven: the room turns once the Landlord sits at the table (over 1.4 s; already turned if the page opened that way)
    if (!S.turned) turnAt = 0; else if (!turnAt) turnAt = now - 5000;
    const tq = turnAt ? Math.min(1, (now - turnAt) / 1400) : 0, roll = dbg.roll !== undefined && dbg.roll !== null ? dbg.roll : -0.42 * tq * tq * (3 - 2 * tq);
    gl.uniform4f(UN.phase, ph0, ph1, roll, farZ);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ctex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 56, 4, gl.RGBA, gl.FLOAT, cells); gl.uniform1i(UN.cells, 0);
    gl.uniform4fv(UN.movA, movA); gl.uniform4fv(UN.movB, movB); gl.uniform4fv(UN.movC, movC); gl.uniform1i(UN.movN, n);
    gl.uniform4fv(UN.ring, ring); gl.uniform4f(UN.aim, aim[0], aim[1], aim[2], aim[3]);
    { const ra = new Float32Array(8), ta = new Float32Array(8); rains.slice(0, 2).forEach((r, i) => ra.set(r, i * 4)); tides.slice(0, 2).forEach((t, i) => ta.set(t, i * 4)); gl.uniform4fv(UN.rain, ra); gl.uniform4fv(UN.tide, ta); }
    gl.uniform4fv(UN.gust, gust);
    { // night six: the clock's row ages (a sweep of light along it), a Bent clock's sorry (held in shadow), then it turns back (a shadow sweeps back)
      let ck = [0, 0, 0, 0]; const C = S.clock;
      if (C && C.at >= 0) {
        if (C.sorry) ck = [(C.sorry.row + 0.5) * 8, Math.max(0, Math.min(1, 1 - (C.sorry.at - tk) / 30)), 1, 1];
        else if (C.bent && tk - C.at >= 30 && tk - C.at < 54) ck = [(C.row + 0.5) * 8, (tk - C.at - 30) / 24, 2, 1];
        else if (!C.bent && tk - C.at < 24) ck = [(C.row + 0.5) * 8, (tk - C.at) / 24, 0, 1];
      }
      if (dbg.clock) ck = dbg.clock;
      gl.uniform4f(UN.clock, ck[0], ck[1], ck[2], ck[3]);
    }
    gl.uniform4fv(UN.light, light); gl.uniform4f(UN.hand, hand[0], hand[1], hand[2], hand[3]);
    // the sky above that cell, as a place on the picture: the fingers come down there
    { const pr = project(hand[0], 34, Math.max(0, hand[1])); gl.uniform4f(UN.hand2, (pr[0] - cssW / 2) / (cssH / 2), 0, 0, 0); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // a guest drawn close in a round frame (the big close shot, and the peepholes on the sill): its own small program
    let inPort = false;
    const round = (x0, y0, D, body, seed, glance, lean, age) => {
      const PP = lazy('port'); if (!PP) return;
      if (!inPort) { use(PP); gl.uniform1f(UN.time, now / 1000); gl.uniform4f(UN.phase, ph0, ph1, 0, 0); gl.enable(gl.SCISSOR_TEST); inPort = true; }
      gl.scissor(x0, y0, D, D); gl.viewport(x0, y0, D, D);
      gl.uniform4f(UN.vp, x0, y0, D, D); gl.uniform4f(UN.port, 1, body, seed, glance); gl.uniform4f(UN.port2, lean, age, 3.0, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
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
        round(x0, y0, D, bodyOf(t), seedOf(t), glance, knock(t.knock, (now + t.id * 977) % 3600), age / 1000);
      }
    }
    // who is waiting at the glass: up to three peepholes standing on the sill, in the three places the flat window uses.
    // Each shows its guest close, knocking its own rhythm; a bored one sways, one that is up to something shakes and looks at the sack.
    const waiting = dbg.guests || S.guests.slice(0, 3).map((id) => S.things[id]).filter(Boolean).map((t) => {
      let mood = 'polite'; try { mood = moodOf(S, t); } catch (_) {}
      return { body: bodyOf(t), seed: seedOf(t), beat: knock(t.knock, (now + t.id * 977) % 3600), id: t.id, mood };
    });
    if (waiting.length) {
      const kx = W / cssW, ORD = [3, 2, 4];
      waiting.forEach((g, i) => {
        const fid = g.mood === 'bored' ? Math.sin(now / 260 + (g.id || 0)) * 0.9 : g.mood === 'up' ? Math.sin(now / 45 + (g.id || 0)) * 0.7 : 0;
        const Dc = Math.min(L.cw * 0.98, 64) * (i ? 0.9 : 1) * (1 + 0.07 * (g.beat || 0));
        const D = Math.max(8, Math.round(Dc * kx)), x0 = Math.round((ORD[i] + 0.5) * L.cw * kx - D / 2), y0 = Math.round(1.5 * kx);
        round(x0, y0, D, g.body, g.seed, g.mood === 'up' ? 0.5 + 0.5 * Math.sin(now / 300) : 0, (g.beat || 0) + fid, 1);
      });
    }
    if (inPort) { gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, W, H); use(P_MAIN); }
    frames++;
  }
  function knock(k, ms) { let t = 0; for (const c of (k || 'LSS')) { const dd = c === 'L' ? 380 : 180; if (ms < t + dd) { const q = (ms - t) / dd; return q < 0.5 ? Math.sin(q * Math.PI * 2) : 0; } t += dd + 60; } return 0; }
  return { feed, resize, render, project, cellPoint, canvas: cv, isOff: () => off, shot: () => shot, reshoot: (id) => { seenHome.delete(id); }, stats: () => ({ scale, frames, w: cv.width, h: cv.height, off, minis: minis.size, waiting: mq.length }), debug: dbg, mini, miniVisitor, miniOf, prop, small, minis, peep: () => P_PORT !== false, pick };
}
