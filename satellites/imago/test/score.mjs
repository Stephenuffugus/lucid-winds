// node test/score.mjs : what sounds, decided in node. No Web Audio, waits only in simulation ticks.
import { newWorld, step, cellOf } from '../src/sim/index.js';
import { newThing } from '../src/sim/world.js';
import { restAt } from '../src/sim/place.js';
import { motifOf, plan, MODE, ROOT, MELODIC, MAX_MELODIC, knockHits, choirNotes, choirVoice, lampHum, handOrder, MAX_HANDS, bells, echoKnock, lightBecoming, TICK_MS, CHOIR_CAP } from '../src/audio/score.js';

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

// ---- second pass: night two and after ----
t('the Moth Choir sings one voice per Egg: D A F E, then D A F, D A, D, nothing', () => {
  const want = [[], [62], [62, 69], [62, 69, 65], [62, 69, 65, 76]];
  for (let n = 0; n <= 4; n++) ok(JSON.stringify(choirNotes(n)) === JSON.stringify(want[n]), n + ': ' + JSON.stringify(choirNotes(n)));
  ok(choirNotes(4).every(inMode), 'the chord is in D dorian');
});
t('in the dark the choir is thin and out of tune; in light it opens, in tune and louder; several choirs share a capped level', () => {
  const d = choirVoice({ solid: false, stack: [1, 1, 1, 1], x: 0 }, 1), l = choirVoice({ solid: true, stack: [1, 1, 1, 1], x: 6 }, 1);
  console.log('     dark ' + JSON.stringify(d) + '\n     lit  ' + JSON.stringify(l));
  ok(l.gain >= 2.5 * d.gain && l.vowel === 1 && d.vowel === 0 && d.detune > 10 && l.detune === 0 && d.breath > l.breath, 'dark vs lit');
  ok(d.pan < -0.7 && l.pan > 0.7, 'panned by column');
  for (const k of [1, 2, 3, 6, 12]) { const v = choirVoice({ solid: true, stack: [1, 1, 1, 1], x: 3 }, k); ok(k * v.gain <= CHOIR_CAP * 0.05 + 1e-9, k + ' choirs: summed ' + (k * v.gain)); }
});
t('the lamp hums A3 (a fifth over the D drone), a Bent lamp 30 cents flat, and not when off the board or sat on', () => {
  ok(lampHum({ lamp: { cell: 12, bent: false }, tools: { lamp: { sat: [] } } }).note === 57, 'A3');
  ok(Math.abs(lampHum({ lamp: { cell: 12, bent: true }, tools: { lamp: { sat: [] } } }).note - 56.7) < 1e-9, 'flat');
  ok(!lampHum({ lamp: { cell: -1 }, tools: { lamp: { sat: [] } } }).on && !lampHum({ lamp: { cell: 3 }, tools: { lamp: { sat: [9] } } }).on, 'off');
  const r = plan([{ t: 'lamp', cell: 3, bent: false }], quiet(1), 10, null);
  ok(r.orders.some((o) => o.voice === 'click'), 'setting it down clicks');
});
t('a hand\'s swell lasts exactly the ticks until the fall; past two at once, later hands join the newest swell', () => {
  let mem = { notes: {} };
  const S = quiet(1);
  let r = plan([{ t: 'hand', cell: 3, roof: false, at: 160, rehearsal: false }], S, 100, mem); mem = r.mem;
  const s1 = r.orders.find((o) => o.voice === 'swell');
  ok(s1 && s1.ticks === 60 && Math.abs(s1.dur - 60 * TICK_MS / 1000) < 1e-9 && !s1.airy, 'first swell ' + JSON.stringify(s1));
  r = plan([{ t: 'hand', cell: 4, roof: false, at: 170, rehearsal: false }, { t: 'hand', cell: 5, roof: false, at: 175, rehearsal: false }, { t: 'hand', cell: 6, roof: false, at: 172, rehearsal: false }], S, 110, mem); mem = r.mem;
  const sw = r.orders.filter((o) => o.voice === 'swell'), jn = r.orders.filter((o) => o.voice === 'swellJoin');
  console.log('     a storm of four hands: ' + (sw.length + 1) + ' swells, ' + jn.length + ' join(s) ' + JSON.stringify(jn));
  ok(sw.length === 1 && jn.length === 1 && jn[0].ticks === 65, 'third hand joins and stretches to its fall; the fourth (earlier fall) is already covered');
  let most = 0; mem = { notes: {} };
  for (let k = 0; k < 40; k++) { r = plan([{ t: 'hand', cell: k, at: 200 + k * 3 + 60, rehearsal: false }], S, 200 + k * 3, mem); mem = r.mem; most = Math.max(most, mem.hands.length); }
  ok(most <= MAX_HANDS, 'a potato storm keeps ' + most + ' swells');
  const re = plan([{ t: 'hand', cell: 3, at: 160, rehearsal: true }], S, 100, null).orders[0];
  ok(re.airy && re.gain < s1.gain, 'a rehearsal is airy and softer');
});
t('a real hand ends on the fall with the thrown Thing\'s own knock, an octave lower, dull and slowed', () => {
  const S = quiet(4); const f = newThing(S, 'Fish'); restAt(S, f, 10, true);
  const r = plan([{ t: 'echo', id: f.id, of: 1, cell: 10 }], S, 500, null);
  const m = motifOf(f), e = r.orders.filter((o) => o.dull);
  ok(e.length === m.length && e.every((o, i) => o.voice === 'fish' && o.note === m[i].note - 12 && Math.abs(o.at - m[i].at * 1.5) < 1e-9), JSON.stringify(e));
  ok(JSON.stringify(echoKnock(f)) === JSON.stringify(e), 'echoKnock');
});
t('light\'s becomings each have their own sound', () => {
  const kinds = [
    [{ contact: 'Light', from: 'Tuber', to: 'Tuber', variant: 'Watcher' }, 'pluck', 5],
    [{ contact: 'Light', from: 'Fish', to: 'Lantern Fish', fixture: true }, 'glide', 1],
    [{ contact: 'Light', from: 'Bone', to: 'Chalk Line', fixture: true }, 'scratch', 1],
    [{ contact: 'Light', from: 'Egg', to: 'Walker' }, 'egg', 2]];
  for (const [e, v, n] of kinds) { const o = lightBecoming(e); ok(o.length === n && o.every((x) => x.voice === v), e.to + ': ' + JSON.stringify(o)); }
  const w = lightBecoming(kinds[0][0]); ok(w.every((x, i) => !i || (x.note > w[i - 1].note && x.at > w[i - 1].at)), 'the Watcher\'s plucks go up');
  const S = quiet(1); const wk = newThing(S, 'Walker'); S.shadows.push({ of: wk.id, x: 1, z: 1, until: 999 });
  const r = plan([{ t: 'walk', id: wk.id }], S, 50, null).orders.filter((o) => o.voice === 'walker');
  ok(r.length === 2 && r[0].note - r[1].note === 12, 'the Shadow Twin doubles the Walker an octave below');
});
t('the night turns: as many bell strokes as the night\'s number; an emptied Moth Choir resolves with one glass note', () => {
  for (const n of [2, 3, 7]) { const o = plan([{ t: 'night', n }], quiet(1), 0, null).orders.filter((x) => x.voice === 'bell'); ok(o.length === n && o.every((x, i) => !i || x.at > o[i - 1].at), n + ': ' + o.length); }
  const S = quiet(1); S.visitors[9] = { id: 9, kind: 'moths' };
  const o = plan([{ t: 'husk', visitor: 9 }], S, 10, null).orders;
  ok(o.filter((x) => x.voice === 'glass').length === 1 && o.some((x) => x.voice === 'chord'), JSON.stringify(o.map((x) => x.voice)));
});
t('a real three-night run: hands peak on their falls (in ticks), never more than two swells at once', () => {
  const R = newWorld(1); let mem = { notes: {} }, hands = 0, joins = 0, most = 0, ends = new Map(), falls = 0, onFall = 0;
  for (let night = 1; night <= 3; night++) {
    for (let i = 0; i < 7300 && !R.over; i++) {
      const c = []; if (night < 3 && i % 300 === 0 && i > 100 && i < (night === 1 ? 6000 : 3000)) c.push({ k: 'throw', from: 'sack', cell: (i / 300 * 5) % 56 }); if (night >= 2 && i === 200) c.push({ k: 'lamp', cell: 24 });
      step(R, c); const r = plan(R.events, R, R.tick, mem); mem = r.mem;
      for (const o of r.orders) { if (o.voice === 'swell') { hands++; ends.set(o.key, R.tick + o.ticks); } if (o.voice === 'swellJoin') { joins++; ends.set(o.key, R.tick + o.ticks); } }
      for (const e of R.events) if (e.t === 'echo') { falls++; if ([...ends.values()].includes(R.tick)) onFall++; }
      most = Math.max(most, mem.hands.length);
    }
    if (night < 3) step(R, [{ k: 'next' }]);
  }
  console.log('     swells ' + hands + ', joins ' + joins + ', echoes fell ' + falls + ', of them on a swell\'s peak tick ' + onFall + ', most at once ' + most);
  ok(hands > 0 && most <= MAX_HANDS, 'hands heard and capped');
  ok(falls > 0 && onFall === falls, 'every fall lands on a swell\'s peak tick (' + onFall + ' of ' + falls + ')');
});
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
