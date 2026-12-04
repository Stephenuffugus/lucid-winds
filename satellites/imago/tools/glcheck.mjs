// node tools/glcheck.mjs (BASE=...; kept in the repo by the week builder, 4 Dec) : does the shader compile and link in a real browser? Prints the error if not. (A tiny canvas: nothing is drawn worth waiting for.)
import { createRequire } from 'node:module';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const BASE = process.env.BASE || 'http://127.0.0.1:9038/now/';
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'], protocolTimeout: 120000 });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 64, height: 64 });
  await page.goto(BASE + 'look/blank.html', { waitUntil: 'load' }).catch(() => {});
  const r = await page.evaluate(async (base) => {
    const m = await import(base + 'src/view3d/shader.js?' + Date.now());
    const cv = document.createElement('canvas'); cv.width = 8; cv.height = 8;
    const gl = cv.getContext('webgl2'); if (!gl) return 'no webgl2';
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : 'COMPILE: ' + gl.getShaderInfoLog(s); };
    const out = [];
    const srcs = { FRAG: m.FRAG, FRAG_PORT: m.FRAG_PORT, B0: m.fragBake(0), B1: m.fragBake(1), B2: m.fragBake(2), B3: m.fragBake(3), B5: m.fragBake(5), B6: m.fragBake(6), B7: m.fragBake(7), B8: m.fragBake(8), B9: m.fragBake(9), B10: m.fragBake(10), B11: m.fragBake(11), B12: m.fragBake(12) };
    for (const name of Object.keys(srcs)) {
      const t0 = performance.now();
      const v = sh(gl.VERTEX_SHADER, m.VERT), f = sh(gl.FRAGMENT_SHADER, srcs[name]);
      if (typeof v === 'string') { out.push(name + ' ' + v); continue; } if (typeof f === 'string') { out.push(name + ' ' + f); continue; }
      const p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p);
      out.push(name + ' ' + (gl.getProgramParameter(p, gl.LINK_STATUS) ? 'ok' : 'LINK: ' + gl.getProgramInfoLog(p)) + ' ' + srcs[name].length + ' chars ' + Math.round(performance.now() - t0) + ' ms');
    }
    return out.join('\n');
  }, BASE);
  console.log(r);
} finally { await browser.close(); }
