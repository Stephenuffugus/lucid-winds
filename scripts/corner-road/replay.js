// Proof 2: each corner game's pay, replayed through its OLD helper + OLD module and its NEW road + NEW module.
// usage: node replay.js <old-dir> <new-root> [game ...]
//   <old-dir>  holds sdk-old.js and old-<folder>.html (the base commit's files)
//   <new-root> the worktree (sunbeam-sdk.js, satellites/<folder>/index.html)
'use strict';
const fs = require('fs');
const path = require('path');
const { makePage, flush } = require('./env.js');
const OLD_DIR = process.argv[2], NEW_ROOT = process.argv[3];
const ONLY = process.argv.slice(4);

// ── pull a function (or statement) out of a page by its first words, honouring strings and comments ──
function grab(src, start, what){
  const i = src.indexOf(start);
  if (i < 0) throw new Error('not found: ' + start + ' (' + what + ')');
  let j = src.indexOf('{', i), depth = 0, k = j;
  for (; k < src.length; k++) {
    const c = src[k], n = src[k + 1];
    if (c === '/' && n === '/') { k = src.indexOf('\n', k); continue; }
    if (c === '/' && n === '*') { k = src.indexOf('*/', k) + 1; continue; }
    if (c === '"' || c === "'" || c === '`') { const q = c; k++; while (k < src.length && src[k] !== q) { if (src[k] === '\\') k++; k++; } continue; }
    if (c === '{') depth++;
    if (c === '}') { depth--; if (depth === 0) break; }
  }
  let end = k + 1; if (src[end] === ';') end++;
  return src.slice(i, end);
}
function line(src, start){ const i = src.indexOf(start); if (i < 0) throw new Error('not found: ' + start); return src.slice(i, src.indexOf('\n', i)); }

// ── the games: id (the module's gameId), folder, what to pull out, how a moment pays ──
const GAMES = {
  'bloom-breaker': { id: 'bloombreaker', path: '/satellites/bloom-breaker/',
    code: s => [grab(s, 'window._sbCapEarn=function', 'helper'), grab(s, 'function earnMoment(', 'call site')],
    pre: 'window.SWS_EMBED=false;',
    two: [[55, "earnMoment('level_clear',{level:1,perfect:true})"], [118, "earnMoment('level_clear',{level:2,perfect:false})"]],
    ten: (() => { const e = []; for (let i = 1; i <= 10; i++) e.push([55 * i, "earnMoment('level_clear',{level:" + i + ",perfect:" + (i % 2 === 1) + "})"]); e.push([590, "earnMoment('world_clear',{score:1})"]); return e; })() },
  'pong': { id: 'pong', path: '/satellites/pong/',
    code: s => [grab(s, 'window._sbCapEarn=function', 'helper'), grab(s, 'function bridgeSunbeam(', 'call site')],
    pre: 'var _runSb=0;', carry: ['_runSb'],
    two: (() => { const e = [[0, '_runSb=0']]; for (let i = 1; i <= 7; i++) e.push([i * 13, 'bridgeSunbeam(1)']); e.push([110, 'bridgeSunbeam(4)']); return e; })(),
    ten: (() => { const e = []; let t = 0;
      const match = (pts, won) => { e.push([t, '_runSb=0']); for (let i = 1; i <= pts; i++) e.push([t + i * 13, 'bridgeSunbeam(1)']); t += 140; if (won) e.push([t - 10, 'bridgeSunbeam(4)']); };
      match(7, true); match(5, false); match(7, true); e.push([t, '_runSb=0']); e.push([t + 30, 'bridgeSunbeam(4)']); t += 40; match(7, true); return e; })() },
  'hues': { id: 'hues', path: '/satellites/hues/',
    code: s => [grab(s, 'window._sbCapEarn=function', 'helper')],
    two: (() => { const e = [[0, "window._sbCapEarn(4,'hues:daily')"]]; for (let i = 1; i <= 11; i++) e.push([i * 10, "window._sbCapEarn(4,'hues:win')"]); return e; })(),
    ten: (() => { const e = [[0, "window._sbCapEarn(4,'hues:daily')"]]; for (let i = 1; i <= 55; i++) e.push([i * 10, "window._sbCapEarn(4,'hues:win')"]); return e; })() },
  'hues-index': { id: 'hues', folder: 'hues', path: '/satellites/hues/index.html',
    code: s => [grab(s, 'window._sbCapEarn=function', 'helper')],
    two: [[0, "window._sbCapEarn(4,'hues:daily')"], [10, "window._sbCapEarn(4,'hues:win')"], [20, "window._sbCapEarn(4,'hues:win')"]],
    ten: (() => { const e = []; for (let i = 0; i <= 12; i++) e.push([i * 10, "window._sbCapEarn(4,'hues:win')"]); return e; })() },
  'shell-shuffle': { id: 'shell-shuffle', path: '/satellites/shell-shuffle/',
    code: s => [grab(s, 'window._sbCapEarn=function', 'helper')],
    two: (() => { const e = [[0, "window._sbCapEarn(5,'shell-shuffle:daily')"]]; for (let i = 1; i <= 12; i++) e.push([4 + i * 9, "window._sbCapEarn(3,'shell-shuffle:level_complete')"]); return e; })(),
    ten: (() => { const e = [[0, "window._sbCapEarn(5,'shell-shuffle:daily')"]]; for (let i = 1; i <= 60; i++) e.push([4 + i * 9, "window._sbCapEarn(3,'shell-shuffle:level_complete')"]); return e; })() },
  'micro-meadow': { id: 'micromeadow', path: '/satellites/micro-meadow/',
    code: s => [grab(s, 'window._sbCapEarn=function', 'helper'), grab(s, 'function payRun(', 'call site')],
    pre: "var _sbRun=0, G={mode:'daily'}, R=[];", carry: ['_sbRun', 'G', 'R'],
    two: [[0, "G.mode='daily'"], [40, "R.push(payRun(2,'micromeadow:bloom'))"], [80, "R.push(payRun(2,'micromeadow:bloom'))"],
          [100, "R.push(payRun(3,'micromeadow:daily'))"], [100, "R.push(payRun(Math.min(10,Math.floor(25/3)),'micromeadow:daily'))"]],
    ten: (() => { const e = []; let t = 0;
      const run = (mode, blooms, cleared, daily) => { e.push([t, "G.mode='" + mode + "'"]);   /* the game never resets _sbRun: 12 a page load */ for (let b = 1; b <= blooms; b++) e.push([t + b * 35, "R.push(payRun(2,'micromeadow:bloom'))"]);
        t += 35 * blooms + 30; if (daily) e.push([t, "R.push(payRun(3,'micromeadow:daily'))"]); e.push([t, "R.push(payRun(Math.min(10,Math.floor(" + cleared + "/3)),'micromeadow:" + mode + "'))"]); t += 15; };
      run('daily', 2, 25, true); run('rush', 3, 30, false); run('rush', 1, 12, false); run('zen', 2, 40, false); run('rush', 4, 33, false); run('rush', 2, 20, false); return e; })() },
  'pollen-panic': { id: 'pollen-panic', path: '/satellites/pollen-panic/',
    code: s => { const i = s.indexOf('var PER=8'), j = s.indexOf('function award('); if (i < 0 || j < 0) throw new Error('pollen-panic block'); return [s.slice(i, j) + grab(s, 'function award(', 'call site')]; },
    two: [[70, 'award(42)'], [118, 'award(0)']],
    ten: [[70, 'award(42)'], [150, 'award(130)'], [220, 'award(7)'], [300, 'award(260)'], [390, 'award(66)'], [480, 'award(101)'], [570, 'award(300)']] },
  'blooming-words': { id: 'blooming-words', path: '/satellites/blooming-words/',
    code: s => { const c = [grab(s, 'function sbWord(', 'call site')]; if (s.indexOf('const SB_CAP_DAY') >= 0) c.unshift(line(s, 'const SB_CAP_DAY')); return c; },
    two: (() => { const w = ['SEED', 'ROOT', 'STEM', 'LEAF', 'SEED', 'BUD', 'PETAL', 'ROOT', 'MOSS', 'FERN', 'VINE', 'SOIL', 'RAIN', 'DEW', 'SUN']; return w.map((x, i) => [8 * (i + 1), "sbWord('" + x + "')"]); })(),
    ten: (() => { const e = []; for (let i = 0; i < 70; i++) e.push([8 * (i + 1), "sbWord('W" + (i % 9 === 4 ? i - 1 : i) + "')"]); return e; })() },
};

const VARIANTS = [
  { name: 'guest, fresh day', start: Date.UTC(2026, 11, 10, 9, 0, 0) },
  { name: 'guest, 80 of the 90 already used today', start: Date.UTC(2026, 11, 10, 9, 0, 0), used90: 80 },
  { name: 'guest, across UTC midnight', start: Date.UTC(2026, 11, 10, 23, 58, 30) },
  { name: 'signed in', start: Date.UTC(2026, 11, 10, 9, 0, 0), signedIn: 'u1' },
  { name: 'signed in, 88 used, the server fails once', start: Date.UTC(2026, 11, 10, 9, 0, 0), signedIn: 'u2', used90: 88, failAt: 2 },
];

function jarKeys(store){ return Array.from(store.entries()).filter(([k]) => /^(sw_sb_|pp_pol_sb_day|bw_sb_)/.test(k)).sort(); }
function paidSoFar(store, srv){ if (srv) return srv.earned; try { return JSON.parse(store.get('sws_pending_sunbeams')).amount; } catch (e) { return 0; } }

async function play(sdk, gameCode, g, events, v, handover){
  // handover: { sdk, code } = from the middle event on, a NEW page reads the jar the OLD page wrote
  const store = new Map(); const clock = { t: v.start }; const server = v.signedIn ? { earned: 0, spent: 0, calls: [] } : null;
  if (v.used90) store.set('sws_pending_sunbeams', JSON.stringify({ amount: 0, dailyBucket: { day: Math.floor(v.start / 864e5), earned: v.used90 }, minuteBucket: { minute: 0, earned: 0 }, lastEarnAt: 0, lastSource: '' }));
  const answers = [];
  async function open(sdkSrc, code){
    const p = makePage({ clock, store, signedIn: v.signedIn, server, path: g.path });
    p.run(sdkSrc, 'sunbeam-sdk.js');
    await p.win.Sunbeam.init({ gameId: g.id });
    if (p.win.Sunbeam.pay) { const real = p.win.Sunbeam.pay; p.win.Sunbeam.pay = function(){ const t = real.apply(this, arguments); t.done.then(a => answers.push(a)); return t; }; }
    if (g.pre) p.run(g.pre);
    code.forEach((c, i) => p.run(c, 'game-' + i + '.js'));
    return p;
  }
  let p = await open(sdk, gameCode);
  const out = []; let before = paidSoFar(store, server);
  const half = Math.floor(events.length / 2);
  for (let i = 0; i < events.length; i++) {
    if (handover && i === half) {
      // the update lands between two moments: a new page (new module, new game code) over the same storage;
      // the game's own run counters are carried across, as if the reload fell between rounds
      const keep = (g.carry || []).map(k => k + '=' + p.run('JSON.stringify(' + k + ')'));
      p = await open(handover.sdk, handover.code);
      keep.forEach(c => p.run(c));
    }
    const [t, call] = events[i];
    clock.t = v.start + t * 1000;
    if (server) server.fail = (v.failAt === i);
    p.run(call, 'moment.js');
    await flush();
    const now = paidSoFar(store, server);
    out.push({ t, call, paid: now - before, jar: JSON.stringify(jarKeys(store)) });
    before = now;
  }
  const R = p.run('typeof R!=="undefined"?JSON.stringify(R):""');
  return { out, R, answers, total: paidSoFar(store, server) - (0), jar: JSON.stringify(jarKeys(store)) };
}

(async () => {
  const oldSdk = fs.readFileSync(path.join(OLD_DIR, 'sdk-old.js'), 'utf8');
  const newSdk = fs.readFileSync(path.join(NEW_ROOT, 'sunbeam-sdk.js'), 'utf8');
  const rows = []; let bad = 0, compared = 0;
  for (const name of Object.keys(GAMES)) {
    if (ONLY.length && !ONLY.includes(name) && !ONLY.includes(GAMES[name].folder || name)) continue;
    const g = GAMES[name]; const folder = g.folder || name;
    const oldHtml = fs.readFileSync(path.join(OLD_DIR, 'old-' + folder + '.html'), 'utf8');
    const newHtml = fs.readFileSync(path.join(NEW_ROOT, 'satellites', folder, 'index.html'), 'utf8');
    const oldCode = g.code(oldHtml), newCode = g.code(newHtml);
    const through = newCode.join('\n').indexOf('Sunbeam.pay(') >= 0;
    for (const len of ['two', 'ten']) for (const v of VARIANTS) {
      const a = await play(oldSdk, oldCode, g, g[len], v);
      const b = await play(newSdk, newCode, g, g[len], v);
      const h = await play(oldSdk, oldCode, g, g[len], v, { sdk: newSdk, code: newCode });
      const sa = JSON.stringify([a.out, a.R]), sb = JSON.stringify([b.out, b.R]), sh = JSON.stringify([h.out, h.R]);
      const answered = b.answers.reduce((s, x) => s + x.paid, 0);
      const honest = !through || answered === b.out.reduce((s, x) => s + x.paid, 0);
      const ok = sa === sb && sa === sh && honest;
      compared++; if (!ok) bad++;
      rows.push({ game: name, len, v: v.name, ok, through, same: sa === sb, handover: sa === sh, honest, a, b, answered });
      if (!ok) { console.log('DIFF', name, len, v.name, { same: sa === sb, handover: sa === sh, honest, answered });
        for (let i = 0; i < a.out.length; i++) if (JSON.stringify(a.out[i]) !== JSON.stringify(b.out[i])) { console.log('  old', a.out[i], '\n  new', b.out[i]); break; } }
    }
    console.log((through ? 'through ' : 'NOT YET ') + name);
  }
  fs.writeFileSync(process.env.REPLAY_JSON || '/tmp/job341/replay.json', JSON.stringify(rows));
  console.log(bad ? 'REPLAY: ' + bad + ' of ' + compared + ' DIFFER' : 'REPLAY: all ' + compared + ' equal (old helper + old module = new road + new module = old then new at half time)');
  process.exit(bad ? 1 : 0);
})();
