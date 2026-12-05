// The CAST lane's face pictures (brief 125): shots of game/cast/cast_show4.tscn in the browser,
// each saved with the points of every face on the screen (test/cast-faces.py reads the pixels).
// Build: BB_SCRATCH=/tmp/biscuit-scratch-cast BB_SCENE=res://cast/cast_show4.tscn tools/build-web.sh
// Serve (outside the lock): BB_SCRATCH=/tmp/biscuit-scratch-cast BB_PORT=8962 tools/serve.sh start
// Run: BB_SCRATCH=/tmp/biscuit-scratch-cast BB_PORT=8962 flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/cast-faces.mjs tone0_v1,tone0_v2,...
// Show 3's shots (lv_a, cat_sleep, ...) go through too (query "cast3"), saved as cast3-<name>.png.
import { rafFrames } from './street-frames.mjs';
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
const want = (process.argv[2] || 'tone0_v1,tone0_v2,tone3_v1,tone3_v2').split(',');
fs.mkdirSync(SHOTS, { recursive: true });
const jf = `${SHOTS}/cast4-shots.json`;
const out = fs.existsSync(jf) ? JSON.parse(fs.readFileSync(jf, 'utf8')) : {};
const browser = await launch();
const tEnd = Date.now() + 110000;
try {
  const o = await open(browser, { width: 844, height: 390, touch: true });
  const page = o.page;
  out.first_frame_ms = Math.round(o.firstFrameMs);
  for (const name of want) {
    if (Date.now() > tEnd - 14000) { console.log('out of time before', name); break; }
    const four = name.startsWith('tone');
    const r = await q(page, four ? 'cast4' : 'cast3', name);
    const file = `${SHOTS}/${four ? 'cast4' : 'cast3'}-${name}.png`;
    // the picture straight from the game's canvas in the next animation frame (the compositor's
    // screenshot took 20-41 s a shot on the busy box); a blank read falls back to it
    const tg = Date.now();
    let grabbed = false;
    try {
      const data = await page.evaluate(() => new Promise(res => requestAnimationFrame(() => {
        const c = document.querySelector('canvas'); res(c ? c.toDataURL('image/png') : ''); })));
      if (data && data.length > 40000) { fs.writeFileSync(file, Buffer.from(data.split(',')[1], 'base64')); grabbed = true; }
    } catch (e) { console.log('grab failed', String(e).slice(0, 120)); }
    if (!grabbed) {
      await rafFrames(page, 1);
      await page.screenshot({ path: file, optimizeForSpeed: true, captureBeyondViewport: false });
    }
    console.log(name, grabbed ? 'canvas' : 'screenshot', Math.round((Date.now() - tg) / 1000), 's');
    // each ask costs a slow frame (12 s on a busy box): the costs only when CAST_PERF=1
    const perf = process.env.CAST_PERF === '1' ? await q(page, 'perf') : null;
    out[name] = { ok: r && r.ok, r: four ? r : null, draw_calls: perf && perf.draw_calls, triangles: perf && perf.primitives, at: new Date().toISOString() };
    console.log(name, r && r.ok, perf && perf.draw_calls, perf && perf.primitives);
    fs.writeFileSync(jf, JSON.stringify(out, null, 1));
  }
  const errs = o.logs.filter(l => /SCRIPT ERROR|pageerror|ERROR:/.test(l));
  out.console_errors = errs.length;
  console.log('console errors', errs.length, errs.slice(0, 5).join(' | ').slice(0, 600));
  await page.close();
} finally { await browser.close(); }
fs.writeFileSync(jf, JSON.stringify(out, null, 1));
