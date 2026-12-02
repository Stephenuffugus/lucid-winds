// node tools/night.mjs --script tools/scripts/first-fish.json --every 30 [--until 3000] [--seed n]
// Prints the board as text: far row at the top, the sill at the bottom, like the window.
import { readFileSync } from 'node:fs';
import { newWorld, step, ROWS, COLS, cellOf, cellAt, nameOf, U } from '../src/sim/index.js';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const script = arg('script') ? JSON.parse(readFileSync(arg('script'), 'utf8')) : { seed: 1, commands: [] };
const every = +arg('every', 30), until = +arg('until', 7200);
const S = newWorld(+arg('seed', script.seed || 1));
const FIX = { 'Potato Vine': 'v', 'Tree': 't', 'Nest': 'n', 'Rib Fence': 'r' };
export function board(S) {
  const g = [];
  for (let r = 0; r < ROWS; r++) { g.push([]); for (let c = 0; c < COLS; c++) g[r].push(S.ter[cellOf(c, r)].k === 'fix' ? ':' : '.'); }
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const id = S.occ[cellOf(c, r)];
    if (id) { const t = S.things[id]; g[r][c] = t.fix ? FIX[t.fix.kind] || '#' : t.fam[0]; }
  }
  const lines = [];
  for (const id of S.thingIds) { const t = S.things[id]; if (t.owner.k === 'world' && t.mode === 'walk') { const cl = cellAt(t.x, t.z); g[Math.trunc(cl / 7)][cl % 7] = t.fam[0].toLowerCase(); } }
  for (const vid of S.visitorIds) { const v = S.visitors[vid]; if (v.state === 'walk' || v.state === 'husk') { const cl = cellAt(v.x, v.z); g[Math.trunc(cl / 7)][cl % 7] = v.state === 'husk' ? 'h' : String(v.stack.length); } }
  for (let r = ROWS - 1; r >= 0; r--) lines.push('  ' + r + ' ' + g[r].join(' '));
  lines.push('    ' + '='.repeat(13) + (S.latchOpen ? '  latch OPEN' : '  latch shut'));
  return lines.join('\n');
}
const byTick = new Map();
for (const c of script.commands) { if (!byTick.has(c.tick)) byTick.set(c.tick, []); byTick.get(c.tick).push(c); }
const said = [];
while (S.tick < until && !S.over) {
  step(S, byTick.get(S.tick));
  for (const e of S.events) {
    const t = e.id ? S.things[e.id] : null;
    if (e.t === 'become') said.push(`t${S.tick - 1} #${e.id} ${e.from} -> ${e.variant || e.to} by ${e.contact}`);
    else if (['lay', 'knock', 'home', 'throw', 'sit', 'husk', 'evicted', 'arrive', 'born', 'stub', 'dawn'].indexOf(e.t) >= 0)
      said.push(`t${S.tick - 1} ${e.t} ${JSON.stringify(e)}${t ? ' : ' + nameOf(t) : ''}`);
  }
  if (S.tick % every === 0) {
    console.log(`\n-- tick ${S.tick} (${(S.tick / 30) | 0} s) ${S.phase} --`);
    for (const l of said) console.log('   ' + l);
    said.length = 0;
    console.log(board(S));
    const shelf = S.shelf.map((id) => (id ? nameOf(S.things[id]) : '_')).join(' | ');
    console.log('   shelf: ' + shelf + (S.tools.shelf.sat.length ? '   (sat on)' : ''));
    if (S.guests.length) console.log('   guests: ' + S.guests.map((id) => nameOf(S.things[id])).join(', '));
  }
}
console.log('\nstats', JSON.stringify(S.stats));
