/* YONDER's made sounds beside the walk's own tone: feet, dust, the flag going in, the letter box. Each is twenty numbers for
 * the sound maker in zz.js (ZzFX Micro, MIT, its note stands there), made once and played through CORE's own voices, so the
 * one mute and the one loudness hold for all of them. The same sounds near and far: none of them says right or wrong. */
import { ZZ } from './zz.js?v=20261229a';

/* volume, randomness (always 0: the same sound every time), frequency, attack, sustain, release, shape, curve, slide ... */
export const SOUNDS = Object.freeze({
  trot: [0.5, 0, 150, 0.002, 0.008, 0.035, 4, 0.6, -2, 0, 0, 0, 0, 0.2, 0, 0, 0, 0.6, 0.01, 0, -900],
  plant: [1.1, 0, 128, 0.002, 0.025, 0.11, 1, 1.4, -4, 0, 0, 0, 0, 0.5, 0, 0, 0, 0.7, 0.02, 0, -1400],
  rise: [0.55, 0, 210, 0.02, 0.05, 0.1, 1, 1, 5, 0, 0, 0, 0, 0.1, 0, 0, 0, 0.6, 0.04, 0, -1800],
  pace: [0.75, 0, 262, 0.002, 0.012, 0.05, 1, 1.5, -3, 0, 0, 0, 0, 0.2, 0, 0, 0, 0.6, 0.01, 0, -1500],
  hop: [0.7, 0, 240, 0.01, 0.04, 0.09, 0, 1.2, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0.7, 0.03, 0, -2000],
  post: [0.95, 0, 330, 0.002, 0.02, 0.07, 1, 1.7, -7, 0, 0, 0, 0, 0.3, 0, 0, 0.05, 0.6, 0.02, 0, -1800],
  lamp: [0.5, 0, 392, 0.02, 0.1, 0.32, 0, 1, 0, 0, 131, 0.09, 0, 0, 0, 0, 0, 0.6, 0.06, 0, -2400]
});
const maker = ZZ(() => null, () => null), made = {};
const samples = name => made[name] || (made[name] = maker.make(SOUNDS[name]));

/* one voice for CORE: the made sound in a buffer of whichever engine is asking (the live one or an offline one) */
export const voice = name => ({
  build(ac, out, t) {
    const d = samples(name), buf = ac.createBuffer(1, d.length, 44100), src = ac.createBufferSource();
    buf.getChannelData(0).set(d);
    src.buffer = buf;
    src.connect(out);
    src.start(t);
  }
});
export const voices = () => Object.fromEntries(Object.keys(SOUNDS).map(n => [n, voice(n)]));
