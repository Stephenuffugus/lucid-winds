// Brief 109's browser proof: the board build WITH TEST FILES in place (made in code:
// test/sound-test-files.mjs + test/sound-encode.py): one paw file (paw_pavement.ogg),
// one bark in three takes (bark_1.wav, bark_2.mp3, bark_3.ogg), one short song
// (song_short.ogg, beside the page in music/, fetched after the start). Chrome runs
// with the PHONE's rule (a touch before any sound). Checks: nothing plays before the
// first touch; each plays after it; the bark takes never repeat twice running; the
// song is fetched and played as a stream (no big browser buffer); 40 asked for at
// once never sound more than 12; frames late are no longer than frames early.
// Build: OUT=/tmp/biscuit-scratch-sound/webr test/sound-files-build.sh res://sound/board.tscn paw_pavement.ogg bark_1.wav bark_2.mp3 bark_3.ogg
// Serve: BB_SCRATCH=/tmp/biscuit-scratch-sound/webr BB_PORT=8963 tools/serve.sh start
// Run:   BB_PORT=8963 flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/sound-files-proof.mjs
import { q, rafTimes } from './harness.mjs';
import { launchPhone, openPhone } from './sound-files-probe.mjs';
import fs from 'fs';
const OUT = '/tmp/biscuit-scratch-sound/shots';
fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
// longest_s: the longest buffer the engine handed the browser (a song decoded whole would be 8 s here)
const au = (page, ms) => page.evaluate(ms => ({ level: window.__au.level(ms), buffer_mb: +(window.__au.bufferBytes / 1048576).toFixed(2), buffers: window.__au.buffers.length,
  longest_s: +Math.max(0, ...window.__au.buffers.map(b => b[1] / b[2])).toFixed(2), starts: window.__au.starts, ctx: window.__au.ctx ? window.__au.ctx.state : 'none' }), ms);
const browser = await launchPhone();
const R = {};
try {
  const { page, logs } = await openPhone(browser);
  await wait(1500);
  R.frames_early = await rafTimes(page, 2500);
  // before any touch: ask for the paw, the bark and the music
  await q(page, 'board', { play: 'paw_pavement' });
  await q(page, 'board', { play: 'bark' });
  R.music_set = await q(page, 'board', { music: { table: { sounds: { files: ['song_short.ogg'], order: 'in order' } } } });
  await wait(1500);
  R.before = await q(page, 'board', {});
  R.before_music = await q(page, 'board', { music: {} });
  R.before_au = await au(page, 1400);
  await page.screenshot({ path: OUT + '/proof-board-dog.png' });
  // the first touch: a real tap on "Trot on four grounds" (paw_pavement is a file)
  await page.touchscreen.tap(110, 88);
  await wait(2500);
  R.after_tap = await q(page, 'board', {});
  R.after_tap_au = await au(page, 2000);
  // the bark nine times: which take each time
  R.bark_takes = [];
  for (let i = 0; i < 9; i++) { const r = await q(page, 'board', { play: 'bark' }); R.bark_takes.push(r.last_file.bark); await wait(350); }
  R.bark_au = await au(page, 3000);
  // the song: fetched from music/ beside the page after the start, then a stream
  for (let i = 0; i < 40; i++) { R.music = await q(page, 'board', { music: {} }); if (R.music.playing) break; await wait(250); }
  await wait(3500);
  R.music_later = await q(page, 'board', { music: {} });
  R.music_au = await au(page, 1500);
  // forty at once
  R.pool = await page.evaluate(() => { let most = 0; for (let i = 0; i < 40; i++) { const r = window.bbQuery('board', { play: ['bark', 'paw_pavement', 'yip', 'bark_soft'][i % 4] }); most = Math.max(most, r.voices); } return { most }; });
  await wait(300);
  R.after_pool = await q(page, 'board', {});
  R.frames_late = await rafTimes(page, 2500);
  await q(page, 'board', { show: 'music' });
  await wait(600);
  await page.screenshot({ path: OUT + '/proof-board-music.png' });
  R.errors = logs.filter(l => /error/i.test(l) && !/manifest|404|favicon/i.test(l)).slice(0, 10);
} finally { await browser.close(); }
const takes = R.bark_takes || [];
const repeats = takes.filter((t, i) => i > 0 && t === takes[i - 1]).length;
const checks = {
  silent_before_touch: R.before.armed === false && R.before_au.starts === 0 && R.before_au.level.max_rms === 0 && !R.before_music.playing,
  paw_file_after_touch: R.after_tap.armed === true && R.after_tap.file_stats.played > 0 && R.after_tap_au.starts > 0 && R.after_tap_au.level.max_rms > 0,
  bark_three_takes_no_repeat: new Set(takes).size === 3 && repeats === 0,
  music_fetched_streamed: R.music_later.playing === 'song_short.ogg' && R.music_later.stats.fetched === 1 && R.music_au.level.max_rms > 0 && R.music_au.longest_s < 3,
  pool_at_most_12: R.pool.most <= 12 && R.after_pool.stats.max_voices <= 12,
  frames_not_growing: R.frames_late.p95 <= R.frames_early.p95 * 1.5 + 10,
};
console.log(JSON.stringify(R, null, 1));
for (const [k, v] of Object.entries(checks)) console.log((v ? 'ok   ' : 'FAIL ') + k);
fs.writeFileSync('/tmp/biscuit-scratch-sound/proof.json', JSON.stringify({ R, checks }, null, 1));
process.exit(Object.values(checks).every(Boolean) ? 0 : 1);
