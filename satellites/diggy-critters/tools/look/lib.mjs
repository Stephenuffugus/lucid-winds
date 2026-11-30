import { createRequire } from 'module';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
export const URL = 'http://localhost:8947/satellites/diggy-critters/index.html';
export const ARGS = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function launch() { return puppeteer.launch({ headless: true, args: ARGS, protocolTimeout: 180000, timeout: 120000 }) }
// a seeded Math.random (so the world, its critters and its villages are the same in every run) and a frame-time collector
export const INIT = `(()=>{let s=20261130;Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)|0;return (s>>>8)/16777216};
  window.__ft=[];const R=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>R(t=>{const t0=performance.now();cb(t);window.__ft.push(performance.now()-t0)});
  try{localStorage.clear()}catch(e){}})()`;
export async function page(b, w = 390, h = 844) {
  const ctx = await b.createBrowserContext();
  const p = await ctx.newPage({ type: 'window' });
  await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  try { const c = await p.createCDPSession(); await c.send('Emulation.setFocusEmulationEnabled', { enabled: true }) } catch (e) {}
  await p.evaluateOnNewDocument(INIT);
  const errs = []; p.on('pageerror', e => errs.push(String(e && e.message || e))); p.on('console', m => { if (m.type() === 'error') errs.push('C ' + m.text()) });
  p.errs = errs; return p }
export const LOOK = `window.__look=(x,y,z,tx,ty,tz)=>{const P=__dbg.P;P.x=x;P.y=y;P.z=z;P.vy=0;P.fallTop=y;P.fly=false;const dx=tx-x,dy=ty-(y+1.6),dz=tz-z;P.yaw=Math.atan2(dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz))}`;
export async function go(p, btn) { if (await p.evaluate(() => getComputedStyle(document.getElementById('start')).display) === 'none') { await p.tap('#menub'); await sleep(500) } await p.tap('#' + btn); await sleep(2500) }
