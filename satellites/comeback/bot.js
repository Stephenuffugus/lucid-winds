// Plays through press and flick like a person, and goes after whatever the game is asking for.
// sigma = timing slop in real seconds, lapse = chance of simply losing track of one, focus = how often it aims at the goal.
(function (root) {
  const C = typeof module !== 'undefined' ? require('./sim.js') : root.CB;
  const maps = {}; // for every layout: a set of flicks, where each one flies, what it reaches
  function mapOf(T) { return maps[T.id] || (maps[T.id] = [0, 1].map(h => { const L = []; for (let a = -1; a <= 1.01; a += 0.1) for (let p = 0.02; p <= 1; p += 0.09) { const q = C.planThrow(T, h, a, p), pts = []; for (const s of [q.out, q.home]) for (let i = 1; i <= 14; i++) pts.push(C.at(s, i / 14, T.reach)); L.push({ a, p, pts, hits: C.trace(T, q) }); } return L; })); }
  function createBot(sim, { sigma = 0.05, lapse = 0, seed = 7, focus = 0.75, style = 'play' } = {}) {
    let s = seed * 7919 + 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73, S = sim.S, plan = {}, go = [0, 0];
    function pick(h) {
      if (style === 'cascade') return [0, 0.12];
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
      for (const h of [0, 1]) { const H = S.hands[h]; if (H.held) { if (S.t >= go[h]) { const a = pick(h); sim.flick(h, a[0] + gauss() * sigma, Math.max(0, Math.min(1, a[1] + gauss() * sigma))); } continue; }
        for (const r of S.rangs) if (r.state === 'air' && r.f.hand === h) { const k = r.id + ':' + r.f.beat; if (!(k in plan)) plan[k] = rnd() < lapse * S.speed * S.speed * (S.rangs.length - 2) ? 50 : gauss() * sigma * S.speed; if (plan[k] < 9 && S.t >= r.f.arrive + plan[k]) { plan[k] = 99; sim.press(h); go[h] = S.t + 0.08 + rnd() * 0.08; break; } } } };
  }
  if (typeof module !== 'undefined') module.exports = { createBot }; else root.CB = Object.assign(root.CB || {}, { createBot });
})(this);
