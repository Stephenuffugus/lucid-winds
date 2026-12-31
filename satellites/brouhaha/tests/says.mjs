/* node tests/says.mjs   the words that name the rival's special, beside the badge that leaps: whole from the first frame to the last, for every special and answer */
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { makeWorld } from '../sim.js'; import { ORDER } from '../fighters.js';
const req = createRequire(import.meta.url); let pw; for (const p of ['playwright', process.env.PW || '/opt/npm-tools/node_modules/playwright']) try { pw = req(p); break; } catch (e) { /* next */ }
const root = path.resolve(import.meta.dirname, '..'), mime = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => fs.readFile(path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[path.extname(q.url)] || (q.url === '/' ? 'text/html' : 'application/octet-stream') }); r.end(d); })).listen(0);
const HINT = ['Hold to block', 'Hold to block or hop back', 'Hop back, a guard will not hold', 'Linked from the hit'], list = [];   // any answer with any name: skills and gear may change which one it is
for (const id of ORDER) { const f = makeWorld({ id }, { id: 'goose' }, 1).f[0]; for (const n of [1, 2]) for (const h of HINT) list.push([n, f.def.moves['s' + n].name, h]); list.push([3, f.def.moves.s3.name, 'Three bars. It is ready']); }
const b = await pw.chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] }); let bad = 0; const errs = [];
for (const [w, h] of [[844, 390], [412, 915], [640, 360]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }); p.on('pageerror', e => errs.push(e.message)); await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction('window.BH&&BH.w'); await p.evaluate(async () => { BH.start('fight'); await document.fonts.ready; });
  const r = await p.evaluate(list => { const turn = BH.turned(), W = innerWidth, at = q => { const r = q.getBoundingClientRect(); return turn ? { l: r.top, r: r.bottom, t: W - r.right, b: W - r.left } : { l: r.left, r: r.right, t: r.top, b: r.bottom }; };
    const words = document.querySelector('#says'), us = [...document.querySelectorAll('.side.b .pw u')], stop = at(document.querySelector('#pause')), out = { gap: 99, px: 99, tries: 0, off: 99, cut: 0 };
    for (const [n, name, hint] of list) { BH.says(n, name, hint, 1.5); const A = [...words.getAnimations(), ...us.flatMap(u => u.getAnimations())]; out.px = Math.min(out.px, parseFloat(getComputedStyle(words.lastChild).fontSize));
      for (let ms = 0; ms <= 720; ms += 20) { A.forEach(a => { a.pause(); a.currentTime = ms; }); out.tries++;
        const T = [...words.children].map(c => { const g = document.createRange(); g.selectNodeContents(c); const q = at(g); return { l: q.l - 3, r: q.r + 3, t: q.t - 1, b: q.b + 1 }; });
        const left = Math.min(...us.map(u => { const q = at(u), m = new DOMMatrix(getComputedStyle(u).transform); return (q.l + q.r) / 2 - Math.hypot(m.a, m.b) * (u.offsetWidth / 2 + 2); }));
        for (const q of T) { const gap = left - q.r; if (gap < out.gap) { out.gap = +gap.toFixed(1); out.who = `${n} ${name}, ${hint}, at ${ms} ms`; } const off = Math.max(q.l - stop.r, q.t - stop.b); if (off < out.off) { out.off = +off.toFixed(1); out.pwho = `${n} ${name}, ${hint}, at ${ms} ms`; } if (q.l < 0) out.cut++; } }
      A.forEach(a => a.finish()); }
    return out; }, list);
  const fine = r.gap >= 0 && !r.cut && r.off >= 0 && r.px >= 11.2; if (!fine) bad++; console.log((fine ? 'ok   ' : 'FAIL ') + `${w}x${h} the words are never under a badge, the pause button or the edge ` + JSON.stringify(r)); await p.close(); }
if (errs.length) { bad++; console.log('FAIL page errors', errs.slice(0, 3)); } await b.close(); srv.close(); process.exit(bad ? 1 : 0);
