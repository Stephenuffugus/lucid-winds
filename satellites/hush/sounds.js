/* HUSH's sounds (docs/DECISIONS.md, the held breath): a foot on frost, a dry twig, the settle's breath, and the wood's own air.
 *
 * A step is one of three grounds (leaf, moss, ice), never the same one twice running, each with its own small differences. The
 * wood's air and its few far sounds run on their own clock and know nothing of the trial: they go on the same through every
 * pose, so no sound can tell a child that a head came up.
 */
let ground = -1;
/* a render must give the same numbers twice (the ear gate), so it starts from no ground at all */
export const freshGround = () => { ground = -1; };

/* noise broken into small grains, the way frost gives under a boot */
function crunch(ac, rand, seconds, grains, hard) {
  const len = Math.floor(ac.sampleRate * seconds), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
  for (let k = 0; k < grains; k++) {
    const at = Math.floor(len * 0.8 * Math.pow(rand(), 1.5)), a = 0.35 + 0.65 * rand(), life = ac.sampleRate * (hard ? 0.004 : 0.010) * (0.6 + rand());
    for (let i = at; i < Math.min(len, at + life * 6); i++) d[i] += (rand() * 2 - 1) * a * Math.exp(-(i - at) / life);
  }
  for (let i = 0; i < len; i++) d[i] *= Math.min(1, (len - i) / (len * 0.2));
  const s = ac.createBufferSource(); s.buffer = buf; return s;
}
function thud(ac, out, t, hz, peak, life) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(hz * 0.55, t + life);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + life);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + life + 0.02);
}
function through(ac, src, out, t, type, hz, q, peak, stop) {
  const f = ac.createBiquadFilter(), g = ac.createGain();
  f.type = type; f.frequency.setValueAtTime(hz, t); f.Q.setValueAtTime(q, t); g.gain.setValueAtTime(peak, t);
  src.connect(f); f.connect(g); g.connect(out); src.start(t); src.stop(t + stop);
}

export const VOICES = {
  step: {
    build(ac, out, t, rand) {
      let k = Math.floor(rand() * 3) % 3; if (k === ground) k = (k + 1 + Math.floor(rand() * 2)) % 3;
      ground = k;
      const v = 0.9 + 0.2 * rand();
      if (k === 0) { thud(ac, out, t, 150 * v, 0.16, 0.13); through(ac, crunch(ac, rand, 0.24, 26, false), out, t, 'bandpass', 1050 * v, 0.7, 0.34, 0.24); }
      else if (k === 1) { thud(ac, out, t, 118 * v, 0.22, 0.18); through(ac, crunch(ac, rand, 0.26, 18, false), out, t, 'lowpass', 620 * v, 0.6, 0.30, 0.26); }
      else { thud(ac, out, t, 170 * v, 0.13, 0.10); through(ac, crunch(ac, rand, 0.20, 34, true), out, t, 'bandpass', 1700 * v, 0.9, 0.46, 0.20); thud(ac, out, t + 0.03, 690 * v, 0.022, 0.16); }
      /* the toe comes down after the heel */
      through(ac, crunch(ac, rand, 0.14, 12, k === 2), out, t + 0.11 + 0.03 * rand(), 'bandpass', (k === 1 ? 560 : 1250) * v, 0.7, 0.17, 0.14);
    }
  },
  /* a dry twig on a false alarm: short, soft, not an alarm (H4) */
  snap: {
    build(ac, out, t, rand) {
      const v = 0.92 + 0.16 * rand();
      through(ac, crunch(ac, rand, 0.05, 3, true), out, t, 'bandpass', 1350 * v, 1.6, 0.62, 0.05);
      through(ac, crunch(ac, rand, 0.05, 2, true), out, t + 0.034, 'bandpass', 920 * v, 2.2, 0.5, 0.05);
      thud(ac, out, t, 330 * v, 0.07, 0.05);
    }
  },
  /* the settle's breath: out, and in again, over a low warm fifth */
  breath: {
    build(ac, out, t, rand) {
      const len = Math.floor(ac.sampleRate * 2.4), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = rand() * 2 - 1;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = buf; f.type = 'lowpass'; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(420, t + 1.2); f.frequency.linearRampToValueAtTime(620, t + 2.0);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.4); g.gain.exponentialRampToValueAtTime(0.004, t + 1.25); g.gain.exponentialRampToValueAtTime(0.045, t + 1.75); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
      s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + 2.4);
      for (const [hz, a] of [[146.8, 0.045], [220, 0.03], [293.7, 0.014]]) {
        const o = ac.createOscillator(), q = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(hz, t);
        q.gain.setValueAtTime(0.0001, t); q.gain.exponentialRampToValueAtTime(a, t + 0.7); q.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
        o.connect(q); q.connect(out); o.start(t); o.stop(t + 2.45);
      }
    }
  }
};

/* the wood's own air. Its few small sounds come by a clock of their own */
export function woodAir(audio) {
  let bed = null, next = 0, turn = 0;
  const rand = Math.random;
  function open() {
    const ac = audio.ctx, len = ac.sampleRate * 5, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    let b = 0; for (let i = 0; i < len; i++) { b = 0.985 * b + 0.015 * (rand() * 2 - 1); d[i] = b * 6; }
    const n = ac.sampleRate >> 1; for (let i = 0; i < n; i++) { const k = i / n; d[i] = d[i] * k + d[len - n + i] * (1 - k); }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), o = ac.createOscillator(), og = ac.createGain();
    s.buffer = buf; s.loop = true; s.loopEnd = (len - n) / ac.sampleRate; f.type = 'lowpass'; f.frequency.value = 520;
    g.gain.value = 0; g.gain.linearRampToValueAtTime(0.05, ac.currentTime + 2.5); o.frequency.value = 0.07; og.gain.value = 0.018; o.connect(og); og.connect(g.gain);
    s.connect(f); f.connect(g); g.connect(audio.bus); s.start(); o.start(); bed = { s, o, g };
  }
  const small = [
    /* a tit, far off */
    (ac, out, t) => { const hz = 2300 + 500 * rand(), n = 2 + Math.floor(rand() * 3); for (let i = 0; i < n; i++) for (const [k, dt] of [[1.25, 0], [1, 0.13]]) { const o = ac.createOscillator(), g = ac.createGain(), at = t + i * 0.34 + dt; o.frequency.setValueAtTime(hz * k, at); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.012, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.11); o.connect(g); g.connect(out); o.start(at); o.stop(at + 0.12); } },
    /* a trunk leaning */
    (ac, out, t) => { const s = crunch(ac, rand, 0.9, 16, true); through(ac, s, out, t, 'bandpass', 340 + 120 * rand(), 9, 0.22, 0.9); },
    /* frost letting go of a twig */
    (ac, out, t) => { for (let i = 0; i < 4; i++) thud(ac, out, t + i * (0.05 + 0.09 * rand()), 1500 + 900 * rand(), 0.007, 0.09); },
    /* a woodpecker, a long way away */
    (ac, out, t) => { for (let i = 0; i < 9; i++) thud(ac, out, t + i * 0.062, 520, 0.012 * (1 - i / 12), 0.035); }
  ];
  function close() { if (!bed) return; const b = bed; bed = null; try { b.s.stop(); b.o.stop(); } catch (e) { /* already still */ } }
  return {
    tick(now) {
      if (audio.isMuted() || !audio.ctx || audio.ctx.state !== 'running' || document.hidden) { close(); return; }
      if (!bed) { open(); next = now + 2500; }
      if (now < next) return;
      next = now + 4200 + 6800 * rand(); turn = (turn + 1 + Math.floor(rand() * 3)) % small.length;
      small[turn](audio.ctx, audio.bus, audio.ctx.currentTime + 0.02);
    },
    one() { if (audio.ctx) { turn = (turn + 1) % small.length; small[turn](audio.ctx, audio.bus, audio.ctx.currentTime + 0.02); } }
  };
}
