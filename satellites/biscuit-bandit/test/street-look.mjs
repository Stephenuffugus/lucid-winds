// Pictures of the street (STREET lane). Usage:
//   BB_SCRATCH=/tmp/biscuit-scratch-street BB_PORT=8956 flock /tmp/batch-browser.lock timeout 230 node test/street-look.mjs [shot,shot] [WxH]
// Each shot sets the scene up through the bridge's debug command (?test=1), lets
// the game run in game frames, then shoots and records draw calls and triangles.
import { rafFrames as frames } from './street-frames.mjs';
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
const want = (process.argv[2] || 'street,alley,sheet,pigeons,hey,above').split(',');
const [w, h] = (process.argv[3] || '844x390').split('x').map(Number);
const W = -25.5;   // washing line x
const SETS = {
  street: [{ f: 30 }],
  alley: [{ d: { dog: [3.3, 0.13, -10.4], yaw: 0.05, cam_off: 0.0 } }, { f: 4 }, { d: { poke: 'bin_a' } }, { d: { poke: 'bin_b' } }, { f: 24 }],
  sheet: [{ d: { dog: [W + 0.9, 0.13, 12.6], yaw: -Math.PI / 2 } }, { f: 3 }, { d: { poke: 'line' } }, { f: 3 },
    { d: { dog: [-21.5, 0.13, 11.8], yaw: -2.2, cam_off: 2.4, cam_hold: -30 } }, { f: 16 }],
  pigeons: [{ d: { dog: [-18.2, 0.13, 10.4], yaw: -1.35 } }, { f: 6 }, { d: { poke: 'pigeons' } }, { f: 4 }],
  hey: [{ d: { person: 'walker', at: [-24.2, -6.0], pyaw: 0.35, pause: 60 } }, { d: { person: 'postman', at: [-14, -5.1], pause: 60 } },
    { d: { dog: [-27.0, 0.13, -9.4], yaw: -2.6, cam_off: 0.0 } }, { f: 6 }, { d: { poke: 'dig' } }, { f: 3 }],
  above: [{ d: { ui: false, fog: false, overview: [0, 62, 40, 0, 0, -2], fov: 52 } }, { f: 6 }],
  bubble: [{ d: { person: 'postman', at: [-5.5, -5.1], pyaw: -1.57, pause: 60 } }, { d: { say: ['postman', 'Hey'] } }, { f: 10 }],
  under: [{ d: { ui: false, overview: [-6, -0.6, 2, 0, 3, -12], fov: 70 } }, { f: 4 }],
  edge: [{ d: { dog: [-28.4, 0.02, 0.5], yaw: Math.PI / 2 } }, { f: 20 }],
  down_street: [{ d: { dog: [-20, 0.02, 0.2], yaw: -Math.PI / 2 } }, { f: 20 }],
  green: [{ d: { dog: [-15.4, 0.13, 6.0], yaw: Math.PI } }, { f: 24 }],
};
fs.mkdirSync(SHOTS, { recursive: true });
const browser = await launch();
const out = {};
try {
  for (const name of want) {
    const { page, logs, firstFrameMs } = await open(browser, { width: w, height: h, touch: true }, 'test=1');
    for (const step of SETS[name]) {
      if (step.d) await q(page, 'debug', JSON.stringify(step.d));
      if (step.f) await frames(page, step.f);
    }
    const file = `${SHOTS}/street-${name}.png`;
    await page.screenshot({ path: file });
    const perf = await q(page, 'perf');
    const st = await q(page, 'state');
    out[name] = { draw_calls: perf.draw_calls, triangles: perf.primitives, objects: perf.objects };
    console.log(name, file, 'first frame', Math.round(firstFrameMs), 'ms', JSON.stringify(out[name]));
    console.log('  heat', JSON.stringify(st.heat), 'stamps', st.stamps.join(' '), 'people', st.people.map(p => p.role + ':' + p.state + ':' + p.bubble).join(' | '));
    const errs = logs.filter(l => /error|warn/i.test(l));
    if (errs.length) console.log('  console:\n  ' + errs.slice(0, 10).join('\n  '));
    await page.close();
  }
} finally { await browser.close(); }
fs.writeFileSync(`${SHOTS}/street-perf.json`, JSON.stringify(out, null, 1));
