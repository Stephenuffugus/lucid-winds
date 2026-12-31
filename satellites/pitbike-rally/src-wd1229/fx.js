/* Mud, dust and sparks: solid inked lumps with height, lit from the upper left. World x, y, height z. */
import { toneOf } from './ink.js';
const MAX = 260;
export const parts = [];
export const mud = { dirt: '#6b4326', hi: '#a9763f', wet: '#3c2515', dust: '#c39a63', g: 620, splash: null };
const R = Math.random;
function add(p) { if (parts.length >= MAX) parts.shift(); p.age = 0; parts.push(p); }

/* roost off the back wheel: clods thrown back and up, dust behind them */
export function roost(b, amt, zone, side) {
  const back = 20, c = Math.cos(b.heading), s = Math.sin(b.heading), x = b.x - c * back, y = b.y - s * back, wet = zone === 'mud', v = 60 + b.speed * 0.45;
  const n = amt > 1.4 ? 6 : amt > 0.9 ? 4 : 3;
  for (let i = 0; i < n; i++) { const a = b.heading + Math.PI + (R() - 0.5) * (0.75 + amt * 0.3) - (side || 0) * 0.7, q = v * (0.5 + R() * 0.8);
    add({ k: 'clod', x: x + (R() - 0.5) * 8, y: y + (R() - 0.5) * 8, z: 3, vx: Math.cos(a) * q + c * b.speed * 0.25, vy: Math.sin(a) * q + s * b.speed * 0.25, vz: 70 + R() * 130 * Math.min(1.5, amt), r: 1.8 + R() * R() * 5.2, life: 0.75 + R() * 0.35, rot: R() * 6, vr: (R() - 0.5) * 14, c: wet ? mud.wet : R() < 0.4 ? mud.hi : mud.dirt }); }
  if (!wet && R() < 0.5 + 0.5 * amt) puff(x + (R() - 0.5) * 10, y + (R() - 0.5) * 10, 7 + R() * 5 + 6 * Math.min(1.4, amt), 0.5 + R() * 0.35, c * b.speed * 0.18, s * b.speed * 0.18);
}
export function puff(x, y, r, life, vx, vy, z) { add({ k: 'puff', x, y, z: z || 3, vx: (vx || 0) + (R() - 0.5) * 16, vy: (vy || 0) + (R() - 0.5) * 16, vz: 14 + R() * 12, r, life, rot: Math.floor(R() * 4) }); }

/* a landing: a ring of clods out to both sides and a skirt of dust, more for a longer flight */
export function landing(b, count, hard, zone) {
  const wet = zone === 'mud', c = Math.cos(b.heading) * b.speed * 0.55, s = Math.sin(b.heading) * b.speed * 0.55;
  for (let i = 0; i < count; i++) { const a = b.heading + (i & 1 ? 1 : -1) * (1.1 + R() * 0.9), q = 50 + R() * 150;
    add({ k: 'clod', x: b.x, y: b.y, z: 2, vx: Math.cos(a) * q + c, vy: Math.sin(a) * q + s, vz: 90 + R() * 170, r: 2 + R() * 4.2, life: 1.4, rot: R() * 6, vr: (R() - 0.5) * 16, c: wet ? mud.wet : R() < 0.35 ? mud.hi : mud.dirt }); }
  for (let i = 0; i < count * 0.6; i++) { const a = b.heading + (i & 1 ? 1 : -1) * (0.9 + R() * 1.3), q = 40 + R() * 70; puff(b.x + Math.cos(a) * 10, b.y + Math.sin(a) * 10, 7 + R() * 9, 0.6 + R() * 0.4, Math.cos(a) * q + c * 0.6, Math.sin(a) * q + s * 0.6); }
  add({ k: 'ring', x: b.x, y: b.y, z: 0, vx: c * 0.5, vy: s * 0.5, vz: 0, r: 14 + count, life: 0.26, c: hard ? '#d8392b' : '#f6c928' });
}
/* something goes in: water, corn dust, lava or city light thrown up in a ring */
export function splash(b) { const cs = mud.splash || ['#a9cfda', '#efe3c6']; for (let i = 0; i < 16; i++) { const a = R() * 6.28, q = 30 + R() * 90; add({ k: 'clod', x: b.x, y: b.y, z: 2, vx: Math.cos(a) * q, vy: Math.sin(a) * q, vz: 120 + R() * 170, r: 2 + R() * 4, life: 0.9, rot: R() * 6, vr: (R() - 0.5) * 12, c: cs[i % cs.length] }); } add({ k: 'ring', x: b.x, y: b.y, z: 0, vx: 0, vy: 0, vz: 0, r: 30, life: 0.4, c: cs[0] }); }
export function sparks(x, y, n, col) { for (let i = 0; i < n; i++) { const a = R() * 6.28, q = 60 + R() * 150; add({ k: 'chip', x, y, z: 12, vx: Math.cos(a) * q, vy: Math.sin(a) * q, vz: 60 + R() * 150, r: 2.4 + R() * 2.6, life: 0.6 + R() * 0.3, rot: R() * 6, vr: (R() - 0.5) * 20, c: col }); } }
export function updateFx(dt) {
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.age += dt; if (p.age >= p.life) { parts.splice(i, 1); continue; }
    if (p.k === 'puff') { p.vx *= 1 - 3 * dt; p.vy *= 1 - 3 * dt; } else if (p.k !== 'ring') { p.vz -= mud.g * dt; if (p.vr) p.rot += p.vr * dt; if (p.z <= 0 && p.vz < 0) { p.z = 0; p.vx *= 1 - 9 * dt; p.vy *= 1 - 9 * dt; p.vz = 0; p.vr = 0; } }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z < 0) p.z = 0; }
}
export function clearFx() { parts.length = 0; }

/* puffs are drawn once: three grey steps with an open ink line */
let PUFF = null, puffCol = '';
function puffs(col) {
  if (PUFF && puffCol === col) return PUFF; puffCol = col; PUFF = [];
  for (let f = 0; f < 4; f++) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), L = [];
    for (let i = 0; i < 9; i++) { const a = i / 8 * 6.28 + f * 0.7, d = i < 8 ? 15 + ((i * 5 + f * 3) % 4) : 0; L.push([32 + Math.cos(a) * d, 33 + Math.sin(a) * d * 0.72, i < 8 ? 6 + ((i * 7 + f * 5) % 5) : 15]); }
    const blob = (dx, dy, k, st) => { x.fillStyle = st; x.beginPath(); for (const l of L) { x.moveTo(l[0] + dx + l[2] * k, l[1] + dy); x.arc(l[0] + dx, l[1] + dy, l[2] * k, 0, 6.29); } x.fill(); };
    blob(0, 0, 1.16, 'rgba(23,18,14,.6)'); blob(0, 0, 1, toneOf(col, 0.74)); x.globalCompositeOperation = 'source-atop'; blob(-3, -5, 0.94, col); blob(-6, -10, 0.62, toneOf(col, 1.2)); PUFF.push(c); }
  return PUFF;
}
/* put(x, y, z) gives the place on the page */
export function drawFx(ctx, put, low) {
  const P = puffs(mud.dust);
  for (const p of parts) { const t = p.age / p.life, q = put(p.x, p.y, p.z);
    if (p.k === 'ring') { if (!low) continue; ctx.globalAlpha = 1 - t; ctx.strokeStyle = p.c; ctx.lineWidth = 5 * (1 - t) + 1; ctx.beginPath(); ctx.ellipse(q[0], q[1], p.r * (0.6 + t * 1.6), p.r * (0.6 + t * 1.6) * 0.62, 0, 0, 6.29); ctx.stroke(); ctx.globalAlpha = 1; continue; }
    if (low !== (p.k === 'puff')) continue;   // dust lies behind the riders, clods fly over them
    if (p.k === 'puff') { const r = p.r * (0.55 + t * 1.5); ctx.globalAlpha = t < 0.35 ? 0.88 : 0.88 * (1 - (t - 0.35) / 0.65); ctx.drawImage(P[p.rot], q[0] - r * 1.4, q[1] - r * 1.4, r * 2.8, r * 2.8); ctx.globalAlpha = 1; continue; }
    const r = p.r * (t > 0.8 ? (1 - t) / 0.2 : 1); if (p.z <= 0 && p.k === 'clod') { ctx.globalAlpha = 0.8; ctx.fillStyle = p.c; ctx.fillRect(q[0] - r, q[1] - r * 0.5, r * 2, r); ctx.globalAlpha = 1; continue; } ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(p.rot); ctx.fillStyle = '#17120e'; ctx.beginPath(); ctx.moveTo(-r - 1.1, -r * 0.3); ctx.lineTo(0, -r - 1.1); ctx.lineTo(r + 1.1, 0); ctx.lineTo(r * 0.3, r + 1.1); ctx.lineTo(-r * 0.9, r * 0.8); ctx.fill();
    ctx.fillStyle = p.c; ctx.beginPath(); ctx.moveTo(-r, -r * 0.3); ctx.lineTo(0, -r); ctx.lineTo(r, 0); ctx.lineTo(r * 0.3, r); ctx.lineTo(-r * 0.7, r * 0.6); ctx.fill(); ctx.restore(); }
}
