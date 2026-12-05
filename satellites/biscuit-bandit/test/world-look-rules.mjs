// Step 10's look (WORLD lane, brief 118): the rules that need no browser. Headless, the phone build's world
// scene with --look-rules (world_look.gd _rules): Home in the full look has the contact shadows and the ground
// shade (one mesh each), every greetable and the dog shaded, the vignette under the buttons at a tenth, a part
// of the day fades and ends exactly on the part, the grade is on, night's lamps pool with at most two real
// lights near her and the rim on, the dream comes and goes, the light look is step 9's, the title's camera
// drifts and Play gives the follow camera back.
// Usage: BB_SCRATCH=/tmp/biscuit-scratch-world node test/world-look-rules.mjs   (tools/check.sh 1 res://world/world.tscn first)
import { spawnSync } from 'child_process';
const GODOT = process.env.GODOT || '/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64';
const PROJ = (process.env.BB_SCRATCH || '/tmp/biscuit-scratch-world') + '/proj';
const r = spawnSync(GODOT, ['--headless', '--fixed-fps', '60', '--quit-after', '900', '--path', PROJ, 'res://world/world.tscn', '--', '--place=street', '--look-rules'],
  { encoding: 'utf8', timeout: 300000, maxBuffer: 64 << 20 });
const out = (r.stdout || '') + (r.stderr || '');
let pass = 0, fail = 0;
for (const l of out.split('\n')) {
  if (l.startsWith('LOOKRULE ok')) { pass++; console.log(l.slice(9)); }
  else if (l.startsWith('LOOKRULE FAIL')) { fail++; console.log(l.slice(9)); }
}
const errs = out.split('\n').filter(l => /SCRIPT ERROR|Parse Error/.test(l));
if (errs.length) { fail++; console.log('FAIL script errors: ' + errs.slice(0, 4).join(' | ')); } else { pass++; console.log('ok   no script errors'); }
if (!out.includes('LOOKRULES DONE')) { fail++; console.log('FAIL the rules did not finish'); }
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
