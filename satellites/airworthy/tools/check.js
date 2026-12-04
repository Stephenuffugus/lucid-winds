/* The one command that says whether Airworthy is shippable.
 *
 *   node tools/check.js            everything
 *   node tools/check.js --fast     skips the slow gates and SAYS so
 *
 * Nothing commits without this printing ALL GATES PASSED. Each gate is a file
 * that can be run on its own, and each is written so that it CAN fail; a gate
 * nobody has watched fail is decoration (HANDOFF-AIRWORTHY section 5).
 *
 * Shape copied from satellites/keepsies/tools/check.js, including its two scars:
 * fast mode SKIPS a slow gate and never shrinks it, and a failure prints the
 * FAILING lines rather than the tail, because the tail of a gate that died on
 * assertion three is twenty five green ones.
 */
/* CommonJS on purpose. This file is named check.js because the plan and every
   morning report name it that, and an ESM .js with no package.json makes Node
   print a MODULE_TYPELESS warning above the gate table on every single run.

   ⛔ ONE SOURCE OF TRUTH FOR THE PLANE. derive(foldSpec) returns the physics
   and the tunnel, the field, the readouts and the namer all read that one
   object, so the tunnel cannot lie about the field. The sim gate carries the
   phugoid, which is the product: if it goes red the model is wrong, not the
   test. */
const { execFileSync } = require('node:child_process');
const { join } = require('node:path');

const ROOT = join(__dirname, '..');
const FAST = process.argv.includes('--fast');

const GATES = [
  { name: 'sim', cmd: ['sim.js', '--test'], need: 'AIRWORTHY TEST OK' },
  { name: 'lint', cmd: ['tools/lint.mjs'], need: 'LINT OK' }
];
const BROWSER_GATES = [
  { name: 'throw', cmd: ['test/throw.mjs'], need: 'THROW OK' },
  { name: 'fold', cmd: ['test/fold.mjs'], need: 'FOLD OK' },
  /* the doodads shelf with a real thumb: the sim owns every rule of the bank,
     this one owns what only a browser can say (docs/GEAR-DOODADS-SEP08.md) */
  { name: 'doodads', cmd: ['test/doodads.mjs'], need: 'DOODADS OK' },
  { name: 'tunnel', cmd: ['test/tunnel.mjs'], need: 'TUNNEL OK' },
  { name: 'challenge', cmd: ['test/challenge.mjs'], need: 'CHALLENGE OK', slow: true },
  { name: 'sound', cmd: ['test/sound.mjs'], need: 'SOUND OK', slow: true },
  /* the ear gate. sound.mjs above COUNTS rushes and reads a gain off one node;
     this one renders the loudest flight offline through the real voices and
     measures peak, rms and the share above 3 kHz off the samples. A count says
     nothing about a level, and that is how a fire alarm shipped. */
  { name: 'audio', cmd: ['test/audio.mjs'], need: 'AUDIO OK' },
  /* the one that proves the rooms are JOINED: one session, thumb only, cold
     open to a medal on the shelf */
  { name: 'play', cmd: ['test/play.mjs'], need: 'PLAY OK', slow: true },
  { name: 'firstminute', cmd: ['test/firstminute.mjs'], need: 'FIRST MINUTE OK' },
  { name: 'layout', cmd: ['test/layout.mjs'], need: 'LAYOUT OK', slow: true }
];

const results = [];
/* Why the browser gates might not run, in words, every time. SWS_NO_BROWSER=1
   leaves them out ON PURPOSE (continuous integration: no Chrome, no display).
   It is a SEPARATE branch from "puppeteer is missing" so a run that skipped
   them says WHICH reason, and so CI can never start a browser by accident on a
   runner that happens to carry one at the path below. And the summary line at
   the bottom of this file then refuses to say ALL GATES PASSED, because a green
   that overstates what ran is the oldest lie in this repo. */
const NO_BROWSER = process.env.SWS_NO_BROWSER === '1';
let browserWhy = '';
if (NO_BROWSER) {
  browserWhy = 'SWS_NO_BROWSER=1, the browser gates are not run here';
} else {
  try {
    require.resolve('puppeteer', { paths: ['/workspaces/lucid-winds/node_modules'] });
    for (const g of BROWSER_GATES) GATES.push(g);
  } catch (e) {
    browserWhy = 'puppeteer not found, skipping the browser gates';
  }
}
if (browserWhy && BROWSER_GATES.length) {
  console.log('note: ' + browserWhy + ' ('
    + BROWSER_GATES.map(g => g.name).join(', ') + ')\n');
}

const skipped = [];
for (const g of GATES) {
  if (FAST && g.slow) { skipped.push(g.name); continue; }
  process.stdout.write(g.name.padEnd(16));
  const t0 = Date.now();
  let out = '', code = 0;
  try {
    /* stderr is CAPTURED, not inherited. A tool that reports on stderr used to
       spill its whole run into the middle of this table and the pass line
       landed on the last row of it. */
    const r = execFileSync('node', g.cmd, {
      cwd: ROOT, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: Object.assign({}, process.env, { NODE_PATH: '/workspaces/lucid-winds/node_modules' })
    });
    out = r;
  } catch (e) {
    out = (e.stdout || '') + (e.stderr || '');
    code = e.status === undefined ? 1 : e.status;
  }
  const pass = code === 0 && out.indexOf(g.need) >= 0;
  console.log((pass ? 'pass' : 'FAIL') + '  ' + ((Date.now() - t0) / 1000).toFixed(0) + 's');
  results.push({ g, pass, out });
}

const bad = results.filter(r => !r.pass);
if (bad.length) {
  console.log('\n' + '='.repeat(64));
  for (const r of bad) {
    console.log('\n--- ' + r.g.name + ' (wanted: ' + r.g.need + ') ---');
    const lines = r.out.split('\n');
    const shown = [];
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].indexOf('FAIL') >= 0 || /Error|error:/.test(lines[i])) {
        for (let k = Math.max(0, i - 1); k <= Math.min(lines.length - 1, i + 1); k++) {
          if (shown.indexOf(lines[k]) < 0) shown.push(lines[k]);
        }
      }
    }
    console.log(shown.length ? shown.join('\n') : lines.slice(-26).join('\n'));
    if (shown.length) console.log('\n(tail)\n' + lines.slice(-6).join('\n'));
  }
}
if (skipped.length) {
  console.log('\nSKIPPED in fast mode, because a shrunken sample makes these lie: '
    + skipped.join(', ') + '.\nRun `node tools/check.js` with no flag before calling anything a pass.');
}
console.log('\n' + (bad.length ? bad.length + ' GATE' + (bad.length > 1 ? 'S' : '') + ' FAILED'
  : skipped.length ? 'THE GATES THAT CAN RUN FAST PASSED'
    : browserWhy ? 'THE GATES THAT NEED NO BROWSER PASSED'
      : 'ALL GATES PASSED'));
process.exit(bad.length ? 1 : 0);
