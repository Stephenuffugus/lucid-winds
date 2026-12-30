// The game. No drawing, sound, clock or browser. Same seed + same inputs = same game.
// Inputs: press(hand), flick(hand, angle, power), step(). Outputs: S (state) and drain() (events).
(function (root) {
  const { TUNING: K, TRICKS } = typeof module !== 'undefined' ? require('./table.js') : root.CB;
  const B = K.beat, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u;
  const bez = (p, u) => { const v = 1 - u, w = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u], f = i => w[0] * p[0][i] + w[1] * p[1][i] + w[2] * p[2][i] + w[3] * p[3][i]; return { x: f(0), y: f(1), d: f(2) }; };
  const EASE = { out: t => 1 - Math.pow(1 - t, 1.5), home: t => Math.pow(t, 1.3), flat: t => t };

  // Flick inside or straight: crosses to the other hand. Flick outside: loops back to the same hand.
  function planThrow(table, hand, angle, power, dx) {
    const side = hand ? 1 : -1, h = table.hands[hand], out = angle * side > K.outAngle, land = out ? hand : 1 - hand, H = table.hands[land];
    const far = power >= K.farAt, r = far ? K.far : K.near, u = far ? (power - K.farAt) / (1 - K.farAt) : power / K.farAt;
    const d = mix(r[0], r[1], clamp(u, 0, 1)), X = v => clamp(v, -table.reach, table.reach);
    const ax = clamp(h.x + Math.tan(clamp(angle, -1.1, 1.1)) * d * (out ? 0.35 : 0.6) + (dx || 0), -table.reach + 0.5, table.reach - 0.5);
    const y = far ? 2.2 : 1.2, k = out ? 1.7 : 2.6;
    return { hand, land, d, ax, far, beats: out ? (far ? 6 : 4) : (far ? 5 : 3),
      out: [[h.x, 0.5, 0], [X(h.x + side * (out ? 1.6 : 0.5)), y * 0.8, d * 0.5], [X(ax + side * 1.1), y, d], [ax, y, d]],
      home: [[ax, y, d], [X(ax - side * k), y, d], [X(H.x + (out ? -side * 1.3 : -side * 1.3)), y * 0.8, d * 0.55], [H.x, 0.5, 0]] };
  }
  function posAt(f, t) { let s = f.segs[0]; for (const q of f.segs) if (t >= q.t0) s = q; return bez(s.p, EASE[s.e](clamp((t - s.t0) / s.dur, 0, 1))); }

  // What a small move from a to b touches. Shared by the physics and by aim assist.
  function touch(D, a, b) {
    const across = (a.d - D.d) * (b.d - D.d) <= 0 && a.d !== b.d;
    if (D.kind === 'bumper' || D.kind === 'lock') return Math.hypot(b.x - D.x, b.d - D.d) < D.r + K.rang * (D.kind === 'lock' ? 0.4 : 1);
    if (D.kind === 'ramp') return across && b.d > a.d && Math.abs(b.x - D.x) < D.w / 2;
    return across && Math.abs(b.x - D.x) < D.w / 2 + (D.kind === 'target' ? 0.15 : 0);
  }
  function trace(table, plan, skip) {
    const hit = []; let a = bez(plan.out, 0);
    for (const seg of [plan.out, plan.home]) for (let i = 1; i <= 24; i++) {
      const b = bez(seg, i / 24); for (const D of table.devices) if (!hit.includes(D) && !(skip && skip(D)) && touch(D, a, b)) { hit.push(D); if (D.kind === 'bumper' || D.kind === 'ramp' || D.kind === 'lock') return hit; } a = b;
    }
    return hit;
  }

  function createSim({ table, seed = 1, assist = K.assist, endless = false }) {
    const S = { t: 0, tick: 0, real: 0, speed: K.speed0, over: false, score: 0, spares: K.spares, goal: K.base, chain: 0, best: 0, flow: 0, rescues: K.rescues, catches: 0, perfects: 0, drops: 0,
      rangs: [], hands: table.hands.map(h => ({ x: h.x, held: null, open: -9, buf: null, since: 0 })), dev: {}, lap: 0, locked: 0, lit: 0, feed: [], thrown: {}, mission: 0, prog: {}, done: 0, finale: false, tricks: {}, events: [], saveUntil: K.saveTime };
    table.devices.forEach(D => { S.dev[D.id] = { down: false, at: -9, up: 0 }; });
    let id = 1, rs = seed >>> 0; const rnd = () => { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return rs / 4294967296; };
    const emit = (type, o) => S.events.push(Object.assign({ type, t: S.t }, o)), air = () => S.rangs.filter(r => r.state === 'air');
    const inPlay = () => S.rangs.length + S.feed.length;
    const add = (pts, at, label) => { const m = Math.max(1, air().length) * Math.min(K.chainMax, 1 + Math.floor(S.chain / 20)); S.score += pts * m; emit('score', { pts: pts * m, m, at, label }); };

    // Traffic control. One landing per beat, hands alternate, so no two catches ever collide.
    function book(r, hand, want, minT) {
      const free = b => (b & 1) === hand && b * B - S.t >= minT && !S.rangs.some(o => o !== r && o.state === 'air' && o.f.beat === b) && !S.feed.some(q => q.beat === b);
      let c = Math.round(want); if ((c & 1) !== hand) c += 1;
      for (let k = 0; k < 40; k += 2) { if (free(c + k)) return c + k; if (free(c - k)) return c - k; }
      return c + 40;
    }
    function fly(r, hand, beat, segs, keep) { r.state = 'air'; r.hand = hand; r.f = Object.assign({ hand, beat, arrive: beat * B, segs, last: null, lastAt: -9 }, keep); }
    function toss(h, r, angle, power) {
      let plan = planThrow(table, h, angle, power, 0);
      if (assist) { // nudge toward the closest thing worth hitting, the current mission first
        const goals = current().goals, worth = p => { let w = 0; for (const D of trace(table, p, dark)) if (!(D.kind === 'target' && S.dev[D.id].down)) w = Math.max(w, goals[D.tag] || (D.kind === 'target' && goals.bank) || (D.kind === 'lock' && goals.release) ? 3 : D.kind === 'bumper' ? 0 : 1); return w; };
        let best = worth(plan) * 1.0;
        for (let i = 1; i <= 5; i++) for (const s of [1, -1]) { const p = planThrow(table, h, angle, power, s * i * assist / 5), v = worth(p) - i * 0.12; if (v > best + 0.01) { best = v; plan = p; } }
      }
      const now = Math.round((S.t - 0.04) / B), from = (now & 1) === h ? now : (S.t / B > now ? now + 1 : now - 1);
      const beat = book(r, plan.land, from + plan.beats, K.minAir), T = beat * B - S.t, a = T * 0.45;
      fly(r, plan.land, beat, [{ p: plan.out, t0: S.t, dur: a, e: 'out' }, { p: plan.home, t0: S.t + a, dur: T - a, e: 'home' }], { bounces: 0 });
      r.loose = false; S.thrown[from] = beat - from; emit('throw', { hand: h, id: r.id, beats: beat - from, land: plan.land }); tricks(from);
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
      if (H.buf && S.t - H.buf.t <= K.buffer) { const q = H.buf; H.buf = null; H.held = null; toss(h, r, q.angle, q.power); } else H.buf = null;
    }
    const next = h => air().filter(r => r.f.hand === h).sort((a, b) => a.f.arrive - b.f.arrive)[0];
    function press(h) {
      if (S.over) return; const H = S.hands[h]; H.buf = null; if (H.held) return;
      const r = next(h), off = r ? S.t - r.f.arrive : -9;
      if (r && off >= -K.early && off <= K.late) catchIt(h, r, off); else { H.open = S.t; emit('open', { hand: h }); }
    }
    function flick(h, angle, power) {
      if (S.over) return; const H = S.hands[h];
      if (H.held) { const r = H.held; H.held = null; toss(h, r, angle, power); } else if (S.t - H.open <= K.open) H.buf = { angle, power, t: S.t };
    }

    function strike(r, D, a, b) {
      const q = S.dev[D.id], f = r.f;
      if (D.kind === 'target') { if (q.down) return; q.down = true; q.at = S.t; add(D.pts, D, null); emit('hit', { id: D.id, kind: D.kind, tag: D.tag }); progress(D.tag);
        const bank = table.devices.filter(o => o.bank === D.bank); if (bank.every(o => S.dev[o.id].down)) { bank.forEach(o => { S.dev[o.id].up = S.t + 1.2; }); add(1500, D, 'Bank'); S.lit = 1; emit('bank', { bank: D.bank }); progress('bank'); } return; }
      q.at = S.t; add(D.pts, D, null); emit('hit', { id: D.id, kind: D.kind, tag: D.tag }); progress(D.tag);
      if (D.kind === 'ramp') { // ride the rail, then drop to its hand
        const H = table.hands[D.hand], beat = book(r, D.hand, S.t / B + D.beats, 1.1), T = beat * B - S.t, v = D.via;
        fly(r, D.hand, beat, [{ p: [[b.x, b.y, b.d], [v[0][0], 2, v[0][1]], [v[1][0], 2.4, v[1][1]], [v[2][0], 2, v[2][1]]], t0: S.t, dur: T * 0.62, e: 'flat' }, { p: [[v[2][0], 2, v[2][1]], [v[2][0], 1.5, v[2][1] * 0.6], [H.x + (D.hand ? 1 : -1), 1, 2.4], [H.x, 0.5, 0]], t0: S.t + T * 0.62, dur: T * 0.38, e: 'flat' }], { rail: S.t + T * 0.62, bounces: K.bounces });
      } else if (D.kind === 'lock') {
        S.rangs.splice(S.rangs.indexOf(r), 1); S.locked++; emit('lock', { n: S.locked });
        if (S.locked >= D.need) { S.locked = 0; S.lit = 0; S.goal = Math.min(K.max, S.goal + 1); S.saveUntil = S.t + 6; for (let i = 0; i < D.need && inPlay() < K.max; i++) feed(4 + i, D); emit('release', {}); progress('release'); }
      } else if (D.kind === 'bumper') {
        const dx = b.x - D.x, dd = b.d - D.d, m = Math.hypot(dx, dd) || 1, jit = (rnd() - 0.5) * 0.5, x = dx / m + jit, d = dd / m;
        redirect(r, b, { x, d }, x > 0 ? 1 : 0, 3, { last: D.id, lastAt: S.t, bounces: (f.bounces || 0) + 1 });
      }
    }
    function feed(beats, from) { let b = Math.ceil(S.t / B) + beats; while (S.rangs.some(r => r.state === 'air' && r.f.beat === b) || S.feed.some(q => q.beat === b)) b++; S.feed.push({ beat: b, at: Math.max(S.t, b * B - 1.3), from: from || { x: 0, d: 12.6 } }); }
    function miss(r) {
      const h = r.f.hand, full = !!S.hands[h].held; S.flow = Math.max(0, S.flow - 15); pace();
      if (!r.loose && S.rescues > 0) { S.rescues--; r.loose = true; const at = { x: S.hands[h].x, y: 0.4, d: 0.1 }; redirect(r, at, { x: h ? 0.25 : -0.25, d: 1.1 }, h, 3, { bounces: K.bounces }); emit('fumble', { hand: h, id: r.id, full }); return; }
      S.rangs.splice(S.rangs.indexOf(r), 1); S.drops++; S.chain = 0; const saved = S.t < S.saveUntil || endless, extra = inPlay() >= K.base; emit('drop', { hand: h, saved, extra });
      if (saved) return; S.goal = Math.max(K.base, S.goal - 1); if (!extra) { S.spares--; if (S.spares < 0) { S.spares = 0; S.over = true; emit('over', { score: S.score }); } }
    }
    function step() {
      if (S.over) return; S.tick++; S.t = S.tick * K.step; S.real += K.step / S.speed;
      while (inPlay() < S.goal) feed(S.t < 1 ? 5 : 3);
      for (const q of S.feed.slice()) if (S.t >= q.at) { S.feed.splice(S.feed.indexOf(q), 1); const h = q.beat & 1, H = table.hands[h], r = { id: id++, loose: false, pos: { x: q.from.x, y: 1.5, d: q.from.d } }; S.rangs.push(r);
        fly(r, h, q.beat, [{ p: [[q.from.x, 1.5, q.from.d], [H.x * 1.7, 2, q.from.d * 0.8], [H.x * 1.2, 1.2, 4], [H.x, 0.5, 0]], t0: S.t, dur: q.beat * B - S.t, e: 'flat' }], { bounces: K.bounces }); emit('feed', { id: r.id }); }
      for (const D of table.devices) { const q = S.dev[D.id]; if (q.down && q.up && S.t >= q.up) { q.down = false; q.up = 0; } }
      for (const r of S.rangs.slice()) {
        if (r.state !== 'air') continue; const a = r.pos, b = posAt(r.f, S.t), f = r.f, H = S.hands[f.hand]; r.pos = b;
        if (S.t >= f.arrive) { if (!H.held && S.t - H.open <= K.open) { catchIt(f.hand, r, 0.1); continue; } if (S.t > f.arrive + K.late) { miss(r); if (S.over) return; } continue; }
        if (f.rail > S.t || r.loose) continue;
        for (const D of table.devices) { if (dark(D)) continue; if (D.kind === 'bumper' && (f.bounces >= K.bounces || (f.last === D.id && S.t - f.lastAt < 0.3))) continue; if (D.kind === 'lock' && f.bounces >= K.bounces) continue; if (D.kind === 'ramp' && f.bounces >= K.bounces) continue; if (touch(D, a, b)) { strike(r, D, a, b); if (r.f !== f || !S.rangs.includes(r)) break; } }
      }
    }
    return { S, lit, step, press, flick, current, drain: () => S.events.splice(0), air, posOf: (r, t) => r.state === 'air' ? posAt(r.f, t) : r.pos };
  }
  const api = { createSim, planThrow, trace };
  if (typeof module !== 'undefined') module.exports = api; else root.CB = Object.assign(root.CB || {}, api);
})(this);
