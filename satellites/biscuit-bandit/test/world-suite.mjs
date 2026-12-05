// The WORLD lane's runner for ANY lane's own headless rule scene on a merge (brief 119): the same RESULT/DONE lines
// the lanes' runners read, with a long time limit (their own limits, 230 to 420 s, were set on a quiet box; under
// load 16 on two cores they stop half way) and the run's own user:// folder (every headless Godot on this box shares
// ~/.local/share/godot/app_userdata otherwise, so another lane's run clears or writes the same save mid-case).
// Usage: node test/world-suite.mjs res://story/test/story_test.tscn [case,case]   (PROJ from BB_SCRATCH/proj)
import { spawnSync } from 'child_process';
import fs from 'fs';
const GODOT = process.env.GODOT || '/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64';
const SCR = process.env.BB_SCRATCH || '/tmp/biscuit-scratch-world';
const PROJ = process.env.PROJ || SCR + '/proj';
const scene = process.argv[2];
const only = process.argv[3] ? ['--', '--only=' + process.argv[3]] : [];
const xdg = SCR + '/xdg-' + process.pid;
fs.mkdirSync(xdg, { recursive: true });
const t0 = Date.now();
const r = spawnSync(GODOT, ['--headless', '--fixed-fps', '60', '--quit-after', '4000000', '--path', PROJ, scene, ...only],
  { encoding: 'utf8', timeout: +(process.env.LIMIT_S || 5400) * 1000, maxBuffer: 1 << 27, env: { ...process.env, XDG_DATA_HOME: xdg } });
const out = (r.stdout || '') + (r.stderr || '');
if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, out);
const results = out.split('\n').filter(l => l.startsWith('RESULT ')).map(l => JSON.parse(l.slice(7)));
const errors = out.split('\n').filter(l => /SCRIPT ERROR|^ERROR/.test(l) && !/dog_rigged|rigged dog not found/.test(l));
let fail = 0;
for (const res of results) {
  const { case: name, pass, ...rest } = res;
  if (!pass) fail++;
  console.log((pass ? 'ok   ' : 'FAIL ') + String(name).padEnd(22) + JSON.stringify(rest).slice(0, 500));
}
if (!/^DONE/m.test(out)) { console.log('runner did not finish'); fail++; }
if (errors.length) console.log('engine errors:\n' + [...new Set(errors)].slice(0, 12).join('\n'));
console.log(`${results.length - fail}/${results.length} passed in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
fs.rmSync(xdg, { recursive: true, force: true });
process.exit(fail ? 1 : 0);
