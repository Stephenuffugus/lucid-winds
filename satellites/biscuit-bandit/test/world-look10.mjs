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
  const { page, firstFrameMs } = await open(browser, { width: 844, height: 390, touch: true }, '?test=1&light=evening&look=' + (process.env.LOOK || 'light'));
  const settle = async (n = 2) => { await page.evaluate((n) => new Promise(r => { let k = 0; const f = () => (++k > n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n + 1); };
  const state = async () => (await q(page, 'state')) || {};
  for (let i = 0; i < 300 && ((await state()).t || 0) < 1.0; i++) await sleep(200);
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
        await settle(1);
        const s = await q(page, 'look_snap', how === 'store' ? { store: true } : {});
        const p = await q(page, 'perf');
        const t = await rafTimes(page, 3000);
        const row = { fx, draws: p.draw_calls, tris: p.primitives, ms: t.median, mean: t.mean, n: t.n, ...s, said: r.said || r.error || '' };
        out.push(row);
        console.log('PROBE', JSON.stringify(row));
        if (['glow', 'screen', 'shadow_soft', 'ssao'].includes(fx)) await page.screenshot({ path: `${SHOTS}/probe-${fx}.png` });
      };
      const only = (process.env.FX || '').split(',').filter(Boolean);
      if (only.length) { await one('base', 'store'); for (const fx of only) await one(fx); fs.writeFileSync(`${SHOTS}/probe2.json`, JSON.stringify(out, null, 1)); continue; }
      await one('base', 'store');
      await one('base');          // the noise floor: the same view, nothing changed
      await one('shadow_off');
      await one('shadow_hard', 'store');     // soft is compared against hard: does the soft filter change anything?
      await one('shadow_soft');
      await one('base', 'store');
      for (const fx of ['glow', 'ssao', 'adjust', 'lut', 'screen', 'vignette', 'fog_off']) await one(fx);
      await one('base');
      fs.writeFileSync(`${SHOTS}/probe.json`, JSON.stringify(out, null, 1));
    }
  }
} finally {
  await browser.close();
  console.log('run', Math.round((Date.now() - T0) / 1000), 's');
}
