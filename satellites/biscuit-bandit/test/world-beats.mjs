// The WORLD lane's step 10 tour of the evening's beats (brief 119): the budget table (draw calls and triangles at
// each beat of the plan's part 2, at each part of the day, the cast present, the full look on) and the sheet's
// frames (SHOT=1: a picture from the PLAYER'S camera at the page's size, the screen's buttons on).
// The page as released (?test=1 only so the STORY lane's debug can place her at a beat; HOME is the start place).
// Usage (server on 8959 outside the lock, the staged build):
//   PART=evening W=422 BB_URL=http://127.0.0.1:8959/ flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/world-beats.mjs b01,b02,...
// TITLE=1: open as a phone does (the title, then a REAL touch on Play) before the first beat.
import { rafFrames } from './street-frames.mjs';
import { puppeteer, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
const PI = Math.PI;
const H = -100;                           // the lens held behind her while a view is set up
const PART = process.env.PART || 'evening';
const W = +(process.env.W || 422), HGT = Math.round(W * 390 / 844);
const SHOT = process.env.SHOT === '1';
const TAG = process.env.TAG || 'b';
const want = (process.argv[2] || 'b01').split(',');
fs.mkdirSync(SHOTS, { recursive: true });
const pf = `${SHOTS}/beats-${TAG}.json`;
const out = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf)) : {};
const B = {
  // 1. second one: in her basket by the kitchen door (the page opens here; Play when TITLE=1)
  b01: { label: '1 second one', steps: [{ wait_ms: 1500 }] },
  // second five: the goal line on screen (the page draws slowly here: the GAME's time is what counts, read back)
  b01b: { label: '2 second five, the goal line', steps: [{ wait_ms: 4000 }] },
  // 2. second five: the goal line, at her kitchen door
  b02: { label: '2 the goal, the kitchen door', steps: [{ ev_step: 'out' }, { dog: [8.0, 0.02, -6.75], yaw: PI, cam_off: 0, cam_hold: H }] },
  // 3. out to Home: the play street from her gate
  b03: { label: '3 out to Home, her gate', steps: [{ dog: [8.3, 0.02, 3.4], yaw: 2.2, cam_off: 0, cam_hold: H }, { ev_step: 'hello' }] },
  // 4. meet the neighbours: a hello to the child (the paw)
  b04: { label: '4 a hello (the child)', steps: [{ ev_step: 'hello' }, { near_role: 'child', dx: 1.2, dz: -0.9 }, { cam_hold: H }, { frames: 1 }, { paw: true }, { wait_ms: 1800 }] },
  // 5. win the cat: sitting quietly under its wall
  // (at the STORY lane's CAT SEEN spot, ev_seen_cat: her lawn, facing the wall; a few frames for the rose to fade)
  b05: { label: '5 the cat on its wall', steps: [{ ev_greet: ['child', 'postman'] }, { ev_step: 'cat' }, { dog: [1.95, 0.02, -2.8], yaw: -PI * 0.5, cam_off: 0, cam_hold: H }, { sit: true }, { frames: 2 }] },
  // 6a. her window: the crate, the butt, the sill
  b06: { label: '6a her window', steps: [{ sit: false }, { level: { cat: 2 } }, { lady: 'fuss' }, { ev_step: 'take' }, { dog: [3.2, 0.02, -3.9], yaw: 0.0, cam_off: 0, cam_hold: H }] },
  // 6b. the steal: at her plate, the paw
  b07: { label: '6b the steal', steps: [{ lady: 'fuss' }, { dog: [0.98, 0.02, -6.1], yaw: PI * 0.5, cam_off: 0, cam_hold: H }, { frames: 2 }, { grab: true }, { frames: 2 }] },
  // 7a. away unseen: in her own yard
  b08: { label: '7a away unseen', steps: [{ ev_end: 'away' }, { dog: [7.3, 0.02, -1.6], yaw: 0.4, cam_off: 0, cam_hold: H }] },
  // 7b. seen: "Tut tut" (the beat lens)
  b09: { label: '7b Tut tut', steps: [{ cam_age: 30 }, { lady: 'fuss' }, { give: 'lunch', dog: [-1.15, 0.02, -2.3], yaw: 0.0, cam_off: 0, cam_hold: H }, { cam_age: 30 }, { ev_end: 'tut' }, { frames: 3 }] },
  // step 10b: the "Tut tut" through the beat lens, two more frames by the GAME's clock (the beat is 3.9 s): about the
  // middle (2.0 s left) and near its end (0.6 s left); run right after b09, the part of the day not told again
  b09b: { label: '7b Tut tut, the middle', steps: [{ tut_left: 2.0 }] },
  b09c: { label: '7b Tut tut, near its end', steps: [{ tut_left: 0.6 }] },
  // the same two frames each in a run of its own (the page at 844 draws a frame in ~10 s: b09's set-up takes ~85 s)
  b09m: { label: '7b Tut tut, the middle', steps: [{ cam_age: 30 }, { lady: 'fuss' }, { give: 'lunch', dog: [-1.15, 0.02, -2.3], yaw: 0.0, cam_off: 0, cam_hold: H }, { cam_age: 30 }, { ev_end: 'tut' }, { tut_left: 2.0 }] },
  b09e: { label: '7b Tut tut, near its end', steps: [{ cam_age: 30 }, { lady: 'fuss' }, { give: 'lunch', dog: [-1.15, 0.02, -2.3], yaw: 0.0, cam_off: 0, cam_hold: H }, { cam_age: 30 }, { ev_end: 'tut' }, { tut_left: 0.6 }] },
  // step 10b: the old lady's front gate (CornerWorld GATE_X -1.9..-0.4 at z 2.6), the dog in the gap coming in off the
  // pavement on a slant, as the clumsy player meets it (a placed frame, not caught mid-slide)
  b18: { label: 'x her gate, in through the gap', steps: [{ ev_step: 'cat' }, { dog: [-0.95, 0.02, 2.95], yaw: 0.35, cam_off: 0, cam_hold: H }, { frames: 2 }] },
  // 8. back to the basket
  // (seen 18:32: placed at the kitchen door facing out, the lens snapped into the house's outside wall) from inside
  // her kitchen, walking to the basket
  b10: { label: '8 back to the basket', steps: [{ ev_step: 'home' }, { dog: [8.1, 0.02, -7.6], yaw: -1.41, cam_off: 0, cam_hold: H }, { frames: 1 }] },
  // 9a. the nap, the lids closing
  b11: { label: '9a the nap', steps: [{ dog: [9.0, 0.07, -7.75], yaw: 2.36, cam_off: 0, cam_hold: H }, { ev_nap: true }, { wait_ms: 2300 }, { ev_close: 0.6 }] },
  // 9b. the dream
  b12: { label: '9b the dream', steps: [{ ev_dream: true }, { wait_ms: 3500 }] },
  // 10. the day has moved on: out at her door after waking
  b13: { label: '10 woken, the next part', steps: [{ ev_skip: true }, { ev_part: 'night' }, { ev_step: 'free' }, { dog: [8.1, 0.02, -5.2], yaw: PI, cam_off: 0, cam_hold: H }, { frames: 1 }] },
  // the next day, the plate still empty: morning, at her window after the meal was taken
  b17: { label: '11 the next day, the plate empty', steps: [{ ev_end: 'away' }, { ev_step: 'free' }, { ev_part: 'morning' }, { lady: 'empty' }, { dog: [3.2, 0.02, -3.9], yaw: 0.0, cam_off: 0, cam_hold: H }] },
  // the street from the green end (the heaviest view of Home in TOWN's table) and her gate from the street
  b14: { label: 'x the street from the green end', steps: [{ ev_step: 'free' }, { dog: [6.0, 0.02, 4.3], yaw: 1.57, cam_off: 0, cam_hold: H }] },
  // worst angles on purpose: the viaduct's arch looking out; her kitchen's far corner
  b15: { label: 'x worst: the arch', steps: [{ dog: [49.0, 0.02, 7.7], yaw: -PI * 0.5, cam_off: 0, cam_hold: H }] },
  b16: { label: 'x worst: the kitchen corner', steps: [{ dog: [11.3, 0.02, -11.3], yaw: 0.8, cam_off: 0, cam_hold: H }] },
};
// Chrome as the harness starts it, plus: no GPU watchdog and no hang monitor (on this box at load 16 a software-GL
// frame takes 10 s and more, and the page "closed itself" about 155 s in: the watchdog, most likely)
// the picture straight off the game's canvas in the next animation frame (the CAST lane's way: Chrome's own screenshot
// took 20-41 s a shot on this box and the page closed during it); the game's touch buttons are drawn in the canvas
async function grab(page, file) {
  const data = await page.evaluate(() => new Promise(res => requestAnimationFrame(() => {
    const c = document.querySelector('canvas'); res(c ? c.toDataURL('image/png') : ''); })));
  if (data && data.length > 20000) { fs.writeFileSync(file, Buffer.from(data.split(',')[1], 'base64')); return 'canvas'; }
  await page.screenshot({ path: file, optimizeForSpeed: true }); return 'screenshot';
}
// The title: the game's canvas with the page's own title layer (its words and buttons, the page's own styles) drawn
// over it by the browser itself (an SVG foreignObject), all inside the page: no compositor screenshot.
async function grabTitle(page, file) {
  const data = await page.evaluate(() => new Promise(res => requestAnimationFrame(async () => {
    const c = document.querySelector('canvas'); const el = document.getElementById('title');
    const w = innerWidth, h = innerHeight;
    const base = new Image(); base.src = c.toDataURL('image/png'); await base.decode();
    const css = [...document.querySelectorAll('style')].map(x => x.textContent).join('\n');
    const clone = el.cloneNode(true);
    const html = `<div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${h}px;position:relative;font-family:system-ui,sans-serif"><style>${css}</style>${new XMLSerializer().serializeToString(clone)}</div>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%">${html}</foreignObject></svg>`;
    const top = new Image(); top.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    try { await top.decode(); } catch (e) { res('ERR ' + e); return; }
    const o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d');
    g.drawImage(base, 0, 0, w, h); g.drawImage(top, 0, 0, w, h); res(o.toDataURL('image/png'));
  })));
  if (data && data.startsWith('data:')) { fs.writeFileSync(file, Buffer.from(data.split(',')[1], 'base64')); return 'canvas+page'; }
  console.log('title grab', String(data).slice(0, 200)); return await grab(page, file);
}
const browser = await puppeteer.launch({
  headless: true, protocolTimeout: 240000, timeout: 120000,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
    '--autoplay-policy=no-user-gesture-required', '--disable-gpu-watchdog', '--disable-hang-monitor',
    '--disable-renderer-backgrounding', '--disable-background-timer-throttling'],
});
const tEnd = Date.now() + +(process.env.RUN_S || 170) * 1000;
const T0 = Date.now();
const el = () => ((Date.now() - T0) / 1000).toFixed(0) + ' s';
try {
  const title = process.env.TITLE === '1';
  const o = await open(browser, { width: W, height: HGT, touch: true }, (title ? 'test=1&title=1&warm=0' : 'test=1&place=home&warm=0') + (process.env.EXTRA_Q ? '&' + process.env.EXTRA_Q : ''));
  const page = o.page;
  out.first_frame_ms = Math.round(o.firstFrameMs);
  console.log(el(), 'loaded', out.first_frame_ms, 'ms');
  if (title) {
    await rafFrames(page, 2);
    const p = await q(page, 'perf');
    out['b00_' + PART] = { label: '0 the title', draw_calls: p.draw_calls, triangles: p.primitives };
    if (SHOT && process.env.NOTITLESHOT !== '1') out['b00_' + PART].how = await grabTitle(page, `${SHOTS}/beat-${TAG}-b00.png`);
    console.log(el(), 'title', JSON.stringify(out['b00_' + PART]), JSON.stringify(await page.evaluate(() => ({ on: !!window.bbTitleOn, cont: !document.getElementById('t-cont').hidden }))));
    await page.tap('#t-play');
    console.log(el(), 'play', JSON.stringify(await page.evaluate(() => window.bbTitleLast || null)));
  }
  if (PART !== 'evening') await q(page, 'debug', JSON.stringify({ ev_part: PART }));
  await rafFrames(page, 1);
  for (const name of want) {
    if (Date.now() > tEnd - 12000) { console.log('out of time before', name); break; }
    const v = B[name];
    for (const s of v.steps) {
      if (s.wait_ms) { await new Promise(r => setTimeout(r, s.wait_ms)); continue; }
      if (s.frames) { await rafFrames(page, s.frames); continue; }
      if (s.cam_age) { await q(page, 'cam_age', s.cam_age); continue; }
      if (s.tut_left !== undefined) {         // step a frame at a time until the beat has this much left (or ended)
        for (let i = 0; i < 400 && Date.now() < tEnd - 15000; i++) {
          const ev = ((await q(page, 'story')) || {}).evening || {};
          if (!(+ev.tut > s.tut_left)) break;
          // a slow page runs at most 8 physics steps (0.133 s) a drawn frame: step about half the way each time
          await rafFrames(page, Math.max(1, Math.floor((+ev.tut - s.tut_left) / 0.133 * 0.5)));
        }
        continue;
      }
      await q(page, 'debug', JSON.stringify(s));
    }
    // the part of the day this run measures (a nap or a wake moves it on: put it back, except for the wake itself)
    if (!['b12', 'b13', 'b17', 'b09', 'b09b', 'b09c', 'b09m', 'b09e'].includes(name)) await q(page, 'debug', JSON.stringify({ ev_part: PART }));
    await rafFrames(page, 1);
    const p = await q(page, 'perf');
    const st = await q(page, 'story');
    const key = name + '_' + PART;
    out[key] = { label: v.label, draw_calls: p.draw_calls, triangles: p.primitives, part: st && st.clock ? st.clock.part : '', goal: st ? st.goal : '' };
    if (st && st.evening && st.evening.tut !== undefined && +st.evening.tut > 0) out[key].tut_left = +(+st.evening.tut).toFixed(2);
    if (SHOT) { const f = `${SHOTS}/beat-${TAG}-${name}.png`; out[key].how = await grab(page, f); out[key].shot = f; }
    console.log(el(), key, JSON.stringify(out[key]));
    fs.writeFileSync(pf, JSON.stringify(out, null, 1));
  }
  const errs = o.logs.filter(l => /SCRIPT ERROR|pageerror|ERROR:/.test(l) && !/rigged/.test(l));
  console.log('console errors', errs.length, errs.slice(0, 5).join(' | ').slice(0, 600));
  await page.close();
} finally { await browser.close(); }
fs.writeFileSync(pf, JSON.stringify(out, null, 1));
