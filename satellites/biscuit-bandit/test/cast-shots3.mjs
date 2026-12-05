// The CAST lane's pictures for sheets/cast-3.png, from the web build of game/cast/cast_show3.tscn
// (the town's midday light, the player's chase camera, figures stepped by exact game time).
// Build: BB_SCRATCH=/tmp/biscuit-scratch-cast BB_SCENE=res://cast/cast_show3.tscn tools/build-web.sh
// Serve (outside the lock): BB_SCRATCH=/tmp/biscuit-scratch-cast BB_PORT=8962 tools/serve.sh start
// Run: BB_SCRATCH=/tmp/biscuit-scratch-cast BB_PORT=8962 flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/cast-shots3.mjs [shot,shot]
import { rafFrames } from './street-frames.mjs';
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
const want = (process.argv[2] || 'lv_a,lv_b,lv_c,faces_sun,faces_shade,bench_knit,bench_look,bench_pat').split(',');
fs.mkdirSync(SHOTS, { recursive: true });
const jf = `${SHOTS}/cast3-shots.json`;
const out = fs.existsSync(jf) ? JSON.parse(fs.readFileSync(jf, 'utf8')) : {};
const browser = await launch();
const tEnd = Date.now() + 110000;
try {
  const o = await open(browser, { width: 844, height: 390, touch: true });
  const page = o.page;
  out.first_frame_ms = Math.round(o.firstFrameMs);
  for (const name of want) {
    if (Date.now() > tEnd - 12000) { console.log('out of time before', name); break; }
    const r = await q(page, 'cast3', name);
    await rafFrames(page, 3);
    const file = `${SHOTS}/cast3-${name}.png`;
    await page.screenshot({ path: file });
    const perf = await q(page, 'perf');
    const inf = await q(page, 'cast2_info');
    const ok = !!(inf && inf.figures);
    out[name] = { ok: r && r.ok, draw_calls: perf && perf.draw_calls, triangles: perf && perf.primitives, objects: perf && perf.objects,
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
