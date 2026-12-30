// Plays through press and flick like a person. sigma = timing slop in real seconds, lapse = chance of simply losing track of one.
(function (root) {
  const CBt = typeof module !== 'undefined' ? require('./sim.js') : root.CB;
  function createBot(sim, { sigma = 0.05, lapse = 0, seed = 7, style = 'mission' } = {}) {
    let s = seed * 7919 + 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73, S = sim.S, plan = {}, go = [0, 0];
    // Learns the table by trying flicks in its head: for each kind of shot, which swipes reach it.
    const book = [{}, {}]; for (const h of [0, 1]) for (let a = -0.9; a <= 0.91; a += 0.1) for (let p = 0.05; p <= 1; p += 0.1) for (const D of CBt.trace(S.table, CBt.planThrow(S.table, h, a, p))) (book[h][D.tag] = book[h][D.tag] || []).push([a, p]);
    function pick(h) {
      if (style === 'cascade') return [0, 0.25];
      const g = Object.keys(sim.current().goals).map(k => k === 'release' ? (sim.lit() ? 'lock' : 'target') : k === 'bank' ? 'target' : k), all = Object.keys(book[h]), k = rnd() < 0.6 ? g[Math.floor(rnd() * g.length)] : all[Math.floor(rnd() * all.length)], L = book[h][k];
      const a = L ? L[Math.floor(rnd() * L.length)] : [0, 0.25]; return [a[0] + gauss() * sigma, Math.max(0.02, Math.min(1, a[1] + gauss() * sigma))];
    }
    return () => { for (const h of [0, 1]) { const H = S.hands[h]; if (H.held) { if (S.t >= go[h]) { const a = pick(h); sim.flick(h, a[0], a[1]); } continue; }
      for (const r of S.rangs) if (r.state === 'air' && r.f.hand === h) { const k = r.id + ':' + r.f.beat; if (!(k in plan)) plan[k] = rnd() < lapse * S.speed * S.speed * (S.rangs.length - 2) ? 50 : gauss() * sigma * S.speed; if (plan[k] < 9 && S.t >= r.f.arrive + plan[k]) { plan[k] = 99; sim.press(h); go[h] = S.t + 0.08 + rnd() * 0.08; break; } } } };
  }
  if (typeof module !== 'undefined') module.exports = { createBot }; else root.CB = Object.assign(root.CB || {}, { createBot });
})(this);
