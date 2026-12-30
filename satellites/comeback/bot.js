// Plays with two thumbs over three pads: moves a thumb under the next landing, catches, flicks, and goes after whatever the game asks for.
// sigma = aim slop, lapse = chance of losing track of one, focus = how often it aims at the goal, reflex = seconds from catch to throw.
(function (root) {
  const C = typeof module !== 'undefined' ? require('./sim.js') : root.CB;
  const maps = {}; // for every floor: a set of flicks from each pad, where each one flies, what it reaches
  function mapOf(T) { return maps[T.id] || (maps[T.id] = T.hands.map((_, h) => { const L = []; for (let a = -1; a <= 1.01; a += 0.1) for (let p = 0.1; p <= 1; p += 0.09) { const q = C.planThrow(T, h, a, p), pts = []; for (const s of [q.out, q.home]) for (let i = 1; i <= 14; i++) pts.push(C.at(s, i / 14, T.reach)); L.push({ a, p, pts, hits: C.trace(T, q) }); } return L; })); }
  function createBot(sim, { sigma = 0.05, lapse = 0, seed = 7, focus = 0.75, reflex = 0.16, travel = 0.16, style = 'play' } = {}) {
    let s = seed * 7919 + 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73, S = sim.S, blind = {}, go = [0, 0, 0];
    const th = [{ pad: 0, free: 0 }, { pad: 2, free: 0 }];
    function pick(h) {
      if (style === 'safe') return [h === 1 ? 0.1 : 0, 0.25];
      const M = mapOf(S.table)[h], any = M[Math.floor(rnd() * M.length)], spots = [];
      if (rnd() < focus) {
        const near = S.bugs.concat(S.blocks).filter(q => q.d > 2.5).sort((a, b) => a.d - b.d).slice(0, 4); spots.push(...near); if (S.shots.length) spots.push(S.shots[0]); if (S.boss) spots.push(S.boss); if (S.key) spots.push(S.key);
        if (S.loot.length && (S.vault || S.boss || (S.job && S.job.tag === 'loot') || S.power < 60 || rnd() < 0.3)) spots.push(...S.loot.slice(0, 5));
        if (spots.length) { const q = spots[Math.floor(rnd() * spots.length)]; let b = any, m = 9; for (const f of M) for (const p of f.pts) { const e = Math.hypot(p.x - q.x, p.d - q.d) + rnd() * 0.4; if (e < m) { m = e; b = f; } } return [b.a, b.p]; }
        const L = M.filter(f => f.hits.some(D => sim.wants(D))); if (L.length) { const f = L[Math.floor(rnd() * L.length)]; return [f.a, f.p]; }
      }
      return [any.a, any.p];
    }
    return () => { if (S.phase === 'choose') { sim.choose(Math.floor(rnd() * 3)); return; }
      const k = S.speed, jobs = []; S.hands.forEach((H, i) => { if (H.held) { if (!go[i]) go[i] = S.t + reflex * k * (0.7 + rnd() * 0.6); jobs.push({ pad: i, t: go[i], held: true }); } else go[i] = 0; });
      for (const r of S.rangs) if (!r.bomb && r.state === 'air' && r.f.arrive - S.t < 0.7) { const id = r.id + ':' + r.f.t0; if (!(id in blind)) blind[id] = rnd() < lapse * k * k; if (!blind[id]) jobs.push({ pad: r.f.hand, t: r.f.arrive }); }
      jobs.sort((a, b) => a.t - b.t); const taken = new Set();
      for (const T of th) { if (S.t < T.free) { taken.add(T.pad); continue; } const j = jobs.find(q => !taken.has(q.pad) && (q.pad === T.pad || !th.some(o => o !== T && o.pad === q.pad))); if (j) { if (j.pad !== T.pad) { T.free = S.t + travel * k * Math.abs(j.pad - T.pad); T.pad = j.pad; } taken.add(T.pad); } }
      S.hands.forEach((H, i) => { const danger = S.rangs.some(r => { if (!r.bomb || r.f.hand !== i || r.f.arrive - S.t > 0.1) return false; const id = 'b' + r.id; if (!(id in blind)) blind[id] = rnd() < 0.04 + lapse * 3 * k; return !blind[id]; }), on = !danger && th.some(T => T.pad === i && S.t >= T.free); sim.cover(i, on); if (H.held && on && S.t >= go[i]) { const a = pick(i); go[i] = 0; sim.flick(i, a[0] + gauss() * sigma, Math.max(0, Math.min(1, a[1] + gauss() * sigma))); } }); };
  }
  if (typeof module !== 'undefined') module.exports = { createBot }; else root.CB = Object.assign(root.CB || {}, { createBot });
})(this);
