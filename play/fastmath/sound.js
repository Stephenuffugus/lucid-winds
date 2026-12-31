/* Fast Math: every sound is small wood, made here. FM_SOUND.play(name, n) */
(function () {
  'use strict';
  var ac = null, out = null, noise = null;
  function wake() { try { if (!ac) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = 0.55; var c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); var d = noise.getChannelData(0), i; for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; } }
  function wood(t, f, v, len) { [[1, 1], [2.62, 0.45], [4.7, 0.2]].forEach(function (m) { var o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f * m[0] * 1.06, t); o.frequency.exponentialRampToValueAtTime(f * m[0], t + 0.012); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * m[1], t + 0.0015); g.gain.exponentialRampToValueAtTime(0.0001, t + len / m[0] + 0.012); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.05); }); hiss(t, 2400, 1.2, v * 0.5, 0.008); }
  function hiss(t, f, q, v, len, f2) { var b = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(); b.buffer = noise; k.type = 'bandpass'; k.frequency.setValueAtTime(f, t); if (f2) k.frequency.exponentialRampToValueAtTime(f2, t + len); k.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(0.006, len / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + len); b.connect(k); k.connect(g); g.connect(out); b.start(t, Math.random() * 0.4); b.stop(t + len + 0.02); }
  var up = [392, 440, 494, 587, 659, 784, 880, 988, 1175, 1319];
  var S = {
    clack: function (t, n) { n = Math.min(n || 1, 4); for (var i = 0; i < n; i++) wood(t + i * 0.014, 1050 + Math.random() * 160 - i * 40, 0.30 - i * 0.05, 0.05); },
    key: function (t) { wood(t, 430 + Math.random() * 40, 0.24, 0.045); },
    right: function (t, n) { wood(t, 1180, 0.34, 0.05); wood(t + 0.05, up[((n || 1) - 1) % 10], 0.36, 0.34); },
    pencil: function (t, ms) { var k, len = Math.min((ms || 200) / 1000, 0.7); for (k = 0; k < len; k += 0.085) hiss(t + k, 3100 + Math.random() * 1200, 0.9, 0.055, 0.075, 2500); },
    page: function (t) { hiss(t, 1200, 0.6, 0.13, 0.2, 3800); },
    tick: function (t, n) { wood(t, 700 + (n || 0) * 45, 0.2, 0.045); }
  };
  window.FM_SOUND = { wake: wake, play: function (n, a) { if (!ac || ac.state !== 'running' && ac.state !== 'suspended') return; try { S[n](ac.currentTime + 0.002, a); } catch (e) { } },
    reel: function (label) { if (!window.LWReel) return null; var P = window.FM_SOUND.play, r = window.LWReel({ list: [['A key dips', function () { P('key'); }], ['Beads land', function () { P('clack', 3); }], ['Right, the first', function () { P('right', 1); }], ['Right, the tenth', function () { P('right', 10); }], ['The pencil', function () { P('pencil', 500); }], ['A page turns', function () { P('page'); }], ['A bead on the rail', function () { P('tick', 5); }]], label: label, gap: 1400 }); window.addEventListener('pointerdown', function () { wake(); setTimeout(function () { if (!r.on()) r.play(); }, 200); }, { once: true }); label('Tap for the sounds'); return r; } };
})();
