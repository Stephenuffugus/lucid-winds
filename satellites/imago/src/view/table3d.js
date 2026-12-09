// The table in the new look (docs/ART.md): a dark wooden board inlaid with the plain's seven by eight, and the pieces as small lit
// pictures of the very forms the window draws (view3d bakes each one once). The room is lit by its own lamp, so the table never
// goes blue with the night outside. Used only while the 3D window is on; the flat paper table stays as the fallback.
import { U } from '../sim/fixed.js';
import { tableXY, cellRect } from './project.js';
import { becomeP, wobbleOf } from './anim.js';

let skin = null, skinKey = '';
// a small fixed dice, so the grain is the same every time
function dice(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

function makeSkin(L, k) {
  const W = Math.max(2, Math.round(L.W * k)), H = Math.max(2, Math.round(L.view * k));
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d'), r = dice(7);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4E3524'); g.addColorStop(1, '#38261A');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // the squares: every other one a shade apart, like veneer laid two ways
  const cw = W / 7, ch = H / 8;
  for (let row = 0; row < 8; row++) for (let col = 0; col < 7; col++) {
    c.fillStyle = (row + col) % 2 ? 'rgba(255,214,150,0.055)' : 'rgba(20,10,4,0.10)';
    c.fillRect(col * cw, row * ch, cw, ch);
  }
  // the grain: long thin strokes that wander a little
  for (let i = 0; i < 150; i++) {
    const y = r() * H, a = 0.03 + r() * 0.07, light = r() < 0.5;
    c.strokeStyle = light ? `rgba(255,210,150,${a})` : `rgba(15,8,4,${a * 1.4})`; c.lineWidth = (0.5 + r() * 1.2) * k;
    c.beginPath(); c.moveTo(0, y);
    let yy = y; for (let x = 0; x <= W; x += W / 6) { yy += (r() - 0.5) * 5 * k; c.lineTo(x, yy); }
    c.stroke();
  }
  // the lamp over the table: warm in the middle, falling away to the corners
  const rg = c.createRadialGradient(W * 0.42, H * 0.4, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
  rg.addColorStop(0, 'rgba(255,196,120,0.20)'); rg.addColorStop(0.55, 'rgba(255,190,110,0.04)'); rg.addColorStop(1, 'rgba(0,0,0,0.30)');
  c.fillStyle = rg; c.fillRect(0, 0, W, H);
  // the inlay: thin brass lines, each with its own shadow
  for (const [dx, col, lw] of [[1, 'rgba(10,5,2,0.45)', 1.2], [0, 'rgba(222,178,96,0.55)', 1.1]]) {
    c.strokeStyle = col; c.lineWidth = lw * k; c.beginPath();
    for (let i = 1; i < 7; i++) { c.moveTo(Math.round(i * cw) + dx * k, 0); c.lineTo(Math.round(i * cw) + dx * k, H); }
    for (let j = 1; j < 8; j++) { c.moveTo(0, Math.round(j * ch) + dx * k); c.lineTo(W, Math.round(j * ch) + dx * k); }
    c.stroke();
  }
  // a small brass stud where the lines cross
  c.fillStyle = 'rgba(236,196,112,0.75)';
  for (let i = 1; i < 7; i++) for (let j = 1; j < 8; j++) { c.beginPath(); c.arc(Math.round(i * cw), Math.round(j * ch), 1.5 * k, 0, 7); c.fill(); }
  return cv;
}

export function drawBoard(ctx, L) {
  const k = Math.min(3, ctx.getTransform().a || 1), key = L.W + 'x' + L.view + '@' + k;
  if (key !== skinKey) { skin = makeSkin(L, k); skinKey = key; }
  ctx.drawImage(skin, 0, L.tableTop, L.W, L.view);
}
export const LIT = 'rgba(255,214,130,0.26)'; // a lit square on the dark board

// one picture standing on a point of the board, with the small shadow the room's lamp gives it
function stand(ctx, m, x, y, k, alpha) {
  const w = m.w * k, h = m.h * k;
  ctx.save();
  ctx.globalAlpha = alpha * 0.42; ctx.fillStyle = '#0B0604';
  ctx.beginPath(); ctx.ellipse(x + w * 0.08, y + 1, Math.max(4, w * 0.44), Math.max(2, w * 0.15), 0, 0, 7); ctx.fill();
  ctx.globalAlpha = alpha; ctx.drawImage(m.img, x - m.ax * k, y - m.ay * k, w, h);
  ctx.restore();
}

// Night seven: how much of a Thing or a visitor stands on the door's square `dc` (1 its middle, 0 by three quarters of a square
// away, smooth between, so the door slides as a Walker comes and goes).
export function doorShare(dc, it) {
  if (it.k === 'v' ? it.v.state !== 'walk' || it.v.kind === 'landlord' : it.k !== 't') return 0;
  if (it.k === 't' && it.t.fix && it.t.fix.cells && it.t.fix.cells.length) return it.t.fix.cells.indexOf(dc) >= 0 ? 1 : 0;
  const far = Math.max(Math.abs(it.x / U - dc % 7 - 0.5), Math.abs(it.z / U - Math.trunc(dc / 7) - 0.5));
  return Math.max(0, Math.min(1, (0.75 - far) / 0.4));
}

// Everything that stands on the table. `items` is the scene's own list ({k:'t', t, x, z} and {k:'v', v, x, z});
// `flat` holds the old flat drawings, used for any piece whose picture is not made yet (a frame or two at most).
export function drawPieces(ctx, S, L, V, items, flat) {
  const win = V.win3d, per = L.cw / 8 * 1.06;                // css pixels to a metre on the table
  const foot = L.ch * 0.26;                                   // feet sit below the middle of the square, so the body fills it
  const list = [];
  for (const it of items) {
    if (it.k === 't') {
      const t = it.t;
      if (t.fix && t.fix.cells && t.fix.cells.length > 1) { for (const c of t.fix.cells) list.push({ k: 't', t, x: (c % 7) * U + U / 2, z: Math.trunc(c / 7) * U + U / 2, ord: 1 }); }
      else list.push({ k: 't', t, x: it.x, z: it.z, ord: 1 });
    } else if (it.k === 'v' && (it.v.state === 'walk' || it.v.state === 'husk')) list.push({ k: 'v', v: it.v, x: it.x, z: it.z, ord: it.v.state === 'husk' ? 0 : 2 });
  }
  // what lies on the ground as a form of its own (The Apology, Welcome Tongue, Coral): a piece too, under whatever stands on its square
  for (const id of S.thingIds) { const t = S.things[id]; if (t.owner.k === 'world' && t.fix && t.fix.layer === 'ter' && (t.fix.effect === 'hold' || t.fix.effect === 'fast' || t.fix.effect === 'coral')) for (const c of t.fix.cells) list.push({ k: 't', t, x: (c % 7) * U + U / 2, z: Math.trunc(c / 7) * U + U / 2, ord: -1 }); }
  // near rows first: a piece nearer the bottom of the table stands in front of the ones above it
  list.sort((a, b) => a.z - b.z || a.ord - b.ord);
  for (const it of list) {
    let [px, py] = tableXY(L, it.x, Math.min(it.z, 8 * U - U / 2)); py += foot;
    if (it.k === 't') {
      const t = it.t, m = win.mini(t), b = becomeP(V.anim, t.id, V.now);
      if (!m) { flat.thing(it, px, py - foot); continue; }
      const k = per / m.ppu * (win.small ? win.small(t) : 1), bob = t.mode === 'walk' ? Math.abs(Math.sin((t.x + t.z) / U * 7)) * 1.5 : 0;
      if (b) { const old = win.mini(b.old); if (old) stand(ctx, old, px, py, per / old.ppu, 1 - b.p); stand(ctx, m, px, py, k * (0.8 + 0.2 * b.p), b.p); }
      else stand(ctx, m, px, py - bob, k, 1);
    } else {
      const v = it.v, m = win.miniVisitor(v);
      if (!m) { flat.visitor(it, px, py - foot); continue; }
      if (v.kind === 'landlord') { px -= L.cw * 0.27 * (flat.aside || 0); py -= L.ch * 0.46; } // its door (night seven): at the back of its square, its light falling down the square, and to the side of what stands there
      const k = per / m.ppu * (v.kind === 'tide' ? 0.96 : 0.8), wob = wobbleOf(V.anim, v.id, V.now); // a Tide is three squares wide, as on the plain
      const dark = v.kind === 'moths' && v.state === 'walk' && !v.solid;
      // the square it stands on is ringed, because its head is a square and a half away
      ctx.save(); ctx.strokeStyle = dark ? 'rgba(242,229,199,0.45)' : 'rgba(242,229,199,0.6)'; ctx.lineWidth = 1.5; if (dark) ctx.setLineDash([3, 3]);
      if (v.state === 'walk' && v.kind !== 'tide') { ctx.beginPath(); ctx.ellipse(px, py, L.cw * 0.3, L.ch * 0.2, 0, 0, 7); ctx.stroke(); }
      ctx.restore();
      stand(ctx, m, px + Math.sin(wob * 20) * wob * 2, py, k, v.kind === 'tide' ? 0.66 : v.state === 'husk' && v.kind !== 'landlord' ? 0.8 : 1); // a Tide is water: the garden under it shows through
    }
  }
}
// a Thing waiting in a slot of the shelf: the same baked picture, fitted to the slot, standing on its floor.
// Returns false if its picture is not made yet (the caller then draws the flat form).
export function drawSlotPiece(ctx, win, t, cx, floorY, maxW, maxH) {
  const m = win.mini(t); if (!m) return false;
  const k = Math.min(maxW / m.w, maxH / m.h);
  stand(ctx, m, cx + (m.ax - m.w / 2) * k, floorY, k, 1);
  return true;
}
// the finger, tip down on a point: the token in the tool row, the press landing on a square, what rides the aim puck
export function drawFinger(ctx, win, x, tipY, width, alpha) {
  const m = win.miniOf('finger', { kind: 6 }); if (!m) return false;
  const k = width / m.w;
  ctx.save(); ctx.globalAlpha = alpha === undefined ? 1 : alpha; ctx.drawImage(m.img, x - m.ax * k, tipY - m.ay * k, m.w * k, m.h * k); ctx.restore();
  return true;
}
// one of the room's own things (the sack, the lamp, the glass, the model house), standing with its foot at (x, footY) and fitted
// inside a box. Returns false if its picture is not made yet (the caller then draws the flat one).
export function drawProp(ctx, win, sel, x, footY, maxW, maxH, a, bent, alpha) {
  if (!win || !win.prop) return false;
  const m = win.prop(sel, a, bent); if (!m) return false;
  const k = Math.min(maxW / m.w, maxH / m.h);
  ctx.save(); if (alpha !== undefined) ctx.globalAlpha *= alpha;
  ctx.drawImage(m.img, x - m.ax * k, footY - m.h * k, m.w * k, m.h * k);
  ctx.restore();
  return true;
}
export { cellRect };
// a visitor as a standing piece fitted in a box (the How to play card). Returns false if its picture is not made yet.
export function drawVisitorSlot(ctx, win, v, cx, floorY, maxW, maxH) {
  const m = win.miniVisitor(v); if (!m) return false;
  const k = Math.min(maxW / m.w, maxH / m.h);
  stand(ctx, m, cx + (m.ax - m.w / 2) * k, v.kind === 'landlord' ? floorY - (m.h - m.ay) * k : floorY, k, 1); // the door's light lies in front of its foot: the light ends on the floor line
  return true;
}
