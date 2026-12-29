// node test/sim.mjs   : board geometry gates, then bot matches for balance
import { Grid, Match, Planet, Bot, RIVALS, PIECES, MAX } from '../engine.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };

for (const N of [3, 4, 5]) {
  const g = new Grid(N);
  ok(g.map.size === 6 * N * N, 'cell count ' + N);
  ok(g.bands.length === 3 * N, 'band count ' + N);
  ok(g.bands.every(b => new Set(b).size === 4 * N), 'band length ' + N);
  ok(g.cellBands.every(b => b.length === 2), 'two bands per cell ' + N);
  for (const f of g.frames) {
    ok(g.id(g.fwd(g.fwd(f, 3), -3)) === g.id(f), 'walk and return');
    ok(g.id(g.right(f, 4 * N)) === g.id(f), 'round the world');
    let t = f; for (let i = 0; i < 4; i++) { t = g.turn(t); ok(g.id(t) === g.id(f), 'turning stays put'); }
    PIECES.forEach((_, k) => ok(g.place(k, f).length >= Math.min(3, PIECES[k].c.length), 'piece collapses ' + k));
  }
}
// a filled band clears, sends, and leaves nothing behind
{
  const g = new Grid(4), p = new Planet(g, 3, { start: false });
  g.bands[0].forEach(c => p.cells[c] = 1); p.cells[g.C + g.bands[0][0]] = 2; p.resolve();
  ok(p.ev.some(e => e.e === 'clear' && e.send === 4), 'clear sends 4');
  for (let i = 0; i < 40; i++) p.step(0.02);
  ok(p.mass() === 1 && p.cells[g.bands[0][0]] === 2, 'overhang fell to the core');
}
console.log(bad ? bad + ' geometry failures' : 'geometry ok');

const run = (N, a, b, seed) => {
  const m = new Match({ N, seed, two: true });
  const A = new Bot(m.p[0], a, seed + 9), B = new Bot(m.p[1], b, seed + 10);
  while (m.over === null && m.t < 900) { A.step(1 / 30); B.step(1 / 30); m.step(1 / 30); m.p.forEach(p => p.ev.length = 0); }
  return m;
};
for (const N of [3, 4]) {
  console.log('\nworld size', N);
  for (const [i, j] of [[0,0],[1,1],[2,2],[3,3],[1,0],[2,1],[3,2]]) {
    let w = 0, t = 0, bands = 0, pcs = 0, best = 0; const K = 24, ts = [];
    for (let s = 0; s < K; s++) { const m = run(N, RIVALS[i], RIVALS[j], 100 + s * 7); if (m.over === 1) w++; t += m.t; ts.push(m.t); bands += m.p[0].stat.bands; pcs += m.p[0].stat.pieces; best = Math.max(best, m.p[0].stat.best); }
    ts.sort((x, y) => x - y);
    console.log(RIVALS[i].name.padEnd(7), 'v', RIVALS[j].name.padEnd(7), 'wins', w + '/' + K, 'avg', (t / K).toFixed(0) + 's', 'range', ts[0].toFixed(0) + '-' + ts[K - 1].toFixed(0), 'pieces/band', (pcs / bands).toFixed(1), 'best chain', best);
  }
}
process.exit(bad ? 1 : 0);
