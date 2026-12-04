// Part 1 pipeline proof: load the export, shoot it, drive it by a key, read it back, measure.
import { launch, open, q, frames, rafTimes, assert, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const browser = await launch();
try {
  const { page, logs, firstFrameMs, wallMs } = await open(browser, { width: 844, height: 390, touch: false });
  console.log('first frame at', firstFrameMs.toFixed(0), 'ms after navigation; wall', wallMs, 'ms');
  console.log('info', JSON.stringify(await q(page, 'info')));
  await frames(page, 30);
  await page.screenshot({ path: SHOTS + '/p1-room.png' });
  const a = await q(page, 'box');
  await frames(page, 20);
  const b = await q(page, 'box');
  assert(a.spin === 1 && b.yaw > a.yaw, 'box turns forwards on its own (yaw ' + a.yaw.toFixed(2) + ' -> ' + b.yaw.toFixed(2) + ')');
  await page.click('canvas');
  await page.keyboard.press('Space');
  await frames(page, 5);
  const c = await q(page, 'box');
  await frames(page, 20);
  const d = await q(page, 'box');
  assert(c.spin === -1 && d.yaw < c.yaw, 'a real Space key press reverses it (yaw ' + c.yaw.toFixed(2) + ' -> ' + d.yaw.toFixed(2) + ')');
  const p = await q(page, 'perf');
  console.log('perf', JSON.stringify(p));
  const r1 = await rafTimes(page, 3000);
  console.log('raf 1x', JSON.stringify(r1));
  const cdp = await page.createCDPSession();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const r4 = await rafTimes(page, 4000);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  console.log('raf 4x', JSON.stringify(r4));
  const errs = logs.filter(l => /error/i.test(l));
  console.log('console errors:', errs.length ? errs.join('\n') : 'none');
  console.log('console (first 12):\n' + logs.slice(0, 12).join('\n'));
} finally { await browser.close(); }
