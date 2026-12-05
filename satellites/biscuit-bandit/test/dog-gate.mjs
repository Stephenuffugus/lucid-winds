// The DOG lane's pictures for brief 140 (NO STICK AT GATES), from the PLAYER'S chase lens at 844 x 390 on the STORY
// lane's HOME evening (build of res://story/home_evening.tscn, ?test=1): the dog on the pavement west of the old lady's
// gate, the stick held one way (toward her door, never re-aimed): three frames, sliding along the low wall, at the
// gate post turning in, through the gate.
// Server started outside the lock:  BB_BASE=http://127.0.0.1:8955/ flock -w 300 /tmp/batch-browser.lock timeout 200 node test/dog-gate.mjs
// Writes $SHOTS/gate-1..3.png and gate.json.
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const t00 = Date.now();
const browser = await launch();
const out = { shots: [] };
try {
  const { page, logs, firstFrameMs } = await open(browser, { width: 844, height: 390, touch: true }, 'test=1');
  out.first_frame_ms = firstFrameMs;
  const dbg = (a) => q(page, 'debug', a);
  await dbg({ no_intro: true });
  await dbg({ dog: [-4.6, 0.02, 3.5], yaw: -Math.PI * 0.5, cam_off: 0 });
  await sleep(1500);
  const door = [-1.15, -3.4];
  const d = [door[0] + 4.6, door[1] - 3.5];
  await dbg({ drive: [d[0], d[1], 1.0] });
  const want = [
    (p) => p[2] < 3.2 && p[0] > -4.2,       // 1: against the low wall, sliding east
    (p) => p[0] > -2.15,                     // 2: at the gate's west post, turning in
    (p) => p[2] < 2.2,                       // 3: through the gate
  ];
  let k = 0;
  const w0 = Date.now();
  while (k < want.length && Date.now() - w0 < 70000) {
    const s = await q(page, 'state');
    const p = s.dog.pos || s.dog.p || [0, 0, 0];
    if (want[k](p)) {
      await page.screenshot({ path: `${SHOTS}/gate-${k + 1}.png` });
      out.shots.push({ k: k + 1, t: s.t, frames: s.frames, dog: p, cam: s.cam && s.cam.pos, wall_ms: Date.now() - t00 });
      console.log(((Date.now() - t00) / 1000).toFixed(0) + 's gate-' + (k + 1), JSON.stringify(p));
      k++;
    }
    await sleep(200);
  }
  await dbg({ drive: [0, 0, 0] });
  out.logs = logs.filter(l => /error/i.test(l)).slice(0, 10);
} catch (e) {
  out.error = String(e);
  console.log('ERROR', e);
} finally {
  fs.writeFileSync(`${SHOTS}/gate.json`, JSON.stringify(out, null, 1));
  await browser.close();
}
