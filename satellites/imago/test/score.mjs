// node test/score.mjs : what sounds, decided in node. No Web Audio, waits only in simulation ticks.
import { newWorld, step, cellOf } from '../src/sim/index.js';
import { newThing } from '../src/sim/world.js';
import { restAt } from '../src/sim/place.js';
import { motifOf, plan, MODE, ROOT, MELODIC, MAX_MELODIC, knockHits, choirNotes, choirVoice, lampHum, handOrder, MAX_HANDS, bells, echoKnock, lightBecoming, TICK_MS, CHOIR_CAP, HOME, midiOf, homeNote, fingerOrders, pressBecoming, waterBecoming, suns, MAX_SUNS, breaths, MAX_BREATHS, twinPhrase, twinArrive, mirrorDeg, twinDrone, reachOrders, letGoOrders, captives, droneLevel, rainBed, RAIN, tideVoice, TIDE, panOf } from '../src/audio/score.js';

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

// ---- third pass: nights three and four ----
const night3 = (seed = 1) => { const S = quiet(seed); S.night = 4; S.tick = 700; return S; };
const pressOn = (S, fam, cell) => { const th = newThing(S, fam); restAt(S, th, cell, true); S.finger.readyAt = 0; step(S, [{ k: 'press', cell }]); return th; };
t('the finger: a padded thump falling a fourth at once, then a creak on the pressed family\'s note; a press that changes nothing is the thump alone, drier', () => {
  for (const [fam, cell] of [['Tuber', 29], ['Egg', 31], ['Bone', 10], ['Fish', 50]]) {
    const S = night3(); const th = pressOn(S, fam, cell);
    const r = plan(S.events, S, S.tick, null).orders, th0 = r.find((o) => o.voice === 'thump'), cr = r.find((o) => o.voice === 'creak');
    ok(S.events.some((e) => e.t === 'press' && e.changed), fam + ': the press changed it');
    ok(th0 && th0.at === 0 && th0.note - th0.to === 5 && !th0.dry, fam + ': thump ' + JSON.stringify(th0));
    ok(cr && cr.note === midiOf(HOME[fam]) && cr.at > 0 && cr.at < 0.2, fam + ': creak ' + JSON.stringify(cr));
  }
  const dry = fingerOrders({ cell: 3, changed: false }, 'Plant'), wet = fingerOrders({ cell: 3, changed: true }, 'Plant');
  ok(dry.length === 1 && dry[0].dry && dry[0].gain < wet[0].gain && dry[0].dur < wet[0].dur, 'a press that changes nothing: the thump alone, drier');
});
t('the finger ready again after its 60 ticks: one very quiet knuckle tap, once', () => {
  const S = night3(); pressOn(S, 'Tuber', 29);
  let r = plan(S.events, S, S.tick, null), mem = r.mem, taps = [];
  for (let i = 0; i < 80; i++) { step(S, []); r = plan(S.events, S, S.tick, mem); mem = r.mem; for (const o of r.orders) if (o.voice === 'knuckle') taps.push([S.tick, o.gain]); }
  ok(taps.length === 1 && taps[0][0] === S.finger.readyAt && taps[0][1] <= 0.04, JSON.stringify(taps) + ' ready at ' + S.finger.readyAt);
});
t('Press\'s six becomings each sound their own and end on the new Thing\'s home note', () => {
  const rows = [[{ from: 'Walker', to: 'Egg', contact: 'Press' }, 'Egg', 'round'], [{ from: 'Egg', to: 'Yolk Sun', fixture: true, contact: 'Press' }, 'Egg', 'sun'],
    [{ from: 'Bone', to: 'Salt', fixture: true, contact: 'Press' }, 'Bone', 'grain'], [{ from: 'Plant', to: 'Welcome Tongue', fixture: true, contact: 'Press' }, 'Plant', 'pop'],
    [{ from: 'Tuber', to: 'The Apology', fixture: true, contact: 'Press' }, 'Tuber', 'sigh'], [{ from: 'Fish', to: 'Egg', contact: 'Press' }, 'Egg', 'small']];
  const seen = new Set();
  for (const [e, fam, last] of rows) {
    const o = pressBecoming(Object.assign({ id: 999 }, e), null, 0), end = o.reduce((a, b) => (b.at >= a.at ? b : a));
    seen.add(o.map((x) => x.voice).join());
    ok(o.length && end.note === homeNote(fam) && end.voice === last, e.to + ': ' + JSON.stringify(o.map((x) => [x.voice, x.note, x.at])));
  }
  ok(seen.size === 6, 'six different figures');
  const salt = pressBecoming({ id: 1, from: 'Bone', to: 'Salt', contact: 'Press', cell: 10 }, null, 0); ok(salt.length === 5, 'five grains');
  const ap = pressBecoming({ id: 1, from: 'Tuber', to: 'The Apology', contact: 'Press' }, null, 0);
  ok(ap.length === 4 && ap[0].note - ap[1].note === 3 && ap[2].note - ap[3].note === 3 && ap[2].gain < ap[0].gain, 'The Apology: a falling minor third twice, the second quieter');
  const ex = pressBecoming({ id: 1, from: 'Fish', to: 'Egg', contact: 'Press' }, null, 0);
  ok(ex.length === 3 && ex[0].pan < 0 && ex[1].pan === 0 && ex[2].pan > 0 && ex[1].note > ex[0].note && ex[2].note > ex[1].note, 'the Excuses: three steps up, left middle right');
  // in a real press, the Thing's memory note becomes the new home so the next contact steps from there
  const S = night3(); const th = pressOn(S, 'Egg', 31); const r = plan(S.events, S, S.tick, null);
  ok(r.mem.notes[th.id] === HOME.Egg, 'memory note ' + r.mem.notes[th.id]);
});
t('Yolk Suns hum while they shine, two at most', () => {
  const S = night3(); for (let i = 0; i < 4; i++) pressOn(S, 'Egg', 7 * (i + 1) + 1);
  const n = S.thingIds.filter((id) => S.things[id].fix && S.things[id].fix.effect === 'sun').length;
  ok(n === 4 && suns(S).length === MAX_SUNS && MAX_SUNS === 2, n + ' suns, ' + suns(S).length + ' sounding');
  ok(suns(S).every((x) => x.notes[1] - x.notes[0] === 4 && x.gain <= 0.01), 'a faint major third');
});
t('the Twins: the right twin plays the left twin\'s phrase upside down around D4, a beat later; their drone is a fifth that beats while both are whole', () => {
  const S = quiet(1); S.visitors[20] = { id: 20, twin: 21, x: 2 * 65536 + 32768, state: 'walk', heldUntil: 0 }; S.visitors[21] = { id: 21, twin: 20, x: 4 * 65536 + 32768, state: 'walk', heldUntil: 0 };
  const L = twinArrive(S.visitors[20], S, 150), R = twinArrive(S.visitors[21], S, 150), ph = twinPhrase(20);
  ok(L.every((o, i) => o.note === midiOf(ph[i])) && R.every((o, i) => o.note === midiOf(mirrorDeg(ph[i]))), 'phrase and mirror ' + JSON.stringify([L.map((o) => o.note), R.map((o) => o.note)]));
  ok(Math.abs(R[0].at - L[0].at - 0.6) < 1e-9 && L[0].pan < 0 && R[0].pan > 0, 'a beat apart, left and right');
  ok(L.every((o, i) => Math.round((o.note + R[i].note) / 2) === 62 || o.note + R[i].note === 124 || inMode(R[i].note)), 'mirrored round D4');
  const dl = twinDrone(S.visitors[20], S), dr = twinDrone(S.visitors[21], S);
  ok(dr.note - dl.note === 7 && dr.beat > 0, 'a bare fifth, beating ' + JSON.stringify([dl, dr]));
  S.visitors[20].state = 'husk'; ok(twinDrone(S.visitors[21], S).beat === 0, 'in tune once one half is emptied');
  const rc = reachOrders(S.visitors[20], false), an = reachOrders(S.visitors[21], true), lg = letGoOrders(S.visitors[20]);
  ok(rc[0].voice === 'intake' && rc[2].note > rc[1].note, 'reach: intake and a rising pair');
  ok(an[1].note === midiOf(-ph[0]) && an[2].note < an[1].note, 'the answer: the pair mirrored');
  ok(lg[0].note > lg[1].note && lg[1].note === rc[1].note, 'let go: the pair falling');
});
t('a real reach and its answer within 30 ticks; reachNone is the intake alone; a captive hums its family note; a held visitor\'s drone at half', () => {
  const S = quiet(1); S.visitors[20] = { id: 20, twin: 21, x: 1 * 65536, state: 'walk', heldUntil: 0, kind: 'twins', captive: 0 }; S.visitors[21] = { id: 21, twin: 20, x: 5 * 65536, state: 'walk', heldUntil: 0, kind: 'twins', captive: 0 };
  S.visitorIds = [20, 21];
  let r = plan([{ t: 'reach', visitor: 20, id: 5, cell: 3 }], S, 100, null);
  const a = r.orders.filter((o) => o.voice === 'twin');
  r = plan([{ t: 'reach', visitor: 21, id: 6, cell: 4 }], S, 120, r.mem);
  const b = r.orders.filter((o) => o.voice === 'twin');
  ok(a[1].note > a[0].note && b[0].note === midiOf(mirrorDeg(twinPhrase(20)[0])) && b[1].note < b[0].note, 'answered mirrored ' + JSON.stringify([a.map((o) => o.note), b.map((o) => o.note)]));
  r = plan([{ t: 'reach', visitor: 20, id: 7, cell: 4 }], S, 400, r.mem);
  ok(r.orders.filter((o) => o.voice === 'twin')[1].note > r.orders.filter((o) => o.voice === 'twin')[0].note, 'past 30 ticks it is not an answer');
  const n = plan([{ t: 'reachNone', visitor: 20 }], S, 500, null).orders;
  ok(n.length === 1 && n[0].voice === 'intake', 'reachNone: ' + JSON.stringify(n.map((o) => o.voice)));
  const f = newThing(S, 'Bone'); S.visitors[20].captive = f.id;
  ok(captives(S).length === 1 && captives(S)[0].note === midiOf(HOME.Bone) - 12, 'captive hum');
  ok(droneLevel({ heldUntil: 200 }, 150) === 0.5 && droneLevel({ heldUntil: 200 }, 200) === 1, 'held at half until it lets go');
  const w = plan([{ t: 'arch', id: 3, arch: 20, from: 15, to: 19 }], S, 10, null).orders[0];
  ok(w.voice === 'whoosh' && w.pan < 0 && w.to > 0, 'the arch crosses from the column it left to the one it lands in');
});
t('the glass: a pour glides, rain is one bed while it falls (two rains never double it), gone at rainEnd; full again one quiet ting', () => {
  const S = night3(); S.night = 4; S.tools.glass.sat = []; S.glass.readyAt = 0;
  ok(rainBed(S).on === false, 'no rain before');
  step(S, [{ k: 'pour', cell: 24 }]);
  let r = plan(S.events, S, S.tick, null), mem = r.mem;
  ok(r.orders.some((o) => o.voice === 'pour'), 'pour glides');
  const one = rainBed(S); ok(one.on && one.gain === RAIN.gain && one.n === 1, 'raining ' + JSON.stringify(one));
  S.rains.push({ cell: 27, cells: [27], at: S.tick - 1, until: S.tick + 50, fish: 0 });
  const two = rainBed(S); ok(two.n === 2 && two.gain === one.gain && two.pan > one.pan, 'two rains: same level, pan between ' + JSON.stringify(two));
  S.rains.pop();
  let ended = -1, ting = [];
  for (let i = 0; i < 260; i++) { step(S, []); r = plan(S.events, S, S.tick, mem); mem = r.mem; if (S.events.some((e) => e.t === 'rainEnd')) ended = S.tick; if (ended > 0 && ended === S.tick) ok(!rainBed(S).on, 'off at rainEnd'); for (const o of r.orders) if (o.voice === 'glass') ting.push([S.tick, o.gain]); }
  ok(ended > 0 && ting.length === 1 && ting[0][0] === S.glass.readyAt && ting[0][1] <= 0.03, 'rain ended at ' + ended + ', ting ' + JSON.stringify(ting) + ' ready ' + S.glass.readyAt);
  const d = plan([{ t: 'drink', id: 3 }], S, 10, null).orders;
  ok(d.length === 3 && d[0].note > d[1].note && d[1].note > d[2].note && d[2].at > d[1].at, 'three swallows going down');
});
t('Water\'s six becomings each sound their own and end on the new Thing\'s home note; breaths cap at two', () => {
  const rows = [[{ from: 'Walker', to: 'Fish', variant: 'Trouser Fish' }, 'Fish'], [{ from: 'Egg', to: 'Egg', variant: 'Lifeboat Egg' }, 'Egg'],
    [{ from: 'Plant', to: 'Bloom', fixture: true }, 'Plant'], [{ from: 'Tuber', to: "Potato's Breath", fixture: true }, 'Tuber'],
    [{ from: 'Bone', to: 'Coral', fixture: true }, 'Bone'], [{ from: 'Fish', to: 'Fish', variant: 'Fish in a Coat' }, 'Fish']];
  const seen = new Set();
  for (const [e, fam] of rows) {
    const o = waterBecoming(Object.assign({ id: 9, contact: 'Water' }, e), null), end = o.reduce((a, b) => (b.at >= a.at ? b : a));
    seen.add(o.map((x) => x.voice).join()); ok(o.length && end.note === homeNote(fam), (e.variant || e.to) + ': ' + JSON.stringify(o.map((x) => [x.voice, x.note, x.at])));
  }
  ok(seen.size === 6, 'six different figures');
  const S = quiet(1); for (let i = 0; i < 3; i++) { const th = newThing(S, 'Tuber'); restAt(S, th, 8 + i * 2, true); th.fix = { effect: 'breath', cells: [th.cell] }; }
  ok(breaths(S).length === MAX_BREATHS && MAX_BREATHS === 2, 'breaths ' + breaths(S).length);
  const g = [1, 2, 3].map((n) => plan([{ t: 'coralGrow', id: 1, cell: 10, n }], S, 5, null).orders[0].note);
  ok(g[1] > g[0] && g[2] > g[1], 'coral grows a step higher each cell ' + g);
  const u = plan([{ t: 'uncoat', id: 1, fish: 7, cell: 10 }], S, 5, null).orders.map((o) => o.voice);
  ok(u.join() === 'rustle,fish', 'uncoat: the rustle and a fish voice ' + u);
});
t('The Tide: a wash every four seconds with the notes of what it carries; emptied, a pond', () => {
  const S = quiet(1); const v = { id: 30, stack: [], x: 3 * 65536 + 32768, kind: 'tide', state: 'walk' };
  for (const f of ['Fish', 'Fish', 'Fish', 'Bone']) v.stack.push(newThing(S, f).id);
  S.visitors[30] = v; S.visitorIds.push(30);
  const tv = tideVoice(v, S);
  ok(JSON.stringify(tv.notes) === JSON.stringify([homeNote('Fish'), homeNote('Bone')]) && tv.period === 4 && tv.noteGain < tv.gain && tv.pan === 0, JSON.stringify(tv));
  v.stack.shift(); v.stack.shift(); v.stack.shift(); ok(JSON.stringify(tideVoice(v, S).notes) === JSON.stringify([homeNote('Bone')]), 'the three Fish laid: their note goes');
  const a = plan([{ t: 'arrive', visitor: 30, col: 3 }], S, 5, null).orders;
  ok(a.length === 1 && a[0].voice === 'tide', 'arrives as water ' + JSON.stringify(a));
  const h = plan([{ t: 'husk', visitor: 30 }], S, 5, null).orders;
  ok(h.length === 1 && h[0].voice === 'pond', 'emptied: a pond ' + JSON.stringify(h));
});
t('nights three and four ring three and four bells; panning reads fixed-point x', () => {
  for (const n of [3, 4]) { const o = plan([{ t: 'night', n }], quiet(1), 0, null).orders.filter((x) => x.voice === 'bell'); ok(o.length === n && o.map((x) => x.note).join() === [50, 57, 50, 57].slice(0, n).join(), n + ': ' + o.map((x) => x.note)); }
  ok(panOf(32768) === -0.8 && panOf(3 * 65536 + 32768) === 0 && panOf(6) === 0.8, 'pan');
});
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
