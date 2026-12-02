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

const famOf = (S, id) => { const t = S && S.things ? S.things[id] : null; return t ? t.fam : ''; };
// plan(events, state, tick, mem) -> { orders, mem }
// mem is the score's own memory (each Thing's current note); a new object comes back, the old one is never changed.
// Orders: { voice, note, at (s from now), dur (s), gain, key? }. 'note' is MIDI. Nothing in here touches its inputs.
export function plan(events, S, tick, mem) {
  const notes = mem && mem.notes ? mem.notes : {};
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
  for (const e of events || []) {
    if (e.t === 'become') {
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
  // forget Things that are gone so the memory stays small
  if (next && S && S.things) for (const id of Object.keys(next)) if (!S.things[id]) delete next[id];
  return { orders: out, mem: { notes: next || notes } };
}
