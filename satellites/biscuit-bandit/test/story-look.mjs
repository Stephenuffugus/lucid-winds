// Pictures of the old lady's corner from the PLAYER'S camera (STORY lane), and the
// engine's counters for each view (draw calls, triangles). One browser, a few views:
// for each, set the scene up through the bridge ("debug"), let it draw a few frames,
// take the PICTURE FIRST, then read the counters once.
// Usage (server on 8961 outside the lock):
//   BB_SCRATCH=/tmp/biscuit-scratch-story BB_PORT=8961 flock -w 600 /tmp/batch-browser.lock timeout 200 \
//     node test/story-look.mjs first,cat,step,sill [844x390]
import { rafFrames } from './street-frames.mjs';
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
const args = process.argv.slice(2);
const size = args.find(a => /^\d+x\d+$/.test(a)) || '844x390';
const [w, h] = size.split('x').map(Number);
const want = (args.find(a => !/^\d+x\d+$/.test(a)) || 'first').split(',');
fs.mkdirSync(SHOTS, { recursive: true });
const pf = `${SHOTS}/story-look.json`;
const out = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf)) : {};
const PI = Math.PI;
// each view: debug commands (in order), frames to wait, then the picture
const VIEWS = {
  // second one: a fresh save, the opening look as the page starts it (her at her lunch)
  first: { steps: [], wait: 4 },
  // when the opening look has handed over: behind the dog, the paw by the cat's wall
  start: { steps: [{ follow_cam: true }], wait: 3 },
  // the dog sitting by the cat at the foot of its wall; the cat comes down and rubs along her
  cat: { steps: [{ level: { cat: 0 } }, { dog: [3.5, 0.02, -2.3], yaw: -PI * 0.5 - 0.5, cam_off: 0.9, cam_hold: 0 }, { sit: true },
    { cat: [3.95, 0.0, -2.6, 'rub'] }], wait: 3 },
  // the cat on her step, she is at her door fussing over it; the dog behind on the path
  step: { steps: [{ level: { cat: 2 } }, { lady: 'fuss' }, { cat: [-1.5, 0.13, -3.55, 'fussed'] },
    { dog: [-0.3, 0.02, -2.4], yaw: 0.46, cam_off: -0.45, cam_hold: 0 }], wait: 3 },
  // up on the sill from the water butt, looking into her room (she is out at the door)
  sill: { steps: [{ lady: 'fuss' }, { dog: [2.05, 0.97, -6.3], yaw: PI * 0.5, cam_hold: 0 }], wait: 3 },
  // on the box under the window, nose over her plate
  plate: { steps: [{ lady: 'fuss' }, { dog: [0.98, 0.02, -6.1], yaw: PI * 0.5, cam_hold: 0 }, { grab: true }], wait: 3 },
  // away down the passage with her lunch; through the window she is back at an empty plate
  away: { steps: [{ lady: 'empty' }, { give: 'lunch', dog: [0.45, 0.02, -1.1], yaw: 0.12, cam_off: 0.0, cam_hold: 0 }], wait: 3 },
  // the worst angle on purpose: in her room, the camera squeezed into the corner by the range
  worst: { steps: [{ lady: 'fuss' }, { dog: [3.1, 0.02, -6.3], yaw: PI * 0.5, cam_off: 0.0, cam_hold: 0 }], wait: 3 },
  // the map's east end past the planters
  edge: { steps: [{ dog: [12.0, 0.02, 4.0], yaw: -PI * 0.5, cam_hold: 0 }], wait: 3 },
  // second pass: nose to nose with the cat (making friends)
  hello: { steps: [{ level: { cat: 0 } }, { dog: [3.2, 0.02, -2.5], yaw: -PI * 0.5 - 0.3, cam_off: 0.7, cam_hold: 0 }, { hello: true }], wait: 4 },
  // the play: she has bowed, the cat runs rings round her lawn
  play: { steps: [{ level: { cat: 2 } }, { dog: [-2.0, 0.02, -0.6], yaw: 0.0, cam_off: 0.0, cam_hold: 0 }, { play: 2.6 }], wait: 4 },
  // the glance (the first time ever the cat calls her out): in at her front window
  glance: { steps: [{ level: { cat: 2 } }, { dog: [-0.4, 0.02, -1.6], yaw: 0.2, cam_hold: 0 }, { glance: true }], wait: 3 },
  // the small things: the carrot dug up (she looks out), the can tipped, the birds up
  dig: { steps: [{ dog: [3.45, 0.02, -6.0], yaw: -PI * 0.5, cam_off: 0.5, cam_hold: 0 }, { look_out: true }, { thing: 'dig' }, { thing: 'dig' }], wait: 3 },
  drink: { steps: [{ dog: [-2.45, 0.02, -3.0], yaw: PI * 0.5 + 0.5, cam_off: -0.6, cam_hold: 0 }, { thing: 'drink' }], wait: 3 },
  birds: { steps: [{ dog: [-3.2, 0.02, 1.4], yaw: 0.5, cam_off: 0.0, cam_hold: 0 }, { birds: true }], wait: 3 },
  bell: { steps: [{ dog: [-1.86, 0.02, 1.9], yaw: 0.0, cam_off: 0.6, cam_hold: 0 }, { thing: 'bell' }], wait: 3 },
  // the dog's own yard, looking back at the cottage and the cat's wall (budget view)
  yard: { steps: [{ dog: [9.0, 0.02, -1.0], yaw: PI * 0.5 - 0.2, cam_hold: 0 }], wait: 3 },
};
const browser = await launch();
const tEnd = Date.now() + 175000;
try {
  const o = await open(browser, { width: w, height: h, touch: true }, `test=1`);
  const page = o.page;
  out.first_frame_ms = Math.round(o.firstFrameMs);
  for (const name of want) {
    if (Date.now() > tEnd - 25000) { console.log('out of time before', name); break; }
    if (name === 'reload') {
      // kept across a page load: set friendship (it saves), load the page again, read it back
      await q(page, 'debug', JSON.stringify({ level: { cat: 3, old_lady: 2 } }));
      await rafFrames(page, 30);
      await page.reload({ waitUntil: 'load', timeout: 120000 });
      await page.waitForFunction('window.bbFirstFrame || window.bbFailed', { timeout: 150000, polling: 500 });
      await rafFrames(page, 3);
      const st = await q(page, 'story');
      out.reload = { friends: st.friends, met: st.met, panel: st.panel };
      console.log('reload', JSON.stringify(out.reload));
      continue;
    }
    const v = VIEWS[name];
    if (name === 'first') {
      await q(page, 'story_reset');
    }
    for (const s of v.steps) await q(page, 'debug', JSON.stringify(s));
    await rafFrames(page, process.env.STORY_NOPIC ? 2 : v.wait);
    const file = `${SHOTS}/story-${name}.png`;
    if (!process.env.STORY_NOPIC) await page.screenshot({ path: file });   // STORY_NOPIC=1: the counters only (the budget table)
    const perf = await q(page, 'perf');
    const st = await q(page, 'p');
    out[name] = { draw_calls: perf.draw_calls, triangles: perf.primitives, objects: perf.objects, p: st };
    console.log(name, file, JSON.stringify(out[name]));
  }
  const errs = o.logs.filter(l => /SCRIPT ERROR|pageerror|ERROR:/.test(l));
  out.console_errors = errs.length;
  console.log('console errors', errs.length, errs.slice(0, 5).join(' | ').slice(0, 600));
  await page.close();
} finally { await browser.close(); }
fs.writeFileSync(pf, JSON.stringify(out, null, 1));
