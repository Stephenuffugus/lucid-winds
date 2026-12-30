// buy rate and buyer win rate by kind and cost, on the same deals. usage: node tests/balance.js N [engine]
const E = require(process.argv[3] || '../engine.js');
const { Game, Bot, H, TALES, FINAL, D } = E;
const ids = Object.keys(H).filter((i) => i != 'x'),
  T = Object.keys(TALES);
const R = {},
  N = +process.argv[2] || 300;
let won = 0,
  done = 0,
  rounds = 0,
  sc = 0,
  gap = 0,
  deaths = 0,
  eq = 0;
const nm = {};
for (const i in D) nm[D[i].n] = i;
for (let s = 0; s < N; s++) {
  const hs = [ids[s % 60], ids[(s * 7 + 20) % 60], ids[(s * 11 + 41) % 60]];
  if (new Set(hs).size < 3) continue;
  const g = Game(s * 31 + 9, ['A', 'B', 'C'], hs, +process.argv[4] || 1, FINAL[s % 6], T[s % 12]);
  g.players[0].bot = true;
  let k = 0;
  const shown = new Set();
  while (!g.over && k++ < 600) {
    for (const t of 'WFL') for (const c of g.rows[t]) if (!D[c.id].h && D[c.id].c) shown.add(c.id);
    Bot.turn(g);
  }
  if (!g.over) continue;
  done++;
  won += !!g.over.win;
  rounds += g.round;
  const o = g.players.slice().sort((a, b) => b.points - a.points);
  sc += o[0].points;
  gap += o[0].points - o[2].points;
  deaths += o.reduce((n, p) => n + p.fallen, 0);
  const key = (i) => {
    const d = D[i],
      k = d.k == 'weapon' ? 'weapon' : d.k == 'armor' ? 'armor' : d.k == 'place' ? 'place' : 'card';
    return k + ' ' + (d.c <= 3 ? '1-3' : d.c <= 6 ? '4-6' : '7+');
  };
  for (const i of shown) {
    const x = (R[key(i)] = R[key(i)] || { s: 0, b: 0, w: 0 });
    x.s++;
  }
  for (const e of g.log)
    if (e.k == 'buy' && e.s.startsWith('bought ')) {
      const i = nm[e.s.slice(7)];
      if (!i) continue;
      const x = R[key(i)];
      if (!x) continue;
      x.b++;
      if (e.p == o[0].i) x.w++;
    }
}
const f = (x) => (x / done).toFixed(1);
console.log(
  'games',
  done,
  'boss beaten',
  Math.round((100 * won) / done) + '%',
  'rounds',
  f(rounds),
  'winner',
  f(sc),
  'gap',
  f(gap),
  'fallen',
  f(deaths),
);
for (const k of Object.keys(R).sort())
  console.log(
    k.padEnd(12),
    'shown',
    R[k].s,
    'bought',
    Math.round((100 * R[k].b) / R[k].s) + '%',
    'buyer wins',
    Math.round((100 * R[k].w) / (R[k].b || 1)) + '%',
  );
