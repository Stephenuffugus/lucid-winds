/* sound.js: every sound in the game, made by code. Dry wood, cord, felt and small glass beads. Nothing is recorded.
   The player of sounds (ZZ below) is ZzFX Micro v1.4.0, MIT License, Copyright (c) 2019 Frank Force
   (github.com/KilledByAPixel/ZzFX, commit 7e0cd48). Changed: it opens no sound engine by itself, it plays through the game's
   own volume, and each sound is made once and kept. The wood, cord and bead makers underneath it are the game's own.
   SND.play(name, {vol, rate, pan, at}), SND.note(step), SND.bead(speed, pan), SND.muted, SND.mute(on), SND.unlock() */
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

var SND = (function () {
  var ctx = null,
    out = null,
    muted = false,
    SR = 44100,
    ends = [];
  try {
    muted = JSON.parse(localStorage.getItem('theone.mute')) === true;
  } catch (e) {}
  var Z = ZZ(
    function () {
      return ctx;
    },
    function () {
      return out;
    },
  );
  // a struck thing: a few notes that die away at their own speeds, and a click of noise at the front
  function struck(modes, click, clickMs, secs, bend) {
    var n = (secs * SR) | 0,
      b = new Float32Array(n),
      lp = 0,
      i,
      m,
      t,
      s;
    for (i = 0; i < n; i++) {
      t = i / SR;
      s = 0;
      for (m = 0; m < modes.length; m++) s += modes[m][2] * Math.exp(-t / modes[m][1]) * Math.sin(6.2832 * modes[m][0] * t * (1 - (bend || 0) * t));
      lp += 0.45 * ((Math.random() * 2 - 1) - lp);
      s += click * lp * Math.exp(-t / (clickMs / 1000));
      b[i] = s * Math.min(1, i / 20) * Math.min(1, (n - i) / 200);
    }
    return b;
  }
  // a cord plucked on a wooden frame: a string that loses its brightness fast
  function cord(f, secs, dull, knock) {
    var n = (secs * SR) | 0,
      b = new Float32Array(n),
      N = Math.round(SR / f),
      d = new Float32Array(N),
      i,
      p = 0,
      a = 0,
      y,
      lp = 0;
    for (i = 0; i < N; i++) {
      lp += 0.32 * ((Math.random() * 2 - 1) - lp);
      d[i] = lp * 1.7;
    }
    for (i = 0; i < n; i++) {
      y = d[p];
      a = dull * y + (1 - dull) * a;
      d[p] = a * 0.992;
      p = (p + 1) % N;
      b[i] = (y * 0.9 + knock * Math.exp(-i / 420) * Math.sin(i * 0.058)) * Math.min(1, i / 12) * Math.min(1, (n - i) / 900);
    }
    return b;
  }
  // cloth or felt: soft noise that swells and goes
  function felt(secs, peak, bright, grain) {
    var n = (secs * SR) | 0,
      b = new Float32Array(n),
      a = 0,
      c = 0,
      i,
      u;
    for (i = 0; i < n; i++) {
      u = i / n;
      a += bright * ((Math.random() * 2 - 1) - a);
      c += 0.02 * (a - c);
      b[i] = (a - c) * Math.pow(Math.min(1, u / peak), 1.4) * Math.pow(1 - u, 2) * (grain ? 0.6 + 0.4 * Math.sin(i * grain) : 1) * 2.4;
    }
    return b;
  }
  // [sound, seconds late, how loud], ...
  function mix() {
    var n = 0,
      i,
      k,
      o,
      l = arguments;
    for (i = 0; i < l.length; i++) n = Math.max(n, l[i][0].length + ((l[i][1] * SR) | 0));
    var b = new Float32Array(n);
    for (i = 0; i < l.length; i++) for (k = 0, o = (l[i][1] * SR) | 0; k < l[i][0].length; k++) b[o + k] += l[i][0][k] * l[i][2];
    return b;
  }
  // a sound is only made when it is first wanted, or in a quiet moment before that, one at a time: a phone never waits for them all
  var recipe = {};
  function keep(name, f, copies) {
    recipe[name] = function () {
      var k = [],
        i;
      for (i = 0; i < copies; i++) k.push(f(i));
      Z.bank[name] = { raw: k, buf: [], last: -1 };
    };
  }
  function def(name, p, copies) {
    recipe[name] = function () {
      Z.def(name, p, copies);
    };
  }
  function need(name) {
    if (!recipe[name] || Z.bank[name]) return !!Z.bank[name];
    recipe[name]();
    return true;
  }
  function idle() {
    var n = Object.keys(recipe).filter(function (k) {
      return !Z.bank[k];
    })[0];
    if (!n) return;
    need(n);
    later(idle);
  }
  function later(f) {
    if (typeof requestIdleCallback == 'function') requestIdleCallback(f, { timeout: 1500 });
    else setTimeout(f, 60);
  }
  function vary(x) {
    return x * (0.94 + Math.random() * 0.12);
  }
  function wood(f, len, hard) {
    return struck([[vary(f), len, 0.6], [vary(f * 2.57), len * 0.5, 0.3 * hard], [vary(f * 4.3), len * 0.26, 0.2 * hard]], 0.7 * hard, 3, len * 7);
  }
  (function () {
    keep('lift', function () { return felt(0.09, 0.3, 0.5); }, 3); // a card leaves the cloth
    keep('drop', function () { return mix([felt(0.07, 0.1, 0.35), 0, 0.7], [wood(210, 0.02, 0.4), 0.004, 0.5]); }, 2);
    keep('play', function () { return mix([wood(330, 0.028, 0.9), 0, 0.9], [felt(0.08, 0.08, 0.3), 0, 0.5]); }, 4); // set down on the table
    keep('no', function () { return mix([wood(150, 0.03, 0.15), 0, 0.8], [felt(0.09, 0.1, 0.12), 0, 1.1]); }, 2);
    keep('cord', function () { return cord(220, 0.42, 0.62, 0.35); }, 3); // one link of the thread; the note is set by rate
    keep('stop', function () { return mix([cord(110, 0.75, 0.55, 0.8), 0, 0.9], [cord(220, 0.6, 0.6, 0), 0.004, 0.6], [cord(330, 0.5, 0.6, 0), 0.008, 0.5], [wood(170, 0.05, 1), 0, 1]); }, 1);
    keep('hit', function () { return mix([struck([[74, 0.075, 1], [131, 0.04, 0.5]], 0.5, 6, 0.36, 0.9), 0, 1.1], [wood(240, 0.035, 1), 0, 0.8], [felt(0.16, 0.04, 0.4), 0, 0.8]); }, 3);
    keep('swing', function () { return felt(0.2, 0.7, 0.24); }, 2);
    keep('wind', function () { return mix([felt(0.24, 0.6, 0.1, 0.012), 0, 1.3], [cord(98, 0.2, 0.3, 0), 0.02, 0.22]); }, 1); // threads creak as the figure coils
    keep('hurt', function () { return mix([struck([[92, 0.06, 1]], 0.4, 7, 0.3, 1.4), 0, 1], [felt(0.14, 0.05, 0.22), 0, 1]); }, 2);
    keep('snap', function () { return mix([struck([[1900, 0.006, 0.5], [820, 0.012, 0.5]], 1.3, 1.6, 0.09), 0, 1], [cord(150, 0.3, 0.25, 0), 0.002, 0.5]); }, 4); // a thread parts
    keep('taut', function () { return mix([cord(131, 0.6, 0.5, 0.2), 0.05, 0.8], [cord(196, 0.5, 0.5, 0), 0.075, 0.5], [felt(0.14, 0.8, 0.18, 0.02), 0, 0.8]); }, 1);
    keep('beam', function () { return mix([struck([[64, 0.14, 0.7], [124, 0.1, 0.8], [211, 0.07, 0.6], [340, 0.04, 0.35]], 0.8, 9, 0.75, 0.3), 0, 0.9], [wood(262, 0.06, 0.9), 0.006, 0.9]); }, 2); // the loom's heavy bar comes down
    keep('tight', function () { return mix([cord(247, 0.16, 0.35, 0), 0.02, 0.5], [felt(0.1, 0.8, 0.3, 0.02), 0, 0.8]); }, 3); // a thread drawn tight
    keep('give', function () { return mix([felt(0.13, 0.55, 0.14, 0.014), 0, 1.2], [cord(118, 0.14, 0.25, 0), 0.01, 0.25]); }, 3); // the cloth gives
    keep('loom', function () { return mix([wood(196, 0.04, 0.6), 0.09, 0.9], [struck([[92, 0.06, 0.6]], 0.4, 6, 0.2, 0.5), 0.09, 0.5], [felt(0.1, 0.6, 0.35), 0, 0.6]); }, 3); // the next card is knocked in
    keep('turn', function () { return mix([felt(0.1, 0.5, 0.4), 0, 0.9], [wood(270, 0.03, 0.7), 0.075, 0.8]); }, 2); // a card is turned over
    // a bead landing on a wooden table: a tick of glass over a small dry knock. Six of them, all different, and the pitch of each landing moves too
    keep('bead', function (i) {
      var f = [3100, 3700, 4300, 5050, 5900, 2600][i],
        w = [760, 900, 690, 1040, 830, 610][i];
      return struck([[f, 0.0085, 0.34], [f * 1.53, 0.005, 0.2], [w, 0.011, 0.5], [w * 2.4, 0.005, 0.22]], 0.35, 0.8, 0.07);
    }, 6);
    // these three come from ZzFX itself: a wooden token on wood for buying, a dull tick for a number counting up, a thread running out
    def('coin', [1.1, 0.03, 880, 0.001, 0.008, 0.07, 1, 1.7, -3, 0, 290, 0.035, 0, 0.12, 0, 0, 0, 0.7, 0.012, 0, -2600], 3);
    def('tick', [0.7, 0.05, 620, 0, 0.002, 0.022, 1, 2, -8, 0, 0, 0, 0, 0.25, 0, 0, 0, 0.6, 0.004, 0, -2200], 3);
    def('thread', [0.55, 0.02, 420, 0.03, 0.02, 0.07, 4, 0.7, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.02, 0, -1500], 2);
  })();
  if (typeof document != 'undefined') setTimeout(function () { later(idle); }, 1200);
  // how loud each one sits beside the others
  var LEVEL = { lift: 0.5, drop: 0.55, play: 0.85, no: 0.8, cord: 0.62, stop: 0.5, hit: 0.48, swing: 1.5, wind: 1.4, hurt: 0.5, snap: 0.45, taut: 0.6, beam: 0.6, turn: 0.75, tight: 0.5, give: 0.8, loom: 0.5, bead: 0.6, coin: 1.5, tick: 1.6, thread: 1 };
  var STEPS = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3]; // the chain rises four steps, then holds
  function open(c) {
    ctx = c;
    var k = ctx.createDynamicsCompressor();
    k.threshold.value = -14;
    k.ratio.value = 5;
    k.attack.value = 0.002;
    k.release.value = 0.12;
    out = ctx.createGain();
    out.gain.value = muted ? 0 : 0.9;
    out.connect(k);
    k.connect(ctx.destination);
  }
  var S = {
    STEPS: STEPS,
    names: Object.keys(LEVEL),
    level: LEVEL,
    wave: function (name) {
      return need(name) ? Z.bank[name].raw : [];
    },
    get muted() {
      return muted;
    },
    get ready() {
      return !!ctx;
    },
    get ctx() {
      return ctx;
    },
    open: open, // sounds.html and the tests hand in their own engine
    // called on the first touch, never before
    unlock: function () {
      if (ctx) {
        if (ctx.state != 'running' && ctx.resume) ctx.resume();
        return;
      }
      var A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      try {
        open(new A());
        if (ctx.resume) ctx.resume();
      } catch (e) {
        ctx = null;
      }
    },
    mute: function (on) {
      muted = !!on;
      try {
        localStorage.setItem('theone.mute', JSON.stringify(muted));
      } catch (e) {}
      if (out) out.gain.value = muted ? 0 : 0.9;
    },
    play: function (name, o) {
      if (!ctx || muted || !need(name)) return null;
      o = o || {};
      return Z.play(name, { vol: (o.vol == null ? 1 : o.vol) * (LEVEL[name] || 0.6), rate: (o.rate || 1) * (o.exact ? 1 : 0.97 + Math.random() * 0.06), pan: o.pan || 0, at: o.at });
    },
    note: function (i, o) {
      o = o || {};
      return S.play('cord', { rate: STEPS[Math.max(0, Math.min(i, 4))], exact: 1, vol: o.vol, pan: o.pan, at: o.at });
    },
    // the two endings, wound from the same cord and wood. Won: the cloth is finished and the bar comes down on it. Lost: it runs out downwards
    tune: function (which) {
      if (!ctx || muted) return;
      var t = ctx.currentTime,
        won = which == 'win',
        n = won ? [1, 1.25, 1.5, 2, 1.5, 2, 2.5] : [1.5, 1.333, 1.2, 1, 0.8, 0.667],
        gap = won ? 0.13 : 0.24,
        i;
      for (i = 0; i < n.length; i++) S.play('cord', { rate: n[i], exact: 1, at: t + i * gap, vol: won ? 1 : 0.9 - i * 0.08 });
      t += n.length * gap;
      if (won) {
        S.play('beam', { at: t + 0.06, vol: 0.9 });
        S.play('stop', { at: t + 0.06, exact: 1, rate: 2 });
      } else {
        S.play('snap', { at: t + 0.1, rate: 0.7 });
        for (i = 0; i < 9; i++) S.bead(0.5 - i * 0.045, (i % 3) * 0.2 - 0.2, t + 0.3 + i * (0.05 + i * 0.012));
      }
    },
    // one landing. speed 0..1. Never more than twelve at once: past that a landing is simply not heard, as in a real handful
    MAXBEADS: 12,
    bead: function (speed, pan, at) {
      if (!ctx || muted || !need('bead')) return false;
      var now = at || ctx.currentTime;
      ends = ends.filter(function (t) {
        return t > now;
      });
      if (ends.length >= S.MAXBEADS) return false;
      var v = Math.max(0.03, Math.min(1, speed)),
        rate = (0.74 + Math.random() * 0.62) * (0.9 + 0.2 * v);
      ends.push(now + 0.055 / rate);
      return !!Z.play('bead', { vol: LEVEL.bead * Math.pow(v, 1.25), rate: rate, pan: Math.max(-0.8, Math.min(0.8, pan || 0)), at: now });
    },
  };
  return S;
})();
if (typeof module !== 'undefined') module.exports = { ZZ: ZZ, SND: SND };
