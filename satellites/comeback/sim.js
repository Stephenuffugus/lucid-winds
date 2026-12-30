// The game. No drawing, sound, clock or browser. Same seed + same inputs = same game.
// The point of the game: climb the machine. Every floor has its own rule (doors, climb, swarm, vault, core) and the juggling never stops between them. Power only drops when something goes wrong; heat keeps climbing until it does.
// Inputs: cover(pad, on), flick(pad, angle, power, curve), choose(i), step(). Outputs: S (state) and drain() (events).
// Three pads, two thumbs. A thumb that is on a pad catches whatever lands there; there is no catch button. Flicking throws it.
// Nothing ever waits in the air: every flight runs at its own natural speed.
(function (root) {
  const { TUNING: K, JOBS, PERKS, TABLES, ROOMS, MACHINES } = typeof module !== 'undefined' ? require('./table.js') : root.CB;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u;
  const bez = (p, u) => { const v = 1 - u, w = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u], f = i => w[0] * p[0][i] + w[1] * p[1][i] + w[2] * p[2][i] + w[3] * p[3][i]; return { x: f(0), y: f(1), d: f(2) }; };
  const EASE = { out: t => 1 - Math.pow(1 - t, 1.5), home: t => t * (0.7 + 0.3 * t), flat: t => t };

  // The throw IS the flick. It leaves the hand along the flicked angle, at a speed and to a distance set by flick speed.
  // Side walls bank it like a pinball. Then it curls toward the middle and drops, fast, to whichever pad is under it.
  // `fold` marks a leg drawn on an unfolded table, so walls are plain mirrors.
  const fold = (x, R) => { const w = 4 * R, u = (((x + R) % w) + w) % w; return u < 2 * R ? u - R : 3 * R - u; };
  const at = (seg, u, R) => { const q = bez(seg.p || seg, u); if (seg.fold) q.x = fold(q.x, R); return q; };
  function planThrow(table, hand, angle, power, curve, pad) {
    const hs = table.hands, h = hs[hand], R = table.reach, a = clamp(angle, -K.maxAngle, K.maxAngle), p = clamp(power, 0, 1), c = clamp(curve || 0, -1, 1) * K.bend, y = 0.8 + 1.5 * p;
    let L = mix(K.reach[0], K.reach[1], p); const go = (t, l) => [h.x + Math.sin(t) * l, Math.cos(t) * l];
    const far = table.length * 0.94, top = Math.cos(a + c * 0.6) * L; if (top > far) L *= far / top;
    const q1 = go(a, L * 0.4), q2 = go(a + c * 0.35, L * 0.72), q3 = go(a + c * 0.6, L);
    const out = { fold: true, p: [[h.x, 0.5, 0], [q1[0], y * 0.8, q1[1]], [q2[0], y, Math.max(0.6, q2[1])], [q3[0], y, clamp(q3[1], 0.8, table.length * 0.955)]] };
    const A = at(out, 1, R), B1 = at(out, 0.97, R), m = Math.hypot(A.x - B1.x, A.d - B1.d) || 1, vx = (A.x - B1.x) / m, vd = (A.d - B1.d) / m, X = v => clamp(v, -R, R), turn = 0.4 + L * 0.13;
    // Where it wants to come down: past the far end of the throw, curling inward. From the middle, a dead straight throw could go either way.
    const lean = Math.abs(h.x) > 0.5 ? -Math.sign(h.x) : a > 0.06 ? 1 : a < -0.06 ? -1 : 0, raw = A.x * 0.85 + vx * (1 + L * 0.12) + lean * Math.min(2.6, 0.6 + L * 0.22);
    if (pad === undefined) { pad = 0; hs.forEach((q, i) => { if (Math.abs(q.x - raw) < Math.abs(hs[pad].x - raw)) pad = i; }); }
    const H = hs[pad], bow = (Math.sign(H.x - A.x) || lean || 1) * Math.min(1.6, L * 0.12);
    const home = { p: [[A.x, y, A.d], [X(A.x + vx * turn + (H.x - A.x) * 0.25), y, clamp(A.d + vd * turn, 0.6, table.length * 0.98)], [X(H.x + bow), y * 0.8, Math.max(0.9, A.d * 0.45)], [H.x, 0.5, 0]] };
    return { hand, land: pad, raw, L, angle: a, out, home, outTime: L * 1.5 / mix(K.launch[0], K.launch[1], p), homeTime: Math.max(0.16, bezLen(home.p) / K.homeSpeed) };
  }
  function bezLen(p) { let l = 0, q = bez(p, 0); for (let i = 1; i <= 12; i++) { const n = bez(p, i / 12); l += Math.hypot(n.x - q.x, n.d - q.d); q = n; } return l; }
  function posAt(f, t, R) { let s = f.segs[0]; for (const q of f.segs) if (t >= q.t0) s = q; return at(s, EASE[s.e](clamp((t - s.t0) / s.dur, 0, 1)), R); }

  // What a small move from a to b touches. Shared by the physics and by aim assist.
  const ROUND = { bumper: 1, lock: 0.4, star: 0.5, vortex: 0.5, portal: 0.6, door: 1 }, TAKES = { bumper: 1, ramp: 1, lock: 1, vortex: 1, portal: 1 };
  const devX = (D, t) => D.kind === 'mover' ? D.x + D.range * Math.sin(t * 2 * Math.PI / D.period) : D.x;
  function touch(D, a, b, t) {
    if (D.kind === 'rubber') return false;
    if (D.kind in ROUND) return Math.hypot(b.x - D.x, b.d - D.d) < D.r + K.rang * ROUND[D.kind];
    const across = (a.d - D.d) * (b.d - D.d) <= 0 && a.d !== b.d;
    if (D.kind === 'ramp') return across && b.d > a.d && Math.abs(b.x - D.x) < D.w / 2;
    return across && Math.abs(b.x - devX(D, t || 0)) < D.w / 2 + 0.15;
  }
  function trace(table, plan, skip, t) {
    const hit = []; let a = at(plan.out, 0, table.reach);
    for (const seg of [plan.out, plan.home]) for (let i = 1; i <= 30; i++) {
      const b = at(seg, i / 30, table.reach); for (const D of table.devices) if (!hit.includes(D) && !(skip && skip(D)) && touch(D, a, b, t)) { hit.push(D); if (TAKES[D.kind]) return hit; } a = b;
    }
    return hit;
  }

  function createSim({ seed = 1, assist = K.assist, practice = false, from = 0 }) {
    let table = TABLES[0];
    const S = { table, t: 0, tick: 0, real: 0, speed: K.speed0, phase: 'play', over: false, practice, score: 0, machine: 0, floor: 0, floors: MACHINES[0], mode: 'doors', climbed: 0, live: true, rise: null, prev: null, blocks: [], bugs: [], lift: 0, rowsLeft: 0, waves: 0, waveAt: 0, birdAt: K.birdEvery, vault: null, beam: null, doorSets: 0, power: K.power, maxPower: K.power, stage: 0, goal: K.base, chain: 0, best: 0, flow: 0, catches: 0, quicks: 0, drops: 0, heat: 0, topHeat: 0, warm: 0, bombAt: 12, bombs: 0, dodged: 0, lost: {},
      rangs: [], hands: table.hands.map(h => ({ x: h.x, held: null, on: false, left: -9, buf: null, since: 0 })), dev: {}, feed: [], events: [],
      doors: [], job: null, loot: [], hauled: 0, key: null, boss: null, shots: [], offers: null, jobsDone: 0, bosses: 0, stageAt: 0,
      perk: { magnet: 1, window: 1, damage: 0, bag: K.bag, arms: 0, tough: 1, spill: 0, pierce: 0, guard: 1 }, perks: [] };
    let id = 1, rs = seed >>> 0; const rnd = () => { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return rs / 4294967296; };
    const emit = (type, o) => S.events.push(Object.assign({ type, t: S.t }, o)), air = () => S.rangs.filter(r => r.state === 'air'), inPlay = () => S.rangs.filter(r => !r.bomb).length + S.feed.length;
    const add = (pts, at, label) => { const m = Math.max(1, air().length) * Math.min(K.chainMax, 1 + Math.floor(S.chain / 20)) * (1 + S.heat); S.score += pts * m; emit('score', { pts: pts * m, m, at, label }); };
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
      S.loot = []; S.shots = []; S.blocks = []; S.bugs = []; S.key = null; S.job = null; S.boss = null; S.vault = null; S.beam = null; S.doors = [];
      S.rise = first ? null : { t0: S.t, dur: K.riseTime * S.speed }; S.live = first; S.stageAt = S.t + (S.rise ? S.rise.dur : 0); if (first) setup();
      emit('floor', { n: i, of: S.floors.length, mode: S.mode, name: table.name, machine: S.machine });
    }
    function setup() { // the floor has arrived
      S.live = true; S.rise = null; S.prev = null; const m = S.mode;
      if (m === 'doors') { const pool = JOBS.slice(), pick = []; if (!S.climbed) pick.push(pool.splice(0, 1)[0]); while (pick.length < 3) pick.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]); S.doors = pick.map(j => ({ job: j, done: false })); }
      if (m === 'climb') { S.rowsLeft = scale(K.climbRows); S.rowD = 11; for (let i = 0; i < 4; i++) blockRow(); }
      if (m === 'swarm') { S.waves = K.waves + (S.stage > 2 ? 1 : 0); S.waveAt = S.t + 0.5; }
      if (m === 'vault') { S.vault = { n: 0, need: scale(K.vaultNeed), end: S.t + K.vaultTime * S.speed }; S.beam = { d: 9.8, on: false }; for (const D of table.devices) if (D.kind === 'target' && rnd() < 0.5) spill(D, 1); }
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
      if (m === 'swarm') return { text: 'Swat the bugs', left: S.bugs.filter(b => b.kind !== 'bird').length, wave: K.waves + (S.stage > 2 ? 1 : 0) - S.waves };
      if (m === 'vault') return { text: S.beam.on ? 'Beam on, it takes sparks' : 'Bring sparks home', n: Math.min(S.vault.n, S.vault.need), need: S.vault.need, time: Math.max(0, Math.ceil((S.vault.end - S.t) / S.speed)) };
      return { text: 'Break the core', n: S.boss ? S.boss.max - S.boss.hp : 0, need: S.boss ? S.boss.max : 0 };
    }

    // ---- Climb: rows of blocks slide toward your hands ----
    function blockRow() { if (S.rowsLeft <= 0) return; S.rowsLeft--; const n = 6, gap = Math.floor(rnd() * n), row = S.rowsLeft; for (let i = 0; i < n; i++) if (i !== gap && rnd() < 0.86) S.blocks.push({ x: (i - 2.5) * 1.62, d: S.rowD, hp: rnd() < 0.12 + 0.08 * S.stage ? 2 : 1, row, at: -9 }); S.rowD += K.climbGap; }
    // ---- Swarm: bugs with different habits ----
    function bug(kind, x, d) { S.bugs.push({ kind, x, d, x0: x, hp: kind === 'brute' ? 3 : 1, t: S.t, at: -9, v: (kind === 'brute' ? 0.7 : kind === 'dart' ? 1.7 : 1) * K.bugSpeed * (1 + 0.1 * S.stage) }); }
    function wave() { S.waves--; const n = K.waveSize + S.stage + (K.waves - S.waves); for (let i = 0; i < n; i++) { const q = rnd(); bug(q < 0.45 ? 'drone' : q < 0.7 ? 'weaver' : q < 0.88 ? 'dart' : 'brute', (rnd() - 0.5) * 7.6, 18 + i * 0.9); } emit('wave', { left: S.waves }); }
    function moveModes(dt) {
      if (S.mode === 'climb' && S.live) { const front = S.blocks.reduce((m, b) => Math.min(m, b.d), S.rowD), v = K.climbSpeed * (1 + 0.12 * S.stage) * (1 + Math.max(0, front - 8) * 0.9) * dt; S.lift += v; // clear the way and you climb faster
         S.rowD -= v; for (const b of S.blocks) b.d -= v; while (S.rowsLeft > 0 && S.rowD < 19.5) blockRow();
        for (const b of S.blocks.slice()) if (b.d < 1.6) { S.blocks.splice(S.blocks.indexOf(b), 1); emit('crash', { at: { x: b.x, d: b.d } }); lose('block', K.costBlock, { x: b.x, d: 2 }); if (S.over) return; }
        if (!S.blocks.length && S.rowsLeft <= 0) { clearFloor(); return; } }
      if (S.mode === 'swarm' && S.live) { if (S.waves > 0 && S.t >= S.waveAt && !S.bugs.some(b => b.kind !== 'bird' && b.d > 9)) { wave(); S.waveAt = S.t + 3; } if (S.waves <= 0 && !S.bugs.some(b => b.kind !== 'bird')) { clearFloor(); return; } }
      if (S.vault) { S.beam.d = 9.8 + 3.4 * Math.sin((S.t - S.stageAt) * 0.6); S.beam.on = (S.t - S.stageAt) % 4.6 > 2.6; if (S.t >= S.vault.end) { emit('alarm', {}); S.vault = null; lose('alarm', K.costVault, { x: 0, d: 4 }); if (!S.over) clearFloor(); return; } }
      if (S.live && S.t >= S.birdAt) { S.birdAt = S.t + K.birdEvery; const s = rnd() < 0.5 ? 1 : -1; S.bugs.push({ kind: 'bird', x: -5 * s, x0: -5 * s, s, d: 8 + rnd() * 6, hp: 1, t: S.t, at: -9, v: 0 }); emit('bird', {}); }
      for (const b of S.bugs.slice()) { const a = S.t - b.t; b.d -= b.v * dt; if (b.kind === 'weaver') b.x = clamp(b.x0 + Math.sin(a * 2.2) * 2.2, -4.6, 4.6); if (b.kind === 'dart') b.x += (S.hands[b.x0 > 1.6 ? 2 : b.x0 < -1.6 ? 0 : 1].x - b.x) * dt * 0.5; if (b.kind === 'bird') { b.x += b.s * 2.3 * dt; b.d += Math.sin(a * 4) * dt * 1.5; }
        if (b.kind === 'bird' ? Math.abs(b.x) > 5.4 : b.d < 1) { S.bugs.splice(S.bugs.indexOf(b), 1); if (b.kind !== 'bird') { emit('leak', { at: { x: b.x, d: b.d } }); lose('bug', K.costBug, { x: b.x, d: 2 }); if (S.over) return; } } }
    }
    // A boomerang in flight against everything that moves. Returns true when it was sent home.
    function fight(r) {
      const p = r.pos, f = r.f;
      for (const b of S.rangs.slice()) if (b.bomb && b.pos.d > 2.5 && Math.hypot(b.pos.x - p.x, b.pos.d - p.d) < 1) { S.rangs.splice(S.rangs.indexOf(b), 1); add(1000, { x: b.pos.x, y: 1, d: b.pos.d }, null); emit('defuse', { at: { x: b.pos.x, d: b.pos.d } }); }
      for (const b of S.bugs.slice()) if (S.t - b.at > 0.3 && Math.hypot(b.x - p.x, b.d - p.d) < (b.kind === 'brute' ? 1 : 0.8)) { b.at = S.t; b.hp -= 1 + (r.charge ? 1 : 0); if (b.hp > 0) { emit('dent', { at: { x: b.x, d: b.d } }); continue; } S.bugs.splice(S.bugs.indexOf(b), 1); add(b.kind === 'bird' ? 3000 : 400, { x: b.x, y: 1, d: b.d }, null); emit('pop', { kind: b.kind, at: { x: b.x, d: b.d } }); if (b.kind === 'bird') spillAt(b.x, b.d, 5); else if (rnd() < K.bugLoot) spillAt(b.x, b.d, 1); }
      for (const b of S.blocks.slice()) if (S.t - b.at > 0.25 && Math.abs(b.x - p.x) < 1.02 && Math.abs(b.d - p.d) < 0.7) { b.at = S.t; b.hp--; f.smash = (f.smash || 0) + 1; if (b.hp <= 0) { S.blocks.splice(S.blocks.indexOf(b), 1); add(200, { x: b.x, y: 1, d: b.d }, null); if (rnd() < K.blockLoot) spillAt(b.x, b.d, 1); } emit('smash', { at: { x: b.x, d: b.d }, broke: b.hp <= 0 });
        if (!f.spent && f.smash >= K.smash + S.perk.pierce + (r.charge ? 1 : 0)) { r.charge = 0; release(r, [], S.t, { x: p.x, y: 1.4, d: p.d }, { smash: f.smash }); return true; } }
      if (S.beam && S.beam.on && S.live && r.bag && r.from && (r.from.d - S.beam.d) * (p.d - S.beam.d) <= 0) { const n = r.bag; r.bag = 0; spillAt(p.x, S.beam.d + 2, n); emit('beam', { at: { x: p.x, d: p.d } }); }
      r.from = p; return false;
    }
    const doorDev = i => table.devices.find(D => D.kind === 'door' && D.n === i);
    function openDoor(i) { const J = S.doors[i].job; S.job = { door: i, id: J.id, name: J.name, tag: J.tag, n: 0, need: scale(J.need) }; if (J.id === 'courier') dropKey(); emit('job', { name: J.name }); }
    function dropKey() { S.key = { x: (rnd() - 0.5) * table.reach * 1.5, d: table.length * (0.5 + rnd() * 0.25) }; }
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
      if (S.mode === 'vault' || S.mode === 'core') return D.kind === 'target'; if (S.mode !== 'doors') return false; if (!S.job) return D.kind === 'door' && !!S.doors[D.n] && !S.doors[D.n].done;
      if (S.job.id === 'courier') return D.kind === 'door' && D.n === S.job.door && S.rangs.some(r => r.key);
      return D.tag === S.job.tag || (S.job.tag === 'row' && D.kind === 'star' && !S.dev[D.id].on) || (S.job.tag === 'loot' && (D.kind === 'bumper' || D.kind === 'target'));
    }

    // ---- Loot: knocked loose by hits, picked up in flight, yours only when you catch the boomerang ----
    function spill(D, n) { for (let i = 0; i < n && S.loot.length < 14; i++) { const x = clamp(devX(D, S.t) + (rnd() - 0.5) * 5, -table.reach + 0.4, table.reach - 0.4), d = clamp(D.d - 0.5 - rnd() * 4.5, 4.5, table.length * 0.8); S.loot.push({ x, d, fx: devX(D, S.t), fd: D.d, t: S.t }); } emit('spill', { n, x: devX(D, S.t), d: D.d }); }
    function spillAt(x, d, n) { for (let i = 0; i < n && S.loot.length < 16; i++) S.loot.push({ x: clamp(x + (rnd() - 0.5) * 3, -4.4, 4.4), d: clamp(d + (rnd() - 0.6) * 3, 3.5, 17), fx: x, fd: d, t: S.t }); }
    function gather(r) {
      const p = r.pos, R = K.grab * S.perk.magnet, f0 = r.f;
      for (const L of S.loot.slice()) if ((r.bag || 0) < S.perk.bag && S.t - L.t > 0.35 && Math.hypot(L.x - p.x, L.d - p.d) < R) { S.loot.splice(S.loot.indexOf(L), 1); r.bag = (r.bag || 0) + 1; emit('grab', { at: { x: L.x, y: 1, d: L.d }, bag: r.bag }); }
      if (S.key && !r.key && Math.hypot(S.key.x - p.x, S.key.d - p.d) < R + 0.25) { r.key = true; S.key = null; emit('key', {}); }
      for (const Q of S.shots.slice()) if (Math.hypot(Q.x - p.x, Q.d - p.d) < 1) { S.shots.splice(S.shots.indexOf(Q), 1); add(400, { x: Q.x, y: 1, d: Q.d }, null); emit('block', { at: { x: Q.x, d: Q.d } }); }
      const Z = S.boss; if (Z && S.t > (r.hitAt || -9) + 0.6 && Math.hypot(Z.x - p.x, Z.d - p.d) < Z.r + K.rang) { r.hitAt = S.t; hurt(r); if (S.phase === 'play') release(r, [], S.t, { x: p.x, y: 1.5, d: p.d }, {}); return; }
      if (r.f === f0) fight(r);
    }

    // ---- Juggling ----
    // Pick the pad it falls to. It prefers the one underneath; if something else is about to land there it takes a neighbour.
    // Timing may shift by a few percent to split two landings. It never waits.
    const busy = (r, i, t) => S.rangs.some(o => o !== r && o.state === 'air' && o.f.hand === i && Math.abs(o.f.arrive - t) < K.padGap);
    function choosePad(r, raw, timeTo) {
      let best = null; table.hands.forEach((q, i) => { const t = timeTo(i), c = Math.abs(raw - q.x) / 3.1 + (busy(r, i, t) ? 1.1 : 0) + (S.hands[i].held ? 0.2 : 0); if (!best || c < best.c) best = { i, t, c }; });
      const span = best.t - S.t; for (const k of [0, 0.05, -0.05, 0.1, -0.1, 0.15]) if (!busy(r, best.i, best.t + span * k)) return { pad: best.i, arrive: best.t + span * k };
      return { pad: best.i, arrive: best.t };
    }
    function fly(r, hand, arrive, segs, keep) { r.state = 'air'; r.hand = hand; r.f = Object.assign({ hand, arrive, t0: S.t, segs }, keep); }
    function toss(h, r, angle, power, curve) {
      if (assist) { // a very small turn toward something worth hitting, never enough to feel
        const worth = a => { let w = 0; for (const D of trace(table, planThrow(table, h, a, power, curve), dark, S.t)) w = Math.max(w, wants(D) ? 3 : TAKES[D.kind] ? 1 : 0); return w; };
        let best = worth(angle), pick = angle;
        for (let i = 1; i <= 4; i++) for (const s of [1, -1]) { const a = angle + s * i * assist / 4, v = worth(a) - i * 0.1; if (v > best + 0.01) { best = v; pick = a; } }
        angle = pick;
      }
      const P = planThrow(table, h, angle, power, curve), mid = S.t + P.outTime, L = choosePad(r, P.raw, i => mid + planThrow(table, h, angle, power, curve, i).homeTime), plan = planThrow(table, h, angle, power, curve, L.pad);
      fly(r, L.pad, L.arrive, [Object.assign({ t0: S.t, dur: P.outTime, e: 'out' }, plan.out), Object.assign({ t0: mid, dur: Math.max(0.1, L.arrive - mid), e: 'home' }, plan.home)], {});
      r.loose = false; const quick = S.t - S.hands[h].since < K.quick; if (quick) { S.quicks++; add(100, { x: S.hands[h].x, y: 1, d: 0 }, null); }
      emit('throw', { hand: h, id: r.id, land: L.pad, angle: P.angle, power, L: P.L, quick });
    }
    const dark = D => !S.live || (D.kind === 'target' && S.dev[D.id].down);
    function catchIt(h, r) {
      const H = S.hands[h]; S.catches++; S.chain++; S.best = Math.max(S.best, S.chain); S.flow++;
      r.state = 'held'; r.hand = h; H.held = r; H.since = S.t; H.fuse = true; r.pos = { x: H.x, y: 0.5, d: 0 };
      add(50, r.pos); emit('catch', { hand: h, id: r.id, chain: S.chain, bag: r.bag || 0 });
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
    // Let go of a boomerang after a device: `segs` play first, then it drops across the table to a pad at full speed.
    function release(r, segs, tEnd, at, extra) {
      const R = table.reach, len = table.length, path = i => { const H = table.hands[i], s = Math.sign(H.x - at.x) || 1; return [[at.x, at.y, at.d], [clamp(at.x + s * 1.8, -R, R), 1.8, Math.min(len * 0.97, at.d + 0.3)], [clamp(H.x + s * 1.2, -R, R), 1.2, at.d * 0.45], [H.x, 0.5, 0]]; };
      const raw = clamp(-at.x * 0.9 + (rnd() - 0.5) * 2, -3.4, 3.4), L = choosePad(r, raw, i => tEnd + Math.max(0.25, bezLen(path(i)) / K.homeSpeed));
      segs.push({ p: path(L.pad), t0: tEnd, dur: L.arrive - tEnd, e: 'home' }); fly(r, L.pad, L.arrive, segs, Object.assign({ spent: true }, extra));
    }
    const score = (D, r) => { if (!S.dev[D.id]) return; S.dev[D.id].at = S.t; add(D.pts, { x: devX(D, S.t), y: 1, d: D.d }, null); emit('hit', { id: D.id, kind: D.kind, tag: D.tag }); if (D.kind === 'bumper' && rnd() < K.bumperLoot + S.perk.spill * 0.2) spill(D, 1); progress(D.tag); };
    function strike(r, D, a, b) {
      const q = S.dev[D.id];
      if (D.kind === 'target') { q.down = true; score(D, r); const bank = table.devices.filter(o => o.bank === D.bank); if (bank.every(o => S.dev[o.id].down)) { bank.forEach(o => { S.dev[o.id].up = S.t + 1.6; }); spill(D, 3 + S.perk.spill); emit('bank', { bank: D.bank }); } return; }
      if (D.kind === 'star') { if (r.f.stars && r.f.stars[D.id] > S.t - 0.4) return; (r.f.stars = r.f.stars || {})[D.id] = S.t; q.on = true; score(D, r);
        const row = table.devices.filter(o => o.kind === 'star'); if (row.every(o => S.dev[o.id].on)) { row.forEach(o => { S.dev[o.id].on = false; }); spill(D, 2 + S.perk.spill); emit('row', {}); progress('row'); } return; }
      if (D.kind === 'door') { if (q.at > S.t - 0.5) return; q.at = S.t; const G = S.doors[D.n]; if (S.job && S.job.id === 'courier' && S.job.door === D.n && r.key) { r.key = false; add(2000, D, null); emit('deliver', {}); progress('courier'); if (S.job) dropKey(); } else if (!S.job && !G.done) openDoor(D.n); return; }
      score(D, r); if (S.phase !== 'play') return;
      if (D.kind === 'mover') spill(D, 1);
      if (D.kind === 'ramp') { // ride the rail over the top, then drop to its hand
        spill(D, 1); const pad = D.hand ? 2 : 0, H = table.hands[pad], sd = D.hand ? 1 : -1, v = D.via, up = [[b.x, b.y, b.d], [v[0][0], 2.4, v[0][1]], [v[1][0], 2.8, v[1][1]], [v[2][0], 2.2, v[2][1]]], down = [[v[2][0], 2.2, v[2][1]], [v[2][0], 1.6, v[2][1] * 0.55], [H.x + sd, 1, 2.6], [H.x, 0.5, 0]];
        const m = S.t + bezLen(up) / K.railSpeed; let end = m + bezLen(down) / K.homeSpeed; for (const k of [0.1, -0.1, 0.18]) if (busy(r, pad, end)) end += k * (end - S.t) * 0.5;
        fly(r, pad, end, [{ p: up, t0: S.t, dur: m - S.t, e: 'flat' }, { p: down, t0: m, dur: end - m, e: 'home' }], { quiet: m, spent: true });
      } else if (D.kind === 'portal') { const E = table.devices.find(o => o.id === D.to); S.dev[E.id].at = S.t; emit('portal', { id: r.id }); release(r, [], S.t, { x: E.x, y: 1.8, d: E.d }, {});
      } else if (D.kind === 'vortex') { // one and a quarter turns, then out
        spill(D, 1); const segs = [], R = 0.95, k = 0.55 * R, dir = b.x >= D.x ? 1 : -1; let A = Math.atan2(b.d - D.d, b.x - D.x), t = S.t, at = b;
        for (let i = 0; i < 5; i++) { const c = [Math.cos(A), Math.sin(A)], A2 = A + dir * Math.PI / 2, e = [Math.cos(A2), Math.sin(A2)], P = i ? [D.x + c[0] * R, 1.6, D.d + c[1] * R] : [b.x, b.y, b.d], Q = [D.x + e[0] * R, 1.6, D.d + e[1] * R];
          segs.push({ p: [P, [P[0] + e[0] * k, 1.6, P[2] + e[1] * k], [Q[0] + c[0] * k, 1.6, Q[2] + c[1] * k], Q], t0: t, dur: 0.1, e: 'flat' }); t += 0.1; A = A2; at = { x: Q[0], y: Q[1], d: Q[2] }; }
        release(r, segs, t, at, { quiet: t });
      } else if (D.kind === 'bumper') ricochet(r, D, a, b);
    }
    // Pinball proper: the first bounce follows the angle it was hit from, then it swings side to side and comes home.
    function ricochet(r, D, a, b) {
      const im = Math.hypot(b.x - a.x, b.d - a.d) || 1, nm = Math.hypot(b.x - D.x, b.d - D.d) || 1; let vx = (b.x - a.x) / im, vd = (b.d - a.d) / im; const nx = (b.x - D.x) / nm, nd = (b.d - D.d) / nm, dot = Math.min(0, vx * nx + vd * nd); vx -= 2 * dot * nx; vd -= 2 * dot * nd;
      const n = K.hops[0] + Math.floor(rnd() * (K.hops[1] - K.hops[0] + 1)), pool = table.devices.filter(o => o.kind === 'bumper' || o.kind === 'rubber'), segs = [], hits = []; let cur = D, at = b, t = S.t, was = null;
      for (let i = 0; i < n; i++) {
        const o = pool.filter(q => q !== cur && q !== was).map(q => { const far = Math.hypot(q.x - at.x, q.d - at.d); return { q, w: far < 0.9 || far > 9 ? 0 : Math.pow(1.05 + ((q.x - at.x) * vx + (q.d - at.d) * vd) / far, 2.5) * (0.85 + 0.3 * rnd()) * (i && q.x * cur.x <= 0 ? 1.5 : 1) }; }).sort((x, y) => y.w - x.w)[0];
        const E = o.q, dx = E.x - at.x, dd = E.d - at.d, m = Math.hypot(dx, dd), reach = Math.max(0.2, m - E.r - K.rang * 0.6), to = { x: at.x + dx / m * reach, y: 1.4, d: at.d + dd / m * reach }, bow = (rnd() - 0.5) * 1.2, dur = Math.max(0.1, reach / K.hopSpeed);
        segs.push({ p: [[at.x, at.y, at.d], [at.x + dx * 0.33 - dd / m * bow, 1.8, at.d + dd * 0.33 + dx / m * bow], [at.x + dx * 0.66 - dd / m * bow, 1.8, at.d + dd * 0.66 + dx / m * bow], [to.x, to.y, to.d]], t0: t, dur, e: 'flat' });
        t += dur; hits.push({ t, D: E }); was = cur; cur = E; at = to; vx = -dx / m * 0.6 - E.x * 0.12; vd = -dd / m * 0.6;
      }
      release(r, segs, t, at, { quiet: t, hits }); emit('ricochet', { id: r.id, n });
    }

    function feed() { const last = S.feed.length ? S.feed[S.feed.length - 1].at : S.t; S.feed.push({ at: Math.max(S.t + 0.3, last + 0.45) }); }
    // Missed: one quick hop off the pad, low and sideways. Blink and it is gone.
    function miss(r) {
      const h = r.f.hand, full = !!S.hands[h].held, H = table.hands[h]; S.flow = 0;
      if (!r.loose) { r.loose = true; if (K.costFumble) lose('miss', K.costFumble, { x: H.x, d: 1.6 }); if (S.over) return; const to = h === 1 ? (rnd() < 0.5 ? 0 : 2) : 1, T = table.hands[to], end = S.t + K.hopTime;
        fly(r, to, end, [{ p: [[H.x, 0.4, 0.1], [mix(H.x, T.x, 0.3), 2, 3], [mix(H.x, T.x, 0.75), 2, 3], [T.x, 0.5, 0]], t0: S.t, dur: K.hopTime, e: 'flat' }], { spent: true }); emit('fumble', { hand: h, id: r.id, full }); return; }
      S.rangs.splice(S.rangs.indexOf(r), 1); S.drops++; S.chain = 0; S.goal = Math.max(K.base + S.perk.arms, S.goal - 1); if (r.key && S.job) dropKey(); emit('drop', { hand: h, lost: r.bag || 0 }); lose('drop', K.costDrop, { x: H.x, d: 1.6 }); cool();
    }
    // A bomb is a boomerang you must not catch. Slide or lift off the pad it is falling to and it fizzles. Hit it in the air to blow it up early.
    function bomb() { S.bombs++; const r = { id: id++, bomb: true, loose: false, bag: 0, charge: 0, state: 'held', pos: { x: 0, y: 1.5, d: table.length * 0.95 } }; S.rangs.push(r); release(r, [], S.t, { x: (rnd() - 0.5) * 7, y: 1.5, d: table.length * 0.95 }, {}); r.f.segs[0].dur *= 1.15; r.f.arrive = r.f.t0 + r.f.segs[0].dur; emit('bomb', { hand: r.f.hand }); }
    const gone = r => S.rangs.splice(S.rangs.indexOf(r), 1);
    function step() {
      if (S.phase !== 'play') return; S.tick++; S.t = S.tick * K.step; S.real += K.step / S.speed;
      // Power never drains by itself: every point lost is something that went wrong. Time pressure comes from heat, which always climbs, slower when you are in trouble.
      S.warm += K.step / S.speed / (S.power > S.maxPower * K.heatAt ? K.heatUp : K.heatSlow); if (S.warm >= 1) { S.warm = 0; setHeat(S.heat + 1); }
      if (S.t > S.bombAt && S.live) { S.bombAt = S.t + Math.max(K.bombMin, K.bombEvery - 0.6 * S.heat) * (0.7 + rnd() * 0.6); bomb(); }
      for (const H of S.hands) if (H.held && H.fuse && S.t - H.since > K.hold) { const r = H.held; H.held = null; r.f = { hand: S.hands.indexOf(H), arrive: S.t, t0: S.t, segs: [] }; r.loose = false; emit('burn', { hand: r.f.hand }); miss(r); if (S.over) return; }
      if (S.rise && S.t >= S.stageAt) setup(); moveModes(K.step); if (S.phase !== 'play') return;
      while (inPlay() < S.goal) feed();
      for (const q of S.feed.slice()) if (S.t >= q.at) { S.feed.splice(S.feed.indexOf(q), 1); const d0 = table.length * 0.95, r = { id: id++, loose: false, bag: 0, charge: 0, pos: { x: 0, y: 1.5, d: d0 } }; S.rangs.push(r); r.state = 'held';
        release(r, [], S.t, { x: (rnd() - 0.5) * 6, y: 1.5, d: d0 }, {}); emit('feed', { id: r.id }); }
      for (const D of table.devices) { const q = S.dev[D.id]; if (q.down && q.up && S.t >= q.up) { q.down = false; q.up = 0; } }
      S.loot = S.loot.filter(L => S.t - L.t < K.lootLife);
      const Z = S.boss; if (Z) { Z.x = Math.sin((S.t - S.stageAt) * 0.7) * table.boss.sway;
        if (S.t >= Z.next) { Z.next = S.t + Math.max(2.4, 5 - 0.5 * S.stage); if (S.stage && rnd() < 0.5) bug(rnd() < 0.5 ? 'drone' : 'weaver', Z.x, Z.d - 1.5); const h = Math.floor(rnd() * 3); S.shots.push({ x0: Z.x, d0: Z.d - Z.r, h, x: Z.x, d: Z.d, t0: S.t, dur: 3.4 }); emit('shot', { hand: h }); } }
      for (const Q of S.shots.slice()) { const u = (S.t - Q.t0) / Q.dur; Q.x = mix(Q.x0, S.hands[Q.h].x, u); Q.d = mix(Q.d0, 0, u); if (u >= 1) { S.shots.splice(S.shots.indexOf(Q), 1); emit('shock', { hand: Q.h }); lose('shot', K.costShot, { x: S.hands[Q.h].x, d: 2 }); if (S.over) return; } }
      for (const r of S.rangs.slice()) {
        if (r.state !== 'air') continue; const a = r.pos, b = posAt(r.f, S.t, table.reach), f = r.f, H = S.hands[f.hand]; r.pos = b;
        if (r.bomb) { if (S.t >= f.arrive) { gone(r); if (H.on) { emit('boom', { hand: f.hand }); lose('bomb', K.costBomb, { x: H.x, d: 1.6 }); if (S.over) return; cool(); } else { S.dodged++; add(500, { x: H.x, y: 1, d: 0.5 }, null); emit('dodge', { hand: f.hand }); } } continue; }
        if (S.t >= f.arrive) {
          if (!H.held && ready(H)) { catchIt(f.hand, r); if (S.phase !== 'play') return; continue; }
          if (S.t > f.arrive + K.late * S.perk.window) { miss(r); if (S.over) return; } continue; }
        while (f.hits && f.hits.length && S.t >= f.hits[0].t) { score(f.hits.shift().D, r); if (S.phase !== 'play') return; }
        if (r.loose) continue; gather(r); if (S.phase !== 'play') return; if (r.f !== f) continue;
        if (f.quiet > S.t) continue;
        for (const D of table.devices) { if (dark(D) || (f.spent && TAKES[D.kind])) continue; if (touch(D, a, b, S.t)) { strike(r, D, a, b); if (S.phase !== 'play') return; if (!S.live || r.f !== f || !S.rangs.includes(r)) break; } }
      }
      // Two passing each other in mid air on their way to opposite hands
      const up = air(); for (let i = 0; i < up.length; i++) for (let j = i + 1; j < up.length; j++) { const p = up[i], q = up[j]; if (p.f.hand === q.f.hand || p.loose || q.loose || p.bomb || q.bomb || p.pos.d < 1.5) continue;
        if (Math.hypot(p.pos.x - q.pos.x, p.pos.d - q.pos.d) < K.crossDist && !(p.f.met || (p.f.met = new Set())).has(q.f)) { p.f.met.add(q.f); const at = { x: (p.pos.x + q.pos.x) / 2, y: 1, d: (p.pos.d + q.pos.d) / 2 }; add(150, at, null); emit('cross', { at }); progress('cross'); if (S.phase !== 'play') return; } }
    }
    S.floors = MACHINES[0]; enter(from); if (!S.live) { S.stageAt = 0; setup(); }
    return { S, wants, objective, devX, choose, step, cover, flick, drain: () => S.events.splice(0), air, posOf: (r, t) => r.state === 'air' ? posAt(r.f, t, table.reach) : r.pos };
  }
  const api = { createSim, planThrow, trace, at };
  if (typeof module !== 'undefined') module.exports = api; else root.CB = Object.assign(root.CB || {}, api);
})(this);
