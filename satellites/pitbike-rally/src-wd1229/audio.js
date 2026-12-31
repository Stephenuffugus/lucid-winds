/* Everything heard in a race. Engine and tyre noise run the whole time and follow the bike; the hits are made once with zz.js
   and played in layers, louder with a longer flight. */
import { S } from './state.js';
import { rideById } from './rides.js';
import { FEEL } from './feel.js';
import { ZZ } from './zz.js';

let AC = null, out = null, eng = null, slide = null, crowdG = null, mudLevel = 0;
const Z = ZZ(() => AC, () => out);
let made = false;
function make() {
  if (made) return; made = true;
  //            vol rnd freq  att  sus  rel  shp crv slide dsl pj pjt rep noise mod crush del susV dec trem filter
  Z.def('thud',  [1.6, .05, 92, 0, .02, .16, 0, 1.4, -4, 0, 0, 0, 0, .3, 0, 0, 0, .8, .04, 0, -900], 4);
  Z.def('squelch', [.9, .1, 180, .005, .03, .13, 4, 1.8, -8, 0, 0, 0, 0, 1.2, 0, 0, 0, .6, .04, 0, -1500], 4);
  Z.def('spring', [.5, .05, 240, 0, .02, .12, 1, 1.4, 6, 0, 0, 0, .035, 0, 0, 0, 0, .7, .03, .4], 3);
  Z.def('clank', [.7, .06, 410, 0, .01, .1, 5, .7, -6, 0, 90, .02, 0, .2, 0, .02, 0, .5, .03, 0, -3200], 4);
  Z.def('whoosh', [.55, .05, 700, .05, .06, .22, 4, 2, 5, 0, 0, 0, 0, 2.4, 0, 0, 0, .6, .05, 0, -2600], 3);
  Z.def('launch', [.5, .05, 150, .01, .04, .14, 2, 1.2, 9, 0, 0, 0, 0, .4, 0, 0, 0, .7, .03, 0, -1400], 3);
  Z.def('cog',   [.55, .02, 760, 0, .02, .12, 1, 1.5, 0, 0, 380, .05, 0, 0, 0, 0, 0, .7, .02], 3);
  Z.def('can',   [.6, .04, 330, 0, .03, .14, 1, 1.2, 4, 0, 160, .06, 0, .1, 0, 0, 0, .7, .03], 3);
  Z.def('gold',  [.6, .01, 620, .01, .16, .34, 1, 1.4, 0, 0, 310, .08, .1, 0, 0, 0, .06, .7, .06], 2);
  Z.def('nitro', [.9, .04, 130, .02, .2, .4, 4, 1.6, 6, 0, 0, 0, 0, 1.6, 0, 0, 0, .7, .1, 0, -2200], 2);
  Z.def('hit',   [1.1, .08, 170, 0, .02, .12, 3, .6, -9, 0, 0, 0, 0, .8, 0, .05, 0, .6, .03, 0, -2000], 4);
  Z.def('beep',  [.7, 0, 392, 0, .09, .07, 5, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, .8, .02, 0, -1800], 1);
  Z.def('go',    [.8, 0, 784, 0, .26, .2, 5, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, .8, .04, 0, -2400], 1);
  Z.def('cheer', [.7, .03, 900, .18, .5, .7, 4, 2.4, 0, 0, 0, 0, .11, 2.8, 0, 0, 0, .7, .1, .3, -1700], 2);
  Z.def('zap',   [.55, .03, 300, .01, .08, .22, 2, 1.4, 16, 0, 240, .05, 0, 0, 0, 0, 0, .7, .04, 0, -3600], 2);
  Z.def('steam', [.9, .05, 1500, .03, .22, .5, 4, 1.2, -2, 0, 0, 0, 0, 4, 0, 0, 0, .6, .1, 0, -4200], 2);
  Z.def('drop',  [.6, .02, 640, .01, .24, .3, 1, 1.4, -9, 0, 0, 0, 0, 0, 0, 0, 0, .7, .06], 2);
  Z.def('crack', [1, .06, 880, 0, .02, .16, 4, .5, -20, 0, 0, 0, .05, 1.8, 0, .06, 0, .5, .04, 0, -5200], 3);
  Z.def('chug',  [.8, .05, 74, .01, .05, .1, 2, .8, 0, 0, 0, 0, .1, .5, 0, 0, 0, .8, .04, 0, -900], 3);
  Z.def('sea',   [.6, .02, 420, .5, .5, .9, 4, 2, 2, 0, 0, 0, 0, 3, 0, 0, 0, .7, .2, 0, -1300], 1);
  Z.def('horn',  [.6, 0, 233, .02, .3, .2, 2, 1.6, 0, 0, 0, 0, 0, 0, 0, 0, 0, .8, .05, 0, -1500], 1);
}
const vary = () => 0.93 + Math.random() * 0.14;
const SAY = {
  land: v => { Z.play('thud', { vol: v, rate: vary() * (1.15 - v * 0.25) }); Z.play('squelch', { vol: v * 0.6, rate: vary() }); if (v > 0.6) Z.play('spring', { vol: v * 0.35, rate: vary() }); },
  rough: v => { Z.play('thud', { vol: v * 1.15, rate: vary() * 0.82 }); Z.play('clank', { vol: v * 0.7, rate: vary() }); Z.play('clank', { vol: v * 0.45, rate: vary() * 0.8, at: AC.currentTime + 0.09 }); Z.play('squelch', { vol: v * 0.7, rate: vary() * 0.85 }); },
  boost: v => { Z.play('zap', { vol: v * 0.7, rate: vary() }); Z.play('whoosh', { vol: v * 0.5, rate: 1.2 }); },
  steam: v => { Z.play('steam', { vol: v * 0.7, rate: vary() }); Z.play('launch', { vol: v * 0.6, rate: 0.8 }); },
  clank: v => { Z.play('clank', { vol: v * 0.8, rate: 0.7 }); Z.play('launch', { vol: v * 0.5, rate: vary() }); },
  fall: () => Z.play('drop', { vol: 0.6 }), back: () => { Z.play('thud', { vol: 0.5 }); Z.play('cog', { vol: 0.3, rate: 0.8 }); },
  crack: v => { Z.play('crack', { vol: v * 0.8, rate: vary() }); Z.play('crack', { vol: v * 0.4, rate: 0.7, at: AC.currentTime + 0.11 }); },
  tractor: v => { for (let i = 0; i < 5; i++) Z.play('chug', { vol: v * (0.9 - i * 0.1), rate: 0.9 + i * 0.05, at: AC.currentTime + i * 0.14 }); },
  tide: v => Z.play('sea', { vol: v * 0.6, rate: vary() }), splash: v => { Z.play('squelch', { vol: v * 0.7, rate: 1.3 }); Z.play('steam', { vol: v * 0.3, rate: 0.6 }); },
  push: v => Z.play('whoosh', { vol: v * 0.8, rate: vary() }),
  empty: () => Z.play('clank', { vol: 0.35, rate: 1.7 }),
  launch: v => Z.play('launch', { vol: 0.35 + v * 0.3, rate: vary() }),
  cog: () => Z.play('cog', { vol: 0.55, rate: vary() }), can: () => Z.play('can', { vol: 0.7, rate: vary() }), gold: () => Z.play('gold', { vol: 0.8 }),
  nitro: () => { Z.play('nitro', { vol: 0.9, rate: vary() }); Z.play('whoosh', { vol: 0.6, rate: 0.8 }); },
  hit: v => Z.play('hit', { vol: 0.3 + v * 0.6, rate: vary() }), count: () => Z.play('beep', { vol: 0.6 }), go: () => { Z.play('go', { vol: 0.6 }); Z.play('cheer', { vol: 0.35, rate: vary() }); },
  finish: () => { Z.play('horn', { vol: 0.6 }); Z.play('horn', { vol: 0.5, rate: 1.26, at: AC.currentTime + 0.18 }); Z.play('horn', { vol: 0.5, rate: 1.5, at: AC.currentTime + 0.36 }); Z.play('cheer', { vol: 0.8 }); Z.play('cheer', { vol: 0.6, rate: 0.85, at: AC.currentTime + 0.5 }); },
};
export const SOUNDS = [['Boost strip', 'boost', .8], ['Steam', 'steam', .9], ['Crane car', 'clank', .9], ['Fall off', 'fall', 1], ['Back on', 'back', 1], ['Ice crack', 'crack', .9], ['Tractor', 'tractor', .9], ['Tide', 'tide', .9], ['Splash', 'splash', .9], ['Start lamp', 'count', 1], ['Go', 'go', 1], ['Take off', 'launch', 1], ['Soft landing', 'land', 0.45], ['Long clean landing', 'land', 1.05], ['Landing push', 'push', 1], ['Rough landing', 'rough', 1], ['Bump', 'hit', 1], ['Cog', 'cog', 1], ['Nitro can', 'can', 1], ['No bottles left', 'empty', 1], ['Golden sprocket', 'gold', 1], ['Nitro', 'nitro', 1], ['Finish', 'finish', 1]];
export function say(name, v) { if (!AC || S.G.muted || !SAY[name]) return; try { make(); SAY[name](Math.max(0.1, Math.min(1.2, v || 1))); } catch (e) { } }

export function audioInit() {
  if (S.G.muted) return; if (AC) { if (AC.state === 'suspended' && !document.hidden) AC.resume().catch(() => { }); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    const squash = AC.createDynamicsCompressor(); squash.threshold.value = -14; squash.ratio.value = 5; squash.connect(AC.destination); out = AC.createGain(); out.gain.value = 0.8; out.connect(squash);
    // engine: two saws a hair apart through a low pass, chopped at the firing rate so it putters
    const f = AC.createBiquadFilter(), g = AC.createGain(), am = AC.createGain(), o1 = AC.createOscillator(), o2 = AC.createOscillator(), lfo = AC.createOscillator(), lg = AC.createGain();
    f.type = 'lowpass'; f.frequency.value = 500; f.Q.value = 3; g.gain.value = 0; am.gain.value = 0.7; lg.gain.value = 0.3; o1.type = 'sawtooth'; o2.type = 'square'; lfo.type = 'square'; o1.frequency.value = 55; o2.frequency.value = 27; lfo.frequency.value = 22;
    lfo.connect(lg); lg.connect(am.gain); o1.connect(f); o2.connect(f); f.connect(am); am.connect(g); g.connect(out); o1.start(); o2.start(); lfo.start(); eng = { f, g, o1, o2, lfo };
    // one second of noise, looped twice: tyres tearing at the dirt, and the crowd far off
    const n = AC.createBuffer(1, 44100, 44100), d = n.getChannelData(0); let last = 0; for (let i = 0; i < d.length; i++) { last = last * 0.86 + (Math.random() * 2 - 1) * 0.14; d[i] = last * 4; }
    const loop = (type, hz, q) => { const s = AC.createBufferSource(), b = AC.createBiquadFilter(), v = AC.createGain(); s.buffer = n; s.loop = true; b.type = type; b.frequency.value = hz; b.Q.value = q; v.gain.value = 0; s.connect(b); b.connect(v); v.connect(out); s.start(); return { s, b, v }; };
    slide = loop('bandpass', 900, 0.8); crowdG = loop('bandpass', 620, 0.5); setTimeout(make, 60);
  } catch (e) { AC = null; }
}
let racing = false;
/* one twist of the gas in the shed, in that ride's own voice */
export function revRide(id) {
  if (racing || S.G.muted || !AC || !eng) return; const [hz, up, wave, sub, tone] = rideById(id).eng, t = AC.currentTime + 0.02;
  eng.o1.type = wave; eng.o2.type = wave === 'triangle' ? 'sine' : 'square';
  const to = (a, pts) => { a.cancelScheduledValues(t); a.setValueAtTime(pts[0], t); a.linearRampToValueAtTime(pts[1], t + 0.22); a.linearRampToValueAtTime(pts[2], t + 0.75); };
  const f = [hz, hz + up * 0.8, hz + up * 0.12]; to(eng.o1.frequency, f); to(eng.o2.frequency, f.map(v => v * 0.503)); to(eng.lfo.frequency, f.map(v => sub ? v * sub : 0.01)); to(eng.f.frequency, [tone, tone + 900, tone + 100]);
  const g = eng.g.gain; g.cancelScheduledValues(t); g.setValueAtTime(0, t); g.linearRampToValueAtTime(0.055, t + 0.08); g.setValueAtTime(0.055, t + 0.3); g.linearRampToValueAtTime(0, t + 0.85);
}
export function audioRace(on) {
  racing = on; if (!AC || !eng) return; const t = AC.currentTime, off = !on || S.G.muted;
  eng.g.gain.cancelScheduledValues(t); eng.g.gain.setTargetAtTime(off ? 0 : 0.05, t, 0.1); if (off) { slide.v.gain.setTargetAtTime(0, t, 0.05); crowdG.v.gain.setTargetAtTime(0, t, 0.2); }
}
export function audioTick(cheerV) {
  if (!AC || !eng || !racing || S.G.muted || !S.bikes[0]) return; const p = S.bikes[0], t = AC.currentTime, k = p.speed / Math.max(200, p.stats.top), air = p.z > 0;
  const [hz, up, wave, sub, tone] = rideById(p.ride).eng; if (eng.o1.type !== wave) { eng.o1.type = wave; eng.o2.type = wave === 'triangle' ? 'sine' : 'square'; }
  const f = hz + k * up + (p.nitroT > 0 ? 34 : 0) + (air ? 30 * (p.throttle || 0) : 0) + Math.min(24, Math.abs(p.slip) * 0.18);
  eng.o1.frequency.setTargetAtTime(f, t, 0.05); eng.o2.frequency.setTargetAtTime(f * 0.503, t, 0.05); eng.lfo.frequency.setTargetAtTime(sub ? f * sub : 0.01, t, 0.05); eng.f.frequency.setTargetAtTime(tone + p.throttle * 700 + k * 500, t, 0.05); eng.g.gain.setTargetAtTime(0.034 + p.throttle * 0.026, t, 0.06);
  const s = air ? 0 : Math.max(0, Math.min(1, (Math.abs(p.slip) - FEEL.slipSound) / 110)) + (p.brake > 0.4 && p.speed > 60 ? 0.35 : 0);
  slide.v.gain.setTargetAtTime(s * 0.32 + (air ? 0 : k * 0.03), t, 0.04); slide.b.frequency.setTargetAtTime(560 + s * 900, t, 0.05);
  crowdG.v.gain.setTargetAtTime(0.02 + Math.min(1, cheerV || 0) * 0.1, t, 0.25);
}
/* the button pressed with no bottle left: a dry click */
export function audioEmpty() { say('empty'); }
export function audioNitro() { say('nitro', 1); }

document.addEventListener('visibilitychange', () => { if (!AC) return; if (document.hidden) AC.suspend().catch(() => { }); else AC.resume().catch(() => { }); });
