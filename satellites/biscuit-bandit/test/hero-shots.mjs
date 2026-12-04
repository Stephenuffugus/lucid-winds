// HERO lane: pictures from a JSON list of shots, then (optionally) one contact sheet.
// Server first, OUTSIDE the lock:  BB_SCRATCH=/tmp/biscuit-scratch-hero BB_PORT=8958 tools/serve.sh start
// Then: BB_SCRATCH=/tmp/biscuit-scratch-hero BB_URL=http://127.0.0.1:8958/ \
//   flock /tmp/batch-browser.lock timeout 230 node test/hero-shots.mjs shots.json [sheet.png] [title]
// shots.json: { "scene": "res://hero/hero.tscn" (optional, switched to by the bridge),
//   "vp": [600, 450], "shots": [ { "name", "caption", "steps": [[cmd, arg], ...], "wait": frames } ] }
// Every step is a bridge query; the argument goes as JSON text. Poses advance in fixed game steps
// inside the game, so a picture never depends on how fast this box draws.
import fs from 'fs';
import { launch, open, q as q0, frames, SHOTS } from './harness.mjs';
const q = (page, cmd, arg) => q0(page, cmd, arg === undefined || arg === null ? undefined : JSON.stringify(arg));
const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const SHEET = process.argv[3] || '';
const TITLE = process.argv[4] || '';
fs.mkdirSync(SHOTS, { recursive: true });
const browser = await launch();
const out = {};
try {
  const [w, h] = spec.vp || [600, 450];
  // HS_COMPOSE=1: no game, lay out the pictures already in SHOTS (hs-<name>.png)
  const COMPOSE = process.env.HS_COMPOSE === '1';
  const { page, logs, firstFrameMs } = COMPOSE ? { page: null, logs: [], firstFrameMs: 0 }
    : await open(browser, { width: w, height: h, touch: !!spec.touch }, spec.query || '');
  console.log('first frame', Math.round(firstFrameMs), 'ms');
  if (spec.scene && !COMPOSE) {
    await q(page, 'hero_scene', spec.scene);
    await frames(page, 4);
  }
  const shots = [];
  for (const s of spec.shots) {
    if (COMPOSE) { shots.push({ ...s, file: `${SHOTS}/hs-${s.name}.png` }); continue; }
    let last;
    for (const [cmd, arg, until] of s.steps) {
      last = await q(page, cmd, arg);
      // [cmd, arg, "done"]: poll the same command (no argument) until it answers done: true
      for (let i = 0; until === 'done' && !(last && last.done) && i < 900; i++) {
        await new Promise(r => setTimeout(r, 150));
        last = await q(page, cmd);
      }
    }
    await frames(page, s.wait || 2);
    const perf = await q(page, 'perf');
    const file = `${SHOTS}/hs-${s.name}.png`;
    const canvas = await page.$('canvas');
    await canvas.screenshot({ path: file });
    shots.push({ ...s, file });
    out[s.name] = { draw_calls: perf.draw_calls, primitives: perf.primitives, last };
    console.log(s.name.padEnd(14), 'draws', perf.draw_calls, 'tris', perf.primitives, JSON.stringify(last || {}).slice(0, 260));
  }
  if (SHEET) {
    const cols = spec.cols || 4;
    const cw = spec.cw || 400, chh = Math.round(cw * h / w);
    // a shot with "pair": true shares its cell with the next shot (two halves side by side)
    const img = (f, wpx) => `<img style="width:${wpx}px;height:${chh}px;object-fit:cover" src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}">`;
    const cellList = [];
    for (let i = 0; i < shots.length; i++) {
      const s = shots[i];
      if (s.pair && shots[i + 1]) {
        cellList.push(`<figure><div style="display:flex">${img(s.file, cw / 2)}${img(shots[i + 1].file, cw / 2)}</div><figcaption>${s.caption}</figcaption></figure>`);
        i++;
      } else cellList.push(`<figure>${img(s.file, cw)}<figcaption>${s.caption || s.name}</figcaption></figure>`);
    }
    const rows = Math.ceil(cellList.length / cols);
    const cells = cellList.join('');
    const sheet = await browser.newPage();
    await sheet.setViewport({ width: cols * cw + (cols + 1) * 8, height: rows * (chh + 28) + (rows + 1) * 8 + 34 });
    await sheet.setContent(`<html><body style="margin:0;background:#1d1916;font:15px sans-serif;color:#eee">
      <div style="padding:8px 10px 0;height:26px">${TITLE}</div>
      <div style="display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:8px;padding:8px">${cells}</div>
      <style>figure{margin:0}img{display:block}figcaption{height:24px;line-height:24px;font-size:14px;color:#e8dcc8;white-space:nowrap;overflow:hidden}</style></body></html>`);
    await sheet.screenshot({ path: SHEET });
    console.log('sheet', SHEET, fs.statSync(SHEET).size, 'bytes');
  }
  const errs = logs.filter(l => /error/i.test(l));
  if (errs.length) console.log('page errors:', errs.slice(0, 8).join('\n'));
} finally {
  await browser.close();
}
fs.writeFileSync(`${SHOTS}/hs-numbers.json`, JSON.stringify(out, null, 1));
