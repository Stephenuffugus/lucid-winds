// Pictures for the fourth pass's sheet (story-corner-4.png) (STORY lane): every picture from the PLAYER'S chase
// camera BEHIND the dog (cam_hold -100 keeps the dog lane's portrait swing from turning the
// camera round to her face while a picture is set up), at 844 x 390, on the real page;
// the engine's counters (draw calls, triangles) with each. A few views per browser run.
// Usage (server on 8961 outside the lock):
//   BB_SCRATCH=/tmp/biscuit-scratch-story BB_PORT=8961 flock -w 1200 /tmp/batch-browser.lock timeout 200 \
//     node test/story-sheet4.mjs sausage,count,sniff
import { rafFrames } from './street-frames.mjs';
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
const PI = Math.PI;
const H = -100;   // camera held behind
const want = (process.argv[2] || 'sausage').split(',');
fs.mkdirSync(SHOTS, { recursive: true });
const pf = `${SHOTS}/story-sheet4.json`;
const out = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf)) : {};
const V = {
  // THE BALL OVER THE WALL (M4): she has thrown it over; on tiptoe at the low wall, "Oh no! My ball!"
  ball_over: { steps: [{ drive: [0, 0, 0] }, { dog: [5.0, 0.02, 5.4], yaw: 0.0, cam_off: 0, cam_hold: H }, { ball_shot: 'wall' }], wait: 3 },
  // in the old lady's rose bed at the back, walking softly: the roses bend round her and spring back; the ball ahead
  // (in through the hole in the cat's wall, from the dog's own yard: the roses ahead, the ball among them)
  ball_roses: { steps: [{ drive: [0, 0, 0] }, { ball_shot: 'roses' }, { dog: [3.95, 0.02, -10.95], yaw: PI * 0.5, cam_off: 0, cam_hold: H }], wait: 3 },
  // dropped at her feet: she cheers, arms up, "My ball! Thank you!"
  ball_give: { steps: [{ drive: [0, 0, 0] }, { drop: true }, { dog: [5.75, 0.02, 3.9], yaw: -1.62, cam_off: 0.9, cam_hold: H }, { ball_shot: 'give' }], wait: 3 },
  // fetch: the ball in her mouth, back along the pavement to her, her hand out for it
  ball_fetch: { steps: [{ drive: [0, 0, 0] }, { dog: [4.7, 0.02, 4.15], yaw: -1.62, cam_off: 0.8, cam_hold: H }, { ball_shot: 'fetch' }], wait: 3 },
  // turn three: plop, in the water butt under her window; paws up to it
  ball_butt: { steps: [{ drive: [0, 0, 0] }, { drop: true }, { ball_shot: 'butt' }, { dog: [3.35, 0.02, -5.75], yaw: 1.05, cam_off: 0, cam_hold: H }, { grab: true }, { frames: 2 }], wait: 1 },
  // her face, close, from the PLAYER'S camera: a hello on her bench (the two-shot)
  face: { steps: [{ drive: [0, 0, 0] }, { drop: true }, { follow_cam: true }, { finish: true }, { level: { old_lady: 2 } }, { lady_bench: true }, { dog: [-3.75, 0.02, -2.65], yaw: 0.5, cam_off: 0, cam_hold: 0 }, { frames: 2 }, { paw: true }, { frames: 4 }], wait: 1 },
  // THE CAST LANE'S OLD LADY on her bench: a hello, she bends and pats her (straight on)
  bench: { steps: [{ drive: [0, 0, 0] }, { follow_cam: true }, { level: { old_lady: 2 } }, { lady_bench: true }, { dog: [-4.2, 0.02, -2.6], yaw: 0.0, cam_off: 0, cam_hold: H }, { frames: 3 }, { paw: true }, { frames: 4 }], wait: 1 },
  // then a biscuit held up over her nose: "Sit!"
  biscuit: { steps: [{ trick: true }, { frames: 4 }], wait: 1 },
  // CAST shift 3: knitting on her bench, the dog a few steps off on her lawn (no hello)
  knit: { steps: [{ drive: [0, 0, 0] }, { drop: true }, { follow_cam: true }, { level: { old_lady: 2 } }, { lady_bench: true }, { dog: [-3.3, 0.02, -1.2], yaw: 0.75, cam_off: 0, cam_hold: H }, { frames: 4 }], wait: 2 },
  // her glove in the dog's mouth near her bench: her hand out, palm up
  give: { steps: [{ drive: [0, 0, 0] }, { lady_bench: true }, { dog: [-4.0, 0.02, -2.0], yaw: 0.2, cam_off: 0, cam_hold: H }, { give_lost: true }, { frames: 6 }], wait: 1 },
  // CAST shift 3: the cat curled up asleep against her (it read as sitting)
  nap: { steps: [{ drive: [0, 0, 0] }, { drop: true }, { level: { cat: 2 } }, { dog: [0.3, 0.02, -1.0], yaw: 0.6, cam_off: 0, cam_hold: H }, { cat_nap: true }, { frames: 5 }], wait: 1 },
  // on her sill: she at her table; the bubble kept inside the picture
  sill: { steps: [{ drive: [0, 0, 0] }, { level: { old_lady: 2 } }, { lady: 'table' }, { dog: [2.05, 0.97, -6.3], yaw: PI * 0.5, cam_off: 0, cam_hold: H }, { say: ['old_lady', 'Oh! Hello, you'] }], wait: 3 },
  // dig three times: the bigger holes, the clods on the paving, the green wellington
  dig: { steps: [{ drive: [0, 0, 0] }, { dog: [3.45, 0.02, -6.0], yaw: -PI * 0.5, cam_off: -0.9, cam_hold: H }, { thing: 'dig' }, { thing: 'dig' }, { thing: 'dig' }], wait: 3 },
  // the can three times; the bigger, darker wet paw prints behind her
  drink: { steps: [{ dog: [-2.45, 0.02, -3.5], yaw: -PI * 0.5, cam_off: 0, cam_hold: H }, { thing: 'drink' }, { thing: 'drink' }, { thing: 'drink' }, { drive: [1, 0.5, 0.5] }], wait: 4 },
  // the worst angle on purpose: nose into the pink wall at the passage's far end
  worst: { steps: [{ drive: [0, 0, 0] }, { follow_cam: true }, { dog: [2.35, 0.02, -8.6], yaw: PI * 0.5, cam_off: 0, cam_hold: H }], wait: 3 },
  // her lost glove, sun hat, trowel brought back
  lost: { steps: [{ drive: [0, 0, 0] }, { dog: [-1.5, 0.02, -3.2], yaw: 0.6, cam_off: 0, cam_hold: H }, { give_lost: true }, { drop: true }, { give_lost: true }, { drop: true }, { give_lost: true }, { drop: true }, { dog: [-0.4, 0.02, -1.4], yaw: 0.25, cam_off: 0, cam_hold: H }], wait: 3 },
  // her slippers and her wool run across the lawn: the trail
  wool: { steps: [{ dog: [-1.15, 0.02, -3.0], yaw: 0.0, cam_hold: H }, { give_slipper: 0 }, { drop: true }, { dog: [-2.4, 0.02, -1.0], yaw: 0.0, cam_hold: H }, { give_slipper: 1 }, { drop: true }, { give: 'wool', dog: [-3.6, 0.02, -1.4], yaw: -PI * 0.5, cam_off: 0, cam_hold: H }, { drive: [1, 0.4, 0.7] }], wait: 4 },
  // the hose tugged three times: unrolled down the passage
  hose: { steps: [{ drive: [0, 0, 0] }, { drop: true }, { dog: [3.2, 0.02, -6.9], yaw: 0.4, cam_hold: H }, { thing: 'hose' }, { thing: 'hose' }, { thing: 'hose' }, { dog: [3.2, 0.02, -4.9], yaw: 0.25, cam_off: 0, cam_hold: H }], wait: 3 },
};
const browser = await launch();
const tEnd = Date.now() + 175000;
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
      await q(page, 'debug', JSON.stringify(s));
    }
    await rafFrames(page, v.wait);
    const file = `${SHOTS}/s4-${name}.png`;
    await page.screenshot({ path: file });
    const perf = await q(page, 'perf');
    const st = await q(page, 'debug', '{}');
    out[name] = { draw_calls: perf.draw_calls, triangles: perf.primitives, heading: st.dog && st.dog.heading, cam: st.cam && st.cam.yaw, hide: st.hide && st.hide.state };
    console.log(name, file, JSON.stringify(out[name]));
  }
  const errs = o.logs.filter(l => /SCRIPT ERROR|pageerror|ERROR:/.test(l));
  console.log('console errors', errs.length, errs.slice(0, 5).join(' | ').slice(0, 600));
  await page.close();
} finally { await browser.close(); }
fs.writeFileSync(pf, JSON.stringify(out, null, 1));
