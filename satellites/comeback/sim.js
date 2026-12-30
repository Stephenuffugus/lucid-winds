// The game. No drawing, sound, clock or browser. Same seed + same inputs = same game.
// The point of the game: climb the machine. Every floor has its own rule (doors, climb, swarm, vault, core) and the juggling never stops between them. Power only drops when something goes wrong; heat keeps climbing until it does.
// Inputs: cover(pad, on), flick(pad, angle, power, curve), choose(i), step(). Outputs: S (state) and drain() (events).
// Three pads, two thumbs. A thumb that is on a pad catches whatever lands there; there is no catch button. Flicking throws it.
// Nothing ever waits in the air: every flight runs at its own natural speed.
// Two kinds of flight. LIVE: real bounces, stepped 120 times a second (flyStep). PATH: a fixed curve (rails, the vortex, the last drop to a pad).
(function (root) {
  const { TUNING: K, JOBS, PERKS, TABLES, ROOMS, MACHINES } = typeof module !== 'undefined' ? require('./table.js') : root.CB;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u;
  const bez = (p, u) => { const v = 1 - u, w = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u], f = i => w[0] * p[0][i] + w[1] * p[1][i] + w[2] * p[2][i] + w[3] * p[3][i]; return { x: f(0), y: f(1), d: f(2) }; };
  const EASE = { out: t => 1 - Math.pow(1 - t, 1.5), home: t => t * (0.7 + 0.3 * t), flat: t => t };

  // The throw IS the flick: it leaves the hand along the flicked angle, at a speed and for a distance set by flick speed.
  // Then it curls home. Everything solid in between really bounces it.
  const at = (s, u) => bez(s.p || s, u), top = T => T.length * 0.965;
  function planThrow(table, hand, angle, power, curve) {
    const h = table.hands[hand], a = clamp(angle, -K.maxAngle, K.maxAngle), p = clamp(power, 0, 1), c = clamp(curve || 0, -1, 1) * K.bend, L = mix(K.reach[0], K.reach[1], p), v = mix(K.launch[0], K.launch[1], p);
    const lean = Math.abs(h.x) > 0.5 ? -Math.sign(h.x) : a > 0.06 ? 1 : a < -0.06 ? -1 : 0;
    return { hand, angle: a, L, q: { x: h.x, d: 0.01, vx: Math.sin(a) * v, vd: Math.cos(a) * v, left: L, L, bend: c / L, lean, n: 0, age: 0 } };
  }
  // The last drop: leaves the way it was flying, bends to the pad.
  function homePath(table, q, pad) {
    const R = table.reach, H = table.hands[pad], v = Math.hypot(q.vx, q.vd) || 1, ux = q.vx / v, ud = q.vd / v, turn = 0.35 + q.d * 0.18, X = n => clamp(n, -R, R), y = q.y || 1.4;
    return [[q.x, y, q.d], [X(q.x + ux * turn), y, clamp(q.d + ud * turn, 0.5, table.length)], [X(H.x + clamp(q.x - H.x, -1, 1)), 1.2, Math.max(0.9, q.d * 0.42)], [H.x, 0.5, 0]];
  }
  const wantX = q => { const v = Math.hypot(q.vx, q.vd) || 1; return q.n ? q.x + q.vx / v * 2.5 : q.x * 0.8 + q.vx / v * (1 + (q.L || 8) * 0.06) + (q.lean || 0) * Math.min(2.8, 0.6 + (q.L || 8) * 0.22); };
  function bezLen(p) { let l = 0, q = bez(p, 0); for (let i = 1; i <= 12; i++) { const n = bez(p, i / 12); l += Math.hypot(n.x - q.x, n.d - q.d); q = n; } return l; }
  function posAt(f, t) { let s = f.segs[0]; for (const q of f.segs) if (t >= q.t0) s = q; return at(s, EASE[s.e](clamp((t - s.t0) / s.dur, 0, 1))); }

  // ---- What is solid, and which way it pushes ----
  const SOLID = { bumper: 1, post: 1, sling: 1, wall: 1, target: 1, mover: 1, mill: 1 }, ROUND = { star: 0.5, vortex: 0.5, portal: 0.6, lock: 0.6, door: 1 }, TAKES = { ramp: 1, vortex: 1, portal: 1, lock: 1 };
  const devX = (D, t) => D.kind === 'mover' ? D.x + D.range * Math.sin(t * 2 * Math.PI / D.period) : D.x;
  function ends(D, t) { // the line a flat thing occupies right now
    if (D.a) return [D.a[0], D.a[1], D.b[0], D.b[1]]; if (D.h) return [D.x, D.d - D.h / 2, D.x, D.d + D.h / 2];
    if (D.kind === 'mill') { const A = t * D.w0, c = Math.cos(A) * D.len, s = Math.sin(A) * D.len; return [D.x - c, D.d - s, D.x + c, D.d + s]; }
    const x = devX(D, t); return [x - D.w / 2, D.d, x + D.w / 2, D.d];
  }
  function solidHit(D, q, t) { // null, or the push direction and how deep it is
    let cx = D.x, cd = D.d, r = D.r || 0.08; const far = (D.r || D.len || 1.5) + 1.2; if (Math.abs(D.d - q.d) > far) return null;
    if (!(D.kind === 'bumper' || D.kind === 'post')) { const e = ends(D, t), ex = e[2] - e[0], ed = e[3] - e[1], u = clamp(((q.x - e[0]) * ex + (q.d - e[1]) * ed) / (ex * ex + ed * ed), 0, 1); cx = e[0] + ex * u; cd = e[1] + ed * u; }
    const nx = q.x - cx, nd = q.d - cd, m = Math.hypot(nx, nd), lim = r + K.rang; if (m >= lim) return null; if (m < 1e-6) return { nx: 0, nd: -1, deep: lim, cx, cd };
    return { nx: nx / m, nd: nd / m, deep: lim - m, cx, cd };
  }
  // Turn velocity off a surface, push clear of it, and give it its kick.
  function bounce(q, h, kind, spring) {
    const dot = q.vx * h.nx + q.vd * h.nd; if (dot < 0) { q.vx -= 2 * dot * h.nx; q.vd -= 2 * dot * h.nd; } q.x += h.nx * h.deep; q.d += h.nd * h.deep;
    if (kind === 'mill' || kind === 'bumper' || kind === 'sling') { q.vx += h.nx * 8; q.vd += h.nd * 8; }
    const v = Math.hypot(q.vx, q.vd) || 1, to = Math.min(K.fastest, Math.max(v, K.kick[kind] || 0, K.cruise * 0.8)); q.vx *= to / v; q.vd *= to / v; q.bend = 0; q.left = Math.max(kind === 'target' || kind === 'post' || kind === 'wall' ? Math.min(q.left, 6) : 0, (K.carry[kind] || 0) * (K.kick[kind] ? spring || 1 : 1)); q.n++;
  }
  // One step of free flight. on(D, hit) is told about every device met; returns 'home' when it is time to drop to a pad, 'took' when on() returned true.
  function flyStep(table, q, dt, t, skip, on) {
    q.age += dt; const tired = q.age > K.maxAir || q.n >= K.maxBounce; let v = Math.hypot(q.vx, q.vd), h = Math.atan2(q.vx, q.vd); v += (K.cruise - v) * Math.min(1, K.ease * dt);
    if (q.left > 0 && !tired) { h += (q.bend || 0) * v * dt; q.left -= v * dt; }
    else { q.left = 0; if (q.d <= K.line) return 'home'; const tx = q.n ? q.x * 0.5 : (q.lean || 0) * 2.4, to = Math.atan2(tx - q.x, -q.d); let k = to - h; k = Math.atan2(Math.sin(k), Math.cos(k)); if (Math.abs(k) > 2.4 && (q.lean || q.x)) k = Math.abs(k) * (q.n || !q.lean ? -Math.sign(q.x) || 1 : Math.sign(q.lean)); const m = v / K.turn * dt; h += clamp(k, -m, m); }
    q.vx = Math.sin(h) * v; q.vd = Math.cos(h) * v; if (q.vd < 0 && q.d <= K.line) return 'home';
    const a = { x: q.x, d: q.d }; q.x += q.vx * dt; q.d += q.vd * dt;
    // The cabinet: side walls, and an arch at the top
    const R = table.reach, T = top(table), C = table.arch, side = (nx, nd, deep) => { const h = { nx, nd, deep }, out = q.vx * nx + q.vd * nd < 0; if (out) { const left = q.left, b = q.bend, n = q.n; bounce(q, h, 'side'); q.left = left; q.n = n; q.bend = -b || 0; if (on) on(null, h); } else { q.x += nx * deep; q.d += nd * deep; } };
    if (Math.abs(q.x) > R - C && q.d > T - C) { const s = Math.sign(q.x), ox = q.x - s * (R - C), od = q.d - (T - C), m = Math.hypot(ox, od); if (m > C) side(-ox / m, -od / m, m - C); }
    else if (q.d > T) side(0, -1, q.d - T); else if (Math.abs(q.x) > R) side(-Math.sign(q.x), 0, Math.abs(q.x) - R);
    for (const D of table.devices) {
      if (Math.abs(D.d - q.d) > 3 || skip(D)) continue;
      if (SOLID[D.kind]) { if (tired) continue; const h = solidHit(D, q, t); if (h && on(D, h)) return 'took'; }
      else if (touch(D, a, q) && !(tired && TAKES[D.kind]) && on(D, null)) return 'took';
    }
    return null;
  }
  function touch(D, a, b) {
    if (D.kind in ROUND) return Math.hypot(b.x - D.x, b.d - D.d) < D.r + K.rang * ROUND[D.kind];
    const across = (a.d - D.d) * (b.d - D.d) <= 0 && a.d !== b.d; if (D.kind === 'ramp' && b.d < a.d) return false;
    return across && Math.abs(b.x - D.x) < D.w / 2 + (D.kind === 'ramp' ? 0 : 0.15);
  }
  // Where would this throw go? Used by aim help, the bot and the tests. Same steps as the real thing, with everything standing where it is now.
  function predict(table, plan, o) {
    const q = Object.assign({}, plan.q), hits = [], pts = [{ x: q.x, d: q.d }], down = new Set(), max = (o && o.max) || 9, t0 = (o && o.t) || 0; let t = 0, end = null;
    while (!end && t < max) { t += K.step; end = flyStep(table, q, K.step, t0 + t, D => down.has(D) || !!(o && o.skip && o.skip(D)), (D, h) => { if (!D) return false; if (!hits.includes(D)) hits.push(D); if (h) { if (D.kind === 'target') down.add(D); bounce(q, h, D.kind); } return !!TAKES[D.kind]; }); if (Math.round(t / K.step) % 4 === 0) pts.push({ x: q.x, d: q.d }); }
    let pad = -1; if (end === 'home') { const x = wantX(q); pad = 0; table.hands.forEach((H, i) => { if (Math.abs(H.x - x) < Math.abs(table.hands[pad].x - x)) pad = i; }); const P = homePath(table, q, pad); for (let i = 1; i <= 8; i++) { const b = bez(P, i / 8); pts.push({ x: b.x, d: b.d }); } t += Math.max(0.16, bezLen(P) / K.homeSpeed); }
    return { hits, pts, time: t, n: q.n, pad, end };
  }

  function createSim({ seed = 1, assist = K.assist, practice = false, from = 0 }) {
    let table = TABLES[0];
    const S = { table, t: 0, tick: 0, real: 0, speed: K.speed0, phase: 'play', over: false, practice, score: 0, machine: 0, floor: 0, floors: MACHINES[0], mode: 'doors', climbed: 0, live: true, rise: null, prev: null, blocks: [], bugs: [], lift: 0, rowsLeft: 0, waves: 0, waveAt: 0, birdAt: K.birdEvery, vault: null, beam: null, doorSets: 0, power: K.power, maxPower: K.power, stage: 0, goal: K.base, chain: 0, best: 0, flow: 0, catches: 0, quicks: 0, drops: 0, heat: 0, topHeat: 0, warm: 0, bombAt: 12, bombs: 0, dodged: 0, lost: {},
      rangs: [], hands: table.hands.map(h => ({ x: h.x, held: null, on: false, left: -9, buf: null, since: 0 })), dev: {}, feed: [], events: [],
      doors: [], job: null, loot: [], hauled: 0, key: null, boss: null, shots: [], offers: null, jobsDone: 0, bosses: 0, stageAt: 0,
      perk: { magnet: 1, window: 1, damage: 0, bag: K.bag, arms: 0, tough: 1, spill: 0, pierce: 0, guard: 1, spring: 1 }, perks: [], locks: [], multi: 0, bounces: 0, topRattle: 0, pins: null };
    let id = 1, rs = seed >>> 0; const rnd = () => { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return rs / 4294967296; };
    const emit = (type, o) => S.events.push(Object.assign({ type, t: S.t }, o)), air = () => S.rangs.filter(r => r.state === 'air'), inPlay = () => S.rangs.filter(r => !r.bomb).length + S.feed.length;
    const add = (pts, at, label) => { const m = Math.max(1, air().length) * Math.min(K.chainMax, 1 + Math.floor(S.chain / 20)) * (1 + S.heat) * (S.multi > S.t ? 2 : 1); S.score += pts * m; emit('score', { pts: pts * m, m, at, label }); };
    const charge = n => { S.power = clamp(S.power + n, 0, S.maxPower); if (S.power <= 0 && !S.practice) { S.over = true; S.phase = 'over'; emit('over', { score: S.score }); } };
    const pace = () => { S.speed = Math.min(K.speedMax, K.speed0 + K.stageSpeed * S.stage + K.heatSpeed * S.heat); };
    const setHeat = n => { n = Math.max(0, n); if (n === S.heat) return; const up = n > S.heat; S.heat = n; S.topHeat = Math.max(S.topHeat, n); if (up && n % 3 === 0) S.goal = Math.min(K.max, S.goal + 1); pace(); emit('heat', { n, up }); };
    const cool = () => { S.warm = 0; if (S.power < S.maxPower * K.heatEase) setHeat(S.heat - 1); };
    const scale = n => Math.ceil(n * (1 + K.stageGoals * S.stage));

    // ---- Floors ----
    const mode = () => S.mode, lose = (why, n, at) => { if (S.over) return; n = Math.round(n * (why === 'miss' || why === 'drop' ? 1 : S.perk.guard) * S.perk.tough); S.lost[why] = (S.lost[why] || 0) + n; emit('lose', { why, n, at }); charge(-n); };
    // Nothing is cleared from the air between floors: the old floor slides down, the new one slides in, you keep juggling.
    function enter(i) {
      const first = !S.climbed && !S.prev; S.floor = i; S.mode = S.floors[i]; S.prev = table;
      table = S.table = S.mode === 'doors' ? TABLES[S.doorSets++ % TABLES.length] : ROOMS[S.mode]; S.dev = {}; table.devices.forEach(D => { S.dev[D.id] = { down: false, on: false, at: -9, up: 0 }; });
      S.loot = []; S.shots = []; S.pins = null; S.blocks = []; S.bugs = []; S.key = null; S.job = null; S.boss = null; S.vault = null; S.beam = null; S.doors = [];
      S.rise = first ? null : { t0: S.t, dur: K.riseTime * S.speed }; S.live = first; S.stageAt = S.t + (S.rise ? S.rise.dur : 0); if (first) setup();
      emit('floor', { n: i, of: S.floors.length, mode: S.mode, name: table.name, machine: S.machine });
    }
    function setup() { // the floor has arrived
      S.live = true; S.rise = null; S.prev = null; const m = S.mode;
      if (m === 'doors') { const pool = JOBS.slice(), pick = []; if (!S.climbed) pick.push(pool.splice(0, 1)[0]); while (pick.length < 3) pick.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]); S.doors = pick.map(j => ({ job: j, done: false })); }
      if (m === 'climb') { S.rowsLeft = scale(K.climbRows); S.rowD = 14; for (let i = 0; i < 5; i++) blockRow(); }
      if (m === 'pins') S.pins = { n: 0, need: scale(K.pinsNeed) };
      if (m === 'swarm') { S.waves = K.waves + (S.stage > 2 ? 1 : 0); S.waveAt = S.t + 0.5; }
      if (m === 'vault') { S.vault = { n: 0, need: scale(K.vaultNeed), end: S.t + K.vaultTime * S.speed }; S.beam = { d: 15, on: false }; for (const D of table.devices) if (D.kind === 'target' && rnd() < 0.5) spill(D, 1); }
      if (m === 'core') wake();
      emit('live', { mode: m });
    }
    function clearFloor() { S.climbed++; S.goal = Math.min(K.max, S.goal + 1); add(10000, { x: 0, y: 1, d: 8 }, null); charge(K.gainFloor); emit('floorClear', { mode: S.mode }); if (S.floor + 1 < S.floors.length) enter(S.floor + 1); }
    function offer(why) { const pool = PERKS.slice(), o = []; while (o.length < 3) o.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]); S.offers = o; S.after = why; S.phase = 'choose'; }
    // What to do right now, in words and numbers. Any screen can show this as is.
    function objective() {
      if (S.phase === 'choose') return { text: 'Pick an upgrade' }; if (!S.live) return { text: 'Climbing. Keep juggling' }; const m = S.mode;
      if (m === 'doors') return S.job ? { text: S.job.id === 'courier' ? (S.rangs.some(r => r.key) ? 'Take the key to door ' + (S.job.door + 1) : 'Fetch the key') : S.job.name, n: Math.min(S.job.n, S.job.need), need: S.job.need } : { text: 'Hit a door to start its job', n: S.doors.filter(d => d.done).length, need: K.doorsNeeded };
      if (m === 'climb') return { text: 'Smash the blocks', left: S.rowsLeft + new Set(S.blocks.map(b => b.row)).size };
      if (m === 'pins') return { text: 'Rattle the pins', n: Math.min(S.pins.n, S.pins.need), need: S.pins.need };
      if (m === 'swarm') return { text: 'Swat the bugs', left: S.bugs.filter(b => b.kind !== 'bird').length, wave: K.waves + (S.stage > 2 ? 1 : 0) - S.waves };
      if (m === 'vault') return { text: S.beam.on ? 'Beam on, it takes sparks' : 'Bring sparks home', n: Math.min(S.vault.n, S.vault.need), need: S.vault.need, time: Math.max(0, Math.ceil((S.vault.end - S.t) / S.speed)) };
      return { text: 'Break the core', n: S.boss ? S.boss.max - S.boss.hp : 0, need: S.boss ? S.boss.max : 0 };
    }

    // ---- Climb: rows of blocks slide toward your hands ----
    function blockRow() { if (S.rowsLeft <= 0) return; S.rowsLeft--; const n = 8, gap = Math.floor(rnd() * n), row = S.rowsLeft; for (let i = 0; i < n; i++) if (i !== gap && rnd() < 0.86) S.blocks.push({ x: (i - 3.5) * 1.55, d: S.rowD, hp: rnd() < 0.12 + 0.08 * S.stage ? 2 : 1, row, at: -9 }); S.rowD += K.climbGap; }
    // ---- Swarm: bugs with different habits ----
    function bug(kind, x, d) { S.bugs.push({ kind, x, d, x0: x, hp: kind === 'brute' ? 3 : 1, t: S.t, at: -9, v: (kind === 'brute' ? 0.7 : kind === 'dart' ? 1.7 : 1) * K.bugSpeed * (1 + 0.1 * S.stage) }); }
    function wave() { S.waves--; const n = K.waveSize + S.stage + (K.waves - S.waves); for (let i = 0; i < n; i++) { const q = rnd(); bug(q < 0.45 ? 'drone' : q < 0.7 ? 'weaver' : q < 0.88 ? 'dart' : 'brute', (rnd() - 0.5) * 10, table.length - 3 + i * 0.9); } emit('wave', { left: S.waves }); }
    function moveModes(dt) {
      if (S.mode === 'climb' && S.live) { const front = S.blocks.reduce((m, b) => Math.min(m, b.d), S.rowD), v = K.climbSpeed * (1 + 0.12 * S.stage) * (1 + Math.max(0, front - 11) * 0.8) * dt; S.lift += v; // clear the way and you climb faster
         S.rowD -= v; for (const b of S.blocks) b.d -= v; while (S.rowsLeft > 0 && S.rowD < 30) blockRow();
        for (const b of S.blocks.slice()) if (b.d < 1.6) { S.blocks.splice(S.blocks.indexOf(b), 1); emit('crash', { at: { x: b.x, d: b.d } }); lose('block', K.costBlock, { x: b.x, d: 2 }); if (S.over) return; }
        if (!S.blocks.length && S.rowsLeft <= 0) { clearFloor(); return; } }
      if (S.mode === 'swarm' && S.live) { if (S.waves > 0 && S.t >= S.waveAt && !S.bugs.some(b => b.kind !== 'bird' && b.d > 14)) { wave(); S.waveAt = S.t + 3; } if (S.waves <= 0 && !S.bugs.some(b => b.kind !== 'bird')) { clearFloor(); return; } }
      if (S.vault) { S.beam.d = 16 + 5.5 * Math.sin((S.t - S.stageAt) * 0.6); S.beam.on = (S.t - S.stageAt) % 4.6 > 2.6; if (S.t >= S.vault.end) { emit('alarm', {}); S.vault = null; lose('alarm', K.costVault, { x: 0, d: 4 }); if (!S.over) clearFloor(); return; } }
      if (S.live && S.t >= S.birdAt) { S.birdAt = S.t + K.birdEvery; const s = rnd() < 0.5 ? 1 : -1; S.bugs.push({ kind: 'bird', x: -6.2 * s, x0: -6.2 * s, s, d: 12 + rnd() * 10, hp: 1, t: S.t, at: -9, v: 0 }); emit('bird', {}); }
      for (const b of S.bugs.slice()) { const a = S.t - b.t; b.d -= b.v * dt; if (b.kind === 'weaver') b.x = clamp(b.x0 + Math.sin(a * 2.2) * 2.4, -5.6, 5.6); if (b.kind === 'dart') b.x += (S.hands[b.x0 > 1.6 ? 2 : b.x0 < -1.6 ? 0 : 1].x - b.x) * dt * 0.5; if (b.kind === 'bird') { b.x += b.s * 3 * dt; b.d += Math.sin(a * 4) * dt * 1.5; }
        if (b.kind === 'bird' ? Math.abs(b.x) > 6.6 : b.d < 1) { S.bugs.splice(S.bugs.indexOf(b), 1); if (b.kind !== 'bird') { emit('leak', { at: { x: b.x, d: b.d } }); lose('bug', K.costBug, { x: b.x, d: 2 }); if (S.over) return; } } }
    }
    // A boomerang in flight against everything that moves. Returns true when it was sent home.
    function fight(r) {
      const p = r.pos, f = r.f;
      for (const b of S.rangs.slice()) if (b.bomb && b.pos.d > 2.5 && Math.hypot(b.pos.x - p.x, b.pos.d - p.d) < 1) { S.rangs.splice(S.rangs.indexOf(b), 1); add(1000, { x: b.pos.x, y: 1, d: b.pos.d }, null); emit('defuse', { at: { x: b.pos.x, d: b.pos.d } }); }
      for (const b of S.bugs.slice()) if (S.t - b.at > 0.3 && Math.hypot(b.x - p.x, b.d - p.d) < (b.kind === 'brute' ? 1 : 0.8)) { b.at = S.t; b.hp -= 1 + (r.charge ? 1 : 0); if (b.hp > 0) { emit('dent', { at: { x: b.x, d: b.d } }); continue; } S.bugs.splice(S.bugs.indexOf(b), 1); add(b.kind === 'bird' ? 3000 : 400, { x: b.x, y: 1, d: b.d }, null); emit('pop', { kind: b.kind, at: { x: b.x, d: b.d } }); if (b.kind === 'bird') spillAt(b.x, b.d, 5); else if (rnd() < K.bugLoot) spillAt(b.x, b.d, 1); }
      for (const b of S.blocks.slice()) { const ox = p.x - b.x, od = p.d - b.d, px = 0.75 + K.rang * 0.7 - Math.abs(ox), pd = 0.3 + K.rang - Math.abs(od); if (px <= 0 || pd <= 0 || S.t - b.at < 0.12) continue;
        b.at = S.t; b.hp -= 1 + (r.charge ? 1 : 0); f.smash = (f.smash || 0) + 1; if (b.hp <= 0) { S.blocks.splice(S.blocks.indexOf(b), 1); add(200, { x: b.x, y: 1, d: b.d }, null); if (rnd() < K.blockLoot) spillAt(b.x, b.d, 1); } emit('smash', { at: { x: b.x, d: b.d }, broke: b.hp <= 0 });
        if (f.live && f.smash > S.perk.pierce) { r.charge = 0; knock(r, px < pd ? { nx: Math.sign(ox) || 1, nd: 0, deep: px } : { nx: 0, nd: Math.sign(od) || 1, deep: pd }, 'block', b); break; } }
      if (S.beam && S.beam.on && S.live && r.bag && r.from && (r.from.d - S.beam.d) * (p.d - S.beam.d) <= 0) { const n = r.bag; r.bag = 0; spillAt(p.x, S.beam.d + 2, n); emit('beam', { at: { x: p.x, d: p.d } }); }
      r.from = p; return false;
    }
    const doorDev = i => table.devices.find(D => D.kind === 'door' && D.n === i);
    function openDoor(i) { const J = S.doors[i].job; S.job = { door: i, id: J.id, name: J.name, tag: J.tag, n: 0, need: scale(J.need) }; if (J.id === 'courier') dropKey(); emit('job', { name: J.name }); }
    function dropKey() { S.key = { x: (rnd() - 0.5) * table.reach * 1.5, d: table.length * (0.4 + rnd() * 0.3) }; }
    function progress(tag, n) {
      if (!S.job || S.job.tag !== tag) return; S.job.n += n || 1;
      if (S.job.n >= S.job.need) { S.doors[S.job.door].done = true; S.jobsDone++; S.key = null; for (const r of S.rangs) r.key = false; add(5000, { x: 0, y: 1, d: 8 }, null); const left = K.doorsNeeded - S.doors.filter(d => d.done).length; emit('jobDone', { name: S.job.name, left }); S.job = null; charge(K.gainJob); if (left <= 0) clearFloor(); }
    }
    function wake() { const hp = scale(K.bossHp); S.boss = { hp, max: hp, x: 0, d: table.boss.d, r: table.boss.r, at: -9, next: S.t + 3 }; emit('boss', { hp }); }
    function hurt(r) {
      const Z = S.boss, dmg = 1 + (r.charge || 0) + S.perk.damage; Z.hp -= dmg; Z.at = S.t; add(500 * dmg, { x: Z.x, y: 1, d: Z.d }, null); emit('bossHit', { dmg, hp: Math.max(0, Z.hp), at: { x: Z.x, d: Z.d } }); r.charge = 0;
      if (Z.hp <= 0) { S.boss = null; S.shots = []; S.bugs = []; S.bosses++; S.climbed++; add(50000, { x: 0, y: 1, d: 8 }, null); charge(S.maxPower); offer('machine'); emit('stageClear', { n: S.stage }); }
    }
    function choose(i) {
      if (S.phase !== 'choose') return; const P = S.offers[i]; if (P.add) for (const k in P.add) S.perk[k] += P.add[k]; if (P.mul) for (const k in P.mul) S.perk[k] *= P.mul[k]; if (P.battery) { S.maxPower += P.battery; S.power += P.battery; } S.perks.push(P.id); S.offers = null; S.phase = 'play';
      if (S.after === 'machine') { S.stage++; S.machine++; S.floors = MACHINES[S.machine % MACHINES.length]; S.goal = K.base + S.perk.arms + 1; pace(); enter(0); } else clearFloor();
    }
    // What the player should be aiming at right now. The screen lights exactly these.
    function wants(D) {
      if (S.mode === 'vault' || S.mode === 'core') return D.kind === 'target'; if (S.mode === 'pins') return D.kind === 'bumper' || D.kind === 'mill'; if (S.mode !== 'doors') return false; if (!S.job) return D.kind === 'door' && !!S.doors[D.n] && !S.doors[D.n].done;
      if (S.job.id === 'courier') return D.kind === 'door' && D.n === S.job.door && S.rangs.some(r => r.key);
      return D.tag === S.job.tag || (S.job.tag === 'multi' && D.kind === 'lock') || (S.job.tag === 'combo' && D.kind === 'bumper') || (S.job.tag === 'row' && D.kind === 'star' && !S.dev[D.id].on) || (S.job.tag === 'loot' && D.kind === 'target' && !S.dev[D.id].down);
    }

    // ---- Loot: knocked loose by hits, picked up in flight, yours only when you catch the boomerang ----
    function spill(D, n) { for (let i = 0; i < n && S.loot.length < 22; i++) { const x = clamp(devX(D, S.t) + (rnd() - 0.5) * 6, -table.reach + 0.4, table.reach - 0.4), d = clamp(D.d - 0.5 - rnd() * 7, 4.5, table.length * 0.8); S.loot.push({ x, d, fx: devX(D, S.t), fd: D.d, t: S.t }); } emit('spill', { n, x: devX(D, S.t), d: D.d }); }
    function spillAt(x, d, n) { for (let i = 0; i < n && S.loot.length < 24; i++) S.loot.push({ x: clamp(x + (rnd() - 0.5) * 3, -5.6, 5.6), d: clamp(d + (rnd() - 0.6) * 3, 3.5, 27), fx: x, fd: d, t: S.t }); }
    function gather(r) {
      const p = r.pos, R = K.grab * S.perk.magnet, f0 = r.f;
      for (const L of S.loot.slice()) if ((r.bag || 0) < S.perk.bag && S.t - L.t > 0.35 && Math.hypot(L.x - p.x, L.d - p.d) < R) { S.loot.splice(S.loot.indexOf(L), 1); r.bag = (r.bag || 0) + 1; emit('grab', { at: { x: L.x, y: 1, d: L.d }, bag: r.bag }); }
      if (S.key && !r.key && Math.hypot(S.key.x - p.x, S.key.d - p.d) < R + 0.25) { r.key = true; S.key = null; emit('key', {}); }
      for (const Q of S.shots.slice()) if (Math.hypot(Q.x - p.x, Q.d - p.d) < 1) { S.shots.splice(S.shots.indexOf(Q), 1); add(400, { x: Q.x, y: 1, d: Q.d }, null); emit('block', { at: { x: Q.x, d: Q.d } }); }
      const Z = S.boss, zx = Z && p.x - Z.x, zd = Z && p.d - Z.d, zm = Z ? Math.hypot(zx, zd) || 1 : 9; if (Z && S.t > (r.hitAt || -9) + 0.15 && zm < Z.r + K.rang) { r.hitAt = S.t; hurt(r); if (S.phase === 'play' && r.f.live) knock(r, { nx: zx / zm, nd: zd / zm, deep: Z.r + K.rang - zm }, 'boss', Z); return; }
      if (r.f === f0) fight(r);
    }

    // ---- Juggling ----
    // Pick the pad it falls to. It prefers the one underneath; if something else is about to land there it takes a neighbour.
    // Timing may shift by a few percent to split two landings. It never waits.
    const busy = (r, i, t) => S.rangs.some(o => o !== r && o.state === 'air' && o.f.hand === i && Math.abs(o.f.arrive - t) < K.padGap);
    function choosePad(r, raw, timeTo) {
      let best = null; table.hands.forEach((q, i) => { const t = timeTo(i), c = Math.abs(raw - q.x) / 3.9 + (busy(r, i, t) ? 1.1 : 0) + (S.hands[i].held ? 0.2 : 0); if (!best || c < best.c) best = { i, t, c }; });
      const span = best.t - S.t; for (const k of [0, 0.05, -0.05, 0.1, -0.1, 0.15]) if (!busy(r, best.i, best.t + span * k)) return { pad: best.i, arrive: best.t + span * k };
      return { pad: best.i, arrive: best.t };
    }
    function fly(r, hand, arrive, segs, keep) { r.state = 'air'; r.hand = hand; r.f = Object.assign({ hand, arrive, t0: S.t, segs }, keep); }
    // ---- Live flight ----
    function goLive(r, hand, q) { r.state = 'air'; if (r.up === undefined) r.up = S.t; r.hand = hand; r.pos = { x: q.x, y: 1.4, d: q.d }; r.q = q; r.f = { live: true, hand, arrive: 1e9, t0: S.t, segs: [], took: {} }; }
    // It has curled below the line: choose the pad under it and drop, at full speed.
    function comeHome(r) {
      const q = r.q, y = r.pos.y, L = choosePad(r, wantX(q), i => S.t + Math.max(0.16, bezLen(homePath(table, q, i)) / K.homeSpeed)); q.y = y;
      fly(r, L.pad, L.arrive, [{ p: homePath(table, q, L.pad), t0: S.t, dur: Math.max(0.1, L.arrive - S.t), e: 'home' }], { spent: true, met: r.f.met, stars: r.f.stars });
    }
    // Every bounce in the game ends here.
    function knock(r, h, kind, D) {
      const q = r.q; bounce(q, h, kind, S.perk.spring); if (kind === 'bumper' || kind === 'mill') { const j = (rnd() - 0.5) * 0.3, c = Math.cos(j), n = Math.sin(j), x = q.vx; q.vx = x * c - q.vd * n; q.vd = x * n + q.vd * c; }
      r.pos = { x: q.x, y: r.pos.y, d: q.d }; r.rattle = (r.rattle || 0) + 1; S.bounces++; S.topRattle = Math.max(S.topRattle, r.rattle); emit('bounce', { kind, n: r.rattle, at: { x: q.x, d: q.d }, nx: h.nx, nd: h.nd });
      if (r.rattle === K.comboAt) { emit('rattle', { n: r.rattle, at: { x: q.x, d: q.d } }); spillAt(q.x, q.d, 2 + S.perk.spill); progress('combo'); }
      if (S.pins && S.live && S.phase === 'play' && ++S.pins.n >= S.pins.need) { S.pins = null; clearFloor(); }
    }
    function toss(h, r, angle, power, curve) {
      if (assist) { // a very small turn toward something worth hitting, never enough to feel
        const worth = a => { let w = 0; for (const D of predict(table, planThrow(table, h, a, power, curve), { skip: dark, t: S.t, max: 1.2 }).hits.slice(0, 3)) w = Math.max(w, wants(D) ? 3 : TAKES[D.kind] ? 1 : 0); return w; };
        let best = worth(angle), pick = angle;
        for (let i = 1; i <= 3 && best < 3; i++) for (const s of [1, -1]) { const a = angle + s * i * assist / 3, v = worth(a) - i * 0.1; if (v > best + 0.01) { best = v; pick = a; } }
        angle = pick;
      }
      const P = planThrow(table, h, angle, power, curve); r.rattle = 0; r.up = S.t; r.thrown = true; r.pos = { x: P.q.x, y: 0.6, d: 0 }; goLive(r, h, P.q); r.pos.y = 0.6;
      r.loose = false; const quick = S.t - S.hands[h].since < K.quick; if (quick) { S.quicks++; add(100, { x: S.hands[h].x, y: 1, d: 0 }, null); }
      emit('throw', { hand: h, id: r.id, angle: P.angle, power, L: P.L, quick });
    }
    const dark = D => !S.live || (D.kind === 'target' && S.dev[D.id].down);
    function catchIt(h, r) {
      const H = S.hands[h]; S.catches++; S.chain++; S.best = Math.max(S.best, S.chain); S.flow++;
      r.state = 'held'; r.hand = h; H.held = r; H.since = S.t; H.fuse = true; r.pos = { x: H.x, y: 0.5, d: 0 };
      add(50, r.pos); const rat = r.rattle || 0; r.rattle = 0; if (rat > 2) add(60 * rat * rat, r.pos, null); emit('catch', { hand: h, id: r.id, chain: S.chain, bag: r.bag || 0, rattle: rat });
      if (r.bag) { const n = r.bag; r.bag = 0; S.hauled += n; r.charge = Math.min(K.chargeMax, (r.charge || 0) + n); add(300 * n, r.pos, null); charge(K.gainLoot * n * Math.pow(K.heatGain, S.heat)); emit('haul', { hand: h, n }); progress('loot', n); if (S.vault) { S.vault.n += n; if (S.vault.n >= S.vault.need) { S.vault = null; S.beam = null; offer('vault'); emit('vaultWon', {}); } } }
      if (S.over || S.phase !== 'play') return;
      if (H.buf && S.t - H.buf.t <= K.buffer) { const q = H.buf; H.buf = null; H.held = null; toss(h, r, q.angle, q.power, q.curve); } else H.buf = null;
    }
    // A thumb is on this pad, or has just left it. Leaving after a throw still counts for a moment: that is the follow through.
    const ready = H => H.on || S.t - H.left <= K.follow * S.perk.window;
    function cover(h, on) { const H = S.hands[h]; if (H.on === on) return; H.on = on; if (!on) H.left = S.t; }
    function flick(h, angle, power, curve) {
      if (S.phase !== 'play') return; const H = S.hands[h];
      if (H.held) { const r = H.held; H.held = null; toss(h, r, angle, power, curve); } else H.buf = { angle, power, curve, t: S.t };
    }

    // ---- Devices ----
    // Let go of one mid table, already moving.
    const drift = (x, d, angle, v, left) => ({ x, d, vx: Math.sin(angle) * v, vd: Math.cos(angle) * v, left: left || 0, lean: 0, n: 1, age: 0 });
    // Straight down to a pad from anywhere, touching nothing. Bombs use it, so their pad can be marked early.
    function fall(r, x, d) { const q = { x, d, vx: 0, vd: -1, n: 1, y: 1.6 }, T = i => bezLen(homePath(table, q, i)) / K.homeSpeed, L = choosePad(r, clamp(x * 0.9 + (rnd() - 0.5) * 3, -4.5, 4.5), i => S.t + T(i)); fly(r, L.pad, L.arrive, [{ p: homePath(table, q, L.pad), t0: S.t, dur: L.arrive - S.t, e: 'home' }], { spent: true }); }
    const score = (D, r) => { if (!S.dev[D.id]) return; S.dev[D.id].at = S.t; add(D.pts, { x: devX(D, S.t), y: 1, d: D.d }, null); emit('hit', { id: D.id, kind: D.kind, tag: D.tag }); if (D.kind === 'bumper' && rnd() < K.bumperLoot + S.perk.spill * 0.2) spill(D, 1); progress(D.tag); };
    function strike(r, D, a, b) {
      const q = S.dev[D.id];
      if (D.kind === 'post' || D.kind === 'wall') { q.at = S.t; S.score += 10; return; }
      if (D.kind === 'lock' && (!r.thrown || r.key || S.multi > S.t)) return;
      if (D.kind === 'target') { q.down = true; score(D, r); const bank = table.devices.filter(o => o.bank === D.bank); if (bank.every(o => S.dev[o.id].down)) { bank.forEach(o => { S.dev[o.id].up = S.t + 1.6; }); spill(D, 3 + S.perk.spill); emit('bank', { bank: D.bank }); } return; }
      if (D.kind === 'star') { if (r.f.stars && r.f.stars[D.id] > S.t - 0.4) return; (r.f.stars = r.f.stars || {})[D.id] = S.t; q.on = true; score(D, r);
        const row = table.devices.filter(o => o.kind === 'star' && o.grp === D.grp); if (row.every(o => S.dev[o.id].on)) { row.forEach(o => { S.dev[o.id].on = false; }); spill(D, 2 + S.perk.spill); emit('row', {}); progress('row'); } return; }
      if (D.kind === 'door') { if (q.at > S.t - 0.5) return; q.at = S.t; const G = S.doors[D.n]; if (S.job && S.job.id === 'courier' && S.job.door === D.n && r.key) { r.key = false; add(2000, D, null); emit('deliver', {}); progress('courier'); if (S.job) dropKey(); } else if (!S.job && !G.done) openDoor(D.n); return; }
      score(D, r); if (S.phase !== 'play') return;
      if (D.kind === 'mover' || (D.kind === 'mill' && rnd() < 0.25)) spill(D, 1);
      if (D.kind === 'ramp') { // ride the rail, then fly on from its end
        spill(D, 1); const v = D.via, up = [[b.x, 1.4, b.d], [v[0][0], 2.4, v[0][1]], [v[1][0], 2.8, v[1][1]], [v[2][0], 2, v[2][1]]], end = S.t + bezLen(up) / K.railSpeed;
        fly(r, r.hand, 1e9, [{ p: up, t0: S.t, dur: end - S.t, e: 'flat' }], { quiet: end, next: drift(v[2][0], v[2][1], Math.atan2(v[2][0] - v[1][0], v[2][1] - v[1][1]), K.railSpeed), spent: true });
      } else if (D.kind === 'portal') { const E = table.devices.find(o => o.id === D.to), k = r.q; S.dev[E.id].at = S.t; k.x = E.x; k.d = E.d; k.left = Math.max(k.left, 3); r.pos = { x: E.x, y: 1.6, d: E.d }; r.f.took[E.id] = r.f.took[D.id] = S.t; emit('portal', { id: r.id });
      } else if (D.kind === 'vortex') { // one and a quarter turns, then flung out
        spill(D, 1); const segs = [], R = 0.95, k = 0.55 * R, dir = b.x >= D.x ? 1 : -1, n = 5 + Math.floor(rnd() * 3); let A = Math.atan2(b.d - D.d, b.x - D.x), t = S.t, e;
        let Q; for (let i = 0; i < n; i++) { const c = [Math.cos(A), Math.sin(A)], A2 = A + dir * Math.PI / 2; e = [Math.cos(A2), Math.sin(A2)]; const P = i ? [D.x + c[0] * R, 1.6, D.d + c[1] * R] : [b.x, 1.4, b.d]; Q = [D.x + e[0] * R, 1.6, D.d + e[1] * R];
          segs.push({ p: [P, [P[0] + e[0] * k, 1.6, P[2] + e[1] * k], [Q[0] + c[0] * k, 1.6, Q[2] + c[1] * k], Q], t0: t, dur: 0.08, e: 'flat' }); t += 0.08; A = A2; }
        fly(r, r.hand, 1e9, segs, { quiet: t, next: drift(Q[0], Q[2], Math.atan2(e[0], e[1]), K.kick.bumper, 7), spent: true });
      } else if (D.kind === 'lock') { // three locked at once lets them all out together
        if (r.bag) { spillAt(D.x, D.d - 2, r.bag); r.bag = 0; } r.charge = 0; gone(r); S.locks.push(r); emit('lock', { n: S.locks.length, need: K.lockNeed, at: { x: D.x, d: D.d } });
        if (S.locks.length >= K.lockNeed) { const L = S.locks; S.locks = []; S.multi = S.t + K.multiTime * S.speed; q.at = S.t; L.forEach((o, i) => { S.rangs.push(o); o.rattle = 0; o.up = S.t; o.loose = false; goLive(o, 1, drift(D.x + (i - 1) * 0.9, D.d - 1.2, Math.PI + (i - 1) * 0.7, K.kick.bumper, 5)); }); emit('multi', { n: L.length }); progress('multi'); }
      }
    }

    function feed() { const last = S.feed.length ? S.feed[S.feed.length - 1].at : S.t; S.feed.push({ at: Math.max(S.t + 0.3, last + 0.45) }); }
    // Missed: one quick hop off the pad, low and sideways. Blink and it is gone.
    function miss(r) {
      const h = r.f.hand, full = !!S.hands[h].held, H = table.hands[h]; S.flow = 0;
      if (!r.loose) { r.loose = true; if (K.costFumble) lose('miss', K.costFumble, { x: H.x, d: 1.6 }); if (S.over) return; const to = h === 1 ? (rnd() < 0.5 ? 0 : 2) : 1, T = table.hands[to], end = S.t + K.hopTime;
        fly(r, to, end, [{ p: [[H.x, 0.4, 0.1], [mix(H.x, T.x, 0.3), 2, 3], [mix(H.x, T.x, 0.75), 2, 3], [T.x, 0.5, 0]], t0: S.t, dur: K.hopTime, e: 'flat' }], { spent: true }); emit('fumble', { hand: h, id: r.id, full }); return; }
      S.rangs.splice(S.rangs.indexOf(r), 1); if (S.multi > S.t || inPlay() >= S.goal) { if (r.key && S.job) dropKey(); emit('drop', { hand: h, lost: r.bag || 0, free: true }); return; } S.drops++; S.chain = 0; S.goal = Math.max(K.base + S.perk.arms, S.goal - 1); if (r.key && S.job) dropKey(); emit('drop', { hand: h, lost: r.bag || 0 }); lose('drop', K.costDrop, { x: H.x, d: 1.6 }); cool();
    }
    // A bomb is a boomerang you must not catch. Slide or lift off the pad it is falling to and it fizzles. Hit it in the air to blow it up early.
    function bomb() { S.bombs++; const r = { id: id++, bomb: true, loose: false, bag: 0, charge: 0, state: 'held', pos: { x: 0, y: 1.5, d: table.length * 0.95 } }; S.rangs.push(r); fall(r, (rnd() - 0.5) * 9, table.length * 0.93); emit('bomb', { hand: r.f.hand }); }
    const gone = r => S.rangs.splice(S.rangs.indexOf(r), 1);
    function live(r) {
      if (S.t - r.up > K.longest || r.rattle >= K.rattleMax) r.q.age = 99; // enough: straight home
      const f = r.f, q = r.q, out = flyStep(table, q, K.step, S.t, D => dark(D) || (TAKES[D.kind] && S.t - (f.took[D.id] || -9) < 0.6), (D, h) => {
        if (!D) { emit('side', { at: { x: q.x, d: q.d } }); return false; }
        if (TAKES[D.kind]) f.took[D.id] = S.t; const was = { x: q.x, d: q.d }; if (h) knock(r, h, D.kind, D); if (S.phase !== 'play' || !S.live || S.over) return true; strike(r, D, was, { x: q.x, y: 1.4, d: q.d });
        return S.phase !== 'play' || !S.live || r.f !== f || !S.rangs.includes(r) || TAKES[D.kind] === 1 && D.kind === 'portal'; });
      if (r.f !== f || !S.rangs.includes(r) || S.phase !== 'play') return; const y = r.pos.y; r.pos = { x: q.x, y: y + (1.5 - y) * 0.06, d: q.d };
      gather(r); if (r.f !== f || S.phase !== 'play' || !S.rangs.includes(r)) return; if (out === 'home') comeHome(r);
    }
    // Two free boomerangs that meet knock each other away.
    function clash() {
      const L = S.rangs.filter(r => r.state === 'air' && r.f.live && r.pos.d > K.line); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const A = L[i].q, B = L[j].q, nx = A.x - B.x, nd = A.d - B.d, m = Math.hypot(nx, nd) || 1, u = ((A.vx - B.vx) * nx + (A.vd - B.vd) * nd) / m; if (m > 0.75 || u >= 0) continue;
        const ax = nx / m, ad = nd / m; A.vx -= u * ax; A.vd -= u * ad; B.vx += u * ax; B.vd += u * ad; for (const q of [A, B]) { const v = Math.hypot(q.vx, q.vd) || 1, w = Math.max(v, K.cruise); q.vx *= w / v; q.vd *= w / v; q.left = Math.max(1.5, Math.min(q.left, 6)); q.n++; } const at = { x: (A.x + B.x) / 2, y: 1, d: (A.d + B.d) / 2 }; add(250, at, null); emit('clash', { at }); }
    }
    function step() {
      if (S.phase !== 'play') return; S.tick++; S.t = S.tick * K.step; S.real += K.step / S.speed;
      // Power never drains by itself: every point lost is something that went wrong. Time pressure comes from heat, which always climbs, slower when you are in trouble.
      S.warm += K.step / S.speed / (S.power > S.maxPower * K.heatAt ? K.heatUp : K.heatSlow); if (S.warm >= 1) { S.warm = 0; setHeat(S.heat + 1); }
      if (S.t > S.bombAt && S.live) { S.bombAt = S.t + Math.max(K.bombMin, K.bombEvery - 0.6 * S.heat) * (0.7 + rnd() * 0.6); bomb(); }
      for (const H of S.hands) if (H.held && H.fuse && S.t - H.since > K.hold) { const r = H.held; H.held = null; r.f = { hand: S.hands.indexOf(H), arrive: S.t, t0: S.t, segs: [] }; r.loose = false; emit('burn', { hand: r.f.hand }); miss(r); if (S.over) return; }
      if (S.rise && S.t >= S.stageAt) setup(); moveModes(K.step); if (S.phase !== 'play') return;
      while (inPlay() < S.goal) feed();
      for (const q of S.feed.slice()) if (S.t >= q.at) { S.feed.splice(S.feed.indexOf(q), 1); const d0 = table.length * 0.95, r = { id: id++, loose: false, bag: 0, charge: 0, pos: { x: 0, y: 1.5, d: d0 } }; S.rangs.push(r); r.state = 'held';
        goLive(r, 1, drift((rnd() - 0.5) * 8, table.length * 0.93, Math.PI + (rnd() - 0.5) * 0.8, K.cruise, 1)); emit('feed', { id: r.id }); }
      for (const D of table.devices) { const q = S.dev[D.id]; if (q.down && q.up && S.t >= q.up) { q.down = false; q.up = 0; } }
      S.loot = S.loot.filter(L => S.t - L.t < K.lootLife);
      const Z = S.boss; if (Z) { Z.x = Math.sin((S.t - S.stageAt) * 0.7) * table.boss.sway;
        if (S.t >= Z.next) { Z.next = S.t + Math.max(2.4, 5 - 0.5 * S.stage); if (S.stage && rnd() < 0.5) bug(rnd() < 0.5 ? 'drone' : 'weaver', Z.x, Z.d - 1.5); const h = Math.floor(rnd() * 3); S.shots.push({ x0: Z.x, d0: Z.d - Z.r, h, x: Z.x, d: Z.d, t0: S.t, dur: 4.2 }); emit('shot', { hand: h }); } }
      for (const Q of S.shots.slice()) { const u = (S.t - Q.t0) / Q.dur; Q.x = mix(Q.x0, S.hands[Q.h].x, u); Q.d = mix(Q.d0, 0, u); if (u >= 1) { S.shots.splice(S.shots.indexOf(Q), 1); emit('shock', { hand: Q.h }); lose('shot', K.costShot, { x: S.hands[Q.h].x, d: 2 }); if (S.over) return; } }
      for (const r of S.rangs.slice()) {
        if (r.state !== 'air' || !S.rangs.includes(r)) continue; if (r.f.next && S.t >= r.f.quiet) goLive(r, r.hand, r.f.next); if (r.f.live) { live(r); if (S.over || S.phase !== 'play') return; continue; }
        const a = r.pos, b = posAt(r.f, S.t), f = r.f, H = S.hands[f.hand]; r.pos = b;
        if (r.bomb) { if (S.t >= f.arrive) { gone(r); if (H.on) { emit('boom', { hand: f.hand }); lose('bomb', K.costBomb, { x: H.x, d: 1.6 }); if (S.over) return; cool(); } else { S.dodged++; add(500, { x: H.x, y: 1, d: 0.5 }, null); emit('dodge', { hand: f.hand }); } } continue; }
        if (S.t >= f.arrive) {
          if (!H.held && ready(H)) { catchIt(f.hand, r); if (S.phase !== 'play') return; continue; }
          if (S.t > f.arrive + K.late * S.perk.window) { miss(r); if (S.over) return; } continue; }
        if (r.loose) continue; gather(r); if (S.phase !== 'play') return; if (r.f !== f) continue;
        if (f.quiet > S.t) continue;
        for (const D of table.devices) { if (SOLID[D.kind] || TAKES[D.kind] || dark(D)) continue; if (touch(D, a, b)) { strike(r, D, a, b); if (S.phase !== 'play') return; if (!S.live || r.f !== f || !S.rangs.includes(r)) break; } }
      }
      clash();
      // Two passing each other in mid air on their way to opposite hands
      const up = air(); for (let i = 0; i < up.length; i++) for (let j = i + 1; j < up.length; j++) { const p = up[i], q = up[j]; if (p.f.hand === q.f.hand || p.loose || q.loose || p.bomb || q.bomb || p.pos.d < 1.5) continue;
        if (p.pos.d < 26 && Math.hypot(p.pos.x - q.pos.x, p.pos.d - q.pos.d) < K.crossDist && !(p.f.met || (p.f.met = new Set())).has(q.f)) { p.f.met.add(q.f); const at = { x: (p.pos.x + q.pos.x) / 2, y: 1, d: (p.pos.d + q.pos.d) / 2 }; add(150, at, null); emit('cross', { at }); progress('cross'); if (S.phase !== 'play') return; } }
    }
    S.floors = MACHINES[0]; enter(from); if (!S.live) { S.stageAt = 0; setup(); }
    return { S, wants, objective, devX, choose, step, cover, flick, drain: () => S.events.splice(0), air, posOf: (r, t) => { if (r.state !== 'air') return r.pos; if (!r.f.live) return posAt(r.f, t); const k = t - S.t; return { x: r.pos.x + r.q.vx * k, y: r.pos.y, d: r.pos.d + r.q.vd * k }; } };
  }
  const api = { createSim, planThrow, predict, ends };
  if (typeof module !== 'undefined') module.exports = api; else root.CB = Object.assign(root.CB || {}, api);
})(this);
