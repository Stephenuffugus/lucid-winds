// node cap.mjs <game root> <out.json> <scene> : runs the game's own window3d.js in node with a pretend graphics context and writes down
// the window program's text and every uniform it was handed. render.py then draws it with the software driver. No browser.
import { writeFileSync } from 'node:fs'; import { scenes } from './scenes.mjs';
const [root, out, scene, wS, hS] = process.argv.slice(2), W = +(wS || 390), H = +(hS || 844);
globalThis.window = globalThis; globalThis.location = { search: '?q=1&flat3', hash: '' };
const rec = { progs: [], draws: [] }; let cur = null;
const consts = new Proxy({}, { get: (t, k) => k });
const gl = new Proxy({}, { get: (t, k) => {
  if (k === 'createShader') return (type) => ({ type });
  if (k === 'shaderSource') return (s, src) => { s.src = src; };
  if (k === 'createProgram') return () => ({ sh: [] });
  if (k === 'attachShader') return (p, s) => { if (s.type === 'FRAGMENT_SHADER') p.frag = s.src; };
  if (k === 'getShaderParameter' || k === 'getProgramParameter') return () => true;
  if (k === 'getUniformLocation') return (p, n) => ({ p, n });
  if (k === 'useProgram') return (p) => { cur = p; p.u = p.u || {}; };
  if (/^uniform/.test(k)) return (loc, ...a) => { const v = a.length === 1 && a[0].length !== undefined ? Array.from(a[0]) : a; cur.u[loc.n] = [k, v]; };
  if (k === 'texSubImage2D') return (...a) => { rec.cells = Array.from(a[a.length - 1]); };
  if (k === 'drawArrays') return () => { rec.draws.push({ frag: cur.frag, u: JSON.parse(JSON.stringify(cur.u)) }); };
  if (k === 'readPixels') return () => {};
  if (/^[A-Z_0-9]+$/.test(k)) return k;
  return () => ({});
} });
const el = () => ({ style: {}, getContext: () => gl, remove() {}, insertBefore() {}, width: 0, height: 0 });
globalThis.document = { createElement: el };
const M = await import(root + '/src/view3d/window3d.js'), { layout } = await import(root + '/src/view/layout.js');
const win = M.makeWindow3D(el(), null), L = layout(W, H);
const sim = await import(root + '/src/sim/index.js');
const { S, dbg } = await scenes[scene](root, sim); Object.assign(win.debug, dbg || {});
win.resize(L);
win.render(S, L, { now: 100000, alpha: 0, prev: new Map(), anim: { turnedAt: 0, rings: [], hands: [] }, drag: null, preview: null });
const m = rec.draws.find((d) => /uMovN/.test(d.frag) && /void main\(\)\{\s*light/.test(d.frag) && d.u.uCells);
writeFileSync(out, JSON.stringify({ frag: m.frag, u: m.u, cells: rec.cells, w: Math.round(W), h: Math.round(L.sy - L.sill / 2) }));
console.log(scene, 'movers', m.u.uMovN[1], 'window', W + 'x' + Math.round(L.sy - L.sill / 2));
