/* The pictures of rides and riders. A sheet holds one ride in 24 headings and 5 poses with its shadows; a second sheet says which
   part each dot belongs to, so any colour and any jersey goes on any ride. Only what is about to be seen is loaded and painted. */
import { mk } from './ink.js';
import { rideById, outfit } from './rides.js';

export const CELL = 128, PPM = 35, FEET = 82.25;          // one picture; its feet are this far down it
const V = 'wd1229', HAT = 44, pics = {}, heads = {}; let H = null;
export const loadPic = src => pics[src] || (pics[src] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete pics[src]; no(new Error('missing ' + src)); }; i.src = 'assets/rides/' + src + '?v=' + V; }));
export async function loadRideArt() { if (!H) H = await fetch('assets/rides/heads.json?v=' + V).then(r => r.json()); }

/* part numbers in the id sheet: 1 paint, 2 second paint, 3 helmet, 4 helmet stripe, 5 goggles, 6 jersey, 7 chest, 8 trousers, 9 gloves, 10 boots */
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const HATS = ['#4F7FA3', '#E3BE62', '#F2C230', '#D8392B', '#2F3B46', '#E0A92A', '#A9A79C', '#C08A52', '#F4F3EC'];
export function coatOf(color, gear) {
  const o = outfit(gear), yel = color.toLowerCase() === '#f2c928', hat = o.hat >= 0 ? HATS[o.hat] : 0;
  return { hat: o.hat, pat: o.pat || 0, c: [0, color, yel ? '#EFE3C6' : '#F6C928', hat || color, hat || '#EFE3C6', o.GO || '#2A2622', o.JS || color, o.JA || '#EFE3C6', o.PT || '#EFE3C6', o.GL || '#F6C928', o.BT || '#3A302A'], pa: o.PA || '#EFE3C6' };
}
/* colours a drawn sheet by its part numbers. cell: how big one picture is, so a jersey's pattern sits still on the rider */
function paint(img, ids, coat, cell, sx, sy, w, h) {
  w = w || img.width; h = h || img.height; sx = sx || 0; sy = sy || 0; const c = mk(w, h), x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(ids, sx, sy, w, h, 0, 0, w, h); const m = x.getImageData(0, 0, w, h).data; x.clearRect(0, 0, w, h); x.drawImage(img, sx, sy, w, h, 0, 0, w, h); const im = x.getImageData(0, 0, w, h), d = im.data, C = coat.c.map(q => q ? rgb(q) : 0), P = rgb(coat.pa), u = cell / 128;
  for (let i = 0, n = w * h * 4; i < n; i += 4) {
    if (m[i] < 10 || !d[i + 3]) continue; const k = Math.round(m[i] / 20); if (k > 10) continue; let q = C[k]; const g = k === 1 || k === 3 || k === 6 ? 255 : 210;
    if (k === 6 && coat.pat) { const px = (i >> 2) % w % cell / u, py = ((i >> 2) / w | 0) % cell / u, e = coat.pat; if (e === 1 ? ((px + 1) % 7 < 2.4) !== (py % 7 < 2.4) : e === 2 ? ((px * 3 + py * 5) % 23 < 6 && (py * 2 + px) % 13 < 7) : e === 3 ? (py + px * .2) % 13 < 3.6 : (px - py + 256) % 15 < 3) q = P; }
    d[i] = Math.min(255, d[i] * q[0] / g); d[i + 1] = Math.min(255, d[i + 1] * q[1] / g); d[i + 2] = Math.min(255, d[i + 2] * q[2] / g);
  }
  x.putImageData(im, 0, 0); return c;
}
/* one hat in its 24 headings and 4 leans, painted once */
async function hatStrip(k) { const key = 'h' + k; if (!heads[key]) { const [a, b] = await Promise.all([loadPic('hats.webp'), loadPic('hats-id.webp')]); heads[key] = paint(a, b, { c: [0, 0, 0, 0, 0, '#2A2622', 0, 0, 0, 0, 0], pa: '#EFE3C6', pat: 0 }, HAT, 0, k * 4 * HAT, 24 * HAT, 4 * HAT); } return heads[key]; }

const done = [], keep = [];
const spots = (() => { let c = null; return (w, h) => { if (c) return c; c = mk(w, h); const x = c.getContext('2d'); let r = 7; const n = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26000; i++) { const s = 0.4 + n() * n() * 2.3; x.fillStyle = n() < 0.6 ? '#4a2d18' : '#6f4727'; x.beginPath(); x.ellipse(n() * w, n() * h, s, s * 0.8, n() * 3, 0, 7); x.fill(); } return c; }; })();
/* the finished sheet for one rider: {c: colours, m: the same rider under mud, at half size} */
export async function riderSheet(ride, color, gear) {
  ride = rideById(ride).id; const coat = coatOf(color, gear), key = ride + JSON.stringify(coat), have = done.find(o => o.key === key); if (have) { done.splice(done.indexOf(have), 1); done.unshift(have); return have; }
  await loadRideArt(); const [a, b, hat] = await Promise.all([loadPic(ride + '.webp'), loadPic(ride + '-id.webp'), coat.hat >= 0 ? hatStrip(coat.hat) : 0]);
  await new Promise(r => setTimeout(r, 0));                // one rider at a time, so the page keeps answering
  const c = paint(a, b, coat, CELL), x = c.getContext('2d');
  if (hat) for (let p = 0; p < 5; p++) for (let k = 0; k < 24; k++) { const [hx, hy, hz, s] = H[ride][p], t = k * Math.PI / 12, i = p * 24 + k, X = (hx * Math.cos(t) - hy * Math.sin(t) + CELL / PPM / 2) * PPM, Y = (hx * Math.sin(t) + hy * Math.cos(t) - .75 * hz) * PPM + FEET; x.drawImage(hat, k * HAT, (p === 4 ? 0 : p) * HAT, HAT, HAT, (i % 16) * CELL + X - 22 * s, (i >> 4) * CELL + Y - 29 * s, HAT * s, HAT * s); }
  let mud = keep.find(o => o.ride === ride); if (!mud) { const m = mk(a.width / 2, a.height / 2), y = m.getContext('2d'); y.drawImage(spots(m.width, m.height), 0, 0); y.globalCompositeOperation = 'destination-in'; y.drawImage(a, 0, 0, m.width, m.height); keep.unshift(mud = { ride, m }); if (keep.length > 5) keep.length = 5; }
  const o = { key, ride, c, m: mud.m }; done.unshift(o); if (done.length > 5) done.length = 5; return o;
}

/* the big pictures in the shed: the ride with you on it, and the things on the hooks */
export const TOP = 90;                                   // room above the picture for a tall hat
const BIG = 200, GC = 288, WALL = CELL * BIG / PPM;
export async function bigRide(ride, color, gear) {
  await loadRideArt(); const coat = coatOf(color, gear), [a, b, g, gi] = await Promise.all([loadPic('big/' + ride + '.webp'), loadPic('big/' + ride + '-id.webp'), loadPic('big/gear.webp'), loadPic('big/gear-id.webp')]), c = mk(a.width, a.height + TOP); c.getContext('2d').drawImage(paint(a, b, coat, WALL), 0, TOP);
  if (coat.hat >= 0) { const [hx, hy, hz, s] = H[ride][0], t = .5, k = s, X = (hx * Math.cos(t) - hy * Math.sin(t) + 1.9) * BIG, Y = (hx * Math.sin(t) + hy * Math.cos(t) - 1.25 * hz + 2.95) * BIG; c.getContext('2d').drawImage(gearPic(g, gi, coat.hat < 8 ? coat.hat : coat.hat + 5, coat), X - 144 * k, Y - 168 * k + TOP, GC * k, GC * k); }
  return c;
}
const gearPic = (g, gi, i, coat) => paint(g, gi, coat, WALL, i * GC, 0, GC, GC);
/* one piece by itself: helmets 0 to 7, then goggles, gloves, boots, chest guard, jersey */
export async function gearIcon(piece) {
  const [g, gi] = await Promise.all([loadPic('big/gear.webp'), loadPic('big/gear-id.webp')]), s = piece.set, w = {}; w[piece.slot] = piece.id; const coat = coatOf('#C9C6BB', w), i = piece.slot === 'helmet' ? (s.hat < 8 ? s.hat : s.hat + 5) : 8 + ['goggles', 'gloves', 'boots', 'chest', 'jersey'].indexOf(piece.slot); return gearPic(g, gi, i, coat);
}

/* all the rides small, in the order of the list, in your colour */
let small = null;
export async function rideThumbs(color) { if (small && small.color === color) return small.c; const [a, b] = await Promise.all([loadPic('big/small.webp'), loadPic('big/small-id.webp')]), c = paint(a, b, coatOf(color, null), 140); small = { color, c }; return c; }
