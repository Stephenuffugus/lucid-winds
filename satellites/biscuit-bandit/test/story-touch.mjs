// The corner's friendship by REAL touches (STORY lane): the Sit and Bark buttons on
// the screen, through Chrome's own touch input, as a thumb would. (1) A dog put near
// a stranger cat; a tap on Sit: the cat comes down, rubs along her, they are friends.
// (2) The friend cat back on its wall, the dog six metres off; a tap on Bark: it comes.
// Usage (server on 8961 outside the lock):
//   BB_SCRATCH=/tmp/biscuit-scratch-story BB_PORT=8961 flock -w 600 /tmp/batch-browser.lock timeout 200 node test/story-touch.mjs
import { rafFrames } from './street-frames.mjs';
import { launch, open, q, Touch } from './harness.mjs';
const W = 844, H = 390;
const SIT = [W - 56, H - 236], BARK = [W - 56, H - 160];   // ui.gd layout_for, landscape
const browser = await launch();
let fails = 0;
const check = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
try {
  const o = await open(browser, { width: W, height: H, touch: true }, 'test=1');
  const page = o.page;
  const t = await new Touch(page).init();
  await q(page, 'story_reset');
  await q(page, 'debug', JSON.stringify({ level: { cat: 0 }, dog: [3.3, 0.02, -2.0], yaw: -Math.PI * 0.5 - 0.6, cam_hold: 0 }));
  await rafFrames(page, 6);
  // (1) tap Sit
  await t.down(2, SIT[0], SIT[1]); await rafFrames(page, 2); await t.up(2);
  let mode = '', seen = [];
  for (let i = 0; i < 40; i++) {
    await rafFrames(page, 6);
    const p = await q(page, 'p');
    mode = p[4];
    if (!seen.includes(mode)) seen.push(mode);
    if (mode === 'follow') break;
  }
  let st = await q(page, 'story');
  check(st.dog.sitting || mode === 'follow', 'Sit by touch: the dog sat');
  check(seen.includes('rub') || mode === 'follow', 'a stranger cat came down to a sitting dog: ' + seen.join(' > '));
  check(st.friends.cat === 2, 'the cat is a friend now (level ' + st.friends.cat + ')');
  // (2) back on its wall; the dog 6 m away, standing; tap Bark
  await q(page, 'debug', JSON.stringify({ cat_home: true, sit: false, dog: [-0.4, 0.02, 0.2], yaw: -0.9, cam_hold: 0 }));
  await rafFrames(page, 6);
  await t.down(2, BARK[0], BARK[1]); await rafFrames(page, 2); await t.up(2);
  seen = [];
  for (let i = 0; i < 30; i++) {
    await rafFrames(page, 6);
    const p = await q(page, 'p');
    mode = p[4];
    if (!seen.includes(mode)) seen.push(mode);
    if (mode === 'rub' || mode === 'follow') break;
  }
  st = await q(page, 'story');
  check(st.dog.barks >= 1, 'Bark by touch: the dog barked (' + st.dog.barks + ')');
  check(seen.includes('hop') || seen.includes('rub') || mode === 'follow', 'a friend cat came to the bark: ' + seen.join(' > '));
  const errs = o.logs.filter(l => /SCRIPT ERROR|pageerror|ERROR:/.test(l));
  check(errs.length === 0, 'no console errors (' + errs.length + ')');
  await page.close();
} finally { await browser.close(); }
console.log(fails ? `${fails} failed` : 'all passed');
process.exit(fails ? 1 : 0);
