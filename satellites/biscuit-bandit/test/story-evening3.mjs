// (brief 139: story-evening-3.png, the shots the director asked for; from story-evening2.mjs) The STORY lane's step 10 sheet on HOME (story-evening-2.png, brief 131): the evening's beats (the plan's part 2)
// and the worst angle, on the WORLD lane's page (its look, its title), every picture from the PLAYER'S chase camera
// BEHIND the dog (cam_hold -100 keeps the lens behind her while a picture is set up), at 844 x 390 with the screen's
// buttons on; the engine's counters with each. The page opens on the drawer's "Her lunch" only to reach the story's
// bridge; its "home" is pointed at the story's HOME evening (the one line asked of the WORLD lane), then the title,
// then Play: second one in the TOWN lane's basket.
// Usage (server on 8961 outside the lock, the build of res://world/world.tscn in BB_SCRATCH/web):
//   BB_PORT=8961 flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/story-evening2.mjs h00,h01,h02
import { rafFrames } from './street-frames.mjs';
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
const PI = Math.PI;
const H = -100;
const want = (process.argv[2] || 'h01').split(',');
fs.mkdirSync(SHOTS, { recursive: true });
const pf = `${SHOTS}/story-evening3.json`;
const out = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf)) : {};
const V = {
  // THE CAT SEEN (brief 139, item 1), four frames of the beat from the chase lens: the walk up, the sit, the wait, its answer
  c1: { steps: [{ ev_greet: ['child', 'postman'] }, { ev_step: 'cat' }, { cat_home: true }, { dog: [0.3, 0.02, -2.8], yaw: -PI * 0.5, cam_off: 0, cam_hold: H }, { frames: 2 }], wait: 1 },
  c2: { steps: [{ dog: [2.0, 0.02, -2.8], yaw: -PI * 0.5, cam_off: 0, cam_hold: H }, { sit: true }, { frames: 2 }], wait: 1 },
  c3: { steps: [{ wait_ms: 2500 }, { frames: 2 }], wait: 1 },
  c4: { steps: [{ cat: [2.6, 0.0, -2.5, 'rub'] }, { frames: 3 }], wait: 1 },
  // her gate's first second (the fence faded for the lens)
  g1: { steps: [{ sit: false }, { ev_step: 'hello' }, { dog: [8.3, 0.02, 3.2], yaw: PI, cam_off: 0, cam_hold: H }, { frames: 4 }], wait: 1 },
  // ONE MEAL: on her plate, in her mouth, gone
  m1: { steps: [{ sit: false }, { level: { cat: 2 } }, { lady: 'fuss' }, { ev_step: 'take' }, { dog: [0.98, 0.02, -6.1], yaw: PI * 0.5, cam_off: 0, cam_hold: H }, { frames: 2 }], wait: 1 },
  m2: { steps: [{ grab: true }, { wait_ms: 3000 }, { dog: [1.25, 0.02, -6.1], yaw: -PI * 0.5, cam_off: 0, cam_hold: H }, { frames: 3 }], wait: 1 },
  m3: { steps: [{ dog: [1.45, 0.02, -6.1], yaw: PI * 0.5, cam_off: 0, cam_hold: H }, { frames: 3 }], wait: 1 },
  // the "Tut tut" as the player sees it now (the DOG lane's beat lens)
  t1: { steps: [{ lady: 'fuss' }, { give: 'lunch', dog: [-1.15, 0.02, -2.3], yaw: 0.0, cam_off: 0 }, { wait_ms: 1800 }], wait: 1 },
  // away unseen: home in her own yard
  a1: { steps: [{ ev_end: 'away' }, { dog: [7.3, 0.02, -1.6], yaw: 0.4, cam_off: 0, cam_hold: H }, { frames: 2 }], wait: 1 },
  // her eyelids closing in her basket
  l1: { steps: [{ dog: [9.0, 0.07, -7.75], yaw: 2.36, cam_off: 0, cam_hold: H }, { ev_nap: true }, { wait_ms: 2300 }, { ev_close: 0.6 }], wait: 1 },
  // the worst angle on purpose: pressed into her rose by her front door, the lens against the cottage wall
  w1: { steps: [{ ev_part: 'evening' }, { dog: [-2.2, 0.02, -3.45], yaw: PI * 0.5, cam_off: 0, cam_hold: H }, { frames: 4 }], wait: 1 },
  // the clumsy bot's places (filled after its run)
  k1: { steps: [{ dog: [3.6, 0.02, -6.3], yaw: PI * 0.5, cam_off: 0, cam_hold: H }, { frames: 2 }], wait: 1 },
};
const browser = await launch();
const tEnd = Date.now() + 165000;
const T0 = Date.now();
const el = () => ((Date.now() - T0) / 1000).toFixed(0) + ' s';
try {
  const o = await open(browser, { width: 844, height: 390, touch: true }, `test=1&place=corner&prebuild=0&warm=0`);
  const page = o.page;
  out.first_frame_ms = Math.round(o.firstFrameMs);
  await rafFrames(page, 1);
  console.log(el(), 'loaded; world_home', JSON.stringify(await q(page, 'debug', JSON.stringify({ world_home: true }))).slice(0, 40));
  // the page's own title (its HTML words, Play, mute, full screen over the 3D frame), as a phone opens it
  // (a test page skips it unless asked: asked here, after HOME is pointed at the story's evening).
  // NOTITLE=1 (a later beat on a busy box: h00/h01 prove the title): HOME opened straight, no title, no Play
  const noTitle = true;   // (brief 139) HOME opened straight: the title is proved by story-evening-2 and the rules
  if (noTitle) {
    console.log(el(), 'home', JSON.stringify(await q(page, 'world_go', 'home')).slice(0, 80));
  } else {
    await page.evaluate(() => { window.bbTitleWanted = true; window.bbTitle(); });
  console.log(el(), 'title', JSON.stringify(await page.evaluate(() => ({ on: !!window.bbTitleOn, play: !document.getElementById('t-play').hidden }))));
  }
  await rafFrames(page, 1);
  const first = want[0];
  for (const name of want) {
    if (Date.now() > tEnd - 15000) { console.log('out of time before', name); break; }
    const v = V[name];
    if (!noTitle && name !== 'h00' && !v.steps.some(s => s.play) && name === first) {
      await page.tap('#t-play');                                                    // a later view: Play first (a real touch)
      console.log(el(), 'play', JSON.stringify(await page.evaluate(() => window.bbTitleLast || null)));
      await rafFrames(page, 1);
    }
    for (const s of v.steps) {
      if (s.wait_ms) { await new Promise(r => setTimeout(r, s.wait_ms)); continue; }
      if (s.frames) { await rafFrames(page, s.frames); continue; }
      if (s.play) { await page.tap('#t-play'); console.log('play', JSON.stringify(await page.evaluate(() => window.bbTitleLast || null))); continue; }
      await q(page, 'debug', JSON.stringify(s));
    }
    await rafFrames(page, v.wait);
    const file = `${SHOTS}/ev3-${name}.png`;
    await page.screenshot({ path: file, optimizeForSpeed: true });
    const perf = await q(page, 'perf');
    out[name] = { draw_calls: perf.draw_calls, triangles: perf.primitives, over: perf.primitives > 58000 || perf.draw_calls > 150 };
    console.log(el(), name, file, JSON.stringify(out[name]));
    fs.writeFileSync(pf, JSON.stringify(out, null, 1));          // kept even if the page closes on the next one
  }
  const errs = o.logs.filter(l => /SCRIPT ERROR|pageerror|ERROR:/.test(l));
  console.log('console errors', errs.length, errs.slice(0, 5).join(' | ').slice(0, 600));
  await page.close();
} finally { await browser.close(); }
fs.writeFileSync(pf, JSON.stringify(out, null, 1));
