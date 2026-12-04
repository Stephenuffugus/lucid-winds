// Pictures and numbers for sniff vision. Places the dog through the test-only
// debug command (?test=1) where a picture needs it, then uses REAL input (keys)
// for the actions. Writes PNGs and numbers.json to $BB_SCRATCH/shots/.
// Usage (server on 8957, outside the lock):
//   BB_URL=http://127.0.0.1:8957/ BB_SCRATCH=/tmp/biscuit-scratch-snout \
//   flock /tmp/batch-browser.lock timeout 230 node test/snout-look.mjs [WxH] [only,names]
import { launch, open, q, frames, SHOTS, Touch, Thumbs } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const [W, H] = (process.argv[2] || '844x390').split('x').map(Number);
const only = process.argv[3] ? process.argv[3].split(',') : null;
const browser = await launch();
const numbers = {};
const want = n => !only || only.includes(n);
try {
  const { page, firstFrameMs, logs } = await open(browser, { width: W, height: H, touch: true }, 'test=1&catchup=8');
  numbers.first_frame_ms = Math.round(firstFrameMs);
  const L = await q(page, 'layout');
  const dbg = o => q(page, 'debug', JSON.stringify(o));
  const touch = await new Touch(page).init();
  const th = new Thumbs(page, touch);
  await th.layout();
  const yawTo = (a, b) => Math.atan2(-(b[0] - a[0]), -(b[2] - a[2]));
  async function untilT(t) { for (let i = 0; i < 400; i++) { const s = await q(page, 'state'); if (s.t >= t) return s; await frames(page, 2); } }
  async function shoot(name, extra = {}) {
    await frames(page, 2);
    const p = await q(page, 'perf');
    const p3 = await q(page, 'perf3d');
    const s = await q(page, 'state');
    await page.screenshot({ path: `${SHOTS}/${name}.png` });
    numbers[name] = { t: s.t, draw_calls: p.draw_calls, triangles: p.primitives, objects: p.objects, split: p3, k: s.snout.k, ...extra };
    console.log(name, JSON.stringify(numbers[name]));
    return s;
  }
  async function key(code, holdFrames = 1) { await page.keyboard.down(code); await frames(page, holdFrames); await page.keyboard.up(code); }
  // 1. the ten second rule, no input at all: seconds 1, 5, 10
  if (want('s01')) { await untilT(1.0); await shoot('s01'); }
  if (want('s05')) { await untilT(5.0); await shoot('s05'); }
  if (want('s10')) { const s = await untilT(10.0); await shoot('s10', { first_ribbon_t: s.snout.first_ribbon_t }); }
  // 2. third person in the garden, from behind the dog
  if (want('third')) {
    await dbg({ dog: [-1.0, 0.02, 3.6], yaw: 0.35, no_hint: true });
    await frames(page, 4);
    await shoot('third');
  }
  // 3. mid-glide (held at half way)
  if (want('glide')) {
    await dbg({ dog: [-1.0, 0.02, 3.6], yaw: 0.35, snout: true, snout_k: 0.5 });
    await frames(page, 4);
    await shoot('glide');
    await dbg({ snout_k: -1, snout: false });
    await frames(page, 6);
  }
  // 4. first person, two ribbons crossing (the food plume and the person trail)
  if (want('cross')) {
    const at = [-1.2, 0.02, 3.55];
    await dbg({ dog: at, yaw: yawTo(at, [0.4, 0, 1.0]), snout: true, snout_k: 1 });
    await frames(page, 8);
    await shoot('cross');
  }
  // 5. worst angle: nose against the shed wall in sniff vision
  if (want('worst')) {
    const at = [-3.1, 0.02, -3.2];
    await dbg({ dog: at, yaw: Math.PI / 2 + 0.25, snout: true, snout_k: 1 });
    await frames(page, 8);
    await shoot('worst');
  }
  // 6. the point at the basket: walk the last half metre in sniff vision by key
  if (want('point')) {
    await dbg({ snout_k: -1, snout: false });
    await frames(page, 6);
    const B = L.basket, at = [B[0] - 0.75, 0.02, B[2] + 1.25];
    await dbg({ dog: at, yaw: yawTo(at, B) });
    await frames(page, 3);
    let st = await q(page, 'state');
    const sb = [st.sui.sniff.c[0] / st.sui.u, st.sui.sniff.c[1] / st.sui.u];
    await touch.down(3, sb[0], sb[1]);
    for (let i = 0; i < 60; i++) { const s = await q(page, 'state'); if (s.snout.k >= 1) break; await frames(page, 1); }
    const o = [th.ui.stick_home[0] / th.ui.u, th.ui.stick_home[1] / th.ui.u];
    await touch.down(1, o[0], o[1]); await touch.move(1, o[0], o[1] - th.ui.stick_r / th.ui.u * 0.9);
    for (let i = 0; i < 80; i++) { const s = await q(page, 'state'); if (s.snout.point) break; await frames(page, 1); }
    await touch.up(1); await touch.up(3);
    for (let i = 0; i < 60; i++) { const s = await q(page, 'state'); if (s.snout.k <= 0 && s.snout.point_w >= 1) break; await frames(page, 1); }
    await frames(page, 3);
    await shoot('point');
  }
  // 7. the dig, and the bone it finds
  if (want('dig')) {
    const b = L.bone, at = [b[0] - 0.5, 0.02, b[2]];
    await dbg({ dog: at, yaw: yawTo(at, b), cam_yaw: yawTo(at, b) + 1.45, cam_pitch: -0.3, no_hint: true });
    await frames(page, 3);
    await th.tap('grab');
    await frames(page, 1);
    await frames(page, 1);
    await shoot('dig');
    await frames(page, 8);
    await shoot('dug');
  }
  // 8. the glove at the gate: the owner and the thank you
  if (want('gate')) {
    const g = L.gate, at = [g[0] - 0.75, 0.02, g[2]];
    await dbg({ dog: at, yaw: -Math.PI / 2, give: 'glove', cam_yaw: -Math.PI / 2 + 0.55, cam_pitch: 0.1, no_hint: true });
    await frames(page, 4);
    await th.tap('grab');
    for (let i = 0; i < 80; i++) { const s = await q(page, 'state'); if (s.say) break; await frames(page, 2); }
    await frames(page, 6);
    await shoot('gate');
    for (let i = 0; i < 100; i++) { const s = await q(page, 'state'); if (s.ended) break; await frames(page, 2); }
    await frames(page, 3);
    await shoot('end');
  }
  const errs = logs.filter(l => /error|warn/i.test(l));
  if (errs.length) console.log('console:\n' + errs.slice(0, 12).join('\n'));
  fs.writeFileSync(`${SHOTS}/numbers.json`, JSON.stringify(numbers, null, 1));
} finally { await browser.close(); }
