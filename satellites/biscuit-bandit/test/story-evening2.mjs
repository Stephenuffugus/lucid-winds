// The STORY lane's step 10 sheet on HOME (story-evening-2.png, brief 131): the evening's beats (the plan's part 2)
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
const pf = `${SHOTS}/story-evening2.json`;
const out = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf)) : {};
const V = {
  // 0. the title over HOME at evening (the WORLD lane's): her asleep in the basket
  h00: { steps: [], wait: 3, title: true },
  // 1. second one: Play; in her basket by the kitchen door, the lens behind her
  h01: { steps: [{ play: true }, { wait_ms: 1500 }], wait: 1 },
  // 2. second five: the goal line says where to go: at the kitchen door, the yard and the gate ahead
  h02: { steps: [{ ev_step: 'out' }, { dog: [8.0, 0.02, -6.75], yaw: PI, cam_off: 0, cam_hold: H }], wait: 1 },
  // 3. out to Home: the play street at evening from her gate, the catch game ahead
  h03: { steps: [{ dog: [8.3, 0.02, 3.4], yaw: 2.2, cam_off: 0, cam_hold: H }, { ev_step: 'hello' }], wait: 1 },
  // 4. meet the neighbours: a first hello to the child (the two-shot: both faces)
  h04: { steps: [{ ev_step: 'hello' }, { near_role: 'child', dx: 1.2, dz: -0.9 }, { cam_hold: H }, { frames: 1 }, { paw: true }, { wait_ms: 1800 }], wait: 1 },
  // 5. win the cat: sitting quietly under its wall
  // (on HOME the lens 2 m behind her at the wall's foot was in the hedge: she sits 5 m off, as the rule cat_sit has her)
  h05: { steps: [{ ev_greet: ['child', 'postman'] }, { ev_step: 'cat' }, { dog: [-0.3, 0.02, -2.9], yaw: -PI * 0.5, cam_off: 0, cam_hold: H }, { sit: true }], wait: 1 },
  // 6. the window: the way in, the crate, the butt and the sill (her side passage)
  h06: { steps: [{ sit: false }, { level: { cat: 2 } }, { lady: 'fuss' }, { ev_step: 'take' }, { dog: [3.2, 0.02, -3.9], yaw: 0.0, cam_off: 0, cam_hold: H }], wait: 1 },
  // 7. take the meal: in her room at the plate, the paw: the held picture, the bite going down
  h07: { steps: [{ lady: 'fuss' }, { dog: [0.98, 0.02, -6.1], yaw: PI * 0.5, cam_off: 0, cam_hold: H }, { frames: 2 }, { grab: true }, { frames: 2 }], wait: 1 },
  // 8a. seen: "Tut tut" (her two-shot)
  h08: { steps: [{ lady: 'fuss' }, { give: 'lunch', dog: [-1.15, 0.02, -2.3], yaw: 0.0, cam_off: 0, cam_hold: H }, { wait_ms: 1500 }], wait: 1 },
  // 8b. or away unseen: home in her own yard, "Got away! Yum!"
  h09: { steps: [{ ev_end: 'away' }, { dog: [7.3, 0.02, -1.6], yaw: 0.4, cam_off: 0, cam_hold: H }], wait: 1 },
  // 9. back to the basket: in her kitchen, the paw is a nap
  h10: { steps: [{ ev_step: 'home' }, { dog: [8.25, 0.02, -6.85], yaw: -0.75, cam_off: 0, cam_hold: H }], wait: 1 },
  // 10. the nap, the lids closing
  h11: { steps: [{ dog: [9.0, 0.07, -7.75], yaw: 2.36, cam_off: 0, cam_hold: H }, { ev_nap: true }, { wait_ms: 2300 }, { ev_close: 0.6 }], wait: 1 },
  // 11. the dream
  h12: { steps: [{ ev_dream: true }, { wait_ms: 3500 }], wait: 1 },
  // 12. the day has moved on: night, the lamps, the goal line for the night, out at her door
  h13: { steps: [{ ev_skip: true }, { wait_ms: 6000 }, { ev_part: 'night' }, { ev_step: 'free' }, { dog: [8.1, 0.02, -5.2], yaw: PI, cam_off: 0, cam_hold: H }], wait: 1 },
  // 12b. night in the play street
  h14: { steps: [{ ev_part: 'night' }, { dog: [6.0, 0.02, 4.3], yaw: 1.57, cam_off: 0, cam_hold: H }], wait: 1 },
  // the worst angle on purpose: at the viaduct's arch looking out (the town past it is not in this scene)
  h15: { steps: [{ ev_part: 'evening' }, { dog: [49.0, 0.02, 7.7], yaw: -PI * 0.5, cam_off: 0, cam_hold: H }], wait: 1 },
  // and her kitchen's far corner, the lens squeezed (the basket behind her)
  h16: { steps: [{ dog: [11.3, 0.02, -11.3], yaw: 0.8, cam_off: 0, cam_hold: H }], wait: 1 },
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
  const noTitle = process.env.NOTITLE === '1' && !want.includes('h00') && !want.includes('h01');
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
    const file = `${SHOTS}/ev2-${name}.png`;
    await page.screenshot({ path: file, optimizeForSpeed: true });
    const perf = await q(page, 'perf');
    out[name] = { draw_calls: perf.draw_calls, triangles: perf.primitives };
    console.log(el(), name, file, JSON.stringify(out[name]));
    fs.writeFileSync(pf, JSON.stringify(out, null, 1));          // kept even if the page closes on the next one
  }
  const errs = o.logs.filter(l => /SCRIPT ERROR|pageerror|ERROR:/.test(l));
  console.log('console errors', errs.length, errs.slice(0, 5).join(' | ').slice(0, 600));
  await page.close();
} finally { await browser.close(); }
fs.writeFileSync(pf, JSON.stringify(out, null, 1));
