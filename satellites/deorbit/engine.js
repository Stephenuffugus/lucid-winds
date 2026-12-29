/* DEORBIT rules engine. No DOM, no three.js, no Math.random, no clock.
   The whole match is: two Planets, step(dt), and an event list the renderer reads.
   Runs in node for the balance sims in test/sim.mjs.

   THE BOARD. A sphere has no clean square grid, so the board is a cube blown up
   into a ball: 6 faces of N x N cells. The payoff is that EVERY straight line of
   cells closes into a band of exactly 4N cells around the world, in three
   directions, with no poles. 3N bands, and every cell sits on two of them.

   A frame {n,u,r,a,b} is "standing on a cell, facing somewhere": n face normal,
   u the way you face, r your right, a and b the cell along u and r. Walking over
   a face edge just swaps the axes. */

export const MAX = 6;            // layers of crust before a piece is crushed into the core
export const IRON = 8;           // block type for a meteor
export const Q = 1.19;           // each layer is this much bigger than the one below

// 7 lands. Offsets are [forward, right] from the anchor cell.
export const PIECES = [
  { id: 'I', land: 1, c: [[-1,0],[0,0],[1,0],[2,0]] },
  { id: 'L', land: 2, c: [[1,0],[0,0],[-1,0],[-1,1]] },
  { id: 'J', land: 3, c: [[1,0],[0,0],[-1,0],[-1,-1]] },
  { id: 'T', land: 4, c: [[0,-1],[0,0],[0,1],[1,0]] },
  { id: 'S', land: 5, c: [[0,-1],[0,0],[1,0],[1,1]] },
  { id: 'Z', land: 6, c: [[1,-1],[1,0],[0,0],[0,1]] },
  { id: 'O', land: 7, c: [[0,0],[0,1],[1,0],[1,1]] },
  { id: 'i', land: 1, c: [[-1,0],[0,0],[1,0]] },
  { id: 'v', land: 7, c: [[1,0],[0,0],[0,1]] }
];

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const neg = v => [-v[0], -v[1], -v[2]];

export class Grid {
  constructor(N) {
    this.N = N;
    this.C = 6 * N * N;
    this.frames = [];
    this.map = new Map();
    const faces = [
      [[0,0,1],[0,1,0],[1,0,0]], [[1,0,0],[0,1,0],[0,0,-1]], [[0,0,-1],[0,1,0],[-1,0,0]],
      [[-1,0,0],[0,1,0],[0,0,1]], [[0,1,0],[0,0,-1],[1,0,0]], [[0,-1,0],[0,0,1],[1,0,0]]
    ];
    for (const [n, u, r] of faces) for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
      const f = { n, u, r, a, b };
      this.map.set(this.key(f), this.frames.length);
      this.frames.push(f);
    }
    this.bands = []; this.cellBands = Array.from({ length: this.C }, () => []);
    const seen = new Set();
    for (let id = 0; id < this.C; id++) for (const f0 of [this.frames[id], this.turn(this.frames[id])]) {
      const ids = []; let f = f0;
      for (let k = 0; k < 4 * N; k++) { ids.push(this.id(f)); f = this.fwd(f, 1); }
      const k = ids.slice().sort((x, y) => x - y).join();
      if (seen.has(k)) continue;
      seen.add(k);
      ids.forEach(c => this.cellBands[c].push(this.bands.length));
      this.bands.push(ids);
    }
  }
  key(f) {
    const N = this.N, a = 2 * f.a + 1 - N, b = 2 * f.b + 1 - N;
    return [0, 1, 2].map(i => f.n[i] * N + f.u[i] * a + f.r[i] * b).join();
  }
  id(f) { return this.map.get(this.key(f)); }
  turn(f) { return { n: f.n, u: f.r, r: neg(f.u), a: f.b, b: this.N - 1 - f.a }; }
  fwd(f, k) {
    let { n, u, r, a, b } = f; const N = this.N;
    for (; k > 0; k--) if (++a >= N) { a = 0; const t = n; n = u; u = neg(t); }
    for (; k < 0; k++) if (--a < 0) { a = N - 1; const t = n; n = neg(u); u = t; }
    return { n, u, r, a, b };
  }
  right(f, k) {
    let { n, u, r, a, b } = f; const N = this.N;
    for (; k > 0; k--) if (++b >= N) { b = 0; const t = n; n = r; r = neg(t); }
    for (; k < 0; k++) if (--b < 0) { b = N - 1; const t = n; n = neg(r); r = t; }
    return { n, u, r, a, b };
  }
  // every way to stand a piece, worked out once: 4 facings on every cell
  spots(type) {
    const S = this.spotted || (this.spotted = []); if (S[type]) return S[type];
    return S[type] = this.frames.flatMap(f0 => { let f = f0; return [0, 1, 2, 3].map(() => { const at = f; f = this.turn(f); return { f: at, ids: this.place(type, at).map(c => c.id) }; }); });
  }
  // where a piece's cells are when its anchor stands on f. On the 8 cube corners
  // three cells meet instead of four, so a piece can fold onto itself there: the
  // doubled cell is dropped and the piece simply pinches.
  place(type, f) {
    const out = [], ids = new Set();
    for (const [df, dr] of PIECES[type].c) {
      const g = this.right(this.fwd(f, df), dr), id = this.id(g);
      if (!ids.has(id)) { ids.add(id); out.push({ id, f: g }); }
    }
    return out;
  }
}

export const TUNE = {
  crit: { 3: 74, 4: 126, 5: 182 },     // critical mass by world size
  ironMass: 2, denseMass: 2,           // meteors and crushed blocks weigh double
  attack: [0, 5, 12, 20, 28],          // meteors for 1, 2, 3, 4+ bands at once
  chainBonus: 4, grace: 1,             // more for a streak; how many pieces in a row may close nothing before it ends
  flight: 4.2,                         // seconds from a clear to the first impact
  swellAt: 80, swellRate: 0.0042,      // star starts swelling, critical mass shrinks per second
  fallSlow: 0.95, fallFast: 0.11,
  lock: 0.45, clearT: 0.5, settleT: 0.24,
  high: 6,                             // how much a bot dislikes each layer of height
  seen: 0.14                           // a drop kept from before the piece appeared waits this long
};

export class Planet {
  constructor(grid, seed, opts = {}) {
    this.g = grid; this.C = grid.C;
    this.cells = new Uint8Array(MAX * this.C);
    this.crit0 = opts.crit || TUNE.crit[grid.N];
    this.rand = rng(seed); this.rock = rng(seed ^ (opts.salt || 0x51ED));
    this.bag = []; this.next = []; this.hold = null; this.held = false;
    this.incoming = []; this.dense = 0; this.time = 0; this.ev = [];
    this.rev = 0; this.want = [];        // rev: up by one whenever a block comes or goes, so a renderer knows when to look again
    this.dead = false; this.state = 'wait'; this.t = 0.6; this.chain = 0; this.dry = 0; this.landed = false;
    this.cur = null; this.frame = grid.fwd(grid.frames[0], 1);
    this.stat = { bands: 0, sent: 0, best: 0, pieces: 0 };
    this.head = opts.head || 1;
    if (opts.start !== false) this.seedCrust(seed);
    while (this.next.length < 3) this.next.push(this.draw());
  }
  // both worlds open with the same half finished band, so the goal is on screen at once
  seedCrust(seed) {
    const r = rng(seed ^ 0xBEEF), g = this.g, L = 4 * g.N;
    let f = g.fwd(this.frame, 0); const gapAt = 1;
    const gap = Math.round(L * 0.32);
    for (let k = 0; k < L; k++) {
      const id = g.id(g.right(this.frame, k));
      if (k >= gapAt - 1 && k < gapAt - 1 + gap) continue;
      this.cells[id] = 1 + Math.floor(k / 3) % 7;
    }
  }
  draw() {
    if (!this.bag.length) {
      const b = PIECES.map((_, i) => i);
      for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
      this.bag = b;
    }
    return this.bag.pop();
  }
  at(l, c) { return l >= MAX ? 0 : this.cells[l * this.C + c]; }
  top(c) { for (let l = MAX - 1; l >= 0; l--) if (this.cells[l * this.C + c]) return l + 1; return 0; }
  mass() {
    let m = this.dense * TUNE.denseMass;
    for (let i = 0; i < this.cells.length; i++) if (this.cells[i]) m += this.cells[i] === IRON ? TUNE.ironMass : 1;
    return m;
  }
  crit() { return this.crit0 * Math.max(0.35, 1 - Math.max(0, this.time - TUNE.swellAt) * TUNE.swellRate); }
  load() { return this.mass() / this.crit(); }
  fallTime() {
    const m = Math.min(1, this.load());
    return Math.max(TUNE.fallFast, TUNE.fallSlow * Math.pow(1 - m * 0.86, 1.25) / this.head);
  }
  spawn(type) {
    if (type === undefined) { type = this.next.shift(); this.next.push(this.draw()); this.held = false; }
    this.cur = { type, frame: this.frame, rot: 0, alt: MAX + 1, lock: 0 };
    this.cur.cells = this.g.place(type, this.frame);
    this.state = 'play'; this.stat.pieces++;
    this.ev.push({ e: 'spawn' });
  }
  /* A press while there is no piece to act on (the blast, the landing) is kept and used on
     the next one: hold and turns as it appears, a drop a beat later so it is seen first. */
  keep(a) { if (this.dead) return false; const w = this.want; if (a === 'turn' ? w.filter(x => x === a).length < 3 : !w.includes(a)) w.push(a); return true; }
  spend() {
    const w = this.want; if (w.includes('hold')) { w.splice(w.indexOf('hold'), 1); this.swap(); }
    while (w.includes('turn')) { w.splice(w.indexOf('turn'), 1); this.rotate(); }
    if (w.length) this.cur.due = TUNE.seen; w.length = 0;
  }
  hits(cells, l) { if (l < 0) return true; for (const c of cells) if (this.at(l, c.id)) return true; return false; }
  layer() { return Math.ceil(this.cur.alt - 1e-6); }
  landing(cells = this.cur.cells, from = this.layer()) { let l = from; while (!this.hits(cells, l - 1)) l--; return l; }
  // frame is the VIEW frame (which way you face). rot is quarter turns of the piece on
  // top of it, so turning a piece never twists the camera or the controls.
  tryPut(frame, rot = this.cur.rot) {
    let pf = frame; for (let i = 0; i < rot; i++) pf = this.g.turn(pf);
    const cells = this.g.place(this.cur.type, pf);
    if (this.hits(cells, this.layer())) return false;
    this.cur.frame = this.frame = frame; this.cur.rot = rot; this.cur.cells = cells;
    if (this.cur.lock > 0 && (this.cur.slides = (this.cur.slides || 0) + 1) < 12) this.cur.lock = 0;
    return true;
  }
  beside(d, f = this.frame) { const g = this.g; return d === 'up' ? g.fwd(f, 1) : d === 'down' ? g.fwd(f, -1) : g.right(f, d === 'right' ? 1 : -1); }
  fits(d) {                            // would that step go through? asks, changes nothing
    if (this.state !== 'play') return !this.dead;
    let pf = this.beside(d); for (let i = 0; i < this.cur.rot; i++) pf = this.g.turn(pf);
    return !this.hits(this.g.place(this.cur.type, pf), this.layer());
  }
  move(d) {
    if (this.dead) return false;
    if (this.state !== 'play') { this.frame = this.beside(d); this.ev.push({ e: 'move', d }); return true; }   // no piece yet: line the world up for the next one
    const ok = this.tryPut(this.beside(d));
    this.ev.push({ e: ok ? 'move' : 'bump', d }); return ok;
  }
  rotate(dir = 1) {
    if (this.state !== 'play') return this.keep('turn');
    const g = this.g, f = this.cur.frame, rot = (this.cur.rot + (dir > 0 ? 1 : 3)) % 4;
    for (const k of [[0,0],[0,1],[0,-1],[1,0],[-1,0]]) if (this.tryPut(g.right(g.fwd(f, k[0]), k[1]), rot)) { this.ev.push({ e: 'turn' }); return true; }
    this.ev.push({ e: 'bump' }); return false;
  }
  swap() {
    if (this.state !== 'play') return this.keep('hold');
    if (this.held) return false;
    const t = this.cur.type, h = this.hold; this.hold = t;
    if (h === null) this.spawn(); else this.spawn(h);
    this.held = true; this.ev.push({ e: 'hold' }); return true;
  }
  drop() {
    if (this.state !== 'play') return this.keep('drop');
    const from = this.cur.alt; this.cur.alt = this.landing();
    this.lockNow(from); return true;
  }
  /* Gravity: a piece comes down whole until it touches, then every block of it falls to the
     ground of its own column. So no block ever covers a gap, any gap on the world can always
     be filled, and a bad landing costs height and weight, never the band. */
  rest(cells = this.cur.cells) { return cells.map(c => [this.top(c.id), c.id]); }
  lockNow(from) {
    const l = this.layer(), land = PIECES[this.cur.type].land, put = [];
    let crushed = 0;
    for (const [t, id] of this.rest()) if (t >= MAX) { this.dense++; crushed++; } else { this.cells[t * this.C + id] = land; put.push([t, id]); }
    this.ev.push({ e: 'lock', put, crushed, from: from === undefined ? l : from, l, land });
    this.rev++; this.cur = null; this.landed = true; this.resolve();
  }
  // what this piece would close if it landed here now: asks, changes nothing
  closes(cells = this.cur.cells) {
    const add = this.rest(cells), out = this.full();       // a band a meteor finished goes with this landing too
    for (const [l, id] of add) if (l < MAX) for (const b of this.g.cellBands[id]) {
      if (out.some(o => o[0] === l && o[1] === b)) continue;
      if (this.g.bands[b].every(c => this.cells[l * this.C + c] || add.some(a => a[0] === l && a[1] === c))) out.push([l, b]);
    }
    return out;
  }
  // full bands at every layer
  full() {
    const out = [];
    for (let l = 0; l < MAX; l++) for (let b = 0; b < this.g.bands.length; b++) {
      let ok = true;
      for (const c of this.g.bands[b]) if (!this.cells[l * this.C + c]) { ok = false; break; }
      if (ok) out.push([l, b]);
    }
    return out;
  }
  resolve() {
    const f = this.full();
    // the streak: closing again before two pieces in a row have closed nothing
    if (!f.length) { if (this.landed && ++this.dry > TUNE.grace) this.chain = 0; this.landed = false; this.state = 'wait'; this.t = 0.12; return; }
    if (this.landed) this.chain++; this.landed = false; this.dry = 0;
    const idx = new Set();
    for (const [l, b] of f) for (const c of this.g.bands[b]) idx.add(l * this.C + c);
    this.rev++; this.doomed = idx; this.state = 'clear'; this.t = TUNE.clearT;
    this.stat.bands += f.length; this.stat.best = Math.max(this.stat.best, this.chain);
    this.dense = Math.max(0, this.dense - 3 * f.length);
    let hit = TUNE.attack[Math.min(4, f.length)] + Math.max(0, this.chain - 1) * TUNE.chainBonus;
    const shot = Math.min(hit, this.incoming.length);   // your clear shoots down what is coming first
    this.incoming.splice(0, shot); hit -= shot;
    this.stat.sent += hit;
    this.ev.push({ e: 'clear', cells: [...idx].map(i => [Math.floor(i / this.C), i % this.C, this.cells[i]]), bands: f, chain: this.chain, send: hit, shot });
  }
  settle() {
    for (const i of this.doomed) this.cells[i] = 0;
    this.doomed = null; this.rev++;
    const moves = [];                    // a quake: every loose block falls home, which is where chains come from
    for (let c = 0; c < this.C; c++) {
      let w = 0;
      for (let l = 0; l < MAX; l++) { const v = this.cells[l * this.C + c]; if (v) { if (l !== w) { this.cells[w * this.C + c] = v; this.cells[l * this.C + c] = 0; moves.push([c, l, w]); } w++; } }
    }
    this.ev.push({ e: 'quake', moves }); this.state = 'settle'; this.t = TUNE.settleT;
  }
  receive(n) {
    // a volley comes down in one region, as a shower
    const g = this.g; let f = g.frames[Math.floor(this.rock() * this.C)];
    for (let i = 0; i < n; i++) {
      let h = f; const s = 1 + Math.floor(i / 5);
      h = g.right(g.fwd(h, Math.round((this.rock() * 2 - 1) * s)), Math.round((this.rock() * 2 - 1) * s));
      this.incoming.push({ id: g.id(h), t: TUNE.flight + i * 0.09 });
    }
    this.ev.push({ e: 'warn', n });
  }
  impact(id) {
    const l = this.top(id);
    if (l >= MAX) { this.dense++; this.ev.push({ e: 'rock', id, l: MAX, crushed: 1 }); return; }
    this.cells[l * this.C + id] = IRON; this.rev++;
    this.ev.push({ e: 'rock', id, l });
    if (this.cur) while (this.hits(this.cur.cells, this.layer()) && this.cur.alt < MAX + 2) this.cur.alt = this.layer() + 1;
  }
  step(dt) {
    if (this.dead) return;
    this.time += dt;
    for (const m of this.incoming) m.t -= dt;
    if (this.state === 'play' || this.state === 'wait') while (this.incoming.length && this.incoming[0].t <= 0) this.impact(this.incoming.shift().id);
    if (this.state === 'play' && this.cur.due > 0 && (this.cur.due -= dt) <= 0) this.drop();
    if (this.state === 'play') {
      const c = this.cur, fl = this.layer();
      if (this.hits(c.cells, fl - 1)) {
        if (c.alt > fl) c.alt = fl;
        c.alt = Math.max(fl, c.alt - dt / this.fallTime()); c.lock += dt;
        if (c.lock > TUNE.lock) this.lockNow();
      } else { c.lock = 0; c.alt -= dt / this.fallTime() * (this.soft ? 9 : 1); if (this.hits(c.cells, this.layer())) c.alt = this.layer() + 1; }
    } else {
      this.t -= dt;
      if (this.t <= 0) {
        if (this.state === 'clear') this.settle();
        else if (this.state === 'settle') this.resolve();
        else { this.spawn(); if (this.want.length) this.spend(); }
      }
    }
    if (this.load() >= 1 && this.state !== 'clear' && this.state !== 'settle') { this.dead = true; this.cur = null; this.ev.push({ e: 'dead' }); }
  }
}

/* The rival. It reads its own board only and plays by the same rules. */
export const RIVALS = [
  { id: 'pip',    name: 'Pip',    line: 'A mossy little moon. Takes its time.', pace: 6.2,  slip: 0.34 },
  { id: 'cinder', name: 'Cinder', line: 'Hot headed. Clears one band at a time.', pace: 4.1, slip: 0.16 },
  { id: 'boreal', name: 'Boreal', line: 'Cold and tidy. Rarely misses a gap.',   pace: 2.7,  slip: 0.06 },
  { id: 'umbra',  name: 'Umbra',  line: 'Has never once been hit by a star.',     pace: 1.8,  slip: 0 }
];

export function bestSpot(p, type, slip, rand) {
  const g = p.g, C = p.C, tops = new Uint8Array(C), fill = [];
  for (let c = 0; c < C; c++) tops[c] = p.top(c);
  for (let l = 0; l < MAX; l++) fill.push(g.bands.map(b => { let n = 0; for (const c of b) if (p.cells[l * C + c]) n++; return n; }));
  let best = null, bs = -1e9; const L = 4 * g.N, B = g.bands.length, add = new Uint8Array(MAX * B), hit = [];
  for (const { f, ids } of g.spots(type)) {
    let s = 0; hit.length = 0;
    for (const c of ids) {                 // every block goes to its own ground
      const l = tops[c]; if (l >= MAX) { s -= 60; continue; }
      s -= l * TUNE.high; for (const b of g.cellBands[c]) { const k = l * B + b; if (!add[k]) hit.push(k); add[k]++; }
    }
    for (const k of hit) { const n = add[k], v = fill[(k / B) | 0][k % B] + n; add[k] = 0; s += v === L ? 120 : n * 14 * Math.pow(v / L, 2.4); }
    s += rand() * (0.5 + slip * 60);
    if (s > bs) { bs = s; best = f; }
  }
  return { f: best, s: bs };
}

export class Bot {
  constructor(planet, rival, seed) { this.p = planet; this.r = rival; this.rand = rng(seed); this.wait = 0; this.stage = 0; }
  step(dt) {
    const p = this.p;
    if (p.state !== 'play') { this.stage = 0; this.wait = 0; return; }
    this.wait += dt;
    const pace = this.r.pace * (0.8 + 0.2 * Math.max(0, 1 - p.load()));
    if (this.stage === 0) { this.goal = bestSpot(p, p.cur.type, this.r.slip, this.rand).f; this.stage = 1; }
    if (this.stage === 1 && this.wait > pace * 0.55) { p.tryPut(this.goal, 0); this.stage = 2; }
    if (this.stage === 2 && (this.wait > pace || p.cur.lock > 0.3)) { p.drop(); this.stage = 0; }
  }
}

export class Match {
  constructor({ N = 4, seed = 1, rival = null, two = false }) {
    this.grid = new Grid(N); this.p = [new Planet(this.grid, seed, { salt: 11 })];
    this.solo = !rival && !two;
    if (!this.solo) this.p.push(new Planet(this.grid, seed, { salt: 77 }));
    this.bot = rival ? new Bot(this.p[1], rival, seed + 5) : null;
    this.over = null; this.t = 0; this.wave = 22;
  }
  step(dt) {
    if (this.over !== null) return;
    this.t += dt;
    if (this.bot) this.bot.step(dt);
    if (this.solo && this.t > this.wave) { this.p[0].receive(2 + Math.floor(this.t / 45)); this.wave += Math.max(9, 22 - this.t / 20); }
    this.p.forEach(q => q.step(dt));
    this.p.forEach((q, i) => {
      for (const e of q.ev) {
        if (e.seen) continue; e.seen = true;
        if (e.e === 'clear' && e.send > 0 && this.p[1 - i]) this.p[1 - i].receive(e.send);
        if (e.e === 'dead' && this.over === null) this.over = i;
      }
    });
  }
}
