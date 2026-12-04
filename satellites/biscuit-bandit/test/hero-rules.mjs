// HERO lane: the dog lane's rule tests with the generated dog's body on (game/hero/hero_rules.gd).
// Node runner for the headless rule tests (no browser): carry rules, the
// watcher, the camera under the table, sound levels. Runs the REAL game scene
// in Godot headless at a fixed 60 fps and asserts each case's result.
// Usage: node test/rules.mjs [case,case]   (build the scratch project first:
// tools/check.sh 1 copies and imports it)
import { spawnSync } from 'child_process';
const GODOT = process.env.GODOT || '/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64';
const PROJ = (process.env.BISCUIT_SCRATCH || '/tmp/biscuit-scratch') + '/proj';
const only = process.argv[2] ? ['--', '--only=' + process.argv[2]] : [];
const t0 = Date.now();
const r = spawnSync(GODOT, ['--headless', '--fixed-fps', '60', '--quit-after', '40000', '--path', PROJ, process.env.HERO_RULES_SCENE || 'res://hero/hero_rules.tscn', ...only],
  { encoding: 'utf8', timeout: 200000, maxBuffer: 1 << 26 });
const out = (r.stdout || '') + (r.stderr || '');
const results = out.split('\n').filter(l => l.startsWith('RESULT ')).map(l => JSON.parse(l.slice(7)));
const errors = out.split('\n').filter(l => /SCRIPT ERROR|^ERROR/.test(l));
let fail = 0;
for (const res of results) {
  const { case: name, pass, ...rest } = res;
  if (!pass) fail++;
  console.log((pass ? 'ok   ' : 'FAIL ') + name.padEnd(22) + JSON.stringify(rest));
}
if (!out.includes('DONE')) { console.log('runner did not finish'); fail++; }
if (errors.length) { console.log('engine errors:\n' + errors.slice(0, 20).join('\n')); }
console.log(`${results.length - fail}/${results.length} passed in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(fail ? 1 : 0);
