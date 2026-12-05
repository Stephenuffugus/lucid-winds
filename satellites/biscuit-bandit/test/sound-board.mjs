// The sound board in the browser at 844 x 390 (a phone on its side), by touch:
// nothing plays before the first touch; a real tap on "The dog trots across four
// grounds" plays; every sound baked from nothing timed in this browser (WebAssembly);
// pictures of two groups. Serve the board build on port 8963 first (outside the lock).
// Usage: BB_PORT=8963 BB_SCRATCH=/tmp/biscuit-scratch-sound/webb flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/sound-board.mjs
import { launch, open, q } from './harness.mjs';
import fs from 'fs';
const OUT = '/tmp/biscuit-scratch-sound/shots';
fs.mkdirSync(OUT, { recursive: true });
const browser = await launch();
const res = {};
try {
  const { page, logs, firstFrameMs } = await open(browser, { width: 844, height: 390, touch: true });
  res.first_frame_ms = Math.round(firstFrameMs);
  await new Promise(r => setTimeout(r, 1500));
  res.before_touch = await q(page, 'board', '{}');
  await page.screenshot({ path: OUT + '/board-dog.png' });
  // a real tap on the first button: the dog trotting across four grounds
  await page.touchscreen.tap(110, 88);
  await new Promise(r => setTimeout(r, 3000));
  res.after_tap = await q(page, 'board', '{}');
  res.bake = await q(page, 'board', '{"bake_all": true}');
  await q(page, 'board', '{"show": "things"}');
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: OUT + '/board-things.png' });
  await q(page, 'board', '{"show": "air"}');
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: OUT + '/board-air.png' });
  res.errors = logs.filter(l => /error/i.test(l)).slice(0, 8);
} finally {
  await browser.close();
}
const slim = JSON.parse(JSON.stringify(res));
for (const k of ['before_touch', 'after_tap']) if (slim[k]) delete slim[k].bake_ms;
console.log(JSON.stringify(slim, null, 1));
const ok = res.before_touch && res.before_touch.armed === false && res.after_tap.armed === true && res.after_tap.stats.played > 10 && res.bake.baked === 66;
console.log(ok ? 'ok   board' : 'FAIL board');
process.exit(ok ? 0 : 1);
