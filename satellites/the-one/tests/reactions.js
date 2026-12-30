const { Game, Bot, H, TALES, FINAL, D } = require('../engine.js');
const ids = Object.keys(H),
  T = Object.keys(TALES);
let turns = 0,
  tot = 0,
  hist = {},
  by = {},
  big = [];
for (let s = 0; s < 50; s++) {
  const g = Game(s * 13 + 5, ['A', 'B', 'C'], [ids[s % 60], ids[(s + 20) % 60], ids[(s + 41) % 60]], 1, FINAL[s % 6], T[s % 12]);
  g.players[0].bot = true;
  let k = 0;
  while (!g.over && k++ < 600) {
    const r = g.round,
      b = g.trig.length;
    Bot.turn(g);
    const n = g.trig.length - b;
    turns++;
    tot += n;
    const q = Math.min(5, Math.ceil(r / 3));
    (hist[q] = hist[q] || []).push(n);
    big.push(n);
    for (const t of g.trig.slice(b)) by[t.id] = (by[t.id] || 0) + 1;
  }
}
for (const q in hist)
  console.log('rounds', q * 3 - 2 + '-' + q * 3, 'reactions a turn', (hist[q].reduce((a, b) => a + b) / hist[q].length).toFixed(1));
big.sort((a, b) => b - a);
console.log('biggest', big.slice(0, 8), 'median', big[big.length >> 1]);
console.log(
  Object.entries(by)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 14)
    .map(([i, n]) => (D[i] || H[i]).n + ' ' + n)
    .join(', '),
);
