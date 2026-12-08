/* Today's build, the rules, with no browser: node test/goals.mjs
   Reads the GOALS block straight out of index.html. */
import { readFileSync } from 'fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const src = html.split('// ---- GOALS_START ----')[1].split('// ---- GOALS_END ----')[0];
const { GOALS, goalOfDay, goalCheck, dayKey } = new Function(src + '\nreturn {GOALS,goalOfDay,goalCheck,dayKey};')();
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL ' + m)); };
const COL = ['#a', '#b', '#c', '#d', '#e'];
const build = (g, sh, tx, tz, turn) => sh.need.map(([a, y, c]) => ({ p: turn ? [c + tx, y, a + tz] : [a + tx, y, c + tz], c: g.colors ? COL[a % 5] : '#a' }));
for (const g of GOALS) {
  g.shapes.forEach((sh, i) => {
    ok(goalCheck(g, build(g, sh, 3, 7, false)).done, g.id + ' shape ' + i + ' meets itself');
    ok(goalCheck(g, build(g, sh, 9, 2, true)).done, g.id + ' shape ' + i + ' meets itself turned');
  });
  const ex = build(g, g.shapes[0], 5, 5, false);
  ok(!goalCheck(g, []).done && goalCheck(g, []).n === 0, g.id + ' empty is nothing');
  /* one block short is never done, and counts one short */
  ex.forEach((_, k) => { const r = goalCheck(g, ex.filter((__, j) => j !== k)); ok(!r.done && r.n < r.of, g.id + ' without block ' + k + ' is not done'); });
  ok(goalCheck(g, ex.slice(0, -1)).n === ex.length - 1, g.id + ' one short counts ' + (ex.length - 1) + ', got ' + goalCheck(g, ex.slice(0, -1)).n);
  /* the count never says more than the blocks on the floor: one block reads 1 */
  const o = g.shapes[g.show || 0], lay = build(g, o, 4, 4, false).sort((a, b) => a.p[1] - b.p[1]);
  lay.forEach((_, k) => { const r = goalCheck(g, lay.slice(0, k)); ok(r.n <= k && r.of === lay.length, g.id + ' with ' + k + ' blocks counts ' + r.n + ' of ' + r.of); });
  ok(goalCheck(g, lay.slice(0, 1)).n === 1, g.id + ' the first block counts');
  /* in the air is not on the floor */
  ok(!goalCheck(g, ex.map(b => ({ p: [b.p[0], b.p[1] + 3, b.p[2]], c: b.c }))).done, g.id + ' floating is not done');
  ok(g.text.length < 48 && !/[—–]/.test(g.text + g.tip), g.id + ' words are short and plain');
}
/* the gap and the window must be open */
const by = id => GOALS.find(g => g.id === id);
for (const [id, hole] of [['window', [1, 1, 0]], ['door', [1, 0, 0]], ['bridge', [1, 0, 0]], ['fence', [1, 0, 1]], ['house', [1, 2, 0]]]) {
  const g = by(id); ok(!goalCheck(g, build(g, g.shapes[0], 0, 0).concat([{ p: hole, c: '#a' }])).done, id + ' with the opening filled is not done');
}
ok(!goalCheck(by('rainbow'), build(by('rainbow'), by('rainbow').shapes[0], 0, 0).map(b => ({ p: b.p, c: '#a' }))).done, 'five of one color is not the color row');
/* the day */
const at = (...a) => new Date(...a);
ok(goalOfDay(at(2026, 11, 6, 0, 0, 1)).id === goalOfDay(at(2026, 11, 6, 23, 59, 59)).id, 'the same goal all day');
ok(goalOfDay(at(2026, 11, 6, 23, 59, 59)).id !== goalOfDay(at(2026, 11, 7, 0, 0, 0)).id, 'it changes at midnight');
ok(dayKey(at(2026, 11, 6, 23, 59)) === '2026-12-06' && dayKey(at(2026, 11, 7)) === '2026-12-07', 'the day key turns at midnight');
const run = new Set(); for (let i = 0; i < GOALS.length; i++) run.add(goalOfDay(at(2026, 0, 1 + i, 12)).id);
ok(run.size === GOALS.length, 'every goal comes round once in ' + GOALS.length + ' days (also across a clock change)');
console.log(GOALS.length + ' goals; today ' + goalOfDay().id + '; ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
