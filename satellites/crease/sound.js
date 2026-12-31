/* CREASE's sounds, made in code (plans/crease/HANDOFF-CREASE.md 3.8), every gain set by the voice that makes it, the same on
 * every path, right or wrong. The ribbon is heard in parts: a fold ticks once for each part it makes, and the reveal snaps
 * once for each true part, inside the one voice the press or the peg already owns, so a round still sounds three times.
 */
export const HEAR = { parts: 1, snaps: 0, over: 0.54 };
const env = (g, t, peak, up, down) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + up); g.gain.exponentialRampToValueAtTime(0.0001, t + down); };

/* paper bent sharply: a short breath of seeded noise, low enough not to hiss */
function paper(ac, out, t, rand, peak, long, low) {
  const n = Math.ceil(ac.sampleRate * (long + 0.01)), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = rand() * 2 - 1;
  const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = low; bp.Q.value = 0.9;
  env(g, t, peak, 0.004, long);
  src.connect(bp); bp.connect(g); g.connect(out); src.start(t); src.stop(t + long + 0.005);
}
function note(ac, out, t, type, f0, f1, peak, long) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + long * 0.66);
  env(g, t, peak, 0.006, long); o.connect(g); g.connect(out); o.start(t); o.stop(t + long + 0.01);
}

export const VOICES = {
  /* a fold: the tissue gathers, then one tick a part as it springs open, all within half a second */
  crease: { build(ac, out, t, rand) {
    paper(ac, out, t, rand, 0.42, 0.075, 1300);
    const n = Math.min(36, HEAR.parts), gap = n > 1 ? Math.min(0.06, 0.32 / n) : 0;
    for (let i = 1; i < n; i++) paper(ac, out, t + 0.1 + i * gap, rand, 0.2, Math.min(0.03, gap * 1.4 + 0.008), 1500 + (i % 2) * 260);
  } },
  /* a part more or less under the hand */
  tick: { build(ac, out, t, rand) { paper(ac, out, t, rand, 0.22, 0.03, 1700); note(ac, out, t, 'triangle', 520, 380, 0.03, 0.05); } },
  /* the peg takes hold, or a side is put down; then the true creases snap in, one a part */
  set: { build(ac, out, t, rand) {
    note(ac, out, t, 'triangle', 330, 160, 0.12, 0.12);
    paper(ac, out, t, rand, 0.12, 0.03, 900);
    const n = Math.min(40, HEAR.snaps);
    for (let k = 1; k < n; k++) paper(ac, out, t + 0.02 + HEAR.over * k / n, rand, 0.17, 0.026, 1350 + (k % 2) * 240);
  } },
  /* the true peg lands */
  knock: { build(ac, out, t) { note(ac, out, t, 'sine', 210, 120, 0.16, 0.12); note(ac, out, t, 'triangle', 420, 250, 0.03, 0.06); } },
  settle: { build(ac, out, t) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(392, t); o.frequency.linearRampToValueAtTime(294, t + 0.22);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.08, t + 0.02); g.gain.linearRampToValueAtTime(0.0001, t + 0.26);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.28);
  } },
  /* the kite is let go: the wind takes it, and three notes go up with it */
  lift: { build(ac, out, t, rand) {
    const n = Math.ceil(ac.sampleRate * 1.3), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = rand() * 2 - 1;
    const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf; bp.type = 'bandpass'; bp.Q.value = 1.4; bp.frequency.setValueAtTime(260, t); bp.frequency.linearRampToValueAtTime(900, t + 0.7); bp.frequency.linearRampToValueAtTime(420, t + 1.25);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2, t + 0.45); g.gain.linearRampToValueAtTime(0.0001, t + 1.28);
    src.connect(bp); bp.connect(g); g.connect(out); src.start(t); src.stop(t + 1.3);
    [392, 523.25, 659.25].forEach((f, i) => note(ac, out, t + 0.25 + i * 0.17, 'triangle', f, f, 0.07, 0.5));
  } }
};
