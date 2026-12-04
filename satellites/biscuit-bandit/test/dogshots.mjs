// The dog lane's pictures. Moments are set with the ?test=1 debug commands
// (no touches), then shot. Usage (server started outside the lock):
//   flock /tmp/batch-browser.lock timeout 200 node test/dogshots.mjs open|sheet
//   open : the opening frame (second one) and the kitchen at dog height
//   sheet: ten close pictures of the dog (test/dogsheet.json), 5 x 2; "sheet 01,02" shoots only those
import { launch, open, q, frames, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const MODE = process.argv[2] || 'open';
const browser = await launch();
const log = (...a) => console.log(...a);
const W = MODE === 'sheet' ? { width: 400, height: 400, touch: true } : { width: 844, height: 390, touch: true };
try {
  const { page, firstFrameMs } = await open(browser, W, 'test=1&nohud=' + (MODE === 'sheet' ? 1 : 0));
  log('first frame', Math.round(firstFrameMs), 'ms');
  let s = await q(page, 'state');
  const shot = async (name) => { const f = `${SHOTS}/dog-${name}.png`; await page.screenshot({ path: f }); s = await q(page, 'state'); log(f, 't', s.t.toFixed(1), 'dog', JSON.stringify(s.dog.pos), 'mood', s.dog.mood || '', 'cam', s.cam.mode, s.cam.boom); };
  const until = async (t) => { for (;;) { s = await q(page, 'state'); if (s.t >= t) return; await frames(page, 1); } };
  if (MODE === 'open') {
    const t0 = s.t;
    await until(t0 + 1.0); await shot('open-t01');
    const L = await q(page, 'layout');
    await q(page, 'debug', { dog: [L.table[0] - 1.6, 0.02, L.table[2] + 0.2], yaw: -Math.PI / 2 });
    await frames(page, 4);
    await shot('open-kitchen');
  } else {
    const poses = JSON.parse(fs.readFileSync(new URL('./dogsheet.json', import.meta.url)));
    await page.evaluate(() => { const d = document.getElementById('devtag'); if (d) d.style.display = 'none'; });
    await q(page, 'debug', { hud: false, catchup: 1 });   // every run, even a part of the sheet
    const only = process.argv[3] ? process.argv[3].split(',') : null;
    const files = [];
    for (const p of poses) {
      if (only && !only.some(o => p.name.startsWith(o))) continue;
      await q(page, 'debug', p.setup);
      if (p.frames) await frames(page, p.frames);
      await shot('sheet-' + p.name);
      files.push([`${SHOTS}/dog-sheet-${p.name}.png`, p.label]);
      log('ch', JSON.stringify(s.dog.ch).slice(0, 300));
    }
    // one small sheet: 4 x 2 tiles of 300 px with a label under each
    const all = poses.map(p => [`${SHOTS}/dog-sheet-${p.name}.png`, p.label]).filter(f => fs.existsSync(f[0]));
    const tiles = all.map(([f, l]) => `<figure><img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}"><figcaption>${l}</figcaption></figure>`).join('');
    const sheet = await browser.newPage();
    await sheet.setViewport({ width: 1524, height: 660, deviceScaleFactor: 1 });
    await sheet.setContent(`<html><body style="margin:0;background:#1b1612;font:14px sans-serif;color:#efe3cf;display:grid;grid-template-columns:repeat(5,300px);gap:4px;padding:4px">${tiles}<style>figure{margin:0}img{width:300px;height:300px;display:block}figcaption{padding:3px 6px;height:20px}</style></body></html>`);
    const out = process.env.BB_SHEET || '/home/codespace/lw-drafts/drops-dec04/biscuit/sheets/dog-sheet.png';
    await sheet.screenshot({ path: out });
    log('sheet', out, fs.statSync(out).size, 'bytes');
  }
} finally { await browser.close(); }
