// node test/score.mjs : what sounds, decided in node. No Web Audio, waits only in simulation ticks.
import { newWorld, step, cellOf } from '../src/sim/index.js';
import { newThing } from '../src/sim/world.js';
import { restAt } from '../src/sim/place.js';
import { motifOf, plan, MODE, ROOT, MELODIC, MAX_MELODIC, knockHits } from '../src/audio/score.js';

let pass = 0, fail = 0;
function t(name, fn) { try { fn(); pass++; console.log('ok   ' + name); } catch (e) { fail++; console.log('FAIL ' + name + '\n     ' + (e && e.message)); } }
function ok(v, m) { if (!v) throw new Error(m || 'not true'); }
const inMode = (m) => MODE.indexOf((((m - ROOT) % 12) + 12) % 12) >= 0;
const quiet = (seed = 1) => { const S = newWorld(seed); S.schedule = []; return S; };

t('the same Thing always has the same motif, through every form', () => {
  const S = quiet(3); const a = newThing(S, 'Fish');
  const m1 = JSON.stringify(motifOf(a));
  const b = JSON.parse(JSON.stringify(a)); b.fam = 'Walker'; b.variant = 'Chair'; b.traits = ['Legged']; b.gen = 4;
  ok(m1 === JSON.stringify(motifOf(a)) && m1 === JSON.stringify(motifOf(b)), 'motif changed');
  ok(motifOf(a).length === a.knock.length, 'one note per beat of the knock');
  ok(motifOf(a).every((n, i) => n.long === (a.knock[i] === 'L') && inMode(n.note)), 'long and short follow the knock, notes in the mode');
});
t('two different Things almost always differ', () => {
  const S = quiet(7); const ms = [];
  for (let i = 0; i < 200; i++) ms.push(JSON.stringify(motifOf(newThing(S, 'Tuber')).map((n) => [n.note, n.long])));
  let same = 0, pairs = 0;
  for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) { pairs++; if (ms[i] === ms[j]) same++; }
  console.log('     ' + same + ' identical pairs of ' + pairs + ' (' + (100 * same / pairs).toFixed(2) + '%), ' + new Set(ms).size + ' distinct motifs of 200');
  ok(same / pairs < 0.02, 'too many identical motifs');
});
t('Soil then Time on one Thing plays two different notes of the mode', () => {
  const S = quiet(1); const f = newThing(S, 'Fish'); restAt(S, f, cellOf(3, 3), true);
  let mem = { notes: {} }; const heard = [];
  for (let i = 0; i < 2000 && heard.length < 2; i++) {
    step(S, []);
    const bec = S.events.filter((e) => e.t === 'become' && e.id === f.id);
    const r = plan(S.events, S, S.tick, mem); mem = r.mem;
    for (const e of bec) { const o = r.orders.find((o) => MELODIC.indexOf(o.voice) >= 0); heard.push([e.contact, e.to, o && o.voice, o && o.note]); }
  }
  console.log('     ' + JSON.stringify(heard));
  ok(heard.length === 2 && heard[0][0] === 'Soil' && heard[1][0] === 'Time', 'did not see Soil then Time');
  ok(heard[0][3] !== heard[1][3] && inMode(heard[0][3]) && inMode(heard[1][3]), 'notes not two different notes of the mode');
});
t('never more than six melodic orders in a tick (a crowded dawn, a busy night)', () => {
  const S = quiet(2);
  for (let i = 0; i < 30; i++) { const th = newThing(S, ['Fish', 'Egg', 'Bone', 'Plant', 'Tuber', 'Walker'][i % 6]); restAt(S, th, i, true); }
  let mem = { notes: {} }, most = 0;
  const big = []; for (let i = 1; i <= 30; i++) big.push({ t: 'become', id: i, from: 'Fish', to: ['Fish', 'Egg', 'Bone', 'Plant', 'Tuber', 'Walker'][i % 6], contact: ['Soil', 'Time', 'Water'][i % 3] });
  big.push({ t: 'home', id: 3, slot: 0 }, { t: 'home', id: 4, slot: 1 }, { t: 'dawn' });
  const r0 = plan(big, S, 100, mem); most = r0.orders.filter((o) => MELODIC.indexOf(o.voice) >= 0).length;
  const R = newWorld(5);
  for (let i = 0; i < 7200 && !R.over; i++) { step(R, i % 40 === 0 && i > 600 ? [{ k: 'throw', from: 'sack', cell: (i / 40) % 56 }] : i === 1500 ? [{ k: 'latch', open: true }] : []); const r = plan(R.events, R, R.tick, mem); mem = r.mem; most = Math.max(most, r.orders.filter((o) => MELODIC.indexOf(o.voice) >= 0).length); }
  console.log('     most melodic orders in one tick: ' + most);
  ok(most <= MAX_MELODIC, 'more than six');
});
t('plan never changes its inputs', () => {
  const R = newWorld(9); let mem = { notes: {} }; let checked = 0;
  for (let i = 0; i < 3000; i++) {
    step(R, i % 50 === 0 && i > 600 ? [{ k: 'throw', from: 'sack', cell: (i / 50) % 56 }] : i === 1500 ? [{ k: 'latch', open: true }] : []);
    const before = JSON.stringify([R.events, R, mem]);
    const r = plan(R.events, R, R.tick, mem);
    ok(JSON.stringify([R.events, R, mem]) === before, 'inputs changed at tick ' + R.tick);
    if (r.orders.length) checked++;
    mem = r.mem;
  }
  ok(checked > 5, 'too few ticks with sound to say anything (' + checked + ')');
});
t('the knock taps fall on the picture\'s beats', () => {
  ok(JSON.stringify(knockHits('LSL')) === JSON.stringify([95, 485, 775]), JSON.stringify(knockHits('LSL')));
});
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
