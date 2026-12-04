// The pictures: the ten-second rule (second 1, 5, 10 with a thumb on the stick),
// under the table, the loaf at the door gap, the sausages mid swing, the watcher's
// "Hey", and the phone on its side / upright. Moments are set up with the ?test=1
// debug command, then caused by real touches. Usage:
//   flock /tmp/batch-browser.lock timeout 230 node test/shots.mjs land|upright
import { launch, open, q, frames, Touch, Thumbs, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const MODE = process.argv[2] || 'land';
const browser = await launch();
const log = (...a) => console.log(...a);
const vp = MODE === 'upright' ? { width: 390, height: 844, touch: true } : { width: 844, height: 390, touch: true };
try {
  const { page, firstFrameMs } = await open(browser, vp, 'test=1');
  const th = new Thumbs(page, await new Touch(page).init());
  let s = await th.layout();
  log('first frame', Math.round(firstFrameMs), 'ms');
  const shot = async (name) => { const f = `${SHOTS}/${MODE}-${name}.png`; await page.screenshot({ path: f }); s = await q(page, 'state'); log(f, 'game t', s.t.toFixed(1), 'dog', JSON.stringify(s.dog.pos), 'cam', s.cam.mode, 'dog on screen', s.cam.on_screen, 'clear', s.cam.clear); };
  const until = async (t) => { for (;;) { s = await q(page, 'state'); if (s.t >= t) return; await frames(page, 1); } };
  // ten seconds from the first frame (game time)
  const t0 = s.t;
  await until(t0 + 1.0); await shot('t01');
  await until(t0 + 2.5);
  // a stranger's thumb lands on the stick and pushes up and a little right
  for (;;) { s = await q(page, 'state'); if (s.t >= t0 + 5.0) break; await th.stick(s, [Math.sin(0.9), -Math.cos(0.9)], 0.9); }
  await shot('t05');
  for (;;) { s = await q(page, 'state'); if (s.t >= t0 + 10.0) break; await th.stick(s, [0.8, 0.2], 0.9); }
  await shot('t10');
  await th.release();
  if (MODE === 'upright') { log('done'); process.exit(0); }
  const L = await q(page, 'layout');
  // under the table: the dog walks in from the west end (fine steps: 2 physics steps a frame)
  await q(page, 'debug', { catchup: 2 });
  await q(page, 'debug', { dog: [L.table[0] - 1.3, 0.02, L.table[2]], yaw: -Math.PI / 2 });
  for (let i = 0; i < 80; i++) { s = await q(page, 'state'); if (s.dog.pos[0] > L.table[0] - 0.35) break; await th.stick(s, [1, 0], 0.5); }
  await th.release(); await frames(page, 12);
  await shot('under-table');
  // the loaf at the door gap: crosswise, it catches; the Turn button shows
  const gm = L.gap_mid, gu = L.gap_dir;
  await q(page, 'debug', { dog: [gm[0] - gu[0] * 1.1, 0.02, gm[2] - gu[2] * 1.1], yaw: Math.atan2(-gu[0], -gu[2]), give: 'loaf', watcher_step: 1 });
  for (let i = 0; i < 40; i++) { s = await q(page, 'state'); if (s.dog.turn_prompt) break; await th.stick(s, [gu[0], gu[2]], 0.6); }
  await frames(page, 1);
  await shot('loaf-gap');
  await th.release();
  // the sausages mid swing: trot, then turn hard (in the open living room)
  await q(page, 'debug', { dog: [-3.6, 0.02, -0.2], yaw: -Math.PI / 2 });
  await frames(page, 1);
  s = await q(page, 'state');
  if (s.dog.carrying) { await th.tap('grab'); await frames(page, 1); }
  await q(page, 'debug', { give: 'sausages' });
  for (let i = 0; i < 30; i++) { s = await q(page, 'state'); if (s.dog.pos[0] > -2.4) break; await th.stick(s, [1, 0], 1); }
  for (let i = 0; i < 6; i++) { s = await q(page, 'state'); await th.stick(s, [-0.2, 1], 1); }
  await shot('sausages-swing');
  await th.release();
  // the watcher's "Hey": in plain view in the kitchen, the dog picks up the platter
  await th.tap('grab'); await frames(page, 2);
  await q(page, 'debug', { dog: [L.platter[0], 0.02, L.platter[2] + 0.68], yaw: 0, watcher_step: 3, watcher_pos: [4.5, 0, 0.3], watcher_yaw: Math.PI / 2, cam_yaw: -1.85, cam_hold: -6 });
  await frames(page, 3);
  await th.tap('grab');
  await frames(page, 2);
  await shot('hey');
  log('watcher', JSON.stringify(s.watcher).slice(0, 300));
} finally { await browser.close(); }
