// The STORY lane's step 10 sheet (story-evening.png): the evening's eleven beats (the plan's part 2) and the worst
// angle, every picture from the PLAYER'S chase camera BEHIND the dog (cam_hold -100 keeps the lens behind her while
// a picture is set up), at 844 x 390 with the screen's buttons on, on the real page; the engine's counters with each.
// The title (beat 0) is the WORLD lane's. A few views per browser run (the page draws about a frame a second here).
// Usage (server on 8961 outside the lock):
//   BB_SCRATCH=/tmp/biscuit-scratch-story BB_PORT=8961 flock -w 1200 /tmp/batch-browser.lock timeout 200 \
//     node test/story-evening.mjs e01,e02,e03
import { rafFrames } from './street-frames.mjs';
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
const PI = Math.PI;
const H = -100;
const want = (process.argv[2] || 'e01').split(',');
fs.mkdirSync(SHOTS, { recursive: true });
const pf = `${SHOTS}/story-evening.json`;
const out = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf)) : {};
const V = {
  // 1. second one: in her basket by the kitchen door, the lens behind her (nothing set: the page as it opens)
  e01: { steps: [], wait: 1 },
  // 2. second five: the goal line says where to go
  e02: { steps: [{ ev_step: 'out' }, { dog: [6.5, 0.02, -4.9], yaw: -2.93, cam_off: 0, cam_hold: H }], wait: 3 },
  // 3. out to Home: the street at evening, the child at her gate, the postman at the pillar box
  e03: { steps: [{ dog: [8.1, 0.02, 4.5], yaw: PI * 0.5, cam_off: 0, cam_hold: H }, { ev_step: 'hello' }], wait: 3 },
  // 4. meet the neighbours: a hello to the postman, the two dots filling
  e04: { steps: [{ ev_greet: ['child'] }, { dog: [1.45, 0.02, 4.35], yaw: 1.75, cam_off: 0, cam_hold: H }, { frames: 2 }, { paw: true }, { frames: 4 }], wait: 1 },
  // 5. win the cat: sitting quietly under its wall
  e05: { steps: [{ ev_greet: ['child', 'postman'] }, { dog: [2.0, 0.02, -2.8], yaw: -PI * 0.5, cam_off: 0, cam_hold: H }, { sit: true }], wait: 4 },
  // 6. the cat at her door, she comes out to fuss: "In her window! Take the sausages"
  e06: { steps: [{ sit: false }, { level: { cat: 2 } }, { lady: 'fuss' }, { dog: [2.9, 0.02, -4.6], yaw: 0.0, cam_off: 0, cam_hold: H }], wait: 3 },
  // 7. take the meal: in her room at the plate, the paw takes it (the steal beat)
  e07: { steps: [{ lady: 'fuss' }, { dog: [0.98, 0.02, -6.1], yaw: PI * 0.5, cam_off: 0, cam_hold: H }, { frames: 2 }, { grab: true }, { frames: 3 }], wait: 1 },
  // 8a. seen: "Tut tut" (the sausages in her mouth, the old lady at her door)
  e08: { steps: [{ lady: 'fuss' }, { give: 'lunch', dog: [-1.15, 0.02, -2.3], yaw: 0.0, cam_off: 0, cam_hold: H }, { frames: 4 }], wait: 2 },
  // 8b. or away unseen: home in her own yard, "Got away! Yum!"
  e09: { steps: [{ ev_end: 'away' }, { dog: [7.3, 0.02, -1.6], yaw: 0.4, cam_off: 0, cam_hold: H }], wait: 2 },
  // 9. back to the basket: the paw is a nap
  e10: { steps: [{ ev_step: 'home' }, { dog: [7.3, 0.02, -4.2], yaw: 1.2, cam_off: 0, cam_hold: H }], wait: 3 },
  // 10. the nap: she curls up and the picture closes like an eye
  e11: { steps: [{ dog: [6.25, 0.07, -5.55], yaw: -2.93, cam_off: 0, cam_hold: H }, { ev_nap: true }, { wait_ms: 2300 }], wait: 1 },
  // 11. the dream
  e12: { steps: [{ ev_dream: true }, { wait_ms: 3500 }], wait: 1 },
  // 12. the day has moved on: night, lamps, the goal line for the night
  e13: { steps: [{ ev_part: 'night' }, { ev_step: 'free' }, { dog: [6.25, 0.07, -5.55], yaw: -2.93, cam_off: 0, cam_hold: H }], wait: 4 },
  // the worst angle on purpose: nose to her house wall by the basket, the lens squeezed against the cat's wall
  e14: { steps: [{ ev_part: 'evening' }, { dog: [5.6, 0.02, -6.0], yaw: 0.0, cam_off: 0, cam_hold: H }], wait: 3 },
};
const browser = await launch();
const tEnd = Date.now() + 150000;
try {
  const o = await open(browser, { width: 844, height: 390, touch: true }, `test=1`);
  const page = o.page;
  out.first_frame_ms = Math.round(o.firstFrameMs);
  for (const name of want) {
    if (Date.now() > tEnd - 22000) { console.log('out of time before', name); break; }
    const v = V[name];
    for (const s of v.steps) {
      if (s.wait_ms) { await new Promise(r => setTimeout(r, s.wait_ms)); continue; }
      if (s.frames) { await rafFrames(page, s.frames); continue; }
      if (s.wait_game) {
        for (let i = 0; i < 80; i++) { const st = await q(page, 'story'); if (st.t >= s.wait_game) break; await new Promise(r => setTimeout(r, 400)); }
        continue;
      }
      await q(page, 'debug', JSON.stringify(s));
    }
    await rafFrames(page, v.wait);
    const file = `${SHOTS}/ev-${name}.png`;
    await page.screenshot({ path: file });
    const perf = await q(page, 'perf');
    const st = await q(page, 'story');
    out[name] = { draw_calls: perf.draw_calls, triangles: perf.primitives, goal: st.goal, step: st.evening && st.evening.step,
      part: st.clock && st.clock.part, t: st.t, dog: st.dog && st.dog.pos };
    console.log(name, file, JSON.stringify(out[name]));
  }
  const errs = o.logs.filter(l => /SCRIPT ERROR|pageerror|ERROR:/.test(l));
  console.log('console errors', errs.length, errs.slice(0, 5).join(' | ').slice(0, 600));
  await page.close();
} finally { await browser.close(); }
fs.writeFileSync(pf, JSON.stringify(out, null, 1));
