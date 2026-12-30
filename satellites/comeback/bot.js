// Plays through press and flick like a person. sigma = timing slop in real seconds, lapse = chance of simply losing track of one.
(function (root) {
  function createBot(sim, { sigma = 0.05, lapse = 0, seed = 7, style = 'mission' } = {}) {
    let s = seed * 7919 + 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73, S = sim.S, plan = {}, go = [0, 0];
    const AIM = { ramp: h => [0.02, 0.6], orbit: h => [(h ? 1 : -1) * 0.5, 0.8], target: h => [(h ? -1 : 1) * (0.1 + rnd() * 0.5), 0.3], lock: h => [(h ? -1 : 1) * 0.45, 0.49] };
    function pick(h) { if (style === 'cascade') return [(h ? -1 : 1) * 0.12, 0.3]; const g = sim.current().goals, k = g.ramp ? 'ramp' : g.orbit ? 'orbit' : g.release ? 'lock' : 'target', a = AIM[rnd() < 0.7 ? k : ['ramp', 'orbit', 'target', 'lock'][Math.floor(rnd() * 4)]](h); return [a[0] + gauss() * sigma, Math.max(0.05, Math.min(1, a[1] + gauss() * sigma))]; }
    return () => { for (const h of [0, 1]) { const H = S.hands[h]; if (H.held) { if (S.t >= go[h]) { const a = pick(h); sim.flick(h, a[0], a[1]); } continue; }
      for (const r of S.rangs) if (r.state === 'air' && r.f.hand === h) { const k = r.id + ':' + r.f.beat; if (!(k in plan)) plan[k] = rnd() < lapse * S.speed * S.speed * (S.rangs.length - 2) ? 50 : gauss() * sigma * S.speed; if (plan[k] < 9 && S.t >= r.f.arrive + plan[k]) { plan[k] = 99; sim.press(h); go[h] = S.t + 0.08 + rnd() * 0.08; break; } } } };
  }
  if (typeof module !== 'undefined') module.exports = { createBot }; else root.CB = Object.assign(root.CB || {}, { createBot });
})(this);
