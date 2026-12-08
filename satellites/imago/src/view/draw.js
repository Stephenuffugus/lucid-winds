// M1's plain renderer. Reads the state and the animations; changes nothing.
import { U, COLS, ROWS, FAMS, hasLegs, litMap, wetMap, rainCells, cellAt, weekEnd, weekTally, doorAt, nameOf as nameOfThing } from '../sim/index.js';
import { tableXY, windowXY, depthScale, cellRect } from './project.js';
import { FIG_W } from './layout.js';

export const PAPER = '#F2E5C7', INK = '#27242C', VERM = '#CF593E', POND = '#397B78', YOLK = '#E7B943';
const TINT = { Tuber: '#C9973F', Fish: POND, Plant: '#5E8C4A', Walker: '#8C7A9A', Egg: '#F7EFDC', Bone: '#DCD2BC' };

// ---------- silhouettes, feet at (0,0), size s, drawn upright ----------
function lumpy(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const a = i / 12 * Math.PI * 2, k = 1 + (i % 3 === 0 ? 0.08 : i % 2 ? -0.04 : 0.02);
    const x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
}
function fillStroke(ctx, fill, lw) { ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); }
const FORMS = {
  Tuber(ctx, s, fill) {
    lumpy(ctx, 0, -0.3 * s, 0.42 * s, 0.28 * s); fillStroke(ctx, fill, Math.max(1, s * 0.06));
    ctx.fillStyle = INK; for (const dx of [-0.12, 0.1]) { ctx.beginPath(); ctx.arc(dx * s, -0.36 * s, 0.035 * s + 0.5, 0, 7); ctx.fill(); }
  },
  Fish(ctx, s, fill) {
    ctx.beginPath(); ctx.ellipse(0.05 * s, -0.3 * s, 0.36 * s, 0.18 * s, 0, 0, 7);
    ctx.moveTo(-0.28 * s, -0.3 * s); ctx.lineTo(-0.52 * s, -0.48 * s); ctx.lineTo(-0.52 * s, -0.12 * s); ctx.closePath();
    fillStroke(ctx, fill, Math.max(1, s * 0.06));
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0.24 * s, -0.33 * s, 0.035 * s + 0.5, 0, 7); ctx.fill();
  },
  Plant(ctx, s, fill, v) {
    ctx.lineWidth = Math.max(1.5, s * 0.08); ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -0.75 * s); ctx.stroke();
    for (const side of [-1, 1]) {
      ctx.save(); ctx.translate(0, -0.55 * s - (side > 0 ? 0.12 * s : 0)); ctx.rotate(side * 0.7);
      ctx.beginPath(); ctx.ellipse(0, -0.2 * s, 0.11 * s, 0.24 * s, 0, 0, 7); fillStroke(ctx, fill, Math.max(1, s * 0.05));
      if (v === 'Fishplant') { ctx.strokeStyle = INK; ctx.lineWidth = 1; for (const k of [-0.28, -0.16]) { ctx.beginPath(); ctx.arc(0, k * s, 0.06 * s, 0.2, Math.PI - 0.2); ctx.stroke(); } }
      ctx.restore();
    }
    ctx.beginPath(); ctx.ellipse(0, -0.02 * s, 0.22 * s, 0.05 * s, 0, 0, 7); fillStroke(ctx, '#7A6A55', 1);
  },
  Egg(ctx, s, fill) { ctx.beginPath(); ctx.ellipse(0, -0.36 * s, 0.26 * s, 0.36 * s, 0, 0, 7); fillStroke(ctx, fill, Math.max(1, s * 0.06)); },
  Bone(ctx, s, fill) {
    const rib = (lw, col) => {
      ctx.lineCap = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = col;
      ctx.beginPath(); ctx.moveTo(0, -0.08 * s); ctx.lineTo(0, -0.8 * s);
      for (const y of [-0.28, -0.46, -0.64]) { ctx.moveTo(-0.34 * s, y * s + 0.1 * s); ctx.quadraticCurveTo(0, y * s - 0.12 * s, 0.34 * s, y * s + 0.1 * s); }
      ctx.stroke();
    };
    rib(Math.max(3, s * 0.16), INK); rib(Math.max(1.5, s * 0.09), fill);
  },
};
const baseFam = (o) => { for (let i = o.lineage.length - 1; i >= 0; i--) if (o.lineage[i][0] !== 'Walker') return o.lineage[i][0]; return 'Egg'; };
function legs(ctx, s, phase) {
  ctx.lineWidth = Math.max(1.5, s * 0.07); ctx.strokeStyle = INK; ctx.lineCap = 'round';
  const sw = Math.sin(phase) * 0.1 * s;
  ctx.beginPath(); ctx.moveTo(-0.1 * s, -0.32 * s); ctx.lineTo(-0.16 * s + sw, 0); ctx.moveTo(0.1 * s, -0.32 * s); ctx.lineTo(0.16 * s - sw, 0); ctx.stroke();
}
// o: {fam, variant, lineage, traits, fix, mark}
export function drawForm(ctx, o, x, y, s, phase) {
  ctx.save(); ctx.translate(x, y);
  const legged = o.fam === 'Walker' || (o.traits && o.traits.indexOf('Legged') >= 0);
  const fill = legged ? TINT[o.lineage[0][0]] : TINT[o.fam];
  if (o.fix) drawFixtureUpright(ctx, o, s);
  else if (legged) {
    const bob = phase ? -Math.abs(Math.sin(phase)) * 0.09 * s : 0; // a step lifts the body
    ctx.translate(0, bob);
    legs(ctx, s, phase || 0);
    ctx.save(); ctx.translate(0, -0.3 * s); ctx.scale(0.8, 0.8);
    const f = o.fam === 'Walker' ? baseFam(o) : o.fam;
    FORMS[f](ctx, s, fill, o.variant || (o.lineage[o.lineage.length - 2] || [])[1]);
    if (f === 'Egg') { // alive and going somewhere: a crack, two eyes looking ahead
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.2, s * 0.045); ctx.lineJoin = 'round'; ctx.beginPath();
      ctx.moveTo(-0.24 * s, -0.42 * s); ctx.lineTo(-0.12 * s, -0.5 * s); ctx.lineTo(-0.03 * s, -0.41 * s); ctx.lineTo(0.07 * s, -0.5 * s); ctx.lineTo(0.17 * s, -0.42 * s); ctx.lineTo(0.25 * s, -0.48 * s); ctx.stroke();
      ctx.fillStyle = INK; for (const ex of [-0.09, 0.09]) { ctx.beginPath(); ctx.arc(ex * s, -0.3 * s, Math.max(1.3, 0.05 * s), 0, 7); ctx.fill(); }
    }
    markGlyph(ctx, o.mark, 0.14 * s, -0.42 * s, s);
    if (o.variant === 'The Spare Room') { // a hinged door in its belly; a passenger shows as a face in the door's window
      const dw = 0.26 * s, dh = 0.34 * s, dx0 = -dw / 2, dy0 = -0.36 * s;
      ctx.fillStyle = '#7A5634'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.2, s * 0.04);
      ctx.fillRect(dx0, dy0, dw, dh); ctx.strokeRect(dx0, dy0, dw, dh);
      ctx.fillStyle = o.pay && o.pay.length ? '#F2E5C7' : '#2A2220'; ctx.fillRect(dx0 + dw * 0.25, dy0 + dh * 0.15, dw * 0.5, dh * 0.3);
      ctx.fillStyle = '#E7B943'; ctx.beginPath(); ctx.arc(dx0 + dw * 0.8, dy0 + dh * 0.6, Math.max(1, s * 0.025), 0, 7); ctx.fill();
    }
    drawVariantM6b(ctx, o, s); // M6b: trousers, a coat
    ctx.restore();
  } else { FORMS[o.fam](ctx, s, fill, o.variant); drawVariantM6b(ctx, o, s); markGlyph(ctx, o.mark, 0.14 * s, -0.42 * s, s); }
  ctx.restore();
}
function drawFixtureUpright(ctx, o, s) {
  // (also the glyph on a table tile)
  const k = o.fix.kind;
  if (k === 'Potato Vine') {
    ctx.lineWidth = Math.max(1.5, s * 0.07); ctx.strokeStyle = INK; ctx.fillStyle = '#5E8C4A';
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(i * 0.17 * s, -0.14 * s, 0.11 * s, 0.14 * s, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = TINT.Tuber; ctx.beginPath(); ctx.arc(0.08 * s, -0.2 * s, 0.07 * s, 0, 7); ctx.fill(); ctx.stroke();
  } else if (k === 'Tree') {
    ctx.fillStyle = '#7A6A55'; ctx.fillRect(-0.06 * s, -0.6 * s, 0.12 * s, 0.6 * s); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.strokeRect(-0.06 * s, -0.6 * s, 0.12 * s, 0.6 * s);
    ctx.beginPath(); ctx.arc(0, -0.85 * s, 0.38 * s, 0, 7); fillStroke(ctx, '#4E7A44', Math.max(1, s * 0.06));
  } else if (k === 'Nest') {
    ctx.beginPath(); ctx.ellipse(0, -0.25 * s, 0.14 * s, 0.2 * s, 0, 0, 7); fillStroke(ctx, TINT.Egg, 1);
    ctx.beginPath(); ctx.moveTo(-0.42 * s, -0.22 * s); ctx.quadraticCurveTo(0, 0.12 * s, 0.42 * s, -0.22 * s); ctx.lineTo(0.3 * s, -0.05 * s); ctx.lineTo(-0.3 * s, -0.05 * s); ctx.closePath();
    fillStroke(ctx, '#9A7B55', Math.max(1, s * 0.05));
  } else if (k === 'Yolk Sun') drawYolkSun(ctx, s);
  else if (drawFixtureM6b(ctx, o, s)) { /* M6b: Bloom, Potato's Breath */ }
  else if (k === 'Rib Fence') {
    ctx.lineCap = 'round';
    for (const [lw, col] of [[Math.max(3, s * 0.14), INK], [Math.max(1.5, s * 0.08), TINT.Bone]]) {
      ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath();
      for (let i = -1; i <= 1; i++) { ctx.moveTo(i * 0.32 * s - 0.12 * s, 0); ctx.quadraticCurveTo(i * 0.32 * s, -0.9 * s, i * 0.32 * s + 0.12 * s, 0); }
      ctx.stroke();
    }
  }
  if (k !== "Yesterday's Doormat") markGlyph(ctx, o.mark, 0.2 * s, -0.3 * s, s);
}
// twelve small vermilion glyphs; the same one on every form of a Thing
export function markGlyph(ctx, k, x, y, s) {
  if (k < 0) return;
  const r = Math.max(1.6, s * 0.07);
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = VERM; ctx.fillStyle = VERM; ctx.lineWidth = Math.max(1, r * 0.5); ctx.lineCap = 'round';
  ctx.beginPath();
  switch (k) {
    case 0: ctx.ellipse(0, 0, r, r * 0.55, 0.5, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, 7); ctx.fill(); break; // crooked eye
    case 1: for (const [a, b] of [[-1, 0], [0.6, -0.7], [0.5, 0.8]]) { ctx.moveTo(a * r + r * 0.35, b * r); ctx.arc(a * r, b * r, r * 0.35, 0, 7); } ctx.fill(); break; // freckles
    case 2: ctx.moveTo(-r, -r); ctx.lineTo(0, r); ctx.lineTo(r, -r); ctx.closePath(); ctx.fill(); break; // notch
    case 3: ctx.arc(0, 0, r, 0, 7); ctx.stroke(); break; // ring
    case 4: ctx.moveTo(-r, -r); ctx.lineTo(r, r); ctx.moveTo(r, -r); ctx.lineTo(-r, r); ctx.stroke(); break; // cross
    case 5: ctx.moveTo(-r * 1.3, 0); ctx.lineTo(r * 1.3, 0); ctx.stroke(); break; // dash
    case 6: ctx.arc(-r * 0.6, 0, r * 0.45, 0, 7); ctx.moveTo(r * 1.05, 0); ctx.arc(r * 0.6, 0, r * 0.45, 0, 7); ctx.fill(); break; // two dots
    case 7: for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(-Math.cos(a) * r, -Math.sin(a) * r); } ctx.stroke(); break; // star
    case 8: ctx.moveTo(-r, 0); ctx.lineTo(-r * 0.2, r * 0.8); ctx.lineTo(r, -r); ctx.stroke(); break; // tick
    case 9: ctx.rect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6); ctx.fill(); break; // square
    case 10: ctx.arc(0, 0, r, 0.6, 5.6); ctx.stroke(); break; // crescent
    default: ctx.moveTo(-r * 1.2, r * 0.5); ctx.lineTo(-r * 0.4, -r * 0.5); ctx.lineTo(r * 0.4, r * 0.5); ctx.lineTo(r * 1.2, -r * 0.5); ctx.stroke(); // zigzag
  }
  ctx.restore();
}
// ---------- the table: a toy model seen from above (round two) ----------
// each family's silhouette as a bold glyph centred on (0,0): the upright form shifted so its middle is the centre
const GLYPH_MID = { Tuber: 0.3, Fish: 0.3, Plant: 0.45, Walker: 0.4, Egg: 0.36, Bone: 0.44 };
export const pieceSize = (L) => Math.min(0.7 * L.cw, 0.92 * L.ch);
export const visitorPieceSize = (L) => Math.min(0.92 * L.cw, 1.2 * L.ch);
function glyph(ctx, fam, d, fill, variant) {
  const s = d * 0.62;
  ctx.save(); ctx.translate(0, GLYPH_MID[fam] * s); FORMS[fam](ctx, s, fill, variant); ctx.restore();
}
// a counter: paper disc, thick ink rim, the family glyph, the mark, two feet at the rim if it has legs
export function drawCounter(ctx, o, x, y, d) {
  if (o.fix) return drawTile(ctx, o, x, y, d);
  ctx.save(); ctx.translate(x, y);
  const legged = o.fam === 'Walker' || (o.traits && o.traits.indexOf('Legged') >= 0);
  const r = d / 2, lw = Math.max(2.2, d * 0.1);
  if (legged) { ctx.fillStyle = INK; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * r * 0.42, r * 0.92, r * 0.2, r * 0.13, 0, 0, 7); ctx.fill(); } }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#FBF5E6'; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
  const f = o.fam === 'Walker' ? baseFam(o) : o.fam;
  const fill = legged ? TINT[o.lineage[0][0]] : TINT[o.fam];
  glyph(ctx, f, d, fill, o.variant || (o.fam === 'Walker' ? (o.lineage[o.lineage.length - 2] || [])[1] : ''));
  if (o.variant) { ctx.save(); ctx.translate(0, GLYPH_MID[f] * d * 0.62); drawVariantM6b(ctx, o, d * 0.62); ctx.restore(); } // M6b: trousers, a boat, a coat
  if (o.mark >= 0) markGlyph(ctx, o.mark, r * 0.62, -r * 0.62, d * 0.9);
  ctx.restore();
}
// a fixture: a square tile in its family's tint across the cells it takes; a blocking one has a thicker rim
export function drawTile(ctx, o, x, y, d, cw) {
  const span = o.fix.cells ? o.fix.cells.length : 1, k = o.fix.kind;
  const blocks = k === 'Tree' || k === 'Rib Fence';
  const h = d * 1.05, w = span > 1 && cw ? (span - 1) * cw + h : h;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = TINT[o.fam] || PAPER; ctx.strokeStyle = INK; ctx.lineWidth = blocks ? Math.max(3.2, d * 0.15) : Math.max(1.8, d * 0.07);
  ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.fill(); ctx.stroke();
  // what grows there, small and bold, in ink on the tint
  ctx.save(); ctx.translate(0, h * 0.36); drawFixtureUpright(ctx, Object.assign({}, o, { mark: -1 }), h * 0.72, true); ctx.restore();
  if (o.mark >= 0) markGlyph(ctx, o.mark, w / 2 - h * 0.16, -h / 2 + h * 0.16, d * 0.85);
  ctx.restore();
}
// a visitor: a larger lilac disc with one pip for each Thing still inside, two eyes toward the house
export function drawVisitorPiece(ctx, v, x, y, d, wobble) {
  ctx.save(); ctx.translate(x, y + Math.sin(wobble * 20) * wobble * 2);
  const r = d / 2;
  if (v.kind === 'twins') { ctx.restore(); drawTwinPiece(ctx, S0, v, x, y, d, wobble); return; }
  if (v.kind === 'landlord') { ctx.restore(); drawLandlordPiece(ctx, v, x, y, d, wobble); return; } // night seven
  if (v.kind === 'creditor' || v.kind === 'appetite') { ctx.restore(); drawN6Piece(ctx, S0, v, x, y, d, wobble); return; } // night six
  if (v.kind === 'weather') { ctx.restore(); drawWeatherPiece(ctx, S0, v, x, y, d, wobble); return; } // night five
  if (v.kind === 'tide') { ctx.restore(); if (v.state !== 'husk') drawTidePiece(ctx, v, x, y, d, wobble, d / 0.92); return; } // M6b: its husk is the pond (drawWater)
  if (v.state === 'husk' && v.kind === 'moths') { ctx.restore(); drawLamp(ctx, x, y + d * 0.3, d * 0.8, true, false); return; }
  if (v.state === 'husk') {
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, 7); ctx.fillStyle = '#E4DCCB'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.setLineDash([3, 2]); ctx.stroke(); ctx.setLineDash([]);
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * 0.1, r * 0.35); ctx.lineTo(-r * 0.1, -r * 0.35); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.1, -r * 0.35); ctx.lineTo(r * 0.3, -r * 0.3); ctx.lineTo(r * 0.38, -r * 0.2); ctx.lineTo(r * 0.3, -r * 0.1); ctx.lineTo(-r * 0.1, -r * 0.12); ctx.stroke();
    ctx.restore(); return;
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = '#B9A8C9'; ctx.fill(); ctx.lineWidth = Math.max(2.5, d * 0.1); ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = INK; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * r * 0.28, -r * 0.55, Math.max(1.4, r * 0.1), 0, 7); ctx.fill(); }
  const n = v.stack.length, pr = Math.max(2.6, r * 0.2), gap = pr * 2.5;
  for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc((i - (n - 1) / 2) * gap, r * 0.12, pr, 0, 7); ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.restore();
}
// ---------- the Usher ----------
export function drawUsher(ctx, v, x, y, s, phase, wobble, husk) {
  ctx.save(); ctx.translate(x, y);
  const lw = Math.max(1, s * 0.05);
  if (husk) {
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, s * 0.08); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -1.3 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.05 * s, -1.2 * s); ctx.lineTo(0.45 * s, -1.15 * s); ctx.lineTo(0.55 * s, -1.05 * s); ctx.lineTo(0.45 * s, -0.95 * s); ctx.lineTo(-0.05 * s, -0.98 * s); ctx.closePath();
    fillStroke(ctx, '#EEE7D6', lw); ctx.restore(); return;
  }
  const sw = Math.sin(phase) * 0.12 * s;
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, s * 0.06); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-0.1 * s, -1.1 * s); ctx.lineTo(-0.18 * s + sw, 0); ctx.moveTo(0.1 * s, -1.1 * s); ctx.lineTo(0.18 * s - sw, 0); ctx.stroke();
  const n = v.stack.length;
  const bodyH = 0.5 * s + n * 0.12 * s, by = -1.1 * s - bodyH / 2 + Math.sin(wobble * 20) * wobble * 0.1 * s;
  ctx.beginPath(); ctx.ellipse(0, by, 0.3 * s, bodyH / 2, 0, 0, 7); fillStroke(ctx, '#B9A8C9', lw);
  for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(i % 2 ? 0.28 * s : -0.28 * s, by - bodyH / 2 + (i + 1) * bodyH / (n + 1), 0.1 * s, 0, 7); fillStroke(ctx, '#B9A8C9', lw); }
  ctx.beginPath(); ctx.ellipse(0, by - bodyH / 2 - 0.1 * s, 0.09 * s, 0.13 * s, 0, 0, 7); fillStroke(ctx, '#B9A8C9', lw); // a small head
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0.03 * s, by - bodyH / 2 - 0.12 * s, 0.025 * s + 0.6, 0, 7); ctx.fill();
  ctx.restore();
}
export const tint = TINT;
// ---------- M4: the lamp, the Moth Choir, the hand from the room above ----------
// a lamp: a thin post and a round glass head; `on` lights the glass
// the lamp as the room's own thing: the baked brass lamp in the 3D look, the flat one otherwise
function lampAt(ctx, x, y, s, on, bent) { if (!(TOYWIN && drawProp(ctx, TOYWIN, 2, x, y + s * 0.05, s * 0.95, s * 1.12, on ? 1 : 0, bent))) drawLamp(ctx, x, y, s, on, bent); }
export function drawLamp(ctx, x, y, s, on, bent) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, s * 0.07); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -0.7 * s); if (bent) ctx.quadraticCurveTo(0, -0.95 * s, 0.22 * s, -0.92 * s); ctx.stroke();
  const hx = bent ? 0.24 * s : 0, hy = bent ? -0.84 * s : -0.86 * s;
  if (on) { ctx.fillStyle = 'rgba(255,236,170,0.35)'; ctx.beginPath(); ctx.arc(hx, hy, 0.42 * s, 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.arc(hx, hy, 0.17 * s, 0, 7); fillStroke(ctx, on ? '#FFE7A0' : '#BDB39C', Math.max(1, s * 0.05));
  ctx.beginPath(); ctx.moveTo(-0.16 * s, 0); ctx.lineTo(0.16 * s, 0); ctx.stroke();
  ctx.restore();
}
// the Moth Choir (a placeholder): a loose cloud of small wings, one more for each Thing inside; faint in the dark, solid in light
export function drawMoths(ctx, v, x, y, s, phase, husk) {
  if (husk) { drawLamp(ctx, x, y, s * 1.3, true, false); return; } // its husk is a streetlamp
  ctx.save(); ctx.translate(x, y);
  ctx.globalAlpha *= v.solid ? 1 : 0.32;
  const n = 5 + v.stack.length;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + phase * 0.7, r = 0.18 * s + (i % 3) * 0.1 * s;
    const mx = Math.cos(a) * r, my = -0.9 * s + Math.sin(a * 1.3) * r * 0.7;
    ctx.beginPath(); ctx.ellipse(mx - 0.06 * s, my, 0.08 * s, 0.05 * s, -0.5, 0, 7); ctx.ellipse(mx + 0.06 * s, my, 0.08 * s, 0.05 * s, 0.5, 0, 7);
    fillStroke(ctx, v.solid ? '#D9CDB4' : '#A9A3B6', Math.max(1, s * 0.035));
  }
  ctx.restore();
}
// the underside of the hand in the room above, crossing the window toward the cell it will drop on (2 s, before each recorded throw)
function drawSkyHand(ctx, S, L, V, h) {
  const p = Math.max(0, Math.min(1, (S.tick + V.alpha - h.from) / (h.at - h.from)));
  const c = h.roof ? 3 : h.cell % 7, r = h.roof ? 0 : Math.trunc(h.cell / 7);
  const tx = (c + 0.5) * L.cw, ty = L.sy - L.sill / 2 - (r + 0.5) * L.wch;
  const x = lerp(-L.cw * 1.5, tx, p), y = lerp(L.skyH * 0.3, ty - L.wch, p);
  const s = L.cw * 1.6;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L.W, L.view); ctx.clip();
  ctx.globalAlpha = (h.rehearsal ? 0.22 : 0.4) * Math.min(1, p * 4, (1 - p) * 6 + 0.3);
  ctx.fillStyle = '#0E0F14'; ctx.translate(x, y);
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.42, s * 0.34, 0, 0, 7); ctx.fill(); // the palm
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-s * 0.27 + i * s * 0.18, -s * 0.48, s * 0.07, s * 0.22, 0, 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(s * 0.46, -s * 0.05, s * 0.22, s * 0.07, -0.5, 0, 7); ctx.fill(); // the thumb
  ctx.restore();
  // its shadow falling on the target cell
  ctx.save(); ctx.globalAlpha = 0.25 * p; ctx.fillStyle = '#0E0F14'; ctx.beginPath(); ctx.ellipse(tx, ty + L.wch * 0.3, L.cw * 0.6 * p + 4, L.wch * 0.25, 0, 0, 7); ctx.fill(); ctx.restore();
}

// ---------- the whole screen ----------
import { becomeP, wobbleOf, glowOf, stubOf, shakeOf } from './anim.js';
import { drawBoard, drawPieces, drawSlotPiece, drawFinger, drawProp, drawVisitorSlot, doorShare, LIT } from './table3d.js'; // the table in the 3D look: a wooden board and baked pieces
const lerp = (a, b, p) => a + (b - a) * p;
function posOf(V, id, x, z) {
  const p = V.prev.get(id);
  if (!p) return [x, z];
  return [lerp(p[0], x, V.alpha), lerp(p[1], z, V.alpha)];
}
function anchorXZ(S, t) {
  if (t.fix) { const cs = t.fix.cells; const mid = cs[Math.trunc(cs.length / 2)]; return [(mid % 7) * U + U / 2, Math.trunc(mid / 7) * U + U / 2]; }
  return [t.x, t.z];
}
// draw a Thing, cross-fading from its old form while it becomes
function thingAt(ctx, V, t, x, y, s, phase, piece) {
  const b = becomeP(V.anim, t.id, V.now);
  const draw = piece ? (o, px, py) => (o.fix ? drawTile(ctx, o, px, py, s, piece) : drawCounter(ctx, o, px, py, s)) : (o, px, py) => drawForm(ctx, o, px, py, s, phase);
  if (b) {
    const q = b.p;
    ctx.save(); ctx.globalAlpha = 1 - q; ctx.translate(x, y); ctx.scale(1 + 0.2 * q, 1 - 0.35 * q); draw(b.old, 0, 0); ctx.restore();
    ctx.save(); ctx.globalAlpha = q; ctx.translate(x, y); ctx.scale(1.2 - 0.2 * q, 0.65 + 0.35 * q); draw(t, 0, 0); ctx.restore();
  } else draw(t, x, y);
  const st = stubOf(V.anim, t.id, V.now);
  if (st) { ctx.save(); ctx.globalAlpha = st * 0.8; ctx.strokeStyle = PAPER; ctx.setLineDash([2, 3]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y - s * 0.4, s * (0.6 + (1 - st) * 0.3), 0, 7); ctx.stroke(); ctx.restore(); }
}
function shadow(ctx, x, y, s) {
  ctx.save(); ctx.fillStyle = 'rgba(20,18,26,0.38)'; ctx.beginPath();
  ctx.moveTo(x - s * 0.25, y); ctx.lineTo(x + s * 0.25, y); ctx.lineTo(x + s * 0.95, y - s * 0.12); ctx.lineTo(x + s * 0.55, y - s * 0.12); ctx.closePath(); ctx.fill(); ctx.restore();
}

// The window's light: a warm dusk that becomes night over the first 20 s, night, then dawn's warmth.
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export function mix(a, b, p) { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * p)).join(',') + ')'; }
// sky top, sky at the horizon, ground far, ground near
export const LIGHT = {
  dusk: ['#9C6B57', '#E0A478', '#9A8670', '#B19C80'],
  night: ['#1F2731', '#33414A', '#5F6D6B', '#7E8B80'],
  dawn: ['#B08E74', '#E6C493', '#8F9277', '#A6A78A'],
};
function skyOf(S, V) {
  if (S.phase === 'dawn') return LIGHT.dawn;
  if (S.tick >= 600) return LIGHT.night;
  const p = Math.min(1, (S.tick + V.alpha) / 600), e = p * p * (3 - 2 * p);
  return LIGHT.dusk.map((c, i) => mix(c, LIGHT.night[i], e));
}

let TOYWIN = null; // the 3D window while its look is on: flat drawings ask it for the baked piece instead
let S0 = null; // the night being drawn, for drawVisitorPiece's twins (its signature has no state)
export function drawScene(ctx, S, L, V) {
  S0 = S; L0 = L; TOYWIN = V.win3d && V.win3d.mini ? V.win3d : null;
  const { W, H, cw, ch, sy, sill, view } = L;
  ctx.clearRect(0, 0, W, H);
  // window: the plain at night, deeper rows darker; at dawn it warms
  // the window: a strip of sky above the far row, then the plain (lighter than the sky, darker and cooler than the table)
  const light = skyOf(S, V), hz = L.skyH;
  if (!V.win3d) {
  const g = ctx.createLinearGradient(0, 0, 0, hz);
  g.addColorStop(0, light[0]); g.addColorStop(1, light[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, hz + 1);
  const gg = ctx.createLinearGradient(0, hz, 0, view);
  gg.addColorStop(0, light[2]); gg.addColorStop(1, light[3]);
  ctx.fillStyle = gg; ctx.fillRect(0, hz, W, view - hz);
  ctx.strokeStyle = 'rgba(39,36,44,0.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, hz); ctx.lineTo(W, hz); ctx.stroke();
  ctx.strokeStyle = 'rgba(39,36,44,0.12)'; ctx.lineWidth = 1;
  for (let r = 1; r < ROWS; r++) { const y = sy - sill / 2 - r * L.wch; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  }
  // table: paper with a fine grid (in the 3D look: a dark wooden board inlaid with the squares)
  const toy = !!(V.win3d && V.win3d.mini);
  if (toy) drawBoard(ctx, L);
  else {
  ctx.fillStyle = PAPER; ctx.fillRect(0, L.tableTop, W, view);
  ctx.strokeStyle = 'rgba(39,36,44,0.16)';
  for (let c = 1; c < COLS; c++) { ctx.beginPath(); ctx.moveTo(c * cw, L.tableTop); ctx.lineTo(c * cw, L.tableBottom); ctx.stroke(); }
  for (let r = 1; r < ROWS; r++) { ctx.beginPath(); ctx.moveTo(0, L.tableTop + r * ch); ctx.lineTo(W, L.tableTop + r * ch); ctx.stroke(); }
  }
  // light: a pale wash on every lit cell, in the window and on the table (M4)
  const lit = litMap(S);
  ctx.fillStyle = toy ? LIT : 'rgba(255,238,175,0.32)';
  for (let c = 0; c < 56; c++) if (lit[c]) {
    const [x, y, w, h] = cellRect(L, c, 'table'); ctx.fillRect(x, y, w, h);
    if (!V.win3d) { const [wx, wy, ww, wh] = cellRect(L, c, 'window'); ctx.fillRect(wx, wy, ww, wh); }
  }
  drawWater(ctx, S, L, V); // M6b: wet cells, rain, ponds
  drawDoorSquare(ctx, S, L, toy); // night seven: the emptied Landlord's door
  // ground fixtures: Yesterday's Doormat (round three). Window: one flat yolk mat lying on the ground across its cells, a low
  // parallelogram with an ink rim and a fringe at each end. Table: a square mat tile in each cell. Both carry two clock hands.
  const mats = {};
  for (let c = 0; c < 56; c++) if (S.ter[c].k === 'fix') { const id = S.ter[c].id; (mats[id] = mats[id] || []).push(c); }
  for (const id in mats) {
    const cells = mats[id];
    if (drawGroundM6a(ctx, S, L, V, id, cells, toy)) continue; // M6a: Salt, Welcome Tongue, The Apology
    if (drawPreviousVersion(ctx, S, L, V, id, cells, toy)) continue; // it was drawn as a Doormat, clock and all (seen in a still, 3 Dec)
    if (drawGroundM6b(ctx, S, L, V, id, cells)) continue; // M6b: Coral
    if (S.things[id].fix.effect === 'chalk') {
      // a Chalk Line: a white chalk stroke along its cells, on the table and in the flat window
      ctx.save(); ctx.strokeStyle = toy ? 'rgba(244,240,228,0.5)' : '#F7F3EA'; ctx.lineCap = 'round'; ctx.setLineDash(toy ? [5, 4] : [7, 3]);
      for (const where of (V.win3d ? ['table'] : ['table', 'window'])) {
        const [x0, y0, , h0] = cellRect(L, cells[0], where), [x1, , w1] = cellRect(L, cells[cells.length - 1], where);
        ctx.lineWidth = where === 'table' ? 4 : 3; ctx.beginPath(); ctx.moveTo(x0 + 6, y0 + h0 * 0.62); ctx.lineTo(x1 + w1 - 6, y0 + h0 * 0.58); ctx.stroke();
      }
      ctx.restore(); continue;
    }
    for (const c of cells) {
      const [x, y, w, h] = cellRect(L, c, 'table');
      const m = Math.min(w, h) - 8, mx = x + (w - m) / 2, my = y + (h - m) / 2;
      // on the dark board the mat is woven straw with a dark edge, not a bright paper square
      ctx.fillStyle = toy ? '#B48C44' : YOLK; ctx.strokeStyle = toy ? '#4A3118' : INK; ctx.lineWidth = 1.5; ctx.fillRect(mx, my, m, m); ctx.strokeRect(mx, my, m, m);
      if (toy) { ctx.save(); ctx.strokeStyle = 'rgba(74,49,24,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); for (let k = 1; k < 5; k++) { const fy = my + m * k / 5; ctx.moveTo(mx + 2, fy); ctx.lineTo(mx + m - 2, fy); } ctx.stroke(); ctx.restore(); }
      ctx.lineWidth = 1; ctx.beginPath();
      for (let k = 1; k < 6; k++) { const fx = mx + m * k / 6; ctx.moveTo(fx, my); ctx.lineTo(fx, my - 3); ctx.moveTo(fx, my + m); ctx.lineTo(fx, my + m + 3); }
      ctx.stroke();
      clockHands(ctx, mx + m / 2, my + m / 2, m * 0.34);
    }
    if (V.win3d) continue;
    const [x0, y0, , h0] = cellRect(L, cells[0], 'window'), [x1, , w1] = cellRect(L, cells[cells.length - 1], 'window');
    const left = x0 + 4, right = x1 + w1 - 4, bot = y0 + h0 * 0.9, top = y0 + h0 * 0.55, sk = (bot - top) * 0.9;
    ctx.beginPath(); ctx.moveTo(left, bot); ctx.lineTo(right, bot); ctx.lineTo(right + sk, top); ctx.lineTo(left + sk, top); ctx.closePath();
    ctx.fillStyle = YOLK; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.lineWidth = 1; ctx.beginPath();
    for (let k = 0; k <= 4; k++) { const q = k / 4, ly = lerp(bot, top, q), lx = lerp(left, left + sk, q), rx = lerp(right, right + sk, q); ctx.moveTo(lx, ly); ctx.lineTo(lx - 4, ly); ctx.moveTo(rx, ly); ctx.lineTo(rx + 4, ly); }
    ctx.stroke();
    clockHands(ctx, (left + right + sk) / 2, (top + bot) / 2, Math.max(6, (bot - top) * 0.95), 0.42);
  }
  const items = [];
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (t.owner.k === 'world') {
      if (t.fix && t.fix.layer === 'ter') continue;
      const [x0, z0] = anchorXZ(S, t);
      const [x, z] = t.mode === 'walk' || t.mode === 'glide' ? posOf(V, id, x0, z0) : [x0, z0]; // night five: a blown Thing glides
      items.push({ k: 't', t, x, z });
    } else if (t.owner.k === 'flight') items.push({ k: 'f', t, f: S.flights.find((f) => f.id === id) });
  }
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.state !== 'walk' && v.state !== 'husk') continue;
    const [x, z] = posOf(V, 'v' + vid, v.x, v.z);
    items.push({ k: 'v', v, x, z: v.kind === 'landlord' && v.state === 'husk' ? (Math.trunc(cellAt(v.x, v.z) / 7) + 0.5) * U : z }); // night seven: the door stands on its square, not between two
  }
  // window, far first
  const husk = (it) => it.k === 'v' && it.v.state === 'husk';
  const backZ = (it) => (it.z || 0) + (husk(it) || (it.k === 'v' && it.v.kind === 'landlord') ? U / 2 : 0); // a husk stands behind the living things of its row; so does the Landlord (night seven), so what is in its row shows in front of its legs
  items.sort((a, b) => backZ(b) - backZ(a) || (a.k === 'v') - (b.k === 'v'));
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, view); ctx.clip();
  if (!V.win3d && !S.over) drawComing(ctx, S, L, V);
  for (const it of items) {
    if (it.k === 'f' || V.win3d) continue;
    const [px, py] = windowXY(L, it.x, Math.min(it.z, 8 * U));
    const sc = depthScale(it.z);
    // nothing may stick out of the top of the window: a far figure is held to the room above its feet
    if (it.k === 'v') {
      const s = cw * FIG_W * sc;
      if (it.v.kind === 'landlord') { drawLandlord(ctx, S, it.v, L, py, sc, it.v.state === 'walk' ? it.z / U * 6 : 0, wobbleOf(V.anim, it.v.id, V.now), husk(it)); continue; } // night seven (its door is not faded: it is the way out)
      if (husk(it)) { ctx.save(); ctx.globalAlpha = 0.5; }
      if (!(it.v.kind === 'tide' && husk(it))) shadow(ctx, px, py, s * (it.v.kind === 'tide' ? 2.6 : 1.4)); // a pond has no shadow
      if (it.v.kind === 'twins') drawTwin(ctx, S, it.v, px, py, s, it.v.state === 'walk' ? it.z / U * 6 : 0, wobbleOf(V.anim, it.v.id, V.now), husk(it));
      else if (it.v.kind === 'tide') { if (!husk(it)) drawTide(ctx, it.v, px, py, s, wobbleOf(V.anim, it.v.id, V.now), cw * sc); } // M6b
      else if (it.v.kind === 'creditor') drawCreditor(ctx, it.v, px, py, s, it.v.state === 'walk' ? it.z / U * 6 : 0, wobbleOf(V.anim, it.v.id, V.now), husk(it)); // night six
      else if (it.v.kind === 'appetite') drawAppetite(ctx, S, it.v, px, py, s, it.v.state === 'walk' ? it.z / U * 6 : 0, wobbleOf(V.anim, it.v.id, V.now), husk(it)); // night six
      else if (it.v.kind === 'weather') drawWeather(ctx, it.v, px, py, s, V.now / 200, wobbleOf(V.anim, it.v.id, V.now), husk(it), S); // night five
      else if (it.v.kind === 'moths') drawMoths(ctx, it.v, px, py, s, V.now / 300 + it.v.id, husk(it));
      else drawUsher(ctx, it.v, px, py, s, it.v.state === 'walk' ? it.z / U * 6 : 0, wobbleOf(V.anim, it.v.id, V.now), husk(it));
      if (husk(it)) ctx.restore();
    } else {
      const s = cw * 0.62 * sc * (it.t.fix && it.t.fix.kind === 'Rib Fence' ? 2.4 : 1);
      shadow(ctx, px, py, s);
      thingAt(ctx, V, it.t, px, py, s, it.t.mode === 'walk' ? (it.t.x + it.t.z) / U * 7 : 0);
    }
  }
  ctx.restore();
  // table miniatures, each drawn inside its cell and never over the trays
  ctx.save(); ctx.beginPath(); ctx.rect(0, L.tableTop, W, view); ctx.clip();
  // on the table: tiles, then counters, then visitors' discs over them. A counter under a visitor slides toward the far side
  // of its cell so its rim peeks out from under the disc.
  const d = pieceSize(L), dv = visitorPieceSize(L);
  const vis = items.filter((it) => it.k === 'v' && it.v.state === 'walk');
  const things = items.filter((it) => it.k === 't').sort((a, b) => (b.t.fix ? 1 : 0) - (a.t.fix ? 1 : 0));
  const dc = doorAt(S); let aside = 0; // night seven: how far the door steps aside for what stands on its square (0 to 1)
  if (dc >= 0) for (const it of items) aside = Math.max(aside, doorShare(dc, it));
  if (toy) drawPieces(ctx, S, L, V, items, {
    aside,
    thing: (it, px, py) => thingAt(ctx, V, it.t, px, py, d, 0, cw),
    visitor: (it, px, py) => drawVisitorPiece(ctx, it.v, px, py, dv, 0),
  });
  else {
  // husks are landmarks: drawn first, under whatever rests on or near them
  for (const it of items) if (it.k === 'v' && it.v.state === 'husk') { const [px, py] = tableXY(L, it.x, Math.min(it.z, 8 * U - U / 2)); drawVisitorPiece(ctx, it.v, it.v.kind === 'landlord' ? px - cw * 0.27 * aside : px, py, dv, 0); }
  for (const it of things) {
    let [px, py] = tableXY(L, it.x, Math.min(it.z, 8 * U - U / 2));
    if (aside && !it.t.fix) px += cw * 0.12 * doorShare(dc, it);
    if (!it.t.fix) for (const vv of vis) {
      if (vv.v.kind === 'landlord') continue; // night seven: it covers only the far half of its row
      const [vx, vy] = tableXY(L, vv.x, Math.min(vv.z, 8 * U - U / 2));
      const dx = px - vx, dy = py - vy;
      if (Math.abs(dx) < dv * 0.5 && Math.abs(dy) < dv * 0.5) {
        const need = dv / 2 - d / 2 + d * 0.32; // how far the counter's centre must sit from the disc's to show a rim
        if (dy >= 0 || Math.abs(dy) < 1) py = Math.max(py, vy + need); else py = Math.min(py, vy - need);
      }
    }
    thingAt(ctx, V, it.t, px, py, d, 0, cw);
  }
  for (const it of vis) { const [px, py] = tableXY(L, it.x, Math.min(it.z, 8 * U - U / 2)); ctx.save(); if (it.v.kind === 'moths' && !it.v.solid) ctx.globalAlpha = 0.35; drawVisitorPiece(ctx, it.v, px, py, dv, wobbleOf(V.anim, it.v.id, V.now)); ctx.restore(); }
  }
  // the lamp where it stands: on the table and in the window
  if (S.lamp && S.lamp.cell >= 0 && !(V.drag && V.drag.active && V.drag.from === 'lamp')) {
    const on = !S.tools.lamp.sat.length, [x, y, w, h] = cellRect(L, S.lamp.cell, 'table');
    lampAt(ctx, x + w * 0.8, y + h * 0.85, h * 0.75, on, S.lamp.bent);
  }
  ctx.restore();
  if (!V.win3d && S.lamp && S.lamp.cell >= 0) { const c = S.lamp.cell, [px, py] = windowXY(L, (c % 7 + 0.8) * U, (Math.trunc(c / 7) + 0.3) * U); drawLamp(ctx, px, py, L.cw * 0.7 * depthScale((Math.trunc(c / 7) + 0.3) * U), !S.tools.lamp.sat.length, S.lamp.bent); }
  // Shadow Twins: a dark standing shadow of a Walker in the mirrored column (flat window), a dark disc on the table
  for (const sh of (S.shadows || [])) {
    ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#14161C';
    const [tx, ty] = tableXY(L, sh.x, Math.min(sh.z, 8 * U - U / 2)); ctx.beginPath(); ctx.arc(tx, ty, pieceSize(L) * 0.45, 0, 7); ctx.fill();
    if (!V.win3d) { const [px, py] = windowXY(L, sh.x, sh.z), s = cw * 0.62 * depthScale(sh.z); ctx.beginPath(); ctx.ellipse(px, py - s * 0.55, s * 0.28, s * 0.5, 0, 0, 7); ctx.fill(); ctx.fillRect(px - s * 0.2, py - s * 0.1, s * 0.08, s * 0.1); ctx.fillRect(px + s * 0.12, py - s * 0.1, s * 0.08, s * 0.1); }
    ctx.restore();
  }
  // the hand of the room above (rehearsal on night two, before a real echo from night three)
  if (!V.win3d) for (const h of V.anim.hands) drawSkyHand(ctx, S, L, V, h);
  // landing rings
  for (const r of V.anim.rings) {
    const p = Math.max(0, Math.min(1, (V.now - r.t0) / 600)); // a frame's clock can run behind the tick that made the ring: never a negative radius
    for (const where of (V.win3d ? ['table'] : ['table', 'window'])) {
      const [x, y, w, h] = cellRect(L, r.cell, where);
      ctx.save(); ctx.globalAlpha = (1 - p) * (r.soft ? 0.5 : 0.9); ctx.strokeStyle = r.soft ? PAPER : VERM; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * (where === 'table' ? 0.5 : 0.8), w * (0.25 + p * 0.4), h * (0.2 + p * 0.3), 0, 0, 7); ctx.stroke(); ctx.restore();
    }
  }
  drawM6a(ctx, S, L, V);
  drawM6b(ctx, S, L, V);
  drawN5(ctx, S, L, V); // night five: gusts, whistles, the weathervane's marker
  drawN7(ctx, S, L, V); // night seven: a bounce off the Landlord
  drawN6(ctx, S, L, V); // night six: the clock's tick on its row, the sorry, the Creditor's reach, the Appetite's next bite
  drawTurnedRoom(ctx, S, L, V); // night seven: the Landlord at its table
  drawSill(ctx, S, L, V);
  drawLatchSitter(ctx, S, L, V);
  drawGuests(ctx, S, L, V);
  drawTrays(ctx, S, L, V);
  drawFingerToken(ctx, S, L, V);
  drawGlassToken(ctx, S, L, V);
  drawBreathToken(ctx, S, L, V);
  drawClockToken(ctx, S, L, V); drawJarToken(ctx, S, L, V); // night six
  // flights over everything: falling from the sky in the window, arcing from the tray on the table
  for (const it of items) if (it.k === 'f' && it.f) drawFlight(ctx, S, L, V, it.t, it.f);
  drawAim(ctx, S, L, V);
  drawTeach(ctx, S, L, V);
  // the one line of words, below the trays
  drawStrip(ctx, S, L, V);
  drawWeekCard(ctx, S, L, V); // night seven: the end of the week, or the turned room
  // the night's number (the flat build has no clock face: it sits at the left of the bottom strip, and on the sky)
  if (!V.coach) lastCoach = null;
  if (!S.over && !V.coach) { ctx.fillStyle = 'rgba(242,229,199,0.8)'; ctx.font = '600 13px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillText('Night ' + S.night, 12 + stripLeft(S, L), L.footY + (L.H - L.footY) / 2); }
}

// Who is coming (the flat window, 8 Dec; the 3D window has had it since 3 Dec): for the twenty seconds before an arrival steps onto
// the far row it can be seen walking in from the horizon, small, then larger, so a new player's first second shows somebody and
// not an empty plain. The picture's own: nothing out there can be thrown at. (A Tide comes up out of the ground: not shown.)
const COMING = { Usher: ['usher', 3], Twins: ['twins', 2], 'Moth Choir': ['moths', 4], 'The Weather': ['weather', 3], 'The Creditor': ['creditor', 3], 'The Appetite': ['appetite', 1], 'The Landlord': ['landlord', 12] };
function drawComing(ctx, S, L, V) {
  const tk = S.tick + V.alpha, far = 8 * U - U / 2, yr = windowXY(L, 0, far)[1], list = [];
  for (const e of S.schedule || []) if (COMING[e.type] && e.tick > tk && e.tick - tk <= 600) list.push(e);
  list.sort((a, b) => b.tick - a.tick); // the farthest first
  for (const e of list) {
    const q = Math.pow((e.tick - tk) / 600, 1.5), y = lerp(yr, L.skyH + 1, q), sc = depthScale(far) * lerp(1, 0.55, q), s = L.cw * FIG_W * sc, ph = (e.tick - tk) / 14;
    const [kind, n] = COMING[e.type], c0 = kind === 'twins' && e.col === 3 ? 2 : e.col;
    for (const c of kind === 'twins' ? [c0, 6 - c0] : kind === 'landlord' ? [3] : [c0]) {
      const v = { id: -1, kind, state: 'walk', stack: new Array(n).fill(0), captive: -1, solid: false, x: c * U + U / 2, z: far }, x = (c + 0.5) * L.cw;
      if (kind === 'landlord') drawLandlord(ctx, S, v, L, y, sc, ph, 0, false);
      else if (kind === 'twins') drawTwin(ctx, S, v, x, y, s, ph, 0, false);
      else if (kind === 'moths') drawMoths(ctx, v, x, y, s, V.now / 300, false);
      else if (kind === 'weather') drawWeather(ctx, v, x, y, s, V.now / 200, 0, false, S);
      else if (kind === 'creditor') drawCreditor(ctx, v, x, y, s, ph, 0, false);
      else if (kind === 'appetite') drawAppetite(ctx, S, v, x, y, s, ph, 0, false);
      else drawUsher(ctx, v, x, y, s, ph, 0, false);
    }
  }
}
// two tiny clock hands on a small paper dial (ten past ten, so they never read as a letter); `flat` squashes the dial onto the ground
function clockHands(ctx, x, y, r, flat) {
  const f = flat || 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(1, f);
  ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 1.2 / f; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1.3, r * 0.2) / f; ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(r * 0.72 * Math.cos(-0.52), r * 0.72 * Math.sin(-0.52)); // long hand toward two
  ctx.moveTo(0, 0); ctx.lineTo(r * 0.5 * Math.cos(-2.6), r * 0.5 * Math.sin(-2.6)); ctx.stroke(); // short hand toward ten
  ctx.restore();
}
// a Bent shelf's eighth slot is drawn in the tool row's column 5 (an empty outline before), so the seven keep their columns
export const EIGHTH_COL = 5, LAMP_COL = 1;
const eighthY = (L) => (S0 && S0.night >= 6 ? Math.max(L.footY - 2, L.H - L.tray) : L.toolY); // night six: the clock takes column 5, the slot hangs below
const eighthX = (L) => (S0 && S0.night >= 6 ? 0 : EIGHTH_COL * L.cw); // night six: under the sack, at the left of the bottom strip (the pause button and the speaker hold its right)
function slotBox(L, i) { return i === 7 ? [eighthX(L), eighthY(L)] : [i * L.cw, L.shelfY]; }
function slotCentre(L, kind, i) { if (kind === 'shelf' && i === 7) return [eighthX(L) + L.cw / 2, eighthY(L) + L.tray / 2]; return [i * L.cw + L.cw / 2, (kind === 'shelf' ? L.shelfY : L.toolY) + L.tray / 2]; }
function drawFlight(ctx, S, L, V, t, f) {
  const p = Math.max(0, Math.min(1, (S.tick + V.alpha - (f.land - 12)) / 12));
  const s = Math.min(L.cw, L.ch) * 0.78;
  let tx, tyT, tyW, sc = 1;
  if (f.roof) { tx = L.house.x + L.house.w / 2; tyT = L.sy; tyW = L.sy - L.sill / 2; }
  else { const c = f.cell % 7, r = Math.trunc(f.cell / 7); tx = (c + 0.5) * L.cw; tyT = L.tableTop + (r + 0.5) * L.ch; tyW = L.sy - L.sill / 2 - (r + 0.5) * L.wch; sc = depthScale((r + 0.5) * U); }
  const [sx, syy] = slotCentre(L, f.from === 'sack' ? 'tool' : 'shelf', f.from === 'sack' ? 0 : f.from);
  // table: an arc from the tray, its shadow already on the target
  ctx.save(); ctx.globalAlpha = 0.25 + 0.5 * p; ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(tx, tyT + 2, s * 0.32 * (0.4 + 0.6 * p), s * 0.2, 0, 0, 7); ctx.fill(); ctx.restore();
  { // in the 3D look what flies over the table is the piece itself, not a paper counter
    const fx = lerp(sx, tx, p), fy = lerp(syy, tyT, p) - Math.sin(p * Math.PI) * L.ch * 2, fs = pieceSize(L) * (1 + 0.35 * Math.sin(p * Math.PI));
    if (!(V.win3d && V.win3d.mini && drawSlotPiece(ctx, V.win3d, t, fx, fy + fs * 0.45, fs * 1.25, fs * 1.25))) drawCounter(ctx, t, fx, fy, fs);
  }
  // window: it falls out of the sky onto the same column
  if (V.win3d) return;
  const ws = L.cw * 0.62 * sc;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L.W, L.view + L.sill); ctx.clip();
  ctx.globalAlpha = 0.2 + 0.4 * p; ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(tx, tyW, ws * 0.35 * (0.3 + 0.7 * p), ws * 0.1, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  drawForm(ctx, t, tx, tyW - (1 - p) * (1 - p) * L.view, ws, 0);
  ctx.restore();
}
function drawSill(ctx, S, L, V) {
  const { W, sy, sill, house } = L;
  const y0 = sy - sill / 2;
  if (V.win3d && V.win3d.mini) { // the 3D look: a wooden sill whose lip catches the room's lamp, a shadow where the table meets it
    const g = ctx.createLinearGradient(0, y0, 0, y0 + sill); g.addColorStop(0, '#93683D'); g.addColorStop(0.22, '#7A5431'); g.addColorStop(1, '#4C321E');
    ctx.fillStyle = g; ctx.fillRect(0, y0, W, sill);
    ctx.fillStyle = 'rgba(255,226,170,0.42)'; ctx.fillRect(0, y0, W, 1.5);
    ctx.fillStyle = 'rgba(12,6,3,0.5)'; ctx.fillRect(0, y0 + sill - 2.5, W, 2.5);
  } else {
  ctx.fillStyle = '#7B5236'; ctx.fillRect(0, y0, W, sill);
  ctx.fillStyle = '#5E3D28'; ctx.fillRect(0, y0, W, 3); ctx.fillRect(0, y0 + sill - 3, W, 3);
  }
  const waiting = S.guests.length > 0 && !S.latchOpen;
  if (waiting) { const k = 0.35 + 0.25 * Math.sin(V.now / 250); ctx.fillStyle = `rgba(231,185,67,${k})`; ctx.fillRect(0, y0 + 3, W, sill - 6); }
  if (S.latchOpen) { ctx.fillStyle = 'rgba(231,185,67,0.85)'; ctx.fillRect(0, y0 + sill / 2 - 2, W, 4); }
  // the model house over column 3: roof, walls, a window that is shut or open
  if (TOYWIN && drawProp(ctx, TOYWIN, 4, house.x + house.w / 2, y0 + sill - 1, house.w * 0.74, sill * 1.2, S.latchOpen ? 1 : 0, false)) return; // the 3D look: a small house of its own, its window lit while the latch is open
  const hx = house.x + house.w * 0.18, hw = house.w * 0.64, hy = y0 + 4, hh = sill - 8;
  ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
  ctx.fillRect(hx, hy + hh * 0.35, hw, hh * 0.65); ctx.strokeRect(hx, hy + hh * 0.35, hw, hh * 0.65);
  ctx.fillStyle = VERM; ctx.beginPath(); ctx.moveTo(hx - 4, hy + hh * 0.4); ctx.lineTo(hx + hw / 2, hy - 2); ctx.lineTo(hx + hw + 4, hy + hh * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke();
  const wx = hx + hw / 2 - 5, wy = hy + hh * 0.5, ww = 10, wh = hh * 0.42;
  ctx.fillStyle = S.latchOpen ? YOLK : INK; ctx.fillRect(wx, wy, ww, wh);
  if (!S.latchOpen) { ctx.strokeStyle = YOLK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke(); }
  else { ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx - 5, wy + 2); ctx.lineTo(wx - 5, wy + wh + 2); ctx.lineTo(wx, wy + wh); ctx.moveTo(wx + ww, wy); ctx.lineTo(wx + ww + 5, wy + 2); ctx.lineTo(wx + ww + 5, wy + wh + 2); ctx.lineTo(wx + ww, wy + wh); ctx.stroke(); }
}
function drawGuests(ctx, S, L, V) {
  const order = [3, 2, 4];
  const y = L.sy - L.sill / 2 - 2;
  for (let i = Math.min(3, S.guests.length) - 1; i >= 0; i--) {
    if (V.win3d && V.win3d.peep()) break; // the 3D window shows them in peepholes of its own (if that small program could not be built, they are drawn here, flat)
    const t = S.things[S.guests[i]];
    // the knock: its own rhythm, a lean toward the glass for each tap, then a rest
    const beat = knockLean(t.knock, (V.now + t.id * 977) % 3600);
    const s = L.cw * 1.15 * (i ? 0.85 : 1);
    const x = (order[i] + 0.5) * L.cw;
    ctx.save(); ctx.translate(x, y); ctx.scale(1 + beat * 0.06, 1 + beat * 0.06); drawForm(ctx, t, 0, 0, s, 0); ctx.restore();
    if (beat > 0.6) { ctx.strokeStyle = PAPER; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + s * 0.35, y - s * 0.5); ctx.lineTo(x + s * 0.5, y - s * 0.6); ctx.moveTo(x + s * 0.36, y - s * 0.38); ctx.lineTo(x + s * 0.54, y - s * 0.38); ctx.stroke(); }
  }
  // more than three waiting: the count of the rest in a small paper tab, ink on paper (round three)
  if (S.guests.length > 3) {
    const txt = '+' + (S.guests.length - 3);
    ctx.font = '600 15px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = Math.max(26, ctx.measureText(txt).width + (V.win3d && V.win3d.mini ? 18 : 12)), th = 22, tx = 5.5 * L.cw - tw / 2, ty = y - th - 4;
    if (V.win3d && V.win3d.mini) { // the 3D look: a small brass plate screwed to the frame, its number engraved
      const g = ctx.createLinearGradient(0, ty, 0, ty + th); g.addColorStop(0, '#D9B463'); g.addColorStop(0.5, '#B58A3A'); g.addColorStop(1, '#8A6527');
      ctx.fillStyle = 'rgba(10,6,3,0.45)'; ctx.beginPath(); ctx.rect(tx + 1, ty + 2, tw, th); ctx.fill();
      ctx.fillStyle = g; ctx.beginPath(); ctx.rect(tx, ty, tw, th); ctx.fill();
      ctx.strokeStyle = 'rgba(60,38,12,0.9)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = 'rgba(255,240,200,0.55)'; ctx.fillRect(tx + 4, ty + 1.5, tw - 8, 1);
      ctx.fillStyle = 'rgba(50,30,10,0.8)'; for (const sx of [tx + 3.5, tx + tw - 3.5]) { ctx.beginPath(); ctx.arc(sx, ty + th / 2, 1.1, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,236,190,0.5)'; ctx.fillText(txt, tx + tw / 2, ty + th / 2 + 2);
      ctx.fillStyle = '#2E1C0A'; ctx.fillText(txt, tx + tw / 2, ty + th / 2 + 1);
    } else {
    ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.fillRect(tx, ty, tw, th); ctx.strokeRect(tx, ty, tw, th);
    ctx.fillStyle = INK; ctx.fillText(txt, tx + tw / 2, ty + th / 2 + 1);
    }
  }
}
function knockLean(knock, ms) {
  let t = 0;
  for (const c of knock) { const d = c === 'L' ? 380 : 180; if (ms < t + d) { const q = (ms - t) / d; return q < 0.5 ? Math.sin(q * Math.PI * 2) : 0; } t += d + 60; }
  return 0;
}
function drawTrays(ctx, S, L, V) {
  const { W, cw, tray, shelfY, toolY } = L;
  const toy = !!(V.win3d && V.win3d.mini);
  if (toy) { // the 3D look: the shelf is a dark niche in the same wood as the table, its board catching the lamp
    const g = ctx.createLinearGradient(0, shelfY, 0, shelfY + tray); g.addColorStop(0, '#1E140E'); g.addColorStop(1, '#2E2017');
    ctx.fillStyle = '#2A1D15'; ctx.fillRect(0, shelfY, W, tray * 2 + 30);
    ctx.fillStyle = g; ctx.fillRect(0, shelfY, W, tray - 5);
    const b = ctx.createLinearGradient(0, shelfY + tray - 6, 0, shelfY + tray); b.addColorStop(0, '#8A6038'); b.addColorStop(1, '#4C321E');
    ctx.fillStyle = b; ctx.fillRect(0, shelfY + tray - 6, W, 6);
  } else {
  ctx.fillStyle = '#3A2F2A'; ctx.fillRect(0, shelfY, W, tray * 2 + 30);
  ctx.fillStyle = '#5E3D28'; ctx.fillRect(0, shelfY + tray - 5, W, 5);
  }
  const sat = S.tools.shelf.sat.length > 0;
  const bent = S.shelf.length > 7;
  for (let i = 0; i < 7; i++) {
    const x = i * cw, y = toolY;
    if (bent && i === EIGHTH_COL && S.night < 6) continue;
    ctx.setLineDash(i ? [4, 4] : []); ctx.strokeStyle = i ? 'rgba(242,229,199,0.18)' : 'rgba(242,229,199,0.35)'; ctx.lineWidth = 1;
    ctx.strokeRect(x + 3.5, y + 3.5, cw - 7, tray - 7); ctx.setLineDash([]);
  }
  if (bent) {
    // the eighth slot: a piece of shelf board hung below on a bent bracket
    const x = eighthX(L), y = eighthY(L);
    ctx.fillStyle = '#4A3A30'; ctx.fillRect(x + 2, y + 2, cw - 4, tray - 4);
    ctx.fillStyle = '#5E3D28'; ctx.fillRect(x + 2, y + tray - 7, cw - 4, 5);
    ctx.strokeStyle = '#8A6A48'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + cw / 2, (S.night >= 6 ? toolY + tray : shelfY + tray) - 2); ctx.lineTo(x + cw / 2 + 6, y + 6); ctx.lineTo(x + cw / 2, y + 12); ctx.stroke();
  }
  const telling = S.guests.map((id) => S.things[id]).find((g) => g.gTell && g.gTell.kind === 'room');
  for (let i = 0; i < S.shelf.length; i++) {
    const dx = shakeOf(V.anim, 'shelf', i, V.now);
    const [bx, by] = slotBox(L, i);
    const held = V.hold === i, x = bx + dx, y = by - (held ? 6 : 0);
    if (held) heldRing(ctx, x, y, cw, tray);
    const glow = glowOf(V.anim, i, V.now);
    if (glow) { ctx.fillStyle = `rgba(231,185,67,${0.6 * glow})`; ctx.fillRect(x + 3, y + 3, cw - 6, tray - 10); }
    ctx.strokeStyle = 'rgba(242,229,199,0.22)'; ctx.lineWidth = 1; ctx.strokeRect(x + 3.5, y + 3.5, cw - 7, tray - 12);
    const id = S.shelf[i];
    if (id && !(V.drag && V.drag.active && V.drag.from === i)) { const s = Math.min(cw, tray) * 0.62; if (!(toy && drawSlotPiece(ctx, V.win3d, S.things[id], x + cw / 2, y + tray - 9, cw * 0.84, tray * 0.76))) drawForm(ctx, S.things[id], x + cw / 2, y + tray - 12, s, 0); }
  }
  // a Spare Room's tell: the slot it points at, ringed in its warning colour
  if (telling && telling.gTell.slot >= 0) { const [bx, by] = slotBox(L, telling.gTell.slot); ctx.strokeStyle = '#E7B943'; ctx.lineWidth = 3; ctx.setLineDash([6, 4]); ctx.strokeRect(bx + 2, by + 2, cw - 4, tray - 8); ctx.setLineDash([]); }
  // a Bent shelf's next move: both slots get a gold bar along the bottom that fills as the swap comes, and a hook between them
  const cy = S.tools.shelf.cycle;
  if (cy) {
    const p = Math.max(0, Math.min(1, 1 - (cy.at - S.tick - V.alpha) / 600));
    const a = cy.i, b = (cy.i + 1) % S.shelf.length;
    for (const i of [a, b]) { const [bx, by] = slotBox(L, i); ctx.fillStyle = 'rgba(20,16,14,0.8)'; ctx.fillRect(bx + 5, by + tray - 18, cw - 10, 8); ctx.fillStyle = 'rgba(231,185,67,0.35)'; ctx.fillRect(bx + 6, by + tray - 17, cw - 12, 6); ctx.fillStyle = '#F2C84B'; ctx.fillRect(bx + 6, by + tray - 17, (cw - 12) * p, 6); }
    const [ax, ay] = slotCentre(L, 'shelf', a), [qx, qy] = slotCentre(L, 'shelf', b);
    ctx.strokeStyle = `rgba(242,200,75,${0.5 + 0.5 * p})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ax, ay - tray * 0.42); ctx.quadraticCurveTo((ax + qx) / 2, Math.min(ay, qy) - tray * 0.62, qx, qy - tray * 0.42); ctx.stroke();
  }
  if (S.night >= 2) {
    // the lamp token in the tool row's column 1: lit when it stands on the board, dark under a sitting Moth Choir
    const lx = LAMP_COL * cw, sat = S.tools.lamp.sat.length > 0, lift = V.hold === 'lamp' ? 6 : 0;
    ctx.fillStyle = 'rgba(242,229,199,0.08)'; ctx.fillRect(lx + 4, toolY + 4 - lift, cw - 8, tray - 8);
    if (lift) heldRing(ctx, lx, toolY - lift, cw, tray);
    newTool(ctx, S, L, V, LAMP_COL, 2);
    lampAt(ctx, lx + cw / 2, toolY + tray - 8 - lift, tray * 0.7, S.lamp.cell >= 0 && !sat, S.lamp.bent);
    if (sat) { ctx.fillStyle = 'rgba(20,18,26,0.55)'; ctx.fillRect(lx + 3, toolY + 3, cw - 6, tray - 6); drawMoths(ctx, S.visitors[S.tools.lamp.sat[0]], lx + cw / 2, toolY + tray, tray * 0.6, V.now / 300, false); }
  }
  // night one, until the first throw: the sack's own square glows, the way a new tool's does, so the one thing to touch is plain
  if (S.night === 1 && S.stats.throws === 0 && !S.over && V.hold !== 'sack') { const k = 0.2 + 0.16 * Math.sin(V.now / 260); ctx.save(); ctx.fillStyle = `rgba(231,185,67,${k})`; ctx.fillRect(3, toolY + 3, cw - 6, tray - 6); ctx.strokeStyle = 'rgba(231,185,67,0.85)'; ctx.lineWidth = 2; ctx.strokeRect(3.5, toolY + 3.5, cw - 7, tray - 7); ctx.restore(); }
  const dx = shakeOf(V.anim, 'tool', 0, V.now);
  if (V.hold === 'sack') heldRing(ctx, dx, toolY - 6, cw, tray);
  drawSack(ctx, cw / 2 + dx, toolY + tray / 2 - (V.hold === 'sack' ? 6 : 0), Math.min(cw, tray) * 0.8, S, L);
  if (sat) for (const vid of S.tools.shelf.sat) { const v = S.visitors[vid]; ctx.save(); ctx.fillStyle = 'rgba(20,18,26,0.45)'; ctx.fillRect(0, shelfY, W, tray); ctx.restore(); drawUsher(ctx, v, 3.5 * cw, shelfY + tray - 2, tray * 0.62, 0, wobbleOf(V.anim, vid, V.now), false); }
}
function drawSack(ctx, x, y, s, S) {
  ctx.save(); ctx.translate(x, y);
  if (!(TOYWIN && drawProp(ctx, TOYWIN, 1, 0, 0.5 * s, s * 1.04, s * 1.12, 0, !!(S.tools.sack && S.tools.sack.bent)))) { // night six: a Bent sack has a patch and a potato with all its eyes open
  ctx.beginPath(); ctx.moveTo(-0.32 * s, 0.4 * s); ctx.quadraticCurveTo(-0.45 * s, -0.1 * s, -0.2 * s, -0.25 * s); ctx.lineTo(0.2 * s, -0.25 * s); ctx.quadraticCurveTo(0.45 * s, -0.1 * s, 0.32 * s, 0.4 * s); ctx.closePath();
  ctx.fillStyle = '#B79C72'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
  lumpy(ctx, 0.02 * s, -0.3 * s, 0.17 * s, 0.11 * s); ctx.fillStyle = TINT.Tuber; ctx.fill(); ctx.stroke();
  }
  // recovery: a ring that closes as the sack is ready again
  const left = S.throwReadyAt - S.tick;
  if (left > 0) { ctx.strokeStyle = 'rgba(242,229,199,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0.05 * s, 0.52 * s, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - left / 24)); ctx.stroke(); }
  ctx.restore();
}
function drawAim(ctx, S, L, V) {
  const d = V.drag;
  if (V.hold !== null && V.hold !== undefined && !(d && d.active)) heldTicks(ctx, L);
  if (!d || !d.active) return;
  ctx.save();
  if (V.preview) drawPreview(ctx, S, L, V, V.preview);
  if (d.cell >= 0) {
    const [tx, ty, tw, th] = cellRect(L, d.cell, 'table'), [wx, wy, ww, wh] = cellRect(L, d.cell, 'window');
    ctx.strokeStyle = VERM; ctx.lineWidth = 2.5; ctx.strokeRect(tx + 1, ty + 1, tw - 2, th - 2); if (!V.win3d) ctx.strokeRect(wx + 1, wy + 1, ww - 2, wh - 2);
    const wp = V.win3d ? V.win3d.cellPoint(d.cell) : [wx + ww / 2, wy + wh];
    ctx.strokeStyle = 'rgba(207,89,62,0.55)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(tx + tw / 2, ty); ctx.lineTo(wp[0], wp[1]); ctx.stroke(); ctx.setLineDash([]);
  }
  if (d.roof) { const h = L.house; ctx.strokeStyle = VERM; ctx.lineWidth = 2.5; ctx.strokeRect(h.x + 2, h.y - 9, h.w - 4, h.h + 18); }
  if (d.way === 'tap') { ctx.restore(); return; } // aiming by tap: the square is under the finger, no puck
  // the aim puck, 56 px above the thumb, carrying what will be thrown
  ctx.globalAlpha = 0.95; ctx.fillStyle = 'rgba(242,229,199,0.85)'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(d.puckX, d.puckY, 16, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(d.puckX, d.puckY + 16); ctx.lineTo(d.px, d.py - 18); ctx.strokeStyle = 'rgba(39,36,44,0.4)'; ctx.stroke();
  if (d.from === 'finger') drawFingertip(ctx, d.puckX, d.puckY + 14, 14);
  else if (d.from === 'glass') glassAt(ctx, d.puckX, d.puckY + 11, 26, 1, S.glass.bent);
  else if (d.from === 'breath') breathAt(ctx, d.puckX - 3, d.puckY + 12, 30, S.breath.bent);
  else if (d.from === 'clock') clockAt(ctx, d.puckX, d.puckY, 10, S.clock.bent, S.tick / 900); // night six
  else if (d.from === 'jar' && TOYWIN) jarAt(ctx, d.puckX, d.puckY + 13, 22, 28, d.thing || (S.jar ? S.things[S.jar] : null));
  else if (d.from === 'lamp') {
    lampAt(ctx, d.puckX, d.puckY + 12, 26, true, S.lamp.bent);
  } else {
  const o = d.thing || { fam: 'Tuber', lineage: [['Tuber', '']], traits: [], mark: -1, fix: null };
  if (!(V.win3d && V.win3d.mini && drawSlotPiece(ctx, V.win3d, o, d.puckX, d.puckY + 11, 28, 24))) drawForm(ctx, o, d.puckX, d.puckY + 9, 22, 0);
  }
  ctx.restore();
}
// teaching without words: a ghost hand, a ghost finger
// a pointing hand whose fingertip is at (x, y)
function hand(ctx, x, y, alpha, press) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y + press * 3);
  ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, 4); ctx.arc(0, 4, 5, Math.PI, 0); // fingertip
  ctx.lineTo(5, 20); ctx.lineTo(9, 18); ctx.arc(11.5, 20, 3, Math.PI, 0); ctx.lineTo(14, 21); ctx.arc(16.5, 23, 3, Math.PI, 0);
  ctx.lineTo(19, 34); ctx.quadraticCurveTo(18, 44, 8, 46); ctx.lineTo(-2, 46); ctx.quadraticCurveTo(-10, 42, -11, 32);
  ctx.lineTo(-14, 24); ctx.quadraticCurveTo(-14, 20, -10, 22); ctx.lineTo(-5, 28); ctx.closePath();
  ctx.fill(); ctx.stroke();
  if (press) { ctx.strokeStyle = PAPER; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -3, 9, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  ctx.restore();
}
function drawTeach(ctx, S, L, V) {
  const T = V.teach;
  if (T.hand) {
    const p = T.hand.p, [sx, sy] = slotCentre(L, 'tool', 0), [tx, ty] = T.hand.to;
    const q = Math.min(1, Math.max(0, (p - 0.15) / 0.6));
    const e = q * q * (3 - 2 * q);
    const a = p < 0.1 ? p / 0.1 : p > 0.85 ? (1 - p) / 0.15 : 1;
    hand(ctx, lerp(sx, tx, e), lerp(sy, ty, e), a * 0.85, p > 0.15 && p < 0.8 ? 1 : 0);
    if (q > 0.05 && q < 1) { const pot = { fam: 'Tuber', lineage: [['Tuber', '']], traits: [], mark: -1, fix: null }; ctx.save(); ctx.globalAlpha = a * (TOYWIN ? 0.95 : 0.6); if (!(TOYWIN && drawSlotPiece(ctx, TOYWIN, pot, lerp(sx, tx, e) + 1, lerp(sy, ty, e) + 3, 26, 22))) drawForm(ctx, pot, lerp(sx, tx, e) + 1, lerp(sy, ty, e) + 9, 20, 0); ctx.restore(); }
  }
  if (T.finger) { const p = T.finger.p; const k = Math.sin(p * Math.PI * 2); hand(ctx, L.house.x + L.house.w * 1.7, L.sy - 2 + (k > 0 ? 0 : -k * 8), 0.9, k > 0 ? 1 : 0); }
}

// ---- M5: what is held, the previews, the bottom strip ----
// a held source: lifted 6 px inside a vermilion ring
function heldRing(ctx, x, y, cw, tray) {
  ctx.save(); ctx.fillStyle = 'rgba(207,89,62,0.18)'; ctx.fillRect(x + 2, y + 2, cw - 4, tray - 4);
  ctx.strokeStyle = VERM; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x + 2.5, y + 2.5, cw - 5, tray - 5, 8) : ctx.rect(x + 2.5, y + 2.5, cw - 5, tray - 5); ctx.stroke(); ctx.restore();
}
// something in hand: every table square shows small corner ticks (a shape, not only a colour)
function heldTicks(ctx, L) {
  ctx.save(); ctx.strokeStyle = 'rgba(207,89,62,0.75)'; ctx.lineWidth = 1.5; ctx.beginPath();
  const k = Math.min(L.cw, L.ch) * 0.16;
  for (let c = 0; c < 56; c++) {
    const [x, y, w, h] = cellRect(L, c, 'table'), a = 3;
    ctx.moveTo(x + a, y + a + k); ctx.lineTo(x + a, y + a); ctx.lineTo(x + a + k, y + a);
    ctx.moveTo(x + w - a - k, y + a); ctx.lineTo(x + w - a, y + a); ctx.lineTo(x + w - a, y + a + k);
    ctx.moveTo(x + a, y + h - a - k); ctx.lineTo(x + a, y + h - a); ctx.lineTo(x + a + k, y + h - a);
    ctx.moveTo(x + w - a - k, y + h - a); ctx.lineTo(x + w - a, y + h - a); ctx.lineTo(x + w - a, y + h - a - k);
  }
  ctx.stroke(); ctx.restore();
}
// the rules' own answer, drawn: the footprint (table and flat window), where it comes to rest (a small tick), and a faint ring
// where each carrying visitor will be at the landing; for the lamp, the cells it will light
function drawPreview(ctx, S, L, V, p) {
  const wheres = V.win3d ? ['table'] : ['table', 'window'];
  if (p.press && p.press.length) { // the finger: the one square
    for (const c of p.press) for (const w of wheres) { const [x, y, ww, hh] = cellRect(L, c, w); ctx.fillStyle = 'rgba(233,201,166,0.35)'; ctx.fillRect(x, y, ww, hh); }
    return;
  }
  if (p.gust && p.gust.length) { drawGustPreview(ctx, S, L, V, p); return; } // night five: the breath's line
  if (p.clock && p.clock.length) { drawClockPreview(ctx, S, L, V, p); return; } // night six: the row
  if (p.pour && p.pour.length) { // the glass: the cells it will rain on
    for (const c of p.pour) for (const w of wheres) { const [x, y, ww, hh] = cellRect(L, c, w); ctx.fillStyle = 'rgba(95,168,200,0.35)'; ctx.fillRect(x, y, ww, hh); ctx.strokeStyle = 'rgba(95,168,200,0.8)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.strokeRect(x + 3, y + 3, ww - 6, hh - 6); ctx.setLineDash([]); }
    return;
  }
  if (p.lamp.length) {
    ctx.fillStyle = 'rgba(255,238,175,0.3)';
    for (const c of p.lamp) for (const w of wheres) { const [x, y, ww, hh] = cellRect(L, c, w); ctx.fillRect(x, y, ww, hh); }
    return;
  }
  for (const c of p.foot) for (const w of wheres) {
    const [x, y, ww, hh] = cellRect(L, c, w);
    ctx.fillStyle = 'rgba(207,89,62,0.16)'; ctx.fillRect(x, y, ww, hh);
    ctx.strokeStyle = 'rgba(207,89,62,0.6)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.strokeRect(x + 3, y + 3, ww - 6, hh - 6); ctx.setLineDash([]);
  }
  for (const c of p.rings) {
    const [x, y, w, h] = cellRect(L, c, 'table');
    // paper under ink, so the ring shows on the paper and on a visitor's dark disc alike
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w * 0.4, h * 0.4, 0, 0, 7);
    ctx.strokeStyle = 'rgba(242,229,199,0.85)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(39,36,44,0.7)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
  }
  if (p.rest >= 0 && p.rest !== V.drag.cell) {
    const [x, y, w, h] = cellRect(L, p.rest, 'table'), cx = x + w / 2, cy = y + h / 2, k = Math.min(w, h) * 0.18;
    // where it will come to rest: a small ring with a dot (it was a check mark, which read as "correct"); pale on the dark board
    ctx.strokeStyle = V.win3d && V.win3d.mini ? PAPER : INK; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, k * 0.9, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, 2, 0, 7); ctx.fill();
  }
}
// the bottom strip: the one line of words (two lines if it cannot fit between the night's number and the pause button) and
// the pause button, two bars, left of the speaker
// The coach line (first night, and the new tool's dusk): an instruction, not a caption. Cream, weight 600, on a soft dark pill,
// up to two lines, across the strip from its left edge to the pause button (the night's number gives way while it shows).
let lastCoach = null;
export function coachBox() { return lastCoach; }
function coachFit(ctx, text, room) {
  for (const px of [14, 13, 12, 11]) {
    ctx.font = '600 ' + px + 'px system-ui, sans-serif';
    if (ctx.measureText(text).width <= room) return { px, lines: [text] };
    const w = text.split(' '); let a = '', i = 0;
    // break after a full stop when the first sentence fits, else at the last word that fits
    const dot = text.indexOf('. ');
    if (dot > 0 && ctx.measureText(text.slice(0, dot + 1)).width <= room && ctx.measureText(text.slice(dot + 2)).width <= room) return { px, lines: [text.slice(0, dot + 1), text.slice(dot + 2)] };
    while (i < w.length && ctx.measureText(a + (a ? ' ' : '') + w[i]).width <= room) a += (a ? ' ' : '') + w[i++];
    const b = w.slice(i).join(' ');
    if (a && ctx.measureText(b).width <= room) return { px, lines: [a, b] };
  }
  return { px: 11, lines: [text] };
}
function drawCoach(ctx, S, L, V) {
  const x0 = 6 + stripLeft(S, L), x1 = (V.pauseRect ? V.pauseRect.x : L.W) - 4, padX = 10;
  const fit = coachFit(ctx, V.coach, x1 - x0 - 2 * padX), lh = fit.px + 4;
  ctx.font = '600 ' + fit.px + 'px system-ui, sans-serif';
  const textW = Math.max(...fit.lines.map((t) => ctx.measureText(t).width));
  const pw = Math.min(x1 - x0, textW + 2 * padX), ph = fit.lines.length * lh + 12;
  const px = x0, py = L.footY + (L.H - L.footY - ph) / 2;
  ctx.fillStyle = 'rgba(20,16,14,0.78)'; ctx.strokeStyle = 'rgba(242,229,199,0.22)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(px, py, pw, ph, ph / 2 > 18 ? 14 : ph / 2) : ctx.rect(px, py, pw, ph); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#F2E5C7'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  fit.lines.forEach((t, i) => ctx.fillText(t, px + padX, py + 6 + lh * (i + 0.5)));
  lastCoach = { text: V.coach, lines: fit.lines, px: fit.px, pill: [px, py, pw, ph], textW, room: x1 - x0 - 2 * padX, strip: [L.footY, L.H] };
}
function drawStrip(ctx, S, L, V) {
  const W = L.W, mid = L.footY + (L.H - L.footY) / 2;
  ctx.save();
  if (V.coach) drawCoach(ctx, S, L, V);
  else if (V.footLine) {
    ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = V.hold !== null && V.hold !== undefined ? 'rgba(242,229,199,0.95)' : 'rgba(242,229,199,0.55)';
    const x0 = (S.over ? 12 : 70) + stripLeft(S, L), x1 = V.pauseRect ? V.pauseRect.x - 4 : W - 12, room = x1 - x0, cx = (x0 + x1) / 2;
    if (ctx.measureText(V.footLine).width <= room) ctx.fillText(V.footLine, cx, mid);
    else {
      // two lines: break at the first " · ", else at ": ", else at the last word that still fits
      const t = V.footLine;
      let a = t, b = '';
      const cut = t.indexOf(' · ') > 0 ? [t.indexOf(' · '), 3] : t.indexOf(': ') > 0 ? [t.indexOf(': ') + 1, 1] : null;
      if (cut && ctx.measureText(t.slice(0, cut[0])).width <= room) { a = t.slice(0, cut[0]); b = t.slice(cut[0] + cut[1]); }
      else { const w = t.split(' '); a = ''; let i = 0; while (i < w.length && ctx.measureText(a + (a ? ' ' : '') + w[i]).width <= room) a += (a ? ' ' : '') + w[i++]; b = w.slice(i).join(' '); }
      ctx.fillText(a, cx, mid - 8, room); if (b) ctx.fillText(b, cx, mid + 8, room);
    }
  }
  const r = V.pauseRect;
  if (r) {
    ctx.fillStyle = 'rgba(242,229,199,0.55)';
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    ctx.fillRect(cx - 7, cy - 8, 4.5, 16); ctx.fillRect(cx + 2.5, cy - 8, 4.5, 16);
  }
  ctx.restore();
}

// ---------- M6a: the finger, the Press forms, the Twins (flat pictures) ----------
const FINGER_COL = 2, SKIN = '#E9C9A6';
// a fingertip, nail up, its tip at (0,0) pointing down; s is its width
export function drawFingertip(ctx, x, y, s, alpha) {
  if (TOYWIN && drawFinger(ctx, TOYWIN, x, y, s * 1.25, alpha)) return; // the 3D look: the same fingertip the window shows
  ctx.save(); ctx.globalAlpha = alpha === undefined ? 1 : alpha; ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(-s / 2, -s * 2.2); ctx.lineTo(-s / 2, -s * 0.5); ctx.arc(0, -s * 0.5, s / 2, Math.PI, 0, true); ctx.lineTo(s / 2, -s * 2.2); ctx.closePath();
  fillStroke(ctx, SKIN, Math.max(1.5, s * 0.08));
  ctx.beginPath(); ctx.ellipse(0, -s * 0.72, s * 0.28, s * 0.36, 0, 0, 7); fillStroke(ctx, '#F6E6D6', 1);
  ctx.strokeStyle = 'rgba(39,36,44,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 1.55); ctx.quadraticCurveTo(0, -s * 1.45, s * 0.3, -s * 1.55); ctx.stroke();
  ctx.restore();
}
// the token in the tool row's column 2: a fingertip on a pad; lifted in hand; a ring that closes over its 60 tick recovery
function drawFingerToken(ctx, S, L, V) {
  if (S.night < 3) return;
  newTool(ctx, S, L, V, FINGER_COL, 3);
  const { cw, tray, toolY } = L, dx = shakeOf(V.anim, 'tool', FINGER_COL, V.now);
  const x = FINGER_COL * cw + dx, lift = V.hold === 'finger' ? 6 : 0, y = toolY - lift;
  ctx.fillStyle = 'rgba(242,229,199,0.08)'; ctx.fillRect(x + 4, y + 4, cw - 8, tray - 8);
  if (lift) heldRing(ctx, x, y, cw, tray);
  const busy = !(V.drag && V.drag.active && V.drag.from === 'finger');
  if (busy) drawFingertip(ctx, x + cw / 2, y + tray - 10, Math.min(cw, tray) * 0.3);
  const left = S.finger.readyAt - S.tick;
  if (left > 0) { ctx.strokeStyle = 'rgba(242,229,199,0.75)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x + cw / 2, y + tray / 2, Math.min(cw, tray) * 0.42, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - left / 60)); ctx.stroke(); }
  if (S.tools.finger.sat.length) { ctx.fillStyle = 'rgba(20,18,26,0.55)'; ctx.fillRect(x + 3, y + 3, cw - 6, tray - 6); }
}
// a press landing: the fingertip comes down on the square for a third of a second (table, and the flat window)
function drawPresses(ctx, S, L, V) {
  for (const r of (V.anim.presses || [])) {
    const p = Math.max(0, Math.min(1, (V.now - r.t0) / 333));
    const down = p < 0.5 ? p * 2 : 1, a = p < 0.7 ? 1 : (1 - p) / 0.3;
    for (const where of (V.win3d ? ['table'] : ['table', 'window'])) {
      const [x, y, w, h] = cellRect(L, r.cell, where), s = Math.min(w, h) * (where === 'table' ? 0.55 : 0.9);
      const ty = y + h * 0.75, from = ty - h * 1.2;
      ctx.save(); ctx.globalAlpha = 0.35 * a; ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x + w / 2, ty, s * 0.5 * down, s * 0.18 * down, 0, 0, 7); ctx.fill(); ctx.restore();
      drawFingertip(ctx, x + w / 2, lerp(from, ty, down), s, a);
    }
  }
}
// Yolk Sun: a cracked shell low down, the yolk risen above it with short rays
function drawYolkSun(ctx, s) {
  ctx.beginPath(); ctx.moveTo(-0.26 * s, -0.2 * s); ctx.quadraticCurveTo(-0.26 * s, 0, 0, 0); ctx.quadraticCurveTo(0.26 * s, 0, 0.26 * s, -0.2 * s);
  ctx.lineTo(0.15 * s, -0.12 * s); ctx.lineTo(0.06 * s, -0.22 * s); ctx.lineTo(-0.05 * s, -0.12 * s); ctx.lineTo(-0.15 * s, -0.22 * s); ctx.closePath(); fillStroke(ctx, TINT.Egg, Math.max(1, s * 0.05));
  ctx.strokeStyle = '#F2C84B'; ctx.lineWidth = Math.max(1.5, s * 0.05); ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.moveTo(Math.cos(a) * 0.26 * s, -0.62 * s + Math.sin(a) * 0.26 * s); ctx.lineTo(Math.cos(a) * 0.36 * s, -0.62 * s + Math.sin(a) * 0.36 * s); }
  ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -0.62 * s, 0.19 * s, 0, 7); fillStroke(ctx, YOLK, Math.max(1, s * 0.05));
}
// the three new ground fixtures, on the table (a tile per cell) and lying on the ground in the flat window. True if drawn.
function drawGroundM6a(ctx, S, L, V, id, cells, toy) {
  const t = S.things[id], e = t.fix.effect;
  if (e !== 'salt' && e !== 'fast' && e !== 'hold') return false;
  if (toy && e !== 'salt') return true; // in the 3D look The Apology and Welcome Tongue are baked pieces (table3d.js)
  for (const where of (V.win3d ? ['table'] : ['table', 'window'])) for (const c of cells) {
    const [x, y, w, h] = cellRect(L, c, where), m = Math.min(w, h);
    const cx = x + w / 2, cy = y + h * (where === 'table' ? 0.5 : 0.72);
    ctx.save();
    if (e === 'salt') {
      // Salt: a white crust with grey crystals; its middle cell (the Bone) a little whiter
      ctx.fillStyle = c === t.cell ? 'rgba(250,250,246,0.95)' : 'rgba(240,240,234,0.85)'; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
      ctx.strokeStyle = 'rgba(39,36,44,0.45)'; ctx.lineWidth = 1; ctx.strokeRect(x + 2.5, y + 2.5, w - 5, h - 5);
      ctx.fillStyle = '#A9AAB2';
      for (let k = 0; k < 7; k++) { const px = x + 5 + ((k * 37 + c * 13) % 100) / 100 * (w - 10), py = y + 5 + ((k * 61 + c * 7) % 100) / 100 * (h - 10), r = 1.4 + (k % 3); ctx.fillRect(px - r / 2, py - r / 2, r, r); }
    } else if (e === 'fast') {
      // Welcome Tongue: a mouth low in the cell with a long pink tongue lolling out of it toward the house, spoon-wide at the tip,
      // a crease down its middle (it was a round-topped slab and read as a gravestone)
      const tw = m * 0.2, tl = h * (where === 'table' ? 0.62 : 0.42), my = cy + tl * 0.45, ty = my - tl;
      ctx.beginPath(); ctx.ellipse(cx, my, tw * 1.9, tw * 0.75, 0, 0, 7); fillStroke(ctx, '#5A2430', 1.5);
      ctx.beginPath(); ctx.moveTo(cx - tw * 0.9, my); ctx.bezierCurveTo(cx - tw * 0.9, my - tl * 0.5, cx - tw * 1.6, ty + tw * 0.4, cx - tw * 0.9, ty);
      ctx.quadraticCurveTo(cx, ty - tw * 0.9, cx + tw * 0.9, ty); ctx.bezierCurveTo(cx + tw * 1.6, ty + tw * 0.4, cx + tw * 0.9, my - tl * 0.5, cx + tw * 0.9, my); ctx.closePath();
      fillStroke(ctx, '#E58A8F', 1.5);
      ctx.strokeStyle = 'rgba(39,36,44,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, my - 2); ctx.lineTo(cx, ty + tw * 0.3); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(cx, my + tw * 0.1, tw * 1.9, tw * 0.75, 0, 0.15, Math.PI - 0.15); ctx.stroke(); // the lower lip over the tongue's root
    } else {
      // The Apology: two clasped hands, very sorry; a sweat drop; once it has caught a visitor the drop is gone and it holds on
      const s = m * (where === 'table' ? 0.36 : 0.32);
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + sd * s * 0.32, cy, s * 0.42, s * 0.62, sd * 0.35, 0, 7); fillStroke(ctx, SKIN, 1.5); }
      ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); for (let k = -1; k <= 1; k++) { ctx.moveTo(cx - s * 0.25, cy + k * s * 0.22); ctx.lineTo(cx + s * 0.25, cy + k * s * 0.22); } ctx.stroke();
      if (!t.fix.caught) { ctx.fillStyle = '#8FC3E0'; ctx.beginPath(); ctx.arc(cx + s * 0.85, cy - s * 0.55, s * 0.13, 0, 7); ctx.fill(); ctx.stroke(); }
    }
    ctx.restore();
  }
  if (t.fix.cells.indexOf(t.cell) >= 0 && t.mark >= 0) { const [x, y, w] = cellRect(L, t.cell, 'table'); markGlyph(ctx, t.mark, x + w - 9, y + 9, Math.min(w, L.ch) * 0.5); }
  return true;
}
// a twin, in the window: a thin tall figure, one arm raised; the right-hand twin is the mirror image of the left. Bulges down its
// side, one per Thing inside; a captive's bulge is ringed in vermilion. Reaching: the arm stretches toward the cell it took from.
export function drawTwin(ctx, S, v, x, y, s, phase, wobble, husk) {
  ctx.save(); ctx.translate(x, y);
  const m = (v.x >> 16) > 3 ? -1 : 1, lw = Math.max(1, s * 0.05);
  if (husk) { ctx.restore(); drawArch(ctx, x, y, s, m); return; }
  ctx.scale(m, 1);
  const sw = Math.sin(phase) * 0.1 * s, by = -1.0 * s + Math.sin(wobble * 20) * wobble * 0.1 * s;
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, s * 0.06); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-0.06 * s, -0.7 * s); ctx.lineTo(-0.12 * s + sw, 0); ctx.moveTo(0.06 * s, -0.7 * s); ctx.lineTo(0.12 * s - sw, 0); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, by, 0.14 * s, 0.4 * s, 0, 0, 7); fillStroke(ctx, '#C7B6D6', lw);
  ctx.beginPath(); ctx.arc(0, by - 0.52 * s, 0.11 * s, 0, 7); fillStroke(ctx, '#C7B6D6', lw);
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0.04 * s, by - 0.54 * s, 0.022 * s + 0.6, 0, 7); ctx.fill();
  const reaching = v.reachUntil > S.tick;
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.2, s * 0.045); ctx.beginPath(); ctx.moveTo(0.1 * s, by - 0.25 * s);
  if (reaching) ctx.lineTo(0.75 * s, by - 0.1 * s); else ctx.lineTo(0.3 * s, by - 0.7 * s);
  ctx.stroke();
  const n = v.stack.length;
  for (let i = 0; i < n; i++) {
    ctx.beginPath(); ctx.arc(-0.16 * s, by - 0.25 * s + i * 0.2 * s, 0.08 * s, 0, 7); fillStroke(ctx, '#C7B6D6', lw);
    if (v.stack[i] === v.captive) { ctx.strokeStyle = VERM; ctx.lineWidth = Math.max(1.5, s * 0.05); ctx.stroke(); }
  }
  ctx.restore();
}
// an arch: two posts and a curve, the way through drawn as a dark gap
export function drawArch(ctx, x, y, s, dir) { // dir: 1 the way through leads right, -1 left (to the mirrored column)
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(-0.4 * s, 0); ctx.lineTo(-0.4 * s, -0.7 * s); ctx.arc(0, -0.7 * s, 0.4 * s, Math.PI, 0); ctx.lineTo(0.4 * s, 0); ctx.lineTo(0.24 * s, 0); ctx.lineTo(0.24 * s, -0.7 * s);
  ctx.arc(0, -0.7 * s, 0.24 * s, 0, Math.PI, true); ctx.lineTo(-0.24 * s, 0); ctx.closePath();
  fillStroke(ctx, '#C7B6D6', Math.max(1.2, s * 0.05));
  ctx.strokeStyle = 'rgba(39,36,44,0.6)'; ctx.lineWidth = 1; const q = dir < 0 ? -1 : 1; ctx.beginPath(); ctx.moveTo(-0.12 * s * q, -0.25 * s); ctx.lineTo(0.12 * s * q, -0.25 * s); ctx.lineTo(0.05 * s * q, -0.3 * s); ctx.moveTo(0.12 * s * q, -0.25 * s); ctx.lineTo(0.05 * s * q, -0.2 * s); ctx.stroke();
  ctx.restore();
}
// a twin on the table: a narrow lilac lozenge, mirrored eyes, a pip per Thing inside (the captive's ringed); its husk an arch
export function drawTwinPiece(ctx, S, v, x, y, d, wobble) {
  if (v.state === 'husk') { drawArch(ctx, x, y + d * 0.35, d * 0.75, (v.x >> 16) > 3 ? -1 : (v.x >> 16) < 3 ? 1 : 0); return; }
  ctx.save(); ctx.translate(x, y + Math.sin(wobble * 20) * wobble * 2);
  const w = d * 0.32, h = d * 0.5, m = (v.x >> 16) > 3 ? -1 : 1;
  ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, 7); ctx.fillStyle = '#C7B6D6'; ctx.fill(); ctx.lineWidth = Math.max(2.5, d * 0.09); ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(m * w * 0.3, -h * 0.55, Math.max(1.4, d * 0.05), 0, 7); ctx.fill();
  const n = v.stack.length, pr = Math.max(2.4, d * 0.08);
  for (let i = 0; i < n; i++) {
    ctx.beginPath(); ctx.arc(0, -h * 0.2 + i * pr * 2.4, pr, 0, 7); ctx.fillStyle = PAPER; ctx.fill();
    ctx.lineWidth = v.stack[i] === v.captive ? 2.5 : 1.5; ctx.strokeStyle = v.stack[i] === v.captive ? VERM : INK; ctx.stroke();
  }
  ctx.restore();
}
// the reach (at least 20 ticks): a dashed vermilion arm from the twin to the cell it took its captive from
function drawReaches(ctx, S, L, V) {
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.kind !== 'twins' || !(v.reachUntil > S.tick) || v.reachFrom < 0) continue;
    for (const where of (V.win3d ? ['table'] : ['table', 'window'])) {
      const [x, y, w, h] = cellRect(L, v.reachFrom, where);
      const [vx, vy] = where === 'table' ? tableXY(L, v.x, Math.min(v.z, 8 * U - U / 2)) : windowXY(L, v.x, v.z);
      ctx.save(); ctx.strokeStyle = VERM; ctx.lineWidth = 3; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(vx, vy - (where === 'window' ? 20 : 0)); ctx.lineTo(x + w / 2, y + h / 2); ctx.stroke();
      ctx.setLineDash([]); ctx.strokeRect(x + 3, y + 3, w - 6, h - 6); ctx.restore();
    }
  }
}
// the twin sitting on the window latch: a small figure on the sill, over the latch
function drawLatchSitter(ctx, S, L, V) {
  const sat = S.tools.latch ? S.tools.latch.sat : [];
  // beside the model house, not over it: the first twin to its left, the second to its right
  sat.forEach((vid, i) => drawTwin(ctx, S, S.visitors[vid], i ? L.house.x + L.house.w + 12 : L.house.x - 12, L.sy + 2, L.cw * 0.55, 0, wobbleOf(V.anim, vid, V.now), false));
}
// a visitor held by The Apology: on the table its disc covers the hands, so two small clasped hands are drawn over its rim
function drawHeld(ctx, S, L, V) {
  const d = Math.min(L.cw, L.ch);
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.state !== 'walk' || !(v.heldUntil > S.tick)) continue;
    const [px, py] = tableXY(L, v.x, Math.min(v.z, 8 * U - U / 2)), s = d * 0.22, y = py + d * 0.42;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(px + sd * s * 0.32, y, s * 0.42, s * 0.62, sd * 0.35, 0, 7); fillStroke(ctx, SKIN, 1.5); }
  }
}
export function drawM6a(ctx, S, L, V) { drawReaches(ctx, S, L, V); drawHeld(ctx, S, L, V); drawPresses(ctx, S, L, V); }

// The Previous Version (Bone + Time): a pale slab lying on the ground with the outline of a creature scratched into it. It
// copies its traits onto what rests on it; it is not a mat and has no clock.
function drawPreviousVersion(ctx, S, L, V, id, cells, toy) {
  const t = S.things[id];
  if (!t.fix || t.fix.kind !== 'The Previous Version') return false;
  for (const where of (V.win3d ? ['table'] : ['table', 'window'])) for (const c of cells) {
    const [x, y, w, h] = cellRect(L, c, where);
    ctx.save();
    if (where === 'table') {
      const m = Math.min(w, h) - 8, mx = x + (w - m) / 2, my = y + (h - m) / 2;
      // on the wooden board it is a pale stone let into the wood, not a paper card: a night-four table holds a dozen of them (seen in a still, 3 Dec)
      ctx.fillStyle = toy ? 'rgba(216,208,190,0.2)' : '#DDD6C6'; ctx.strokeStyle = toy ? 'rgba(226,216,194,0.5)' : INK; ctx.lineWidth = toy ? 1.2 : 1.5;
      ctx.fillRect(mx, my, m, m); ctx.strokeRect(mx, my, m, m);
      ctx.strokeStyle = toy ? 'rgba(232,224,204,0.42)' : 'rgba(39,36,44,0.45)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(mx + m * 0.5, my + m * 0.42, m * 0.26, m * 0.14, -0.2, 0, 7);
      ctx.moveTo(mx + m * 0.42, my + m * 0.58); ctx.lineTo(mx + m * 0.4, my + m * 0.8); ctx.moveTo(mx + m * 0.58, my + m * 0.56); ctx.lineTo(mx + m * 0.6, my + m * 0.8); ctx.stroke();
    } else {
      const left = x + 5, right = x + w - 5, bot = y + h * 0.9, top = y + h * 0.58, sk = (bot - top) * 0.9;
      ctx.beginPath(); ctx.moveTo(left, bot); ctx.lineTo(right, bot); ctx.lineTo(right + sk, top); ctx.lineTo(left + sk, top); ctx.closePath();
      ctx.fillStyle = '#DDD6C6'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.restore();
  }
  return true;
}
// ---------- M6b: the glass, rain, wet ground, the Water forms, The Tide (flat pictures) ----------
const GLASS_COL = 3, WATER = '#5FA8C8', WET = 'rgba(70,140,190,0.26)';
// a drinking glass, its water at `level` (0 to 1); a Bent glass leans and drips
// the glass as the room's own thing: the baked tumbler in the 3D look (its water in quarters), the flat one otherwise
function glassAt(ctx, x, y, s, level, bent) { if (!(TOYWIN && drawProp(ctx, TOYWIN, 3, x, y + s * 0.06, s * 0.82, s * 1.02, Math.round(Math.max(0, Math.min(1, level)) * 4) / 4, bent))) drawGlass(ctx, x, y, s, level, bent); }
export function drawGlass(ctx, x, y, s, level, bent) {
  ctx.save(); ctx.translate(x, y); if (bent) ctx.rotate(-0.22);
  const tw = s * 0.36, bw = s * 0.27, h = s * 0.9;
  const lw = bw + (tw - bw) * level, wy = -h * level;
  if (level > 0) { ctx.beginPath(); ctx.moveTo(-bw, 0); ctx.lineTo(bw, 0); ctx.lineTo(lw, wy); ctx.lineTo(-lw, wy); ctx.closePath(); ctx.fillStyle = WATER; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-tw, -h); ctx.lineTo(-bw, 0); ctx.lineTo(bw, 0); ctx.lineTo(tw, -h);
  ctx.strokeStyle = PAPER; ctx.lineWidth = Math.max(1.5, s * 0.05); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-tw * 0.7, -h * 0.85); ctx.lineTo(-bw * 0.7, -h * 0.15); ctx.stroke();
  if (bent) { ctx.fillStyle = WATER; ctx.beginPath(); ctx.ellipse(tw * 1.1, -h * 0.75, s * 0.05, s * 0.08, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}
// the token in the tool row's column 3: the glass, its water rising back over the 240 tick refill; lifted in hand
function drawGlassToken(ctx, S, L, V) {
  if (S.night < 4) return;
  newTool(ctx, S, L, V, GLASS_COL, 4);
  const { cw, tray, toolY } = L, dx = shakeOf(V.anim, 'tool', GLASS_COL, V.now);
  const x = GLASS_COL * cw + dx, lift = V.hold === 'glass' ? 6 : 0, y = toolY - lift;
  ctx.fillStyle = 'rgba(242,229,199,0.08)'; ctx.fillRect(x + 4, y + 4, cw - 8, tray - 8);
  if (lift) heldRing(ctx, x, y, cw, tray);
  const G = S.glass, level = G.bent ? 1 : S.tick >= G.readyAt ? 1 : Math.max(0, 1 - (G.readyAt - S.tick) / 240);
  const away = V.drag && V.drag.active && V.drag.from === 'glass';
  if (!away) glassAt(ctx, x + cw / 2, y + tray - 8, Math.min(cw, tray) * 0.78, level, G.bent);
  if (G.drunk) { ctx.fillStyle = POND; ctx.font = '600 10px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('a fish drank it', x + cw / 2, y + 11); }
  if (S.tools.glass.sat.length) { ctx.fillStyle = 'rgba(20,18,26,0.55)'; ctx.fillRect(x + 3, y + 3, cw - 6, tray - 6); }
}
// wet cells: a blue wash; rain: falling streaks over its cells; a pond: a dark round pool on its cell (table and flat window)
function drawWater(ctx, S, L, V) {
  const m = wetMap(S), toy = !!(V.win3d && V.win3d.mini);
  for (let c = 0; c < 56; c++) if (m[c]) for (const where of (V.win3d ? ['table'] : ['table', 'window'])) {
    const [x, y, w, h] = cellRect(L, c, where); ctx.fillStyle = toy ? 'rgba(90,160,210,0.22)' : WET; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  }
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.kind !== 'tide' || v.state !== 'husk') continue;
    const c = cellAt(v.x, v.z);
    for (const where of (V.win3d ? ['table'] : ['table', 'window'])) {
      const [x, y, w, h] = cellRect(L, c, where), cy = y + h * (where === 'table' ? 0.5 : 0.7);
      ctx.beginPath(); ctx.ellipse(x + w / 2, cy, w * 0.42, h * (where === 'table' ? 0.38 : 0.28), 0, 0, 7); fillStroke(ctx, '#2F6E8C', 1.5);
      ctx.strokeStyle = 'rgba(220,240,250,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x + w / 2, cy, w * 0.22, h * 0.1, 0, 0, 7); ctx.stroke();
    }
  }
  const t = V.now / 1000;
  for (const r of S.rains) {
    if (S.tick < r.at || S.tick >= r.until) continue;
    for (const where of (V.win3d ? ['table'] : ['table', 'window'])) for (const c of r.cells) {
      const [x, y, w, h] = cellRect(L, c, where);
      ctx.save(); ctx.beginPath(); ctx.rect(x, where === 'table' ? y : y - h * 1.5, w, where === 'table' ? h : h * 2.5); ctx.clip();
      ctx.strokeStyle = 'rgba(200,230,250,0.85)'; ctx.lineWidth = 1.5; ctx.beginPath();
      const hh = where === 'table' ? h : h * 2.5, y0 = where === 'table' ? y : y - h * 1.5;
      for (let k = 0; k < 6; k++) { const px = x + ((k * 29 + c * 11) % 100) / 100 * w, py = y0 + (((k * 47 + c * 5) % 100) / 100 + t * 2.2) % 1 * hh; ctx.moveTo(px, py); ctx.lineTo(px - 2, py + 7); }
      ctx.stroke(); ctx.restore();
    }
  }
}
// Potato's Breath: a grey cloud with a face over its 3x3 (table and flat window)
function drawBreaths(ctx, S, L, V) {
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (!t.fix || t.fix.effect !== 'breath') continue;
    for (const where of (V.win3d ? ['table'] : ['table', 'window'])) {
      const cells = rainCells(t.fix.cells[0], false);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const c of cells) { const [x, y, w, h] = cellRect(L, c, where); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); }
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - (where === 'window' ? (y1 - y0) * 0.2 : 0);
      ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#D8D8DE';
      for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (x1 - x0) * 0.3, cy + Math.sin(a) * (y1 - y0) * 0.28, Math.min(x1 - x0, y1 - y0) * 0.22, 0, 7); ctx.fill(); }
      if (where === 'table') { ctx.restore(); continue; } // on the table the tile shows the potato; the face is the window's
      ctx.globalAlpha = 0.85; ctx.fillStyle = INK; const r = Math.min(x1 - x0, y1 - y0);
      for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + sx * r * 0.1, cy - r * 0.05, Math.max(1.5, r * 0.025), 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.08, r * 0.05, r * 0.035, 0, 0, 7); ctx.fill(); // its mouth, breathing out
      ctx.restore();
    }
  }
}
// Coral: pink branching ground on each of its cells (table, flat window). True if drawn.
function drawGroundM6b(ctx, S, L, V, id, cells) {
  const t = S.things[id];
  if (t.fix.effect !== 'coral') return false;
  if (V.win3d && V.win3d.mini) return true; // in the 3D look Coral is a baked piece on each of its squares (table3d.js)
  for (const where of (V.win3d ? ['table'] : ['table', 'window'])) for (const c of cells) {
    const [x, y, w, h] = cellRect(L, c, where), cx = x + w / 2, by = y + h * (where === 'table' ? 0.82 : 0.85), s = Math.min(w, h) * (where === 'table' ? 0.7 : 0.9);
    ctx.save(); ctx.fillStyle = 'rgba(232,120,110,0.25)'; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
    ctx.lineCap = 'round';
    for (const [lw, col] of [[Math.max(4, s * 0.14), INK], [Math.max(2.5, s * 0.09), '#E8786E']]) {
      ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath();
      ctx.moveTo(cx, by); ctx.lineTo(cx, by - s * 0.45); ctx.moveTo(cx, by - s * 0.25); ctx.lineTo(cx - s * 0.25, by - s * 0.5);
      ctx.moveTo(cx, by - s * 0.3); ctx.lineTo(cx + s * 0.22, by - s * 0.55); ctx.moveTo(cx - s * 0.25, by - s * 0.5); ctx.lineTo(cx - s * 0.3, by - s * 0.65);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (t.mark >= 0) { const [x, y, w] = cellRect(L, t.fix.cells[0], 'table'); markGlyph(ctx, t.mark, x + w - 9, y + 9, Math.min(w, L.ch) * 0.5); }
  return true;
}
// the upright fixtures of Water: a Bloom (a big open flower) and Potato's Breath (the potato with nostrils, breathing out)
function drawFixtureM6b(ctx, o, s) {
  const k = o.fix.kind;
  if (k === 'Bloom') {
    ctx.lineWidth = Math.max(1.5, s * 0.07); ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -0.55 * s); ctx.stroke();
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 0.2 * s, -0.72 * s + Math.sin(a) * 0.2 * s, 0.14 * s, 0.1 * s, a, 0, 7); fillStroke(ctx, '#E9A0C8', Math.max(1, s * 0.04)); }
    ctx.beginPath(); ctx.arc(0, -0.72 * s, 0.1 * s, 0, 7); fillStroke(ctx, YOLK, Math.max(1, s * 0.04));
    return true;
  }
  if (k === "Potato's Breath") {
    lumpy(ctx, 0, -0.3 * s, 0.42 * s, 0.28 * s); fillStroke(ctx, TINT.Tuber, Math.max(1, s * 0.06));
    ctx.fillStyle = INK; for (const dx of [-0.07, 0.07]) { ctx.beginPath(); ctx.ellipse(dx * s, -0.3 * s, 0.04 * s + 0.5, 0.06 * s + 0.5, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(230,230,236,0.9)'; ctx.lineWidth = Math.max(1.5, s * 0.05); ctx.beginPath(); ctx.arc(0.2 * s, -0.7 * s, 0.12 * s, Math.PI, Math.PI * 2.2); ctx.arc(-0.05 * s, -0.8 * s, 0.1 * s, 0, Math.PI * 1.3); ctx.stroke();
    return true;
  }
  return false;
}
// the Water variants, drawn over their family's form: striped trousers; a boat hull and a life ring; a raincoat with three heads
function drawVariantM6b(ctx, o, s) {
  if (o.variant === 'Trouser Fish') {
    ctx.save(); ctx.strokeStyle = '#3B5BA0'; ctx.lineWidth = Math.max(2, s * 0.1);
    for (const lx of [-0.12, 0.12]) { ctx.beginPath(); ctx.moveTo(lx * s, -0.05 * s); ctx.lineTo(lx * s, -0.3 * s); ctx.stroke(); }
    ctx.strokeStyle = PAPER; ctx.lineWidth = 1; for (const lx of [-0.12, 0.12]) for (const ly of [-0.1, -0.18, -0.26]) { ctx.beginPath(); ctx.moveTo(lx * s - 3, ly * s); ctx.lineTo(lx * s + 3, ly * s); ctx.stroke(); }
    ctx.fillStyle = '#3B5BA0'; ctx.fillRect(-0.2 * s, -0.36 * s, 0.4 * s, 0.08 * s); // the waistband (a mouth)
    ctx.restore();
  } else if (o.variant === 'Lifeboat Egg') {
    ctx.beginPath(); ctx.moveTo(-0.46 * s, -0.2 * s); ctx.lineTo(0.46 * s, -0.2 * s); ctx.quadraticCurveTo(0.38 * s, 0.02 * s, 0, 0.02 * s); ctx.quadraticCurveTo(-0.38 * s, 0.02 * s, -0.46 * s, -0.2 * s); fillStroke(ctx, '#B5653A', Math.max(1, s * 0.05));
    ctx.lineWidth = Math.max(2, s * 0.08); ctx.strokeStyle = VERM; ctx.beginPath(); ctx.arc(0, -0.38 * s, 0.17 * s, 0, 7); ctx.stroke();
    ctx.strokeStyle = PAPER; ctx.lineWidth = Math.max(2, s * 0.08); for (const a of [0.4, 2, 3.6, 5.2]) { ctx.beginPath(); ctx.arc(0, -0.38 * s, 0.17 * s, a, a + 0.35); ctx.stroke(); }
    if (o.pay && o.pay.length) { ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(0.3 * s, -0.32 * s, 0.09 * s, 0, 7); fillStroke(ctx, PAPER, 1); } // a passenger aboard
  } else if (o.variant === 'Fish in a Coat') {
    ctx.beginPath(); ctx.moveTo(-0.3 * s, -0.08 * s); ctx.lineTo(-0.2 * s, -0.42 * s); ctx.lineTo(0.2 * s, -0.42 * s); ctx.lineTo(0.3 * s, -0.08 * s); ctx.closePath(); fillStroke(ctx, '#E7C43A', Math.max(1, s * 0.05));
    const n = 1 + (o.coatFish ? o.coatFish.length : 0);
    for (let i = 0; i < n; i++) { const hx = (i - (n - 1) / 2) * 0.16 * s; ctx.beginPath(); ctx.ellipse(hx, -0.5 * s, 0.07 * s, 0.09 * s, 0, 0, 7); fillStroke(ctx, POND, 1); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(hx + 0.02 * s, -0.52 * s, Math.max(0.8, 0.015 * s), 0, 7); ctx.fill(); }
  } else drawVariantN5(ctx, o, s); // night five
}
// The Tide, in the window: a puddle three cells wide lying on the ground with two eyes and a mouth; its stack as pale shapes
// under the water. On the table: a long blue lozenge across its three cells with the same face, one pip per Thing inside.
export function drawTide(ctx, v, x, y, s, wobble, cellW) {
  ctx.save(); ctx.translate(x + Math.sin(wobble * 20) * wobble * 2, y);
  const w = cellW * 1.45, h = s * 0.42;
  ctx.beginPath(); ctx.ellipse(0, -h * 0.4, w, h, 0, 0, 7); fillStroke(ctx, 'rgba(70,150,200,0.85)', Math.max(1.5, s * 0.05));
  ctx.fillStyle = 'rgba(230,245,250,0.55)'; for (let i = 0; i < v.stack.length; i++) { ctx.beginPath(); ctx.ellipse((i - (v.stack.length - 1) / 2) * w * 0.32, -h * 0.2, w * 0.09, h * 0.18, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = PAPER; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * w * 0.2, -h * 0.85, Math.max(2.5, s * 0.08), 0, 7); fillStroke(ctx, PAPER, 1); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(sx * w * 0.2, -h * 0.85, Math.max(1.2, s * 0.035), 0, 7); ctx.fill(); ctx.fillStyle = PAPER; }
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, s * 0.04); ctx.beginPath(); ctx.arc(0, -h * 0.75, w * 0.12, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.restore();
}
export function drawTidePiece(ctx, v, x, y, d, wobble, cw) {
  ctx.save(); ctx.translate(x, y + Math.sin(wobble * 20) * wobble * 2);
  const w = cw * 1.42, h = d * 0.42;
  ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, 7); fillStroke(ctx, 'rgba(111,178,214,0.55)', Math.max(2.5, d * 0.1)); // see-through: the garden under it shows
  ctx.fillStyle = INK; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * w * 0.16, -h * 0.4, Math.max(1.6, d * 0.06), 0, 7); ctx.fill(); }
  ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, -h * 0.35, w * 0.1, 0.3, Math.PI - 0.3); ctx.stroke();
  const n = v.stack.length, pr = Math.max(2.6, d * 0.1), gap = pr * 2.6;
  for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc((i - (n - 1) / 2) * gap, h * 0.35, pr, 0, 7); ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.restore();
}
// a visitor and a Bloom: during the tell a dotted line from the visitor to the Bloom; while smelling, scent curls rise between them
function drawSmells(ctx, S, L, V) {
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.state !== 'walk' || !v.smell) continue;
    const [bx, by] = tableXY(L, v.smell.x, v.smell.z), [vx, vy] = tableXY(L, v.x, Math.min(v.z, 8 * U - U / 2));
    ctx.save();
    if (S.tick < v.smell.tell || !v.smell.until) { ctx.strokeStyle = '#E9A0C8'; ctx.lineWidth = 2; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(bx, by); ctx.stroke(); }
    else {
      ctx.strokeStyle = '#E9A0C8'; ctx.lineWidth = 2; const ph = V.now / 400;
      for (let k = 0; k < 3; k++) { const ox = vx + (k - 1) * 8, oy = vy - L.ch * 0.45 - ((ph + k / 3) % 1) * 10; ctx.beginPath(); ctx.moveTo(ox, oy + 6); ctx.quadraticCurveTo(ox + 4, oy + 3, ox, oy); ctx.quadraticCurveTo(ox - 4, oy - 3, ox, oy - 6); ctx.stroke(); }
      if (!V.win3d) { const [wx, wy] = windowXY(L, v.x, v.z); for (let k = 0; k < 3; k++) { const ox = wx + (k - 1) * 10, oy = wy - L.cw * 1.1 - ((ph + k / 3) % 1) * 12; ctx.beginPath(); ctx.moveTo(ox, oy + 6); ctx.quadraticCurveTo(ox + 4, oy + 3, ox, oy); ctx.quadraticCurveTo(ox - 4, oy - 3, ox, oy - 6); ctx.stroke(); } }
    }
    ctx.restore();
  }
}
export function drawM6b(ctx, S, L, V) { drawBreaths(ctx, S, L, V); drawSmells(ctx, S, L, V); }

// A tool given tonight: its place in the tool row glows softly through the first fifteen seconds of dusk, so the player sees
// that something new is there (nothing else says so). The director, 3 Dec.
function newTool(ctx, S, L, V, col, night) {
  if (S.night !== night || S.tick > 450 || S.over) return;
  const k = 0.22 + 0.16 * Math.sin(V.now / 260), fade = Math.min(1, (450 - S.tick) / 90);
  ctx.save();
  ctx.fillStyle = `rgba(231,185,67,${k * fade})`; ctx.fillRect(col * L.cw + 3, L.toolY + 3, L.cw - 6, L.tray - 6);
  ctx.strokeStyle = `rgba(231,185,67,${0.85 * fade})`; ctx.lineWidth = 2; ctx.strokeRect(col * L.cw + 3.5, L.toolY + 3.5, L.cw - 7, L.tray - 7);
  ctx.restore();
}

// ---------- How to play: the card's four pictures, drawn with the game's own drawing ----------
// n 1 to 4; (w, h) the picture's size in css px. The baked pieces where the 3D look is on (TOYWIN, from the last frame), else the
// flat forms. Returns true when every piece came out baked or flat as wanted (false: a baked piece is still being made).
const HT = {
  pot: { id: 1, fam: 'Tuber', lineage: [['Tuber', '']], traits: [], mark: 2, fix: null },
  fish: { id: 2, fam: 'Fish', lineage: [['Fish', '']], traits: [], mark: 5, fix: null },
  plant: { id: 3, fam: 'Plant', lineage: [['Fish', ''], ['Plant', '']], traits: [], mark: 5, fix: null },
  walker: { id: 4, fam: 'Walker', lineage: [['Fish', ''], ['Plant', ''], ['Walker', '']], traits: [], mark: 5, fix: null },
  usher: { id: 1, kind: 'usher', state: 'walk', stack: [1, 2], x: 0, z: 0 },
};
function htThing(ctx, t, x, floorY, s) {
  if (TOYWIN && drawSlotPiece(ctx, TOYWIN, t, x, floorY, s, s * 1.15)) return true;
  drawForm(ctx, t, x, floorY, s * 0.95, t.fam === 'Walker' ? 0.6 : 0); return !TOYWIN;
}
function htArrow(ctx, x0, y0, x1, y1, bend, col) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - bend;
  ctx.save(); ctx.strokeStyle = col || 'rgba(242,229,199,0.85)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke(); ctx.setLineDash([]);
  const a = Math.atan2(y1 - my, x1 - mx), k = 8;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - k * Math.cos(a - 0.5), y1 - k * Math.sin(a - 0.5)); ctx.moveTo(x1, y1); ctx.lineTo(x1 - k * Math.cos(a + 0.5), y1 - k * Math.sin(a + 0.5)); ctx.stroke();
  ctx.restore();
}
export function drawHowto(ctx, n, w, h, now) {
  ctx.save();
  // the dark wood of the table under every picture
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4c321e'); g.addColorStop(1, '#2a1d15');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const s = Math.min(w / 4.2, h / 2.1), floor = h * 0.86;
  let done = true;
  if (n === 1) {
    // the sack, a potato in an arc, a tall visitor
    ctx.save(); ctx.translate(w * 0.17, floor - s * 0.45);
    if (!(TOYWIN && drawProp(ctx, TOYWIN, 1, 0, 0.5 * s, s * 1.04, s * 1.12))) {
      if (TOYWIN) done = false;
      ctx.beginPath(); ctx.moveTo(-0.32 * s, 0.4 * s); ctx.quadraticCurveTo(-0.45 * s, -0.1 * s, -0.2 * s, -0.25 * s); ctx.lineTo(0.2 * s, -0.25 * s); ctx.quadraticCurveTo(0.45 * s, -0.1 * s, 0.32 * s, 0.4 * s); ctx.closePath();
      ctx.fillStyle = '#B79C72'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.restore();
    const vx = w * 0.8;
    htArrow(ctx, w * 0.25, floor - s * 1.0, vx - s * 0.3, floor - s * 1.25, h * 0.38);
    const p = ((now || 0) / 1600) % 1, ax = lerp(w * 0.25, vx - s * 0.3, p), ay = floor - s * 1.0 + (floor - s * 1.25 - (floor - s * 1.0)) * p - 4 * p * (1 - p) * h * 0.19;
    if (!htThing(ctx, HT.pot, ax, ay + s * 0.22, s * 0.45)) done = false;
    if (!(TOYWIN && drawVisitorSlot(ctx, TOYWIN, HT.usher, vx, floor, s * 1.1, h * 0.84))) { if (TOYWIN) done = false; drawUsher(ctx, HT.usher, vx, floor, Math.min(s * 0.95, h * 0.45), 0.4, 0, false); }
  } else if (n === 2) {
    // a Fish, an arrow, a Plant, an arrow, a Plant on legs
    const xs = [w * 0.15, w * 0.5, w * 0.85], k = Math.min(w * 0.25, h * 0.55);
    [HT.fish, HT.plant, HT.walker].forEach((t, i) => { if (!htThing(ctx, t, xs[i], floor, k)) done = false; });
    htArrow(ctx, xs[0] + k * 0.45, floor - k * 0.45, xs[1] - k * 0.5, floor - k * 0.45, 8);
    htArrow(ctx, xs[1] + k * 0.45, floor - k * 0.45, xs[2] - k * 0.5, floor - k * 0.45, 8);
  } else if (n === 3) {
    // a Thing on legs at the window, the sill lit, a finger tapping it
    const sy = h * 0.62, sh = Math.max(10, h * 0.12);
    ctx.fillStyle = '#dcaa66'; ctx.fillRect(0, 0, w, sy - sh / 2);
    const k0 = 0.5 + 0.5 * Math.sin((now || 0) / 260);
    ctx.fillStyle = '#8a6038'; ctx.fillRect(0, sy - sh / 2, w, sh);
    ctx.fillStyle = `rgba(231,185,67,${0.35 + 0.35 * k0})`; ctx.fillRect(0, sy - sh / 2, w, sh);
    ctx.strokeStyle = 'rgba(231,185,67,0.95)'; ctx.lineWidth = 2; ctx.strokeRect(1, sy - sh / 2, w - 2, sh);
    if (!htThing(ctx, HT.walker, w * 0.36, sy - sh / 2 + 2, Math.min(w * 0.36, h * 0.5))) done = false;
    const tap = Math.sin((now || 0) / 220) > 0 ? 0 : 6;
    drawFingertip(ctx, w * 0.72, sy - sh * 0.1 - tap, Math.max(10, s * 0.32), 1);
  } else {
    // a shelf square with that Thing in it, an arc going out
    const sw = Math.min(w * 0.36, h * 0.62), sx = w * 0.1, sy = h - sw - h * 0.06;
    ctx.fillStyle = '#38261a'; ctx.fillRect(sx, sy, sw, sw);
    ctx.strokeStyle = 'rgba(242,229,199,0.6)'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.strokeRect(sx + 1, sy + 1, sw - 2, sw - 2); ctx.setLineDash([]);
    if (!htThing(ctx, HT.walker, sx + sw / 2, sy + sw * 0.9, sw * 0.78)) done = false;
    htArrow(ctx, sx + sw * 0.8, sy + sw * 0.1, w * 0.9, h * 0.22, h * 0.32);
  }
  ctx.restore();
  return done;
}

// ---------- Night five: the breath, gusts, the Wind forms, The Weather (flat pictures) ----------
const BREATH_COL = 4, AIR = '#E8EEF2', CLOUD = '#9AA6B4';
const DXY = [[0, -1], [0, 1], [-1, 0], [1, 0]]; // a gust's direction in (column, row), as the rules' DIRS
// the breath: a round face with puffed cheeks blowing three lines to its right; Bent blows both ways
export function drawBreathFace(ctx, x, y, s, bent, puff) {
  ctx.save(); ctx.translate(x, y);
  const r = s * (0.28 + 0.04 * (puff || 0));
  ctx.beginPath(); ctx.arc(0, -r, r, 0, 7); fillStroke(ctx, AIR, Math.max(1.5, s * 0.05));
  ctx.fillStyle = 'rgba(232,150,150,0.55)'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * r * 0.55, -r * 0.8, r * 0.28, 0, 7); ctx.fill(); }
  ctx.fillStyle = INK; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * r * 0.32, -r * 1.25, Math.max(1.2, r * 0.09), 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(r * 0.42, -r * 0.75, r * 0.14, r * 0.1, 0, 0, 7); ctx.fill(); // pursed lips, blowing right
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.2, s * 0.04); ctx.lineCap = 'round';
  for (const side of (bent ? [1, -1] : [1])) for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(side * r * 1.15, -r * 0.75 + k * r * 0.35); ctx.lineTo(side * r * 1.75, -r * 0.75 + k * r * 0.45); ctx.stroke(); }
  ctx.restore();
}
// the 3D look: the breath as a baked piece (shader.js propD, selector 5), else the flat face
function breathAt(ctx, x, y, s, bent) { if (!(TOYWIN && drawProp(ctx, TOYWIN, 5, x + s * 0.12, y, s * 1.25, s * 0.85, 0, bent))) drawBreathFace(ctx, x, y, s, bent, 0); }
// the token in the tool row's column 4: the breath, a ring that closes over its 4 s recovery; lifted in hand; dark under a Weather
function drawBreathToken(ctx, S, L, V) {
  if (S.night < 5) return;
  newTool(ctx, S, L, V, BREATH_COL, 5);
  const { cw, tray, toolY } = L, dx = shakeOf(V.anim, 'tool', BREATH_COL, V.now);
  const x = BREATH_COL * cw + dx, lift = V.hold === 'breath' ? 6 : 0, y = toolY - lift;
  ctx.fillStyle = 'rgba(242,229,199,0.08)'; ctx.fillRect(x + 4, y + 4, cw - 8, tray - 8);
  if (lift) heldRing(ctx, x, y, cw, tray);
  const away = V.drag && V.drag.active && V.drag.from === 'breath';
  if (!away) breathAt(ctx, x + cw / 2 - cw * 0.08, y + tray - 10, Math.min(cw, tray) * 0.85, S.breath.bent);
  const left = S.breath.readyAt - S.tick;
  if (left > 0) { ctx.strokeStyle = 'rgba(242,229,199,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + cw / 2, y + tray / 2, Math.min(cw, tray) * 0.42, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - left / 120)); ctx.stroke(); }
  if (S.tools.breath.sat.length) { ctx.fillStyle = 'rgba(20,18,26,0.55)'; ctx.fillRect(x + 3, y + 3, cw - 6, tray - 6); const sv = S.visitors[S.tools.breath.sat[0]]; if (!(TOYWIN && drawVisitorSlot(ctx, TOYWIN, sv, x + cw / 2, y + tray - 4, cw * 0.8, tray * 0.9))) drawWeather(ctx, sv, x + cw / 2, y + tray - 4, tray * 0.55, 0, 0, false, S); }
}
// streaks along a line of cells in one direction: the gust itself, and the preview (fainter, dashed)
function streaks(ctx, L, cells, dir, where, alpha, phase, dashed) {
  const [dc, dr] = DXY[dir];
  ctx.save(); ctx.strokeStyle = `rgba(240,246,250,${alpha})`; ctx.lineWidth = where === 'table' ? 2.5 : 2; ctx.lineCap = 'round';
  if (dashed) ctx.setLineDash([4, 4]);
  for (const c of cells) {
    const [x, y, w, h] = cellRect(L, c, where), cx = x + w / 2, cy = y + h / 2;
    // on the table row 0 is at the top (near the sill), so toward the house (dr -1) is up; in the window row 0 is at the bottom
    const sy = where === 'table' ? dr : -dr, ux = dc, uy = sy;
    for (let k = -1; k <= 1; k++) {
      const off = ((phase + k * 0.33) % 1 + 1) % 1 - 0.5, px = cx + ux * off * w * 0.8 + (uy ? k * w * 0.22 : 0), py = cy + uy * off * h * 0.8 + (ux ? k * h * 0.22 : 0);
      const len = Math.min(w, h) * 0.32;
      ctx.beginPath(); ctx.moveTo(px - ux * len, py - uy * len); ctx.quadraticCurveTo(px - ux * len * 0.3 + uy * 3, py - uy * len * 0.3 + ux * 3, px, py); ctx.stroke();
    }
  }
  // an arrow head at the end of the line
  const end = cells[cells.length - 1], [x, y, w, h] = cellRect(L, end, where), cx = x + w / 2, cy = y + h / 2, sy = where === 'table' ? dr : -dr, a = Math.min(w, h) * 0.22;
  ctx.setLineDash([]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + dc * a - sy * a * 0.7, cy + sy * a - dc * a * 0.7); ctx.lineTo(cx + dc * a * 1.6, cy + sy * a * 1.6); ctx.lineTo(cx + dc * a + sy * a * 0.7, cy + sy * a + dc * a * 0.7); ctx.stroke();
  ctx.restore();
}
function drawGusts(ctx, S, L, V) {
  const wheres = V.win3d ? ['table'] : ['table', 'window'];
  for (const g of (S.gusts || [])) {
    const life = Math.max(0, Math.min(1, (g.until - S.tick - V.alpha) / 15));
    for (const p of g.parts) for (const w of wheres) streaks(ctx, L, p.cells, p.dir, w, 0.35 + 0.6 * life, (V.now / 350) % 1, false);
  }
  // a Weather about to gust: its column ahead of it, dashed, through its 2 s tell
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.kind !== 'weather' || v.state !== 'walk' || !v.blowAt || v.blowAt - S.tick > 60) continue;
    const c = cellAt(v.x, v.z), cells = [];
    for (let k = c - 7; k >= 0; k -= 7) cells.push(k);
    if (cells.length) for (const w of wheres) streaks(ctx, L, cells, 0, w, 0.55, (V.now / 500) % 1, true);
  }
}
// The Weather in the window: a grey cloud on two thin legs of rain, cheeks puffing before it blows; its stack as pale pips;
// its husk a weathervane whose arrow points along the far edge at the column where the next visitor will enter
export function drawWeather(ctx, v, x, y, s, phase, wobble, husk, S) {
  ctx.save(); ctx.translate(x + Math.sin(wobble * 20) * wobble * 2, y);
  if (husk) {
    const nx = S && nextOf(S);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, s * 0.07); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -1.3 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.15 * s, -1.05 * s); ctx.lineTo(0.15 * s, -1.05 * s); ctx.stroke();
    const dir = nx ? Math.sign(nx.col - Math.trunc(v.x / U)) : 0;
    ctx.save(); ctx.translate(0, -1.3 * s); ctx.rotate(dir < 0 ? Math.PI : dir === 0 ? -Math.PI / 2 : 0);
    ctx.fillStyle = YOLK; ctx.beginPath(); ctx.moveTo(0.5 * s, 0); ctx.lineTo(0.3 * s, -0.12 * s); ctx.lineTo(0.3 * s, 0.12 * s); ctx.closePath(); fillStroke(ctx, YOLK, 1.5);
    ctx.beginPath(); ctx.moveTo(-0.4 * s, 0); ctx.lineTo(0.3 * s, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.4 * s, 0); ctx.lineTo(-0.5 * s, -0.15 * s); ctx.lineTo(-0.28 * s, 0); ctx.lineTo(-0.5 * s, 0.15 * s); ctx.closePath(); fillStroke(ctx, PAPER, 1.5);
    ctx.restore(); ctx.restore(); return;
  }
  const telling = S && v.blowAt && v.blowAt - S.tick <= 60 && v.state === 'walk';
  const puff = telling ? 1 - (v.blowAt - S.tick) / 60 : 0;
  ctx.strokeStyle = 'rgba(150,175,200,0.8)'; ctx.lineWidth = Math.max(1, s * 0.04);
  for (const k of [-0.25, 0, 0.25]) { ctx.beginPath(); ctx.moveTo(k * s, -0.5 * s); ctx.lineTo(k * s - 0.05 * s + Math.sin(phase + k * 9) * 0.03 * s, 0); ctx.stroke(); } // rain legs
  const cy = -0.85 * s, R = s * (0.25 + 0.05 * puff);
  ctx.fillStyle = CLOUD;
  for (const [ox, oy, rr] of [[-0.3, 0.05, 0.8], [0.3, 0.05, 0.8], [0, -0.15, 1], [-0.1, 0.12, 0.85], [0.12, 0.12, 0.85]]) { ctx.beginPath(); ctx.arc(ox * s, cy + oy * s, R * rr, 0, 7); ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.2, s * 0.035); ctx.beginPath(); ctx.arc(0, cy - 0.15 * s, R, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.fillStyle = 'rgba(232,150,150,0.5)'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 0.16 * s, cy + 0.02 * s, R * (0.3 + 0.25 * puff), 0, 7); ctx.fill(); }
  ctx.fillStyle = INK; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 0.1 * s, cy - 0.08 * s, Math.max(1.3, s * 0.035), 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(0, cy + 0.07 * s, s * (0.03 + 0.02 * puff), s * 0.03, 0, 0, 7); ctx.fill(); // it blows toward the house (at us)
  ctx.fillStyle = 'rgba(242,229,199,0.85)'; const n = v.stack.length; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc((i - (n - 1) / 2) * 0.16 * s, cy + 0.2 * s, Math.max(2, s * 0.045), 0, 7); ctx.fill(); }
  ctx.restore();
}
function nextOf(S) { let b = null; for (const e of S.schedule) if (e.tick > S.tick && (!b || e.tick < b.tick)) b = e; return b; }
// on the table: a grey cloud disc with puffed cheeks and one pip per Thing inside; its husk a vane on a disc pointing at the next
// visitor's column, and a small gold marker on the far edge of that column
export function drawWeatherPiece(ctx, S, v, x, y, d, wobble) {
  ctx.save(); ctx.translate(x, y + Math.sin(wobble * 20) * wobble * 2);
  const r = d / 2;
  if (v.state === 'husk') {
    ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, 7); ctx.fillStyle = '#DDE3E8'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.setLineDash([3, 2]); ctx.stroke(); ctx.setLineDash([]);
    const nx = nextOf(S), dir = nx ? Math.sign(nx.col - Math.trunc(v.x / U)) : 0;
    ctx.rotate(dir < 0 ? Math.PI : dir > 0 ? 0 : Math.PI / 2); // on the table the far edge is down
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.lineTo(r * 0.3, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r * 0.5, 0); ctx.lineTo(r * 0.28, -r * 0.14); ctx.lineTo(r * 0.28, r * 0.14); ctx.closePath(); fillStroke(ctx, YOLK, 1.2);
    ctx.restore(); return;
  }
  const puff = v.blowAt && v.blowAt - S.tick <= 60 ? 1 - (v.blowAt - S.tick) / 60 : 0;
  ctx.beginPath(); ctx.arc(0, 0, r * (1 + 0.06 * puff), 0, 7); ctx.fillStyle = CLOUD; ctx.fill(); ctx.lineWidth = Math.max(2.5, d * 0.1); ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(232,150,150,0.6)'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * r * 0.5, -r * 0.3, r * (0.18 + 0.12 * puff), 0, 7); ctx.fill(); }
  ctx.fillStyle = INK; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * r * 0.28, -r * 0.55, Math.max(1.4, r * 0.1), 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(0, -r * 0.82, r * 0.12, r * 0.08, 0, 0, 7); ctx.fill(); // lips toward the house (up on the table)
  const n = v.stack.length, pr = Math.max(2.6, r * 0.2), gap = pr * 2.5;
  for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc((i - (n - 1) / 2) * gap, r * 0.25, pr, 0, 7); ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.restore();
}
// the weathervane's promise on the table: a small gold chevron at the far edge of the column where the next visitor enters
function drawVanes(ctx, S, L, V) {
  if (!S.visitorIds.some((id) => S.visitors[id].kind === 'weather' && S.visitors[id].state === 'husk')) return;
  const nx = nextOf(S); if (!nx) return;
  for (const where of (V.win3d ? ['table'] : ['table', 'window'])) {
    const [x, y, w, h] = cellRect(L, nx.col + 7 * 7, where), cx = x + w / 2, ey = where === 'table' ? y + h - 4 : y + 4, k = Math.min(w, h) * 0.2;
    ctx.save(); ctx.fillStyle = YOLK; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; const up = where === 'table' ? -1 : 1;
    ctx.beginPath(); ctx.moveTo(cx - k, ey); ctx.lineTo(cx, ey + up * k); ctx.lineTo(cx + k, ey); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
}
// The Whistling Finger's whistle: a few notes over every visitor it stopped while they look
function drawWhistles(ctx, S, L, V) {
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.state !== 'walk' || !(S.tick < (v.lookUntil || 0))) continue;
    const [x, y] = tableXY(L, v.x, Math.min(v.z, 8 * U - U / 2));
    ctx.save(); ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.font = '700 13px system-ui, sans-serif'; ctx.textAlign = 'center';
    const bob = Math.sin(V.now / 200) * 2; ctx.strokeText('?', x + L.cw * 0.42, y - L.ch * 0.3 + bob); ctx.fillText('?', x + L.cw * 0.42, y - L.ch * 0.3 + bob); ctx.restore();
  }
}
// the Wind variants, drawn over their family's form: motion lines on a Rolling Spud; wings on a Flying Fish; a curled Tumbler;
// two button holes on a Runaway Button; a bent finger on a Whistling Finger; an envelope on Forwarding Addresses
export function drawVariantN5(ctx, o, s) {
  const v = o.variant;
  ctx.save(); ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1.2, s * 0.045);
  if (v === 'Rolling Spud') { for (const k of [-0.42, -0.3, -0.18]) { ctx.beginPath(); ctx.moveTo(-0.5 * s, k * s); ctx.lineTo(-0.7 * s, k * s); ctx.stroke(); } ctx.beginPath(); ctx.arc(0, -0.3 * s, 0.2 * s, 0.5, 2.6); ctx.stroke(); }
  else if (v === 'Flying Fish') { ctx.fillStyle = AIR; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -0.38 * s); ctx.quadraticCurveTo(sx * 0.12 * s, -0.8 * s, sx * 0.34 * s, -0.75 * s); ctx.quadraticCurveTo(sx * 0.2 * s, -0.5 * s, 0.05 * s, -0.36 * s); fillStroke(ctx, AIR, Math.max(1, s * 0.04)); } }
  else if (v === 'Tumbler') { ctx.beginPath(); ctx.arc(0, -0.35 * s, 0.32 * s, 0.3, 5.6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0.3 * s, -0.5 * s); ctx.lineTo(0.38 * s, -0.36 * s); ctx.lineTo(0.22 * s, -0.36 * s); ctx.stroke(); }
  else if (v === 'Runaway Button') { ctx.fillStyle = INK; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 0.08 * s, -0.36 * s, Math.max(1.4, 0.045 * s), 0, 7); ctx.fill(); } ctx.beginPath(); ctx.moveTo(-0.4 * s, -0.04 * s); ctx.lineTo(-0.6 * s, -0.04 * s); ctx.moveTo(-0.38 * s, -0.16 * s); ctx.lineTo(-0.55 * s, -0.16 * s); ctx.stroke(); }
  else if (v === 'The Whistling Finger') { ctx.lineWidth = Math.max(2, s * 0.08); ctx.strokeStyle = SKIN; ctx.beginPath(); ctx.moveTo(0, -0.8 * s); ctx.lineTo(0.22 * s, -0.98 * s); ctx.lineTo(0.42 * s, -0.9 * s); ctx.stroke(); ctx.fillStyle = INK; ctx.font = '700 ' + Math.max(8, Math.round(s * 0.3)) + 'px system-ui'; ctx.fillText('♪', 0.35 * s, -1.05 * s); }
  else if (v === 'Watcher') { ctx.fillStyle = '#FBF5E6'; for (const sx of [-0.12, 0.1]) { ctx.beginPath(); ctx.arc(sx * s, -0.36 * s, 0.075 * s + 0.8, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(sx * s, -0.36 * s, 0.03 * s + 0.6, 0, 7); ctx.fill(); ctx.fillStyle = '#FBF5E6'; } } // night six: a Bent sack's potato, eyes open
  else if (v === 'Forwarding Addresses') { ctx.fillStyle = PAPER; ctx.beginPath(); ctx.rect(-0.22 * s, -0.62 * s, 0.44 * s, 0.28 * s); fillStroke(ctx, PAPER, Math.max(1, s * 0.04)); ctx.beginPath(); ctx.moveTo(-0.22 * s, -0.62 * s); ctx.lineTo(0, -0.46 * s); ctx.lineTo(0.22 * s, -0.62 * s); ctx.stroke(); }
  ctx.restore();
}
// the aim's preview for the breath: the gust's line (both ways when Bent), dashed streaks and its arrow
function drawGustPreview(ctx, S, L, V, p) {
  for (const part of p.gust) for (const w of (V.win3d ? ['table'] : ['table', 'window'])) {
    for (const c of part.cells) { const [x, y, ww, hh] = cellRect(L, c, w); ctx.fillStyle = 'rgba(232,238,242,0.28)'; ctx.fillRect(x, y, ww, hh); }
    streaks(ctx, L, part.cells, part.dir, w, 0.9, (V.now / 350) % 1, true);
  }
}
export function drawN5(ctx, S, L, V) { drawGusts(ctx, S, L, V); drawWhistles(ctx, S, L, V); drawVanes(ctx, S, L, V); }


// ---------- Night six: the clock, the jar, The Creditor, The Appetite, the sundial, the well (flat pictures) ----------
const CLOCK_COL = 5, JAR_COL = 6, COAT = '#4E6B52', MOUTH = '#C8484A', STONE = '#9C9486';
// the bottom strip's words start after a Bent shelf's eighth slot when it hangs there (night six)
function stripLeft(S, L) { return S.shelf.length > 7 && S.night >= 6 ? L.cw : 0; }
// a clock face: a cream disc, twelve ticks, two hands; Bent: the hands' arrow runs backwards (anticlockwise)
export function drawClockFace(ctx, x, y, r, bent, turn) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); fillStroke(ctx, PAPER, Math.max(1.5, r * 0.12));
  ctx.strokeStyle = INK; ctx.lineWidth = 1;
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78); ctx.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); ctx.stroke(); }
  const a = (turn || 0) * Math.PI * 2 * (bent ? -1 : 1);
  ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1.5, r * 0.12);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * r * 0.7, -Math.cos(a) * r * 0.7); ctx.stroke();
  ctx.lineWidth = Math.max(1.5, r * 0.16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a / 12 + 2) * r * 0.45, -Math.cos(a / 12 + 2) * r * 0.45); ctx.stroke();
  // the way it runs: a small arc arrow over the top (clockwise, or backwards when Bent)
  ctx.strokeStyle = bent ? VERM : POND; ctx.lineWidth = Math.max(1.5, r * 0.1);
  ctx.beginPath(); ctx.arc(0, 0, r * 1.25, -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke();
  const ex = bent ? Math.cos(-Math.PI * 0.8) * r * 1.25 : Math.cos(-Math.PI * 0.2) * r * 1.25, ey = Math.sin(-Math.PI * 0.2) * r * 1.25, k = r * 0.28;
  ctx.beginPath(); ctx.moveTo(ex + (bent ? k : -k), ey - k * 0.6); ctx.lineTo(ex, ey); ctx.lineTo(ex + (bent ? k * 0.2 : -k * 0.2), ey - k * 1.1); ctx.stroke();
  ctx.restore();
}
// the clock token in the tool row's column 5: winds over 16 s (a ring closing); dark under a sitting Creditor
function drawClockToken(ctx, S, L, V) {
  if (S.night < 6) return;
  newTool(ctx, S, L, V, CLOCK_COL, 6);
  const { cw, tray, toolY } = L, dx = shakeOf(V.anim, 'tool', CLOCK_COL, V.now);
  const x = CLOCK_COL * cw + dx, lift = V.hold === 'clock' ? 6 : 0, y = toolY - lift;
  ctx.fillStyle = 'rgba(242,229,199,0.08)'; ctx.fillRect(x + 4, y + 4, cw - 8, tray - 8);
  if (lift) heldRing(ctx, x, y, cw, tray);
  const away = V.drag && V.drag.active && V.drag.from === 'clock', r = Math.min(cw, tray) * 0.27;
  if (!away) clockAt(ctx, x + cw / 2, y + tray / 2 + 3, r, S.clock.bent, S.tick / 900);
  const left = S.clock.readyAt - S.tick;
  if (left > 0) { ctx.strokeStyle = 'rgba(242,229,199,0.75)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x + cw / 2, y + tray / 2 + 3, r * 1.55, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - left / 480)); ctx.stroke(); }
  if (S.tools.clock.sat.length) { ctx.fillStyle = 'rgba(20,18,26,0.55)'; ctx.fillRect(x + 3, y + 3, cw - 6, tray - 6); const sv = S.visitors[S.tools.clock.sat[0]]; if (!(TOYWIN && drawVisitorSlot(ctx, TOYWIN, sv, x + cw / 2, y + tray - 4, cw * 0.8, tray * 0.9))) drawCreditor(ctx, sv, x + cw / 2, y + tray - 4, tray * 0.5, 0, 0, false); }
}
// the jar token in column 6: a glass jar with a lid; the kept Thing inside, small; lifted while it is in hand
export function drawJar(ctx, x, y, w, h) { // feet at (x, y)
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(-w * 0.42, -h * 0.82); ctx.lineTo(-w * 0.46, -h * 0.12); ctx.quadraticCurveTo(-w * 0.46, 0, -w * 0.32, 0); ctx.lineTo(w * 0.32, 0); ctx.quadraticCurveTo(w * 0.46, 0, w * 0.46, -h * 0.12); ctx.lineTo(w * 0.42, -h * 0.82); ctx.closePath();
  ctx.fillStyle = 'rgba(200,226,232,0.28)'; ctx.fill(); ctx.strokeStyle = '#DDEBEE'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#B48C44'; ctx.fillRect(-w * 0.46, -h, w * 0.92, h * 0.16); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.strokeRect(-w * 0.46, -h, w * 0.92, h * 0.16);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-w * 0.3, -h * 0.7); ctx.lineTo(-w * 0.32, -h * 0.25); ctx.stroke();
  ctx.restore();
}
function drawJarToken(ctx, S, L, V) {
  if (S.night < 6) return;
  newTool(ctx, S, L, V, JAR_COL, 6);
  const { cw, tray, toolY } = L, dx = shakeOf(V.anim, 'tool', JAR_COL, V.now);
  const x = JAR_COL * cw + dx, lift = V.hold === 'jar' ? 6 : 0, y = toolY - lift;
  ctx.fillStyle = 'rgba(242,229,199,0.08)'; ctx.fillRect(x + 4, y + 4, cw - 8, tray - 8);
  if (lift) heldRing(ctx, x, y, cw, tray);
  // a shelf Thing carried over the jar: it glows to say "let go here"
  if (V.drag && V.drag.active && V.drag.toJar) { ctx.fillStyle = 'rgba(231,185,67,0.35)'; ctx.fillRect(x + 3, y + 3, cw - 6, tray - 6); }
  const jw = Math.min(cw, tray) * 0.72, jh = tray * 0.78, by = y + tray - 6;
  const away = V.drag && V.drag.active && V.drag.from === 'jar';
  jarAt(ctx, x + cw / 2, by, jw, jh, S.jar && !away ? S.things[S.jar] : null);
}
// the 3D look: the clock and the jar as baked pieces (shader.js propD, selectors 6 and 7), else the flat drawings. The clock's hands are
// baked at eight places round the face; the jar's glass is see-through, so the Thing it keeps (its own piece) is drawn first, behind it.
function clockAt(ctx, x, y, r, bent, turn) { if (!(TOYWIN && drawProp(ctx, TOYWIN, 6, x, y + r * 1.25, r * 2.9, r * 2.6, Math.round((((turn || 0) % 1) + 1) % 1 * 8) % 8 / 8, bent))) drawClockFace(ctx, x, y, r, bent, turn); }
function jarAt(ctx, x, by, jw, jh, t) {
  if (TOYWIN && TOYWIN.prop(7, 0, false)) {
    if (t && !drawSlotPiece(ctx, TOYWIN, t, x, by - jh * 0.22, jw * 0.86, jh * 0.62)) drawForm(ctx, t, x, by - 4, jw * 0.62, 0);
    drawProp(ctx, TOYWIN, 7, x, by, jw * 1.05, jh * 1.05); return;
  }
  if (t) drawForm(ctx, t, x, by - 4, jw * 0.62, 0);
  drawJar(ctx, x, by, jw, jh);
}
// the clock's preview: the whole row, with clock hands in each square (backwards in red when Bent)
function drawClockPreview(ctx, S, L, V, p) {
  for (const w of (V.win3d ? ['table'] : ['table', 'window'])) for (const c of p.clock) {
    const [x, y, ww, hh] = cellRect(L, c, w);
    ctx.fillStyle = S.clock.bent ? 'rgba(207,89,62,0.18)' : 'rgba(231,185,67,0.22)'; ctx.fillRect(x, y, ww, hh);
    if (w === 'table') clockHands(ctx, x + ww * 0.2, y + hh * 0.22, Math.min(ww, hh) * 0.13); // small, in the corner: what rests there stays in sight
  }
}
// The Creditor in the window: a tall figure in a long green coat seen from BEHIND (it walks backwards toward the house): the back
// of a round head, a ledger under its arm, a clock face sewn on its back; its stack as pale buttons down the coat. Husk: a sundial.
export function drawCreditor(ctx, v, x, y, s, phase, wobble, husk) {
  ctx.save(); ctx.translate(x + Math.sin(wobble * 20) * wobble * 2, y);
  if (husk) {
    ctx.beginPath(); ctx.ellipse(0, -0.12 * s, 0.5 * s, 0.16 * s, 0, 0, 7); fillStroke(ctx, '#D9CDB2', Math.max(1.5, s * 0.04));
    ctx.beginPath(); ctx.moveTo(-0.05 * s, -0.12 * s); ctx.lineTo(0.2 * s, -0.55 * s); ctx.lineTo(0.2 * s, -0.12 * s); ctx.closePath(); fillStroke(ctx, '#8A7A5A', 1.5);
    ctx.strokeStyle = INK; ctx.lineWidth = 1; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 0.16 * s, -0.12 * s); ctx.lineTo(k * 0.2 * s, -0.04 * s); ctx.stroke(); }
    ctx.restore(); return;
  }
  const lw = Math.max(1, s * 0.05), sw = Math.sin(phase) * 0.08 * s;
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, s * 0.06); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-0.1 * s, -0.5 * s); ctx.lineTo(-0.12 * s - sw, 0); ctx.moveTo(0.1 * s, -0.5 * s); ctx.lineTo(0.12 * s + sw, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-0.28 * s, -0.45 * s); ctx.lineTo(-0.2 * s, -1.35 * s); ctx.lineTo(0.2 * s, -1.35 * s); ctx.lineTo(0.28 * s, -0.45 * s); ctx.closePath(); fillStroke(ctx, COAT, lw);
  ctx.beginPath(); ctx.arc(0, -1.55 * s, 0.17 * s, 0, 7); fillStroke(ctx, '#C9B59A', lw); // the back of its head: no face
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, -1.62 * s, 0.1 * s, Math.PI, 0); ctx.fill(); // hair
  ctx.fillStyle = '#7A5A3A'; ctx.fillRect(0.2 * s, -1.05 * s, 0.16 * s, 0.26 * s); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.strokeRect(0.2 * s, -1.05 * s, 0.16 * s, 0.26 * s); // the ledger
  drawClockFace(ctx, 0, -1.08 * s, 0.11 * s, false, 0.15);
  const n = v.stack.length; ctx.fillStyle = 'rgba(242,229,199,0.9)';
  for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(0, -0.85 * s + i * 0.12 * s, Math.max(1.6, s * 0.04), 0, 7); ctx.fill(); }
  ctx.restore();
}
// The Appetite in the window: a big round mouth on two legs, lips and a row of teeth, two small eyes on top; its stack as pips on
// its tongue. Husk: a well (a ring of stones round dark water)
export function drawAppetite(ctx, S, v, x, y, s, phase, wobble, husk) {
  ctx.save(); ctx.translate(x + Math.sin(wobble * 20) * wobble * 2, y);
  if (husk) { drawWell(ctx, s, S ? wellCount(S, v) : 0); ctx.restore(); return; }
  const lw = Math.max(1, s * 0.05), sw = Math.sin(phase) * 0.1 * s, open = 0.12 + 0.06 * Math.abs(Math.sin(phase * 1.7));
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, s * 0.07); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-0.14 * s, -0.4 * s); ctx.lineTo(-0.18 * s + sw, 0); ctx.moveTo(0.14 * s, -0.4 * s); ctx.lineTo(0.18 * s - sw, 0); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -0.75 * s, 0.42 * s, 0.38 * s, 0, 0, 7); fillStroke(ctx, MOUTH, lw);
  ctx.beginPath(); ctx.ellipse(0, -0.72 * s, 0.3 * s, open * s, 0, 0, 7); ctx.fillStyle = '#3A1418'; ctx.fill();
  ctx.fillStyle = '#FBF5E6'; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 0.1 * s - 0.04 * s, -0.72 * s - open * s * 0.9); ctx.lineTo(k * 0.1 * s + 0.04 * s, -0.72 * s - open * s * 0.9); ctx.lineTo(k * 0.1 * s, -0.72 * s - open * s * 0.4); ctx.closePath(); ctx.fill(); }
  const n = v.stack.length; ctx.fillStyle = 'rgba(242,229,199,0.9)';
  for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc((i - (n - 1) / 2) * 0.12 * s, -0.66 * s, Math.max(1.6, s * 0.04), 0, 7); ctx.fill(); }
  ctx.fillStyle = INK; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 0.14 * s, -1.06 * s, Math.max(1.4, s * 0.045), 0, 7); ctx.fill(); }
  ctx.restore();
}
const wellCount = (S, v) => { let n = 0; for (const id of S.thingIds) { const o = S.things[id].owner; if (o.k === 'well' && o.at === v.id) n++; } return n; };
function drawWell(ctx, s, n) {
  ctx.beginPath(); ctx.ellipse(0, -0.15 * s, 0.48 * s, 0.2 * s, 0, 0, 7); fillStroke(ctx, STONE, Math.max(1.5, s * 0.05));
  ctx.beginPath(); ctx.ellipse(0, -0.17 * s, 0.32 * s, 0.11 * s, 0, 0, 7); ctx.fillStyle = '#1C2A33'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1; for (const k of [-0.36, -0.12, 0.12, 0.36]) { ctx.beginPath(); ctx.moveTo(k * s, -0.05 * s); ctx.lineTo(k * s + 0.04 * s, -0.15 * s); ctx.stroke(); }
  for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc((i - (n - 1) / 2) * 0.1 * s, -0.18 * s, Math.max(1.6, s * 0.035), 0, 7); ctx.fillStyle = PAPER; ctx.fill(); } // what is down there
}
// on the table: The Creditor a green disc with a clock face, its eyes on the FAR side (it walks backwards); The Appetite a red disc
// that is mostly mouth. Husks: a sundial tile; a well.
function drawN6Piece(ctx, S, v, x, y, d, wobble) {
  ctx.save(); ctx.translate(x, y + Math.sin(wobble * 20) * wobble * 2);
  const r = d / 2;
  if (v.state === 'husk') {
    if (v.kind === 'appetite') { ctx.translate(0, r * 0.3); drawWell(ctx, d * 0.95, S ? wellCount(S, v) : 0); }
    else { ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, 7); fillStroke(ctx, '#D9CDB2', 1.5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 0.45, -r * 0.3); ctx.lineTo(r * 0.45, 0); ctx.closePath(); fillStroke(ctx, '#8A7A5A', 1.2); }
    ctx.restore(); return;
  }
  const n = v.stack.length, pr = Math.max(2.6, r * 0.2), gap = pr * 2.5;
  if (v.kind === 'creditor') {
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); fillStroke(ctx, COAT, Math.max(2.5, d * 0.1));
    drawClockFace(ctx, 0, -r * 0.18, r * 0.36, false, 0.15);
    ctx.fillStyle = INK; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * r * 0.28, r * 0.72, Math.max(1.4, r * 0.1), 0, 7); ctx.fill(); } // eyes away from the house
    for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc((i - (n - 1) / 2) * gap, r * 0.38, pr * 0.8, 0, 7); ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = INK; ctx.stroke(); }
  } else {
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); fillStroke(ctx, MOUTH, Math.max(2.5, d * 0.1));
    ctx.beginPath(); ctx.ellipse(0, -r * 0.2, r * 0.62, r * 0.3, 0, 0, 7); ctx.fillStyle = '#3A1418'; ctx.fill();
    ctx.fillStyle = '#FBF5E6'; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * r * 0.22 - r * 0.07, -r * 0.48); ctx.lineTo(k * r * 0.22 + r * 0.07, -r * 0.48); ctx.lineTo(k * r * 0.22, -r * 0.3); ctx.closePath(); ctx.fill(); }
    for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc((i - (n - 1) / 2) * gap, r * 0.45, pr, 0, 7); ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.stroke(); }
  }
  ctx.restore();
}
// on the board: the clock's tick (a gold band along its row for 2/3 s), a Bent clock's sorry (a bubble and a dashed row, then a red
// band), each Creditor's reach (a dashed green square round its 3x3), each Appetite's next bite (open teeth on the next square)
function drawN6(ctx, S, L, V) {
  if (S.night < 6 && !S.visitorIds.some((id) => S.visitors[id].kind === 'creditor' || S.visitors[id].kind === 'appetite')) return;
  const wheres = V.win3d ? ['table'] : ['table', 'window'];
  const C = S.clock;
  if (C && C.at >= 0 && S.tick - C.at < 20 && !C.sorry && !C.bent) band(ctx, L, wheres, C.row, `rgba(231,185,67,${0.5 * (1 - (S.tick - C.at) / 20)})`);
  if (C && C.bent && C.at >= 0 && !C.sorry && S.tick - C.at - 30 < 20 && S.tick - C.at >= 30) band(ctx, L, wheres, C.row, `rgba(207,89,62,${0.45 * (1 - (S.tick - C.at - 30) / 20)})`);
  if (C && C.sorry) {
    for (const w of wheres) for (let c = 0; c < 7; c++) { const [x, y, ww, hh] = cellRect(L, C.sorry.row * 7 + c, w); ctx.save(); ctx.strokeStyle = 'rgba(207,89,62,0.8)'; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.5; ctx.strokeRect(x + 2, y + 2, ww - 4, hh - 4); ctx.restore(); }
    const [x, y, , hh] = cellRect(L, C.sorry.row * 7 + 3, 'table');
    ctx.save(); ctx.font = '700 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText('sorry').width + 14, bx = x + L.cw / 2, by = y + hh / 2;
    ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx - tw / 2, by - 10, tw, 20, 9) : ctx.rect(bx - tw / 2, by - 10, tw, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = VERM; ctx.fillText('sorry', bx, by + 1); ctx.restore();
  }
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.state !== 'walk' || v.z >= 8 * U) continue;
    const c = cellAt(v.x, v.z);
    if (v.kind === 'creditor') {
      const c0 = c % 7, r0 = Math.trunc(c / 7), a = Math.max(0, c0 - 1), b = Math.min(6, c0 + 1), top = Math.max(0, r0 - 1), bot = Math.min(7, r0 + 1);
      const [x0, y0] = cellRect(L, top * 7 + a, 'table'), [x1, y1, w1, h1] = cellRect(L, bot * 7 + b, 'table');
      ctx.save(); ctx.strokeStyle = 'rgba(78,107,82,0.85)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.strokeRect(x0 + 2, y0 + 2, x1 + w1 - x0 - 4, y1 + h1 - y0 - 4); ctx.restore();
    } else if (v.kind === 'appetite' && v.tx >= 0) {
      const n = cellAt(v.tx, v.tz); if (n === c) continue;
      const [x, y, w, h] = cellRect(L, n, 'table'), k = Math.min(w, h) * 0.32, cx = x + w / 2, cy = y + h / 2;
      ctx.save(); ctx.globalAlpha = 0.55 + 0.25 * Math.sin(V.now / 180); ctx.strokeStyle = MOUTH; ctx.lineWidth = 2;
      ctx.beginPath(); for (let i = 0; i < 5; i++) { const px = cx - k + i * k / 2; ctx.moveTo(px, cy - k * 0.5); ctx.lineTo(px + k / 4, cy - k * 0.1); ctx.lineTo(px + k / 2, cy - k * 0.5); } ctx.stroke();
      ctx.beginPath(); for (let i = 0; i < 5; i++) { const px = cx - k + i * k / 2; ctx.moveTo(px, cy + k * 0.5); ctx.lineTo(px + k / 4, cy + k * 0.1); ctx.lineTo(px + k / 2, cy + k * 0.5); } ctx.stroke();
      ctx.restore();
    }
  }
}
function band(ctx, L, wheres, row, fill) { ctx.fillStyle = fill; for (const w of wheres) for (let c = 0; c < 7; c++) { const [x, y, ww, hh] = cellRect(L, row * 7 + c, w); ctx.fillRect(x, y, ww, hh); } }

// ---------- Night seven: The Landlord, its door, the end of the week (flat pictures) ----------
const PLUM = '#5A3E5C', GOLD_DOOR = '#F2B632';
let L0 = null; // the layout being drawn (the Landlord's piece is as wide as the table)
// The Landlord in the window: as wide as the horizon. A long terrace of house fronts on many short legs, the whole width of the
// window at its depth; a row of twelve windows, lit for each Thing still inside it, dark for each one laid; a shut front door in
// the middle with two eyes over it, facing the house. Husk: a door standing alone on its square, open, with light coming out.
export function drawLandlord(ctx, S, v, L, y, sc, phase, wobble, husk) {
  if (husk) { drawDoor(ctx, L.W / 2, y, L.cw * 1.5 * sc, true); return; } // larger than a Thing: the week's end stands out on a full plain (5 Dec)
  ctx.save(); ctx.translate(Math.sin(wobble * 20) * wobble * 3, 0);
  landlordBody(ctx, v, 4, L.W - 4, y, L.cw * 1.55 * sc, phase);
  ctx.restore();
}
function landlordBody(ctx, v, x0, x1, y, h, phase) {
  const W = x0 + x1, top = y - h, legH = h * 0.18, base = y - legH; // W / 2 is its middle
  ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1.5, h * 0.035);
  if (phase !== null) { // null: it sits, and its legs are drawn over the table's edge (drawTurnedRoom)
  ctx.beginPath(); for (let k = 0; k < 10; k++) { const lx = x0 + (k + 0.5) * (x1 - x0) / 10, sw = Math.sin(phase + k * 1.3) * legH * 0.35; ctx.moveTo(lx, base); ctx.lineTo(lx + sw, y); } ctx.stroke(); }
  // the terrace: a body with a roofline of seven gables, one over each column
  ctx.beginPath(); ctx.moveTo(x0, base);
  const gw = (x1 - x0) / 7;
  for (let k = 0; k < 7; k++) { ctx.lineTo(x0 + k * gw, top + h * 0.22); ctx.lineTo(x0 + (k + 0.5) * gw, top); }
  ctx.lineTo(x1, top + h * 0.22); ctx.lineTo(x1, base); ctx.closePath(); fillStroke(ctx, PLUM, Math.max(1.5, h * 0.03));
  // twelve windows in two rows of six (three columns each side of the door): lit while that Thing is still inside
  const n = v.stack.length, ww = Math.min(gw * 0.42, h * 0.16), wh = ww * 0.9;
  const cols = [0, 1, 2, 4, 5, 6];
  for (let i = 0; i < 12; i++) {
    const c = cols[i % 6], row = Math.trunc(i / 6), wx = x0 + (c + 0.5) * gw - ww / 2, wy = top + h * (0.3 + row * 0.24);
    ctx.fillStyle = i < n ? YOLK : '#2A2230'; ctx.fillRect(wx, wy, ww, wh); ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.strokeRect(wx, wy, ww, wh);
  }
  // the front door in the middle column, shut; two eyes over it
  const dw = gw * 0.42, dh = h * 0.42, dx = W / 2 - dw / 2, dy = base - dh;
  ctx.fillStyle = '#7A4A2E'; ctx.fillRect(dx, dy, dw, dh); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.strokeRect(dx, dy, dw, dh);
  ctx.fillStyle = YOLK; ctx.beginPath(); ctx.arc(dx + dw * 0.78, dy + dh * 0.55, Math.max(1.5, dw * 0.07), 0, 7); ctx.fill();
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(W / 2 + sx * dw * 0.45, dy - h * 0.12, Math.max(2.5, h * 0.06), 0, 7); ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(W / 2 + sx * dw * 0.45, dy - h * 0.1, Math.max(1.2, h * 0.03), 0, 7); ctx.fillStyle = INK; ctx.fill(); }
}
// The room turned, in the flat window (8 Dec; the 3D window has its own): the picture of the window tips over, and the Landlord
// sits at its long table in front of it, its legs hanging over the edge, a window lit for each Thing it kept. 0 to 1.4 s after it
// sat the room tips; a page opened later finds it tipped. Runs only while the room is turned.
function drawTurnedRoom(ctx, S, L, V) {
  if (V.win3d || !S.over || !S.turned) return;
  const v = S.visitors[S.turned.visitor]; if (!v) return;
  const q = V.anim.turnedAt ? Math.max(0, Math.min(1, (V.now - V.anim.turnedAt) / 1400)) : 1, a = -0.2 * q * q * (3 - 2 * q);
  const W = L.W, H = L.view, k = ctx.getTransform().a, sn = Math.abs(Math.sin(a)), z = Math.cos(a) + sn * Math.max(W / H, H / W); // z: just large enough that no corner is empty
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  ctx.translate(W / 2, H / 2); ctx.rotate(a);
  if (q > 0) { ctx.save(); ctx.scale(z, z); ctx.drawImage(ctx.canvas, 0, 0, Math.round(W * k), Math.round(H * k), -W / 2, -H / 2, W, H); ctx.restore(); }
  const h = Math.min(L.cw * 1.9, H * 0.38), tw = W * 0.45, ty = H * 0.17, th = Math.max(7, h * 0.09); // the table's half width, its top, how thick
  ctx.fillStyle = 'rgba(20,18,26,0.35)'; ctx.beginPath(); ctx.ellipse(0, ty + h * 0.4, tw, h * 0.09, 0, 0, 7); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.fillStyle = '#6E4527';
  for (const x of [-0.94, -0.34, 0.34, 0.94]) { ctx.beginPath(); ctx.rect(x * tw - 5, ty, 10, h * 0.4); ctx.fill(); ctx.stroke(); }
  landlordBody(ctx, v, -tw * 0.93, tw * 0.93, ty + h * 0.17, h, null);
  ctx.fillStyle = '#8A5A34'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(-tw, ty, tw * 2, th); ctx.fill(); ctx.stroke();
  ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, h * 0.035); ctx.beginPath(); // its legs over the near edge, a foot on each
  for (let i = 0; i < 10; i++) { const x = (i + 0.5) * tw * 0.186 - tw * 0.93, f = ty + th + h * 0.16; ctx.moveTo(x, ty + 1); ctx.lineTo(x, f); ctx.lineTo(x + (i < 5 ? -1 : 1) * h * 0.05, f); }
  ctx.stroke(); ctx.restore();
}
// A door, `s` tall, its foot at (x, y). Shut: a plain door in its frame. `open` (what an emptied Landlord leaves): one house front
// of its terrace, plum under a slate gable, the doorway and a round window all gold, the door swung right back, the light lying on
// the ground in front. The same picture as the 3D window's (doorD in shader.js): nothing else on the plain has a roof.
export function drawDoor(ctx, x, y, s, open) {
  ctx.save(); ctx.translate(x, y);
  if (!open) {
    const w = s * 0.5, h = s * 0.95;
    ctx.fillStyle = '#7A4A2E'; ctx.fillRect(-w / 2, -h, w, h); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, s * 0.05); ctx.strokeRect(-w / 2, -h, w, h);
    ctx.fillStyle = YOLK; ctx.beginPath(); ctx.arc(w * 0.3, -h * 0.5, Math.max(1.5, s * 0.04), 0, 7); ctx.fill();
    ctx.restore(); return;
  }
  const w = s * 0.29, e = s * 0.64, d = s * 0.17, dh = s * 0.52, lw = Math.max(1.2, s * 0.035); // half the wall, the eaves, half the doorway and its height
  ctx.fillStyle = 'rgba(246,206,104,0.75)'; ctx.beginPath(); ctx.moveTo(-d, 0); ctx.lineTo(d, 0); ctx.lineTo(d * 2, s * 0.2); ctx.lineTo(-d * 2, s * 0.2); ctx.closePath(); ctx.fill();
  ctx.lineJoin = 'round'; ctx.beginPath(); ctx.rect(-w, -e, w * 2, e); fillStroke(ctx, PLUM, lw);
  ctx.beginPath(); ctx.moveTo(-w * 1.25, -e); ctx.lineTo(0, -s); ctx.lineTo(w * 1.25, -e); ctx.closePath(); fillStroke(ctx, '#3A3444', lw);
  ctx.fillStyle = GOLD_DOOR; ctx.fillRect(-d, -dh, d * 2, dh); ctx.beginPath(); ctx.arc(0, -s * 0.76, s * 0.06, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-d, -dh); ctx.lineTo(-d * 2.3, -dh * 0.9); ctx.lineTo(-d * 2.3, s * 0.07); ctx.lineTo(-d, 0); ctx.closePath(); fillStroke(ctx, '#7A4A2E', lw);
  ctx.restore();
}
// The door's square on the table: the whole square lies in its light, inside a gold line with a dark edge, so it can be told
// whatever stands on it.
function drawDoorSquare(ctx, S, L, toy) {
  const c = doorAt(S); if (c < 0) return;
  const [x, y, w, h] = cellRect(L, c, 'table');
  ctx.save(); ctx.fillStyle = toy ? 'rgba(231,165,50,0.42)' : '#F3CE68'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.strokeStyle = toy ? '#2A1620' : PLUM; ctx.lineWidth = 4; ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  ctx.strokeStyle = YOLK; ctx.lineWidth = toy ? 2 : 1.5; ctx.strokeRect(x + 2, y + 2, w - 4, h - 4); ctx.restore();
}
// On the table: a long plum bar the width of the table on the far half of its row (what rests in that row still shows on the near
// half), twelve windows lit or dark, two eyes on the house side. Husk: a door tile on its square.
export function drawLandlordPiece(ctx, v, x, y, d, wobble) {
  const L = L0; if (!L) return;
  ctx.save(); ctx.translate(0, Math.sin(wobble * 20) * wobble * 2);
  if (v.state === 'husk') { drawDoor(ctx, x, y + d * 0.3, d * 0.95, true); ctx.restore(); return; }
  const x0 = 3, x1 = L.W - 3, t0 = y + L.ch * 0.02, hh = L.ch * 0.5;
  ctx.globalAlpha = 0.93;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0, t0, x1 - x0, hh, 6) : ctx.rect(x0, t0, x1 - x0, hh); fillStroke(ctx, PLUM, 2.5);
  ctx.globalAlpha = 1;
  const n = v.stack.length, ws = Math.min(L.cw * 0.25, hh * 0.5); // big enough to read as windows, not dots (5 Dec)
  for (let i = 0; i < 12; i++) {
    const c = [0, 1, 2, 4, 5, 6][i % 6], row = Math.trunc(i / 6), wx = (c + 0.5) * L.cw - ws * 1.1 + row * ws * 1.2, wy = t0 + hh / 2 - ws / 2;
    ctx.fillStyle = i < n ? YOLK : '#2A2230'; ctx.fillRect(wx, wy, ws, ws); ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.strokeRect(wx, wy, ws, ws);
  }
  ctx.fillStyle = '#7A4A2E'; ctx.fillRect(x - ws * 0.6, t0 + hh * 0.3, ws * 1.2, hh * 0.7); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.strokeRect(x - ws * 0.6, t0 + hh * 0.3, ws * 1.2, hh * 0.7);
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(x + sx * ws * 0.55, t0 + hh * 0.16, Math.max(2, hh * 0.1), 0, 7); ctx.fillStyle = PAPER; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke(); ctx.beginPath(); ctx.arc(x + sx * ws * 0.55, t0 + hh * 0.12, Math.max(1, hh * 0.05), 0, 7); ctx.fillStyle = INK; ctx.fill(); }
  ctx.restore();
}
// a bounce off the Landlord ("seen it": a form it has felt already): a bubble over the square of the impact for one second
function drawN7(ctx, S, L, V) {
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.kind !== 'landlord' || v.state !== 'walk' || !v.bounce || S.tick - v.bounce.at > 30) continue;
    const row = Math.trunc(cellAt(v.x, v.z) / 7), cell = row * 7 + v.bounce.col;
    for (const w of ['table', 'window']) {
      let [x, y, ww] = cellRect(L, cell, w);
      if (w === 'window' && V.win3d) { const p = V.win3d.project((v.bounce.col + 0.5 - 3.5) * 8, 10.5, v.z / U * 8); if (!(p[2] > 0)) continue; x = p[0] - ww / 2; y = p[1]; } // the 3D window: over its roof, above the column it was hit in
      ctx.save(); ctx.font = '700 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const text = 'seen it', tw = ctx.measureText(text).width + 12, bx = Math.max(tw / 2 + 2, Math.min(L.W - tw / 2 - 2, x + ww / 2)), by = y - 2;
      ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx - tw / 2, by - 9, tw, 18, 8) : ctx.rect(bx - tw / 2, by - 9, tw, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PLUM; ctx.fillText(text, bx, by + 1); ctx.restore();
    }
  }
}
// The end of the week (or a turned room): a paper card over the window. The buttons under it are the page's (main.js).
function wrapText(ctx, text, maxW) {
  const out = []; let line = '';
  for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line); return out;
}
export function weekCardLines(S) {
  const we = weekEnd(S); if (!we) return null;
  const T = weekTally(S), kept = T.oldest ? nameOfThing(S.things[T.oldest]) : '';
  if (we === 'turned') return ['The Landlord sat at the table.', 'The room turned. Your shelf and the plain are still yours.', 'Throw different things: in each row it feels each kind only once.'];
  const head = we === 'door' ? ['The week is over.', 'The Landlord is empty. It left a door on the plain.', 'You go outside for the first time, walk across your own garden, get smaller at the far edge, and land on a table in a bigger room.']
    : ['The week is over.'];
  return head.concat(['Things that came home this week: ' + T.homecomings + '.'], kept ? ['The oldest Thing you kept: ' + kept + '.'] : []);
}
function drawWeekCard(ctx, S, L, V) {
  const lines = S.over ? weekCardLines(S) : null; if (!lines) return;
  const we = weekEnd(S), pad = 16, w = L.W - 28, x = 14;
  const turned = we === 'turned';
  if (turned && V.anim.turnedAt && V.now - V.anim.turnedAt < 1700) return; // the window shows the room turning first
  ctx.save(); ctx.font = '600 15px system-ui, sans-serif';
  const body = []; lines.forEach((l, i) => { for (const p of wrapText(ctx, l, w - pad * 2)) body.push({ text: p, head: i === 0 }); });
  // a turned room's card has no picture and lies on the table, so the Landlord at its own table stays in view in the window (8 Dec)
  const pic = turned ? -8 : Math.min(110, L.view * 0.22), h = pad * 2 + pic + body.length * 21 + 8, y0 = turned ? L.tableTop : 0, y = y0 + Math.max(8, Math.min(L.view - h - 8, (L.view - h) / 2));
  ctx.fillStyle = turned ? 'rgba(20,18,26,0.3)' : 'rgba(20,18,26,0.55)'; ctx.fillRect(0, y0, L.W, L.view);
  ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, 10) : ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke();
  // the picture: an open door with light (the week is over)
  if (!turned && !(TOYWIN && we === 'door' && drawVisitorSlot(ctx, TOYWIN, { kind: 'landlord', state: 'husk' }, L.W / 2, y + pad + pic, pic * 0.9, pic))) drawDoor(ctx, L.W / 2, y + pad + pic * (we === 'door' ? 0.84 : 1), pic * (we === 'door' ? 0.84 : 1), we === 'door'); // the 3D look: the door's baked piece
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  body.forEach((b, i) => { ctx.font = (b.head ? '700 17px' : '500 15px') + ' system-ui, sans-serif'; ctx.fillStyle = b.head ? PLUM : INK; ctx.fillText(b.text, L.W / 2, y + pad + pic + 8 + i * 21); });
  ctx.restore();
}
