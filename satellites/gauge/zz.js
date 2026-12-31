/* GAUGE's small made sounds, beside the detents of the rule (which stay CORE's own and are the ones the gates listen for): the fall, a
 * tick under the ring, a pin set down, an instrument laid in velvet. The sound maker is ZzFX Micro v1.4.0, MIT License, Copyright (c)
 * 2019 Frank Force (github.com/KilledByAPixel/ZzFX), as an ES module, playing through one context opened by the first touch. */
export function ZZ(getCtx, getOut) {
  var bank = {};
  function make(p) {
    var d = [1, .05, 220, 0, 0, .1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], q = d.map(function (v, i) { return p[i] == null ? v : p[i]; });
    var R = 44100, PI2 = Math.PI * 2, abs = Math.abs, sign = function (v) { return v < 0 ? -1 : 1; };
    var volume = q[0] * .3, shape = q[6], curve = q[7], slide = q[8] * 500 * PI2 / R / R, startSlide = slide;
    var freq = q[2] * (1 + q[1] * 2 * Math.random() - q[1]) * PI2 / R, startFreq = freq;
    var attack = q[3] * R + 9, sustain = q[4] * R, release = q[5] * R, dSlide = q[9] * 500 * PI2 / Math.pow(R, 3);
    var pj = q[10] * PI2 / R, pjT = q[11] * R, rep = q[12] * R | 0, noise = q[13], mod = q[14] * PI2 / R, crushN = q[15] * 100 | 0;
    var delay = q[16] * R, susV = q[17], decay = q[18] * R, trem = q[19], filter = q[20];
    var w = PI2 * abs(filter) * 2 / R, cos = Math.cos(w), al = Math.sin(w) / 4, a0 = 1 + al, a1 = -2 * cos / a0, a2 = (1 - al) / a0;
    var b0 = (1 + sign(filter) * cos) / 2 / a0, b1 = -(sign(filter) + cos) / a0, x2 = 0, x1 = 0, y2 = 0, y1 = 0, s = 0, t = 0, m = 0, r = 0, crush = 0, jump = 1;
    var n = attack + decay + sustain + release + delay | 0, b = new Float32Array(n), i, f, y;
    for (i = 0; i < n; b[i++] = s * volume) {
      if (!crushN || !(++crush % crushN)) {
        s = shape ? shape > 1 ? shape > 2 ? shape > 3 ? shape > 4 ? (t / PI2 % 1 < curve / 2) * 2 - 1 : Math.sin(t * t * t) : Math.max(Math.min(Math.tan(t), 1), -1)
          : 1 - (2 * t / PI2 % 2 + 2) % 2 : 1 - 4 * abs(Math.round(t / PI2) - t / PI2) : Math.sin(t);
        s = (rep ? 1 - trem + trem * Math.sin(PI2 * i / rep) : 1) * (shape > 4 ? s : sign(s) * Math.pow(abs(s), curve)) *
          (i < attack ? i / attack : i < attack + decay ? 1 - (i - attack) / decay * (1 - susV) : i < attack + decay + sustain ? susV : i < n - delay ? (n - i - delay) / release * susV : 0);
        if (delay) s = s / 2 + (delay > i ? 0 : (i < n - delay ? 1 : (n - i) / delay) * b[i - delay | 0] / 2 / volume);
        if (filter) { y = b0 * s + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = s; y2 = y1; y1 = y; s = y; }
      }
      slide += dSlide; freq += slide; f = freq * Math.cos(mod * m++); t += f + f * noise * (i * i * PI2 % 2 - 1);
      if (jump && ++jump > pjT) { freq += pj; startFreq += pj; jump = 0; }
      if (rep && !(++r % rep)) { freq = startFreq; slide = startSlide; jump = jump || 1; }
    }
    return b;
  }
  return {
    make: make, bank: bank,
    def: function (name, p, copies) { var k = [], i; for (i = 0; i < (copies || 1); i++) k.push(make(p)); bank[name] = { raw: k, buf: [], last: -1 }; },
    play: function (name, o) {
      var c = getCtx(), e = bank[name], i, src, g, node; if (!c || !e || c.state === 'suspended') return null; o = o || {};
      i = Math.random() * e.raw.length | 0; if (i === e.last && e.raw.length > 1) i = (i + 1) % e.raw.length; e.last = i;
      if (!e.buf[i]) { e.buf[i] = c.createBuffer(1, e.raw[i].length, 44100); e.buf[i].getChannelData(0).set(e.raw[i]); }
      src = c.createBufferSource(); src.buffer = e.buf[i]; src.playbackRate.value = o.rate || 1;
      g = c.createGain(); g.gain.value = o.vol == null ? 1 : o.vol; src.connect(g); node = g;
      if (o.pan && c.createStereoPanner) { node = c.createStereoPanner(); node.pan.value = o.pan; g.connect(node); }
      node.connect(getOut ? getOut() : c.destination); src.start(o.at || 0); return src;
    }
  };
}

/* the names, what each is for, and its twenty numbers */
export const MADE = Object.freeze({
  fall: [[0.5, 0, 210, 0.02, 0.10, 0.36, 0, 1.2, 9, 0, 0, 0, 0, 0.9, 0, 0, 0, 0.7, 0.05, 0, -1500], 2],
  rise: [[0.45, 0, 520, 0.02, 0.10, 0.34, 0, 1.2, -7, 0, 0, 0, 0, 0.9, 0, 0, 0, 0.7, 0.05, 0, -1500], 2],
  tick: [[0.35, 0.02, 1750, 0.001, 0.004, 0.04, 0, 1.6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.01], 3],
  pin: [[0.6, 0.02, 620, 0.001, 0.02, 0.22, 1, 1.4, 0, 0, 310, 0.03, 0, 0, 0, 0, 0, 0.5, 0.05], 3],
  land: [[0.55, 0.01, 523, 0.004, 0.08, 0.5, 0, 1.3, 0, 0, 261, 0.08, 0, 0, 0, 0, 0.09, 0.6, 0.08], 2],
  press: [[0.4, 0.05, 240, 0.001, 0.006, 0.05, 1, 1.8, -3, 0, 0, 0, 0, 0.2, 0, 0, 0, 0.6, 0.01], 3],
  velvet: [[0.9, 0.03, 120, 0.002, 0.03, 0.2, 0, 1.2, -1.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0.6, 0.05, 0, -900], 2]
});
export function mountSounds({ muted }) {
  let ac = null, out = null;
  const Z = ZZ(() => ac, () => out);
  let made = false;
  /* opened by a touch or a key, never before (a page may not sound by itself) */
  const open = () => {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      try { ac = new C(); out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination); } catch (e) { ac = null; return; }
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    if (!made) { made = true; for (const k of Object.keys(MADE)) Z.def(k, MADE[k][0], MADE[k][1]); }
  };
  window.addEventListener('pointerup', open, true);
  window.addEventListener('keydown', open, true);
  const heard = [];
  return {
    names: Object.keys(MADE), heard, open,
    play(name, o) {
      heard.push(name); if (heard.length > 64) heard.shift();
      if (muted() || !ac) return;
      try { Z.play(name, Object.assign({ rate: 0.96 + Math.random() * 0.08 }, o || {})); } catch (e) { /* no sound here; the round goes on */ }
    }
  };
}
