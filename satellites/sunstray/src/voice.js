/* SUNSTRAY game: VOICE. Each cat's meow and purr synthesized with Web Audio from the engine's voice numbers.
   Nothing plays before the first touch; one mute, remembered. */
(function (W) {
  'use strict';
  var ac = null, muted = false;
  try { muted = localStorage.getItem('sunstray-mute') === '1'; } catch (e) { }
  function ctx() { if (!ac) { var C = W.AudioContext || W.webkitAudioContext; if (!C) return null; ac = new C(); } if (ac.state === 'suspended') ac.resume(); return ac; }
  function noiseBuf(a, sec) { var b = a.createBuffer(1, Math.ceil(a.sampleRate * sec), a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  var SunVoice = {
    touched: false,
    touch: function () { this.touched = true; },
    isMuted: function () { return muted; },
    setMuted: function (m) { muted = !!m; try { localStorage.setItem('sunstray-mute', muted ? '1' : '0'); } catch (e) { } },
    meow: function (v) {
      if (muted || !this.touched || !v) return; var a = ctx(); if (!a) return; var m = v.meow, t = a.currentTime + .02, L = m.lengthMs / 1000;
      var o = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(), g2 = a.createGain();
      o.type = 'sawtooth'; o2.type = 'sine'; f.type = 'bandpass'; f.Q.value = 3;
      var up = m.pitchHz * Math.pow(2, m.glideSemitones / 12), end = m.pitchHz * Math.pow(2, -2 / 12);
      [o.frequency, o2.frequency].forEach(function (fr, j) { var k = j ? 2 : 1; fr.setValueAtTime(m.pitchHz * k, t); fr.linearRampToValueAtTime(up * k, t + L * m.peakAt); fr.linearRampToValueAtTime(end * k, t + L); });
      f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1800, t + L * m.peakAt); f.frequency.linearRampToValueAtTime(700, t + L);
      var vol = .16 * m.loudness; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .05); g.gain.setValueAtTime(vol, t + L * .7); g.gain.linearRampToValueAtTime(0, t + L);
      g2.gain.value = .35;
      o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g);
      if (m.roughness > .05) { var n = a.createBufferSource(), nf = a.createBiquadFilter(), ng = a.createGain(); n.buffer = noiseBuf(a, L); nf.type = 'bandpass'; nf.frequency.value = 2400; ng.gain.value = .5 * m.roughness; n.connect(nf); nf.connect(ng); ng.connect(g); n.start(t); n.stop(t + L); }
      g.connect(a.destination); o.start(t); o2.start(t); o.stop(t + L + .05); o2.stop(t + L + .05);
    },
    purr: function (v, seconds) {
      if (!v) return; if (navigator.vibrate) { try { navigator.vibrate([30, 40, 30, 40, 30]); } catch (e) { } }
      if (muted || !this.touched) return; var a = ctx(); if (!a) return; var p = v.purr, t = a.currentTime + .02, dur = seconds || 2.4;
      var n = a.createBufferSource(), lp = a.createBiquadFilter(), g = a.createGain(), am = a.createOscillator(), amg = a.createGain(), out = a.createGain();
      n.buffer = noiseBuf(a, dur + .2); lp.type = 'lowpass'; lp.frequency.value = 240 + 200 * p.roughness;
      am.type = 'sawtooth'; am.frequency.value = p.rateHz; amg.gain.value = .5; g.gain.value = .5; am.connect(amg); amg.connect(g.gain);
      var cyc = p.cycleMs / 1000, vol = .55 * p.loudness; out.gain.setValueAtTime(0, t);
      for (var x = 0; x < dur; x += cyc) { out.gain.linearRampToValueAtTime(vol, t + x + cyc * p.inhaleShare * .5); out.gain.linearRampToValueAtTime(vol * .45, t + x + cyc * p.inhaleShare); out.gain.linearRampToValueAtTime(vol * .8, t + x + cyc * .75); }
      out.gain.linearRampToValueAtTime(0, t + dur);
      n.connect(lp); lp.connect(g); g.connect(out); out.connect(a.destination); n.start(t); am.start(t); n.stop(t + dur + .1); am.stop(t + dur + .1);
    }
  };
  W.SunVoice = SunVoice;
})(window);
