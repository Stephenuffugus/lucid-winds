// Step 10's look (WORLD lane, brief 118). Jobs (argv[2], comma separated):
//   probe   step 1: what the Compatibility renderer gives in the web build, BY TEST. In the Street at
//           Evening, each effect alone: does the drawn picture change (read back in the game), the engine's
//           draw calls and triangles, and the frame time here (requestAnimationFrame; relative only: this
//           box draws in software on two shared cores). Prints PROBE lines and writes $BB_SCRATCH/shots/probe.json
//   BB_URL=http://127.0.0.1:8959/ flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/world-look10.mjs probe
import { launch, open, q, SHOTS, rafTimes } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const JOBS = (process.argv[2] || 'probe').split(',');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const T0 = Date.now();
const late = (s) => Date.now() - T0 > s * 1000;
const browser = await launch();
try {
  const W = +(process.env.W || 844), H = Math.round(W * 390 / 844);
  const { page, firstFrameMs } = await open(browser, { width: W, height: H, touch: true }, '?test=1&light=evening&look=' + (process.env.LOOK || 'light'));
  const settle = async (n = 2) => { await page.evaluate((n) => new Promise(r => { let k = 0; const f = () => (++k > n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n + 1); };
  // the time of the next n frames, in the page (the game draws inside requestAnimationFrame)
  const frameMs = async (n = 2) => page.evaluate((n) => new Promise(r => { const ts = []; const f = (t) => { ts.push(t); if (ts.length > n) r((ts[n] - ts[0]) / n); else requestAnimationFrame(f); }; requestAnimationFrame(f); }), n);
  const state = async () => (await q(page, 'state')) || {};
  await settle(2);
  console.log('first frame', Math.round(firstFrameMs), 'ms');
  for (const job of JOBS) {
    if (job === 'probe') {
      const out = [];
      // hold the world still: the dog put back, the people paused, the player's camera held where the chase
      // camera stands (three-quarter behind her right shoulder), so a change in the picture is the effect's
      const pose = await q(page, 'pose');
      if (pose && pose.dog) await q(page, 'debug', { dog: pose.dog, yaw: pose.yaw, cam_off: 0, cam_hold: 0, pause: 240 });
      await q(page, 'cam_shot', { yaw_off: 0.44, boom: 3.0, h: 1.5, look_h: 0.45, fov: 62 });
      await settle(2);
      const one = async (fx, how) => {
        if (late(178)) { console.log('out of time before', fx); return; }
        const r = await q(page, 'look_probe', fx);
        const ms = await frameMs(2);      // the first frame draws the change, the second is timed with it
        const s = await q(page, 'look_snap', how === 'store' ? { store: true } : {});
        const p = await q(page, 'perf');
        const row = { fx, draws: p.draw_calls, tris: p.primitives, ms: Math.round(ms), ...s, said: r.said || r.error || '' };
        out.push(row);
        console.log('PROBE', JSON.stringify(row));
        if (['glow', 'screen', 'shadow_soft', 'ssao'].includes(fx)) await page.screenshot({ path: `${SHOTS}/probe-${fx}.png` });
      };
      // the whole list runs inside the game (look_probe_all); the page asks every 3 s whether it is done
      const list = (process.env.FX || 'base,glow,ssao,lut,adjust,screen,vignette,fog_off,omni2,shadow_off,shadow_hard,shadow_soft,base').split(',');
      await q(page, 'look_probe_all', list);
      let r = null;
      for (let i = 0; i < 80 && !late(185); i++) { await sleep(3000); r = await q(page, 'look_probe_all', null); if (r && r.done) break; }
      for (const row of (r && r.rows) || []) { out.push(row); console.log('PROBE', JSON.stringify(row)); }
      console.log('done', r && r.done, (r && r.rows || []).length, 'of', list.length);
      fs.writeFileSync(`${SHOTS}/probe.json`, JSON.stringify(out, null, 1));
    }
  }
} finally {
  await browser.close();
  console.log('run', Math.round((Date.now() - T0) / 1000), 's');
}
