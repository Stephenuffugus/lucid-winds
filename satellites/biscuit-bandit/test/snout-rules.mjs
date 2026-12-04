// Node runner for the sniff vision rule tests (no browser): the camera's two
// states and the glide, tap-to-stay, walking in first person, every smell's
// source and ribbon, following one to a point, the three finds, the ten
// second rule and sound levels. Runs the REAL garden scene in Godot headless
// at a fixed 60 fps through the game's bridge handlers and real input actions.
// Usage: BB_SCRATCH=/tmp/biscuit-scratch-snout node test/snout-rules.mjs [case,case]
// (copy and import first: BB_SCRATCH=... tools/check.sh 1 res://snout/garden.tscn)
import { spawnSync } from 'child_process';
const GODOT = process.env.GODOT || '/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64';
const PROJ = (process.env.BB_SCRATCH || '/tmp/biscuit-scratch-snout') + '/proj';
const only = process.argv[2] ? ['--', '--only=' + process.argv[2]] : [];
const t0 = Date.now();
const r = spawnSync(GODOT, ['--headless', '--fixed-fps', '60', '--quit-after', '60000', '--path', PROJ, 'res://snout/test/snout_test.tscn', ...only],
  { encoding: 'utf8', timeout: 220000, maxBuffer: 1 << 26 });
const out = (r.stdout || '') + (r.stderr || '');
const results = out.split('\n').filter(l => l.startsWith('RESULT ')).map(l => JSON.parse(l.slice(7)));
const errors = out.split('\n').filter(l => /SCRIPT ERROR|^ERROR|Parse Error/.test(l));
let fail = 0;
for (const res of results) {
  const { case: name, pass, ...rest } = res;
  if (!pass) fail++;
  console.log((pass ? 'ok   ' : 'FAIL ') + name.padEnd(16) + JSON.stringify(rest));
}
if (!out.includes('DONE')) { console.log('runner did not finish'); fail++; }
if (errors.length) { console.log('engine errors:\n' + [...new Set(errors)].slice(0, 20).join('\n')); }
console.log(`${results.length - fail}/${results.length} passed in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(fail ? 1 : 0);
