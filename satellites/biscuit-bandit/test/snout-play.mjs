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
const T0 = Date.now();
const log = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(0) + 's', ...a);
try {
  const { page, firstFrameMs } = await open(browser, { width: W, height: H, touch: true }, 'catchup=' + (process.argv[3] || '16'));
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
      // slow down well before the point: one slow frame here is up to a quarter second of game
      if (i % 25 === 0) log('  drive', label, JSON.stringify({ pos: s.dog.pos, dist: +dist.toFixed(2), speed: s.dog.speed, t: s.t }));
      await th.stick(s, d, dist < 2.0 ? Math.max(0.3, dist / 2.0) : 1);
      await frames(page, 1);
    }
    throw new Error('drive timed out: ' + label + ' at ' + JSON.stringify(s.dog.pos));
  }
  // first person: walk a ribbon to its source until the dog points
  async function follow(name, max = 220, toEnd = false) {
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
      const tgt = toEnd ? (bi >= pts.length - 3 ? src : pts[Math.min(bi + 3, pts.length - 1)]) : (bi <= 2 ? src : pts[Math.max(bi - 3, 0)]);
      const want = Math.atan2(-(tgt[0] - p[0]), -(tgt[2] - p[2]));
      let dl = want - yaw; while (dl > Math.PI) dl -= 2 * Math.PI; while (dl < -Math.PI) dl += 2 * Math.PI;
      const turn = Math.max(-1, Math.min(1, -dl * 2.5));
      await stickRaw(turn, s.snout.k < 0.5 ? 0 : -(Math.abs(dl) < 0.5 ? 1 : 0.15));
      await frames(page, 1);
    }
    await th.release();
    return { bright0: b0, bright1: s.ribbons[name].max, point: s.snout.point };
  }
  // step toward a thing, slowly, until the main button offers the wanted word
  async function approach(xz, verb, max = 40) {
    for (let i = 0; i < max; i++) {
      s = await q(page, 'state');
      if (s.snout.verb === verb && s.snout.k <= 0) { await th.release(); await frames(page, 2); return s; }
      if (s.snout.k > 0) { await frames(page, 2); continue; }
      await th.stick(s, [xz[0] - s.dog.pos[0], xz[1] - s.dog.pos[2]], 0.3); await frames(page, 1);
    }
    await th.release();
    throw new Error('approach ' + verb + ' failed at ' + JSON.stringify({ pos: s.dog.pos, yaw: s.dog.yaw, verb: s.snout.verb, target: s.dog.target, point: s.snout.point }));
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
  for (let tries = 0; tries < 3 && !s.tipped.basket; tries++) {
    s = await approach([L.basket[0], L.basket[2]], 'Nudge');
    log('tap Nudge', JSON.stringify({ pos: s.dog.pos, yaw: s.dog.yaw, verb: s.snout.verb, target: s.dog.target, busy: s.snout.busy }));
    await tapMain();
    for (let i = 0; i < 12 && !s.tipped.basket; i++) { await frames(page, 2); s = await q(page, 'state'); }
  }
  s = await waitFor(s => s.tipped.basket && s.items.sausage.revealed, 60);
  for (let tries = 0; tries < 4 && !s.finds.sausage; tries++) {
    const sp = s.items.sausage.pos;
    for (let i = 0; i < 40 && s.dog.target !== 'sausage'; i++) {
      if (i % 6 === 0) log('to the sausage', JSON.stringify({ pos: s.dog.pos, yaw: s.dog.yaw, sausage: sp, target: s.dog.target, mouth: s.dog.mouth }));
      await th.stick(s, [sp[0] - s.dog.pos[0], sp[2] - s.dog.pos[2]], 0.28); await frames(page, 1); s = await q(page, 'state');
    }
    await th.release(); await frames(page, 2);
    await tapMain();
    for (let i = 0; i < 10 && !s.finds.sausage; i++) { await frames(page, 2); s = await q(page, 'state'); }
  }
  s = await waitFor(s => s.finds.sausage && s.items.sausage.state === 'eaten', 60);
  assert(s.finds.sausage, 'find 1: the sausage under the basket, eaten at t=' + s.t);

  // 2. the bone: go to the old end of the turquoise dashes, sniff, follow, dig
  const bp = L.ribbons.buried.pts, btail = bp[bp.length - 1];
  await drive([L.basket[0] - 0.2, 0, L.basket[2] + 1.0], 0.45, 200, 'round the tipped basket');
  log('round the basket, t', s.t);
  await drive([btail[0], 0, btail[2]], 0.5, 300, 'buried tail');
  log('at the old end of the dashes, t', s.t);
  await sniffDown();
  s = await waitFor(s => s.snout.k >= 1, 60);
  const f2 = await follow('buried');
  await sniffUp();
  log('buried ribbon followed', JSON.stringify(f2), 't', s.t);
  assert(f2.point === 'buried', 'the dog points at the flower bed');
  for (let tries = 0; tries < 3 && !s.finds.bone; tries++) {
    s = await approach([L.bone[0], L.bone[2]], 'Dig');
    log('tap Dig', JSON.stringify({ pos: s.dog.pos, verb: s.snout.verb, digs: s.digs.length }));
    await tapMain();
    for (let i = 0; i < 12 && !s.finds.bone; i++) { await frames(page, 2); s = await q(page, 'state'); }
  }
  s = await waitFor(s => s.finds.bone, 60);
  assert(s.finds.bone, 'find 2: the bone, in ' + s.digs.length + ' dig(s), at t=' + s.t);

  // 3. the glove: run to the bench, sniff the glove, carry it along the dots to the gate
  const gl = L.glove;
  await drive([gl[0] + 1.25, 0, gl[2] + 0.1], 0.4, 400, 'near the glove');
  log('near the glove, t', s.t);
  await sniffDown();
  s = await waitFor(s => s.snout.k >= 1, 60);
  const f3 = await follow('person', 120, true);
  await sniffUp();
  log('person trail', JSON.stringify(f3), 't', s.t);
  assert(f3.point === 'person', 'the dog points at the glove');
  s = await waitFor(s => s.snout.k <= 0, 60);
  for (let tries = 0; tries < 4 && s.dog.carrying !== 'glove'; tries++) {
    for (let i = 0; i < 60 && s.dog.target !== 'glove'; i++) {
      const d = [gl[0] - s.dog.pos[0], gl[2] - s.dog.pos[2]];
      if (i % 4 === 0) log('to the glove', JSON.stringify({ pos: s.dog.pos, yaw: s.dog.yaw, d: Math.hypot(...d).toFixed(2), target: s.dog.target, mouth: s.dog.mouth, point: s.snout.point, hold: s.snout.point_hold }));
      await th.stick(s, d, 0.3); await frames(page, 1); s = await q(page, 'state');
    }
    await th.release(); await frames(page, 2);
    s = await q(page, 'state');
    log('tap grab with target', s.dog.target, 'verb', s.snout.verb);
    await tapMain();
    for (let i = 0; i < 8 && s.dog.carrying !== 'glove'; i++) { await frames(page, 2); s = await q(page, 'state'); }
  }
  s = await waitFor(s => s.dog.carrying === 'glove', 30);
  assert(s.ribbons.person.vis > 0.3, 'the dotted trail stays in sight while the glove is carried');
  const gt = L.gate;
  await drive([gt[0] - 0.8, 0, gt[2]], 0.4, 500, 'the gate');
  log('at the gate, t', s.t);
  // face the gate: nudge toward its middle until the nose points at it, then let go
  for (let i = 0; i < 20; i++) {
    s = await q(page, 'state');
    if (Math.abs(s.dog.yaw + Math.PI / 2) < 0.35 || s.snout.verb === 'Give') break;
    await th.stick(s, [gt[0] - s.dog.pos[0], gt[2] - s.dog.pos[2]], 0.25); await frames(page, 1);
  }
  await th.release(); await frames(page, 3);
  s = await q(page, 'state');
  log('at the gate:', JSON.stringify({ pos: s.dog.pos, yaw: s.dog.yaw, mouth: s.dog.mouth, carrying: s.dog.carrying, verb: s.snout.verb }));
  s = await approach([gt[0], gt[2]], 'Give');
  await tapMain();
  s = await waitFor(s => s.say !== '', 80);
  log('the owner says:', s.say, 't', s.t);
  s = await waitFor(s => s.ended, 120);
  assert(s.finds.sausage && s.finds.bone && s.finds.glove && s.ended, 'all three found, the scene ends at t=' + s.t);
  log(JSON.stringify({ game_s: s.t, wall_s: ((Date.now() - wall0) / 1000).toFixed(0), sniff_holds: sniffHolds, taps, points: s.snout.points, enters: s.snout.enters }));
} finally { await browser.close(); }
