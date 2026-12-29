// node test/sim.mjs   : the rules, then computer matches for balance on all three worlds
// node test/sim.mjs rules | 3 | 4 | 5   : one part of it, so the parts can run side by side
import { Grid, Match, Planet, Bot, RIVALS, PIECES, MAX, TUNE } from '../engine.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } }, part = process.argv[2], want = k => !part || part === String(k);

if (want('rules')) {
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
  ok(p.ev.some(e => e.e === 'clear' && e.send === TUNE.attack[1]), 'one band sends ' + TUNE.attack[1]);
  for (let i = 0; i < 40; i++) p.step(0.02);
  ok(p.mass() === 1 && p.cells[g.bands[0][0]] === 2, 'what stood on the band fell to the core');
}
// no landing, meteor or clear may ever leave a hole with something on top of it, and closes() must tell the truth
{
  let seed = 11; const R = k => (seed = (seed * 16807) % 2147483647) % k; let holes = 0, drops = 0, told = 0, wrong = 0;
  for (const N of [3, 4, 5]) for (let game = 0; game < 40; game++) {
    const g = new Grid(N), p = new Planet(g, 50 + game); p.crit0 = 1e9; p.step(1 / 60);
    for (let n = 0; n < 60 && !p.dead; n++) {
      for (let k = 0; k < 200 && p.state !== 'play'; k++) p.step(1 / 60);
      if (!p.cur) break;
      for (let k = R(12); k--;) p.move(['left', 'right', 'up', 'down'][R(4)]);
      for (let k = R(4); k--;) p.rotate();
      if (n % 9 === 4) p.receive(3);
      const say = p.closes().length, at = p.stat.pieces; p.ev.length = 0; p.drop();
      for (let k = 0; k < 90 && p.stat.pieces === at && !p.ev.some(e => e.e === 'lock'); k++) p.step(1 / 60);
      const lock = p.ev.findIndex(e => e.e === 'lock'), cl = p.ev[lock + 1]; drops++; told += say ? 1 : 0; if (lock >= 0 && !p.ev.slice(0, lock).some(e => e.e === 'rock') && !!(cl && cl.e === 'clear') !== say > 0) { wrong++; if (process.env.WHY) console.log(N, game, n, say, JSON.stringify(p.ev.slice(0, lock + 3)).slice(0, 400)); }   // a meteor landing under the falling piece is news, not a broken promise
      for (let c = 0; c < g.C; c++) { let gap = false; for (let l = 0; l < MAX; l++) { if (!p.cells[l * g.C + c]) gap = true; else if (gap) holes++; } }
    }
  }
  ok(drops > 3000, 'enough drops tried: ' + drops); ok(!holes, holes + ' covered holes'); ok(!wrong, 'the gold outline was wrong ' + wrong + ' times');
  console.log(drops + ' drops on three worlds: ' + holes + ' covered holes; a closing band foretold ' + told + ' times, wrong ' + wrong);
}
console.log(bad ? bad + ' rule failures' : 'rules ok');
}

const run = (N, a, b, seed) => {
  const m = new Match({ N, seed, two: true });
  const A = new Bot(m.p[0], a, seed + 9), B = new Bot(m.p[1], b, seed + 10);
  while (m.over === null && m.t < 900) { A.step(1 / 30); B.step(1 / 30); m.step(1 / 30); m.p.forEach(p => p.ev.length = 0); }
  return m;
};
for (const N of [3, 4, 5].filter(want)) {
  console.log('\nworld size', N);
  for (const [i, j] of [[0,0],[1,1],[2,2],[3,3],[1,0],[2,1],[3,2]]) {
    let w = 0, t = 0, bands = 0, pcs = 0, best = 0; const K = N === 5 ? 16 : 24, ts = [];
    for (let s = 0; s < K; s++) { const m = run(N, RIVALS[i], RIVALS[j], 100 + s * 7); if (m.over === 1) w++; t += m.t; ts.push(m.t); bands += m.p[0].stat.bands; pcs += m.p[0].stat.pieces; best = Math.max(best, m.p[0].stat.best); }
    ts.sort((x, y) => x - y);
    console.log(RIVALS[i].name.padEnd(7), 'v', RIVALS[j].name.padEnd(7), 'wins', w + '/' + K, 'avg', (t / K).toFixed(0) + 's', 'range', ts[0].toFixed(0) + '-' + ts[K - 1].toFixed(0), 'pieces/band', (pcs / bands).toFixed(1), 'best run', best);
    if (i > j) ok(w > K / 2, RIVALS[i].name + ' should beat ' + RIVALS[j].name + ' on world ' + N);
  }
}
process.exit(bad ? 1 : 0);
