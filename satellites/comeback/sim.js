// The game. No drawing, sound, clock or browser. Same seed + same inputs = same game.
// Inputs: press(hand), flick(hand, angle, power, curve), step(). Angle in radians from straight up the table, power 0 to 1 from flick speed. Outputs: S (state) and drain() (events).
(function (root) {
  const { TUNING: K, TRICKS } = typeof module !== 'undefined' ? require('./table.js') : root.CB;
  const B = K.beat, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u;
  const bez = (p, u) => { const v = 1 - u, w = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u], f = i => w[0] * p[0][i] + w[1] * p[1][i] + w[2] * p[2][i] + w[3] * p[3][i]; return { x: f(0), y: f(1), d: f(2) }; };
  const EASE = { out: t => 1 - Math.pow(1 - t, 1.5), home: t => Math.pow(t, 1.3), flat: t => t };

  // The throw IS the flick. It leaves the hand along the flicked angle, at a speed and to a distance set by flick speed.
  // Side walls bank it like a pinball. Only the trip home is planned: it curls round and comes down to a hand.
  // `fold` marks a leg drawn on an unfolded table, so walls are plain mirrors.
  const fold = (x, R) => { const w = 4 * R, u = (((x + R) % w) + w) % w; return u < 2 * R ? u - R : 3 * R - u; };
  const at = (seg, u, R) => { const q = bez(seg.p || seg, u); if (seg.fold) q.x = fold(q.x, R); return q; };
  function planThrow(table, hand, angle, power, curve) {
    const side = hand ? 1 : -1, h = table.hands[hand], R = table.reach, a = clamp(angle, -K.maxAngle, K.maxAngle), p = clamp(power, 0, 1), c = clamp(curve || 0, -1, 1) * K.bend;
    const back = a * side > K.outAngle, land = back ? hand : 1 - hand, ls = land ? 1 : -1, H = table.hands[land], y = 0.9 + 1.4 * p;
    let L = mix(K.reach[0], K.reach[1], p); const go = (t, l) => [h.x + Math.sin(t) * l, Math.cos(t) * l];
    const top = Math.cos(a + c * 0.6) * L; if (top > 12.2) L *= 12.2 / top;
    const q1 = go(a, L * 0.4), q2 = go(a + c * 0.35, L * 0.72), q3 = go(a + c * 0.6, L);
    const out = { fold: true, p: [[h.x, 0.5, 0], [q1[0], y * 0.8, q1[1]], [q2[0], y, Math.max(0.6, q2[1])], [q3[0], y, clamp(q3[1], 0.8, 12.4)]] };
    const A = at(out, 1, R), B1 = at(out, 0.97, R), m = Math.hypot(A.x - B1.x, A.d - B1.d) || 1, vx = (A.x - B1.x) / m, vd = (A.d - B1.d) / m, X = v => clamp(v, -R, R), turn = 1.2 + L * 0.13;
    const home = { p: [[A.x, y, A.d], [X(A.x + vx * turn + (H.x - A.x) * 0.15), y, clamp(A.d + vd * turn, 0.8, 12.8)], [X(back ? H.x - side * 2.4 : H.x + ls * 1.3), y * 0.8, Math.max(1.6, A.d * 0.5)], [H.x, 0.5, 0]] };
    const v0 = mix(K.launch[0], K.launch[1], p);
    return { hand, land, L, angle: a, out, home, outTime: L * 1.5 / v0, homeTime: 0.2 + bezLen(home.p) / K.homeSpeed };
  }
  function bezLen(p) { let l = 0, q = bez(p, 0); for (let i = 1; i <= 12; i++) { const n = bez(p, i / 12); l += Math.hypot(n.x - q.x, n.d - q.d); q = n; } return l; }
  function posAt(f, t, R) { let s = f.segs[0]; for (const q of f.segs) if (t >= q.t0) s = q; return at(s, EASE[s.e](clamp((t - s.t0) / s.dur, 0, 1)), R); }

  // What a small move from a to b touches. Shared by the physics and by aim assist.
  const ROUND = { bumper: 1, lock: 0.4, star: 0.5, vortex: 0.5, portal: 0.6 }, TAKES = { bumper: 1, ramp: 1, lock: 1, vortex: 1, portal: 1 };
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

  function createSim({ table, seed = 1, assist = K.assist, endless = false }) {
    const S = { table, t: 0, tick: 0, real: 0, speed: K.speed0, over: false, score: 0, spares: K.spares, goal: K.base, chain: 0, best: 0, flow: 0, rescues: K.rescues, catches: 0, perfects: 0, drops: 0,
      rangs: [], hands: table.hands.map(h => ({ x: h.x, held: null, open: -9, buf: null, since: 0 })), dev: {}, lap: 0, locked: 0, lit: 0, feed: [], thrown: {}, mission: 0, prog: {}, done: 0, finale: false, tricks: {}, events: [], saveUntil: K.saveTime };
    table.devices.forEach(D => { S.dev[D.id] = { down: false, on: false, at: -9, up: 0 }; });
    let id = 1, rs = seed >>> 0; const rnd = () => { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return rs / 4294967296; };
    const emit = (type, o) => S.events.push(Object.assign({ type, t: S.t }, o)), air = () => S.rangs.filter(r => r.state === 'air');
    const inPlay = () => S.rangs.length + S.feed.length;
    const add = (pts, at, label) => { const m = Math.max(1, air().length) * Math.min(K.chainMax, 1 + Math.floor(S.chain / 20)); S.score += pts * m; emit('score', { pts: pts * m, m, at, label }); };

    // Traffic control. One landing per beat, hands alternate, so no two catches ever collide.
    function book(r, hand, want, minT) {
      const free = b => (b & 1) === hand && b * B - S.t >= minT && !S.rangs.some(o => o !== r && o.state === 'air' && o.f.beat === b) && !S.feed.some(q => q.beat === b);
      const c = 2 * Math.round((want - hand) / 2) + hand; // the nearest beat that belongs to this hand
      for (let k = 0; k < 40; k += 2) { if (free(c + k)) return c + k; if (free(c - k)) return c - k; }
      return c + 40;
    }
    function fly(r, hand, beat, segs, keep) { r.state = 'air'; r.hand = hand; r.f = Object.assign({ hand, beat, arrive: beat * B, segs, last: null, lastAt: -9 }, keep); }
    function toss(h, r, angle, power, curve) {
      let plan = planThrow(table, h, angle, power, curve);
      if (assist) { // a very small turn toward something worth hitting, never enough to feel
        const goals = current().goals, worth = p => { let w = 0; for (const D of trace(table, p, dark, S.t)) w = Math.max(w, goals[D.tag] || (D.kind === 'target' && goals.bank) || (D.kind === 'lock' && goals.release) ? 3 : TAKES[D.kind] ? 1 : 0); return w; };
        let best = worth(plan);
        for (let i = 1; i <= 4; i++) for (const s of [1, -1]) { const p = planThrow(table, h, angle + s * i * assist / 4, power, curve), v = worth(p) - i * 0.1; if (p.land === plan.land && v > best + 0.01) { best = v; plan = p; } }
      }
      const now = Math.round((S.t - 0.04) / B), from = (now & 1) === h ? now : (S.t / B > now ? now + 1 : now - 1);
      // The way out is never touched by traffic control. Any waiting for a free beat happens on the way home.
      const mid = S.t + plan.outTime, beat = book(r, plan.land, (mid + plan.homeTime) / B, Math.max(K.minAir, plan.outTime + 0.4));
      fly(r, plan.land, beat, [Object.assign({ t0: S.t, dur: plan.outTime, e: 'out' }, plan.out), Object.assign({ t0: mid, dur: beat * B - mid, e: 'home' }, plan.home)], {});
      r.loose = false; S.thrown[from] = beat - from; emit('throw', { hand: h, id: r.id, beats: beat - from, land: plan.land, angle: plan.angle, power, L: plan.L }); tricks(from);
    }
    function tricks(b) {
      for (const T of TRICKS) {
        const L = T.seq.length, N = L * T.reps; if (T.seq[0] === 0) continue;
        for (let o = 0; o < L; o++) { let ok = true; for (let i = 0; i < N && ok; i++) { const q = b - N + 1 + i; ok = (S.thrown[q] || 0) === T.seq[(i + o) % L]; }
          if (ok) { for (let i = 0; i < N; i++) delete S.thrown[b - i]; S.tricks[T.name] = (S.tricks[T.name] || 0) + 1; add(T.pts, { x: 0, y: 1, d: 3 }, T.name); emit('trick', { name: T.name }); progress('trick'); return; } }
      }
    }
    // Every change of course in the air goes through here.
    function redirect(r, at, dir, hand, beats, keep) {
      const H = table.hands[hand], X = v => clamp(v, -table.reach, table.reach), beat = book(r, hand, S.t / B + beats, K.minBounce);
      fly(r, hand, beat, [{ p: [[at.x, at.y, at.d], [X(at.x + dir.x * 3), 1.6, clamp(at.d + dir.d * 3, 1, 12.6)], [X(H.x), 1.1, clamp(at.d * 0.6, 2, 5)], [H.x, 0.5, 0]], t0: S.t, dur: beat * B - S.t, e: 'flat' }], keep);
    }
    const dark = D => (D.kind === 'lock' && !lit()) || (D.kind === 'target' && S.dev[D.id].down);
    const lit = () => S.lit > 0 || !!base().goals.release;
    const base = () => S.finale ? table.finale : table.missions[S.mission];
    const current = () => { const M = base(), g = {}; for (const k in M.goals) g[k] = Math.ceil(M.goals[k] * (1 + K.loopGoals * S.lap)); return Object.assign({}, M, { goals: g }); };
    const pace = () => { S.speed = Math.min(K.speedMax, K.speed0 + K.loopSpeed * S.lap + K.speedUp * Math.floor(S.flow / K.speedEvery)); };
    function progress(tag) {
      const M = current(); if (!(tag in M.goals)) return; S.prog[tag] = (S.prog[tag] || 0) + 1;
      if (Object.keys(M.goals).every(k => (S.prog[k] || 0) >= M.goals[k])) {
        add(M.pts, { x: 0, y: 1, d: 6 }, M.name); emit('mission', { id: M.id, name: M.name, finale: S.finale }); S.prog = {}; S.done++; S.lit = 0;
        if (M.add) { S.goal = Math.min(K.max, S.goal + M.add); S.saveUntil = S.t + 6; }
        if (S.finale) { S.finale = false; S.mission = 0; S.lap++; S.spares++; S.goal = K.base; pace(); } else if (++S.mission >= table.missions.length) S.finale = true;
      }
    }
    function catchIt(h, r, off) {
      const H = S.hands[h], perfect = Math.abs(off) <= K.perfect; S.catches++; S.chain++; S.best = Math.max(S.best, S.chain); if (perfect) { S.perfects++; progress('perfect'); }
      S.flow++; if (S.catches % K.rescueEvery === 0) S.rescues = Math.min(K.rescues, S.rescues + 1); pace();
      r.state = 'held'; r.hand = h; H.held = r; H.since = S.t; H.open = -9; r.pos = { x: H.x, y: 0.5, d: 0 };
      add(perfect ? 100 : 50, r.pos); emit('catch', { hand: h, id: r.id, perfect, off, chain: S.chain }); progress('catch');
      if (H.buf && S.t - H.buf.t <= K.buffer) { const q = H.buf; H.buf = null; H.held = null; toss(h, r, q.angle, q.power, q.curve); } else H.buf = null;
    }
    const next = h => air().filter(r => r.f.hand === h).sort((a, b) => a.f.arrive - b.f.arrive)[0];
    function press(h) {
      if (S.over) return; const H = S.hands[h]; H.buf = null; if (H.held) return;
      const r = next(h), off = r ? S.t - r.f.arrive : -9;
      if (r && off >= -K.early && off <= K.late) catchIt(h, r, off); else { H.open = S.t; emit('open', { hand: h }); }
    }
    function flick(h, angle, power, curve) {
      if (S.over) return; const H = S.hands[h];
      if (H.held) { const r = H.held; H.held = null; toss(h, r, angle, power, curve); } else if (S.t - H.open <= K.open) H.buf = { angle, power, curve, t: S.t };
    }

    // Let go of a boomerang after a device: `segs` play first, then it curves home across the table and lands on a booked beat.
    function release(r, segs, tEnd, at, extra) {
      const hand = at.x > 0 ? 0 : 1, H = table.hands[hand], side = hand ? 1 : -1, R = table.reach, beat = book(r, hand, tEnd / B + 2.6, tEnd - S.t + K.minBounce);
      segs.push({ p: [[at.x, at.y, at.d], [clamp(at.x + side * 2.2, -R, R), 1.8, Math.min(12.6, at.d + 0.6)], [clamp(side * 4.4, -R, R), 1.2, at.d * 0.45], [H.x, 0.5, 0]], t0: tEnd, dur: beat * B - tEnd, e: 'flat' });
      fly(r, hand, beat, segs, Object.assign({ spent: true }, extra));
    }
    const score = (D, r) => { S.dev[D.id].at = S.t; add(D.pts, { x: devX(D, S.t), y: 1, d: D.d }, null); emit('hit', { id: D.id, kind: D.kind, tag: D.tag, r: r && r.id }); progress(D.tag); };
    function strike(r, D, a, b) {
      const q = S.dev[D.id];
      if (D.kind === 'target') { q.down = true; score(D, r);
        const bank = table.devices.filter(o => o.bank === D.bank); if (bank.every(o => S.dev[o.id].down)) { bank.forEach(o => { S.dev[o.id].up = S.t + 1.2; }); add(1500, D, 'Bank'); S.lit = 1; emit('bank', { bank: D.bank }); progress('bank'); } return; }
      if (D.kind === 'star') { if (r.f.stars && r.f.stars[D.id] > S.t - 0.4) return; (r.f.stars = r.f.stars || {})[D.id] = S.t; q.on = true; score(D, r);
        const row = table.devices.filter(o => o.kind === 'star'); if (row.every(o => S.dev[o.id].on)) { row.forEach(o => { S.dev[o.id].on = false; }); add(1000, D, 'Lights'); emit('row', {}); progress('row'); } return; }
      score(D, r);
      if (D.kind === 'ramp') { // ride the rail over the top, then drop to its hand
        const H = table.hands[D.hand], sd = D.hand ? 1 : -1, beat = book(r, D.hand, S.t / B + D.beats, 1.3), T = beat * B - S.t, v = D.via, m = S.t + T * 0.66;
        fly(r, D.hand, beat, [{ p: [[b.x, b.y, b.d], [v[0][0], 2.4, v[0][1]], [v[1][0], 2.8, v[1][1]], [v[2][0], 2.2, v[2][1]]], t0: S.t, dur: T * 0.66, e: 'flat' }, { p: [[v[2][0], 2.2, v[2][1]], [v[2][0], 1.6, v[2][1] * 0.55], [H.x + sd, 1, 2.6], [H.x, 0.5, 0]], t0: m, dur: T * 0.34, e: 'flat' }], { quiet: m, spent: true });
      } else if (D.kind === 'lock') {
        S.rangs.splice(S.rangs.indexOf(r), 1); S.locked++; emit('lock', { n: S.locked });
        if (S.locked >= D.need) { S.locked = 0; S.lit = 0; S.goal = Math.min(K.max, S.goal + 1); S.saveUntil = S.t + 6; for (let i = 0; i < D.need && inPlay() < K.max; i++) feed(4 + i, D); emit('release', {}); progress('release'); }
      } else if (D.kind === 'portal') {
        const E = table.devices.find(o => o.id === D.to); S.dev[E.id].at = S.t; emit('portal', { id: r.id }); release(r, [], S.t, { x: E.x, y: 1.8, d: E.d }, {});
      } else if (D.kind === 'vortex') { // one and a quarter turns, then out
        const segs = [], R = 0.95, k = 0.55 * R, dir = b.x >= D.x ? 1 : -1; let A = Math.atan2(b.d - D.d, b.x - D.x), t = S.t, at = b;
        for (let i = 0; i < 5; i++) { const c = [Math.cos(A), Math.sin(A)], A2 = A + dir * Math.PI / 2, e = [Math.cos(A2), Math.sin(A2)], P = i ? [D.x + c[0] * R, 1.6, D.d + c[1] * R] : [b.x, b.y, b.d], Q = [D.x + e[0] * R, 1.6, D.d + e[1] * R];
          segs.push({ p: [P, [P[0] + e[0] * k, 1.6, P[2] + e[1] * k], [Q[0] + c[0] * k, 1.6, Q[2] + c[1] * k], Q], t0: t, dur: 0.13, e: 'flat' }); t += 0.13; A = A2; at = { x: Q[0], y: Q[1], d: Q[2] }; }
        release(r, segs, t, at, { quiet: t });
      } else if (D.kind === 'bumper') ricochet(r, D, a, b);
    }
    // Pinball proper: bounce between bumpers and wall rubbers, swinging from side to side, then come home.
    function ricochet(r, D, a, b) {
      const im = Math.hypot(b.x - a.x, b.d - a.d) || 1, nm = Math.hypot(b.x - D.x, b.d - D.d) || 1; let vx = (b.x - a.x) / im, vd = (b.d - a.d) / im; const nx = (b.x - D.x) / nm, nd = (b.d - D.d) / nm, dot = Math.min(0, vx * nx + vd * nd); vx -= 2 * dot * nx; vd -= 2 * dot * nd; // true bounce direction off the first bumper
      const n = K.hops[0] + Math.floor(rnd() * (K.hops[1] - K.hops[0] + 1)), pool = table.devices.filter(o => o.kind === 'bumper' || o.kind === 'rubber'), segs = [], hits = []; let cur = D, at = b, t = S.t, was = null;
      for (let i = 0; i < n; i++) {
        const o = pool.filter(q => q !== cur && q !== was).map(q => { const far = Math.hypot(q.x - at.x, q.d - at.d); return { q, w: far < 0.9 || far > 7 ? 0 : Math.pow(1.05 + ((q.x - at.x) * vx + (q.d - at.d) * vd) / far, 2.5) * (0.85 + 0.3 * rnd()) * (i && q.x * cur.x <= 0 ? 1.5 : 1) }; }).sort((x, y) => y.w - x.w)[0];
        const E = o.q, dx = E.x - at.x, dd = E.d - at.d, m = Math.hypot(dx, dd), reach = Math.max(0.2, m - E.r - K.rang * 0.6), to = { x: at.x + dx / m * reach, y: 1.4, d: at.d + dd / m * reach }, bow = (rnd() - 0.5) * 1.2, dur = Math.max(0.13, reach / K.hopSpeed);
        segs.push({ p: [[at.x, at.y, at.d], [at.x + dx * 0.33 - dd / m * bow, 1.8, at.d + dd * 0.33 + dx / m * bow], [at.x + dx * 0.66 - dd / m * bow, 1.8, at.d + dd * 0.66 + dx / m * bow], [to.x, to.y, to.d]], t0: t, dur, e: 'flat' });
        t += dur; hits.push({ t, D: E }); was = cur; cur = E; at = to; vx = -dx / m * 0.6 - E.x * 0.12; vd = -dd / m * 0.6;
      }
      release(r, segs, t, at, { quiet: t, hits }); emit('ricochet', { id: r.id, n });
    }
    function feed(beats, from) { let b = Math.ceil(S.t / B) + beats; while (S.rangs.some(r => r.state === 'air' && r.f.beat === b) || S.feed.some(q => q.beat === b)) b++; S.feed.push({ beat: b, at: Math.max(S.t, b * B - 1.3), from: from || { x: 0, d: 12.6 } }); }
    function miss(r) {
      const h = r.f.hand, full = !!S.hands[h].held; S.flow = Math.max(0, S.flow - 15); pace();
      if (!r.loose && S.rescues > 0) { S.rescues--; r.loose = true; const at = { x: S.hands[h].x, y: 0.4, d: 0.1 }; redirect(r, at, { x: h ? -0.4 : 0.4, d: 1.1 }, h, 3, { spent: true }); emit('fumble', { hand: h, id: r.id, full }); return; }
      S.rangs.splice(S.rangs.indexOf(r), 1); S.drops++; S.chain = 0; const saved = S.t < S.saveUntil || endless, extra = inPlay() >= K.base; emit('drop', { hand: h, saved, extra });
      if (saved) return; S.goal = Math.max(K.base, S.goal - 1); if (!extra) { S.spares--; if (S.spares < 0) { S.spares = 0; S.over = true; emit('over', { score: S.score }); } }
    }
    function step() {
      if (S.over) return; S.tick++; S.t = S.tick * K.step; S.real += K.step / S.speed;
      while (inPlay() < S.goal) feed(S.t < 1 ? 5 : 3);
      for (const q of S.feed.slice()) if (S.t >= q.at) { S.feed.splice(S.feed.indexOf(q), 1); const h = q.beat & 1, H = table.hands[h], r = { id: id++, loose: false, pos: { x: q.from.x, y: 1.5, d: q.from.d } }; S.rangs.push(r);
        fly(r, h, q.beat, [{ p: [[q.from.x, 1.5, q.from.d], [H.x * 1.7, 2, q.from.d * 0.8], [H.x * 1.2, 1.2, 4], [H.x, 0.5, 0]], t0: S.t, dur: q.beat * B - S.t, e: 'flat' }], { spent: true }); emit('feed', { id: r.id }); }
      for (const D of table.devices) { const q = S.dev[D.id]; if (q.down && q.up && S.t >= q.up) { q.down = false; q.up = 0; } }
      for (const r of S.rangs.slice()) {
        if (r.state !== 'air') continue; const a = r.pos, b = posAt(r.f, S.t, table.reach), f = r.f, H = S.hands[f.hand]; r.pos = b;
        if (S.t >= f.arrive) { if (!H.held && S.t - H.open <= K.open) { catchIt(f.hand, r, 0.1); continue; } if (S.t > f.arrive + K.late) { miss(r); if (S.over) return; } continue; }
        while (f.hits && f.hits.length && S.t >= f.hits[0].t) score(f.hits.shift().D, r);
        if (f.quiet > S.t || r.loose) continue;
        for (const D of table.devices) { if (dark(D) || (f.spent && TAKES[D.kind])) continue; if (touch(D, a, b, S.t)) { strike(r, D, a, b); if (r.f !== f || !S.rangs.includes(r)) break; } }
      }
      // Two passing each other in mid air on their way to opposite hands
      const up = air(); for (let i = 0; i < up.length; i++) for (let j = i + 1; j < up.length; j++) { const p = up[i], q = up[j]; if (p.f.hand === q.f.hand || p.loose || q.loose || p.pos.d < 1.2) continue;
        if (Math.hypot(p.pos.x - q.pos.x, p.pos.d - q.pos.d) < K.crossDist && !(p.f.met || (p.f.met = new Set())).has(q.f)) { p.f.met.add(q.f); const at = { x: (p.pos.x + q.pos.x) / 2, y: 1, d: (p.pos.d + q.pos.d) / 2 }; add(150, at, null); emit('cross', { at }); progress('cross'); } }
    }
    return { S, lit, devX, step, press, flick, current, drain: () => S.events.splice(0), air, posOf: (r, t) => r.state === 'air' ? posAt(r.f, t, table.reach) : r.pos };
  }
  const api = { createSim, planThrow, trace, at };
  if (typeof module !== 'undefined') module.exports = api; else root.CB = Object.assign(root.CB || {}, api);
})(this);
