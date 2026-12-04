// The Part 1 numbers again, for the dog-in-a-room scene: first frame, frame time
// at 1x and 4x CPU throttle (software drawing: see PIPELINE.md for what this does
// and does not tell us), draw calls, triangles, objects. Usage:
//   flock /tmp/batch-browser.lock timeout 230 node test/measure.mjs [WxH]
import { launch, open, q, frames, rafTimes } from './harness.mjs';
const [W, H] = (process.argv[2] || '844x390').split('x').map(Number);
const browser = await launch();
try {
  const { page, firstFrameMs, wallMs } = await open(browser, { width: W, height: H, touch: true });
  await frames(page, 5);
  const p = await q(page, 'perf');
  const r1 = await rafTimes(page, 4000);
  const cdp = await page.createCDPSession();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const r4 = await rafTimes(page, 6000);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const info = await q(page, 'info');
  console.log(JSON.stringify({ size: `${W}x${H}`, first_frame_ms: Math.round(firstFrameMs), load_wall_ms: wallMs,
    draw_calls: p.draw_calls, primitives: p.primitives, objects: p.objects, process_ms: +p.process_ms.toFixed(1), physics_ms: +p.physics_ms.toFixed(2),
    raf_1x: r1, raf_4x: r4, adapter: info.adapter }));
} finally { await browser.close(); }
