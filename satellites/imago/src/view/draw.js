// M1's plain renderer. Reads the state and the animations; changes nothing.
import { U, COLS, ROWS, FAMS, hasLegs } from '../sim/index.js';
import { tableXY, windowXY, depthScale, cellRect } from './project.js';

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
    legs(ctx, s, phase || 0);
    ctx.save(); ctx.translate(0, -0.3 * s); ctx.scale(0.8, 0.8);
    const f = o.fam === 'Walker' ? baseFam(o) : o.fam;
    FORMS[f](ctx, s, fill, o.variant || (o.lineage[o.lineage.length - 2] || [])[1]);
    markGlyph(ctx, o.mark, 0.14 * s, -0.42 * s, s); ctx.restore();
  } else { FORMS[o.fam](ctx, s, fill, o.variant); markGlyph(ctx, o.mark, 0.14 * s, -0.42 * s, s); }
  ctx.restore();
}
function drawFixtureUpright(ctx, o, s) {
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
  } else if (k === 'Rib Fence') {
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
// ---------- the Usher ----------
export function drawUsher(ctx, v, x, y, s, phase, wobble, husk) {
  ctx.save(); ctx.translate(x, y);
  const lw = Math.max(1, s * 0.05);
  if (husk) {
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, s * 0.08); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -1.3 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.05 * s, -1.2 * s); ctx.lineTo(0.45 * s, -1.15 * s); ctx.lineTo(0.55 * s, -1.05 * s); ctx.lineTo(0.45 * s, -0.95 * s); ctx.lineTo(-0.05 * s, -0.98 * s); ctx.closePath();
    fillStroke(ctx, TINT.Bone, lw); ctx.restore(); return;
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
