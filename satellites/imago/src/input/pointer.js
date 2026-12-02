// Touch (ENGINEERING 6). Pointer events only. Tap versus drag comes from the events' own positions, never frames.
import { tableCellF, snapCell, windowXY, tableXY, depthScale } from '../view/project.js';
import { U } from '../sim/fixed.js';
export const PUCK = 56, SLOP = 8, LAMP_COL = 1;

export function attachPointer(canvas, api) {
  const D = { active: false, down: null, from: null, thing: null, px: 0, py: 0, puckX: 0, puckY: 0, cell: -1, roof: false };
  const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  function sourceAt(L, S, x, y) {
    if (y >= L.toolY && y < L.toolY + L.tray && x < L.cw) return 'sack';
    // the lamp token (night two on) in the tool row's column 1
    if (S.night >= 2 && y >= L.toolY && y < L.toolY + L.tray && Math.floor(x / L.cw) === LAMP_COL) return 'lamp';
    if (y >= L.shelfY && y < L.shelfY + L.tray) { const i = Math.floor(x / L.cw); if (i >= 0 && i < 7 && S.shelf[i]) return i; }
    // a Bent shelf's eighth slot hangs in the tool row's column 5
    if (S.shelf.length > 7 && y >= L.toolY && y < L.toolY + L.tray && Math.floor(x / L.cw) === 5 && S.shelf[7]) return 7;
    return null;
  }
  function aim(L, x, y) {
    D.px = x; D.py = y; D.puckX = x; D.puckY = y - PUCK;
    const h = L.house, hy0 = Math.min(h.y, L.sy - 24), hy1 = Math.max(h.y + h.h, L.sy + 24);
    D.roof = D.from !== 'lamp' && D.puckX >= h.x && D.puckX < h.x + h.w && D.puckY >= hy0 && D.puckY < hy1;
    D.cell = D.roof ? -1 : snapCell(D.cell, tableCellF(L, D.puckX, D.puckY));
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (D.down) return;
    const [x, y] = local(e);
    D.down = { id: e.pointerId, x, y, t: e.timeStamp };
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!D.down || e.pointerId !== D.down.id) return;
    const [x, y] = local(e), L = api.layout(), S = api.state();
    if (!D.active) {
      if (Math.hypot(x - D.down.x, y - D.down.y) < SLOP) return;
      if (api.panelOpen()) api.closePanel();
      const src = sourceAt(L, S, D.down.x, D.down.y);
      if (src === null) return;
      D.active = true; D.from = src; D.cell = -1;
      D.thing = src === 'sack' || src === 'lamp' ? null : S.things[S.shelf[src]];
      api.setDragging(true);
    }
    aim(L, x, y);
    e.preventDefault();
  });
  function end(e, cancelled) {
    if (!D.down || e.pointerId !== D.down.id) return;
    const [x, y] = local(e);
    const L = api.layout(), S = api.state();
    if (D.active) {
      aim(L, x, y);
      let cmd = null;
      if (D.from === 'lamp') { if (!cancelled && D.cell >= 0) cmd = { k: 'lamp', cell: D.cell }; }
      else if (!cancelled && D.roof) cmd = { k: 'throw', from: D.from, roof: true };
      else if (!cancelled && D.cell >= 0) cmd = { k: 'throw', from: D.from, cell: D.cell };
      if (cmd && !api.command(cmd)) api.refuse(D.from);
      D.active = false; api.setDragging(false);
    } else if (!cancelled && Math.hypot(x - D.down.x, y - D.down.y) < SLOP) tap(L, S, x, y);
    D.down = null; D.from = null; D.thing = null; D.cell = -1; D.roof = false;
  }
  canvas.addEventListener('pointerup', (e) => end(e, false));
  canvas.addEventListener('pointercancel', (e) => end(e, true));

  function tap(L, S, x, y) {
    if (api.panelOpen()) { api.closePanel(); return; }
    // a knocking guest: tapping it lets that one in (opening the latch if it is shut)
    if (y < L.sy) { const g = nearestMover(L, S, x, y, 'window', 0); if (g && g.guest) { if (!S.latchOpen) api.command({ k: 'latch', open: true }); api.command({ k: 'admit', id: g.thing }); return; } }
    // the latch: the sill band, widened to 48 px
    if (Math.abs(y - L.sy) <= 24) { api.command({ k: 'latch', open: !S.latchOpen }); return; }
    const src = sourceAt(L, S, x, y);
    if (src === 'sack') { api.inspect({ sack: true }); return; }
    if (src === 'lamp') { api.inspect({ lamp: true }); return; }
    // a Spare Room's tell is running: a tap on a shelf Thing changes its mind
    if (src !== null && src !== 'sack' && api.command({ k: 'point', slot: src })) return;
    if (src !== null) { api.inspect({ thing: S.shelf[src] }); return; }
    if (y >= L.shelfY && y < L.shelfY + L.tray && S.tools.shelf.sat.length) { api.inspect({ visitor: S.tools.shelf.sat[0] }); return; }
    const where = y < L.sy ? 'window' : 'table';
    const hit = nearestMover(L, S, x, y, where, Math.max(24, L.cw * 0.6));
    if (hit) api.inspect(hit);
  }
  return D;
}
// what was tapped: the nearest drawn Thing, visitor or guest to the point
export function nearestMover(L, S, x, y, where, radius) {
  let best = null, bd = radius;
  const consider = (wx, wz, obj, lift) => {
    const [px, py] = where === 'window' ? windowXY(L, wx, Math.min(wz, 8 * U)) : tableXY(L, wx, Math.min(wz, 8 * U - 1));
    const cy = where === 'window' ? py - lift * depthScale(wz) : py;
    const d = Math.hypot(px - x, cy - y);
    if (d < bd) { bd = d; best = obj; }
  };
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (t.owner.k !== 'world') continue;
    let wx = t.x, wz = t.z;
    if (t.fix) { const c = t.fix.cells[Math.trunc(t.fix.cells.length / 2)]; wx = (c % 7) * U + U / 2; wz = Math.trunc(c / 7) * U + U / 2; }
    consider(wx, wz, { thing: id }, L.cw * 0.25);
  }
  for (const vid of S.visitorIds) { const v = S.visitors[vid]; if (v.state === 'walk' || v.state === 'husk') consider(v.x, v.z, { visitor: vid }, L.cw * 1.2); }
  if (where === 'window') {
    const order = [3, 2, 4];
    for (let i = 0; i < Math.min(3, S.guests.length); i++) {
      const gx = (order[i] + 0.5) * L.cw, gy = L.sy - L.sill / 2 - L.cw * 0.5;
      const d = Math.hypot(gx - x, gy - y);
      if (d < Math.max(bd, 30)) { bd = d; best = { thing: S.guests[i], guest: true }; }
    }
  }
  return best;
}
