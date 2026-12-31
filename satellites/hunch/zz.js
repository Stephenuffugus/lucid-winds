/* zz.js: small made sounds for a one-file game. The sound maker is ZzFX Micro v1.4.0, MIT License, Copyright (c) 2019 Frank Force
   (github.com/KilledByAPixel/ZzFX, commit 7e0cd48; LICENSE beside this file: keep this note in the game). Changed for this studio
   (29 Dec 2026): it opens no sound engine of its own (the original does so while the page loads, before a touch), it plays through
   the GAME'S engine and volume, and every sound is made once and kept, so a hit costs nothing.
   var Z = ZZ(function(){ return actx; }, function(){ return masterGain; });       // the game's own context and its own volume node
   Z.def('pock', [1.2,0,190,.001,.01,.06,0,1.6,-6,0,0,0,0,.3], 4);                 // name, 20 ZzFX numbers, how many varied copies
   Z.play('pock', {vol:.9, rate:1.05, pan:-.2});                                   // rate up a little on a streak; pan early left, late right
   The 20 numbers: volume, randomness, frequency, attack, sustain, release, shape (0 sine 1 triangle 2 saw 3 tan 4 noise 5 square),
   shapeCurve, slide, deltaSlide, pitchJump, pitchJumpTime, repeatTime, noise, modulation, bitCrush, delay, sustainVolume, decay,
   tremolo, filter (minus = low pass). Good for ticks, pocks, thuds, coins, scrapes; NOT for voices, engines or anything his own
   songs or a recorded sound already does well. Check loudness with kit/sfx-meter or kit/ears; he judges the sound on his phone. */
function ZZ(getCtx, getOut) {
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
if (typeof module !== 'undefined') module.exports = ZZ;
