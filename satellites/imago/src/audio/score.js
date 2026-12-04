// What sounds, and when. Pure: no Web Audio, no clock, no page. Runs in node (test/score.mjs).
// The sound never changes the game: plan() reads the tick's events and the state and returns plain orders.
//
// The Kitchen's mode is D dorian (D E F G A B C). Minor enough for a night in a strange house, but the raised sixth (B) keeps
// it from turning sad: a chain that climbs through it sounds hopeful, which suits "nothing dies, only changes".
// Notes are scale DEGREES counted from D4 (degree 0 = MIDI 62); degree 7 is D5, degree -7 is D3.
export const MODE = [0, 2, 3, 5, 7, 9, 10];
export const ROOT = 62;
// each family's home note, chosen so the six voices sit in different registers
export const HOME = { Tuber: -7, Fish: 4, Plant: 2, Walker: 0, Egg: 7, Bone: 3 };
// each contact is an interval (in steps of the mode) above the Thing's current note
export const STEP = { Soil: 2, Water: 1, Light: 4, Wind: 3, Time: 1, Press: -1 };
export const VOICE = { Tuber: 'tuber', Fish: 'fish', Plant: 'plant', Walker: 'walker', Egg: 'egg', Bone: 'bone' };
export const MELODIC = ['tuber', 'fish', 'plant', 'walker', 'egg', 'bone', 'tap', 'motif'];
export const MAX_MELODIC = 6;
// the knock rhythm, shared with the picture (draw.js knockLean, window3d.js knock): L 380 ms, S 180 ms, 60 ms between,
// one cycle every 3600 ms shifted by id * 977 ms. The tap sounds at the top of each lean (a quarter into the beat).
export const KNOCK = { L: 380, S: 180, GAP: 60, CYCLE: 3600, SHIFT: 977, HIT: 0.25 };
export const TICK_MS = 1000 / 30;
export const NEAR_MS = 60;

export function midiOf(deg) {
  const o = Math.floor(deg / 7), d = deg - o * 7;
  return ROOT + 12 * o + MODE[d];
}
export const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
// keep a chain inside about an octave and a half above its family's home: past that it folds down an octave
export function stepFrom(deg, contact, fam) {
  const home = HOME[fam] !== undefined ? HOME[fam] : 0;
  let d = deg + (STEP[contact] || 0);
  while (d > home + 10) d -= 7;
  while (d < home - 3) d += 7;
  return d;
}
function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }

// A Thing's knock: one note per beat of thing.knock (L long, S short), pitches from a hash of its id. Same Thing, same motif,
// through every form (it reads only id and knock, which never change).
export function motifOf(thing) {
  const k = thing && thing.knock ? thing.knock : 'LSS';
  const h = fnv('motif:' + thing.id + ':' + k);
  const out = [];
  let deg = h % 5, at = 0;
  for (let i = 0; i < k.length; i++) {
    const long = k[i] === 'L';
    out.push({ note: midiOf(deg), deg, long, at: at / 1000, dur: (long ? KNOCK.L : KNOCK.S) / 1000 });
    at += (long ? KNOCK.L : KNOCK.S) + KNOCK.GAP;
    const s = (h >>> (3 + 3 * i)) & 7; // -2..+3 steps, never the same note twice running
    deg += [-2, -1, 1, 2, 3, 1, -1, 2][s];
    if (deg < -2) deg += 4; if (deg > 9) deg -= 5;
  }
  return out;
}
// where the taps of a guest's knock fall inside one picture cycle (ms after the cycle start), on the top of each lean
export function knockHits(knock) {
  const out = []; let t = 0;
  for (const c of (knock || 'LSS')) { const d = c === 'L' ? KNOCK.L : KNOCK.S; out.push(t + d * KNOCK.HIT); t += d + KNOCK.GAP; }
  return out;
}

// tempo follows pressure: each visitor walking on the plain makes the grid a little quicker
export function subMs(S) {
  let walking = 0;
  if (S && S.visitorIds) for (const id of S.visitorIds) { const v = S.visitors[id]; if (v && v.state === 'walk') walking++; }
  const bpm = Math.min(120, 84 + 9 * walking);
  return 15000 / bpm; // a sixteenth
}
// the pitched voice waits for the next subdivision when that is within 60 ms, else it plays at once
export function snap(tick, sub) {
  const t = tick * TICK_MS, next = Math.ceil(t / sub - 1e-9) * sub, d = next - t;
  return d <= NEAR_MS ? d / 1000 : 0;
}


// ---- night two and after (second sound pass) ----
// The Moth Choir: one voice per Egg it still carries. With four it sings D A F E (a Dm9 without its seventh), and each lay takes the
// newest voice away: E, then F, then A, until only the D is left. Emptied: the chord resolves to an open D-A-D and a glass note.
export const CHOIR = [0, 4, 2, 8];
export function choirNotes(n) { return CHOIR.slice(0, Math.max(0, Math.min(4, n))).map(midiOf); }
export const CHOIR_COLS = 7;
export const CHOIR_CAP = 1.6; // the summed level of every choir never passes this many single choirs
// a choir's voice this frame: thin and out of tune in the dark, full vowels and in tune where light falls
export function choirVoice(v, count) {
  const solid = !!v.solid;
  const n = v.stack ? v.stack.length : 0;
  const share = Math.min(1, CHOIR_CAP / Math.max(1, count || 1));
  const pan = panOf(v.x || 0);
  return { notes: choirNotes(n), gain: (solid ? 0.05 : 0.016) * share, vowel: solid ? 1 : 0, breath: (solid ? 0.2 : 1) * share,
    detune: solid ? 0 : 22, pan };
}
// The Lamp hums a fifth over the night's drone (D2): A3, barely there. A Bent lamp hums 30 cents flat.
export function lampHum(S) {
  const on = !!(S && S.lamp && S.lamp.cell >= 0 && !(S.tools && S.tools.lamp && S.tools.lamp.sat && S.tools.lamp.sat.length) && !S.over);
  return { on, note: 57 - (S && S.lamp && S.lamp.bent ? 0.3 : 0), gain: 0.018 };
}
// Yesterday's hand: a swell that rises for exactly the ticks left until the fall. At most MAX_HANDS swells at once; a hand past
// that joins the newest swell, which stretches to end on the later fall (one weather, not a pile of swells).
export const MAX_HANDS = 2;
export const BELL = { gap: 1.2, deg: -7 };
export function bells(n) { const out = []; for (let i = 0; i < Math.max(0, n | 0); i++) out.push({ voice: 'bell', note: midiOf(BELL.deg + (i % 2 ? 4 : 0)), at: i * BELL.gap, dur: 3, gain: 0.14 }); return out; }
export function handOrder(e, tick, hands, seq) {
  const base = e.tick !== undefined ? e.tick : tick; // events carry the tick they happened on (the state has moved one past it)
  const ticks = Math.max(1, e.at - base), live = hands.filter((h) => h.end > base);
  const dur = ticks * TICK_MS / 1000;
  if (live.length >= MAX_HANDS) {
    const h = live[live.length - 1];
    if (e.at > h.end) { h.end = e.at; return { voice: 'swellJoin', key: h.key, at: 0, dur, ticks, gain: 0, note: 0, hands: live }; }
    return null;
  }
  const key = 'h' + seq;
  live.push({ key, end: e.at });
  return { voice: 'swell', key, at: 0, dur, ticks, gain: e.rehearsal ? 0.05 : 0.08, note: e.rehearsal ? 50 : 38, airy: !!e.rehearsal, hands: live };
}
// a real hand ends on the fall: the thrown Thing's family voice, an octave lower and dull, playing its own knock slowed by half
export function echoKnock(thing) {
  const voice = VOICE[thing.fam] || 'walker';
  return motifOf(thing).map((n) => ({ voice, note: n.note - 12, at: n.at * 1.5, dur: n.dur * 1.5, gain: n.long ? 0.22 : 0.17, dull: true }));
}
// light's becomings, each short and its own
export function lightBecoming(e, S) {
  if (e.contact !== 'Light') return [];
  if (e.to === 'Lantern Fish') return [{ voice: 'glide', note: midiOf(11), at: 0, dur: 0.9, gain: 0.12 }];
  if (e.to === 'Chalk Line') return [{ voice: 'scratch', note: 0, at: 0, dur: 0.35, gain: 0.12 }];
  if (e.from === 'Egg' && e.to === 'Walker') return [{ voice: 'egg', note: midiOf(14), at: 0, dur: 1, gain: 0.3 }, { voice: 'egg', note: midiOf(18), at: 0.09, dur: 1, gain: 0.18 }];
  if (e.to === 'Tuber' && e.variant === 'Watcher') return [0, 2, 4, 7, 9].map((d, i) => ({ voice: 'pluck', note: midiOf(d), at: i * 0.055, dur: 0.25, gain: 0.16 }));
  return [];
}



// ---- nights three and four (third sound pass) ----
// Every decision is here; sound.js only plays. Notes are MIDI; degrees count from D4 as above.
const U = 65536;
// a column (or a fixed-point x) to a pan of -0.8..0.8. Visitors and walkers carry x in 65536ths of a cell; small numbers are columns.
export function panOf(x) { const c = x > 64 ? x / U - 0.5 : x; return Math.max(-0.8, Math.min(0.8, (c - 3) / 3 * 0.8)); }
export const panCell = (cell) => panOf(cell % 7);
export const homeNote = (fam) => midiOf(HOME[fam] !== undefined ? HOME[fam] : 0);

// 1. The Finger: the heaviest thing in the game and the softest. A padded sine falling a fourth (G2 to D2), slow attack (no click);
// the ground answers 120 ms later with a creak at the pressed Thing's family note. A press that changes nothing: the thump alone, drier.
export const FINGER = { from: 43, to: 38, gain: 0.34, dryGain: 0.26, dur: 0.33, creakAt: 0.12, creakGain: 0.09, tapGain: 0.035 };
export function fingerOrders(e, fam) {
  const out = [{ voice: 'thump', note: FINGER.from, to: FINGER.to, at: 0, dur: e.changed ? FINGER.dur : FINGER.dur * 0.7, gain: e.changed ? FINGER.gain : FINGER.dryGain, dry: !e.changed, pan: panCell(e.cell) }];
  if (e.changed) out.push({ voice: 'creak', note: homeNote(fam), at: FINGER.creakAt, dur: 0.22, gain: FINGER.creakGain, pan: panCell(e.cell) });
  return out;
}

// 2. Press's six becomings. Each ends on the new Thing's home note (the last order), so a chain still plays a phrase.
export function pressBecoming(e, S, deg) {
  const t = S && S.things ? S.things[e.id] : null;
  const pan = t ? (t.mode === 'walk' ? panOf(t.x) : panCell(t.cell)) : 0;
  const P = (o) => Object.assign({ pan }, o);
  if (e.from === 'Walker' && e.to === 'Egg') { // folded: the walker's step, folding down an octave into the egg's round tone
    const h = homeNote('Egg');
    return [P({ voice: 'walker', note: midiOf(deg), at: 0, dur: 0.3, gain: 0.22 }), P({ voice: 'fold', note: h + 12, to: h, at: 0.16, dur: 0.32, gain: 0.1 }), P({ voice: 'round', note: h, at: 0.42, dur: 1.2, gain: 0.16 })];
  }
  if (e.to === 'Yolk Sun') { const h = homeNote('Egg'); return [P({ voice: 'sun', note: h + 4, at: 0, dur: 2.4, gain: 0.05 }), P({ voice: 'sun', note: h, at: 0.12, dur: 2.4, gain: 0.07 })]; } // a slow major third, warm, settling on the egg's D
  if (e.to === 'Salt') {
    const cells = t && t.fix ? t.fix.cells.slice() : [e.cell || 0];
    const degs = [HOME.Bone + 11, HOME.Bone + 9, HOME.Bone + 12, HOME.Bone + 8, HOME.Bone + 7];
    return degs.map((d, i) => ({ voice: 'grain', note: i === 4 ? homeNote('Bone') : midiOf(d), at: i * 0.045 + (i % 2) * 0.012, dur: 0.06, gain: 0.07 - i * 0.006, pan: panCell(cells[i % cells.length]) }));
  }
  if (e.to === 'Welcome Tongue') { const h = homeNote('Plant'); return [P({ voice: 'slide', note: h - 12, to: h, at: 0, dur: 0.28, gain: 0.1 }), P({ voice: 'pop', note: h, at: 0.3, dur: 0.06, gain: 0.12 })]; }
  if (e.to === 'The Apology') { // "sor-ry", twice, the second quieter: F3 to D3
    const h = homeNote('Tuber'), m3 = h + 3;
    return [P({ voice: 'sigh', note: m3, at: 0, dur: 0.2, gain: 0.13 }), P({ voice: 'sigh', note: h, at: 0.22, dur: 0.34, gain: 0.12 }),
      P({ voice: 'sigh', note: m3, at: 0.78, dur: 0.2, gain: 0.07 }), P({ voice: 'sigh', note: h, at: 1.0, dur: 0.38, gain: 0.065 })];
  }
  if (e.from === 'Fish' && e.to === 'Egg') { // Three Little Excuses: three small voices a step apart, left, middle, right
    const h = HOME.Egg;
    return [h - 2, h - 1, h].map((d, i) => ({ voice: 'small', note: midiOf(d), at: i * 0.13, dur: 0.12, gain: 0.09, pan: [-0.6, 0, 0.6][i] }));
  }
  return [];
}
// the Yolk Suns that hum while they shine: two at most, the oldest first (a third, faint)
export const MAX_SUNS = 2;
export function suns(S) {
  if (!S || S.over || !S.thingIds) return [];
  return S.thingIds.filter((id) => { const x = S.things[id]; return x && x.fix && x.fix.effect === 'sun'; }).slice(0, MAX_SUNS)
    .map((id) => ({ id, notes: [homeNote('Egg'), homeNote('Egg') + 4], gain: 0.008, pan: panCell(S.things[id].cell) }));
}

// 3. The Twins. One voice split in two: the left twin's phrase, and the right twin's the same phrase upside down around D4, a beat later.
export function twinPhrase(id) {
  const h = fnv('twins:' + id); let d = 2 + (h % 3); const out = [];
  for (let i = 0; i < 4; i++) { out.push(d); d += [1, -1, 2, -2, 1, 3, -1, 1][(h >>> (4 + 3 * i)) & 7]; }
  return out;
}
export const mirrorDeg = (d) => -d;
const isLeft = (v) => (v.x > 64 ? v.x / U - 0.5 : v.x) < 3 || ((v.x > 64 ? v.x / U - 0.5 : v.x) === 3 && v.id % 2 === 1);
// the arrival phrase of a twin: the pair's phrase keyed on the lower id; the right twin plays it mirrored one beat (four sixteenths) later
export function twinArrive(v, S, sub) {
  const key = v.twin ? Math.min(v.id, v.twin) : v.id, ph = twinPhrase(key), left = isLeft(v), beat = 4 * sub / 1000;
  return ph.map((d, i) => ({ voice: 'twin', note: midiOf(left ? d : mirrorDeg(d)), at: (left ? 0 : beat) + i * 0.2, dur: 0.22, gain: 0.07, pan: panOf(v.x) }));
}
// the drone of a twin: half of a bare fifth (left D2, right A2), the A beating slowly (0.4 Hz) while both halves are whole
export const TWIN_BEAT = 0.4;
export function twinDrone(v, S) {
  const other = v.twin && S && S.visitors ? S.visitors[v.twin] : null;
  const whole = (x) => x && (x.state === 'walk' || x.state === 'sit');
  return { note: isLeft(v) ? 38 : 45, beat: !isLeft(v) && whole(v) && whole(other) ? TWIN_BEAT : 0 };
}
// reach: an intake and a rising pair from the twin's first note; an answer (the other twin reached within 30 ticks) is mirrored
export const ANSWER_TICKS = 30;
export function reachOrders(v, answer) {
  const ph = twinPhrase(v.twin ? Math.min(v.id, v.twin) : v.id), a = ph[0], pan = panOf(v.x);
  const pair = answer ? [mirrorDeg(a), mirrorDeg(a + 2)] : [a, a + 2];
  return [{ voice: 'intake', note: 0, at: 0, dur: 0.18, gain: 0.05, pan }].concat(pair.map((d, i) => ({ voice: 'twin', note: midiOf(d), at: 0.16 + i * 0.12, dur: 0.18, gain: 0.08, pan })));
}
export function letGoOrders(v) {
  const ph = twinPhrase(v.twin ? Math.min(v.id, v.twin) : v.id), a = ph[0], pan = panOf(v.x);
  return [a + 2, a].map((d, i) => ({ voice: 'twin', note: midiOf(d), at: i * 0.14, dur: 0.22, gain: 0.07, pan }));
}
// what a twin holds hums muffled inside its drone: the captive's family note, an octave down, very low
export function captives(S) {
  if (!S || S.over) return [];
  const out = [];
  for (const id of S.visitorIds) { const v = S.visitors[id]; if (!v || v.kind !== 'twins' || !v.captive || v.state === 'husk') continue; const t = S.things[v.captive]; if (t) out.push({ id: v.id, of: t.id, note: homeNote(t.fam) - 12, gain: 0.02, pan: panOf(v.x) }); }
  return out;
}
// a visitor held by The Apology: its drone at half until it lets go
export const droneLevel = (v, tick) => (v && v.heldUntil > tick ? 0.5 : 1);

// 4. The Glass. A pour: a short liquid glide; then rain, one bed for all the rains falling (two rains never double it),
// panned to the mean of their columns; gone within 0.5 s of the last rainEnd (sound.js fades it with a 0.1 s time constant).
export const RAIN = { gain: 0.024, fade: 0.1 };
export function rainBed(S) {
  const tick = S ? S.tick : 0, live = S && S.rains && !S.over ? S.rains.filter((r) => r.at <= tick && tick < r.until) : [];
  if (!live.length) return { on: false, gain: 0, pan: 0, n: 0 };
  return { on: true, gain: RAIN.gain, pan: live.reduce((p, r) => p + panCell(r.cell), 0) / live.length, n: live.length };
}
export const pourOrders = (e) => [{ voice: 'pour', note: midiOf(9), at: 0, dur: 0.35, gain: 0.07, pan: panCell(e.cell) }];
export const tingOrder = () => ({ voice: 'glass', note: midiOf(18), at: 0, dur: 1, gain: 0.025 });
export const drinkOrders = () => [4, 3, 2].map((d, i) => ({ voice: 'gulp', note: midiOf(d), at: i * 0.26, dur: 0.12, gain: 0.08 }));

// 5. Water's six becomings, each ending on the new Thing's home note
export function waterBecoming(e, S) {
  const t = S && S.things ? S.things[e.id] : null;
  const pan = t ? (t.mode === 'walk' ? panOf(t.x) : panCell(t.cell)) : 0;
  const P = (o) => Object.assign({ pan }, o);
  if (e.variant === 'Trouser Fish') { const h = homeNote('Fish'); return [P({ voice: 'glide', note: h + 12, at: 0, dur: 0.35, gain: 0.07 }), P({ voice: 'pluck', note: midiOf(HOME.Fish - 1), at: 0.5, dur: 0.2, gain: 0.11 }), P({ voice: 'pluck', note: h, at: 0.68, dur: 0.25, gain: 0.11 })]; }
  if (e.variant === 'Lifeboat Egg') { const h = homeNote('Egg'); return [P({ voice: 'rock', note: h, at: 0, dur: 1.8, gain: 0.12 })]; }
  if (e.to === 'Bloom') { const h = homeNote('Plant'); return [P({ voice: 'bloom', note: midiOf(HOME.Plant + 4), at: 0, dur: 1.8, gain: 0.04, breath: true }), P({ voice: 'bloom', note: midiOf(HOME.Plant + 2), at: 0.08, dur: 1.7, gain: 0.045 }), P({ voice: 'bloom', note: h, at: 0.16, dur: 1.6, gain: 0.05 })]; }
  if (e.to === "Potato's Breath") return [P({ voice: 'exhale', note: homeNote('Tuber'), at: 0, dur: 1.6, gain: 0.09 })];
  if (e.to === 'Coral') return [P({ voice: 'coral', note: homeNote('Bone'), at: 0, dur: 0.1, gain: 0.08 })];
  if (e.variant === 'Fish in a Coat') { const h = homeNote('Fish'); return [P({ voice: 'rustle', note: 0, at: 0, dur: 0.3, gain: 0.06 }), P({ voice: 'fish', note: h, at: 0.22, dur: 0.4, gain: 0.12, dull: true })]; }
  return [];
}
// the clouds of Potato's Breath hiss quietly while they hang: two at most
export const MAX_BREATHS = 2;
export function breaths(S) {
  if (!S || S.over || !S.thingIds) return [];
  return S.thingIds.filter((id) => { const x = S.things[id]; return x && x.fix && x.fix.effect === 'breath'; }).slice(0, MAX_BREATHS)
    .map((id) => ({ id, gain: 0.006, pan: panCell(S.things[id].cell) }));
}
export const coralGrowOrder = (e) => ({ voice: 'coral', note: midiOf(HOME.Bone + 7 + Math.max(0, (e.n || 1) - 1)), at: 0, dur: 0.1, gain: 0.07, pan: panCell(e.cell) });

// 6. The Tide: water, not a voice. A low filtered wash swelling and falling every 4 s, the family notes of what it carries
// faint inside it (one note per family carried, four at most); emptied, the wash runs out into a still low D that fades: the pond.
export const TIDE = { period: 4, wash: 0.05, note: 0.007 };
export function tideVoice(v, S) {
  const fams = []; for (const id of (v.stack || [])) { const t = S && S.things ? S.things[id] : null; if (t && fams.indexOf(t.fam) < 0) fams.push(t.fam); }
  return { notes: fams.slice(0, 4).map((f) => homeNote(f)), gain: TIDE.wash, noteGain: TIDE.note, period: TIDE.period, pan: panOf(v.x) };
}

const famOf = (S, id) => { const t = S && S.things ? S.things[id] : null; return t ? t.fam : ''; };


// ---- nights five and six (fourth sound pass) ----
// 1. The Breath. A gust: a breath drawn in (short filtered noise rising), then let out along the line while it lives (until): one
// bed for every gust blowing (two gusts never double it), lighter than the rain, its pan following the gust's head along its cells.
export const GUST = { gain: 0.016, fade: 0.08, inhale: 0.12 };
export function gustBed(S) {
  const tick = S ? S.tick : 0, live = S && S.gusts && !S.over ? S.gusts.filter((g) => g.at <= tick && tick < g.until) : [];
  if (!live.length) return { on: false, gain: 0, pan: 0, n: 0 };
  let pan = 0, k = 0;
  for (const g of live) {
    const p = Math.max(0, Math.min(1, (tick - g.at) / Math.max(1, g.until - g.at)));
    for (const part of g.parts || []) { const c = part.cells[Math.min(part.cells.length - 1, Math.floor(p * part.cells.length))]; pan += panCell(c); k++; }
  }
  return { on: true, gain: GUST.gain, pan: k ? pan / k : 0, n: live.length };
}
export const gustOrders = (e) => [{ voice: 'inhale', note: 0, at: 0, dur: GUST.inhale, gain: 0.05, pan: panCell(e.cell) }];
// a Thing touched by Wind: a small airy lift on its own note (three a GUST at most, and three a tick: a gust along a full row is one
// breath, not seven; a Thing that walks onto the line while it still blows touches Wind a tick later and is heard by its becoming)
export const MAX_LIFTS = 3;
export const liftOrder = (note, pan) => ({ voice: 'lift', note, at: 0, dur: 0.25, gain: 0.035, pan });
// a Bent breath: its own sour turn, a breathy fall of a semitone (A4 to G#4, out of the mode on purpose)
export const sourOrders = () => [{ voice: 'sigh', note: 69, at: 0, dur: 0.25, gain: 0.06, breathy: true }, { voice: 'sigh', note: 68, at: 0.24, dur: 0.4, gain: 0.05, breathy: true }];

// 2. What flies. Wind's six becomings, each short and its own, each ending on the new Thing's home note.
export const WIND_FORMS = ['Rolling Spud', 'Flying Fish', 'Tumbler', 'Runaway Button', 'The Whistling Finger', 'Forwarding Addresses'];
export function windBecoming(e, S) {
  const t = S && S.things ? S.things[e.id] : null;
  const pan = t ? (t.mode === 'rest' ? panCell(t.cell) : panOf(t.x || 0)) : 0;
  const P = (o) => Object.assign({ pan }, o);
  if (e.variant === 'Rolling Spud') return [P({ voice: 'rumble', note: 38, at: 0, dur: 0.35, gain: 0.05 }), P({ voice: 'tuber', note: homeNote('Tuber'), at: 0.28, dur: 0.4, gain: 0.22 })];
  if (e.variant === 'Flying Fish') { const h = homeNote('Fish'); return [P({ voice: 'glide', note: h + 12, at: 0, dur: 0.4, gain: 0.05 }), P({ voice: 'fish', note: h, at: 0.42, dur: 0.4, gain: 0.13 })]; }
  if (e.variant === 'Tumbler') return [4, 2, 3].map((d, i) => P({ voice: 'tock', note: midiOf(d), at: [0, 0.08, 0.21][i], dur: 0.08, gain: 0.07 })).concat([P({ voice: 'walker', note: homeNote('Walker'), at: 0.36, dur: 0.3, gain: 0.2 })]);
  if (e.variant === 'Runaway Button') return [P({ voice: 'pluck', note: midiOf(HOME.Egg + 2), at: 0, dur: 0.15, gain: 0.07 }), P({ voice: 'pluck', note: midiOf(HOME.Egg + 1), at: 0.1, dur: 0.15, gain: 0.06 }), P({ voice: 'round', note: homeNote('Egg'), at: 0.22, dur: 0.8, gain: 0.12 })];
  if (e.variant === 'The Whistling Finger') return [P({ voice: 'whistle', note: midiOf(HOME.Bone + 7), at: 0, dur: 0.28, gain: 0.04 }), P({ voice: 'bone', note: homeNote('Bone'), at: 0.3, dur: 0.4, gain: 0.18 })];
  if (e.variant === 'Forwarding Addresses') return [P({ voice: 'flutter', note: 0, at: 0, dur: 0.3, gain: 0.04 }), P({ voice: 'plant', note: homeNote('Plant'), at: 0.24, dur: 0.5, gain: 0.22 })];
  return [];
}
// A glide, by kind, for as long as it flies (glideTicks: sound.js turns ticks into seconds at the real tick rate); the key lets the
// landing stop it. roll: a soft rumble of steps; glide: a long rising whistle; tumble: a loose run of knocks; seed: a tiny falling pluck.
export const GLIDE_TICKS_PER_CELL = 15; // rules.js GLIDE 4369 units a tick: a cell (65536) in 15 ticks
export function glideOrder(e, S) {
  const t = S && S.things ? S.things[e.id] : null;
  const tx = (e.to % 7) * U + U / 2, tz = Math.floor(e.to / 7) * U + U / 2;
  const ticks = t ? Math.max(4, Math.round((Math.abs(tx - t.x) + Math.abs(tz - t.z)) / U * GLIDE_TICKS_PER_CELL)) : 30;
  const fam = t ? t.fam : 'Walker';
  const o = { roll: ['rumble', 38, 0.05], glide: ['whistle', midiOf(HOME.Fish + 7), 0.025], tumble: ['knocks', midiOf(2), 0.05], seed: ['seedfall', midiOf(HOME.Plant + 9), 0.035] }[e.kind] || ['rumble', 38, 0.04];
  return { voice: o[0], note: o[1], at: 0, dur: Math.min(3, ticks * TICK_MS / 1000), glideTicks: Math.min(90, ticks), gain: o[2], key: 'g' + e.id, pan: t ? panOf(t.x || 0) : 0, to: panCell(e.to), rise: e.kind === 'glide', fam };
}
// landed: a quiet touchdown and the Thing's home note (a Forwarding Address's seedlings walk down to the Plant's home, one by one)
export function landedOrders(e, S, deg) {
  const t = S && S.things ? S.things[e.id] : null, fam = t ? t.fam : 'Walker', pan = panCell(e.cell);
  return [{ voice: 'touch', note: 0, at: 0, dur: 0.08, gain: 0.05, pan, stop: 'g' + e.id }, { voice: VOICE[fam] || 'walker', note: midiOf(deg !== undefined ? deg : (HOME[fam] !== undefined ? HOME[fam] : 0)), at: 0.05, dur: 0.4, gain: 0.18, pan }];
}
export const addressesOrders = (e) => [{ voice: 'flutter', note: 0, at: 0, dur: 0.45, gain: 0.04 }];
export const sailOrders = (e) => [{ voice: 'creak', note: homeNote('Egg') - 12, at: 0, dur: 0.2, gain: 0.05 }, { voice: 'sail', note: 0, at: 0.12, dur: 0.6, gain: 0.04 }];
// The Whistling Finger: two clear notes; every visitor it stops holds its drone on one note until `until` (droneHeld, from the state)
export const whistleOrders = (e) => [{ voice: 'whistle', note: midiOf(11), at: 0, dur: 0.16, gain: 0.05 }, { voice: 'whistle', note: midiOf(14), at: 0.2, dur: 0.32, gain: 0.05 }];
export const droneHeld = (v, tick) => !!(v && v.lookUntil > tick);

// 3. The Weather: a visitor of air. Its drone is wind across a bottle (a breathy fifth, D3 and A3), what it carries faint inside (as
// the Tide's). weatherTell: a rising breath one second before it blows (the event comes two seconds before).
export const WEATHER = { gain: 0.05, notes: [50, 57], tellTicks: 30 };
export function tellOrder(e, tick) {
  const base = e.tick !== undefined ? e.tick : tick, left = Math.max(0, e.at - base);
  return { voice: 'inhale', note: 0, at: 0, atTicks: Math.max(0, left - WEATHER.tellTicks), durTicks: Math.min(left, WEATHER.tellTicks), dur: 1, gain: 0.04, long: true };
}

// 4. The clock and the jar. A wind: a wooden tock for each Thing in the row, a step apart in time, low to high along the row (left to
// right). Bent: the sorry (the last tock answered by a small falling pair), then the row turns back as the same tocks backwards.
export const TOCK = { gap: 0.12, gain: 0.08 };
const colOfThing = (S, id) => { const t = S && S.things ? S.things[id] : null; if (!t) return 3; return t.mode === 'rest' && t.cell >= 0 ? t.cell % 7 : Math.floor((t.x || 0) / U); };
export function tockOrders(e, S) {
  const ids = (e.ids || []).slice().sort((a, b) => colOfThing(S, a) - colOfThing(S, b) || a - b);
  const n = Math.max(1, ids.length);
  const out = [];
  for (let i = 0; i < n; i++) {
    const k = e.bent ? n - 1 - i : i; // backwards: the same tocks, the last first
    out.push({ voice: 'tock', note: midiOf(-7 + k), at: i * TOCK.gap, dur: 0.1, gain: TOCK.gain, pan: ids.length ? panOf(colOfThing(S, ids[k])) : 0 });
  }
  return out;
}
export const sorryOrders = () => [{ voice: 'tock', note: midiOf(-7 + 6), at: 0, dur: 0.1, gain: TOCK.gain }, { voice: 'sigh', note: midiOf(1), at: 0.2, dur: 0.18, gain: 0.08 }, { voice: 'sigh', note: midiOf(0), at: 0.4, dur: 0.3, gain: 0.07 }];
export const clockTickOrder = () => ({ voice: 'tic', note: 0, at: 0, dur: 0.03, gain: 0.03 });
export const jarInOrders = () => [{ voice: 'lid', note: midiOf(14), at: 0, dur: 0.3, gain: 0.05 }];
// what the jar keeps hums muffled inside it, very quiet, while it is kept (one jar, so one at most)
export const MAX_JARS = 1;
export function jars(S) {
  if (!S || S.over || !S.jar || !S.things || !S.things[S.jar]) return [];
  const t = S.things[S.jar];
  return [{ id: t.id, note: homeNote(t.fam) - 12, gain: 0.006 }].slice(0, MAX_JARS);
}
export const jarPopOrder = () => ({ voice: 'pop', note: midiOf(7), at: 0, dur: 0.06, gain: 0.08 });

// 5. The Creditor walks backwards: its drone is a slow descending figure in a reversed envelope (each note swells and ends sharply).
// credit: a coin-like tick on the aged Thing's note, a step lower than before (and its note in the score steps down: it walks the tune back).
export const CREDITOR = { figure: [-3, -4, -5, -7], each: 1.4, gain: 0.035 };
export const creditDeg = (before, fam) => { let d = before - 1; const home = HOME[fam] !== undefined ? HOME[fam] : 0; while (d < home - 3) d += 7; return d; };
// The Appetite: a low hungry hum (its drone, the filter chewing slowly). eat: a soft gulp and the eaten Thing's voice dropping away.
export const eatOrders = (e, fam) => [{ voice: 'gulp', note: midiOf(-7), at: 0, dur: 0.12, gain: 0.08, pan: panCell(e.cell) }, { voice: 'fold', note: homeNote(fam), to: homeNote(fam) - 12, at: 0.1, dur: 0.5, gain: 0.05, pan: panCell(e.cell) }];
// inside out (always on Salt): a wet turn, the Salt's hiss, then what it carried comes out (three notes at most, low to high)
export function insideOutOrders(e, S) {
  const pan = panCell(e.cell), fams = [];
  for (const id of e.ids || []) { const f = famOf(S, id); if (f && fams.indexOf(f) < 0) fams.push(f); }
  const out = [{ voice: 'slide', note: midiOf(-3), to: midiOf(-7), at: 0, dur: 0.3, gain: 0.07, pan }];
  if (e.salt) out.push({ voice: 'hiss', note: 0, at: 0.05, dur: 0.5, gain: 0.03, pan });
  fams.slice(0, 3).map((f) => HOME[f]).sort((a, b) => a - b).forEach((d, i) => out.push({ voice: VOICE[fams.find((f) => HOME[f] === d)], note: midiOf(d), at: 0.45 + i * 0.14, dur: 0.4, gain: 0.14, pan }));
  return out;
}
export const wellOrders = () => [{ voice: 'drop', note: midiOf(-7), at: 0, dur: 0.5, gain: 0.07 }];
export const wellBackOrders = (fam) => [{ voice: 'drop', note: midiOf(-7), at: 0, dur: 0.5, gain: 0.06, back: true }, { voice: VOICE[fam] || 'walker', note: homeNote(fam), at: 0.45, dur: 0.5, gain: 0.2 }];
export const blinkOrders = () => [{ voice: 'blink', note: midiOf(18), at: 0, dur: 0.05, gain: 0.03 }, { voice: 'blink', note: midiOf(21), at: 0.07, dur: 0.05, gain: 0.025 }];
export const rattleOrders = () => [{ voice: 'rattle', note: 0, at: 0, dur: 0.4, gain: 0.06 }];
// plan(events, state, tick, mem) -> { orders, mem }
// mem is the score's own memory (each Thing's current note); a new object comes back, the old one is never changed.
// Orders: { voice, note, at (s from now), dur (s), gain, key? }. 'note' is MIDI. Nothing in here touches its inputs.
export function plan(events, S, tick, mem) {
  const notes = mem && mem.notes ? mem.notes : {};
  let hands = mem && mem.hands ? mem.hands.map((h) => Object.assign({}, h)) : [], seq = mem && mem.seq ? mem.seq : 0;
  // night three and four's memory: when the finger and the glass are ready again (after a press or a pour heard here), each twin's last reach
  let fingerWait = mem && mem.fingerWait ? mem.fingerWait : 0, glassWait = mem && mem.glassWait ? mem.glassWait : 0;
  const reaches = Object.assign({}, mem && mem.reaches ? mem.reaches : {});
  // nights five and six: when the clock is wound again (after a wind heard here); the seedlings of each Forwarding Address (their landing note)
  let clockWait = mem && mem.clockWait ? mem.clockWait : 0;
  const seeds = Object.assign({}, mem && mem.seeds ? mem.seeds : {});
  // night five: lifts heard so far in each gust still blowing (by the gust's id)
  const gustLifts = Object.assign({}, mem && mem.gustLifts ? mem.gustLifts : {});
  // a Thing whose Time step this tick is heard as a tock or a Creditor's coin: its own becoming note stays silent (the score still moves)
  const tocked = new Set(), credited = new Set();
  for (const e of events || []) { if (e.t === 'tock') for (const id of e.ids || []) tocked.add(id); if (e.t === 'credit') credited.add(e.id); }
  let lifts = 0;
  const vis = (id) => (S && S.visitors ? S.visitors[id] : null);
  const special = [];
  let next = null; // copy on first write
  const noteOf = (id, fam) => (next && next[id] !== undefined ? next[id] : notes[id] !== undefined ? notes[id] : (HOME[fam] !== undefined ? HOME[fam] : 0));
  const setNote = (id, d) => { if (!next) next = Object.assign({}, notes); next[id] = d; };
  const sub = subMs(S), q = snap(tick, sub);
  const out = [], groups = new Map();
  const melodic = (voice, deg, gain, dur, prio, at) => {
    const key = voice + ':' + deg + ':' + (at === undefined ? q : at);
    const g = groups.get(key);
    if (g) { g.gain = Math.min(g.gain * 1.25, 0.9); g.n++; return; } // repeated same-tick contacts sound as one
    const o = { voice, note: midiOf(deg), at: at === undefined ? q : at, dur, gain, prio, n: 1 };
    groups.set(key, o); out.push(o);
  };
  let transients = 0;
  const transient = (gain) => { if (transients++ < 2) out.push({ voice: 'tick', note: 0, at: 0, dur: 0.04, gain }); };
  const push = (os, at) => { for (const o of os) { if (at) o.at += at; special.push(o); } };
  // nights three and four: true when the event was handled here
  const night34 = (e) => {
    if (e.t === 'press') {
      const b = (events || []).find((x) => x.t === 'become' && x.id === e.id && x.contact === 'Press');
      const fam = b && HOME[b.from] !== undefined ? b.from : (famOf(S, e.id) || 'Walker');
      push(fingerOrders(e, fam)); fingerWait = S && S.finger ? S.finger.readyAt : 0; return true;
    }
    if (e.t === 'become' && (e.contact === 'Press' || e.contact === 'Water')) {
      const os = e.contact === 'Press' ? pressBecoming(e, S, noteOf(e.id, HOME[e.from] !== undefined ? e.from : 'Walker')) : waterBecoming(e, S);
      if (!os.length) return false;
      const t = S && S.things ? S.things[e.id] : null, fam = t ? t.fam : (HOME[e.to] !== undefined ? e.to : e.from);
      setNote(e.id, HOME[fam] !== undefined ? HOME[fam] : 0);
      if (e.contact === 'Water') transient(0.04);
      push(os, e.contact === 'Press' ? 0.2 : q); // after the finger's creak
      return true;
    }
    if (e.t === 'become' && e.contact === 'coat') { push([{ voice: 'rustle', note: 0, at: 0, dur: 0.3, gain: 0.05 }], q); setNote(e.id, HOME.Fish); return true; }
    if (e.t === 'excuses') return true; // heard through its becoming
    if (e.t === 'reach' || e.t === 'reachNone') {
      const v = vis(e.visitor); if (!v) return true;
      const ago = v.twin && reaches[v.twin] !== undefined ? tick - reaches[v.twin] : 1e9;
      reaches[v.id] = e.tick !== undefined ? e.tick : tick;
      push(e.t === 'reach' ? reachOrders(v, ago <= ANSWER_TICKS) : reachOrders(v, false).slice(0, 1));
      return true;
    }
    if (e.t === 'letGo') { const v = vis(e.visitor); if (v) push(letGoOrders(v)); return true; }
    if (e.t === 'arch') { push([{ voice: 'whoosh', note: 0, at: 0, dur: 0.45, gain: 0.05, pan: panCell(e.from), to: panCell(e.to) }]); return true; }
    if (e.t === 'hold') { push([{ voice: 'sigh', note: homeNote('Tuber') - 12 + 3, at: 0, dur: 0.3, gain: 0.05 }]); return true; }
    if (e.t === 'pour') { push(pourOrders(e)); glassWait = e.ready || 0; return true; }
    if (e.t === 'rainEnd') return true; // the bed fades by itself (continuous, from S.rains)
    if (e.t === 'drink') { push(drinkOrders()); return true; }
    if (e.t === 'glassFish') { push([{ voice: 'fish', note: homeNote('Fish'), at: q, dur: 0.4, gain: 0.12, pan: panCell(e.cell) }]); return true; }
    if (e.t === 'smell') { push([{ voice: 'sigh', note: homeNote('Plant') - 12, at: 0, dur: 0.6, gain: 0.05, breathy: true }]); return true; }
    if (e.t === 'smellTell' || e.t === 'smellDone') return true;
    if (e.t === 'coat') return true; // heard through its becoming
    if (e.t === 'uncoat') { push([{ voice: 'rustle', note: 0, at: 0, dur: 0.25, gain: 0.04, pan: panCell(e.cell) }, { voice: 'fish', note: homeNote('Fish') + (e.fish % 2 ? 2 : 0), at: q + 0.15, dur: 0.4, gain: 0.11, pan: panCell(e.cell) }]); return true; }
    if (e.t === 'drift') { push([{ voice: 'creak', note: homeNote('Egg') - 12, at: 0, dur: 0.18, gain: 0.05, pan: panCell(e.to) }]); return true; }
    if (e.t === 'pickup' && e.boat) { push([{ voice: 'round', note: midiOf(HOME.Egg - 3), at: q, dur: 0.4, gain: 0.08 }, { voice: 'round', note: homeNote('Egg'), at: q + 0.18, dur: 0.8, gain: 0.09 }]); return true; }
    if (e.t === 'coralGrow') { push([coralGrowOrder(e)]); return true; }
    if (e.t === 'coralLay') { push([{ voice: 'glass', note: midiOf(HOME.Bone + 14), at: q, dur: 1, gain: 0.04 }]); return true; }
    return false;
  };
  // nights five and six: true when the event was handled here
  const night56 = (e) => {
    if (e.t === 'gust') { push(gustOrders(e)); return true; }
    if (e.t === 'wind') {
      const t = S && S.things ? S.things[e.id] : null; if (!t) return true;
      const g = gustLifts[e.gust] || 0;
      if (lifts < MAX_LIFTS && g < MAX_LIFTS) { lifts++; gustLifts[e.gust] = g + 1; push([liftOrder(midiOf(noteOf(e.id, t.fam)), t.mode === 'rest' ? panCell(t.cell) : panOf(t.x || 0))]); }
      return true;
    }
    if (e.t === 'become' && e.contact === 'Wind') {
      const os = windBecoming(e, S);
      setNote(e.id, HOME[e.to] !== undefined ? HOME[e.to] : 0);
      if (os.length) { transient(0.04); push(os, q); }
      return true; // a landing's own change (a Flying Fish or a Tumbler down as an Egg) is heard through `landed`
    }
    if (e.t === 'glide') { push([glideOrder(e, S)]); return true; }
    if (e.t === 'landed') {
      const t = S && S.things ? S.things[e.id] : null, fam = t ? t.fam : 'Walker';
      let deg = HOME[fam] !== undefined ? HOME[fam] : 0;
      if (seeds[e.id] !== undefined) { deg = HOME.Plant + 2 * seeds[e.id]; delete seeds[e.id]; }
      setNote(e.id, deg);
      push(landedOrders(e, S, deg));
      return true;
    }
    if (e.t === 'addresses') { const all = [e.id].concat(e.kids || []), n = all.length; all.forEach((id, i) => { seeds[id] = n - 1 - i; }); push(addressesOrders(e)); return true; }
    if (e.t === 'sail') { push(sailOrders(e)); return true; }
    if (e.t === 'gustHit') { push([{ voice: 'ruffle', note: 0, at: 0, dur: 0.6, gain: 0, key: 'v' + e.visitor }]); return true; }
    if (e.t === 'whistle') { push(whistleOrders(e)); return true; }
    if (e.t === 'weatherTell') { push([tellOrder(e, tick)]); return true; }
    if (e.t === 'bent' && e.tool === 'breath') { push(sourOrders()); return true; }
    if (e.t === 'bent' && e.tool === 'sack') { push(rattleOrders()); return true; }
    if (e.t === 'tock') { push(tockOrders(e, S)); if (!e.bent) clockWait = S && S.clock ? S.clock.readyAt : 0; return true; }
    if (e.t === 'sorry') { push(sorryOrders()); clockWait = S && S.clock ? S.clock.readyAt : 0; return true; }
    if (e.t === 'jarIn') { push(jarInOrders()); return true; }
    if (e.t === 'throw' && e.from === 'jar') { transient(0.03); push([jarPopOrder()]); return true; }
    if (e.t === 'credit') {
      const fam = famOf(S, e.id) || 'Walker', d = creditDeg(noteOf(e.id, fam), fam);
      setNote(e.id, d);
      const t = S && S.things ? S.things[e.id] : null;
      push([{ voice: 'coin', note: midiOf(d), at: 0, dur: 0.15, gain: 0.06, pan: t && t.mode === 'rest' ? panCell(t.cell) : panOf(t ? t.x || 0 : 0) }]);
      return true;
    }
    if (e.t === 'become' && (credited.has(e.id) || tocked.has(e.id))) { // heard as the coin or the tock
      if (!credited.has(e.id)) { const fam = HOME[e.to] !== undefined ? e.to : 'Walker'; setNote(e.id, e.contact === 'Time' ? stepFrom(noteOf(e.id, HOME[e.from] !== undefined ? e.from : fam), 'Time', fam) : HOME[fam]); }
      return true;
    }
    if (e.t === 'eat') { push(eatOrders(e, famOf(S, e.id) || 'Walker')); return true; }
    if (e.t === 'insideOut') { push(insideOutOrders(e, S)); return true; }
    if (e.t === 'well') { push(wellOrders()); return true; }
    if (e.t === 'land' && e.well) return true; // it falls into the well: no ground to thud on (the well's drop is heard)
    if (e.t === 'wellBack') { push(wellBackOrders(famOf(S, e.id) || 'Walker'), 0); return true; }
    if (e.t === 'eyesOpen') { push(blinkOrders()); return true; }
    if (e.t === 'arrive' && vis(e.visitor) && vis(e.visitor).kind === 'weather') { out.push({ voice: 'weather', note: WEATHER.notes[0], at: 0, dur: 0, gain: WEATHER.gain, key: 'v' + e.visitor }); return true; }
    if (e.t === 'arrive' && vis(e.visitor) && vis(e.visitor).kind === 'creditor') { out.push({ voice: 'creditor', note: 38, at: 0, dur: 0, gain: CREDITOR.gain, key: 'v' + e.visitor, figure: CREDITOR.figure.map(midiOf), each: CREDITOR.each }); return true; }
    if (e.t === 'arrive' && vis(e.visitor) && vis(e.visitor).kind === 'appetite') { out.push({ voice: 'drone', note: 38, at: 0, dur: 0, gain: 0.1, key: 'v' + e.visitor, hungry: true }); return true; }
    return false;
  };
  for (const e of events || []) {
    const v34 = night34(e) || night56(e);
    if (v34) continue;
    if (e.t === 'become' && e.contact === 'Light' && lightBecoming(e, S).length) {
      const fam = HOME[e.to] !== undefined ? e.to : (HOME[e.from] !== undefined ? e.from : 'Walker');
      setNote(e.id, stepFrom(noteOf(e.id, HOME[e.from] !== undefined ? e.from : fam), 'Light', fam));
      transient(0.04);
      for (const o of lightBecoming(e, S)) special.push(o);
    } else if (e.t === 'shadow') {
      special.push({ voice: 'walker', note: midiOf(noteOf(e.id, 'Walker') - 7), at: q, dur: 0.5, gain: 0.22 });
    } else if (e.t === 'hand') {
      const o = handOrder(e, tick, hands, seq + 1);
      if (o) { if (o.voice === 'swell') seq++; hands = o.hands; delete o.hands; special.push(o); }
    } else if (e.t === 'echo') {
      const t = S && S.things ? S.things[e.id] : null;
      if (t) for (const o of echoKnock(t)) special.push(o);
    } else if (e.t === 'lamp') {
      special.push({ voice: 'click', note: 0, at: 0, dur: 0.05, gain: 0.2 });
    } else if (e.t === 'night') {
      for (const o of bells(e.n)) special.push(o);
    } else if (e.t === 'husk' && S && S.visitors && S.visitors[e.visitor] && S.visitors[e.visitor].kind === 'moths') {
      out.push({ voice: 'resolve', note: 45, at: q, dur: 1.6, gain: 0.12, key: 'v' + e.visitor });
      for (const d of [-7, -3, 0]) special.push({ voice: 'chord', note: midiOf(d), at: q, dur: 1.5, gain: 0.05 });
      special.push({ voice: 'glass', note: midiOf(15), at: q + 0.4, dur: 1.5, gain: 0.1 });
    } else if (e.t === 'become') {
      const t = S && S.things ? S.things[e.id] : null;
      const isFam = HOME[e.to] !== undefined;
      const fam = isFam ? e.to : (HOME[e.from] !== undefined ? e.from : (t ? t.fam : 'Walker'));
      const before = noteOf(e.id, HOME[e.from] !== undefined ? e.from : fam);
      const deg = e.contact === 'return' ? HOME[fam] : stepFrom(before, e.contact, fam);
      setNote(e.id, deg);
      transient(0.05);
      melodic(VOICE[fam] || 'walker', deg, e.fixture ? 0.3 : 0.4, e.fixture ? 1.0 : 0.6, 2);
    } else if (e.t === 'stub') {
      const fam = famOf(S, e.id) || 'Walker';
      transient(0.04);
      melodic(VOICE[fam] || 'walker', stepFrom(noteOf(e.id, fam), e.contact, fam), 0.18, 0.4, 1);
    } else if (e.t === 'land') {
      out.push({ voice: 'thud', note: e.roof ? 33 : 38, at: 0, dur: 0.3, gain: e.hits && e.hits.length ? 0.5 : 0.35 });
    } else if (e.t === 'lay') {
      const fam = famOf(S, e.thing) || 'Egg';
      out.push({ voice: 'thud', note: 43, at: 0, dur: 0.2, gain: 0.2 });
      melodic(VOICE[fam], noteOf(e.thing, fam), 0.35, 0.5, 2);
    } else if (e.t === 'born') {
      const fam = famOf(S, e.id) || 'Egg';
      melodic(VOICE[fam], noteOf(e.id, fam), 0.25, 0.6, 1);
    } else if (e.t === 'walk') {
      melodic('walker', noteOf(e.id, 'Walker'), 0.3, 0.5, 1);
      if (S && S.shadows && S.shadows.some((x) => x.of === e.id)) special.push({ voice: 'walker', note: midiOf(noteOf(e.id, 'Walker') - 7), at: q, dur: 0.5, gain: 0.2 });
    } else if (e.t === 'arrive' && vis(e.visitor) && vis(e.visitor).kind === 'tide') {
      out.push({ voice: 'tide', note: 38, at: 0, dur: 0, gain: TIDE.wash, key: 'v' + e.visitor, tide: e.visitor });
    } else if (e.t === 'arrive' && vis(e.visitor) && vis(e.visitor).kind === 'twins') {
      const v = vis(e.visitor), d = twinDrone(v, S);
      out.push({ voice: 'drone', note: d.note, at: 0, dur: 0, gain: 0.09, key: 'v' + e.visitor, twin: true });
      for (const o of twinArrive(v, S, sub)) special.push(o);
    } else if ((e.t === 'husk' || e.t === 'evicted') && vis(e.visitor) && vis(e.visitor).kind === 'tide') {
      out.push({ voice: 'pond', note: 38, at: q, dur: 3, gain: 0.06, key: 'v' + e.visitor });
    } else if (e.t === 'arrive') {
      out.push({ voice: 'drone', note: 38, at: 0, dur: 0, gain: 0.12, key: 'v' + e.visitor }); // D2, held while it walks
    } else if (e.t === 'husk' || e.t === 'evicted') {
      out.push({ voice: 'resolve', note: 45, at: q, dur: 1.6, gain: 0.12, key: 'v' + e.visitor }); // up a fifth to A2, then gone
    } else if (e.t === 'sit') {
      out.push({ voice: 'thud', note: 31, at: 0, dur: 0.4, gain: 0.3 });
    } else if (e.t === 'home') {
      const t = S && S.things ? S.things[e.id] : null;
      if (t) {
        // crossing the sill: the motif once, as a small rising phrase (its own notes, lowest first, an octave up)
        const m = motifOf(t).map((n) => n.deg).sort((a, b) => a - b);
        let at = q;
        for (let i = 0; i < m.length; i++) { melodic('motif', m[i] + 7, 0.3, 0.35, 3, at); at += 0.13; }
      }
    } else if (e.t === 'latch') {
      transient(0.06);
    } else if (e.t === 'throw') {
      transient(0.03);
    } else if (e.t === 'dawn') {
      out.push({ voice: 'hush', note: 0, at: 0, dur: 2, gain: 0 });
      for (const d of [-7, -3, 1, 3, 4]) out.push({ voice: 'chord', note: midiOf(d), at: q, dur: 5, gain: 0.09 });
    }
  }
  // never more than six melodic orders in one tick: the most important (then the earliest) stay
  const mel = out.filter((o) => MELODIC.indexOf(o.voice) >= 0);
  if (mel.length > MAX_MELODIC) {
    const keep = new Set(mel.map((o, i) => ({ o, i })).sort((a, b) => b.o.prio - a.o.prio || a.i - b.i).slice(0, MAX_MELODIC).map((x) => x.o));
    for (let i = out.length - 1; i >= 0; i--) if (MELODIC.indexOf(out[i].voice) >= 0 && !keep.has(out[i])) out.splice(i, 1);
  }
  for (const o of out) { delete o.prio; delete o.n; }
  for (const o of special) out.push(o);
  hands = hands.filter((h) => h.end > tick);
  // the finger ready again: one very quiet knuckle tap; the glass full again: one very quiet ting
  if (fingerWait && tick >= fingerWait) { fingerWait = 0; out.push({ voice: 'knuckle', note: 0, at: 0, dur: 0.05, gain: FINGER.tapGain }); }
  if (glassWait && tick >= glassWait) { glassWait = 0; if (!(S && S.glass && S.glass.bent)) out.push(tingOrder()); }
  // the clock wound again: one tiny tick
  if (clockWait && tick >= clockWait) { clockWait = 0; out.push(clockTickOrder()); }
  for (const k of Object.keys(reaches)) if (tick - reaches[k] > 600) delete reaches[k];
  // forget Things that are gone so the memory stays small
  if (next && S && S.things) for (const id of Object.keys(next)) if (!S.things[id]) delete next[id];
  if (S && S.gusts) for (const k of Object.keys(gustLifts)) if (!S.gusts.some((g) => String(g.id) === k)) delete gustLifts[k];
  return { orders: out, mem: { notes: next || notes, hands, seq, fingerWait, glassWait, reaches, clockWait, seeds, gustLifts } };
}
