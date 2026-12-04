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
  sit_back: ['Sitting, from behind', [{ ...STAND, want_sit: true, sim: 1.6 }], L([0.45, 0.42, 1.25], [0, 0.22, 0.08], 36)],
  hip_close: ['Close: haunch in the sit (melts, sinks)', [{ ...STAND, want_sit: true, sim: 1.6 }], L([0.62, 0.3, 0.62], [0.05, 0.15, 0.12], 34)],
  shoulder_close: ['Close: shoulder, full trot (elbow stretches)', [{ ...STAND, speed: 3.0, sim: 1.0 }], L([-0.85, 0.36, -0.35], [0, 0.3, -0.2], 34)],
  scruff_close: ['Close: scruff, head turned hard (holds)', [{ ...STAND, sim: 0.3 }, { look_yaw: 1.15, look_pitch: -0.2, sim: 1.5 }], L([0.55, 0.85, 0.35], [0, 0.5, -0.15], 34)],
  trot_side: ['Trot, full stride, side', [{ ...STAND, speed: 3.0, sim: 1.0 }], L([-1.6, 0.42, 0.0], [0, 0.34, 0.0])],
  neck_top: ['Head turned, from above (scruff)', [{ ...STAND, sim: 0.3 }, { look_yaw: 0.75, look_pitch: -0.3, sim: 1.2 }], L([0.25, 1.45, 0.55], [0, 0.45, -0.1], 34)],
  belly_low: ['From the floor: belly and inner legs, trot', [{ ...STAND, speed: 3.0, sim: 1.0 }], L([-0.9, 0.06, -0.25], [0, 0.3, 0.0], 50)],
  jaw: ['Jaw opened 0.35 rad (no mouth was cut)', [{ ...STAND, sim: 0.4, jaw_bend: 0.35, look_pitch: 0.15 }, { sim: 0.5 }], L([-0.62, 0.6, -0.95], [-0.08, 0.55, -0.3], 30)],
  neck_twist: ['Hard head turn, head down: the stretched side of the neck', [{ ...STAND, sim: 0.3 }, { look_yaw: 1.15, look_pitch: -0.45, sim: 1.5 }], L([1.0, 0.62, -0.75], [0, 0.5, -0.15], 32)],
  sit_rear3q: ['Sitting, rear three-quarter (reads fine)', [{ ...STAND, want_sit: true, sim: 1.6 }], L([1.15, 0.45, 0.95], [0, 0.28, 0.05], 34)],
  jaw_wide: ['Jaw opened 0.7 rad (a bark)', [{ ...STAND, sim: 0.4, jaw_bend: 0.7, look_pitch: 0.15 }, { sim: 0.5 }], L([-0.62, 0.6, -0.95], [-0.08, 0.55, -0.3], 30)],
  bones: ['Skeleton over the skin', [{ ...STAND, speed: 1.2, sim: 1.3 }], L([-1.75, 0.46, -0.02], [0, 0.37, -0.02]), { bones: true }],
  lump: ['Left: rigged, mid-walk. Right: the raw lump, no rig', [{ ...STAND, speed: 1.2, sim: 1.3 }], L([-3.0, 0.5, 0.62], [0, 0.36, 0.62], 34), { lump: true, lump_pos: [0, 0, 1.25] }],
};
const ORDER = (MODE === 'sheet' || MODE === 'compose')
  ? (process.env.HERO_ORDER || 'stand_side,walk_side,trot_back,sit,head_turn,ears_flop,WORST,lump').split(',')
  : (process.env.HERO_ORDER || Object.keys(SHOTS_ALL).join(',')).split(',');
const WORST = process.env.HERO_WORST || 'sit_back';
const browser = await launch();
const out = {};
async function composeSheet(shots) {
  const cells = shots.map(s => `<figure><img src="data:image/png;base64,${fs.readFileSync(s.file).toString('base64')}"><figcaption>${s.caption}</figcaption></figure>`).join('');
  const sheet = await browser.newPage();
  await sheet.setViewport({ width: 4 * 400 + 5 * 8, height: 2 * (300 + 28) + 3 * 8 + 34 });
  await sheet.setContent(`<html><body style="margin:0;background:#1d1916;font:15px sans-serif;color:#eee">
    <div style="padding:8px 10px 0;height:26px">${process.env.HERO_TITLE || 'HERO lane, 4 Dec 2026: the generated dog (candidate A) rigged and skinned by script, driven by code in Godot. 10,000 triangles, 26 bones, 1 draw call for the dog (2 with its shadow).'}</div>
    <div style="display:grid;grid-template-columns:repeat(4,400px);gap:8px;padding:8px">${cells}</div>
    <style>figure{margin:0}img{width:400px;height:300px;display:block}figcaption{height:24px;line-height:24px;font-size:14px;color:#e8dcc8}</style></body></html>`);
  await sheet.screenshot({ path: SHEET });
  console.log('sheet', SHEET, fs.statSync(SHEET).size, 'bytes');
}
if (MODE === 'compose') {
  const shots = ORDER.map(n => n === 'WORST'
    ? { file: `${SHOTS}/hero-${WORST}.png`, caption: process.env.HERO_WORST_CAPTION || ('Worst found: ' + SHOTS_ALL[WORST][0].toLowerCase()) }
    : { file: `${SHOTS}/hero-${n}.png`, caption: SHOTS_ALL[n][0] });
  await composeSheet(shots);
  await browser.close();
  process.exit(0);
}
try {
  const { page, logs, firstFrameMs } = await open(browser, { width: 600, height: 450, touch: false }, 'hero=1');
  console.log('first frame', Math.round(firstFrameMs), 'ms; dog', JSON.stringify(await q(page, 'hero')).slice(0, 200));
  const shots = [];
  for (let name of ORDER) {
    let caption;
    if (name === 'WORST') { name = WORST; caption = process.env.HERO_WORST_CAPTION || ('Worst found: ' + SHOTS_ALL[name][0].toLowerCase()); }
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
  if (MODE === 'sheet') await composeSheet(shots);
  const errs = logs.filter(l => /error/i.test(l));
  if (errs.length) console.log('page errors:', errs.slice(0, 5).join('\n'));
} finally {
  await browser.close();
}
fs.writeFileSync(`${SHOTS}/hero-numbers.json`, JSON.stringify(out, null, 1));
