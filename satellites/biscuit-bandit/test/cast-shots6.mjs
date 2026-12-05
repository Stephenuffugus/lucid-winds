// The CAST lane's pictures for sheets/cast-evening.png, from the web build of game/cast/cast_show5.tscn
// (the town's midday light, the player's chase camera, figures stepped by exact game time).
// Build: BB_SCRATCH=/tmp/biscuit-scratch-cast BB_SCENE=res://cast/cast_show5.tscn tools/build-web.sh
// Serve (outside the lock): BB_SCRATCH=/tmp/biscuit-scratch-cast BB_PORT=8962 tools/serve.sh start
// Run: BB_SCRATCH=/tmp/biscuit-scratch-cast BB_PORT=8962 flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/cast-shots3.mjs [shot,shot]
import { rafFrames } from './street-frames.mjs';
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
const want = (process.argv[2] || 'street_ev,hello_ev,friends,tut_3,plate,street_nt').split(',');
fs.mkdirSync(SHOTS, { recursive: true });
const jf = `${SHOTS}/cast6-shots.json`;
const out = fs.existsSync(jf) ? JSON.parse(fs.readFileSync(jf, 'utf8')) : {};
const browser = await launch();
const BUDGET = Number(process.env.CAST_BUDGET_MS || 185000);   // (brief 137) a page here took 123 s to open at load 17
const tEnd = Date.now() + BUDGET;
try {
  const o = await open(browser, { width: 844, height: 390, touch: true });
  const page = o.page;
  out.first_frame_ms = Math.round(o.firstFrameMs);
  const t0 = Date.now();
  console.log('page open after', Math.round((Date.now() - (tEnd - BUDGET)) / 1000), 's (first frame', Math.round(o.firstFrameMs / 1000), 's)');
  for (const raw of want) {
    // a name ending in "+" also asks the page for its costs (each ask costs a slow frame)
    const perfOn = raw.endsWith('+') || process.env.CAST_PERF === '1';
    const name = raw.replace(/\+$/, '');
    if (Date.now() > tEnd - 12000) { console.log('out of time before', name); break; }
    const ta = Date.now();
    const r = await q(page, 'cast6', name);
    const tb = Date.now();
    // the picture straight from the game's canvas in the next animation frame (after the game drew it):
    // the compositor's screenshot took 20-41 s a shot on the busy box; a blank read falls back to it
    const tg = Date.now();
    let grabbed = false;
    try {
      const data = await page.evaluate(() => new Promise(res => requestAnimationFrame(() => {
        const c = document.querySelector('canvas'); res(c ? c.toDataURL('image/png') : ''); })));
      if (data && data.length > 40000) {
        fs.writeFileSync(`${SHOTS}/cast6-${name}.png`, Buffer.from(data.split(',')[1], 'base64'));
        grabbed = true;
      }
    } catch (e) { console.log('grab failed', String(e).slice(0, 120)); }
    console.log(name, 'set', Math.round((tb - ta) / 1000), 's, canvas', grabbed ? 'ok' : 'blank', Math.round((Date.now() - tg) / 1000), 's');
    const file = `${SHOTS}/cast6-${name}.png`;
    if (!grabbed) {
      const tsh = Date.now();
      await page.screenshot({ path: file, optimizeForSpeed: true, captureBeyondViewport: false });
      console.log(name, 'screenshot', Math.round((Date.now() - tsh) / 1000), 's');
    }
    const perf = perfOn ? await q(page, 'perf') : null;
    const inf = perfOn ? await q(page, 'cast2_info') : null;
    const ok = !!(inf && inf.figures);
    out[name] = { r, ok: r && r.ok, draw_calls: perf && perf.draw_calls, triangles: perf && perf.primitives, objects: perf && perf.objects,
      cast_tris: ok ? inf.tris : null, cast_figures: ok ? inf.figures.length : null, extras: ok ? (inf.extras || null) : null };
    console.log(name, JSON.stringify(out[name]));
    fs.writeFileSync(jf, JSON.stringify(out, null, 1));
  }
  const errs = o.logs.filter(l => /SCRIPT ERROR|pageerror|ERROR:/.test(l));
  out.console_errors = (out.console_errors || 0) + errs.length;
  console.log('console errors', errs.length, errs.slice(0, 5).join(' | ').slice(0, 600));
  await page.close();
} finally { await browser.close(); }
fs.writeFileSync(jf, JSON.stringify(out, null, 1));
