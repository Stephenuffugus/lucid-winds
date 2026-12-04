// Pipeline proof (Part 1, kept current): load the export, shoot it, drive it with
// REAL key presses (keyboard and mouse hands), read it back through the bridge.
//   flock /tmp/batch-browser.lock timeout 230 node test/proof.mjs
import { launch, open, q, frames, assert, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const browser = await launch();
try {
  const { page, logs, firstFrameMs } = await open(browser, { width: 844, height: 390, touch: false });
  console.log('first frame at', Math.round(firstFrameMs), 'ms; info', JSON.stringify(await q(page, 'info')));
  await page.click('canvas', { button: 'right' });     // focus the canvas without grabbing
  let s = await q(page, 'state');
  const p0 = s.dog.pos;
  await page.keyboard.down('KeyW');
  await frames(page, 12);
  await page.keyboard.up('KeyW');
  await frames(page, 4);
  s = await q(page, 'state');
  const moved = Math.hypot(s.dog.pos[0] - p0[0], s.dog.pos[2] - p0[2]);
  assert(moved > 0.5, 'holding W walks the dog (' + moved.toFixed(2) + ' m)');
  await page.keyboard.press('KeyQ');
  await frames(page, 3);
  s = await q(page, 'state');
  assert(s.dog.barks === 1 && s.last_bark.radius === 14, 'Q barks (heard ' + s.last_bark.radius + ' m)');
  await page.keyboard.press('KeyR');
  await frames(page, 3);
  s = await q(page, 'state');
  assert(s.dog.sitting === true, 'R sits');
  await page.screenshot({ path: SHOTS + '/proof-keys.png' });
  const errs = logs.filter(l => /error/i.test(l));
  console.log('console errors:', errs.length ? errs.join('\n') : 'none');
} finally { await browser.close(); }
