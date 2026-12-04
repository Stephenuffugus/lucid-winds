/* SOUNDER: the code, the shifts, the words, the story and the reading of a sender's fist. No DOM, so node can test it. */
(function (root) {
  'use strict';
  var CODE = {
    A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--',
    N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
    '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.', '0': '-----',
    '.': '.-.-.-', '?': '..--..'
  };
  var REV = {};
  Object.keys(CODE).forEach(function (k) { REV[CODE[k]] = k; });

  /* The order letters arrive in. English letter frequency (E T A O I N S H R D L U ...), so the letters that make the
     most words come first and the rare ones (X Q Z) last. Shift 1 takes five, not two: E and T alone make no words a
     child knows, E T A N O make more than thirty. Letters that sound alike are kept apart: I (..) and S (...) and
     H (....) land in three different shifts. Two night shifts at the end bring the numbers, the full stop and the
     question mark. */
  var SHIFTS = [
    { add: 'ETANO', name: 'First day' },
    { add: 'IR' }, { add: 'SD' }, { add: 'HL' }, { add: 'UC' }, { add: 'MW' }, { add: 'FG' },
    { add: 'YP' }, { add: 'BV' }, { add: 'KJ' }, { add: 'XQZ' },
    { add: '12345.', name: 'Night shift' },
    { add: '67890?', name: 'Night shift' }
  ];
  function known(n) { var s = ''; for (var i = 0; i <= n && i < SHIFTS.length; i++) s += SHIFTS[i].add; return s; }

  /* The word bank. Every entry is a real word (or, on the night shifts, a real telegram line with numbers).
     Each shift's list only uses letters known by then, and every entry uses at least one letter new that shift. */
  var BANK = [
    'AN AT ATE EAT TEA TEN NET ANT TAN NEAT TENT EATEN TEEN TEE ON NO TO NOT TON ONE TOE TONE NOTE OAT NOON ONTO TOO ATONE NANA',
    'IT IN TIN TIE NINE INTO RAIN TRAIN RAT ART EAR NEAR TEAR RATE RENT TREE IRON NOR ROT ORE TORN TIRE AIR RIOT ROAR',
    'SO SEA SEE SET SAT SIT SON STAR NEST EAST SEAT TOAST STONE ROSE NOSE DOT DO DEN END AND RED ROAD READ DEAR DATE DIRT DOOR SIDE STAND STORE SEND',
    'HE HI HAT HOT HEN HER HIS HAS HEAD HEAT HORSE HOTEL HOLD HALT LATE LAND LOST LIST LION LOAD LITTLE SALT TELL STILL HILL HELLO SHELL HOLE',
    'US SUN RUN NUT CUT HUT TUNE TRUE UNDER AUNT HURT ROUND SOUND CAT CAN COT CORN CARE CART COAT COLD CHAIR CHURCH LUNCH SUCH CLOUD',
    'ME MAN MAT MEN MET MOM MOON MAIL MEAT TEAM NAME HOME TIME MORE COME STORM WE WET WAS WON WIN WEST WIND WATER WORD WALL WORM SNOW TOWN NOW HOW',
    'FAT FUN FOR FAR FIRE FARM FISH FOUR FROM FROST LEFT GO GET GOT GAS GIFT GOOD GOLD GATE GRAIN GREEN RING SING SONG DOG FOG',
    'YES YET YOU YOUR YARD YEAR MY DAY MAY SAY STAY HAPPY PEN PET PIG POT PIE PAID PAPER PLAN POST PRICE SPRING STOP UP MAP TOP',
    'BE BED BIG BAG BAT BIRD BOAT BELL BABY BRIDE BREAD BROWN BRING VAN VET VERY VOTE VISIT VALLEY SEVEN OVER RIVER LOVE BRAVE',
    'KEY KIT KING KITE KNOW BAKE CAKE LAKE MILK TALK WALK BOOK DUCK SOCK JAM JAR JOB JOG JOIN JOKE JUMP JUST JELLY JACKET',
    'BOX FOX SIX MIX FIX WAX TAXI NEXT EXIT EXTRA OX QUIZ QUEEN QUICK QUIET QUILT QUOTE SQUARE ZOO ZERO ZIP ZONE ZEBRA LAZY FROZEN DOZEN BUZZ',
    '1|2 PIES|TRAIN 4.|ROOM 12|3 PM.|5 COWS|CAR 14|SEAT 21|PLATFORM 3|53 MILES|4 BAGS.|JUNE 15|21 GUESTS|2 CAKES.|BOX 45|ROUTE 3|5 CENTS|STALL 2|PEN 13|LOT 42|ALL WELL.|COME HOME.',
    'WHO?|6 PM|TRAIN 9|WHEN?|WHERE?|ROOM 70|80 MILES|ARE YOU OK?|1890|HOW MANY?|SEAT 6|9 AM|7 DAYS|FARE 60 CENTS|SNOW 8 INCHES|IS IT 10?|100 YEARS|CAN YOU COME?|GATE 7|WHAT TIME?|WHO IS IT?'
  ].map(function (s) { return s.indexOf('|') >= 0 ? s.split('|') : s.split(' '); });

  /* A town's news over the shifts: Willow Creek, one wedding, one storm, one late train. The player copies the
     letters they know; the stationmaster writes the rest in for them, so the story can be told in plain words
     from the first day. */
  /* Story telegrams are cut into lines of at most 14 letters ('|' marks a line), so a nine year old never faces a
     wall of letters: through shift 5 every telegram is one short line; from shift 6 the long ones come a line at a
     time, the tape torn off between lines as a real operator tore it. */
  var STORY = [
    { from: 'Nat Wren, out on the rail line', to: 'Anne Hale, at the bakery', text: 'NAT COMES HOME' },
    { from: 'Nat Wren', to: 'Anne Hale', text: 'MARRY ME? NAT' },
    { from: 'Anne Hale', to: 'Nat Wren', text: 'YES YES YES. ANNE' },
    { from: 'Mrs. Hale', to: 'the whole town', text: 'WEDDING SUNDAY' },
    { from: 'the baker', to: 'Dunn farm', text: 'SIX JARS HONEY' },
    { from: 'Red Butte station', to: 'all stations west', text: 'STORM COMING|FROM THE WEST' },
    { from: 'the railroad', to: 'Willow Creek', text: 'SNOW ON TRACK.|TRAIN LATE' },
    { from: 'Nat Wren', to: 'Anne Hale', text: 'NAT SAFE|AT RED BUTTE.|WAITING' },
    { from: 'Red Butte station', to: 'Willow Creek', text: 'FARMERS DIGGING|OUT THE TRACK' },
    { from: 'Nat Wren', to: 'Anne Hale', text: 'TRAIN MOVING.|HOME BY SUPPER' },
    { from: 'the baker', to: 'Anne Hale', text: 'CAKE SAFE.|HONEY CAME' },
    { from: 'Nat and Anne Wren', to: 'Willow Creek', text: 'MARRIED SUNDAY|12 NOON.|THANK YOU ALL' },
    { from: 'Mr. Pruitt, the stationmaster', to: 'you', text: 'WHO RAN THE KEY|ALL WEEK?|YOU DID' }
  ];
  var LINE_MAX = 14;
  function letters(s) { return String(s).replace(/ /g, '').length; }
  /* A telegram's lines: the story's own '|' breaks, else words packed greedily up to 14 letters a line. */
  function lines(text) {
    if (text.indexOf('|') >= 0) return text.split('|');
    var out = [], cur = '';
    text.split(' ').forEach(function (w) {
      var next = cur ? cur + ' ' + w : w;
      if (cur && letters(next) > LINE_MAX) { out.push(cur); cur = w; } else cur = next;
    });
    if (cur) out.push(cur);
    return out;
  }
  function plain(text) { return String(text).split('|').join(' '); }

  /* Words for a shift: entries from that shift's list (all of them use a new letter), shortest first early on. */
  function wordsFor(n, count, rnd) {
    rnd = rnd || Math.random;
    var list = BANK[n].slice();
    var maxLen = n === 0 ? 3 : n < 3 ? 4 : 6;
    var pool = list.filter(function (w) { return w.length <= maxLen; });
    if (pool.length < count) pool = list;
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    var out = pool.slice(0, count);
    // after the first few shifts, one telegram in three is two words: a word from today and one from before
    if (n >= 3) for (var k = 2; k < out.length; k += 3) {
      var prev = BANK[Math.floor(rnd() * n)];
      out[k] = out[k] + ' ' + prev[Math.floor(rnd() * prev.length)];
    }
    return out;
  }

  /* Timing. Characters at a proper speed, with long gaps between them (Farnsworth): you hear each letter as one
     sound, and have time to think between letters. wpm is the character speed, eff the overall speed. */
  function timing(wpm, eff) {
    var u = 1200 / wpm;
    // Farnsworth: stretch the gaps between characters and words so the whole runs at eff words per minute
    var ta = (60 * wpm - 37.2 * eff) / (wpm * eff) * 1000; // total extra delay per word, ms
    var charGap = 3 * ta / 19, wordGap = 7 * ta / 19;
    return { unit: u, charGap: Math.max(3 * u, charGap), wordGap: Math.max(7 * u, wordGap) };
  }
  /* The schedule of a text: [{t, on, off, ch}] in ms from the start, for sound and for the printed tape. */
  function schedule(text, tm) {
    var out = [], t = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (ch === ' ') { t += tm.wordGap - tm.charGap; continue; }
      var c = CODE[ch]; if (!c) continue;
      for (var k = 0; k < c.length; k++) {
        var d = c[k] === '.' ? tm.unit : 3 * tm.unit;
        out.push({ t: t, d: d, ch: ch, first: k === 0, last: k === c.length - 1 });
        t += d + (k < c.length - 1 ? tm.unit : 0);
      }
      t += tm.charGap;
    }
    return { marks: out, total: t };
  }

  /* Reading a fist. A real operator's dots are not 80 ms: everyone keys at their own pace. So the dot is measured
     from the sender's own presses. With both kinds of press in the recent history, the two groups are split where
     the gap between them is widest (on a log scale, since a dash is three times a dot, not a fixed amount longer);
     the line between dot and dash sits halfway between the two groups. With only one kind seen so far, the running
     dot estimate decides (anything over twice a dot is a dash). Letter gaps are judged against the same dot. */
  function Fist(unit) {
    this.unit = unit || 120;
    this.hist = []; // recent press lengths, ms
  }
  Fist.prototype.threshold = function () {
    var h = this.hist.slice(-16);
    if (h.length >= 3) {
      var lg = h.map(Math.log).sort(function (a, b) { return a - b; });
      var best = -1, at = -1;
      for (var i = 1; i < lg.length; i++) { var gap = lg[i] - lg[i - 1]; if (gap > best) { best = gap; at = i; } }
      var lo = mean(lg.slice(0, at)), hi = mean(lg.slice(at));
      // two real groups: the long ones are at least 1.8 times the short ones
      if (hi - lo >= Math.log(1.8)) return Math.exp((lo + hi) / 2);
    }
    return this.unit * 2;
  };
  Fist.prototype.press = function (ms) {
    var th = this.threshold();
    var el = ms < th ? '.' : '-';
    this.hist.push(ms); if (this.hist.length > 24) this.hist.shift();
    // the dot estimate: median of recent unit guesses (a dot is one unit, a dash three)
    this.units = (this.units || []).concat([el === '.' ? ms : ms / 3]).slice(-10);
    var s = this.units.slice().sort(function (a, b) { return a - b; });
    this.unit = Math.max(45, Math.min(450, s[Math.floor(s.length / 2)]));
    return el;
  };
  // the pause that ends a letter: a real letter gap is three dots and the gap inside a letter is one, so the line sits
  // at a bit over two (measured in test/play.mjs: higher and shaky hands run letters together), never under 140 ms
  Fist.prototype.letterGap = function () { return Math.max(140, this.unit * 2.1); };
  Fist.prototype.wordGap = function () { return Math.max(700, this.unit * 6); };
  function mean(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s / a.length; }

  /* The sound, as numbers both the game and test/sound.mjs use. A sounder makes no tone: its armature knocks down on
     its stop when the current starts (a woody knock with a low thump) and ticks back up when it stops; the operator
     hears the length of a dot or dash as the time between the two. The tone option is a 620 Hz oscillator that
     rises and falls with a 4 ms time constant (no clicks at the edges). */
  var SOUND = {
    down: { band: 1100, q: 3, gain: 0.9, decay: 0.06, thump: { from: 190, to: 90, gain: 0.5, decay: 0.07 } },
    up: { band: 2400, q: 5, gain: 0.45, decay: 0.035 },
    tone: { freq: 620, gain: 0.25, tc: 0.004 },
    lead: 0.08 // seconds between pressing play and the first element
  };
  /* What the line does, in seconds from the start: every element switches the current on and then off. */
  function events(text, wpm, eff) {
    var tm = timing(wpm, eff), sc = schedule(text, tm), out = [];
    sc.marks.forEach(function (m) { out.push({ t: SOUND.lead + m.t / 1000, on: true, ch: m.ch }); out.push({ t: SOUND.lead + (m.t + m.d) / 1000, on: false, ch: m.ch }); });
    return { ev: out, tm: tm, total: SOUND.lead + sc.total / 1000 };
  }
  /* The same sound worked out sample by sample (no audio device needed): clicks are noise bursts under the same
     exponential envelopes, the tone a sine under the same first-order rise and fall. rnd makes it repeatable. */
  function synth(evs, sr, mode, rnd) {
    rnd = rnd || Math.random;
    var end = 0; evs.forEach(function (e) { end = Math.max(end, e.t); });
    var n = Math.ceil((end + 0.3) * sr), buf = new Float32Array(n), i, k;
    if (mode === 'tone') {
      var T = SOUND.tone, g = 0, target = 0, ei = 0, sorted = evs.slice().sort(function (a, b) { return a.t - b.t; }), a = 1 - Math.exp(-1 / (T.tc * sr));
      for (i = 0; i < n; i++) {
        while (ei < sorted.length && sorted[ei].t * sr <= i) { target = sorted[ei].on ? T.gain : 0; ei++; }
        g += (target - g) * a;
        buf[i] = g * Math.sin(2 * Math.PI * T.freq * i / sr);
      }
      return buf;
    }
    evs.forEach(function (e) {
      var C = e.on ? SOUND.down : SOUND.up, s0 = Math.round(e.t * sr), len = Math.round((C.decay + 0.02) * sr);
      var tau = C.decay / Math.log(C.gain / 0.001); // exponentialRampToValueAtTime: gain to 0.001 over decay
      for (k = 0; k < len && s0 + k < n; k++) {
        var t = k / sr, env = t < C.decay ? C.gain * Math.exp(-t / tau) : 0;
        var v = (rnd() * 2 - 1) * env;
        if (C.thump) { var th = C.thump, f = th.from * Math.pow(th.to / th.from, Math.min(1, t / 0.05)), tg = t < th.decay ? th.gain * Math.exp(-t / (th.decay / Math.log(th.gain / 0.001))) : 0; v += Math.sin(2 * Math.PI * f * t) * tg; }
        buf[s0 + k] += v;
      }
    });
    return buf;
  }

  /* Reading what a learner MEANT. When the game knows which letter is being sent, it does not ask the presses to hit a
     clock: it asks whether their SHAPE is the letter's. The letter is judged as soon as it has as many presses as the
     letter has elements (so a slow hand's pauses never cut it short), and:
     - a letter with both dots and dashes is right when every press meant as a dash is clearly longer than every press
       meant as a dot (by the level's ratio), wherever the hand's own speed sits;
     - a letter of dots only (E I S H 5) is right when no press is longer than hiDot of the hand's dot;
     - a letter of dashes only (T M O 0) is right when no press is shorter than loDash of the hand's dot.
     LEVELS run from forgiving (the first day) to an operator's ear; the player climbs them only by sending cleanly
     (test/play.mjs measures how much error each level forgives). */
  var LEVELS = [
    { name: 'first day', ratio: 1.25, hiDot: 2.6, loDash: 1.4 },
    { name: 'steady', ratio: 1.5, hiDot: 2.3, loDash: 1.7 },
    { name: 'operator', ratio: 1.8, hiDot: 2.0, loDash: 2.0 }
  ];
  function judge(presses, want, unit, lv) {
    var code = CODE[want] || '', L = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, lv || 0))], i;
    // what a plain reader makes of it, for showing the player and for a wrong count
    var th = unit * 2, made = presses.map(function (ms) { return ms < th ? '.' : '-'; }).join('');
    if (presses.length !== code.length) return { ok: false, made: made, got: REV[made] || null };
    var dots = [], dashes = [];
    for (i = 0; i < code.length; i++) (code[i] === '.' ? dots : dashes).push(presses[i]);
    var ok;
    if (dots.length && dashes.length) ok = Math.min.apply(null, dashes) >= L.ratio * Math.max.apply(null, dots);
    else if (dots.length) ok = Math.max.apply(null, dots) <= L.hiDot * unit;
    else ok = Math.min.apply(null, dashes) >= L.loDash * unit;
    if (ok) return { ok: true, made: code, got: want };
    // wrong: say what the shape looked like. For a mixed letter, sort its presses into short and long around their
    // own middle, so a dash that came out too short shows as a dot.
    if (dots.length && dashes.length) {
      var lg = presses.map(Math.log), mid = (Math.min.apply(null, lg) + Math.max.apply(null, lg)) / 2;
      made = presses.map(function (ms) { return Math.log(ms) < mid ? '.' : '-'; }).join('');
      if (made === code) made = presses.map(function (ms) { return ms < th ? '.' : '-'; }).join('');
    } else if (dots.length) made = presses.map(function (ms) { return ms <= L.hiDot * unit ? '.' : '-'; }).join('');
    else made = presses.map(function (ms) { return ms >= L.loDash * unit ? '-' : '.'; }).join('');
    if (made === code) made = code.split('').map(function (c) { return c === '.' ? '-' : '.'; }).join('');
    return { ok: false, made: made, got: REV[made] || null };
  }
  /* The fist learns from presses whose meaning is known (a letter judged right): the dot estimate stays honest. */
  Fist.prototype.learn = function (ms, el) {
    this.hist.push(ms); if (this.hist.length > 24) this.hist.shift();
    this.units = (this.units || []).concat([el === '.' ? ms : ms / 3]).slice(-10);
    var s = this.units.slice().sort(function (a, b) { return a - b; });
    this.unit = Math.max(45, Math.min(450, s[Math.floor(s.length / 2)]));
  };
  /* How the game climbs. Twenty letters remembered; 18 right first time moves up a level, 12 or fewer moves down. */
  var RX_SPEEDS = [{ wpm: 10, eff: 5 }, { wpm: 13, eff: 6 }, { wpm: 15, eff: 7 }, { wpm: 18, eff: 9 }];
  function climb(hist, lv, top) {
    if (hist.length < 20) return { lv: lv, hist: hist };
    var good = hist.filter(Boolean).length;
    if (good >= 18 && lv < top) return { lv: lv + 1, hist: [], moved: 1 };
    if (good <= 12 && lv > 0) return { lv: lv - 1, hist: [], moved: -1 };
    return { lv: lv, hist: hist };
  }
  /* The first day: a line test (E, then T), three messages to send, then receiving taught a letter, two letters, a
     word. Each new letter is used in a word at once. Three choices on the receiving pad. */
  var FIRST_DAY = [
    { type: 'tx', w: 'E', teach: 'E', to: 'Red Butte', why: 'Red Butte is listening. Test the line.' },
    { type: 'tx', w: 'T', teach: 'T', to: 'Red Butte', why: 'Now hold the key down.' },
    { type: 'tx', w: 'TEA', teach: 'A', to: 'the store at Red Butte', why: 'The hotel has run out of tea.' },
    { type: 'tx', w: 'AT TEN', teach: 'N', to: 'Dr. Ames at Red Butte', why: 'He asks when the train leaves.' },
    { type: 'tx', w: 'AT NOON', teach: 'O', to: 'Dr. Ames at Red Butte', why: 'The train is running late.' },
    { type: 'rx', w: 'T', choose: 3, from: 'Red Butte', why: 'Now listen. A letter is coming in.' },
    { type: 'rx', w: 'AN', choose: 3, from: 'Red Butte', why: 'Two letters this time.' },
    { type: 'rx', w: 'NO TEA', choose: 3, from: 'the store at Red Butte', why: 'The store answers the hotel.' }
  ];
  /* Three choices for receiving: the right letter and two known ones, the first unlike it in sound, the second like. */
  function choices(want, knownSet, n, rnd) {
    rnd = rnd || Math.random;
    var pool = knownSet.split('').filter(function (c) { return c !== want && /[A-Z0-9.?]/.test(c); });
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    var out = [want].concat(pool.slice(0, (n || 3) - 1));
    for (i = out.length - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = out[i]; out[i] = out[j]; out[j] = t; }
    return out;
  }

  /* The sender: the key's presses gathered into letters. The page and test/play.mjs both drive this same object, so
     what the test measures is what the player gets. want = the letter the form asks for (null on the free key). */
  function Sender(fist, lv) { this.fist = fist; this.lv = lv || 0; this.presses = []; }
  // as the presses come in, what they look like so far (for the pencilled dots under the letter)
  Sender.prototype.sofar = function () { var th = this.fist.threshold(); return this.presses.map(function (ms) { return ms < th ? '.' : '-'; }).join(''); };
  // a press ended: a result when the letter is complete (as many presses as the letter has elements), else null
  Sender.prototype.up = function (ms, want) {
    this.presses.push(ms);
    if (want && CODE[want] && this.presses.length >= CODE[want].length) return this.end(want);
    return null;
  };
  // how long a pause ends a letter that is still short of its count. With a known letter that is a long, kind wait
  // (a pause to think never cuts a letter); on the free key it is the fist's own letter gap.
  Sender.prototype.gap = function (want) { return want ? Math.max(650, this.fist.unit * 4.5) : this.fist.letterGap(); };
  Sender.prototype.end = function (want) {
    var p = this.presses, f = this.fist, r;
    this.presses = [];
    if (!p.length) return null;
    if (want) {
      r = judge(p, want, f.unit, this.lv);
      var learned = false, cw = CODE[want] || '', one = cw.length && cw.split('').every(function (c) { return c === cw[0]; });
      if (r.ok) for (var i = 0; i < p.length; i++) f.learn(p[i], cw[i]);
      // a letter of one kind (I S H, T M O) with the right number of even presses was the right SHAPE at the wrong
      // scale: a hand slower or quicker than the fist remembers (a new day, a tired hand). Learn it as meant, so the
      // fist follows the hand instead of reading every slow dot as a dash for ever (found by test/shifts.mjs: a
      // 320 ms hand on a fist of 130 never got I through). Two real holds for I teach a long dot once; the next T,
      // judged on its own, pulls it back. Only on the SECOND such miss of the same letter in a row (the first moves
      // nothing), so one deliberate pair of holds for I does not move the fist at all.
      else if (one && p.length === cw.length && Math.max.apply(null, p) < 2 * Math.min.apply(null, p)) {
        if (this.missed === want) { for (var q = 0; q < p.length; q++) f.learn(p[q], cw[q]); learned = true; } // else: wait and see, learn nothing
      } else p.forEach(function (ms) { f.press(ms); });
      this.missed = r.ok || learned ? null : want;
    } else {
      var made = p.map(function (ms) { return f.press(ms); }).join('');
      r = { ok: !!REV[made], made: made, got: REV[made] || null };
    }
    r.presses = p;
    return r;
  };

  /* Shifts 2 onward, each a small day in the town (Dec 2026). The day opens on who is waiting and why (a picture and one
     line, no chart); each new letter is met on its own at the key (the glow, the hand, the dot and dash ring, its
     rhythm drawn at the player's pace) and used at once in a word of that day's news. Then the store, the farm or Red
     Butte answers, one more message goes, and the shift's story telegram comes in last. Jobs: [type, word, why,
     teach, choose]. Every word uses only letters known by that shift (test/shifts.mjs checks), except the night
     shifts, whose numbers not yet met are pencilled in under the figure the first time.
     who: the person in the picture, where (far = Red Butte, near = here), and how they look (coat, hat, a thing held).
     thing: what arrives on the desk that day (drawn in index.html, none of them a button). */
  var DAYS = [
    null,
    { who: { name: 'Mrs. Ames', at: 'far', coat: '#6b3a4a', hat: 'bonnet', prop: 'none' }, thing: 'lamp',
      line: 'Mrs. Ames waits at Red Butte to hear the doctor got in.', jobs: [
      ['tx', 'I', 'Mrs. Ames waits at Red Butte. First, a new letter.', 'I'],
      ['tx', 'IN AT NINE', 'He came in on the nine train.'],
      ['tx', 'R', 'Now Red Butte asks about the weather. A new letter.', 'R'],
      ['tx', 'RAIN', 'Tell them it is raining here.'],
      ['rx', 'NO RAIN', 'Red Butte answers.', '', 3],
      ['tx', 'IRON TIRE', 'The smith wants an iron tire for a wagon.']] },
    { who: { name: 'Nat', at: 'far', coat: '#5a4a2a', hat: 'cap', prop: 'none' }, thing: 'map',
      line: 'Nat waits at Red Butte for Anne\'s answer. The whole line is listening.', jobs: [
      ['tx', 'S', 'Nat waits at Red Butte. First, a new letter.', 'S'],
      ['tx', 'IT IS SENT', 'Nat asks if his telegram went. Tell him.'],
      ['tx', 'D', 'Another new letter.', 'D'],
      ['tx', 'ANNE READ IT', 'Anne has read it.'],
      ['rx', 'AND', 'Nat asks.', '', 3],
      ['tx', 'SOON', 'Tell him: soon.']] },
    { who: { name: 'the preacher', at: 'far', coat: '#1e1e24', hat: 'bowler', prop: 'book' }, thing: 'photo',
      line: 'Anne said yes. The preacher at Red Butte waits to hear the plans.', jobs: [
      ['tx', 'H', 'The preacher waits. First, a new letter.', 'H'],
      ['tx', 'HER DRESS', 'Anne needs her dress from Red Butte.'],
      ['tx', 'L', 'Another new letter.', 'L'],
      ['tx', 'TEN LILIES', 'And ten lilies for the church.'],
      ['rx', 'ALL SENT', 'Red Butte answers.', '', 3],
      ['tx', 'HOTEL', 'Rooms at the hotel, for the guests.']] },
    { who: { name: 'the store', at: 'far', coat: '#4a5a3a', hat: 'none', prop: 'apron' }, thing: 'honey',
      line: 'The baker is making the wedding cake. Red Butte\'s store waits for the order.', jobs: [
      ['tx', 'U', 'The store waits. First, a new letter.', 'U'],
      ['tx', 'NUTS', 'The baker wants nuts for the cake.'],
      ['tx', 'C', 'Another new letter.', 'C'],
      ['tx', 'CHERRIES', 'And cherries for the top.'],
      ['rx', 'CAN SEND', 'The store answers.', '', 3],
      ['tx', 'ON NOON TRAIN', 'Put them on the noon train.']] },
    { who: { name: 'a farmer', at: 'near', coat: '#6a4a2a', hat: 'straw', prop: 'none', sky: 'storm' }, thing: 'glass',
      line: 'Red Butte sees dark clouds in the west. A farmer here waits for word.', jobs: [
      ['tx', 'M', 'A farmer is at the window. First, a new letter.', 'M'],
      ['tx', 'COME HOME', 'He wants his son home from Red Butte.'],
      ['tx', 'W', 'Another new letter.', 'W'],
      ['tx', 'WIND IN THE WEST', 'Tell Red Butte the wind here.'],
      ['rx', 'MORE WIND', 'Red Butte answers.', '', 3],
      ['tx', 'COWS IN', 'The farms bring their cows in.']] },
    { who: { name: 'the conductor', at: 'far', coat: '#1e2a44', hat: 'cap', prop: 'none', sky: 'snow' }, thing: 'lantern',
      line: 'The storm came in the night. The conductor at Red Butte waits to hear of the track.', jobs: [
      ['tx', 'F', 'Red Butte waits. First, a new letter.', 'F'],
      ['tx', 'FROST', 'Tell them: frost on the fields.'],
      ['tx', 'G', 'Another new letter.', 'G'],
      ['tx', 'GALE', 'And a gale still blowing.'],
      ['rx', 'GO SLOW', 'Red Butte answers.', '', 3],
      ['tx', 'WIRE IS GOOD', 'The wire still works. Say so.']] },
    { who: { name: 'Anne', at: 'near', coat: '#7a4a5a', hat: 'bonnet', prop: 'none', sky: 'snow' }, thing: 'coffee',
      line: 'Nat\'s train is stuck in the snow. Anne waits here at the window.', jobs: [
      ['tx', 'Y', 'Anne waits at the window. First, a new letter.', 'Y'],
      ['tx', 'ANY NEWS', 'Anne asks Red Butte for news.'],
      ['tx', 'P', 'Another new letter.', 'P'],
      ['tx', 'PLEASE', 'Please, she says.'],
      ['rx', 'STAY PUT', 'Red Butte answers: the train must wait.', '', 3],
      ['tx', 'SEND SOUP', 'The hotel asks Red Butte to take soup to the train.']] },
    { who: { name: 'Dr. Ames', at: 'far', coat: '#1e1e24', hat: 'bowler', prop: 'bag', sky: 'snow' }, thing: 'spike',
      line: 'A baby is coming at the Dunn farm. The doctor is at Red Butte.', jobs: [
      ['tx', 'B', 'The doctor waits. First, a new letter.', 'B'],
      ['tx', 'BABY COMING', 'Mr. Dunn needs the doctor.'],
      ['tx', 'V', 'Another new letter.', 'V'],
      ['tx', 'VERY SOON', 'Very soon.'],
      ['rx', 'BY SLED', 'The doctor answers.', '', 3],
      ['tx', 'BABY BOY', 'Later, news from the farm.']] },
    { who: { name: 'the diggers', at: 'far', coat: '#6a4a2a', hat: 'straw', prop: 'shovel' }, thing: 'timetable',
      line: 'The track is nearly clear. Willow Creek waits for the train.', jobs: [
      ['tx', 'K', 'Red Butte waits. First, a new letter.', 'K'],
      ['tx', 'TRACK CLEAR', 'Ask: is the track clear?'],
      ['tx', 'J', 'Another new letter.', 'J'],
      ['tx', 'JUST IN TIME', 'Just in time for the wedding.'],
      ['rx', 'JOB DONE', 'The diggers answer.', '', 3],
      ['tx', 'THANK YOU', 'Willow Creek thanks the diggers.']] },
    { who: { name: 'the baker', at: 'near', coat: '#e8dcc0', hat: 'none', prop: 'apron' }, thing: 'cake',
      line: 'The wedding is near. The baker waits for the last parcel.', jobs: [
      ['tx', 'X', 'The baker waits. First, a new letter.', 'X'],
      ['tx', 'SIX BOXES', 'Six boxes came on the train.'],
      ['tx', 'Q', 'Another new letter.', 'Q'],
      ['tx', 'QUITE SAFE', 'Quite safe.'],
      ['tx', 'Z', 'One more new letter.', 'Z'],
      ['tx', 'A DOZEN EGGS', 'And a dozen eggs.'],
      ['rx', 'QUICK', 'Red Butte answers.', '', 3]] },
    { who: { name: 'the guests', at: 'far', coat: '#4a3a5a', hat: 'bonnet', prop: 'none', sky: 'night' }, thing: 'bell',
      line: 'Night. Wedding guests wait at Red Butte for rooms.', jobs: [
      ['tx', '1', 'Numbers tonight. First, the figure 1.', '1'],
      ['tx', 'ROOM 12', 'A room for the guests.'],
      ['tx', '5', 'Another figure.', '5'],
      ['tx', '5 GUESTS', 'Five guests on the train.'],
      ['rx', 'AT 3', 'Red Butte answers.', '', 3],
      ['tx', '.', 'The full stop ends a telegram.', '.'],
      ['tx', 'ALL WELL.', 'Tell them all is well.']] },
    { who: { name: 'Mr. Pruitt', at: 'near', coat: '#3a3a4a', hat: 'bowler', prop: 'none', sky: 'night' }, thing: 'frame',
      line: 'The last night of the week. Mr. Pruitt, the stationmaster, has a question.', jobs: [
      ['tx', '6', 'The last figures. First, 6.', '6'],
      ['tx', '6 PM', 'The party starts at six.'],
      ['tx', '?', 'The question mark.', '?'],
      ['tx', 'WHO?', 'Who is coming?'],
      ['rx', '80 MILES', 'Red Butte answers: they come from far.', '', 3],
      ['tx', 'TRAIN 9', 'The train at nine.']] }
  ];
  /* A day's jobs as the page and the tests use them (the story telegram is added by the page). */
  function dayJobs(n) {
    var D = DAYS[n]; if (!D) return null;
    return D.jobs.map(function (j) { return { type: j[0], w: j[1], why: j[2], teach: j[3] || '', choose: j[4] || 0 }; });
  }

  function encode(text) {
    return String(text).toUpperCase().split(/\s+/).filter(Boolean).map(function (w) {
      return w.split('').map(function (c) { return CODE[c] || ''; }).filter(Boolean).join(' ');
    }).join(' / ');
  }
  function decode(code) {
    return String(code).replace(/[·•]/g, '.').replace(/[−–—_]/g, '-').trim().split(/\s*\/\s*|\s{2,}/).map(function (w) {
      return w.trim().split(/\s+/).map(function (c) { return REV[c] || (c ? '#' : ''); }).join('');
    }).join(' ');
  }

  var api = { CODE: CODE, REV: REV, SHIFTS: SHIFTS, BANK: BANK, STORY: STORY, known: known, wordsFor: wordsFor, timing: timing,
    schedule: schedule, Fist: Fist, lines: lines, plain: plain, letters: letters, LINE_MAX: LINE_MAX, SOUND: SOUND, events: events, synth: synth, encode: encode, decode: decode,
    LEVELS: LEVELS, judge: judge, climb: climb, RX_SPEEDS: RX_SPEEDS, FIRST_DAY: FIRST_DAY, DAYS: DAYS, dayJobs: dayJobs, choices: choices, Sender: Sender };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SOUNDER = api;
})(this);
