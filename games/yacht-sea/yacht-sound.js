/* Yacht-Sea: every sound is made here, from noise and struck partials. No files. */
(function () {
  'use strict';
  var ac = null, out, nb, last = {};
  function ctx() {
    if (!ac) {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A();
      var c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 4; out = ac.createGain(); out.gain.value = 0.8; out.connect(c); c.connect(ac.destination);
      nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); var d = nb.getChannelData(0), i; for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume(); return ac;
  }
  function env(g, t, a, v, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function pan(x) { if (!ac.createStereoPanner) return out; var p = ac.createStereoPanner(); p.pan.value = Math.max(-0.7, Math.min(0.7, x || 0)); p.connect(out); return p; }
  function noise(t, dur, type, f, q, v, a, to, f2) { var s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur); b.Q.value = q; env(g, t, a, v, dur); s.connect(b); b.connect(g); g.connect(to || out); s.start(t, Math.random() * 1.5); s.stop(t + a + dur + 0.05); }
  function tone(t, f, v, d, type, to, f2) { var o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, 0.002, v, d); o.connect(g); g.connect(to || out); o.start(t); o.stop(t + d + 0.05); }
  var S = {
    /* a die on teak: a dull board under a bright little click */
    deck: function (t, k, x) { var p = pan(x), j = 0.92 + Math.random() * 0.16; tone(t, 178 * j, 0.42 * k, 0.085, 'sine', p, 118 * j); tone(t, 512 * j, 0.20 * k, 0.045, 'triangle', p); tone(t, 1240 * j, 0.09 * k, 0.026, 'sine', p); noise(t, 0.018, 'bandpass', 2600 * j, 1.1, 0.34 * k, 0.001, p); },
    die: function (t, k, x) { var p = pan(x), j = 0.94 + Math.random() * 0.13; tone(t, 1850 * j, 0.17 * k, 0.040, 'sine', p); tone(t, 3120 * j, 0.10 * k, 0.026, 'sine', p); noise(t, 0.012, 'highpass', 3200, 0.7, 0.24 * k, 0.001, p); },
    rail: function (t, k, x) { var p = pan(x); tone(t, 128, 0.36 * k, 0.12, 'sine', p, 92); noise(t, 0.03, 'bandpass', 900, 1.2, 0.30 * k, 0.001, p); },
    scoop: function (t) { for (var i = 0; i < 5; i++) S.die(t + i * 0.045 + Math.random() * 0.02, 0.30 + Math.random() * 0.25, i * 0.2 - 0.4); noise(t, 0.20, 'bandpass', 700, 0.8, 0.10, 0.05, null, 1500); },
    hold: function (t) { noise(t, 0.10, 'bandpass', 1500, 0.8, 0.14, 0.02, null, 500); tone(t + 0.13, 150, 0.36, 0.10, 'sine', null, 96); noise(t + 0.13, 0.05, 'lowpass', 850, 0.6, 0.34, 0.002); },
    release: function (t) { noise(t, 0.13, 'bandpass', 500, 0.8, 0.20, 0.03, null, 1900); tone(t, 210, 0.10, 0.07, 'sine', null, 330); },
    pencil: function (t) { for (var i = 0; i < 4; i++) noise(t + i * 0.055, 0.035, 'bandpass', 3600 + Math.random() * 900, 1.6, 0.045, 0.008); },
    pen: function (t) { var i, a = [0, 0.09, 0.21, 0.29]; for (i = 0; i < 4; i++) noise(t + a[i], 0.055 + Math.random() * 0.03, 'bandpass', 2300 + i * 260, 2.4, 0.16, 0.014, null, 3300); tone(t + 0.42, 330, 0.07, 0.05, 'sine'); },
    good: function (t) { [523.3, 784, 1046.5].forEach(function (f, i) { tone(t + i * 0.075, f, 0.13, 0.42, 'triangle'); tone(t + i * 0.075, f * 2.01, 0.035, 0.2, 'sine'); }); },
    bell: function (t) { [[1, .30, 2.6], [2.0, .17, 1.9], [2.41, .11, 1.3], [3.02, .10, 1.0], [4.17, .06, .6], [5.4, .04, .35]].forEach(function (p) { tone(t, 742 * p[0], p[1], p[2], 'sine'); }); tone(t, 744.6, 0.12, 2.2, 'sine'); noise(t, 0.012, 'highpass', 3000, 0.7, 0.18, 0.001); },
    spray: function (t) { noise(t, 1.1, 'bandpass', 1100, 0.5, 0.30, 0.12, null, 3600); noise(t, 0.8, 'lowpass', 420, 0.6, 0.30, 0.08); },
    flags: function (t) { for (var i = 0; i < 9; i++) noise(t + i * 0.07 + Math.random() * 0.02, 0.05, 'bandpass', 620 + Math.random() * 500, 0.9, 0.17, 0.010); },
    sail: function (t) { noise(t, 0.55, 'bandpass', 240, 0.7, 0.42, 0.10, null, 560); tone(t + 0.10, 98, 0.26, 0.24, 'sine', null, 66); },
    page: function (t) { noise(t, 0.26, 'bandpass', 1700, 0.7, 0.15, 0.09, null, 4200); tone(t + 0.26, 120, 0.24, 0.09, 'sine', null, 84); },
    wake: function (t) { noise(t, 1.9, 'lowpass', 520, 0.4, 0.085, 0.9, null, 260); }
  };
  var NAMES = { sail: 'Set sail', scoop: 'Pick up the dice', deck: 'Die on teak', die: 'Die on die', rail: 'Die on the rail', hold: 'Ring over a die', release: 'Ring off', pencil: 'Pencil', pen: 'Pen', good: 'Good line', bell: 'Ship bell', flags: 'Flags', spray: 'Bow spray', page: 'Turn a leaf', wake: 'Wash' };
  window.YSSound = {
    play: function (n, k, x, dly) { try { var c = ctx(); if (!c || !S[n]) return; var now = c.currentTime + (dly || 0) + 0.004; if ((n === 'deck' || n === 'die') && last[n] && now - last[n] < 0.012) return; last[n] = now; S[n](now, k === undefined ? 1 : k, x); } catch (e) {} },
    wake: ctx, names: NAMES
  };
})();
