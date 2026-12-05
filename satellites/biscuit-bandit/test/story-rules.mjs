// Node runner for the STORY lane's headless rule tests (no browser): the
// mission "Her lunch" driven end to end, being seen, the cat's rules, the three
// turns, friendship kept across a reload, nothing left stuck. Runs the REAL
// corner scene in Godot headless at a fixed 60 fps through the bridge.
// Usage: node test/story-rules.mjs [case,case]
// (first: BB_SCRATCH=/tmp/biscuit-scratch-story tools/check.sh 1 res://story/corner.tscn)
import { spawnSync } from 'child_process';
const GODOT = process.env.GODOT || '/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64';
const PROJ = (process.env.BB_SCRATCH || '/tmp/biscuit-scratch-story') + '/proj';
// (brief 131) --no-prebuild --no-warm: the WORLD lane's page (the title cases) builds only the places it opens
const only = ['--', '--no-prebuild', '--no-warm', ...(process.argv[2] ? ['--only=' + process.argv[2]] : [])];
const t0 = Date.now();
const r = spawnSync(GODOT, ['--headless', '--fixed-fps', '60', '--quit-after', '2000000', '--path', PROJ, 'res://story/test/story_test.tscn', ...only],
  { encoding: 'utf8', timeout: 1800000, maxBuffer: 1 << 26 });
const out = (r.stdout || '') + (r.stderr || '');
const results = out.split('\n').filter(l => l.startsWith('RESULT ')).map(l => JSON.parse(l.slice(7)));
const errors = out.split('\n').filter(l => /SCRIPT ERROR|^ERROR/.test(l));
let fail = 0;
for (const res of results) {
  const { case: name, pass, ...rest } = res;
  if (!pass) fail++;
  console.log((pass ? 'ok   ' : 'FAIL ') + name.padEnd(16) + JSON.stringify(rest).slice(0, 700));
}
if (!out.includes('DONE')) { console.log('runner did not finish'); fail++; }
if (errors.length) { console.log('engine errors:\n' + [...new Set(errors)].slice(0, 20).join('\n')); }
console.log(`${results.length - fail}/${results.length} passed in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(fail ? 1 : 0);
