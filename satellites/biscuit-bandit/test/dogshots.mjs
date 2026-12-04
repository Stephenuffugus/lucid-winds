// The dog lane's pictures. Moments are set with the ?test=1 debug commands
// (no touches), then shot. Usage (server started outside the lock):
//   flock /tmp/batch-browser.lock timeout 200 node test/dogshots.mjs open|sheet
//   open : the opening frame (second one) and the kitchen at dog height
//   sheet: eight close pictures of the dog (see SHEET below)
import { launch, open, q, frames, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const MODE = process.argv[2] || 'open';
const browser = await launch();
const log = (...a) => console.log(...a);
const W = MODE === 'sheet' ? { width: 420, height: 420, touch: true } : { width: 844, height: 390, touch: true };
try {
  const { page, firstFrameMs } = await open(browser, W, 'test=1&nohud=' + (MODE === 'sheet' ? 1 : 0));
  log('first frame', Math.round(firstFrameMs), 'ms');
  let s = await q(page, 'state');
  const shot = async (name) => { const f = `${SHOTS}/dog-${name}.png`; await page.screenshot({ path: f }); s = await q(page, 'state'); log(f, 't', s.t.toFixed(1), 'dog', JSON.stringify(s.dog.pos), 'mood', s.dog.mood || '', 'cam', s.cam.mode, s.cam.boom); };
  const until = async (t) => { for (;;) { s = await q(page, 'state'); if (s.t >= t) return; await frames(page, 1); } };
  if (MODE === 'open') {
    const t0 = s.t;
    await until(t0 + 1.0); await shot('open-t01');
    const L = await q(page, 'layout');
    await q(page, 'debug', { dog: [L.table[0] - 1.6, 0.02, L.table[2] + 0.2], yaw: -Math.PI / 2 });
    await frames(page, 4);
    await shot('open-kitchen');
  } else {
    const poses = JSON.parse(fs.readFileSync(new URL('./dogsheet.json', import.meta.url)));
    for (const p of poses) {
      await q(page, 'debug', p.setup);
      if (p.frames) await frames(page, p.frames);
      if (p.then) { await q(page, 'debug', p.then); await frames(page, p.frames2 || 2); }
      await shot('sheet-' + p.name);
    }
  }
} finally { await browser.close(); }
