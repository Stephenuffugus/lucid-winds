// The play script: all three finds by REAL touch input through Chrome (the
// stick under the left thumb, Sniff and the main button under the right),
// steering by what the game publishes (the dog, the camera, the ribbons'
// points), never moving anything itself. Waits are counted in game frames.
// Usage (server on 8957, started outside the lock):
//   BB_URL=http://127.0.0.1:8957/ BB_SCRATCH=/tmp/biscuit-scratch-snout \
//   flock /tmp/batch-browser.lock timeout 230 node test/snout-play.mjs [WxH]
import { launch, open, q, frames, assert, Touch, Thumbs } from './harness.mjs';
const [W, H] = (process.argv[2] || '844x390').split('x').map(Number);
const browser = await launch();
const log = (...a) => console.log(...a);
try {
  const { page, firstFrameMs } = await open(browser, { width: W, height: H, touch: true }, 'catchup=8');
  const touch = await new Touch(page).init();
  const th = new Thumbs(page, touch);
  const L = await q(page, 'layout');
  let s = await th.layout();
  const wall0 = Date.now();
  let sniffHolds = 0, taps = 0;
  log('loaded, first frame', Math.round(firstFrameMs), 'ms');
  const sn = () => [s.sui.sniff.c[0] / s.sui.u, s.sui.sniff.c[1] / s.sui.u];
  async function sniffDown() { const [x, y] = sn(); await touch.down(3, x, y); sniffHolds++; }
  async function sniffUp() { await touch.up(3); }
  async function tapMain() { await th.tap('grab'); taps++; }
  async function stickRaw(vx, vy) {
    const r = th.ui.stick_r / th.ui.u;
    if (!th.stickDown) { th.origin = [th.ui.stick_home[0] / th.ui.u, th.ui.stick_home[1] / th.ui.u]; await touch.down(1, ...th.origin); th.stickDown = true; }
    await touch.move(1, th.origin[0] + vx * r * 0.97, th.origin[1] + vy * r * 0.97);
  }
  const P = p => [p[0], p[2]];
  // third person: drive to a point
  async function drive(target, tol = 0.3, max = 300, label = '') {
    for (let i = 0; i < max; i++) {
      s = await q(page, 'state');
      const d = [target[0] - s.dog.pos[0], target[2] - s.dog.pos[2]], dist = Math.hypot(...d);
      if (dist < tol) { await th.release(); await frames(page, 2); return s; }
      await th.stick(s, d, dist < 1.0 ? Math.max(0.45, dist) : 1);
      await frames(page, 1);
    }
    throw new Error('drive timed out: ' + label + ' at ' + JSON.stringify(s.dog.pos));
  }
  // first person: walk a ribbon to its source until the dog points
  async function follow(name, max = 220) {
    const pts = L.ribbons[name].pts, src = L.ribbons[name].source;
    let b0 = null;
    for (let i = 0; i < max; i++) {
      s = await q(page, 'state');
      if (s.snout.point) break;
      if (b0 === null && s.snout.k >= 1) b0 = s.ribbons[name].bright;
      const yaw = s.dog.yaw, p = s.dog.pos;
      const nose = [p[0] - Math.sin(yaw) * 0.5, p[2] - Math.cos(yaw) * 0.5];
      let bi = 0, bd = 1e9;
      pts.forEach((q2, j) => { const dd = Math.hypot(q2[0] - nose[0], q2[2] - nose[1]); if (dd < bd) { bd = dd; bi = j; } });
      const tgt = bi <= 2 ? src : pts[Math.max(bi - 3, 0)];
      const want = Math.atan2(-(tgt[0] - p[0]), -(tgt[2] - p[2]));
      let dl = want - yaw; while (dl > Math.PI) dl -= 2 * Math.PI; while (dl < -Math.PI) dl += 2 * Math.PI;
      const turn = Math.max(-1, Math.min(1, -dl * 2.5));
      await stickRaw(turn, s.snout.k < 0.5 ? 0 : -(Math.abs(dl) < 0.5 ? 1 : 0.15));
      await frames(page, 1);
    }
    await th.release();
    return { bright0: b0, bright1: s.ribbons[name].max, point: s.snout.point };
  }
  async function waitFor(pred, max = 200) { for (let i = 0; i < max; i++) { s = await q(page, 'state'); if (pred(s)) return s; await frames(page, 2); } throw new Error('waitFor timed out ' + JSON.stringify(s.snout)); }

  // 1. the sausage: hold Sniff right at the start, follow the gold wavy ribbon
  await frames(page, 4);
  s = await q(page, 'state');
  await sniffDown();
  s = await waitFor(s => s.snout.k >= 1, 60);
  const f1 = await follow('food');
  await sniffUp();
  log('food ribbon followed', JSON.stringify(f1), 't', s.t);
  assert(f1.point === 'food', 'the dog points at the washing basket');
  s = await waitFor(s => s.snout.k <= 0 && s.snout.verb === 'Nudge', 60);
  await tapMain();
  s = await waitFor(s => s.tipped.basket && s.items.sausage.revealed, 60);
  for (let i = 0; i < 40 && s.dog.target !== 'sausage'; i++) { await th.stick(s, [L.basket[0] - s.dog.pos[0], L.basket[2] - s.dog.pos[2]], 0.4); await frames(page, 1); s = await q(page, 'state'); }
  await th.release(); await frames(page, 2);
  await tapMain();
  s = await waitFor(s => s.finds.sausage && s.items.sausage.state === 'eaten', 60);
  assert(s.finds.sausage, 'find 1: the sausage under the basket, eaten at t=' + s.t);

  // 2. the bone: go to the old end of the turquoise dashes, sniff, follow, dig
  const bp = L.ribbons.buried.pts, btail = bp[bp.length - 1];
  await drive([btail[0], 0, btail[2]], 0.4, 300, 'buried tail');
  await sniffDown();
  s = await waitFor(s => s.snout.k >= 1, 60);
  const f2 = await follow('buried');
  await sniffUp();
  log('buried ribbon followed', JSON.stringify(f2), 't', s.t);
  assert(f2.point === 'buried', 'the dog points at the flower bed');
  s = await waitFor(s => s.snout.k <= 0 && s.snout.verb === 'Dig', 60);
  await tapMain();
  s = await waitFor(s => s.finds.bone, 60);
  assert(s.finds.bone && s.digs.length === 1, 'find 2: the bone, first dig, at t=' + s.t);

  // 3. the glove: run to the bench, sniff the glove, carry it along the dots to the gate
  const gl = L.glove;
  await drive([gl[0] + 1.6, 0, gl[2] + 0.1], 0.4, 400, 'near the glove');
  await sniffDown();
  s = await waitFor(s => s.snout.k >= 1, 60);
  const f3 = await follow('person', 120);
  await sniffUp();
  log('person trail', JSON.stringify(f3), 't', s.t);
  assert(f3.point === 'person', 'the dog points at the glove');
  s = await waitFor(s => s.snout.k <= 0, 60);
  for (let i = 0; i < 40 && s.dog.target !== 'glove'; i++) { await th.stick(s, [gl[0] - s.dog.pos[0], gl[2] - s.dog.pos[2]], 0.4); await frames(page, 1); s = await q(page, 'state'); }
  await th.release(); await frames(page, 2);
  await tapMain();
  s = await waitFor(s => s.dog.carrying === 'glove', 30);
  assert(s.ribbons.person.vis > 0.3, 'the dotted trail stays in sight while the glove is carried');
  const gt = L.gate;
  await drive([gt[0] - 0.8, 0, gt[2]], 0.3, 500, 'the gate');
  for (let i = 0; i < 12; i++) { s = await q(page, 'state'); await th.stick(s, [1, 0], 0.3); await frames(page, 1); }
  await th.release(); await frames(page, 3);
  s = await waitFor(s => s.snout.verb === 'Give', 20);
  await tapMain();
  s = await waitFor(s => s.say !== '', 80);
  log('the owner says:', s.say, 't', s.t);
  s = await waitFor(s => s.ended, 120);
  assert(s.finds.sausage && s.finds.bone && s.finds.glove && s.ended, 'all three found, the scene ends at t=' + s.t);
  log(JSON.stringify({ game_s: s.t, wall_s: ((Date.now() - wall0) / 1000).toFixed(0), sniff_holds: sniffHolds, taps, points: s.snout.points, enters: s.snout.enters }));
} finally { await browser.close(); }
