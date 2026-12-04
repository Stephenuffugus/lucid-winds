/* The turn engine. The ONLY code that moves a piece.

   The page, the solver and the tests all call turn() below. It is one turn,
   in the order the spec numbers it (step1 .. step8). Rooms arrive as text
   (rooms.js, legend in ROOMS.md) and parseRoom() turns them into a static
   room plus a starting state.

   Coordinates. Each room is 9 columns by 6 rows. x runs screen left to
   screen right in BOTH rooms. h is the height above the water: h = 0 is the
   bank (the row nearest the water), h = 5 the row farthest from it. Gravity
   pulls toward h = 0 in both rooms, climb is h + 1, descend is h - 1. The
   page draws the Walker's room with h = 5 at the top of the screen and the
   Image's room upside down (h = 0 just under the waterline). A cell is
   numbered h * 9 + x. Room 0 is the Walker's, room 1 the Image's.

   The state is plain data, so undo is a copy and the solver can key it:
     f  [walkerCell, imageCell]
     c  [[crates in room 0], [crates in room 1]]   sorted cell numbers
     s  [[shells in room 0], [shells in room 1]]   sorted cell numbers
     g  one '0' or '1' per gate letter (room.letters order), '1' = open
     q  the Image's queue, oldest first ([] when the room has no lag)
     fl flowers still standing in the Image's room, sorted
     st turns the Image still stays at a flower it reached
     n  turns taken (not part of the key)                                    */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) { module.exports = api; }
  else { root.UnderselfTurn = api; }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var COLS = 9, ROWS = 6, CELLS = COLS * ROWS;
  var WALKER = 0, IMAGE = 1;
  var INPUTS = ['l', 'r', 'u', 'd', 'w'];
  var DELTA = { l: [-1, 0], r: [1, 0], u: [0, 1], d: [0, -1], w: [0, 0] };
  var MIRROR = { l: 'r', r: 'l', u: 'u', d: 'd', w: 'w' };
  var LEGEND = '.~#=Ho@*"%0abcdefABCDEF';
  var WATERLINE = '---------';

  /* ------------------------------------------------------------------ */
  /* Rooms as text                                                       */
  /* ------------------------------------------------------------------ */

  function fail(msg) { throw new Error('room text: ' + msg); }

  function parseRoom(text) {
    var raw = String(text).split(/\r?\n/);
    var head = { name: '', lag: '0', shell: 'no', exit: 'no', say: '' };
    var grid = [];
    raw.forEach(function (line) {
      var ln = line.replace(/\s+$/, '').replace(/^\s+/, '');
      if (!ln || ln.charAt(0) === ';') return;
      var sp = ln.indexOf(' ');
      if (sp > 0) {
        var k = ln.slice(0, sp).toLowerCase(), v = ln.slice(sp + 1).trim();
        if (!(k in head)) fail('unknown header "' + k + '"');
        head[k] = v;
        return;
      }
      grid.push(ln);
    });
    if (grid.length !== 13 || grid[6] !== WATERLINE) {
      fail('need 6 rows, a waterline of nine dashes, then 6 rows (got ' + grid.length + ' lines)');
    }
    var lag = parseInt(head.lag, 10);
    if (lag !== 0 && lag !== 2) fail('lag must be 0 or 2');
    var room = {
      name: head.name, say: head.say, lag: lag,
      shells: /^(yes|on|1)$/i.test(head.shell),
      exit: /^top$/i.test(head.exit),
      fix: [new Array(CELLS), new Array(CELLS)],
      thresholds: [-1, -1], letters: [], plates: {}, gates: {}, text: String(text)
    };
    var st = { f: [-1, -1], c: [[], []], s: [[], []], g: '', q: [], fl: [], st: 0, n: 0 };
    for (var i = 0; i < 13; i++) {
      if (i === 6) continue;
      var row = grid[i];
      if (row.length !== COLS) fail('row ' + (i + 1) + ' is ' + row.length + ' wide, not 9');
      var r = i < 6 ? WALKER : IMAGE;
      var h = i < 6 ? 5 - i : i - 7;
      for (var x = 0; x < COLS; x++) {
        var ch = row.charAt(x), cell = h * COLS + x, put = '.';
        if (LEGEND.indexOf(ch) < 0) fail('unknown piece "' + ch + '" in row ' + (i + 1));
        if (ch === '~' && h !== 0) fail('open water only on the bank, row ' + (i + 1));
        if (ch === '"' && r !== WALKER) fail('reeds grow in the Walker\'s room only');
        if (ch === '%' && r !== IMAGE) fail('flowers grow in the Image\'s room only');
        if (ch === '@') {
          if (st.f[r] >= 0) fail('two figures in one room');
          st.f[r] = cell;
        } else if (ch === 'o') st.c[r].push(cell);
        else if (ch === '0') st.s[r].push(cell);
        else if (ch === '%') st.fl.push(cell);
        else if (ch === '*') {
          if (room.thresholds[r] >= 0) fail('two thresholds in one room');
          room.thresholds[r] = cell; put = '*';
        } else if (ch >= 'a' && ch <= 'f') {
          (room.plates[ch] = room.plates[ch] || []).push({ r: r, cell: cell }); put = ch;
        } else if (ch >= 'A' && ch <= 'F') {
          (room.gates[ch] = room.gates[ch] || []).push({ r: r, cell: cell }); put = ch;
          if (room.letters.indexOf(ch) < 0) room.letters.push(ch);
        } else put = ch;
        room.fix[r][cell] = put;
      }
    }
    if (st.f[0] < 0 || st.f[1] < 0) fail('each room needs one figure "@"');
    var nT = (room.thresholds[0] >= 0 ? 1 : 0) + (room.thresholds[1] >= 0 ? 1 : 0);
    if (nT === 1) fail('thresholds come one in each room, or none at all');
    if (nT === 0 && !room.exit) fail('a room with no thresholds needs "exit top"');
    room.letters.sort();
    Object.keys(room.plates).forEach(function (p) {
      if (!room.gates[p.toUpperCase()]) fail('plate ' + p + ' has no gate ' + p.toUpperCase());
    });
    room.letters.forEach(function (g) {
      if (!room.plates[g.toLowerCase()]) fail('gate ' + g + ' has no plate ' + g.toLowerCase());
    });
    st.c[0].sort(num); st.c[1].sort(num); st.s[0].sort(num); st.s[1].sort(num); st.fl.sort(num);
    if (lag) st.q = ['w', 'w'];
    st.g = room.letters.map(function () { return '0'; }).join('');
    st.g = readGates(room, st);
    room.start = st;
    return room;
  }

  function num(a, b) { return a - b; }

  /* ------------------------------------------------------------------ */
  /* Looking at a cell                                                   */
  /* ------------------------------------------------------------------ */

  // The fixed piece in a cell. Outside the board reads as wall. With
  // "exit top", every cell above a ladder in the Walker's top row is ladder,
  // so the Walker can climb out of the screen (the ending).
  function fixAt(room, r, x, h) {
    if (x < 0 || x >= COLS || h < 0) return '#';
    if (h >= ROWS) {
      return (room.exit && r === WALKER && room.fix[0][(ROWS - 1) * COLS + x] === 'H') ? 'H' : '#';
    }
    return room.fix[r][h * COLS + x];
  }
  function gateOpen(room, st, letter) {
    return st.g.charAt(room.letters.indexOf(letter)) === '1';
  }
  function solid(room, st, r, x, h) {
    var f = fixAt(room, r, x, h);
    if (f === '#' || f === '=') return true;
    if (f >= 'A' && f <= 'F' && !gateOpen(room, st, f)) return true;
    return st.s[r].indexOf(h * COLS + x) >= 0;
  }
  function crateAt(st, r, x, h) { return st.c[r].indexOf(h * COLS + x) >= 0; }
  function figAt(st, r, x, h) { return st.f[r] === h * COLS + x; }
  function water(room, r, x, h) { return h === 0 && fixAt(room, r, x, h) === '~'; }
  function free(room, st, r, x, h) {
    return !solid(room, st, r, x, h) && !crateAt(st, r, x, h) && !figAt(st, r, x, h);
  }
  function xh(cell) { var x = cell % COLS; return [x, (cell - x) / COLS]; }

  // Is a figure (fig = true) or crate at (x, h) held up?
  function supported(room, st, r, x, h, fig) {
    if (h === 0) return true; // the bank: ground holds it, water takes it
    if (fig && fixAt(room, r, x, h) === 'H') return true; // a figure on a ladder does not fall
    var b = h - 1;
    if (solid(room, st, r, x, b) || crateAt(st, r, x, b) || figAt(st, r, x, b)) return true;
    // the top of a ladder holds what stands on it
    return fixAt(room, r, x, b) === 'H' && fixAt(room, r, x, h) !== 'H';
  }

  /* ------------------------------------------------------------------ */
  /* One turn, in order                                                  */
  /* ------------------------------------------------------------------ */

  // 1. Take the player's input: left, right, climb, descend or wait.
  function step1(input) {
    if (INPUTS.indexOf(input) < 0) throw new Error('input must be one of l r u d w, got ' + input);
    return input;
  }

  // 2. The Walker's action is the input. The Image's is the oldest entry in
  //    its queue if the room has lag, otherwise the same input. The new input
  //    joins the back of the queue. (Reeds and flowers bend the Image's
  //    action here too: see the notes inside.)
  function step2(room, st, input, next) {
    var w = st.f[WALKER] % COLS, wh = (st.f[WALKER] - w) / COLS;
    var base = input;
    if (room.lag) { base = st.q[0]; next.q = st.q.slice(1).concat([input]); }
    var act = base, why = room.lag ? 'queue' : 'input';
    // Reeds: while the Walker stands in reeds, the Image swaps left and right.
    if (fixAt(room, WALKER, w, wh) === '"' && (act === 'l' || act === 'r')) { act = MIRROR[act]; why = 'reeds'; }
    // A flower reached earlier holds the Image for two turns (its queue still runs).
    if (st.st > 0) { act = 'w'; why = 'flower-stay'; next.st = st.st - 1; }
    else {
      var pull = flowerPull(room, st);
      if (pull) { act = pull; why = 'flower'; }
    }
    return { walker: input, image: act, imageBase: base, why: why };
  }

  // Flowers: a flower in the Image's row, within 3 cells, nothing between.
  // The nearer wins, then the one on the left.
  function flowerPull(room, st) {
    if (!st.fl.length) return null;
    var p = xh(st.f[IMAGE]), x = p[0], h = p[1];
    for (var d = 1; d <= 3; d++) {
      var sides = [[-1, 'l'], [1, 'r']];
      for (var k = 0; k < 2; k++) {
        var fx = x + sides[k][0] * d;
        if (fx < 0 || fx >= COLS || st.fl.indexOf(h * COLS + fx) < 0) continue;
        var clear = true;
        for (var j = 1; j <= d; j++) {
          var cx = x + sides[k][0] * j;
          if (solid(room, st, IMAGE, cx, h) || crateAt(st, IMAGE, cx, h)) { clear = false; break; }
        }
        if (clear) return sides[k][1];
      }
    }
    return null;
  }

  // 3. Work out both moves from the state as it was before the turn. A move
  //    that is not allowed becomes a wait for that figure.
  function step3(room, st, r, act) {
    var p = xh(st.f[r]), x = p[0], h = p[1];
    var mv = { act: act, from: st.f[r], to: st.f[r], push: -1, pushTo: -1, blocked: false };
    if (act === 'w') return mv;
    var d = DELTA[act], nx = x + d[0], nh = h + d[1];
    var no = function () { mv.blocked = true; return mv; };
    if (act === 'u' || act === 'd') {
      // a ladder in the figure's cell or in the cell it moves into
      if (fixAt(room, r, x, h) !== 'H' && fixAt(room, r, nx, nh) !== 'H') return no();
      if (solid(room, st, r, nx, nh) || crateAt(st, r, nx, nh)) return no();
    } else {
      if (h >= ROWS) return no(); // off the top of the screen there is only the ladder
      if (solid(room, st, r, nx, nh)) return no();
      if (crateAt(st, r, nx, nh)) {
        // A crate is pushed one cell if the cell beyond is empty (open
        // water counts as empty) and no crate sits on top of it.
        var bx = nx + d[0];
        if (bx < 0 || bx >= COLS || !free(room, st, r, bx, nh) || crateAt(st, r, nx, nh + 1)) return no();
        mv.push = nh * COLS + nx; mv.pushTo = nh * COLS + bx;
      }
    }
    mv.to = nh * COLS + nx;
    return mv;
  }

  // 4. Apply both moves, including any crate pushes.
  function step4(st, moves) {
    for (var r = 0; r < 2; r++) {
      var mv = moves[r];
      st.f[r] = mv.to;
      if (mv.push >= 0) {
        var c = st.c[r];
        c[c.indexOf(mv.push)] = mv.pushTo;
        c.sort(num);
      }
    }
  }

  // 5. Gravity: every unsupported figure and crate falls until supported.
  //    Figures first, then crates, each from the water outward. A crate in
  //    open water is removed; in a shell room it surfaces in the other room,
  //    same column, as a shell. A figure that reaches a flower takes it.
  function step5(room, st, ev) {
    var r, p, x, h;
    for (r = 0; r < 2; r++) {
      p = xh(st.f[r]); x = p[0]; h = p[1];
      var h0 = h;
      while (!supported(room, st, r, x, h, true)) h--;
      if (h !== h0) { st.f[r] = h * COLS + x; ev.fell[r] += h0 - h; }
    }
    for (r = 0; r < 2; r++) {
      var order = st.c[r].slice().sort(num); // cell order is bank first
      for (var i = 0; i < order.length; i++) {
        var cell = order[i];
        p = xh(cell); x = p[0]; h = p[1];
        var idx = st.c[r].indexOf(cell);
        st.c[r].splice(idx, 1); // look at the rest without this crate
        while (!supported(room, st, r, x, h, false)) h--;
        if (water(room, r, x, h)) {
          ev.lost.push({ r: r, cell: h * COLS + x });
          if (room.shells) surface(room, st, 1 - r, x, ev);
        } else {
          st.c[r].push(h * COLS + x);
          if (h * COLS + x !== cell) ev.crateFell.push({ r: r, from: cell, to: h * COLS + x });
        }
      }
      st.c[r].sort(num);
    }
    var at = st.fl.indexOf(st.f[IMAGE]);
    if (at >= 0) { st.fl.splice(at, 1); st.st = 2; ev.flower = st.f[IMAGE]; }
  }

  // The shell rises in the other room's column at the first empty cell from
  // the water outward (an open-water cell counts as empty: the shell fills it).
  function surface(room, st, r, x, ev) {
    for (var h = 0; h < ROWS; h++) {
      if (free(room, st, r, x, h)) {
        st.s[r].push(h * COLS + x); st.s[r].sort(num);
        ev.shell.push({ r: r, cell: h * COLS + x });
        return;
      }
    }
  }

  // 6. Plates are read. Gates open or close. A gate never closes on an
  //    occupied cell: it waits until the cell is empty. If a gate opens under
  //    something, it falls in the same turn (gravity and plates repeat until
  //    nothing changes; four rounds at most).
  function readGates(room, st) {
    return room.letters.map(function (L) {
      var pressed = room.plates[L.toLowerCase()].some(function (pl) {
        return st.f[pl.r] === pl.cell || st.c[pl.r].indexOf(pl.cell) >= 0;
      });
      if (pressed) return '1';
      var busy = room.gates[L].some(function (gt) {
        return st.f[gt.r] === gt.cell || st.c[gt.r].indexOf(gt.cell) >= 0;
      });
      return busy ? '1' : '0';
    }).join('');
  }
  function step6(room, st, ev) {
    for (var round = 0; round < 4; round++) {
      var g = readGates(room, st);
      if (g === st.g) return;
      var opened = false;
      for (var i = 0; i < g.length; i++) {
        if (g.charAt(i) !== st.g.charAt(i)) {
          ev.gates.push({ letter: room.letters[i], open: g.charAt(i) === '1' });
          if (g.charAt(i) === '1') opened = true;
        }
      }
      st.g = g;
      if (!opened) return;
      step5(room, st, ev);
    }
  }

  // 7. If a figure is in open water, the whole turn is undone. If both
  //    figures are on their thresholds, the room is won. (A room with no
  //    thresholds is won when the Walker climbs out of the top.)
  function step7(room, st) {
    var wet = [];
    for (var r = 0; r < 2; r++) {
      var p = xh(st.f[r]);
      if (water(room, r, p[0], p[1])) wet.push(r);
    }
    if (wet.length) return { wet: wet, won: false };
    var won = room.thresholds[0] >= 0
      ? (st.f[0] === room.thresholds[0] && st.f[1] === room.thresholds[1])
      : st.f[WALKER] >= CELLS;
    return { wet: [], won: won };
  }

  // 8. Save the full state for undo: positions, crates, gates, queue. The
  //    copy is what the caller keeps; turn() never changes the state it got.
  function step8(st) { return clone(st); }

  function turn(room, prev, input) {
    step1(input);
    var st = clone(prev);
    var ev = {
      input: input, refused: false, wet: [], won: false,
      moves: null, image: null, fell: [0, 0], lost: [], shell: [], crateFell: [], gates: [], flower: -1
    };
    var acts = step2(room, prev, input, st);
    ev.image = acts;
    var moves = [step3(room, prev, WALKER, acts.walker), step3(room, prev, IMAGE, acts.image)];
    ev.moves = moves;
    step4(st, moves);
    step5(room, st, ev);
    step6(room, st, ev);
    var end = step7(room, st);
    if (end.wet.length) {
      // the whole turn is undone: the state handed back is the one before
      ev.refused = true; ev.wet = end.wet;
      ev.wetAt = end.wet.map(function (r) { return st.f[r]; });
      return { state: prev, ev: ev, saved: null };
    }
    st.n = prev.n + 1;
    ev.won = end.won;
    return { state: st, ev: ev, saved: step8(prev) };
  }

  /* ------------------------------------------------------------------ */
  /* State helpers                                                       */
  /* ------------------------------------------------------------------ */

  function clone(st) {
    return {
      f: st.f.slice(), c: [st.c[0].slice(), st.c[1].slice()], s: [st.s[0].slice(), st.s[1].slice()],
      g: st.g, q: st.q.slice(), fl: st.fl.slice(), st: st.st, n: st.n
    };
  }
  function key(st) {
    return st.f[0] + ',' + st.f[1] + '|' + st.c[0].join('.') + '|' + st.c[1].join('.') + '|' +
      st.s[0].join('.') + '|' + st.s[1].join('.') + '|' + st.g + '|' + st.q.join('') + '|' +
      st.fl.join('.') + '|' + st.st;
  }
  function same(a, b) { return key(a) === key(b) && a.n === b.n; }

  // The page's game: a room, its state, and the undo stack (step 8's copies).
  function createGame(room) {
    var game = {
      room: room, state: clone(room.start), history: [], won: false,
      play: function (input) {
        var out = turn(room, game.state, input);
        if (!out.ev.refused) {
          game.history.push(out.saved);
          game.state = out.state;
          game.won = out.ev.won;
        }
        return out.ev;
      },
      undo: function () {
        if (!game.history.length) return false;
        game.state = game.history.pop();
        game.won = false;
        return true;
      },
      restart: function () { game.state = clone(room.start); game.history = []; game.won = false; }
    };
    return game;
  }

  // What the queue arrows show: the Image's next two queued moves. The first
  // is shown as the Image will really take it next turn (reeds and flowers
  // are read from the state now, exactly as step 2 will read them); the
  // second is shown as queued. Returns [] when the room has no lag.
  function nextImageMoves(room, st) {
    if (!room.lag) return [];
    var probe = clone(st);
    var acts = step2(room, st, 'w', probe);
    return [acts.image, st.q[1]];
  }

  return {
    COLS: COLS, ROWS: ROWS, CELLS: CELLS, WALKER: WALKER, IMAGE: IMAGE, INPUTS: INPUTS,
    LEGEND: LEGEND, WATERLINE: WATERLINE,
    parseRoom: parseRoom, turn: turn, createGame: createGame, clone: clone, key: key, same: same,
    fixAt: fixAt, gateOpen: gateOpen, solid: solid, water: water, xh: xh, nextImageMoves: nextImageMoves,
    steps: { step1: step1, step2: step2, step3: step3, step4: step4, step5: step5, step6: step6, step7: step7, step8: step8 }
  };
}));
