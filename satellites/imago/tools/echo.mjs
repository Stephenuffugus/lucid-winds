// node tools/echo.mjs [seed=1] [bot=Newcomer] : one three-night run; night 2's recorded throws beside night 3's falls.
import { newWorld, step, check, nameOf } from '../src/sim/index.js';
import { BOTS } from './bots.mjs';
import { withLamp } from './week.mjs';
const seed = +(process.argv[2] || 1), bot = process.argv[3] || 'Newcomer';
const S = newWorld(seed);
const pol = withLamp(BOTS[bot]);
let sky = null; const fall = new Map();
for (let n = 1; n <= 3; n++) {
  if (n > 1) step(S, [{ k: 'next' }]);
  if (n === 3) sky = S.sky.slice();
  const mem = { hit: {} };
  while (!S.over) {
    step(S, pol(S, mem).filter(Boolean).filter((c) => check(S, c)));
    if (n !== 3) continue;
    for (const e of S.events) {
      if (e.t === 'echo') fall.set(e.of + ':' + e.tick, { tick: e.tick, cell: e.cell, id: e.id, name: nameOf(S.things[e.id]) });
      if (e.t === 'echoHeld') fall.set(e.of + ':' + e.tick, { tick: e.tick, cell: e.cell, held: true });
      if (e.t === 'land' && e.echo) { const f = [...fall.values()].find((x) => x.id === e.id); if (f) f.hits = e.hits.length; }
      if (e.t === 'lay' && S.things[e.by] && S.things[e.by].echoOf) { const f = [...fall.values()].find((x) => x.id === e.by); if (f) f.lays = (f.lays || 0) + 1; }
    }
  }
}
const pad = (s, n) => (s + ' '.repeat(n)).slice(0, n);
console.log('(a fall can differ from its snapshot: it is a new Thing on tonight\'s board, and the tick it lands a Previous Version may copy onto it or the lamp light it)');
console.log(`seed ${seed}, ${bot} with the lamp. Night 2 threw ${sky.length} (counted for the sky); night 3 had ${fall.size} falls.`);
console.log(pad('night 2: tick  cell  from   what was thrown (#id)', 66) + '| night 3: tick  cell  what fell (#id, echo of)');
for (const e of sky) {
  const f = fall.get(e.throwId + ':' + e.tick);
  const what = (e.snap.traits.length ? e.snap.traits.join(' ') + ' ' : '') + ((e.snap.variant || '').replace(/^The /, '') || (e.snap.fam === 'Tuber' ? 'Potato' : e.snap.fam)) + ', gen ' + e.snap.gen + ' (#' + e.throwId + ')';
  const left = pad(`         ${pad(String(e.tick), 5)} ${pad(e.roof ? 'roof' : String(e.cell), 5)} ${pad(e.source, 6)} ${what}`, 66);
  const right = !f ? 'NOTHING FELL' : f.held ? `         ${pad(String(f.tick), 5)} ${pad(f.cell < 0 ? 'roof' : String(f.cell), 5)} held: 64 Things already on the plain` :
    `         ${pad(String(f.tick), 5)} ${pad(f.cell < 0 ? 'roof' : String(f.cell), 5)} ${f.name} (#${f.id}, of #${e.throwId})${f.hits ? ', hit ' + f.hits + ', ' + (f.lays || 0) + ' laid' : ''}`;
  console.log(left + '|' + right);
}
