// The sound: Web Audio voices that play the orders score.js plans. Stand-in synthesised voices; the owner directs the music.
// Nothing sounds before the first touch; a remembered mute; everything stops while the page is hidden. Sound never
// changes the game: this file reads the state and the events and writes nothing back.
import { plan, motifOf, knockHits, hz, midiOf, KNOCK, MELODIC, MAX_MELODIC, TICK_MS, choirVoice, lampHum, twinDrone, droneLevel, tideVoice, rainBed, RAIN, suns, breaths, captives, gustBed, GUST, droneHeld, jars, WEATHER } from './score.js';

const MUTE_KEY = 'imago.mute.v1';
export const MUTE = 48; // the touch target, px
const LOOK = 0.3;       // knock taps are scheduled this far ahead (s)
const KNOCKERS = 3;     // the guests the picture shows knocking

// ---- the voices: small patches. Each takes (ac, out, t, f, dur, gain) and returns its end time ----
function env(ac, t, a, peak, d, out) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setTargetAtTime(0, t + a, d / 4);
  if (out) g.connect(out); return g;
}
let noiseBuf = null;
function noise(ac) {
  if (!noiseBuf || noiseBuf.sampleRate !== ac.sampleRate) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); let s = 12345;
    for (let i = 0; i < d.length; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; d[i] = (s / 4294967296) * 2 - 1; }
  }
  const n = ac.createBufferSource(); n.buffer = noiseBuf; n.loop = true; return n;
}
function osc(ac, type, f, t, stop) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(stop); return o; }
export const VOICES = {
  // Tuber: a low thump (two octaves down, a quick pitch fall)
  tuber(ac, out, t, f, dur, gain) {
    const ff = f / 4, end = t + 0.45, g = env(ac, t, 0.004, gain, 0.35, out);
    const o = osc(ac, 'sine', ff * 2.2, t, end); o.frequency.exponentialRampToValueAtTime(ff, t + 0.07); o.connect(g);
    return end;
  },
  // Fish: wet glass, a short bright ping an octave up with a pitch drop and a glassy partial
  fish(ac, out, t, f, dur, gain) {
    const ff = f * 2, end = t + 0.6, g = env(ac, t, 0.002, gain, 0.4, out), g2 = env(ac, t, 0.002, gain * 0.3, 0.15, out);
    const o = osc(ac, 'sine', ff * 1.06, t, end); o.frequency.exponentialRampToValueAtTime(ff * 0.94, t + 0.18); o.connect(g);
    const p = osc(ac, 'sine', ff * 2.76, t, end); p.frequency.exponentialRampToValueAtTime(ff * 2.6, t + 0.18); p.connect(g2);
    return end;
  },
  // Plant: a bowed note sliding up (filtered saw, slow bow, a little vibrato)
  plant(ac, out, t, f, dur, gain) {
    const d = Math.max(0.5, dur), end = t + d + 0.4, lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = f * 3; lp.Q.value = 0.7;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain * 0.5, t + 0.15); g.gain.setValueAtTime(gain * 0.5, t + d); g.gain.setTargetAtTime(0, t + d, 0.1);
    lp.connect(g); g.connect(out);
    const o = osc(ac, 'sawtooth', f * 0.89, t, end); o.frequency.exponentialRampToValueAtTime(f, t + 0.22); o.connect(lp);
    const v = osc(ac, 'sine', 5.5, t, end), vg = ac.createGain(); vg.gain.value = f * 0.006; v.connect(vg); vg.connect(o.frequency);
    return end;
  },
  // Walker: woodblock steps, three of them
  walker(ac, out, t, f, dur, gain) {
    const ff = f * 2;
    for (let i = 0; i < 3; i++) {
      const s = t + i * 0.16, g = env(ac, s, 0.001, gain * (i ? 0.7 : 1), 0.06, out);
      const o = osc(ac, 'triangle', ff, s, s + 0.12); o.connect(g);
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff * 2.5; bp.Q.value = 6;
      const n = noise(ac); n.connect(bp); const ng = env(ac, s, 0.001, gain * 0.5, 0.02, out); bp.connect(ng); n.start(s); n.stop(s + 0.05);
    }
    return t + 0.6;
  },
  // Egg: a bell (inharmonic partials, a long ring)
  egg(ac, out, t, f, dur, gain) {
    const end = t + 1.8;
    [[1, 1, 1.4], [2.0, 0.5, 0.9], [2.76, 0.35, 0.6], [5.4, 0.15, 0.3]].forEach(([r, a, d]) => {
      const g = env(ac, t, 0.002, gain * a * 0.6, d, out); osc(ac, 'sine', f * r, t, end).connect(g);
    });
    return end;
  },
  // Bone: a breathy flute (noise through a narrow band-pass, a little tone under it)
  bone(ac, out, t, f, dur, gain) {
    const d = Math.max(0.4, dur), end = t + d + 0.3;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.08); g.gain.setValueAtTime(gain, t + d); g.gain.setTargetAtTime(0, t + d, 0.08); g.connect(out);
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 30;
    const n = noise(ac); n.connect(bp); const ng = ac.createGain(); ng.gain.value = 4; bp.connect(ng); ng.connect(g); n.start(t); n.stop(end);
    const s = ac.createGain(); s.gain.value = 0.25; osc(ac, 'sine', f, t, end).connect(s); s.connect(g);
    return end;
  },
  // a knock at the glass: a dry tap with the motif's pitch in it
  tap(ac, out, t, f, dur, gain) {
    const end = t + 0.12, g = env(ac, t, 0.001, gain, 0.05, out);
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 4; bp.Q.value = 5;
    const n = noise(ac); n.connect(bp); bp.connect(g); n.start(t); n.stop(t + 0.03);
    const g2 = env(ac, t, 0.001, gain * 0.5, 0.08, out); osc(ac, 'sine', f * 2, t, end).connect(g2);
    return end;
  },
  // crossing the sill: the motif rising, in a soft glass voice
  motif(ac, out, t, f, dur, gain) {
    const end = t + 0.7, g = env(ac, t, 0.005, gain, 0.5, out);
    osc(ac, 'triangle', f, t, end).connect(g);
    return end;
  },
  thud(ac, out, t, f, dur, gain) {
    const ff = hz(f), end = t + 0.35, g = env(ac, t, 0.003, gain, 0.2, out);
    const o = osc(ac, 'sine', ff * 2, t, end); o.frequency.exponentialRampToValueAtTime(ff, t + 0.06); o.connect(g);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 400; const n = noise(ac); n.connect(lp);
    lp.connect(env(ac, t, 0.002, gain * 0.4, 0.05, out)); n.start(t); n.stop(t + 0.08);
    return end;
  },
  tick(ac, out, t, f, dur, gain) {
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3000;
    const n = noise(ac); n.connect(hp); hp.connect(env(ac, t, 0.001, gain, 0.02, out)); n.start(t); n.stop(t + 0.04);
    return t + 0.05;
  },
  chord(ac, out, t, f, dur, gain) {
    const end = t + dur + 3, g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 1.2); g.gain.setValueAtTime(gain, t + dur); g.gain.setTargetAtTime(0, t + dur, 0.8); g.connect(out);
    osc(ac, 'triangle', f, t, end).connect(g); osc(ac, 'sine', f * 1.003, t, end).connect(g);
    return end;
  },
  // night two: a plucked string for the Watcher's eyes opening
  pluck(ac, out, t, f, dur, gain) {
    const end = t + 0.5, lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 8, t); lp.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.2);
    lp.connect(env(ac, t, 0.001, gain, 0.25, out)); osc(ac, 'sawtooth', f, t, end).connect(lp);
    return end;
  },
  // the Lantern Fish lifting: a glide up an octave into a glassy tone
  glide(ac, out, t, f, dur, gain) {
    const end = t + dur + 0.8, g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.25); g.gain.setTargetAtTime(0, t + dur, 0.25); g.connect(out);
    const o = osc(ac, 'sine', f / 2, t, end); o.frequency.exponentialRampToValueAtTime(f, t + 0.45); o.connect(g);
    const p = osc(ac, 'sine', f, t, end); p.frequency.exponentialRampToValueAtTime(f * 2.76, t + 0.45); const pg = ac.createGain(); pg.gain.value = 0.25; p.connect(pg); pg.connect(g);
    return end;
  },
  // the Chalk Line: a dry scratch (noise through a high band, three strokes)
  scratch(ac, out, t, f, dur, gain) {
    for (let i = 0; i < 3; i++) {
      const s = t + i * 0.09, bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(2600 + i * 400, s); bp.frequency.linearRampToValueAtTime(4200, s + 0.07); bp.Q.value = 3;
      const n = noise(ac); n.connect(bp); bp.connect(env(ac, s, 0.004, gain * (i ? 0.7 : 1), 0.06, out)); n.start(s); n.stop(s + 0.08);
    }
    return t + 0.35;
  },
  // a pull-chain: two tiny ticks, metal on metal
  click(ac, out, t, f, dur, gain) {
    for (const [d, fr] of [[0, 5200], [0.045, 3800]]) {
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fr; bp.Q.value = 8;
      const n = noise(ac); n.connect(bp); bp.connect(env(ac, t + d, 0.0005, gain, 0.015, out)); n.start(t + d); n.stop(t + d + 0.02);
    }
    return t + 0.08;
  },
  // one small glass note (an emptied Moth Choir becomes a streetlamp)
  glass(ac, out, t, f, dur, gain) {
    const end = t + 1.6;
    [[1, 1, 1.2], [2.76, 0.3, 0.4], [5.4, 0.1, 0.2]].forEach(([r, a, d]) => osc(ac, 'sine', f * r, t, end).connect(env(ac, t, 0.002, gain * a, d, out)));
    return end;
  },
  // the night turns: a soft low bell
  bell(ac, out, t, f, dur, gain) {
    const end = t + 4;
    [[0.5, 0.6, 3], [1, 1, 2.4], [2.0, 0.35, 1.4], [2.4, 0.25, 1], [3.0, 0.15, 0.7]].forEach(([r, a, d]) => osc(ac, 'sine', f * r, t, end).connect(env(ac, t, 0.006, gain * a * 0.7, d, out)));
    return end;
  },
  // ---- nights three and four (third sound pass). Each takes (ac, out, t, f, dur, gain, o); o.to is a glide's target note ----
  // the Finger: a padded sine falling a fourth, a slow attack (no click), felt more than heard; a soft low puff under it
  thump(ac, out, t, f, dur, gain, o) {
    const f2 = hz(o && o.to ? o.to : 38), dry = o && o.dry, end = t + dur + (dry ? 0.25 : 0.6);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.03); g.gain.setTargetAtTime(0, t + 0.06, dry ? 0.07 : 0.16); g.connect(out);
    const a = osc(ac, 'sine', f, t, end); a.frequency.exponentialRampToValueAtTime(f2, t + dur); a.connect(g);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = 0.5; const hg = ac.createGain(); hg.gain.value = 0.35; lp.connect(hg); hg.connect(g);
    const b = osc(ac, 'triangle', f * 2, t, end); b.frequency.exponentialRampToValueAtTime(f2 * 2, t + dur); b.connect(lp); // the harmonic a phone speaker can play
    if (!dry) { const n = noise(ac), nl = ac.createBiquadFilter(); nl.type = 'lowpass'; nl.frequency.value = 180; n.connect(nl); nl.connect(env(ac, t, 0.03, gain * 0.5, 0.25, out)); n.start(t); n.stop(t + 0.35); }
    return end;
  },
  // the ground answers: a short creak, a slow pulse train rung through a narrow band at the note
  creak(ac, out, t, f, dur, gain) {
    const end = t + dur + 0.1, p = osc(ac, 'sawtooth', 26, t, end); p.frequency.linearRampToValueAtTime(38, t + dur);
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 14; const k = ac.createGain(); k.gain.value = 6;
    p.connect(bp); bp.connect(k);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.02); g.gain.setValueAtTime(gain, t + dur * 0.6); g.gain.setTargetAtTime(0, t + dur * 0.6, 0.04); k.connect(g); g.connect(out);
    return end;
  },
  // the finger ready again: one very quiet knuckle on wood
  knuckle(ac, out, t, f, dur, gain) {
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 4;
    const n = noise(ac); n.connect(bp); bp.connect(env(ac, t, 0.001, gain, 0.025, out)); n.start(t); n.stop(t + 0.03);
    osc(ac, 'sine', 620, t, t + 0.08).connect(env(ac, t, 0.001, gain * 0.6, 0.04, out));
    return t + 0.08;
  },
  // a glide down to o.to (the walker folding into an egg)
  fold(ac, out, t, f, dur, gain, o) {
    const end = t + dur + 0.2, g = env(ac, t, 0.02, gain, dur, out), a = osc(ac, 'triangle', f, t, end);
    a.frequency.exponentialRampToValueAtTime(hz(o && o.to ? o.to : 62), t + dur); a.connect(g);
    return end;
  },
  // the egg's round tone: a pure bell with no metal in it
  round(ac, out, t, f, dur, gain) {
    const end = t + dur + 0.6;
    osc(ac, 'sine', f, t, end).connect(env(ac, t, 0.008, gain, dur, out));
    osc(ac, 'sine', f * 2, t, end).connect(env(ac, t, 0.008, gain * 0.18, dur * 0.4, out));
    return end;
  },
  // Yolk Sun: a slow warm bloom
  sun(ac, out, t, f, dur, gain) {
    const end = t + dur + 1.5, g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.6); g.gain.setTargetAtTime(0, t + dur, 0.4); g.connect(out);
    osc(ac, 'sine', f, t, end).connect(g); const tg = ac.createGain(); tg.gain.value = 0.4; osc(ac, 'triangle', f * 1.002, t, end).connect(tg); tg.connect(g);
    return end;
  },
  // Salt: one crystalline grain
  grain(ac, out, t, f, dur, gain) {
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 5000;
    const n = noise(ac); n.connect(hp); hp.connect(env(ac, t, 0.0005, gain * 0.6, 0.012, out)); n.start(t); n.stop(t + 0.02);
    osc(ac, 'sine', f * 4, t, t + 0.1).connect(env(ac, t, 0.0005, gain, 0.035, out));
    osc(ac, 'sine', f * 4 * 2.76, t, t + 0.06).connect(env(ac, t, 0.0005, gain * 0.3, 0.015, out));
    return t + 0.1;
  },
  // Welcome Tongue: a wet slide up
  slide(ac, out, t, f, dur, gain, o) {
    const end = t + dur + 0.15, g = env(ac, t, 0.02, gain, dur, out), a = osc(ac, 'sine', f, t, end);
    a.frequency.exponentialRampToValueAtTime(hz(o && o.to ? o.to : 65), t + dur); a.connect(g);
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3; bp.frequency.setValueAtTime(400, t); bp.frequency.exponentialRampToValueAtTime(1400, t + dur);
    const n = noise(ac); n.connect(bp); bp.connect(env(ac, t, 0.02, gain * 0.5, dur, out)); n.start(t); n.stop(end);
    return end;
  },
  // and a small pop
  pop(ac, out, t, f, dur, gain) {
    const a = osc(ac, 'sine', f * 3, t, t + 0.09); a.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.03); a.connect(env(ac, t, 0.001, gain, 0.03, out));
    return t + 0.09;
  },
  // a soft sung syllable falling a little (The Apology's "sor-ry"; a held visitor; a visitor smelling a Bloom when o.breathy)
  sigh(ac, out, t, f, dur, gain, o) {
    const end = t + dur + 0.3, lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(4000, f * 5); lp.Q.value = 0.7;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.04); g.gain.setTargetAtTime(0, t + dur * 0.7, dur * 0.25); lp.connect(g); g.connect(out);
    const a = osc(ac, 'triangle', f, t, end); a.frequency.setValueAtTime(f * 1.015, t); a.frequency.exponentialRampToValueAtTime(f * 0.985, t + dur); a.connect(lp);
    if (o && o.breathy) { const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 0.8; const n = noise(ac); n.connect(bp); const ng = ac.createGain(); ng.gain.value = 1.5; bp.connect(ng); ng.connect(g); n.start(t); n.stop(end); }
    return end;
  },
  // a small voice (each of the Excuses)
  small(ac, out, t, f, dur, gain) {
    const end = t + dur + 0.2, lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = f * 4;
    lp.connect(env(ac, t, 0.006, gain, dur, out)); const a = osc(ac, 'square', f, t, end); a.frequency.setValueAtTime(f * 0.97, t); a.frequency.exponentialRampToValueAtTime(f, t + 0.04); a.connect(lp);
    return end;
  },
  // a twin's voice: one sung tone, half of a person
  twin(ac, out, t, f, dur, gain) {
    const end = t + dur + 0.35, lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = f * 3; lp.Q.value = 1;
    const g = env(ac, t, 0.025, gain, dur + 0.15, out); lp.connect(g);
    osc(ac, 'sawtooth', f, t, end).connect(lp); const s = ac.createGain(); s.gain.value = 0.6; osc(ac, 'sine', f, t, end).connect(s); s.connect(g);
    return end;
  },
  // a quick intake of breath
  intake(ac, out, t, f, dur, gain) {
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2; bp.frequency.setValueAtTime(700, t); bp.frequency.exponentialRampToValueAtTime(2300, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + dur * 0.85); g.gain.setTargetAtTime(0, t + dur * 0.85, 0.02); bp.connect(g); g.connect(out);
    const n = noise(ac); n.connect(bp); n.start(t); n.stop(t + dur + 0.1);
    return t + dur + 0.1;
  },
  // the arch: a soft whoosh crossing from o.pan to o.to
  whoosh(ac, out, t, f, dur, gain, o) {
    const end = t + dur + 0.1, bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9;
    bp.frequency.setValueAtTime(500, t); bp.frequency.exponentialRampToValueAtTime(1500, t + dur / 2); bp.frequency.exponentialRampToValueAtTime(600, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + dur / 2); g.gain.linearRampToValueAtTime(0, t + dur);
    const n = noise(ac); n.connect(bp); bp.connect(g); n.start(t); n.stop(end);
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.setValueAtTime(o && o.pan || 0, t); p.pan.linearRampToValueAtTime(o && o.to || 0, t + dur); g.connect(p); p.connect(out); } else g.connect(out);
    return end;
  },
  // a glass tipped: a short liquid glide with a glug in it
  pour(ac, out, t, f, dur, gain) {
    const end = t + dur + 0.2, g = env(ac, t, 0.01, gain, dur, out), a = osc(ac, 'sine', f * 0.7, t, end); a.frequency.exponentialRampToValueAtTime(f * 1.4, t + dur);
    const am = ac.createGain(); am.gain.value = 0.5; const l = osc(ac, 'sine', 22, t, end), lg = ac.createGain(); lg.gain.value = 0.5; l.connect(lg); lg.connect(am.gain);
    a.connect(am); am.connect(g);
    return end;
  },
  // a swallow: a short dull drop in pitch
  gulp(ac, out, t, f, dur, gain) {
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(env(ac, t, 0.006, gain, 0.08, out));
    const a = osc(ac, 'sine', f, t, t + 0.2); a.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.1); a.connect(lp);
    return t + 0.2;
  },
  // the Lifeboat Egg: the egg's round tone, rocking slowly
  rock(ac, out, t, f, dur, gain) {
    const end = t + dur + 0.6, g = env(ac, t, 0.01, gain, dur, null), trem = ac.createGain(); trem.gain.value = 0.6;
    const l = osc(ac, 'sine', 1.6, t, end), lg = ac.createGain(); lg.gain.value = 0.4; l.connect(lg); lg.connect(trem.gain);
    osc(ac, 'sine', f, t, end).connect(g); g.connect(trem); trem.connect(out);
    return end;
  },
  // Bloom: a soft opening chord tone; with o.breath, a breathy top above it
  bloom(ac, out, t, f, dur, gain, o) {
    const end = t + dur + 1, g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.35); g.gain.setTargetAtTime(0, t + dur * 0.6, 0.35); g.connect(out);
    osc(ac, 'triangle', f, t, end).connect(g); const s = ac.createGain(); s.gain.value = 0.5; osc(ac, 'sine', f * 2, t, end).connect(s); s.connect(g);
    if (o && o.breath) { const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 8; bp.Q.value = 2; const n = noise(ac), ng = ac.createGain(); ng.gain.value = 1.2; n.connect(bp); bp.connect(ng); ng.connect(g); n.start(t); n.stop(end); }
    return end;
  },
  // Potato's Breath: a long low exhale (darkening noise) on the potato's D3
  exhale(ac, out, t, f, dur, gain) {
    const end = t + dur + 0.6, lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.6; lp.frequency.setValueAtTime(1600, t); lp.frequency.exponentialRampToValueAtTime(260, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.2); g.gain.setTargetAtTime(0, t + dur * 0.6, dur * 0.25); g.connect(out);
    const n = noise(ac); n.connect(lp); lp.connect(g); n.start(t); n.stop(end);
    const s = ac.createGain(); s.gain.value = 0.35; osc(ac, 'sine', f, t, end).connect(s); s.connect(g);
    return end;
  },
  // Coral: a brittle glassy tick
  coral(ac, out, t, f, dur, gain) {
    osc(ac, 'sine', f * 2, t, t + 0.12).connect(env(ac, t, 0.0005, gain, 0.05, out));
    osc(ac, 'sine', f * 2 * 2.76, t, t + 0.08).connect(env(ac, t, 0.0005, gain * 0.5, 0.02, out));
    return t + 0.12;
  },
  // a coat: a rustle of cloth (four soft scuffs)
  rustle(ac, out, t, f, dur, gain) {
    for (let i = 0; i < 4; i++) {
      const s = t + i * dur / 4.5, bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2200 + (i % 2) * 900; bp.Q.value = 1.1;
      const n = noise(ac); n.connect(bp); bp.connect(env(ac, s, 0.01, gain * (i % 2 ? 0.7 : 1), 0.05, out)); n.start(s); n.stop(s + 0.08);
    }
    return t + dur + 0.05;
  },
  // ---- nights five and six (fourth sound pass) ----
  // a breath drawn in: noise through a band rising, the level climbing to the top and stopping (the gust lets it out)
  inhale(ac, out, t, f, dur, gain) {
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9; bp.frequency.setValueAtTime(500, t); bp.frequency.exponentialRampToValueAtTime(1800, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + Math.min(0.012, dur * 0.2)); g.gain.linearRampToValueAtTime(gain * 1.4, t + dur * 0.9); g.gain.setTargetAtTime(0, t + dur * 0.9, 0.03); bp.connect(g); g.connect(out);
    const n = noise(ac); n.connect(bp); n.start(t); n.stop(t + dur + 0.15);
    return t + dur + 0.15;
  },
  // a Thing lifted by the wind: an airy little rise on its note (a breathy band and a soft sine a step under it, sliding up)
  lift(ac, out, t, f, dur, gain) {
    const end = t + dur + 0.2, g = env(ac, t, 0.04, gain, dur, out);
    const a = osc(ac, 'sine', f * 0.94, t, end); a.frequency.exponentialRampToValueAtTime(f, t + dur * 0.6); const ag = ac.createGain(); ag.gain.value = 0.5; a.connect(ag); ag.connect(g);
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 6; const n = noise(ac); n.connect(bp); const ng = ac.createGain(); ng.gain.value = 3; bp.connect(ng); ng.connect(g); n.start(t); n.stop(end);
    return end;
  },
  // a soft rumble of steps (a Rolling Spud): low noise stepping eight times a second, as long as the roll lasts
  rumble(ac, out, t, f, dur, gain) {
    const end = t + dur + 0.15, lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220; lp.Q.value = 1.5;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.05); g.gain.setValueAtTime(gain, t + dur); g.gain.setTargetAtTime(0, t + dur, 0.05); g.connect(out);
    const am = ac.createGain(); am.gain.value = 0.6; const l = osc(ac, 'square', 8, t, end), lg = ac.createGain(); lg.gain.value = 0.4; l.connect(lg); lg.connect(am.gain);
    const n = noise(ac); n.connect(lp); const k = ac.createGain(); k.gain.value = 3; lp.connect(k); k.connect(am); am.connect(g); n.start(t); n.stop(end);
    const s = osc(ac, 'sine', hz(f), t, end), sg = ac.createGain(); sg.gain.value = 0.3; s.connect(sg); sg.connect(am);
    return end;
  },
  // a clear whistle; with o.rise, a long whistle rising a fifth over the whole flight (a Flying Fish)
  whistle(ac, out, t, f, dur, gain, o) {
    const end = t + dur + 0.2, g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.03); g.gain.setValueAtTime(gain, t + dur); g.gain.setTargetAtTime(0, t + dur, 0.05); g.connect(out);
    const a = osc(ac, 'sine', o && o.rise ? f * 0.75 : f, t, end); if (o && o.rise) a.frequency.exponentialRampToValueAtTime(f * 1.12, t + dur); a.connect(g);
    const v = osc(ac, 'sine', 5.8, t, end), vg = ac.createGain(); vg.gain.value = f * 0.008; v.connect(vg); vg.connect(a.frequency);
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 8; const n = noise(ac); n.connect(bp); const ng = ac.createGain(); ng.gain.value = 0.8; bp.connect(ng); ng.connect(g); n.start(t); n.stop(end);
    return end;
  },
  // one wooden tock (the clock; a Tumbler's knocks): a short hollow strike, no metal
  tock(ac, out, t, f, dur, gain) {
    const end = t + 0.15, g = env(ac, t, 0.001, gain, 0.05, out);
    const a = osc(ac, 'sine', f * 2, t, end); a.frequency.exponentialRampToValueAtTime(f * 1.9, t + 0.03); a.connect(g);
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 5; bp.Q.value = 4; const n = noise(ac); n.connect(bp); bp.connect(env(ac, t, 0.0005, gain * 0.6, 0.012, out)); n.start(t); n.stop(t + 0.02);
    return end;
  },
  // a loose run of knocks for as long as a Tumbler rolls (uneven, so it tumbles rather than ticks)
  knocks(ac, out, t, f, dur, gain) {
    const gaps = [0.11, 0.16, 0.09, 0.2, 0.13, 0.1, 0.18];
    let s = t, i = 0;
    while (s < t + dur && i < 24) { VOICES.tock(ac, out, s, f * [1, 1.12, 0.89, 1.06][i % 4], 0.08, gain * (i % 3 ? 0.7 : 1)); s += gaps[i % gaps.length]; i++; }
    return t + dur + 0.15;
  },
  // a seedling falling: a tiny pluck sliding down
  seedfall(ac, out, t, f, dur, gain) {
    const end = t + Math.min(dur, 0.5) + 0.2, a = osc(ac, 'triangle', f, t, end); a.frequency.exponentialRampToValueAtTime(f * 0.7, t + Math.min(dur, 0.5));
    a.connect(env(ac, t, 0.002, gain, Math.min(dur, 0.5), out));
    return end;
  },
  // a quiet touchdown: a soft low pat
  touch(ac, out, t, f, dur, gain) {
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; const n = noise(ac); n.connect(lp); lp.connect(env(ac, t, 0.003, gain, 0.04, out)); n.start(t); n.stop(t + 0.08);
    osc(ac, 'sine', 120, t, t + 0.12).connect(env(ac, t, 0.003, gain * 0.8, 0.06, out));
    return t + 0.12;
  },
  // paper fluttering: quick soft bursts high up
  flutter(ac, out, t, f, dur, gain) {
    const n = Math.max(3, Math.round(dur / 0.04));
    for (let i = 0; i < n; i++) {
      const s = t + i * dur / n, bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3000 + (i % 3) * 700; bp.Q.value = 1.5;
      const x = noise(ac); x.connect(bp); bp.connect(env(ac, s, 0.002, gain * (0.6 + 0.4 * ((i * 7) % 3) / 2), 0.012, out)); x.start(s); x.stop(s + 0.03);
    }
    return t + dur + 0.05;
  },
  // a sail filling: noise swelling and opening up
  sail(ac, out, t, f, dur, gain) {
    const end = t + dur + 0.3, lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.8; lp.frequency.setValueAtTime(300, t); lp.frequency.exponentialRampToValueAtTime(1400, t + dur * 0.7);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + dur * 0.7); g.gain.setTargetAtTime(0, t + dur * 0.7, 0.12); lp.connect(g); g.connect(out);
    const n = noise(ac); n.connect(lp); n.start(t); n.stop(end);
    return end;
  },
  // the clock wound again: one tiny tick
  tic(ac, out, t, f, dur, gain) {
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3200; bp.Q.value = 6;
    const n = noise(ac); n.connect(bp); bp.connect(env(ac, t, 0.0005, gain, 0.008, out)); n.start(t); n.stop(t + 0.015);
    return t + 0.03;
  },
  // the jar's glass lid: a small clink and a low hollow thunk under it
  lid(ac, out, t, f, dur, gain) {
    VOICES.glass(ac, out, t, f, 0.3, gain * 0.7);
    osc(ac, 'sine', 180, t, t + 0.15).connect(env(ac, t, 0.002, gain, 0.05, out));
    return t + 0.6;
  },
  // a coin: a bright short metallic tick on the note
  coin(ac, out, t, f, dur, gain) {
    [[2, 1, 0.08], [2 * 2.76, 0.4, 0.04], [2 * 5.1, 0.2, 0.02]].forEach(([r, a, d]) => osc(ac, 'sine', f * r, t, t + 0.25).connect(env(ac, t, 0.0005, gain * a, d, out)));
    return t + 0.25;
  },
  // Salt's hiss
  hiss(ac, out, t, f, dur, gain) {
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 4500;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.03); g.gain.setTargetAtTime(0, t + dur * 0.4, dur * 0.25); hp.connect(g); g.connect(out);
    const n = noise(ac); n.connect(hp); n.start(t); n.stop(t + dur + 0.2);
    return t + dur + 0.2;
  },
  // a hollow drop down a well (a bloop falling, two fainter echoes); o.back: the same drop backwards (rising, swelling, cut)
  drop(ac, out, t, f, dur, gain, o) {
    const back = o && o.back;
    for (let i = 0; i < 3; i++) {
      const s = back ? t + (2 - i) * 0.12 : t + i * 0.16, a = gain * [1, 0.4, 0.18][i], e = 0.22;
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 3;
      const x = osc(ac, 'sine', back ? f * 2 : f * 4, s, s + e + 0.1); x.frequency.exponentialRampToValueAtTime(back ? f * 4 : f * 2, s + e); x.connect(bp);
      const g = ac.createGain(); g.connect(out); bp.connect(g);
      if (back) { g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(a, s + e); g.gain.linearRampToValueAtTime(0, s + e + 0.015); }
      else { g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(a, s + 0.004); g.gain.setTargetAtTime(0, s + 0.004, 0.06); }
    }
    return t + 0.7;
  },
  // eyes opening: a tiny bright blink
  blink(ac, out, t, f, dur, gain) {
    osc(ac, 'sine', f, t, t + 0.1).connect(env(ac, t, 0.001, gain, 0.025, out));
    return t + 0.1;
  },
  // a muffled rattle (the Bent sack): dull knocks inside cloth
  rattle(ac, out, t, f, dur, gain) {
    for (let i = 0; i < 7; i++) {
      const s = t + i * dur / 7 + (i % 2) * 0.012, lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600;
      const n = noise(ac); n.connect(lp); lp.connect(env(ac, s, 0.001, gain * (i % 3 ? 0.6 : 1), 0.015, out)); n.start(s); n.stop(s + 0.03);
    }
    return t + dur + 0.05;
  },
};
export const BANDS = { tuber: [30, 220], fish: [500, 4000], plant: [200, 1400], walker: [400, 3000], egg: [500, 6000], bone: [250, 1000], tap: [450, 6000] };

// the graph: voices -> (melodic | drones, which duck | dull | choir | hum) -> master gain -> limiter -> soft clip (peak <= 0.84) -> out
export function buildGraph(ac) {
  const master = ac.createGain(); master.gain.value = 0.7;
  const lim = ac.createDynamicsCompressor();
  lim.threshold.value = -8; lim.knee.value = 4; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.15;
  const clip = ac.createWaveShaper(); const c = new Float32Array(1025);
  for (let i = 0; i < c.length; i++) { const x = (i / 512) - 1; c[i] = 0.84 * Math.tanh(1.2 * x) / Math.tanh(1.2); }
  clip.curve = c;
  const mel = ac.createGain(), drones = ac.createGain(), out = ac.createGain();
  mel.connect(master); drones.connect(master); master.connect(lim); lim.connect(clip); clip.connect(out); out.connect(ac.destination);
  // night two's buses: yesterday's voices (an octave down and dull), the choirs (with a meter for the tests), the lamp's hum, the hands
  const dull = ac.createBiquadFilter(); dull.type = 'lowpass'; dull.frequency.value = 650; dull.Q.value = 0.5; dull.connect(master);
  const choir = ac.createGain(); choir.connect(master);
  const meter = ac.createAnalyser(); meter.fftSize = 2048; meter.smoothingTimeConstant = 0; choir.connect(meter);
  const hum = ac.createGain(); hum.connect(drones);
  const air = ac.createGain(); air.connect(master);
  return { ac, master, mel, drones, out, dull, choir, meter, hum, air };
}
// play one order on a graph at audio time t; returns the end time (drones excluded)
export function playOrder(G, o, t, live) {
  const ac = G.ac;
  if (o.voice === 'drone') {
    if (live.drones.has(o.key)) return t;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.gain, t + 1.5);
    const duck = ac.createGain(), ruf = ac.createGain(); g.connect(ruf); ruf.connect(duck); duck.connect(G.drones);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320; lp.connect(g);
    const f = hz(o.note), a = osc(ac, 'sawtooth', f, t, t + 3600), b = osc(ac, 'sawtooth', o.twin ? f : f * 1.004, t, t + 3600), s = osc(ac, 'sine', f / 2, t, t + 3600);
    a.connect(lp); b.connect(lp); s.connect(g);
    const src = [];
    if (o.hungry) { // The Appetite: the filter chews slowly (a hungry hum)
      lp.frequency.value = 260; lp.Q.value = 4;
      const l = osc(ac, 'sine', 0.7, t, t + 3600), lg = ac.createGain(); lg.gain.value = 140; l.connect(lg); lg.connect(lp.frequency); src.push(l);
    }
    live.drones.set(o.key, { g, duck, ruf, oscs: [a, b, s], src, f, twin: !!o.twin, beat: 0, held: false });
    return t;
  }
  if (o.voice === 'weather') return weatherNode(G, o, t, live);
  if (o.voice === 'creditor') return creditorNode(G, o, t, live);
  if (o.voice === 'ruffle') { // a gust's hit: the visitor's drone ruffled for a moment (its level and pitch shaken, then still)
    const d = live.drones.get(o.key); if (!d) return t;
    const r = d.ruf || d.g;
    if (d.ruf) { r.gain.cancelScheduledValues(t); r.gain.setValueAtTime(1, t); for (let i = 1; i <= 8; i++) r.gain.linearRampToValueAtTime(i % 2 ? 0.45 : 1, t + i * o.dur / 8); }
    for (const x of d.oscs) if (x.detune) { x.detune.cancelScheduledValues(t); x.detune.setValueAtTime(0, t); for (let i = 1; i <= 6; i++) x.detune.linearRampToValueAtTime(i === 6 ? 0 : (i % 2 ? 35 : -35), t + i * o.dur / 6); }
    return t + o.dur;
  }
  if (o.voice === 'tide') return tideNode(G, o, t, live);
  if (o.voice === 'pond') return pond(G, o, t, live);
  if (o.voice === 'resolve' || o.voice === 'hush') {
    const keys = o.voice === 'hush' ? [...live.drones.keys()] : [o.key];
    for (const k of keys) {
      const d = live.drones.get(k); if (!d) continue;
      live.drones.delete(k);
      if (o.voice === 'resolve') for (const x of d.oscs) { if (!x.frequency) continue; const f0 = x.frequency.value; x.frequency.setValueAtTime(f0, t); x.frequency.exponentialRampToValueAtTime(f0 * hz(o.note) / hz(38), t + 0.6); }
      d.g.gain.cancelScheduledValues(t); d.g.gain.setValueAtTime(d.g.gain.value, t); d.g.gain.setTargetAtTime(0, t + (o.voice === 'resolve' ? 0.5 : 0), 0.35);
      for (const x of d.oscs.concat(d.src || [])) x.stop(t + 3);
    }
    return t;
  }
  if (o.voice === 'swell' || o.voice === 'swellJoin') return swell(G, o, t, live);
  const v = VOICES[o.voice]; if (!v) return t;
  const melodic = MELODIC.indexOf(o.voice) >= 0 && !o.dull;
  if (melodic) {
    live.mel = live.mel.filter((e) => e > t);
    if (live.mel.length >= MAX_MELODIC) { live.dropped++; return t; } // never more than six melodic voices sounding at once
  }
  const f = o.voice === 'thud' ? o.note : hz(o.note);
  let dest = o.dull && G.dull ? G.dull : G.mel;
  if (o.stop && live.glides) { const gl = live.glides.get(o.stop); if (gl) { gl.g.gain.cancelScheduledValues(t); gl.g.gain.setValueAtTime(gl.g.gain.value, t); gl.g.gain.setTargetAtTime(0, t, 0.04); live.glides.delete(o.stop); } }
  if (o.key && o.to !== undefined && live.glides) { // a glide: stopped by its landing, panned along its flight
    const g = ac.createGain(); g.gain.value = 1;
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.setValueAtTime(o.pan || 0, t); p.pan.linearRampToValueAtTime(o.to || 0, t + o.dur); g.connect(p); p.connect(dest); } else g.connect(dest);
    live.glides.set(o.key, { g, end: t + o.dur });
    for (const [k, x] of live.glides) if (x.end < t - 5) live.glides.delete(k);
    return v(ac, g, t, f, o.dur, o.gain, o);
  }
  if (o.pan && o.voice !== 'whoosh' && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = o.pan; p.connect(dest); dest = p; }
  const end = v(ac, dest, t, f, o.dur, o.gain, o);
  if (melodic) live.mel.push(end);
  if (o.voice === 'tap') { // drones duck under knocks
    const dg = G.drones.gain; dg.cancelScheduledValues(t); dg.setTargetAtTime(0.3, t, 0.01); dg.setTargetAtTime(1, t + 0.25, 0.15);
  }
  return end;
}

// Yesterday's hand: breath drawn in above the roof. The level rises as a square curve and peaks on the fall's time (t + dur),
// then lets go: a rehearsal fades into nothing, a real one drops fast under the fall. A join stretches the newest swell.
function swellEnv(g, t, from, peak, dur, airy, join) {
  // an exponential rise (it hurries at the end, like a breath drawn in) peaking at t + dur; ramps, never curves, so a join that
  // cuts a running swell (cancelAndHold) can never collide with it
  if (join && g.gain.cancelAndHoldAtTime) g.gain.cancelAndHoldAtTime(t); else { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(from, 1e-4), t); }
  g.gain.exponentialRampToValueAtTime(peak, t + Math.max(0.05, dur));
  g.gain.setTargetAtTime(0, t + Math.max(0.05, dur), airy ? 0.25 : 0.05);
}
function swell(G, o, t, live) {
  const ac = G.ac;
  if (o.voice === 'swellJoin') {
    const s = live.swells.get(o.key); if (!s) return t;
    const now = Math.max(t, ac.currentTime), from = Math.min(s.peak, Math.max(0, s.g.gain.value));
    swellEnv(s.g, now, from, s.peak, Math.max(0.05, s.peakAt - now + (o.extra || 0)), s.airy, true);
    s.peakAt = now + Math.max(0.05, s.peakAt - now + (o.extra || 0));
    for (const x of s.src) x.stop(s.peakAt + 2);
    return s.peakAt;
  }
  const g = ac.createGain(); g.connect(G.air);
  const bp = ac.createBiquadFilter(); bp.type = o.airy ? 'bandpass' : 'lowpass'; bp.Q.value = o.airy ? 0.8 : 0.7;
  bp.frequency.setValueAtTime(o.airy ? 900 : 180, t); bp.frequency.exponentialRampToValueAtTime(o.airy ? 2400 : 520, t + o.dur);
  const n = noise(ac); n.connect(bp); bp.connect(g); n.start(t);
  const src = [n];
  if (!o.airy) { const s = osc(ac, 'sine', hz(o.note), t, t + o.dur + 2), sg = ac.createGain(); sg.gain.value = 0.35; s.connect(sg); sg.connect(g); src.push(s); }
  for (const x of src) x.stop(t + o.dur + 2);
  swellEnv(g, t, 1e-4, o.gain, o.dur, o.airy);
  live.swells.set(o.key, { g, peak: o.gain, peakAt: t + o.dur, airy: o.airy, src });
  for (const [k, s] of live.swells) if (s.peakAt < t - 3) live.swells.delete(k);
  return t + o.dur;
}

// The Tide: a low wash of water swelling and falling every four seconds, the notes of what it carries faint inside.
function tideNode(G, o, t, live) {
  const ac = G.ac;
  if (live.drones.has(o.key)) return t;
  const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 2);
  const duck = ac.createGain(); g.connect(duck);
  const pan = ac.createStereoPanner ? ac.createStereoPanner() : null; if (pan) { duck.connect(pan); pan.connect(G.drones); } else duck.connect(G.drones);
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; lp.Q.value = 0.4;
  const swell = ac.createGain(); swell.gain.value = o.gain * 0.55; // 0.55 +- 0.45 of the wash level
  const lfo = osc(ac, 'sine', 1 / 4, t, t + 3600), lg = ac.createGain(); lg.gain.value = o.gain * 0.45; lfo.connect(lg); lg.connect(swell.gain);
  const n = noise(ac); n.connect(lp); lp.connect(swell); swell.connect(g); n.start(t); n.stop(t + 3600);
  const lfo2 = ac.createGain(); lfo2.gain.value = 140; lfo.connect(lfo2); lfo2.connect(lp.frequency); // the wash brightens as it swells
  const inner = ac.createBiquadFilter(); inner.type = 'lowpass'; inner.frequency.value = 700; inner.connect(g);
  const notes = [];
  for (let i = 0; i < 4; i++) { const x = osc(ac, 'triangle', 220, t, t + 3600), xg = ac.createGain(); xg.gain.value = 0; x.connect(xg); xg.connect(inner); notes.push({ x, xg }); }
  live.drones.set(o.key, { g, duck, pan, oscs: [lfo, n].concat(notes.map((q) => q.x)), notes, lp, tide: o.tide, n0: '' });
  return t;
}
// emptied: the wash runs out (closes and falls) into a still low D that fades: the pond
function pond(G, o, t, live) {
  const ac = G.ac, d = live.drones.get(o.key);
  if (d) {
    live.drones.delete(o.key);
    d.lp.frequency.cancelScheduledValues(t); d.lp.frequency.setValueAtTime(d.lp.frequency.value, t); d.lp.frequency.exponentialRampToValueAtTime(90, t + 1.2);
    d.g.gain.cancelScheduledValues(t); d.g.gain.setValueAtTime(d.g.gain.value, t); d.g.gain.setTargetAtTime(0, t + 0.3, 0.35);
    for (const x of d.oscs) x.stop(t + 3);
  }
  const f = hz(o.note) * 2, g = ac.createGain(); g.gain.setValueAtTime(0, t + 0.6); g.gain.linearRampToValueAtTime(o.gain, t + 1.2); g.gain.setTargetAtTime(0, t + 1.6, o.dur / 4); g.connect(G.drones);
  osc(ac, 'sine', f, t, t + o.dur + 3).connect(g); const tg = ac.createGain(); tg.gain.value = 0.2; osc(ac, 'triangle', f * 2, t, t + o.dur + 3).connect(tg); tg.connect(g);
  return t + o.dur;
}
// The Weather: wind across a bottle. Noise rung through two narrow bands a fifth apart (D3 and A3), breathing slowly; what it carries
// hums faintly inside (the Tide's carried notes, the same code). Held by a whistle: the fifth falls silent, the D alone.
function weatherNode(G, o, t, live) {
  const ac = G.ac;
  if (live.drones.has(o.key)) return t;
  const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 2);
  const ruf = ac.createGain(), duck = ac.createGain(); g.connect(ruf); ruf.connect(duck);
  const pan = ac.createStereoPanner ? ac.createStereoPanner() : null; if (pan) { duck.connect(pan); pan.connect(G.drones); } else duck.connect(G.drones);
  const n = noise(ac); n.start(t); n.stop(t + 3600);
  const lfo = osc(ac, 'sine', 0.23, t, t + 3600);
  const bands = [];
  WEATHER.notes.forEach((m, i) => {
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = hz(m); bp.Q.value = 25;
    const bg = ac.createGain(); bg.gain.value = o.gain * (i ? 2.2 : 3.2); n.connect(bp); bp.connect(bg); bg.connect(g);
    const lg = ac.createGain(); lg.gain.value = o.gain * 1.2; lfo.connect(lg); lg.connect(bg.gain);
    bands.push(bg);
  });
  const air = ac.createBiquadFilter(); air.type = 'bandpass'; air.frequency.value = 900; air.Q.value = 0.7; const ag = ac.createGain(); ag.gain.value = o.gain * 0.12; n.connect(air); air.connect(ag); ag.connect(g);
  const inner = ac.createBiquadFilter(); inner.type = 'lowpass'; inner.frequency.value = 700; inner.connect(g);
  const notes = [];
  for (let i = 0; i < 4; i++) { const x = osc(ac, 'triangle', 220, t, t + 3600), xg = ac.createGain(); xg.gain.value = 0; x.connect(xg); xg.connect(inner); notes.push({ x, xg }); }
  live.drones.set(o.key, { g, ruf, duck, pan, oscs: notes.map((q) => q.x), src: [n, lfo], notes, fifth: bands[1], fifthGain: o.gain * 2.2, weather: true, n0: '', held: false });
  return t;
}
// The Creditor walks backwards: a slow figure falling (A3 G3 F3 D3), each note swelling and ending sharply, kept going frame by frame
function creditorNode(G, o, t, live) {
  const ac = G.ac;
  if (live.drones.has(o.key)) return t;
  const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1);
  const ruf = ac.createGain(), duck = ac.createGain(); g.connect(ruf); ruf.connect(duck); duck.connect(G.drones);
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(g);
  const sub = osc(ac, 'sine', hz(o.note), t, t + 3600), sg = ac.createGain(); sg.gain.value = o.gain * 0.5; sub.connect(sg); sg.connect(g);
  live.drones.set(o.key, { g, ruf, duck, oscs: [sub], src: [], lp, figure: o.figure, each: o.each, gain: o.gain, next: t + 0.3, i: 0, held: false });
  return t;
}
function creditorRun(G, d, t) {
  const ac = G.ac;
  while (d.next < t + 0.4) {
    const s = d.next, e = d.each * 0.9, m = d.figure[d.held ? 0 : d.i % d.figure.length];
    const x = osc(ac, 'triangle', hz(m), s, s + e + 0.05), y = osc(ac, 'sine', hz(m) * 2, s, s + e + 0.05), yg = ac.createGain(); yg.gain.value = 0.3;
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(d.gain, s + e); g.gain.linearRampToValueAtTime(0, s + e + 0.02);
    x.connect(g); y.connect(yg); yg.connect(g); g.connect(d.lp);
    d.i++; d.next = s + d.each;
  }
}
// rain: soft noise and small drops, one bed for every rain at once
let dropBuf = null;
function drops(ac) {
  if (!dropBuf || dropBuf.sampleRate !== ac.sampleRate) {
    const sr = ac.sampleRate; dropBuf = ac.createBuffer(1, sr * 2, sr); const d = dropBuf.getChannelData(0); let s = 777;
    const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
    for (let k = 0; k < 110; k++) { // 55 drops a second
      const at = Math.floor(rnd() * (d.length - sr * 0.02)), f = 1500 + rnd() * 3500, a = 0.2 + rnd() * 0.8, len = Math.floor(sr * (0.004 + rnd() * 0.008));
      for (let i = 0; i < len; i++) d[at + i] += a * Math.sin(2 * Math.PI * f * (1 + i / len * 0.3) * i / sr) * Math.exp(-i / (len / 4));
    }
  }
  const n = ac.createBufferSource(); n.buffer = dropBuf; n.loop = true; return n;
}
function rainNode(G) {
  const ac = G.ac, t = ac.currentTime, level = ac.createGain(); level.gain.value = 0;
  const pan = ac.createStereoPanner ? ac.createStereoPanner() : null; if (pan) { level.connect(pan); pan.connect(G.drones); } else level.connect(G.drones);
  const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 0.5; const bg = ac.createGain(); bg.gain.value = 0.35;
  const n = noise(ac); n.connect(bp); bp.connect(bg); bg.connect(level); n.start(t);
  const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1200; const dr = drops(ac); dr.connect(hp); hp.connect(level); dr.start(t);
  return { level, pan, src: [n, dr], on: false };
}
// the gusts: one bed of breath let out along the line (noise through a moving band), for every gust at once
function gustNode(G) {
  const ac = G.ac, t = ac.currentTime, level = ac.createGain(); level.gain.value = 0;
  const pan = ac.createStereoPanner ? ac.createStereoPanner() : null; if (pan) { level.connect(pan); pan.connect(G.drones); } else level.connect(G.drones);
  const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.8;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
  const n = noise(ac); n.connect(bp); bp.connect(lp); const k = ac.createGain(); k.gain.value = 2; lp.connect(k); k.connect(level); n.start(t);
  const l = osc(ac, 'sine', 3.1, t, t + 36000), lg = ac.createGain(); lg.gain.value = 350; l.connect(lg); lg.connect(bp.frequency); // it gusts unevenly
  return { level, pan, src: [n, l], on: false };
}
// a small held tone in the drone bus (a Yolk Sun's third, a captive's muffled hum, a breath's hiss, what the jar keeps)
function holdNode(G, kind, notes, gain, pan) {
  const ac = G.ac, t = ac.currentTime, g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + (kind === 'sun' ? 2.5 : 0.8));
  const p = pan !== undefined && ac.createStereoPanner ? ac.createStereoPanner() : null; if (p) { p.pan.value = pan; g.connect(p); p.connect(G.drones); } else g.connect(G.drones);
  const src = [];
  if (kind === 'breath') { const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 5200; bp.Q.value = 0.8; const n = noise(ac); n.connect(bp); bp.connect(g); n.start(t); src.push(n); }
  else {
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = kind === 'captive' || kind === 'jar' ? 300 : 1800; lp.connect(g);
    for (const m of notes) { const o = osc(ac, kind === 'captive' || kind === 'jar' ? 'triangle' : 'sine', hz(m), t, t + 3600); o.connect(lp); src.push(o); }
  }
  return { g, src };
}
function holdEnd(G, h, tc) { const t = G.ac.currentTime; h.g.gain.cancelScheduledValues(t); h.g.gain.setTargetAtTime(0, t, tc || 0.4); for (const x of h.src) x.stop(t + 3); }
function keep(G, map, list, kind) {
  const seen = new Set();
  for (const x of list) { seen.add(x.id); if (!map.has(x.id)) map.set(x.id, holdNode(G, kind, x.notes || [x.note], x.gain, x.pan)); }
  for (const [id, h] of map) if (!seen.has(id)) { holdEnd(G, h, kind === 'sun' ? 0.6 : 0.4); map.delete(id); }
}
// nights three and four, frame by frame: the twins' beating fifth and captives, The Apology's hold, the Tide's carried notes, rain
function continuous34(G, S, live, dbg) {
  const ac = G.ac, t = ac.currentTime;
  for (const [key, d] of live.drones) {
    const v = S.visitors[+key.slice(1)]; if (!v) continue;
    const lv = droneLevel(v, S.tick);
    if (d.lvl !== lv) { d.duck.gain.setTargetAtTime(lv, t, 0.08); d.lvl = lv; }
    const held = droneHeld(v, S.tick);
    if (d.twin) { const b = held ? 0 : twinDrone(v, S).beat; if (b !== d.beat) { d.oscs[1].frequency.setTargetAtTime(d.f + b, t, 0.3); d.beat = b; } }
    if (held !== d.held) { // stopped by a whistle (or a Shadow Twin): the drone holds one note until it walks on
      d.held = held;
      if (d.f && !d.twin) d.oscs[1].frequency.setTargetAtTime(held ? d.f : d.f * 1.004, t, 0.05);
      if (d.fifth) d.fifth.gain.setTargetAtTime(held ? 0 : d.fifthGain, t, 0.08);
      if (d.notes && d.weather) d.notes.forEach((q) => q.xg.gain.setTargetAtTime(held ? 0 : (q.on ? 0.007 : 0), t, 0.08));
      dbg.held.push({ key, held, at: t, tick: S.tick });
    }
    if (d.figure) creditorRun(G, d, t);
    if (d.notes) {
      const tv = tideVoice(v, S), sig = tv.notes.join(',');
      if (d.pan && Math.abs((d.px || 0) - tv.pan) > 0.05) { d.pan.pan.setTargetAtTime(tv.pan, t, 0.3); d.px = tv.pan; }
      if (sig !== d.n0) { d.notes.forEach((q, i) => { const on = i < tv.notes.length; q.on = on; if (on) q.x.frequency.setTargetAtTime(hz(tv.notes[i]), t, 0.05); q.xg.gain.setTargetAtTime(on && !d.held ? tv.noteGain : 0, t, 0.3); }); d.n0 = sig; }
    }
  }
  const rb = rainBed(S);
  if (rb.on && !live.rain) live.rain = rainNode(G);
  if (live.rain && rb.on !== live.rain.on) {
    live.rain.level.gain.cancelScheduledValues(t); live.rain.level.gain.setTargetAtTime(rb.on ? rb.gain : 0, t, rb.on ? 0.06 : RAIN.fade);
    live.rain.on = rb.on; dbg.rain.push({ on: rb.on, at: t, perf: performance.now(), tick: S.tick });
  }
  if (live.rain && live.rain.pan && rb.on) live.rain.pan.pan.setTargetAtTime(rb.pan, t, 0.2);
  keep(G, live.suns, suns(S), 'sun');
  keep(G, live.breaths, breaths(S), 'breath');
  keep(G, live.captives, captives(S), 'captive');
  keep(G, live.jars, jars(S), 'jar');
  // the gusts' bed (night five)
  const gb = gustBed(S);
  if (gb.on && !live.gust) live.gust = gustNode(G);
  if (live.gust && gb.on !== live.gust.on) {
    live.gust.level.gain.cancelScheduledValues(t); live.gust.level.gain.setTargetAtTime(gb.on ? gb.gain : 0, t, gb.on ? 0.03 : GUST.fade);
    live.gust.on = gb.on; dbg.gust.push({ on: gb.on, at: t, perf: performance.now(), tick: S.tick });
    if (dbg.gust.length > 400) dbg.gust.splice(0, 200);
  }
  if (live.gust && live.gust.pan && gb.on) live.gust.pan.pan.setTargetAtTime(gb.pan, t, 0.05);
}

// The continuous voices of night two, kept alive frame by frame from the state: Moth Choirs, the lamp's hum, Lantern Fish.
function choirNode(G, v) {
  const ac = G.ac, t = ac.currentTime;
  const level = ac.createGain(); level.gain.value = 0;
  const pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
  if (pan) { level.connect(pan); pan.connect(G.choir); } else level.connect(G.choir);
  const voices = [];
  for (let i = 0; i < 4; i++) {
    const o = osc(ac, 'sawtooth', 220, t, t + 3600), vg = ac.createGain(); vg.gain.value = 0;
    const dark = ac.createBiquadFilter(); dark.type = 'lowpass'; dark.frequency.value = 500; dark.Q.value = 0.5;
    const dg = ac.createGain(); dg.gain.value = 0.5; o.connect(dark); dark.connect(dg); dg.connect(vg);
    const fg = ac.createGain(); fg.gain.value = 0;
    for (const [ff, q, a] of [[700, 9, 1], [1150, 11, 0.6], [2600, 14, 0.25]]) { // "ah"
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = q; const ag = ac.createGain(); ag.gain.value = a * 2.2; o.connect(bp); bp.connect(ag); ag.connect(fg);
    }
    fg.connect(vg); vg.connect(level);
    const lfo = osc(ac, 'sine', 0.3 + i * 0.13, t, t + 3600), lg = ac.createGain(); lg.gain.value = 0; lfo.connect(lg); lg.connect(o.detune);
    voices.push({ o, vg, dg, fg, lg, lfo });
  }
  const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 650; bp.Q.value = 0.9; // breath, low and soft: the light is what brightens it
  const n = noise(ac); n.start(t); n.stop(t + 3600); const bg = ac.createGain(); bg.gain.value = 0; n.connect(bp); bp.connect(bg); bg.connect(level);
  return { level, pan, voices, n, bg, solid: null, n0: -1 };
}
function choirSet(G, c, cv, first) {
  const ac = G.ac, t = ac.currentTime, tc = first ? 0.01 : 0.035; // 0.035 s: 99% of the way in about 160 ms
  c.level.gain.setTargetAtTime(1, t, tc);
  if (c.pan) c.pan.pan.setTargetAtTime(cv.pan, t, 0.2);
  c.bg.gain.setTargetAtTime(cv.breath * 0.03, t, tc);
  for (let i = 0; i < 4; i++) {
    const v = c.voices[i], on = i < cv.notes.length;
    if (on) v.o.frequency.setTargetAtTime(hz(cv.notes[i]), t, first ? 0.001 : 0.08);
    v.vg.gain.setTargetAtTime(on ? cv.gain : 0, t, on ? tc : 0.25);
    v.fg.gain.setTargetAtTime(cv.vowel, t, tc); v.dg.gain.setTargetAtTime(1 - cv.vowel * 0.8, t, tc);
    v.lg.gain.setTargetAtTime(cv.detune, t, tc);
  }
}
function choirEnd(G, c) {
  const t = G.ac.currentTime; c.level.gain.cancelScheduledValues(t); c.level.gain.setTargetAtTime(0, t, 0.3);
  for (const v of c.voices) { v.o.stop(t + 2); v.lfo.stop(t + 2); } c.n.stop(t + 2);
}
function continuous(G, S, live, dbg) {
  const ac = G.ac, t = ac.currentTime;
  continuous34(G, S, live, dbg);
  // the Moth Choirs
  const moths = S.over ? [] : S.visitorIds.map((id) => S.visitors[id]).filter((v) => v && v.kind === 'moths' && v.state === 'walk');
  const seen = new Set();
  for (const v of moths) {
    seen.add(v.id);
    const cv = choirVoice(v, moths.length);
    let c = live.choirs.get(v.id), first = false;
    if (!c) { c = choirNode(G, v); live.choirs.set(v.id, c); first = true; }
    if (first || c.solid !== !!v.solid || c.n0 !== cv.notes.length || Math.abs((c.x || 0) - v.x) > 0.25 || c.count !== moths.length) {
      choirSet(G, c, cv, first); c.solid = !!v.solid; c.n0 = cv.notes.length; c.x = v.x; c.count = moths.length;
      dbg.choir.push({ id: v.id, solid: c.solid, n: c.n0, at: t, perf: performance.now() });
      if (dbg.choir.length > 400) dbg.choir.splice(0, 200);
    }
  }
  for (const [id, c] of live.choirs) if (!seen.has(id)) { choirEnd(G, c); live.choirs.delete(id); }
  // the lamp's hum
  const h = lampHum(S);
  if (h.on && !live.hum) {
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(h.gain, t + 1.2); g.connect(G.hum);
    const a = osc(ac, 'sine', hz(h.note), t, t + 3600), b = osc(ac, 'triangle', hz(h.note) * 2.002, t, t + 3600), bg = ac.createGain(); bg.gain.value = 0.15;
    a.connect(g); b.connect(bg); bg.connect(g);
    live.hum = { g, oscs: [a, b], note: h.note };
  } else if (!h.on && live.hum) {
    live.hum.g.gain.cancelScheduledValues(t); live.hum.g.gain.setTargetAtTime(0, t, 0.3); for (const x of live.hum.oscs) x.stop(t + 2); live.hum = null;
  }
  if (live.hum && live.hum.note !== h.note) { live.hum.oscs[0].frequency.setTargetAtTime(hz(h.note), t, 0.5); live.hum.oscs[1].frequency.setTargetAtTime(hz(h.note) * 2.002, t, 0.5); live.hum.note = h.note; }
  // Lantern Fish: a faint glassy tone while each floats (three at most)
  const lan = S.over ? [] : S.thingIds.filter((id) => { const x = S.things[id]; return x && x.fix && x.fix.effect === 'light'; }).slice(0, 3);
  const ls = new Set(lan);
  for (const id of lan) if (!live.lanterns.has(id)) {
    const g = ac.createGain(); g.gain.setValueAtTime(0, t + 0.5); g.gain.linearRampToValueAtTime(0.012, t + 1.5); g.connect(G.hum);
    const f = hz(midiOf(11 + (id % 3) * 2)), a = osc(ac, 'sine', f, t, t + 3600), b = osc(ac, 'sine', f * 2.76, t, t + 3600), bg = ac.createGain(); bg.gain.value = 0.2;
    a.connect(g); b.connect(bg); bg.connect(g); live.lanterns.set(id, { g, oscs: [a, b] });
  }
  for (const [id, l] of live.lanterns) if (!ls.has(id)) { l.g.gain.cancelScheduledValues(t); l.g.gain.setTargetAtTime(0, t, 0.4); for (const x of l.oscs) x.stop(t + 3); live.lanterns.delete(id); }
}

function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } return null; }

export function makeSound(opts = {}) {
  const AC = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
  if (opts.log === undefined && typeof location !== 'undefined') opts.log = /[?&]soundlog/.test(location.search);
  let G = null, mem = { notes: {} }, S = null, L = null;
  let muted = store(MUTE_KEY) === '1';
  const live = { drones: new Map(), mel: [], dropped: 0, swells: new Map(), choirs: new Map(), hum: null, lanterns: new Map(), falls: new Set(), rain: null, suns: new Map(), breaths: new Map(), captives: new Map(), gust: null, glides: new Map(), jars: new Map() };
  let tickMs = TICK_MS, lastFeed = null, lastNow = 0;
  const knocked = new Set(); // guest:cycle:beat already scheduled
  const dbg = { orders: 0, taps: [], firstSoundAt: -1, log: [], swells: [], choir: [], rain: [], gust: [], held: [] };
  const audible = () => G && !muted && G.ac.state === 'running' && !(typeof document !== 'undefined' && document.hidden);
  // perf ms -> audio s, through the output's own clock when the browser offers it
  function toAudio(ms) {
    const ac = G.ac;
    if (ac.getOutputTimestamp) { const ts = ac.getOutputTimestamp(); if (ts && ts.performanceTime > 0) return ts.contextTime + (ms - ts.performanceTime) / 1000; }
    return ac.currentTime + (ms - performance.now()) / 1000 + (ac.outputLatency || ac.baseLatency || 0);
  }
  function play(o, t) {
    if (dbg.firstSoundAt < 0) dbg.firstSoundAt = t;
    playOrder(G, o, t, live); dbg.orders++;
    if (opts.log) dbg.log.push({ voice: o.voice, note: o.note, t, dur: o.dur, gain: o.gain, key: o.key, dull: o.dull, perf: lastNow });
  }
  function start() {
    if (!AC) return;
    if (!G) { try { G = buildGraph(new AC({ latencyHint: 'interactive' })); } catch (_) { G = null; return; } }
    G.master.gain.value = muted ? 0 : 0.7;
    if (!muted && G.ac.state !== 'running' && !document.hidden) G.ac.resume().catch(() => {});
  }
  function setMuted(m) {
    muted = m; store(MUTE_KEY, m ? '1' : '0');
    if (!G) return;
    G.master.gain.cancelScheduledValues(0); G.master.gain.value = m ? 0 : 0.7; // set at once: a suspended context never reaches a scheduled value
    if (m) G.ac.suspend().catch(() => {}); else start();
  }
  function muteRect(Lx) { const l = Lx || L; return l ? { x: l.W - MUTE, y: l.footY + (l.H - l.footY - MUTE) / 2, w: MUTE, h: MUTE } : null; }
  const api = {
    // the first touch anywhere wakes the sound; a touch on the speaker mutes or unmutes and goes no further
    attach(target, getS, getL) {
      target.addEventListener('pointerdown', (e) => {
        S = getS(); L = getL();
        const r = muteRect(L);
        let x = e.clientX, y = e.clientY;
        const c = opts.canvas; if (c) { const b = c.getBoundingClientRect(); x -= b.left; y -= b.top; }
        if (r && S && !S.over && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
          e.stopPropagation(); e.preventDefault(); setMuted(!muted); if (!muted) start(); return;
        }
        start();
      }, true);
      // a touch's user activation comes on its release on some phones: try again there
      for (const ev of ['pointerup', 'touchend']) target.addEventListener(ev, () => { if (G && !muted && G.ac.state !== 'running') start(); }, true);
      document.addEventListener('visibilitychange', () => {
        if (!G) return;
        if (document.hidden) { G.ac.suspend().catch(() => {}); knocked.clear(); }
        else if (!muted) G.ac.resume().catch(() => {});
      });
      window.addEventListener('pagehide', () => { if (G) G.ac.suspend().catch(() => {}); });
    },
    // each tick: its events become orders. The memory of notes is kept even when nothing can be heard, so a chain stays a tune.
    feed(St, events, now) {
      S = St; lastNow = now;
      const r = plan(events, St, St.tick, mem); mem = r.mem;
      // the real length of a tick (a scripted ?speed=k run is quicker): swells are timed in ticks and must end on the fall
      // (ticks come in bursts of several per frame, so the rate is taken over the last second, not tick to tick)
      if (!lastFeed || now - lastFeed > 1000 || St.tick < lastFeed.tick) lastFeed = { now, tick: St.tick };
      else if (now - lastFeed.now > 600 && St.tick > lastFeed.tick) { tickMs = Math.max(TICK_MS / 8, Math.min(TICK_MS * 1.5, (now - lastFeed.now) / (St.tick - lastFeed.tick))); lastFeed = { now, tick: St.tick }; }
      if (!audible()) return;
      const t0 = Math.max(G.ac.currentTime + 0.005, toAudio(now));
      for (const o of r.orders) {
        // night five: a glide lasts its flight, the Weather's tell ends on its gust: both counted in ticks at the real tick rate
        if (o.glideTicks) o.dur = o.glideTicks * tickMs / 1000;
        if (o.atTicks !== undefined) { o.at = o.atTicks * tickMs / 1000; o.dur = Math.max(0.1, (o.durTicks || 30) * tickMs / 1000); }
        if (o.ticks) { o.dur = o.ticks * tickMs / 1000; if (o.voice === 'swellJoin') { const s = live.swells.get(o.key); if (s) o.extra = t0 + o.dur - s.peakAt; } }
        play(o, t0 + o.at);
        if (o.voice === 'swell' || o.voice === 'swellJoin') dbg.swells.push({ voice: o.voice, key: o.key, tick: St.tick, fallTick: St.tick + o.ticks, peakAt: live.swells.get(o.key) && live.swells.get(o.key).peakAt });
      }
      // keep each swell aimed at its fall as the ticks really come (a busy frame slows them, a scripted run speeds them)
      for (const o of r.orders) if (o.ticks) { const sw = live.swells.get(o.key); if (sw) sw.fallTick = St.tick + o.ticks; }
      for (const [, sw] of live.swells) {
        if (!(sw.fallTick >= St.tick) || sw.peakAt < t0 - 0.01) continue;
        const want = t0 + (sw.fallTick - St.tick) * tickMs / 1000;
        if (Math.abs(want - sw.peakAt) > 0.015) { const from = Math.min(sw.peak, Math.max(1e-4, sw.g.gain.value)); swellEnv(sw.g, t0, from, sw.peak, Math.max(0.02, want - t0), sw.airy, true); sw.peakAt = t0 + Math.max(0.02, want - t0); }
      }
      // the tick each swell was timed to peak on, when it really comes (the test compares the two)
      for (const o of r.orders) if (o.ticks) live.falls.add(St.tick + o.ticks);
      if (live.falls.has(St.tick)) { live.falls.delete(St.tick); let pk = null; for (const [, sw] of live.swells) if (sw.fallTick === St.tick) pk = sw.peakAt; dbg.swells.push({ voice: 'fall', tick: St.tick, at: t0, peakAt: pk }); if (dbg.swells.length > 400) dbg.swells.splice(0, 200); }
    },
    // each frame: the guests the picture shows knocking knock with their motifs, on the picture's beats
    frame(St, now, Lx) {
      S = St; if (Lx) L = Lx; lastNow = now;
      if (!audible()) return;
      continuous(G, St, live, dbg);
      const ids = St.over ? [] : St.guests.slice(0, KNOCKERS);
      for (const id of ids) {
        const t = St.things[id]; if (!t) continue;
        const m = motifOf(t), hits = knockHits(t.knock), shift = (t.id * KNOCK.SHIFT) % KNOCK.CYCLE;
        // picture: beat = knockLean(knock, (now + id*977) % 3600); hit k at perf time c*3600 + hits[k] - shift
        const c0 = Math.floor((now + shift) / KNOCK.CYCLE);
        for (let c = c0; c <= c0 + 1; c++) for (let k = 0; k < hits.length; k++) {
          const at = c * KNOCK.CYCLE + hits[k] - shift;
          if (at < now || at > now + LOOK * 1000) continue;
          const key = id + ':' + c + ':' + k; if (knocked.has(key)) continue;
          knocked.add(key);
          const ta = toAudio(at);
          if (ta < G.ac.currentTime) continue;
          play({ voice: 'tap', note: m[k].note, dur: m[k].dur, gain: m[k].long ? 0.32 : 0.24 }, ta);
          dbg.taps.push({ id, k, perf: at, audio: ta });
        }
      }
      if (knocked.size > 400) knocked.clear();
    },
    // the speaker in the bottom strip's right end; hidden while the Again button shows
    draw(ctx, St, Lx) {
      if (St.over || !Lx) return;
      L = Lx;
      const r = muteRect(Lx), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      ctx.save();
      ctx.strokeStyle = 'rgba(242,229,199,0.55)'; ctx.fillStyle = 'rgba(242,229,199,0.55)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 9, cy - 3.5); ctx.lineTo(cx - 5, cy - 3.5); ctx.lineTo(cx, cy - 8); ctx.lineTo(cx, cy + 8); ctx.lineTo(cx - 5, cy + 3.5); ctx.lineTo(cx - 9, cy + 3.5); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      if (muted) { ctx.moveTo(cx + 4, cy - 4); ctx.lineTo(cx + 11, cy + 4); ctx.moveTo(cx + 11, cy - 4); ctx.lineTo(cx + 4, cy + 4); }
      else { ctx.arc(cx + 1, cy, 5, -0.9, 0.9); ctx.moveTo(cx + 4.6, cy - 7.6); ctx.arc(cx + 1, cy, 9, -0.9, 0.9); }
      ctx.stroke(); ctx.restore();
    },
    muted: () => muted, setMuted, muteRect, debug: dbg, live, graph: () => G,
  };
  return api;
}
