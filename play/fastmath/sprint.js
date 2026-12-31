/* Fast Math: the nine sixty second drills, numbers exactly as they always were. FM_SPRINT.next(drill, hardness 1..5) gives {q, a} or {flash:[...], ms, gap, a, q}. */
(function () {
  'use strict';
  var KEYS = ['add', 'sub', 'mul', 'mix', 'tables', 'make10', 'make100', 'span', 'flash'];
  var NAME = { add: 'Add', sub: 'Take away', mul: 'Times', mix: 'Mix', tables: 'Tables', make10: 'Make 10', make100: 'Make 100', span: 'Digits', flash: 'Flash sum' };
  var SPAN = [0, [3, 700], [4, 600], [5, 550], [6, 500], [7, 450]], FLASH = [0, [3, 1, 9, 750], [4, 1, 19, 600], [5, 10, 99, 550], [6, 10, 99, 450], [7, 20, 199, 400]];
  function r(n) { return Math.floor(Math.random() * n); }
  function next(m, d) {
    var op = m === 'mix' ? ['add', 'sub', 'mul'][r(3)] : m, top = 10 + d * 5, x, y, p, i, l = [], a = 0;
    if (op === 'add') { x = r(top) + 1; y = r(top) + 1; return { q: x + ' + ' + y, a: x + y }; }
    if (op === 'sub') { x = r(top) + 5; y = r(Math.min(x, top)) + 1; return { q: x + ' \u2212 ' + y, a: x - y }; }
    if (op === 'mul') { x = r(Math.min(12, top)) + 2; y = r(Math.min(12, top)) + 2; return { q: x + ' \u00d7 ' + y, a: x * y }; }
    if (op === 'tables') { x = r(11) + 2; y = r(11) + 2; return { q: x + ' \u00d7 ' + y, a: x * y }; }
    if (op === 'make10') { x = r(9) + 1; return { q: x + ' + _ = 10', a: 10 - x }; }
    if (op === 'make100') { x = r(89) + 11; return { q: x + ' + _ = 100', a: 100 - x }; }
    if (op === 'span') { p = SPAN[d]; l.push(r(9) + 1); for (i = 1; i < p[0]; i++) l.push(r(10)); return { flash: l, ms: p[1], gap: 100, a: parseInt(l.join(''), 10), q: 'In order', len: 7 }; }
    p = FLASH[d]; for (i = 0; i < p[0]; i++) { x = r(p[2] - p[1] + 1) + p[1]; l.push(x); a += x; } return { flash: l, ms: p[3], gap: 120, a: a, q: 'Add them all' };
  }
  window.FM_SPRINT = { keys: KEYS, name: NAME, next: next,
    mode: function () { try { var m = localStorage.getItem('lw_ng_mode'); return NAME[m] ? m : 'add'; } catch (e) { return 'add'; } },
    pick: function (m) { try { localStorage.setItem('lw_ng_mode', m); } catch (e) { } },
    best: function (m) { try { return parseInt(localStorage.getItem('lw_ng_best_' + m) || '0', 10) || 0; } catch (e) { return 0; } },
    keep: function (m, v) { try { localStorage.setItem('lw_ng_best_' + m, String(v)); } catch (e) { } } };
})();
