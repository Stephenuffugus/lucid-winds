// Touch (ENGINEERING 6). Pointer events only. Tap versus drag comes from the events' own positions, never frames.
// M5: two ways to throw. A DRAG from the sack, a shelf Thing or the lamp (the aim puck 56 px above the thumb), as before; or a
// TAP on one of them, which puts it IN HAND, and then a touch down on the table (or the model house) aims at the square under
// the finger and lifting throws. Both ways end in the same release: the lift rule (a resting finger that rolls as it leaves the
// glass throws at the square it rested on) and the same command path.
import { tableCellF, snapCell, windowXY, tableXY, depthScale } from '../view/project.js';
import { U } from '../sim/fixed.js';
export const PUCK = 56, SLOP = 8, LAMP_COL = 1, FINGER_COL = 2, GLASS_COL = 3, BREATH_COL = 4, CLOCK_COL = 5, JAR_COL = 6; // M6a: the finger token in the tool row's column 2; M6b: the glass in column 3; night five: the breath in column 4
const TOOL = (s) => s === 'lamp' || s === 'finger' || s === 'glass' || s === 'breath' || s === 'clock'; // a token, not a Thing: no roof, no puck Thing
// night six: the clock in the tool row's column 5 and the jar in column 6 (handoff 2: sack, five tools, jar). A Bent shelf's eighth
// slot hung in column 5 until then; from night six it hangs below the tool row, at the left of the bottom strip under the sack (NOTES).
export const eighthInStrip = (S) => S.night >= 6;
const inTool = (L, x, y, col) => y >= L.toolY && y < L.toolY + L.tray && Math.floor(x / L.cw) === col;
export const LIFT_WIN = 120, LIFT_REST = 12, LIFT_BACK = 80, CHANGE_WIN = 150, HOLD_MS = 8000;

// The lift rule (part 1), pure so node can prove it. `hist`: the aim points {t, x, y, cell, roof} in order, the last one at the
// release. If the finger travelled less than LIFT_REST px over the last LIFT_WIN ms it was resting: the choice made LIFT_BACK ms
// before the release wins. Otherwise the last point does.
export function liftPick(hist) {
  const n = hist.length;
  if (!n) return null;
  const end = hist[n - 1], t0 = end.t - LIFT_WIN;
  let i0 = n - 1;
  while (i0 > 0 && hist[i0 - 1].t >= t0) i0--;
  const from = i0 > 0 ? i0 - 1 : i0; // the point the finger stood on when the window opened
  let travel = 0;
  for (let i = from + 1; i < n; i++) travel += Math.hypot(hist[i].x - hist[i - 1].x, hist[i].y - hist[i - 1].y);
  if (travel >= LIFT_REST) return { cell: end.cell, roof: end.roof, rested: false, travel };
  let k = n - 1;
  while (k > 0 && hist[k].t > end.t - LIFT_BACK) k--;
  return { cell: hist[k].cell, roof: hist[k].roof, rested: true, travel };
}
// Night five: the breath's direction, from the drag itself (pure, so node can prove it). The gust starts at the square chosen at the
// lift and blows the way the finger was last moving across the table: from the last square before it that differs (the dominant
// axis; a tie goes to the rows). A finger that never crossed a square: toward the house (0). Directions as the rules' DIRS: 0 toward
// the house (row - 1), 1 away (row + 1), 2 left, 3 right. On the table row 0 is at the top, so a drag up the table blows at the house.
export function gustDirOf(hist, cell) {
  if (cell < 0) return 0;
  // from the last time the finger stood on the chosen square (a lift that rolled on past it does not turn the gust round)
  let last = hist.length - 1;
  while (last >= 0 && hist[last].cell !== cell) last--;
  if (last < 0) last = hist.length - 1;
  for (let i = last; i >= 0; i--) {
    const c = hist[i].cell;
    if (c < 0 || c === cell) continue;
    const dc = cell % 7 - c % 7, dr = Math.trunc(cell / 7) - Math.trunc(c / 7);
    if (Math.abs(dr) >= Math.abs(dc)) return dr < 0 ? 0 : 1;
    return dc < 0 ? 2 : 3;
  }
  return 0;
}
// did the square change in the last CHANGE_WIN ms before the release (for the diary)
export function changedAtEnd(hist) {
  const n = hist.length; if (n < 2) return false;
  const end = hist[n - 1];
  for (let i = n - 2; i >= 0; i--) { if (hist[i].cell !== end.cell || hist[i].roof !== end.roof) return true; if (hist[i].t < end.t - CHANGE_WIN) break; }
  return false;
}

// Snap with memory, as it is, with one guard (M5): the memory may only hold a NEIGHBOUR of the square under the point. On a fast
// drag the few sampled points often fall in a row's outer quarter, and the bare memory then kept a square passed far back on the
// path (the robot finger at 360x640: meant square 9, thrown at 49).
export function snapNear(prev, f) {
  const c = snapCell(prev, f);
  if (!f || c < 0 || c === prev && prev >= 0 && Math.max(Math.abs(prev % 7 - Math.floor(f[0])), Math.abs(Math.trunc(prev / 7) - Math.floor(f[1]))) > 1) return snapCell(-1, f);
  return c;
}
export function attachPointer(canvas, api) {
  // `held`: what is in hand ('sack', 'lamp' or {id} of a shelf Thing, followed by its id round a Bent shelf); `way`: 'drag' or 'tap'
  const D = { active: false, down: null, from: null, thing: null, px: 0, py: 0, puckX: 0, puckY: 0, cell: -1, roof: false, foot: [],
    way: null, held: null, heldAt: 0, hist: [], aimT0: 0 };
  const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const inRect = (r, x, y) => r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

  function sourceAt(L, S, x, y) {
    if (y >= L.toolY && y < L.toolY + L.tray && x < L.cw) return 'sack';
    // the lamp token (night two on) in the tool row's column 1
    if (S.night >= 2 && y >= L.toolY && y < L.toolY + L.tray && Math.floor(x / L.cw) === LAMP_COL) return 'lamp';
    if (S.night >= 3 && y >= L.toolY && y < L.toolY + L.tray && Math.floor(x / L.cw) === FINGER_COL) return 'finger';
    if (S.night >= 4 && y >= L.toolY && y < L.toolY + L.tray && Math.floor(x / L.cw) === GLASS_COL) return 'glass';
    if (S.night >= 5 && y >= L.toolY && y < L.toolY + L.tray && Math.floor(x / L.cw) === BREATH_COL) return 'breath';
    if (S.night >= 6 && inTool(L, x, y, CLOCK_COL)) return 'clock';
    if (S.night >= 6 && inTool(L, x, y, JAR_COL)) return 'jar'; // full or empty: an empty jar only shows its panel
    if (S.shelf.length > 7 && eighthInStrip(S) && y >= L.footY - 2 && Math.floor(x / L.cw) === 0) return S.shelf[7] ? 7 : null;
    if (y >= L.shelfY && y < L.shelfY + L.tray) { const i = Math.floor(x / L.cw); if (i >= 0 && i < 7 && S.shelf[i]) return i; }
    // a Bent shelf's eighth slot hangs in the tool row's column 5
    if (S.shelf.length > 7 && !eighthInStrip(S) && y >= L.toolY && y < L.toolY + L.tray && Math.floor(x / L.cw) === 5 && S.shelf[7]) return 7;
    return null;
  }
  // what is in hand, as a command's `from` (a shelf Thing's slot today), or null if it has gone (taken by a guest, thrown)
  function heldFrom(S) {
    const h = D.held;
    if (h === null) return null;
    if (h === 'sack' || TOOL(h)) return h;
    if (h === 'jar') return S.jar ? 'jar' : null; // night six: the kept Thing, until it is thrown
    const i = S.shelf.indexOf(h.id);
    return i >= 0 ? i : null;
  }
  function putBack(why) { if (D.held === null) return; D.held = null; api.putBack && api.putBack(why); }
  function take(src, S, t) {
    D.held = src === 'sack' || src === 'jar' || TOOL(src) ? src : { id: S.shelf[src] };
    D.heldAt = t;
    api.inHand && api.inHand();
  }
  // the house's band is widened to 48 px for the drag's puck (as before); by tap the table wins where the two overlap, so a
  // finger on row 0 of column 3 throws at that square and never at the roof
  function onHouse(L, x, y, tap) {
    const h = L.house, hy0 = Math.min(h.y, L.sy - 24), hy1 = tap ? L.tableTop : Math.max(h.y + h.h, L.sy + 24);
    return x >= h.x && x < h.x + h.w && y >= hy0 && y < hy1;
  }
  // aim from a point: by drag the puck sits PUCK px above the thumb; by tap the target is right under the finger
  function aim(L, x, y, t) {
    D.px = x; D.py = y; D.puckX = x; D.puckY = D.way === 'tap' ? y : y - PUCK;
    D.roof = !TOOL(D.from) && onHouse(L, D.puckX, D.puckY, D.way === 'tap');
    D.cell = D.roof ? -1 : snapNear(D.cell, tableCellF(L, D.puckX, D.puckY));
    D.hist.push({ t, x, y, cell: D.cell, roof: D.roof });
    if (D.hist.length > 64) D.hist.splice(0, D.hist.length - 64);
    if (D.from === 'breath') D.dir = gustDirOf(D.hist, D.cell); // night five: the way the finger is moving
    // night six: a shelf Thing carried onto the jar (the finger itself over the jar's square) goes into the jar on release
    D.toJar = typeof D.from === 'number' && D.way === 'drag' && inTool(L, x, y, JAR_COL) && api.state().night >= 6 && !api.state().jar;
    if (D.toJar) { D.cell = -1; D.roof = false; D.hist[D.hist.length - 1].cell = -1; D.hist[D.hist.length - 1].roof = false; }
  }
  function startAim(L, S, from, way, x, y, t) {
    D.active = true; D.from = from; D.way = way; D.cell = -1; D.roof = false; D.hist = []; D.aimT0 = t; D.dir = 0;
    D.thing = from === 'sack' || TOOL(from) ? null : from === 'jar' ? S.things[S.jar] : S.things[S.shelf[from]];
    api.setDragging(true);
    aim(L, x, y, t);
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (D.down) return;
    const [x, y] = local(e), L = api.layout(), S = api.state();
    D.down = { id: e.pointerId, x, y, t: e.timeStamp };
    if (D.held !== null) D.heldAt = e.timeStamp;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    e.preventDefault();
    if (api.paused && api.paused()) return;
    if (inRect(api.pauseRect && api.pauseRect(), x, y)) { D.down.pause = true; return; }
    // in hand: a touch down on the table (or the house, not for the lamp) starts aiming at once
    const from = heldFrom(S);
    if (D.held !== null && from === null) putBack('gone');
    if (from !== null && !S.over) {
      if (api.panelOpen()) api.closePanel();
      if (tableCellF(L, x, y) || (!TOOL(from) && onHouse(L, x, y, true))) startAim(L, S, from, 'tap', x, y, e.timeStamp);
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!D.down || e.pointerId !== D.down.id || D.down.pause) return;
    const [x, y] = local(e), L = api.layout(), S = api.state();
    if (api.paused && api.paused()) return;
    if (!D.active) {
      if (Math.hypot(x - D.down.x, y - D.down.y) < SLOP) return;
      const src = sourceAt(L, S, D.down.x, D.down.y);
      if (src === null || (src === 'jar' && !S.jar)) return; // an empty jar has nothing to carry
      if (api.panelOpen()) api.closePanel();
      // a drag from a source puts back whatever was in hand and carries this one instead (not counted as put back when it is
      // the same source: that is the same intent, carried another way)
      const same = D.held !== null && (src === D.held || (typeof src === 'number' && D.held.id === S.shelf[src]));
      putBack(same ? 'same' : 'drag');
      startAim(L, S, src, 'drag', x, y, e.timeStamp);
      e.preventDefault();
      return;
    }
    aim(L, x, y, e.timeStamp);
    e.preventDefault();
  });
  function end(e, cancelled) {
    if (!D.down || e.pointerId !== D.down.id) return;
    const [x, y] = local(e);
    const L = api.layout(), S = api.state();
    if (D.down.pause) {
      if (!cancelled && inRect(api.pauseRect(), x, y)) api.pause();
    } else if (D.active) {
      aim(L, x, y, e.timeStamp);
      const pick = liftPick(D.hist);
      const changed = changedAtEnd(D.hist);
      D.lastLift = pick && { rested: pick.rested, travel: Math.round(pick.travel * 10) / 10, last: D.hist[D.hist.length - 1].cell, chosen: pick.cell, way: D.way };
      let cmd = null;
      if (!cancelled && D.toJar) cmd = { k: 'jar', from: D.from }; // night six
      else if (!cancelled && pick) {
        if (D.from === 'clock') { if (pick.cell >= 0) cmd = { k: 'clock', row: Math.trunc(pick.cell / 7) }; } // night six: the row of the square
        else if (D.from === 'lamp') { if (pick.cell >= 0) cmd = { k: 'lamp', cell: pick.cell }; }
        else if (D.from === 'finger') { if (pick.cell >= 0) cmd = { k: 'press', cell: pick.cell }; }
        else if (D.from === 'glass') { if (pick.cell >= 0) cmd = { k: 'pour', cell: pick.cell }; } // M6b: put back after a pour
        else if (D.from === 'breath') { if (pick.cell >= 0) cmd = { k: 'gust', cell: pick.cell, dir: gustDirOf(D.hist, pick.cell) }; } // night five: put back after a gust
        else if (pick.roof) cmd = { k: 'throw', from: D.from, roof: true };
        else if (pick.cell >= 0) cmd = { k: 'throw', from: D.from, cell: pick.cell };
      }
      const way = D.way, from = D.from;
      if (cmd) {
        const okd = api.command(cmd, { way, aimMs: e.timeStamp - D.aimT0, changed, rested: pick.rested });
        if (!okd) api.refuse(from);
        // after a throw by tap: a shelf Thing has left its slot and the lamp is put back; THE SACK AND THE FINGER STAY IN HAND
        if (way === 'tap' && okd && from !== 'sack' && from !== 'finger') { D.held = null; api.inHand && api.inHand(); }
        D.lastCmd = cmd;
      }
      // by tap, a lift off the table throws nothing and keeps it in hand
      D.heldAt = e.timeStamp;
      D.active = false; api.setDragging(false);
    } else if (!cancelled && Math.hypot(x - D.down.x, y - D.down.y) < SLOP && !(api.paused && api.paused())) tap(L, S, x, y, e.timeStamp);
    D.down = null; D.from = null; D.thing = null; D.cell = -1; D.roof = false; D.way = null; D.hist = []; D.toJar = false;
  }
  canvas.addEventListener('pointerup', (e) => end(e, false));
  canvas.addEventListener('pointercancel', (e) => end(e, true));

  function tap(L, S, x, y, t) {
    const src = sourceAt(L, S, x, y);
    // a Spare Room's tell is running: a tap on a shelf Thing changes its mind, before anything else
    if (src !== null && src !== 'sack' && !TOOL(src) && api.command({ k: 'point', slot: src })) return;
    // night six: a shelf Thing in hand, a tap on the empty jar: it goes in
    if (src === 'jar' && typeof D.held === 'object' && D.held !== null && !S.jar && S.night >= 6) { const from = heldFrom(S); putBack('gone'); if (from !== null && api.command({ k: 'jar', from })) return; }
    if (src === 'jar' && !S.jar) { if (D.held !== null) putBack('elsewhere'); else if (api.panelOpen()) { api.closePanel(); return; } inspectSource(S, src); return; }
    if (D.held !== null) {
      const same = src !== null && (src === D.held || (typeof src === 'number' && D.held.id === S.shelf[src]));
      if (same) { putBack('again'); inspectSource(S, src); return; } // tap again: its panel, and it goes back
      putBack('elsewhere');
      if (src !== null && !S.over) { take(src, S, t); return; } // another source: that one comes into hand instead
    } else if (api.panelOpen()) { api.closePanel(); return; }
    else if (src !== null && !S.over) { take(src, S, t); return; }
    // a knocking guest: tapping it lets that one in (opening the latch if it is shut)
    if (y < L.sy) { const g = nearestMover(L, S, x, y, 'window', 0); if (g && g.guest) { if (!S.latchOpen) api.command({ k: 'latch', open: true }); api.command({ k: 'admit', id: g.thing }); return; } }
    // the latch: the sill band, widened to 48 px
    if (Math.abs(y - L.sy) <= 24) { api.command({ k: 'latch', open: !S.latchOpen }); return; }
    if (src !== null) { inspectSource(S, src); return; }
    if (y >= L.shelfY && y < L.shelfY + L.tray && S.tools.shelf.sat.length) { api.inspect({ visitor: S.tools.shelf.sat[0] }); return; }
    const where = y < L.sy ? 'window' : 'table';
    // the 3D window has its own camera: ask it what stands under the finger (the flat window's sums do not fit its picture)
    const p3 = where === 'window' && api.pick3d ? api.pick3d(x, y, Math.max(26, L.cw * 0.6)) : undefined;
    const hit = p3 !== undefined ? p3 : nearestMover(L, S, x, y, where, Math.max(24, L.cw * 0.6));
    if (hit) api.inspect(hit);
  }
  function inspectSource(S, src) {
    if (src === 'sack') api.inspect({ sack: true });
    else if (src === 'lamp') api.inspect({ lamp: true });
    else if (src === 'finger') api.inspect({ finger: true });
    else if (src === 'glass') api.inspect({ glass: true });
    else if (src === 'breath') api.inspect({ breath: true });
    else if (src === 'clock') api.inspect({ clock: true });
    else if (src === 'jar') api.inspect({ jar: true });
    else api.inspect({ thing: S.shelf[src] });
  }
  // called each frame: anything in hand goes back by itself after HOLD_MS with no touch, or when it has gone from the shelf
  D.expire = (now, S) => {
    if (D.held === null || D.active) return;
    if (heldFrom(S) === null || S.over || now - D.heldAt > HOLD_MS) putBack(now - D.heldAt > HOLD_MS ? 'time' : 'gone');
  };
  D.heldFrom = heldFrom;
  D.putBack = putBack;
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
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.state !== 'walk' && v.state !== 'husk') continue;
    // night seven: a walking Landlord is its whole row; it is under the finger in whichever column was tapped
    const vx = v.kind === 'landlord' && v.state === 'walk' ? Math.max(0, Math.min(6, Math.floor(x / L.cw))) * U + U / 2 : v.x;
    consider(vx, v.z, { visitor: vid }, L.cw * 1.2);
  }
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
