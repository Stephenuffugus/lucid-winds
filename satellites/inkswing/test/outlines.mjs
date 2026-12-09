/* THE OUTLINES (2026-12-08), through the sim alone, no browser. Every outline can be drawn (its own throw follows ten
 * parts in ten), it stays on the paper, a straight flick is not an egg, and a clumsy copy of each still has a fair
 * chance: up to 30 px off the ring, the flick up to 25 degrees off, 30 percent slow and let go 0.07 to 0.11 s in. A seeded die, so the
 * numbers are the same every run. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HTML = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8');
const cut = (a, b) => HTML.slice(HTML.indexOf(a) + a.length, HTML.indexOf(b));
const S = new Function(cut('// ---- SIM_EXPORT_START ----', '// ---- SIM_EXPORT_END ----')
  + cut('// ---- OUTLINE_START ----', '// ---- OUTLINE_END ----')
  + '\nreturn { CONFIG, makeRNG, newSheet, flingToThrow, OUTLINES, outlineShape, outlineNear, outlineWhy, outlineRing };')();
let bad = 0;
const say = (ok, line) => { console.log((ok ? '  ok    ' : '  FAIL  ') + line); if (!ok) bad++; };
const r = S.makeRNG(213), PX = 0.362;
const shoot = (o, x, v) => {
  const sh = S.newSheet({ rig: 'single', lengths: o.lengths.slice() });
  sh.throws.push(S.flingToThrow(sh, x, v, 0, 'irongall', 'brass'));
  return S.outlineNear(o, S.outlineShape(o), sh, 0);
};
for (const o of S.OUTLINES) {
  const own = shoot(o, { x: o.pull[0], y: o.pull[1] }, { x: o.flick[0], y: o.flick[1] });
  say(own.parts === 10, o.name + ': its own throw follows every part (' + own.parts + ')');
  const pts = S.outlineShape(o).pts;
  say(pts.every(q => Math.abs(q.x) <= S.CONFIG.SHEET_W * 0.46 && Math.abs(q.y) <= S.CONFIG.SHEET_H * 0.46), o.name + ': and it stays on the paper');
  let n = 0;
  for (let i = 0; i < 200; i++) {
    const a = r() * 6.2832, off = r() * 30 / PX, le = (r() * 2 - 1) * 25 * Math.PI / 180, f = 0.7 + r() * 0.3;
    const fx = o.flick[0] * f, fy = o.flick[1] * f;
    const v = fx || fy ? { x: fx * Math.cos(le) - fy * Math.sin(le), y: fx * Math.sin(le) + fy * Math.cos(le) }
      : { x: (r() * 2 - 1) * 120, y: (r() * 2 - 1) * 120 };
    const g = S.outlineRing(o), c = fx || fy ? 0.07 + r() * 0.04 : 0;
    const x = { x: g.x + Math.cos(a) * off + v.x * c, y: g.y + Math.sin(a) * off + v.y * c };
    if (shoot(o, x, v).parts >= o.need) n++;
  }
  say(n >= (o.id === 'egg' ? 170 : 100), o.name + ': a clumsy copy matches it ' + n + ' times in 200');
}
const egg = S.OUTLINES[0], flat = shoot(egg, { x: -60, y: 0 }, { x: -1400, y: 0 });
const lean = shoot(egg, { x: -220, y: -120 }, { x: 350, y: 1300 });
say(lean.parts < 9, 'and one that leans away does not read as a perfect one (' + lean.parts + ' parts)');
say(flat.parts < egg.need && S.outlineWhy(flat) === 'Yours is too flat.', 'a straight flick is not an egg (' + flat.parts + ' parts, "' + S.outlineWhy(flat) + '")');
if (bad) { console.log(bad + ' OUTLINE FAILURE(S)'); process.exit(1); }
console.log('OUTLINES OK');
