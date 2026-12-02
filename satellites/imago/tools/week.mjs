// node tools/week.mjs [seeds=3] : the bots across three nights (M4). Each night's own numbers, and what the sky did on night 3.
// On night 2 and 3 every throwing bot also uses the lamp: it puts it on the cell of the nearest Moth Choir (so it is solid
// there) and throws at the roof whenever anything sits on any tool.
import { newWorld, step, check, cellAt, FLIGHT } from '../src/sim/index.js';
import { BOTS } from './bots.mjs';

const walking = (S) => S.visitorIds.map((id) => S.visitors[id]).filter((v) => v.state === 'walk');
const anySat = (S) => Object.keys(S.tools).some((k) => S.tools[k].sat.length);
export function withLamp(policy) {
  return (S, mem) => {
    if (anySat(S)) return [{ k: 'throw', from: 'sack', roof: true }];
    const out = [];
    const m = walking(S).filter((v) => v.kind === 'moths' && v.stack.length).sort((a, b) => a.z - b.z)[0];
    if (S.night >= 2 && m && S.tick % 15 === 0) { const c = cellAt(m.x, Math.max(0, m.z - m.speed * FLIGHT)); if (S.lamp.cell !== c) out.push({ k: 'lamp', cell: c }); }
    return out.concat(policy(S, mem));
  };
}
const PLAN = {
  Spammer: [BOTS.Spammer, BOTS.Spammer, BOTS.Spammer],
  Gardener: [BOTS.Gardener, BOTS.Gardener, BOTS.Gardener],
  'Gardener, spams night 2': [BOTS.Gardener, BOTS.Spammer, BOTS.Gardener],
  Newcomer: [BOTS.Newcomer, BOTS.Newcomer, BOTS.Newcomer],
  Sleeper: [BOTS.Sleeper, BOTS.Sleeper, BOTS.Sleeper],
};
export function week(name, seed) {
  const S = newWorld(seed);
  const rows = [];
  for (let n = 1; n <= 3; n++) {
    if (n > 1) step(S, [{ k: 'next' }]);
    const pol = name === 'Sleeper' ? PLAN[name][n - 1] : withLamp(PLAN[name][n - 1]);
    const mem = { hit: {} };
    const s0 = Object.assign({}, S.stats);
    const r = { night: n, echoes: 0, held: 0, echoLays: 0, hands: 0, peak: 0 };
    while (!S.over) {
      const cmds = pol(S, mem).filter(Boolean).filter((c) => check(S, c));
      step(S, cmds);
      for (const e of S.events) {
        if (e.t === 'echo') r.echoes++; if (e.t === 'echoHeld') r.held++; if (e.t === 'hand') r.hands++;
        if (e.t === 'lay' && S.things[e.by] && S.things[e.by].echoOf) r.echoLays++;
      }
      let act = 0; for (const id of S.thingIds) { const o = S.things[id].owner.k; if (o === 'world' || o === 'flight') act++; } if (act > r.peak) r.peak = act;
    }
    for (const k of ['throws', 'lays', 'homecomings', 'emptied', 'sat', 'evicted']) r[k] = S.stats[k] - s0[k];
    r.visitors = S.visitorIds.filter((v) => S.visitors[v].born !== undefined).length;
    r.shelf = S.shelf.filter(Boolean).length; r.slots = S.shelf.length; r.guests = S.guests.length; r.bentLamp = S.lamp.bent ? 1 : 0;
    r.drafted = S.sky.length;
    rows.push(r);
  }
  return rows;
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const N = +(process.argv[2] || 3);
  console.log('| Bot | night | throws (counted for tomorrow) | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (held at 64) | lays by echoes | most Things on the plain |');
  console.log('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const name of Object.keys(PLAN)) {
    const all = []; for (let seed = 1; seed <= N; seed++) all.push(week(name, seed));
    for (let n = 0; n < 3; n++) {
      const avg = (k) => (all.reduce((a, w) => a + w[n][k], 0) / N).toFixed(1).replace(/\.0$/, '');
      console.log(`| ${name} | ${n + 1} | ${avg('throws')} (${avg('drafted')}) | ${avg('emptied')} | ${avg('sat')} | ${avg('homecomings')} | ${avg('shelf')} of ${avg('slots')} | ${avg('guests')} | ${n === 2 ? avg('echoes') + ' (' + avg('held') + ')' : '-'} | ${n === 2 ? avg('echoLays') : '-'} | ${avg('peak')} |`);
    }
  }
}
