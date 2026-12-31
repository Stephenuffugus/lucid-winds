/* Small drawing helpers shared by the race: tones, uneven ink, painted words, the things that lie on the track. */
export const INK = '#17120e', YEL = '#f6c928', RED = '#d8392b', CREAM = '#efe3c6';
export function toneOf(hex, f) { const n = parseInt(hex.slice(1), 16), m = v => Math.max(0, Math.min(255, Math.round(v * f))); return 'rgb(' + m(n >> 16 & 255) + ',' + m(n >> 8 & 255) + ',' + m(n & 255) + ')'; }
export function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
export const FONT = "'Pit Lilita','Arial Black',sans-serif";
export function words(c, text, x, y, size, fill, align) { c.font = size + 'px ' + FONT; c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * 0.3; c.strokeStyle = INK; c.strokeText(text, x, y + size * 0.05); c.fillStyle = fill; c.fillText(text, x, y); }
/* a polygon with a line that swells and thins */
export function inked(c, pts, fill, w) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); }
  c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; c.lineWidth = w * (0.75 + ((i * 7) % 5) * 0.14); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }

const cache = {};
/* cog (cash), can (nitro), gold cog: S px per unit */
export function thing(name, turn) {
  const key = name + turn; if (cache[key]) return cache[key];
  const Q = 3, big = name === 'gold' ? 1.55 : 1, c = mk(44 * Q * big, 44 * Q * big), x = c.getContext('2d'); x.scale(Q * big, Q * big); x.translate(22, 22);
  if (name === 'can') { x.rotate(-0.28);
    inked(x, [[-7, -8], [7, -8], [8, 13], [-8, 13]], '#d8392b', 2.6); x.fillStyle = '#8f2018'; x.fillRect(2.5, -6.5, 4, 18); x.fillStyle = '#f0776a'; x.fillRect(-5.6, -6, 2.6, 16);
    inked(x, [[-4, -13], [4, -13], [5, -8], [-5, -8]], '#9aa0a0', 2.2); inked(x, [[-2, -17], [6, -17], [6, -13.4], [-2, -13.4]], YEL, 1.8);
    x.fillStyle = CREAM; x.fillRect(-7, -2, 14, 8); x.fillStyle = INK; x.font = '8px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('N', 0, 2.4);
  } else { const w = [1, 0.72, 0.28, 0.72][turn], base = name === 'gold' ? '#f6c928' : '#e2b23a'; x.scale(w, 1);
    const ring = (r, k) => { x.beginPath(); for (let i = 0; i < 32; i++) { const a = i / 32 * 6.2832, q = (i % 4 < 2 ? r : r * 0.8) * k; i ? x.lineTo(Math.cos(a) * q, Math.sin(a) * q) : x.moveTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); };
    x.save(); x.translate(3, 0); ring(14, 1.13); x.fillStyle = INK; x.fill(); x.restore(); ring(14, 1.13); x.fillStyle = INK; x.fill(); ring(14, 1); x.fillStyle = base; x.fill(); x.save(); x.clip(); x.fillStyle = '#a8761c'; x.beginPath(); x.arc(9, 9, 13, 0, 7); x.fill(); x.fillStyle = '#fff0b0'; x.beginPath(); x.arc(-9, -9, 7, 0, 7); x.fill(); x.restore();
    x.fillStyle = INK; x.beginPath(); x.arc(0, 0, 5.4, 0, 7); x.fill(); x.fillStyle = '#6b4326'; x.beginPath(); x.arc(0, 0.6, 3.4, 0, 7); x.fill(); }
  c.u = 44 * big; return cache[key] = c;
}
