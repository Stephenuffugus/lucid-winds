/* SPAN's sounds, each built in the page from tones and noise: stone, timber, rope and hoof. main.js names the moment. */
function noise(ac, out, t, rand, { len, gain, low, high, fall = 2 }) {
  const n = Math.floor(ac.sampleRate * len), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (rand() * 2 - 1) * Math.pow(1 - i / n, fall);
  const src = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = low; g.gain.setValueAtTime(gain, t);
  src.connect(lp);
  if (high) { const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = high; lp.connect(hp); hp.connect(g); } else lp.connect(g);
  g.connect(out);
  src.start(t); src.stop(t + len + 0.01);
}
function tone(ac, out, t, { type = 'sine', from, to, gain, len, rise = 0.006 }) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len * 0.7);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + rise);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g); g.connect(out);
  o.start(t); o.stop(t + len + 0.02);
}
const clop = (ac, out, t, rand, k) => {
  tone(ac, out, t, { from: 430 * k, to: 210 * k, gain: 0.13, len: 0.07, rise: 0.003 });
  noise(ac, out, t, rand, { len: 0.035, gain: 0.16, low: 1100 });
};
export const SOUNDS = {
  /* the seat: a deep stone set down */
  seat: {
    build(ac, out, t, rand) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(92, t);
      o.frequency.exponentialRampToValueAtTime(52, t + 0.22);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.34, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      o.connect(g); g.connect(out);
      o.start(t); o.stop(t + 0.34);
      const len = Math.floor(ac.sampleRate * 0.08), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (rand() * 2 - 1) * Math.pow(1 - i / len, 2);
      const src = ac.createBufferSource(), lp = ac.createBiquadFilter(), ng = ac.createGain();
      src.buffer = buf;
      lp.type = 'lowpass'; lp.frequency.value = 320;
      ng.gain.setValueAtTime(0.1, t);
      src.connect(lp); lp.connect(ng); ng.connect(out);
      src.start(t); src.stop(t + 0.09);
    }
  },
  /* a stone lifted off: a short dry scrape */
  lift: { build(ac, out, t, rand) { noise(ac, out, t, rand, { len: 0.12, gain: 0.13, low: 900, high: 180, fall: 1 }); tone(ac, out, t, { from: 120, to: 170, gain: 0.07, len: 0.1 }); } },
  /* the deck lying flat: timber on dressed stone, deep and clean */
  knock: { build(ac, out, t, rand) {
    tone(ac, out, t, { from: 131, to: 124, gain: 0.34, len: 0.5, rise: 0.004 });
    tone(ac, out, t, { from: 262, to: 256, gain: 0.13, len: 0.34, rise: 0.003 });
    tone(ac, out, t, { from: 392, gain: 0.05, len: 0.6, rise: 0.004 });
    noise(ac, out, t, rand, { len: 0.03, gain: 0.22, low: 1200 });
  } },
  /* the deck at rest but crooked: timber under strain, then a trickle of gravel */
  creak: { build(ac, out, t, rand) {
    const o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth'; lp.type = 'lowpass'; lp.frequency.value = 620;
    o.frequency.setValueAtTime(86, t);
    [104, 92, 118, 101, 128, 96].forEach((f, i) => o.frequency.linearRampToValueAtTime(f, t + 0.08 * (i + 1)));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.15, t + 0.06); g.gain.setValueAtTime(0.12, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);
    o.connect(lp); lp.connect(g); g.connect(out); o.start(t); o.stop(t + 0.54);
    for (let i = 0; i < 9; i++) noise(ac, out, t + 0.34 + i * 0.06 + rand() * 0.04, rand, { len: 0.03, gain: 0.10 * (1 - i / 11), low: 1700, high: 420 });
  } },
  /* two crooked decks in a row: the ropes hum, three strings that swell and go */
  hum: { build(ac, out, t) {
    [98, 146.8, 196].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), w = ac.createOscillator(), wg = ac.createGain();
      o.type = 'triangle'; o.frequency.value = f; w.frequency.value = 5.2 + i * 0.7; wg.gain.value = f * 0.006; w.connect(wg); wg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime([0.13, 0.08, 0.05][i], t + 0.5); g.gain.linearRampToValueAtTime(0.0001, t + 1.9);
      o.connect(g); g.connect(out); o.start(t); w.start(t); o.stop(t + 1.95); w.stop(t + 1.95);
    });
  } },
  /* one hoof trying the planks, and the walk over */
  hoof: { build(ac, out, t, rand) { clop(ac, out, t, rand, 1); } },
  clops: { build(ac, out, t, rand) { for (let i = 0; i < 9; i++) clop(ac, out, t + i * 0.27 + (i % 2) * 0.05, rand, i % 2 ? 0.9 : 1.05); } }
};
