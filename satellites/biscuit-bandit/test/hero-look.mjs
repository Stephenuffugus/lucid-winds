// HERO lane: pictures of the rigged generated dog from fixed, frozen poses.
// Server first, OUTSIDE the lock:  BB_SCRATCH=/tmp/biscuit-scratch-hero BB_PORT=8958 tools/serve.sh start
// Then: BB_SCRATCH=/tmp/biscuit-scratch-hero BB_URL=http://127.0.0.1:8958/ \
//   flock /tmp/batch-browser.lock timeout 230 node test/hero-look.mjs [explore|sheet]
// Poses advance by fixed 1/60 s steps inside the game (hero_set {sim}), so a picture never depends on
// how fast this box draws. "sheet" also lays the eight pictures out in the page and saves one PNG.
import fs from 'fs';
import { launch, open, q as q0, frames, SHOTS } from './harness.mjs';
const q = (page, cmd, arg) => q0(page, cmd, arg === undefined ? undefined : JSON.stringify(arg));
const MODE = process.argv[2] || 'explore';
const SHEET = process.env.HERO_SHEET || '/home/codespace/lw-drafts/drops-dec04/biscuit/sheets/hero-walk.png';
fs.mkdirSync(SHOTS, { recursive: true });
const STAND = { reset: true, frozen: true, speed: 0, want_sit: false, look_yaw: 0, look_pitch: 0, pleased: 0.6, straighten: true };
const L = (pos, look, fov = 34) => ({ pos, look, fov });
// [name, caption, pose steps (applied in order), camera, show]
const SHOTS_ALL = {
  stand_side: ['Standing, from the side', [{ ...STAND, sim: 0.6 }], L([-1.75, 0.46, -0.02], [0, 0.37, -0.02])],
  walk_side: ['Mid-walk', [{ ...STAND, speed: 1.2, sim: 1.30 }], L([-1.75, 0.46, -0.02], [0, 0.37, -0.02])],
  trot_back: ['Mid-trot, from behind', [{ ...STAND, speed: 3.0, sim: 1.12 }], L([0.35, 0.62, 1.55], [0, 0.38, 0])],
  sit: ['Sitting', [{ ...STAND, want_sit: true, sim: 1.6 }], L([-1.25, 0.5, -0.95], [0, 0.34, -0.08])],
  head_turn: ['Head turned (to its left)', [{ ...STAND, sim: 0.3 }, { look_yaw: 0.75, look_pitch: 0.1, sim: 1.2 }], L([-0.55, 0.62, -1.45], [-0.05, 0.5, -0.2])],
  ears_flop: ['Ears mid-flop (fast head turn)', [{ ...STAND, look_yaw: -0.6, sim: 1.0 }, { look_yaw: 0.6, sim: 0.13 }], L([-0.75, 0.66, -0.95], [-0.06, 0.6, -0.3], 30)],
  sit_side: ['Sitting, side', [{ ...STAND, want_sit: true, sim: 1.6 }], L([-1.75, 0.42, 0.05], [0, 0.3, 0.05])],
  sit_back: ['Sitting, from behind', [{ ...STAND, want_sit: true, sim: 1.6 }], L([0.6, 0.55, 1.3], [0, 0.3, 0.0])],
  trot_side: ['Trot, full stride, side', [{ ...STAND, speed: 3.0, sim: 1.0 }], L([-1.6, 0.42, 0.0], [0, 0.34, 0.0])],
  neck_top: ['Head turned, from above (scruff)', [{ ...STAND, sim: 0.3 }, { look_yaw: 0.75, look_pitch: -0.3, sim: 1.2 }], L([0.25, 1.45, 0.55], [0, 0.45, -0.1], 34)],
  belly_low: ['From the floor (belly, inner legs)', [{ ...STAND, speed: 3.0, sim: 1.0 }], L([-0.9, 0.06, -0.25], [0, 0.3, 0.0], 50)],
  bones: ['Skeleton over the skin', [{ ...STAND, speed: 1.2, sim: 1.3 }], L([-1.75, 0.46, -0.02], [0, 0.37, -0.02]), { bones: true }],
  lump: ['Raw lump (20,000 tris, unrigged) and the rigged dog mid-walk', [{ ...STAND, speed: 1.2, sim: 1.3 }], L([-3.0, 0.5, 0.62], [0, 0.36, 0.62], 34), { lump: true, lump_pos: [0, 0, 1.25] }],
};
const ORDER = MODE === 'sheet'
  ? (process.env.HERO_ORDER || 'stand_side,walk_side,trot_back,sit,head_turn,ears_flop,WORST,lump').split(',')
  : (process.env.HERO_ORDER || Object.keys(SHOTS_ALL).join(',')).split(',');
const WORST = process.env.HERO_WORST || 'sit_back';
const browser = await launch();
const out = {};
try {
  const { page, logs, firstFrameMs } = await open(browser, { width: 600, height: 450, touch: false }, 'hero=1');
  console.log('first frame', Math.round(firstFrameMs), 'ms; dog', JSON.stringify(await q(page, 'hero')).slice(0, 200));
  const shots = [];
  for (let name of ORDER) {
    let caption;
    if (name === 'WORST') { name = WORST; caption = 'Worst found: ' + SHOTS_ALL[name][0].toLowerCase(); }
    const [cap, poses, cam, show] = SHOTS_ALL[name];
    await q(page, 'hero_show', { lump: false, bones: false, dog: true, ...(show || {}) });
    let st;
    for (const p of poses) st = await q(page, 'hero_set', p);
    await q(page, 'hero_cam', cam);
    await frames(page, 3);
    const perf = await q(page, 'perf');
    const file = `${SHOTS}/hero-${name}.png`;
    const canvas = await page.$('canvas');
    await canvas.screenshot({ path: file });
    shots.push({ name, caption: caption || cap, file });
    out[name] = { draw_calls: perf.draw_calls, primitives: perf.primitives, objects: perf.objects, gait: st.gait, earL: st.earL, sit: st.sit };
    console.log(name.padEnd(11), 'draws', perf.draw_calls, 'tris', perf.primitives, 'objs', perf.objects, 'gait', st.gait, 'earL', st.earL.map(v => v.toFixed(2)).join('/'));
  }
  if (MODE === 'sheet') {
    const cells = shots.map(s => `<figure><img src="data:image/png;base64,${fs.readFileSync(s.file).toString('base64')}"><figcaption>${s.caption}</figcaption></figure>`).join('');
    const sheet = await browser.newPage();
    await sheet.setViewport({ width: 4 * 400 + 5 * 8, height: 2 * (300 + 28) + 3 * 8 + 34 });
    await sheet.setContent(`<html><body style="margin:0;background:#1d1916;font:15px sans-serif;color:#eee">
      <div style="padding:8px 10px 0;height:26px">HERO lane, 4 Dec 2026: the generated dog (candidate A) rigged and skinned by script, driven by code in Godot. 10,000 triangles, 26 bones, 1 draw call for the dog.</div>
      <div style="display:grid;grid-template-columns:repeat(4,400px);gap:8px;padding:8px">${cells}</div>
      <style>figure{margin:0}img{width:400px;height:300px;display:block}figcaption{height:24px;line-height:24px;font-size:14px;color:#e8dcc8}</style></body></html>`);
    await sheet.screenshot({ path: SHEET });
    console.log('sheet', SHEET, fs.statSync(SHEET).size, 'bytes');
  }
  const errs = logs.filter(l => /error/i.test(l));
  if (errs.length) console.log('page errors:', errs.slice(0, 5).join('\n'));
} finally {
  await browser.close();
}
fs.writeFileSync(`${SHOTS}/hero-numbers.json`, JSON.stringify(out, null, 1));
