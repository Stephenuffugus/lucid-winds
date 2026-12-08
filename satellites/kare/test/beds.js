/* THE BEDS (2026-12-08), through the core alone, no browser:  node test/beds.js
 * A bed begins bare (the first one half raked), a bird's tracks are not raking, smoothing and a long wind are, every bed
 * can be finished, and a clumsy hand finishes the first one in a few strokes. A seeded die, so every run is the same. */
'use strict';
var fs = require('fs'), path = require('path');
var HTML = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
var a = HTML.indexOf('<script id="kare-core">') + 23, m = { exports: {} };
new Function('module', HTML.slice(a, HTML.indexOf('</script>', a)))(m);
var KC = m.exports, bad = 0, R = KC.rng(213);
function say(ok, line) { console.log((ok ? '  ok    ' : '  FAIL  ') + line); if (!ok) bad++; }
/* one stroke across, the head a step behind the finger as in the game, ends and rows off by up to `off` cells */
function stroke(F, y, n, off) {
  var p = function () { return (R() * 2 - 1) * off; }, x0 = 4 + p(), y0 = y + p(), x1 = KC.GW + 4 + p(), y1 = y + p(), rx = x0, ry = y0, way = [x0, y0], i;
  for (i = 1; i <= 40; i++) {
    var nx = rx + (x0 + (x1 - x0) * i / 40 - rx) * 0.55, ny = ry + (y0 + (y1 - y0) * i / 40 - ry) * 0.55;
    KC.rake(F, rx, ry, nx, ny, n); rx = nx; ry = ny; way.push(nx, ny);
  }
  KC.lift(F, way, n, 16);
}
for (var n = 1; n <= 12; n++) {
  var F = KC.field(), st = KC.bed(F, n), s0 = KC.raked(F), k = 0, y;
  say(n === 1 ? s0 > 0.4 && s0 < 0.6 : s0 < 0.03, 'bed ' + n + ' begins ' + Math.round(s0 * 100) + ' percent raked, ' + st.length + ' stones');
  for (y = n === 1 ? 200 : 8; y < KC.GH + 10 && KC.raked(F) < KC.full(n); y += 18) { stroke(F, y, 5, 4); k++; }
  say(KC.raked(F) >= KC.full(n), 'and is finished in ' + k + ' strokes of five tines');
}
var won = 0, most = 0;
for (var run = 0; run < 100; run++) {
  var G = KC.field(); KC.bed(G, 1);
  for (var c = 0; c < 40 && KC.raked(G) < KC.full(1); c++) stroke(G, 190 + R() * 170, 5, 17);   /* 17 cells is 30 px on a phone, rows anywhere */
  if (c < 25) won++; most = Math.max(most, c);
}
say(won >= 95, 'a clumsy hand, 30 px off and rows at random, finishes the first bed inside 25 strokes ' + won + ' times in 100 (most ' + most + ')');
var S = KC.field(); KC.bed(S, 2); for (y = 8; y < KC.GH + 10; y += 20) stroke(S, y, 5, 0);
var full = KC.raked(S); KC.wind(S, 24, 0.013); var day = KC.raked(S);
for (y = 0; y < KC.GH; y += 6) for (var x = 0; x < KC.GW; x += 6) { KC.smooth(S, x, y, 11, 0.5); KC.smooth(S, x, y, 11, 0.5); }
say(day > 0.8 && KC.raked(S) < 0.1, 'a day of wind leaves it ' + Math.round(day * 100) + ' of ' + Math.round(full * 100) + ' percent raked, a hand rubs it bare (' + Math.round(KC.raked(S) * 100) + ')');
if (bad) { console.log(bad + ' BED FAILURE(S)'); process.exit(1); }
console.log('BEDS OK');
