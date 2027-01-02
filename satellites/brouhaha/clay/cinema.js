/* The picture house. A level three stops being a fight and becomes a short film: a pelmet and a timber sill slide in, the lamps change,
   three to five hard cuts tell it, a clay card carries the name, and a curtain hands the ring back.
   It only looks at the world. What the bodies do stays in shows.js; here is where the camera stands, what the light is, and what frames it. */
import * as THREE from '../vendor/three.module.min.js';
import { from, V } from './skin.js';
import { lamp } from './set.js';
const at = n => new URL('./' + n, import.meta.url).href, lerp = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = k => { k = cl(k); return k * k * (3 - 2 * k); }, out = k => 1 - (1 - cl(k)) ** 3;

/* what the lamps do. sun, sky and back are [colour, strength], tent is what the walls and the crowd are painted down to */
const MOOD = {
  goose: { sun: [0xffcf8e, 3.3], sky: [0xffc9a0, .72], back: [0xff7a4a, 1.7], at: [-3.2, 5.6, 5.2], tent: [.5, .3, .32], dim: .8 },
  dracula: { sun: [0xd3e0ff, 3.4], sky: [0x7f94d0, .85], back: [0x9cc0ff, 3.4], at: [-5.2, 6.2, 2.6], tent: [.17, .22, .38], dim: .42 },
  medusa: { sun: [0xd9ffd6, 2.8], sky: [0x9ec7a8, .85], back: [0x7fe0a8, 1.9], at: [-3.4, 6.4, 5.2], tent: [.3, .42, .36], dim: .74 },
  horseman: { sun: [0xffb877, 2.9], sky: [0x8d78b8, .85], back: [0xff8a3a, 2.4], at: [-3.8, 5.8, 5.2], tent: [.36, .27, .42], dim: .68 },
  bigfoot: { sun: [0xffe6b8, 3.1], sky: [0xb8c9a0, .9], back: [0xbfe0ff, 1.6], at: [-3.8, 6.8, 5.2], tent: [.42, .4, .34], dim: .8 },
  rasputin: { sun: [0xe4ccff, 2.7], sky: [0x9a80c8, .85], back: [0xc08aff, 2.3], at: [-3, 6.6, 5], tent: [.34, .25, .46], dim: .66 },
  mummy: { sun: [0xffe2a8, 3.5], sky: [0xe0b98a, .7], back: [0x5fd0c4, 2.3], at: [-2.6, 7, 4.2], tent: [.4, .29, .2], dim: .6 },
  monster: { sun: [0xdcefff, 3.1], sky: [0x8fb4dc, .95], back: [0xffc08a, 2.2], at: [-4.2, 4.6, 4.6], tent: [.2, .3, .44], dim: .5 },
  monkey: { sun: [0xffe0a0, 3.3], sky: [0xffc6b0, .85], back: [0xff9a5a, 2.1], at: [-3.6, 6.4, 5.2], tent: [.5, .32, .34], dim: .78 },
  wolf: { sun: [0xffe6c0, 3.2], sky: [0xa8b8e0, .9], back: [0xffa05a, 2.2], at: [-3.6, 6.2, 5.2], tent: [.36, .36, .5], dim: .78 } };
MOOD.robin = { sun: [0xfff0c4, 3.3], sky: [0xa8d8b0, .85], back: [0xffb64a, 2.2], at: [-3.4, 6.4, 5], tent: [.28, .42, .3], dim: .72 };
MOOD.baba = { sun: [0xffdca0, 3.2], sky: [0xa8c8d8, .9], back: [0xffa84a, 2.3], at: [-3.4, 6.3, 5.2], tent: [.34, .44, .4], dim: .78 };
MOOD.henry = { sun: [0xffdcae, 3.2], sky: [0xa8b4d8, .85], back: [0xff8a3c, 2.3], at: [-3.5, 6.3, 5.1], tent: [.36, .33, .46], dim: .74 };
MOOD.bunyan = { sun: [0xffedc8, 3.1], sky: [0xa9c8e8, .95], back: [0xffb46a, 2.1], at: [-3.6, 6.2, 5.2], tent: [.32, .44, .42], dim: .78 };
MOOD.gingerbread = { sun: [0xffd6a0, 3.2], sky: [0xf0b8cc, .9], back: [0xff7a3a, 2.3], at: [-3.4, 6.2, 5.2], tent: [.44, .3, .34], dim: .78 };
MOOD.humpty = { sun: [0xfff0cc, 3.2], sky: [0xa6d4e6, .95], back: [0xffb04a, 2.2], at: [-3.5, 6.3, 5.2], tent: [.28, .42, .5], dim: .78 };

/* the drawing on the card, pressed in with the edge of a tool. u is one hundredth of the card */
const DOODLE = {
  goose: (g, u, line) => { for (let i = 0; i < 4; i++) { const x = 13 * u + i * 9.4 * u, y = (72 + (i % 2) * 2.4) * u; line([[x - 3.6 * u, y - 2 * u], [x - 1.4 * u, y + 2 * u], [x + 1.6 * u, y + 1.4 * u], [x + 2.2 * u, y - 3.4 * u], [x + 4.4 * u, y - 3.2 * u]]); } line([[52 * u, 72 * u], [68 * u, 72 * u]]); line([[63 * u, 68 * u], [68.6 * u, 72 * u], [63 * u, 76 * u]]); g.beginPath(); g.arc(80 * u, 66.4 * u, 2.6 * u, 0, 7); g.stroke(); line([[80 * u, 69 * u], [80 * u, 75 * u], [76.6 * u, 80 * u]]); line([[80 * u, 75 * u], [83.4 * u, 80 * u]]); line([[75.6 * u, 71 * u], [84.4 * u, 71 * u]]); line([[72.5 * u, 63.5 * u], [87.5 * u, 81 * u]], 1); line([[87.5 * u, 63.5 * u], [72.5 * u, 81 * u]], 1); },
  dracula: (g, u, line) => { g.beginPath(); g.arc(27 * u, 71 * u, 6.4 * u, .7, 5.2); g.quadraticCurveTo(24 * u, 71 * u, 31.6 * u, 75.4 * u); g.stroke(); line([[43 * u, 67 * u], [50 * u, 64.4 * u], [68 * u, 66.6 * u], [68 * u, 75.4 * u], [50 * u, 77.6 * u], [43 * u, 75 * u], [43 * u, 67 * u]]); for (const [x, y, s] of [[74, 66, 2.4], [79, 70, 3], [85, 75, 3.8]]) line([[(x - s / 2) * u, (y - s) * u], [(x + s / 2) * u, (y - s) * u], [(x - s / 2) * u, y * u], [(x + s / 2) * u, y * u]]); } };

const CW = 1024, CH = 640;
function card(who, name, color) { const cv = (fn, srgb) => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; fn(c.getContext('2d')); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }, hex = '#' + color.toString(16).padStart(6, '0'), u = CW / 100;
  const words = (g, ink, alt) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = alt; g.font = `400 ${6.6 * u}px Slab, Georgia, serif`; g.fillText(who, 50 * u, 13.4 * u); let s = 17; g.font = `400 ${s * u}px Slab, Georgia, serif`; const wide = 84 * u, w = g.measureText(name).width, rows = []; if (w > wide * 1.35 || (w > wide && name.includes(' '))) { const q = name.split(' '), m = q.length > 1 ? q.reduce((b, _, i) => { const a = Math.max(q.slice(0, i).join(' ').length, q.slice(i).join(' ').length); return i && a < b[0] ? [a, i] : b; }, [99, 1])[1] : 1; rows.push(q.slice(0, m).join(' '), q.slice(m).join(' ')); s = 13.4; } else rows.push(name); g.font = `400 ${s * u}px Slab, Georgia, serif`; const most = Math.max(...rows.map(r => g.measureText(r).width)); if (most > wide) { s *= wide / most; g.font = `400 ${s * u}px Slab, Georgia, serif`; } g.fillStyle = ink; const d = DOODLE[who_(who)], mid = d ? (rows.length > 1 ? 30.6 : 33) : 38; rows.forEach((r, i) => g.fillText(r, 50 * u, (mid + (i - (rows.length - 1) / 2) * s * .98) * u)); };
  const who_ = w => ({ 'The Goose': 'goose', Goose: 'goose', Dracula: 'dracula', 'Count Dracula': 'dracula' })[w] || '', scratch = (g, ink, k) => { const f = DOODLE[who_(who)]; if (!f) return; g.lineCap = g.lineJoin = 'round'; const line = (p, bold) => { g.strokeStyle = bold ? '#b8382c' : ink; if (k) g.strokeStyle = ink; g.lineWidth = (bold ? 1.7 : 1.25) * u; g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); }; g.strokeStyle = ink; g.lineWidth = 1.25 * u; f(g, u * .7, (p, b) => line(p.map(([x, y]) => [x, y]), b)); };
  const place = (g, fn) => { g.save(); g.translate(16 * u, .4 * u); fn(); g.restore(); }, frame = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.roundRect(3.4 * u, 3.4 * u, CW - 6.8 * u, CH - 6.8 * u, 4 * u); g.stroke(); };
  const map = cv(g => { g.fillStyle = '#eed9ae'; g.fillRect(0, 0, CW, CH); for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? '#fff0cc18' : '#b98f5a14'; const x = (i * 397) % CW, y = (i * 211) % CH; g.beginPath(); g.ellipse(x, y, 20 + i % 50, 10 + i % 26, i, 0, 7); g.fill(); } frame(g, hex, 2.4 * u); words(g, '#3a1b2c', '#8f3b34'); place(g, () => scratch(g, '#5b3a3a')); }, 1);
  /* everything first, then one blur over the lot: a blur for every stroke took most of the time a card costs */ const bump = cv(g => { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = CW; c.height = CH; for (const k of [g, q]) { k.fillStyle = '#707070'; k.fillRect(0, 0, CW, CH); } frame(q, '#d8d8d8', 2.4 * u); words(q, '#f4f4f4', '#d0d0d0'); place(q, () => scratch(q, '#181818', 1)); g.filter = 'blur(3px)'; g.drawImage(c, 0, 0); g.filter = 'none'; });
  const s = new THREE.Shape(), W = .5, H = W * CH / CW, r = .045, w2 = W / 2, h2 = H / 2, wob = i => Math.sin(i * 5.1) * .004; s.moveTo(-w2 + r, -h2 + wob(1)); s.lineTo(w2 - r, -h2 + wob(2)); s.quadraticCurveTo(w2, -h2, w2 + wob(3), -h2 + r); s.lineTo(w2 + wob(4), h2 - r); s.quadraticCurveTo(w2, h2, w2 - r, h2 + wob(5)); s.lineTo(-w2 + r, h2 + wob(6)); s.quadraticCurveTo(-w2, h2, -w2 + wob(7), h2 - r); s.lineTo(-w2 + wob(8), -h2 + r); s.quadraticCurveTo(-w2, -h2, -w2 + r, -h2 + wob(1));
  const geo = new THREE.ExtrudeGeometry(s, { depth: .012, bevelThickness: .01, bevelSize: .008, bevelSegments: 3, curveSegments: 6 }), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + .5, p.getY(i) / H + .5);
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 2.2, roughness: .72, fog: false })); }

/* where the camera stands. Each entry is [the tick it starts, a function of what is going on]. Everything is measured from the two fighters, so it holds at any distance and facing either way */
const face = (x, d, side, near, y = 1.42, lift = 0) => ({ x: x + d * 1.5 * side, y: y + lift, z: near, tx: x + d * .86 * side, ty: y - .04, tz: 0 });
/* a first cut with the name card in it: the lens goes along, and back, by as much as the rival stands off, so he stands between the one whose turn it is and the card, never behind it */
const meet = (x, d, off, near, y = 1.42, lift = 0) => ({ x: x + d * (off + .35), y: y + lift, z: Math.max(near, 1.25 * (off + .6)), tx: x + d * (off - .05), ty: y - .04, tz: 0 });
MOOD.alien = { sun: [0xffe8c4, 3.1], sky: [0xa6e0c8, .95], back: [0xff9a5a, 2.1], at: [-3.6, 6.2, 5.2], tent: [.3, .42, .46], dim: .76 };
MOOD.piper = { sun: [0xfff0d0, 3.4], sky: [0xb8a4e8, .9], back: [0xb8ff5a, 2], at: [-3.4, 6.4, 5], tent: [.36, .28, .46], dim: .76 };
MOOD.minotaur = { sun: [0xffe2b4, 3.3], sky: [0xe8b49a, .8], back: [0xff6a3c, 2.2], at: [-3.4, 6.6, 5], tent: [.46, .26, .2], dim: .74 };
MOOD.cyclops = { sun: [0xd9e4ff, 2.6], sky: [0x8fb6c8, .8], back: [0x3fd0c0, 2.2], at: [-3.2, 7, 4.6], tent: [.16, .3, .36], dim: .62 };
MOOD.phoenix = { sun: [0xffd0a8, 3.1], sky: [0xb07ad0, .7], back: [0xff4f86, 2.8], at: [2.6, 7, 4.6], tent: [.4, .14, .34], dim: .8 };
const GONE = { goose: 17, dracula: 26, bigfoot: 19, medusa: 22, rasputin: 18, horseman: 17, monster: 20, mummy: 21, monkey: 20, wolf: 20 };                                                                          // the tick a name card starts to leave
GONE.alien = 20;
MOOD.ghost = { sun: [0xdcf0ff, 3.0], sky: [0x8fb0c4, .85], back: [0x9cff8a, 2.3], at: [-3.4, 6.1, 5.1], tent: [.2, .3, .34], dim: .7 };
GONE.ghost = 20;
GONE.robin = 20;
GONE.minotaur = 20;
GONE.piper = 20;
GONE.cyclops = 20;
GONE.rumpel = 18;
MOOD.rumpel = { sun: [0xffe6b0, 3.3], sky: [0xd8a8c0, .85], back: [0xffb44a, 2.3], at: [-3.3, 6.3, 5.2], tent: [.44, .24, .34], dim: .73 };
GONE.phoenix = 20;
GONE.baba = 20;
GONE.bunyan = 20;
GONE.henry = 20;
GONE.gingerbread = 20;
GONE.humpty = 20;
MOOD.mothman = { sun: [0xffcf96, 3.3], sky: [0xb49ab4, .85], back: [0xff7a4a, 2.2], at: [-3.2, 6.4, 5], tent: [.4, .3, .4], dim: .72 };
GONE.mothman = 20;
const CUTS = {
  goose: q => [
    [0, () => { const e = cl(Math.abs(q.X0 - q.Y) - 1.5, 0, 1.6); /* the further off the rival stands the further back the lens: his face stays between her and the card */ return { x: q.Y + q.d * (1.98 + e * .95), y: 1.3 + q.u * .08, z: 4.15 - q.u * .4 + e * 1.5, tx: q.Y + q.d * (1.16 + e * .95), ty: 1.62 + e * .1, tz: 0, roll: q.d * .03 }; }],
    [22, () => ({ x: q.X0 + q.d * (.3 - q.u * .15), y: .95 + q.u * .12, z: 3.6 - q.u * .35, tx: q.X0 + q.d * .22, ty: 1.3, tz: -.6, roll: -q.d * .035 })],
    [44, () => ({ x: q.X0 + q.d * (1.9 - q.u * .1), y: .5, z: 2.9, tx: q.X0 - q.d * .55, ty: 1.12, tz: 0, roll: q.d * .05 })],
    [q.H + 5, () => ({ x: q.X0 + q.d * (-.1 + q.u * 1.1), y: 1.15, z: 5.7, tx: q.X0 + q.d * (-.05 + q.u * 1.1), ty: 1.5, tz: 0 })],
    [q.L + 4, () => ({ x: q.X + q.d * .55, y: .7 + q.u * .08, z: 4.1 - q.u * .55, tx: q.X + q.d * .1, ty: 1.02, tz: 0, roll: -q.d * .02 })]],
  dracula: q => [
    [0, () => ({ ...face(q.Y, q.d, 1, 3.7 - q.u * .4, 1.5, -.42 + q.u * .1), roll: -q.d * .035 })],
    [32, () => { const c = grave(q.X0, q.d), r = c - q.d * 1.72; return { x: r - q.d * (.55 - q.u * .1), y: .95 + q.u * .12, z: 3.5 - q.u * .3, tx: r + q.d * .62, ty: 1.12, tz: -.1, roll: q.d * .035 }; }],
    [58, () => { const c = grave(q.X0, q.d); return { x: c - q.d * (1.75 - q.u * .2), y: .5, z: 5.4 - q.u * .3, tx: c - q.d * .72, ty: 1.6, tz: 0, roll: -q.d * .05 }; }],
    [q.H - 7, () => { const c = grave(q.X0, q.d); return { x: c - q.d * .5, y: 1.7, z: 5.5, tx: c - q.d * .35, ty: 1.18, tz: 0 }; }],
    [q.H + 11, () => { const c = grave(q.X0, q.d); return { x: c - q.d * (1.7 - q.u * .7), y: 1.05 - q.u * .3, z: 4.3 - q.u * .85, tx: c - q.d * .15, ty: .74, tz: 0, roll: q.d * .02 }; }],
    [q.L - 4, () => { const c = grave(q.X0, q.d); return { x: c - q.d * 1.25, y: .72, z: 5.2 - q.u * .4, tx: c - q.d * 1.05, ty: 1.22, tz: 0, roll: q.d * .025 }; }]],
  bigfoot: q => { const [a, b] = clearing(q.X0, q.Y, q.d), d = q.d, u = q.u; return [
    [0, () => ({ x: q.Y + d * (.9 - u * .1), y: 1.2, z: 5 - u * .5, tx: q.Y + d * .75, ty: 1.72, tz: 0, roll: d * .02 })],
    [27, () => ({ x: a + d * (1.05 - u * .1), y: 1.55, z: 3.9 - u * .35, tx: a + d * .8, ty: 1.5, tz: 0, roll: -d * .035 })],
    [48, () => ({ x: a + d * .75, y: .5, z: 5.5 + u * .3, tx: a + d * .55, ty: 1.62 + u * .25, tz: 0, roll: d * .03 })],
    [66, () => ({ x: b + d * (1.75 - u * .15), y: 1.25, z: 2.5, tx: a + d * .5, ty: 1.55, tz: 0, roll: d * .04 })],
    [q.H - 7, () => ({ x: (a + b) / 2 + d * .1, y: 1.5, z: 6.9, tx: (a + b) / 2 + d * .1, ty: 1.6, tz: 0 })],
    [q.H + 15, () => ({ x: lerp(a, b, .6), y: 1.5 - u * .1, z: 5.9 - u * .5, tx: lerp(a, b, .56), ty: 1.14, tz: 0, roll: -d * .025 })],
    [q.H + 30, () => ({ x: a + d * 1.75, y: 1.1, z: 5.6 - u * .4, tx: a + d * 1.3, ty: 1.25, tz: 0, roll: d * .015 })]]; },
  medusa: q => { const d = q.d, u = q.u, near = q.X0 - d * 1.5; return [
    [0, () => ({ ...meet(q.Y, d, Math.abs(q.X0 - q.Y), 3.9 - u * .4, 1.54, -.1 + u * .06), roll: d * .03 })],
    [25, () => ({ x: q.Y + d * (1.7 - u * .1), y: .8 + u * .1, z: 5.3 + u * .8, tx: q.Y + d * .6, ty: 1.6 + u * .6, tz: 0, roll: -d * .045 })],
    [48, () => { const c = (q.Y + q.X0) / 2; return { x: c - d * (.2 - u * .3), y: 1.25, z: 7 - u * .4, tx: c + d * u * .15, ty: 1.85, tz: 0, roll: d * .03 }; }],
    [q.H - 2, () => ({ x: q.X0 - d * (.5 - u * .1), y: 1, z: 6.2, tx: q.X0 - d * .5, ty: 1.9, tz: 0, roll: -d * .03 })],
    [q.H + 24, () => ({ x: q.X0 - d * (.95 - u * .1), y: 1.5, z: 6.1 - u * .5, tx: q.X0 - d * .62, ty: 1.86, tz: 0 })],
    [q.L - 1, () => ({ x: q.X0 + d * (.1 + u * .3), y: 1, z: 6.3 - u * .4, tx: q.X0 + d * (.05 + u * .25), ty: 1.3, tz: 0, roll: d * .02 })]]; },
  rasputin: q => { const d = q.d, u = q.u, big = q.X0 - d * 1.95, mid = (big + q.X0) / 2; return [
    [0, () => ({ ...face(q.Y, d, 1, 3.95 - u * .35, 1.46, -.12), roll: -d * .03 })],
    [18, () => ({ x: q.Y + d * .9, y: 1.5, z: 5.2 - u * .3, tx: q.Y + d * .35, ty: 1.3 - u * .6, tz: 0, roll: d * .03 })],
    [30, () => ({ x: q.X0 - d * .7, y: 1.7 - u * .2, z: 5.2 - u * .4, tx: q.X0 - d * .35, ty: 1.16, tz: 0, roll: -d * (.02 + u * .04) })],
    [45, () => ({ x: mid + d * (1 - u * .15), y: 1.05, z: 10.5 - u * .4, tx: mid - d * .05, ty: 2.72, tz: 0, roll: d * .04 })],
    [q.H + 20, () => ({ x: mid + d * (.9 - u * .5), y: 1, z: 11.1 - u * .3, tx: mid - d * .15, ty: 2.95 + u * .2, tz: 0, roll: -d * .04 })],
    [q.L - 5, () => ({ x: mid + d * .15, y: 1.8, z: 8.2, tx: mid + d * .1, ty: 2, tz: 0 })],
    [q.L + 17, () => ({ x: mid + d * .35, y: 1.1, z: 5.6 - u * .5, tx: mid + d * .2, ty: 1.3, tz: 0, roll: d * .02 })]]; },
  horseman: q => { const d = q.d, u = q.u, e = cl(Math.abs(q.X0 - q.Y) - 2, 0, 3), r = 1.5 * soft((q.t - q.H) / 9) /* along with the two as the horse goes through him */; return [
    [0, () => ({ ...face(q.Y, d, 1, 3.5 - u * .4, 1.36, -.2), roll: d * .03 })],
    [18, () => ({ x: q.Y + d * (1.5 - u * .2), y: .9, z: 7.1 + e * .5, tx: q.Y + d * (.1 + e * .2), ty: 1.8 + u * .22, tz: 0, roll: -d * .03 })],
    [54, () => ({ x: lerp(q.Y, q.X0, .35 + u * .6) + d * (.9 + r), y: .95, z: 6.9 - u * .4 + e * .8 * (1 - u * .6), tx: lerp(q.Y, q.X0, .25 + u * .72) + d * r, ty: 1.84 + e * .1, tz: 0, roll: d * .05 })],
    [q.H + 10, () => ({ x: q.X0 - d * (.9 - u * .4 - 1.9 * (1 - u)), y: .95, z: 6.6 - u * .7, tx: q.X0 + d * (.75 + 1.9 * (1 - u)), ty: 1.75, tz: 0, roll: -d * .05 })],
    [q.L - 3, () => ({ x: q.X0 - d * (.3 + u * .35), y: 1, z: 7 - u * .5, tx: q.X0 - d * (.1 + u * .35), ty: 1.85, tz: 0, roll: d * .025 })]]; },
  /* his face into the wind; the whole of the ice; low along the crack; up with the one who flies; down with the splash; the bow */
  monster: q => { const d = q.d, u = q.u, [a, b, c] = q.hits; return [
    [0, () => ({ ...face(q.Y, d, 1, 3.5 - u * .5, 1.72, -.34 + u * .1), roll: -d * .03 })],
    [30, () => ({ x: (q.Y + q.X0) / 2 - d * (.3 - u * .3), y: 1.3, z: 7.2 - u * .4, tx: (q.Y + q.X0) / 2, ty: 1.45, tz: 0, roll: d * .015 })],
    [a - 12, () => ({ x: q.Y + d * (1.6 - u * .15), y: .5, z: 4.4, tx: q.Y + d * .7, ty: 1.25, tz: 0, roll: -d * .04 })],
    [b - 9, () => ({ x: (q.Y + q.X0) / 2, y: 1.3 + u * .4, z: 7.9, tx: (q.Y + q.X0) / 2 + d * .25, ty: 1.75 + Math.sin(u * Math.PI) * .9, tz: 0 })],
    [c - 7, () => ({ x: (q.Y + q.X0) / 2 + d * .9, y: 1.6, z: 7.2 - u * .35, tx: (q.Y + q.X0) / 2 + d * .45, ty: 1.5, tz: 0, roll: d * .02 })],
    [c + 12, () => ({ x: (q.Y + q.X0) / 2 + d * .6, y: 1.5, z: 7.1 - u * .5, tx: (q.Y + q.X0) / 2 + d * .6, ty: 1.3, tz: 0, roll: -d * .015 })]]; },
  /* his eye over the card; the heart out; the whole of the scales; under the pan; the pen; the sum */
  mummy: q => { const d = q.d, u = q.u, [a, b, c] = q.hits, mid = (q.Y + q.X0) / 2; return [
    [0, () => ({ ...face(q.Y, d, 1, 3.95 - u * .35, 1.84, -.24 + u * .1), roll: d * .025 })],
    [24, () => ({ x: q.X0 - d * (.9 - u * .2), y: 1.25 + u * .3, z: 4.9 + u * .4, tx: q.X0 - d * .5, ty: 1.5 + u * .6, tz: 0, roll: -d * .03 })],
    [46, () => ({ x: mid + d * (.3 - u * .3), y: 1.5, z: 7.5 - u * .5, tx: mid, ty: 1.95, tz: 0, roll: d * .015 })],
    [a - 7, () => ({ x: q.X0 - d * (1.5 - u * .2), y: .75, z: 6.6, tx: q.X0 - d * .55, ty: 1.95, tz: 0, roll: -d * .04 })],
    [b + 11, () => ({ ...face(q.Y, d, 1, 3.3 - u * .3, 1.6, .1), roll: d * .03 })],
    [c - 9, () => ({ x: mid + d * .2, y: 1.5, z: 7.4 - u * .4, tx: mid + d * .1, ty: 1.9, tz: 0, roll: d * .02 })],
    [c + 16, () => ({ x: mid + d * .5, y: 1.4, z: 7.4 - u * .6, tx: mid + d * .4, ty: 1.45, tz: 0, roll: -d * .015 })]]; },
  /* his face, pleased; the ride, all of it; the stones come up; each of the three a step closer; then back, for the signature */
  monkey: q => { const d = q.d, u = q.u, [a, b, c] = q.hits, M = (q.Y + q.X0) / 2; return [
    [0, () => ({ ...face(q.Y, d, 1, 3.5 - u * .5, 1.5, -.3 + u * .1), roll: d * .03 })],
    [27, () => ({ x: M - d * (.5 - u * .6), y: 1.5, z: 7.3 - u * .4, tx: M, ty: 1.5, tz: 0, roll: -d * .03 })],
    [a - 22, () => ({ x: M + d * .3, y: .8, z: 7.6 - u * .5, tx: M, ty: 1.95 + u * .1, tz: 0, roll: d * .03 })],
    [b - 11, () => ({ x: M + d * .9, y: .75, z: 6.3 - u * .3, tx: M + d * .1, ty: 1.7, tz: 0, roll: -d * .04 })],
    [c - 10, () => ({ x: M - d * .2, y: 1.2, z: 7.4 - u * .4, tx: M + d * .3, ty: 1.65, tz: 0, roll: d * .02 })],
    [c + 14, () => ({ x: M + d * .3, y: 1.5, z: 7.2 - u * .9, tx: M + d * .25, ty: 2.1 + u * .1, tz: -.5 })]]; },
  /* his face as it fills; the whole of the straw; the sticks, from where they will land; his cheeks against a wall that stays; the wall; and who comes down the chimney.
     A and B are where the two of them stand once the house has its room: the same sum as in his show */
  /* her, not impressed; then the two of them small, because something has to come in behind her; the rest is the hut's own, out of shows-baba.js */
  baba: q => { const d = q.d, u = q.u; return [
    [0, () => ({ ...face(q.Y, d, 1, 3.6 - u * .5, 1.24, -.3 + u * .1), roll: d * .025 })],
    [30, () => q.want || q.wide]]; },
  wolf: q => { const d = q.d, u = q.u, [a, b, c] = q.hits, n = Math.max(0, 3.02 - Math.abs(q.X0 - q.Y)), m = Math.min(n, Math.max(0, 8.2 + d * q.Y)), A = q.Y - d * m, B = q.X0 + d * (n - m), M = (A + B) / 2; return [
    [0, () => ({ ...meet(A, d, Math.abs(B - A), 3.9 - u * .6, 1.5, -.25 + u * .1), roll: d * .03 })],
    [24, () => ({ x: M - d * (.5 - u * .5), y: 1.15, z: 7.3 - u * .6, tx: M + d * .1, ty: 1.72, tz: 0, roll: -d * .025 })],
    [a + 9, () => ({ x: B + d * (1.5 - u * .3), y: .6, z: 6.4 - u * .3, tx: M + d * .35, ty: 1.66, tz: 0, roll: d * .045 })],
    [b + 9, () => ({ x: A + d * (1.9 - u * .25), y: 1.35, z: 5.1 - u * .7, tx: A + d * 1.15, ty: 1.55, tz: 0, roll: -d * .03 })],
    [c - 11, () => ({ x: M - d * .1, y: 1.2, z: 8.1 - u * .3, tx: M + d * .1, ty: 2.15, tz: 0, roll: d * .02 })],
    [c + 16, () => ({ x: A + d * (1.2 + u * .5), y: 1.5, z: 7 + u * .9, tx: A + d * (.9 + u * .6), ty: 2.1, tz: 0, roll: -d * .02 })]]; },
  other: q => [
    [0, () => ({ ...face(q.Y, q.d, 1, (3.5 - q.u * .45) * q.big, 1.32 * q.big, -.2), roll: q.d * .025 })],
    [Math.min(38, q.H * .45), () => ({ x: q.Y - q.d * (1.75 - q.u * .3) * q.big, y: 1.75 * q.big, z: (3.1 - q.u * .2) * q.big, tx: q.X - q.d * .3, ty: 1.15, tz: 0 })],
    [q.H - 26, () => q.want || q.wide],
    [Math.min(q.L + 10, q.len - 34), () => { const a = q.want || q.wide; return { x: a.tx + q.d * .5, y: .7, z: a.z * .92, tx: a.tx + q.d * .1, ty: a.ty + .06, tz: 0, roll: -q.d * .02 }; }]] };
/* him, telling you about it; then from low down, because it is a high wall; then the two of them small, and the king's men at their work */
CUTS.humpty = q => { const d = q.d, u = q.u, M = (q.X + q.Y) / 2; return [
  [0, () => ({ ...face(q.Y, d, 1, 3.5 - u * .5, 1.15, -.25 + u * .1), roll: d * .025 })],
  [24, () => ({ x: M + d * (1.3 - u * .4), y: .9, z: 9 - u * .5, tx: M, ty: 2.45, tz: 0, roll: -d * .03 })],
  [q.hits[0] - 16, () => q.want || q.wide],
  [118, () => ({ x: q.X - d * (1.1 - u * .3), y: 1.3, z: 5.4 - u * .4, tx: q.X - d * .6, ty: 1.05, tz: 0, roll: d * .02 })]]; };
/* him and his map; the walls coming down, all of them, and the one he wants to get to on the far side; the first two from low down; the last from beside whoever is waiting; and what is left */
CUTS.cyclops = q => { const d = q.d, u = q.u, F = q.X0 - d * 3, [a, b] = q.hits; return [
  [0, () => ({ ...face(F, d, 1, 3.7 - u * .5, 1.45, -.3 + u * .1), roll: -d * .02 })],
  [26, () => ({ x: q.X0 - d * (.5 - u * .3), y: 1.35, z: 8.0 - u * .5, tx: q.X0 - d * .1, ty: 1.75, tz: 0, roll: d * .01 })],
  [80, () => ({ ...face(q.X0, d, -1, 3.9 - u * .5, 1.6, .25 - u * .1), roll: d * .04 })],
  [108, () => ({ x: F + d * (1.9 - u * .2), y: .8, z: 5.6 - u * .4, tx: F + d * .5, ty: 1.05, tz: 0, roll: -d * .025 })],
  [a - 10, () => ({ x: q.X0 + d * (.2 + u * .3), y: 1.1, z: 7.6 - u * .4, tx: q.X0 + d * .1, ty: 1.15, tz: 0, roll: d * .025 })],
  [b + 12, () => ({ x: q.X0 - d * (1.2 + u * .2), y: 1.5, z: 7.6 + u * .5, tx: q.X0 - d * 1.1, ty: 1.35, tz: 0, roll: 0 })]]; };
CUTS.minotaur = q => { const d = q.d, u = q.u, F = q.X0 - d * 4.7, M = q.X0 - d * 2.15, [a, b, c] = q.hits; return [
  [0, () => ({ ...face(F, d, 1, 3.9 - u * .6, 1.4, -.25 + u * .1), roll: d * .025 })],
  [36, () => ({ x: M - d * (.4 - u * .3), y: 1.5, z: 9.4 - u * .5, tx: M, ty: 1.66, tz: 0, roll: -d * .015 })],
  [a - 12, () => ({ x: M + d * (1.3 - u * .4), y: .75, z: 8.2 - u * .5, tx: M + d * .2, ty: 1.55, tz: 0, roll: d * .03 })],
  [b + 9, () => ({ x: q.X0 + d * (1.5 - u * .4), y: 1.1, z: 6.3 - u * .5, tx: q.X0 - d * .45, ty: 1.45, tz: 0, roll: -d * .03 })],
  [c + 10, () => ({ x: q.X0 + d * (.3 + u * .3), y: 1.4, z: 7 + u * .7, tx: q.X0 + d * .45, ty: 1.55, tz: 0, roll: d * .02 })]]; };
CUTS.henry = q => { const d = q.d, u = q.u, C = cl(q.X0, -1.1, 1.1), [a, b, c] = q.hits; return [
  [0, () => ({ ...face(q.Y, d, 1, 3.9 - u * .5, 1.5, -.3 + u * .1), roll: d * .025 })],
  [31, () => ({ x: C + d * (1.3 - u * .5), y: 1.5 + u * .2, z: 9.9 - u * .7, tx: C + d * (.9 - u * .4), ty: 1.72, tz: 0, roll: -d * .015 })],
  [67, () => ({ x: C - d * (3.0 - u * .5), y: 1.15, z: 5.5 - u * .4, tx: C - d * (1.75 - u * .2), ty: 1.45, tz: 0, roll: d * .03 })],
  [91, () => ({ x: C + d * (2.9 - u * .3), y: 1.2, z: 5.6 - u * .4, tx: C + d * (2.35 - u * .2), ty: 1.5, tz: 0, roll: -d * .03 })],
  [b - 5, () => ({ x: C - d * (1.2 - u * .4), y: 1.3, z: 7.2 - u * .9, tx: C - d * (.8 - u * .2), ty: 1.5, tz: 0, roll: d * .02 })],
  [c + 12, () => ({ x: C - d * (1.1 + u * .2), y: 1.55, z: 3.9 - u * .5, tx: C - d * 1.66, ty: 1.66, tz: 0, roll: -d * .02 })],
  [c + 38, () => ({ x: C + d * (.5 + u * .3), y: 1.5, z: 8.2 + u * .4, tx: C + d * (.95), ty: 1.55, tz: 0, roll: d * .01 })]]; };

/* he plays; they come past the glass; up; the far side of the ring, and a throw; home; the hand */
CUTS.piper = q => { const d = q.d, u = q.u, Y = q.X0 - d * 2.3, M = q.X0 - d * .9, [a, b, c] = q.hits; return [
  [0, () => ({ ...face(Y, d, 1, 3.9 - u * .5, 1.62, -.1 + u * .15), roll: -d * .025 })],
  [30, () => ({ x: M + d * (1.9 - u * .5), y: .62, z: 5.9 - u * .3, tx: M - d * .25, ty: 1.14, tz: 0, roll: d * .03 })],
  [a + 9, () => ({ x: q.X0 - d * (.2 - u * .8), y: 2.1, z: 5.2, tx: q.X0 + d * .2, ty: .95, tz: -1.3, roll: -d * .02 })],
  [b + 2, () => ({ x: M - d * u * .4, y: 2.5, z: 6.6 - u * .3, tx: M, ty: 1.05, tz: -.9, roll: d * .02 })],
  [c - 22, () => ({ x: M + d * .3, y: 1.15, z: 7.3 - u * .4, tx: M + d * .1, ty: 1.55, tz: 0, roll: -d * .02 })],
  [c + 13, () => ({ x: Y + d * (1.5 - u * .2), y: 1.5, z: 5.3 - u * .5, tx: Y + d * .8, ty: 1.34, tz: 0, roll: d * .02 })]]; };
/* somebody very small asking a question; the three guesses, both of them in it; him dancing because nobody knows; the seats, where somebody does; his face; and the board, from the side, with room over it */
CUTS.rumpel = q => { const d = q.d, u = q.u, N = q.X0 - d * 3.02, M = q.X0 - d * 1.5, [a, b] = q.hits; return [
  [0, () => ({ ...face(N, d, 1, 3.3 - u * .5, .98, -.2 + u * .1), roll: d * .03 })],
  [19, () => ({ x: M + d * (.1 + u * .2), y: 1.35, z: 6.3 - u * .5, tx: M + d * .05, ty: 1.3, tz: 0, roll: -d * .012 })],
  [78, () => ({ x: N + d * (.9 - u * .5), y: .55, z: 4.5 - u * .6, tx: N + d * .1, ty: .95, tz: 0, roll: d * .035 })],
  [106, () => ({ x: M - d * .2, y: 1.15, z: 6.4 - u * .5, tx: M, ty: 1.95, tz: -1, roll: -d * .02 })],
  [127, () => ({ ...face(N, d, 1, 2.9 - u * .7, .95, -.1), roll: d * .04 })],
  [a - 8, () => ({ x: M - d * (.3 - u * .4), y: .8, z: 7.6 + u * .5, tx: M, ty: 1.3, tz: 0, roll: -d * .02 })],
  [b + 1, () => ({ x: M + d * (.2 + u * .3), y: .9, z: 9 - u * .6, tx: M + d * .3, ty: 1.95, tz: 0, roll: d * .025 })]]; };
/* close, for the bow; back, because a fire like that wants room; down low with the one the ash is settling on; and right back for the big finish and the roses */
CUTS.phoenix = q => { const d = q.d, u = q.u, F = q.X0 - d * 2.7, X = q.X0, [a, b, c] = q.hits; return [
  [0, () => ({ ...face(F, d, 1, 4.1 - u * .6, 1.5, -.3 + u * .1), roll: d * .02 })],
  [40, () => ({ x: F + d * (.9 - u * .5), y: .8 + u * .3, z: 6.1 - u * .5, tx: F + d * .25, ty: 1.55, tz: 0, roll: -d * .025 })],
  [86, () => ({ x: X - d * (1.5 - u * .5), y: 1.7, z: 6.6 - u * .4, tx: X - d * (1.1 - u * .5), ty: 1.45, tz: 0, roll: d * .01 })],
  [a + 14, () => ({ x: X + d * (.9 - u * .3), y: 1.1, z: 4.9 - u * .4, tx: X, ty: 1.15, tz: 0, roll: -d * .03 })],
  [b - 4, () => ({ x: X - d * (.9 - u * .4), y: .8, z: 9.3 - u * .3, tx: X - d * .2, ty: 2.25, tz: 0, roll: d * .03 })],
  [c + 8, () => ({ x: X - d * (1.2 + u * .2), y: 1.3, z: 6.6 - u * .5, tx: X - d * .8, ty: 1.4, tz: 0, roll: -d * .015 })]]; };

/* where the box stands: behind the rival, and never outside the ring */
export const grave = (X, d) => cl(X + d * 1.72, -3.2, 3.2);
/* where he and the other one stand once there is a tree to swing: a tree's length apart, both still in the ring */
export const clearing = (X, Y, d) => { const y = Math.max(-3.7, Math.min(d * Y, d * X - 3.2)); return [d * y, d * Math.max(d * X, y + 3.2)]; };
export class Cinema {
  constructor(v) { this.v = v; this.p = this.drop = 0; this.key = null; this.cards = new Map(); this.dressed = false; this.cut = -1; const g = this.g = new THREE.Group(); g.visible = false; g.position.z = -1; v.cam.add(g); v.s.add(v.cam); this.keep = { sun: v.sun.intensity, sunC: v.sun.color.clone(), at: v.sun.position.clone(), sky: v.sky.intensity, skyC: v.sky.color.clone(), back: v.back.intensity, backC: v.back.color.clone() }; this.k = 0; this.c = new THREE.Color();
    /* one cloth does two jobs: its hem is the pelmet, and let right down it is the curtain. It is thumbed clay, so the folds are fat and uneven */
    const NX = 150, NY = 16, H = .74, W = 1.7, cloth = new THREE.PlaneGeometry(W, H, NX, NY), P = cloth.attributes.position, col = new Float32Array(P.count * 3), red = new THREE.Color(0xb5312c), gold = new THREE.Color(0xe0a63a), c = new THREE.Color(); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), a = x * 46 + Math.sin(x * 9) * 1.4, f = Math.sin(a), q = (y + H / 2) / H, sw = Math.abs(Math.sin(x * 11.5)), hem = q < .5 / NY ? 1 : q < 1.5 / NY ? .5 : 0; P.setZ(i, f * .02 * (1 - q * .3) + Math.sin(a * .5 + 1) * .008); P.setY(i, y + (1 - q) ** 4 * (.02 - .034 * sw)); c.copy(red).multiplyScalar(.52 + .48 * (f * .5 + .5)); if (q < 1.6 / NY) c.copy(gold).multiplyScalar(.68 + .32 * (f * .5 + .5)); c.multiplyScalar(1 - q * .12); c.toArray(col, i * 3); } cloth.setAttribute('color', new THREE.BufferAttribute(col, 3)); cloth.computeVertexNormals(); { const u = cloth.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, P.getX(i) * 4, P.getY(i) * 4); }
    this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, fog: false }); this.cloth = new THREE.Mesh(cloth, this.mat); this.cloth.frustumCulled = false; this.hang = H / 2;
    /* the sill: a rolled plank with footlights in clay shells */
    const sill = new THREE.CylinderGeometry(.043, .043, 1.7, 14, 60).rotateZ(Math.PI / 2); { const p = sill.attributes.position, u = sill.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), w = 1 + .05 * Math.sin(x * 14) * Math.sin(x * 5.3); p.setXYZ(i, x, Math.sign(p.getY(i)) * Math.min(Math.abs(p.getY(i)) * w, .036), p.getZ(i) * .8); u.setXY(i, x * 1.3, u.getX(i) * .5); } sill.computeVertexNormals(); } this.wood = new THREE.MeshStandardMaterial({ color: 0x8a5432, roughness: .72, fog: false }); this.sill = new THREE.Mesh(sill, this.wood); this.sill.frustumCulled = false;
    const shell = new THREE.SphereGeometry(.03, 18, 8, 0, Math.PI * 2, 0, Math.PI * .5).scale(1.15, 1, .55), N = 7, m = new THREE.InstancedMesh(shell, new THREE.MeshStandardMaterial({ color: 0xf2dcae, emissive: 0xff9a3c, emissiveIntensity: .35, roughness: .6, fog: false }), N), o = new THREE.Object3D(); for (let i = 0; i < N; i++) { o.position.set((i - (N - 1) / 2) * .2, .028, .03); o.rotation.z = Math.sin(i * 7) * .12; o.scale.setScalar(1 + Math.sin(i * 3) * .08); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.frustumCulled = false; this.sill.add(m); g.add(this.cloth, this.sill);
    Promise.all([from.picture(at('clay-n.webp') + V), from.picture(at('wood-c.webp') + V)]).then(([n, w]) => { n = n.clone(); w = w.clone(); for (const t of [n, w]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; } w.colorSpace = THREE.SRGBColorSpace; this.mat.normalMap = n; this.mat.normalScale.set(.7, .7); this.wood.map = w; this.wood.color.set(0xe0b48c); this.mat.needsUpdate = this.wood.needsUpdate = true; }).catch(() => {}).then(() => { this.dressed = true; }); }
  /* a name card takes long to cut, so the two of this fight are cut before it and kept for the rematch; cards of fighters who have left are thrown away */
  cardOf(f, m) { const k = f.id + '|' + m.name; let c = this.cards.get(k); if (!c) { c = card(f.def.name, m.name, f.def.color); c.visible = false; this.cards.set(k, c); this.g.add(c); } return c; }
  only(ids) { for (const [k, c] of this.cards) if (!ids.includes(k.split('|')[0])) { this.cards.delete(k); if (this.card === c) this.card = null; this.g.remove(c); c.geometry.dispose(); c.material.map.dispose(); c.material.bumpMap.dispose(); c.material.dispose(); } }
  /* piece k of the film (cloth, sill, then the cards) in one picture, too small to see (see taste() in bits.js) */
  taste(k) { const g = this.g, all = [this.cloth, this.sill, ...this.cards.values()], it = all[k]; if (!it || g.visible) return null; const was = all.map(o => o.visible); all.forEach(o => { o.visible = o === it; }); g.visible = true; g.scale.setScalar(1e-5); return () => { g.visible = false; g.scale.setScalar(1); all.forEach((o, i) => { o.visible = was[i]; }); }; }
  /* the camera for this frame, or nothing. cut tells it to jump rather than glide */
  shot(w, want, wide) { const n = w.cine; if (!n) { this.cut = -1; this.home = 0; return null; } if (n.t > n.len - 8) return null; const m = n.m, a = w.f[n.i], b = w.f[1 - n.i], q = { Y: a.vx, X: b.vx, d: a.dir, t: n.t - 1 + (this.v.glide ?? 1), H: m.hits[0], hits: m.hits, L: m.hits[m.hits.length - 1], len: n.len, want, wide, big: ({ squatch: 1.22, machine: 1.12 })[a.def.rig] || 1, u: 0 };
    if (this.cut < 0) { this.Y = q.Y; this.X = this.X0 = q.X; } q.X0 = this.X0; q.Y = this.Y; if (n.t < q.H - 5) q.X = this.X; else this.X = q.X;
    const cuts = CUTS[a.id] || CUTS.other, list = cuts(q); let i = 0; while (i + 1 < list.length && n.t >= list[i + 1][0]) i++; const end = i + 1 < list.length ? list[i + 1][0] : n.len - 8; q.u = soft((q.t - list[i][0]) / (end - list[i][0])); const g = cuts(q)[i][1](); /* asked again now that it is known how far the shot has come: most of them read u at the top, and stood dead still */ g.cut = i !== this.cut; this.cut = i; return g; }
  /* true once, on the frame the closed curtain lets the camera go home */
  back() { const k = this.cut >= 0; this.cut = -1; this.home = 1; return k; }
  frame(dt, w) { const n = w.cine, g = this.g, v = this.v; let p = 0, drop = 0;
    if (n) { const key = n.i + '|' + n.m.name; if (this.key !== key) { this.key = key; if (this.card) this.card.visible = false; const f = w.f[n.i]; this.card = this.cardOf(f, n.m); this.side = f.dir; this.mood = MOOD[f.id] || MOOD.goose; }
      p = 1; const e = n.len - n.t; drop = e < 14 ? (e > 8 ? soft((14 - e) / 5) : 1 - out((8 - e) / 9)) : 0; this.p = Math.max(this.p, cl(n.t / 5)); this.drop = drop; const T = n.t - 1 + (v.glide ?? 1), up = out(T / 11) * (1 - soft((n.t - (GONE[w.f[n.i].id] || 30)) / 6)), asp = v.cam.aspect; if (this.card) { this.card.visible = up > .01; const room = Math.min(.5, asp * .3057 - .27); this.card.position.set(this.side * room * .92, -.02 - (1 - up) * .5, .02); this.card.rotation.set(-.08, -this.side * .16, this.side * -.045 + Math.sin(T * .55) * .05 * (1 - cl(T / 22))); this.card.scale.setScalar(1.04); } }
    else { this.key = null; if (this.card) this.card.visible = false; this.p = Math.max(0, this.p - dt * 5); this.drop = Math.max(0, this.drop - dt * 6); }
    g.visible = this.p > .001; if (g.visible) { const top = .3057, e = out(this.p); this.cloth.position.set(0, top - .066 * e + this.hang + (1 - e) * .02 - this.drop * .62, .01); this.sill.position.set(0, -top + .03 - (1 - e) * .12, .02); }
    const k = this.k = n && n.len - n.t > 8 ? 1 : 0; if (k !== this.was) { this.was = k; this.light(k ? this.mood : null); } }
  light(m) { const v = this.v, K = this.keep; if (m) { v.sun.color.set(m.sun[0]); v.sun.intensity = m.sun[1]; v.sun.position.set(...m.at); v.sky.color.set(m.sky[0]); v.sky.intensity = m.sky[1]; v.back.color.set(m.back[0]); v.back.intensity = m.back[1]; } else { v.sun.color.copy(K.sunC); v.sun.intensity = K.sun; v.sun.position.copy(K.at); v.sky.color.copy(K.skyC); v.sky.intensity = K.sky; v.back.color.copy(K.backC); v.back.intensity = K.back; } lamp.dim.value = m ? m.dim : 1; if (v.kerb) v.kerb.m.count = m ? v.kerb.far : v.kerb.all; for (const q of v.paint) { if (!q.was) q.was = q.m.color.clone(); q.m.color.copy(q.was); if (m) { q.m.color.r *= m.tent[0]; q.m.color.g *= m.tent[1]; q.m.color.b *= m.tent[2]; } } }
}

/* small sculpted pieces that come in numbers: the running geese, the box and its lid */
let bag = null; export const props = () => bag;
export const loadProps = () => loadProps.p || (loadProps.p = Promise.all([from.bytes(at('props.bin') + V), from.picture(at('clay-n.webp') + V)]).then(([b, n]) => { const k = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, k))), o = 4 + k, geo = {}; for (const id in h) { const q = h[id], g = geo[id] = new THREE.BufferGeometry(), P = new Float32Array(b, o + q.p[0], q.p[1]), uv = new Float32Array(q.p[1] / 3 * 2); for (let i = 0; i < uv.length / 2; i++) { uv[i * 2] = (P[i * 3] + P[i * 3 + 2] * .7) * 1.6; uv[i * 2 + 1] = (P[i * 3 + 1] + P[i * 3 + 2] * .4) * 1.6; } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b, o + q.n[0], q.n[1]), 3, true)); g.setAttribute('tone', new THREE.BufferAttribute(new Uint8Array(b, o + q.t[0], q.t[1]), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, o + q.i[0], q.i[1]), 1)); }
  const t = n.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; const mat = new THREE.MeshStandardMaterial({ roughness: .74, normalMap: t, normalScale: new THREE.Vector2(.8, .8) }); mat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 tone; varying vec3 vTone;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING_COLOR\nvTone = mix(tone.rgb, tone.rgb * instanceColor, tone.a);\n#else\nvTone = tone.rgb;\n#endif'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTone;').replace('#include <color_fragment>', 'diffuseColor.rgb *= vTone;'); }; mat.customProgramCacheKey = () => 'props'; bag = { geo, mat }; return bag; }).catch(e => { console.warn('props', e.message); return null; }));
export function piece(id) { if (!bag) return null; const m = new THREE.Mesh(bag.geo[id], bag.mat); m.castShadow = m.receiveShadow = true; return m; }
/* a flock drawn in three calls. set(i, pose, ...) places one bird; done() sends it */
export function flock(n) { if (!bag) return null; const g = new THREE.Group(), o = new THREE.Object3D(), c = new THREE.Color(), M = [0, 1, 2].map(k => { const m = new THREE.InstancedMesh(bag.geo['g' + k], bag.mat, n); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; g.add(m); return m; }); return { g, set(k, x, y, z, s, turn = 0, lean = 0, tint = 1, squash = 1) { const m = M[k], i = m.count++; if (i >= n) { m.count = n; return; } o.position.set(x, y, z); o.rotation.set(0, turn, lean, 'YXZ'); o.scale.set(s / Math.sqrt(squash), s * squash, s / Math.sqrt(squash)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(tint, tint * .985, tint * .95)); }, start() { M.forEach(m => { m.count = 0; }); }, done() { M.forEach(m => { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }); } }; }
