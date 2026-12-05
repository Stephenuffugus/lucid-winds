// Pictures for the third pass's sheet (STORY lane): every picture from the PLAYER'S chase
// camera BEHIND the dog (cam_hold -100 keeps the dog lane's portrait swing from turning the
// camera round to her face while a picture is set up), at 844 x 390, on the real page;
// the engine's counters (draw calls, triangles) with each. A few views per browser run.
// Usage (server on 8961 outside the lock):
//   BB_SCRATCH=/tmp/biscuit-scratch-story BB_PORT=8961 flock -w 1200 /tmp/batch-browser.lock timeout 200 \
//     node test/story-sheet3.mjs sausage,count,sniff
import { rafFrames } from './street-frames.mjs';
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
const PI = Math.PI;
const H = -100;   // camera held behind
const want = (process.argv[2] || 'sausage').split(',');
fs.mkdirSync(SHOTS, { recursive: true });
const pf = `${SHOTS}/story-sheet3.json`;
const out = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf)) : {};
const V = {
  // her lunch from behind, trotting off down her path: the sausages in her mouth
  sausage: { steps: [{ lady: 'empty' }, { give: 'lunch', dog: [0.45, 0.02, -1.6], yaw: PI + 0.12, cam_off: 0, cam_hold: H }, { drive: [0.12, 1, 0.6] }], wait: 4 },
  // hide and seek, the start: she counts facing the wall, the camera swung round to her face
  count: { steps: [{ drive: [0, 0, 0] }, { level: { cat: 2 } }, { dog: [3.7, 0.02, -3.2], yaw: -PI * 0.5, cam_off: 0, cam_hold: H }, { hs: 'ask' }], wait: 3 },
  // the best moment: through her eyes, the cat's green ribbon down the passage to the water butt
  sniff: { steps: [{ hs_spot: 'butt' }, { dog: [3.3, 0.02, -4.4], yaw: 0.1, cam_off: 0, cam_hold: H }, { sniff: true }], wait: 4 },
  // found: near the butt, she sits: Mew!
  found: { steps: [{ sniff: false }, { follow_cam: true }, { hs_spot: 'butt' }, { dog: [3.0, 0.02, -6.0], yaw: 0.5, cam_off: 0, cam_hold: H }, { sit: true }, { cam_yaw: 0.5, cam_hold: H }], wait: 2 },
  // the end: three finds, it rubs along her, Purr
  end: { steps: [{ sit: false }, { dog: [3.0, 0.02, -2.6], yaw: 0.0, cam_off: 0, cam_hold: H }, { cat: [3.0, 0.0, -3.3, 'hs'] }, { hs: 'won' }], wait: 3 },
  // up high (the second turn): the cat on the kennel roof, from the dog's yard
  high: { steps: [{ hs_spot: 'kennel_roof' }, { dog: [7.4, 0.02, -2.6], yaw: -0.83, cam_off: 0, cam_hold: H }], wait: 3 },
  // dig three times: a boot (on the passage), a carrot, a worm; a hole for each
  dig: { steps: [{ drive: [0, 0, 0] }, { dog: [3.45, 0.02, -6.0], yaw: -PI * 0.5, cam_off: -0.9, cam_hold: H }, { thing: 'dig' }, { thing: 'dig' }, { thing: 'dig' }], wait: 3 },
  // the can three times: tipped and lapped, rolled off, sprayed; wet paw prints behind her
  drink: { steps: [{ dog: [-2.45, 0.02, -3.5], yaw: -PI * 0.5, cam_off: 0, cam_hold: H }, { thing: 'drink' }, { thing: 'drink' }, { thing: 'drink' }, { drive: [1, 0.5, 0.5] }], wait: 4 },
  // the gate bell three times from the street side: it hangs crooked; she answers from her window
  bell: { steps: [{ drive: [0, 0, 0] }, { lady: 'table' }, { dog: [-1.86, 0.02, 3.25], yaw: 0.0, cam_off: 0, cam_hold: H }, { thing: 'bell' }, { thing: 'bell' }, { thing: 'bell' }], wait: 3 },
  // the bird bath three times and the birds twice: a sparrow on her head, a feather, the sock from the line on her head
  bath: { steps: [{ dog: [-3.85, 0.02, -1.05], yaw: PI * 0.5, cam_off: 0.25, cam_hold: H }, { thing: 'line' }, { thing: 'line' }, { thing: 'birds' }, { thing: 'birds' }, { thing: 'bath' }, { thing: 'bath' }, { thing: 'bath' }], wait: 2 },
  // her lost glove, sun hat, trowel brought back: the glove on her basket, the trowel in a pot, the hat on her (through the front window)
  lost: { steps: [{ dog: [-1.5, 0.02, -3.2], yaw: 0.6, cam_off: 0, cam_hold: H }, { give_lost: true }, { drop: true }, { give_lost: true }, { drop: true }, { give_lost: true }, { drop: true }, { dog: [-0.4, 0.02, -1.4], yaw: 0.25, cam_off: 0, cam_hold: H }], wait: 3 },
  // her slippers (one on the mat, one on the lawn) and her wool, run across the lawn: the trail
  wool: { steps: [{ dog: [-1.15, 0.02, -3.0], yaw: 0.0, cam_hold: H }, { give_slipper: 0 }, { drop: true }, { dog: [-2.4, 0.02, -1.0], yaw: 0.0, cam_hold: H }, { give_slipper: 1 }, { drop: true }, { give: 'wool', dog: [-3.6, 0.02, -1.4], yaw: -PI * 0.5, cam_off: 0, cam_hold: H }, { drive: [1, 0.4, 0.7] }], wait: 4 },
  // the hose tugged three times: unrolled down the passage; the passage wall close up (shutters, drainpipe)
  hose: { steps: [{ drive: [0, 0, 0] }, { drop: true }, { dog: [3.2, 0.02, -6.9], yaw: 0.4, cam_hold: H }, { thing: 'hose' }, { thing: 'hose' }, { thing: 'hose' }, { dog: [3.2, 0.02, -4.9], yaw: 0.25, cam_off: 0, cam_hold: H }], wait: 3 },
  // on her sill: her face at her table through the window, the wall round the window close up
  sill: { steps: [{ level: { old_lady: 2 } }, { lady: 'table' }, { dog: [2.05, 0.97, -6.3], yaw: PI * 0.5, cam_off: 0, cam_hold: H }, { say: ['old_lady', 'Oh! Hello, you'] }], wait: 3 },
  // her face, close (NOT the player's camera)
  face: { steps: [{ face_cam: true }], wait: 2 },
  // THE HELLO (5 Dec): on her bench after lunch, a hello: she bends and pats her
  bench: { steps: [{ drive: [0, 0, 0] }, { drop: true }, { follow_cam: true }, { finish: true }, { level: { old_lady: 2, cat: 2 } }, { lady_bench: true }, { dog: [-4.2, 0.02, -1.95], yaw: 0.0, cam_off: 0, cam_hold: H }, { frames: 3 }, { paw: true }, { frames: 4 }], wait: 1 },
  // a biscuit held up over her nose: "Sit!" (the trick's tell)
  biscuit: { steps: [{ trick: true }, { frames: 4 }], wait: 1 },
  // the glove in her mouth near her: her hand out, palm up; the dog's paw says Give
  give: { steps: [{ drive: [0, 0, 0] }, { lady_bench: true }, { dog: [-4.0, 0.02, -2.0], yaw: 0.2, cam_off: 0, cam_hold: H }, { give_lost: true }, { frames: 6 }], wait: 1 },
  // the friend cat following her, round in FRONT of her nose, crouched and wiggling: the play invite (the paw shows a ball)
  invite: { steps: [{ drive: [0, 0, 0] }, { drop: true }, { level: { cat: 2 } }, { dog: [0.3, 0.02, -1.0], yaw: 0.6, cam_off: 0, cam_hold: H }, { cat_invite: true }, { frames: 3 }], wait: 1 },
  // she sits: it sits against her shoulder, purring
  lean: { steps: [{ drive: [0, 0, 0] }, { drop: true }, { level: { cat: 2 } }, { dog: [0.3, 0.02, -1.0], yaw: 0.6, cam_off: 0, cam_hold: H }, { cat_lean: true }, { frames: 4 }], wait: 1 },
  // she keeps sitting: it curls up asleep against her
  nap: { steps: [{ drive: [0, 0, 0] }, { level: { cat: 2 } }, { dog: [0.3, 0.02, -1.0], yaw: 0.6, cam_off: 0, cam_hold: H }, { cat_nap: true }, { frames: 5 }], wait: 1 },
  // the worst angle on purpose: nose into the pink wall at the passage's far end
  worst: { steps: [{ follow_cam: true }, { dog: [2.35, 0.02, -8.6], yaw: PI * 0.5, cam_off: 0, cam_hold: H }], wait: 3 },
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
    const file = `${SHOTS}/s3-${name}.png`;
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
