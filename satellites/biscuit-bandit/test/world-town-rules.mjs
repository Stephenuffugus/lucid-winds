// The town's rules, headless (no browser), on the merged tree. The TOWN lane proved its town with
// headless runs that print a line of numbers; this turns three of them into pass or fail:
//   run     the dog sprints the 5 by 5 town corner to corner (7 m/s, the normal 3 ms budget a frame):
//           its own block is whole within a few frames of starting, it almost never stands in a
//           block that is not whole, and the town's work a frame stays small (p99)
//   climb   the second height: up the ramp and along the garage roofs
//   world   the phone build's world scene goes into the town and back, with the painted dog too
// Usage: BB_SCRATCH=/tmp/biscuit-scratch-world node test/world-town-rules.mjs [run,climb,world]
// (copy and import first: tools/check.sh 1 res://world/world.tscn)
import { spawnSync } from 'child_process';
const GODOT = process.env.GODOT || '/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64';
const PROJ = (process.env.BB_SCRATCH || '/tmp/biscuit-scratch-world') + '/proj';
const only = (process.argv[2] || 'run,climb,world').split(',');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
const godot = (frames, scene, args) => {
  const r = spawnSync(GODOT, ['--headless', '--fixed-fps', '60', '--quit-after', String(frames), '--path', PROJ, scene, '--', ...args],
    { encoding: 'utf8', timeout: 300000, maxBuffer: 64 << 20 });
  return (r.stdout || '') + (r.stderr || '');
};
const errors = (out) => out.split('\n').filter(l => /SCRIPT ERROR|Parse Error|USER ERROR|^ERROR:/.test(l));
if (only.includes('run')) {
  // the OPEN town (sections=0): the stream's own guarantee; crossing a funnel is the town lane's suite (town-rules)
  const out = godot(20000, 'res://town/town.tscn', ['n=5', 'run=real', 'sections=0']);
  const line = out.split('\n').find(l => l.startsWith('TOWNRUN '));
  ok(!!line, 'run: the sprint run finished and reported');
  if (line) {
    const j = JSON.parse(line.slice(8));
    const st = j.stream;
    ok(j.samples >= 200, `run: ${j.path_m} m, ${j.samples} samples`);
    ok(st.first_whole_frame >= 0 && st.first_whole_frame <= 6, `run: the dog's block whole at frame ${st.first_whole_frame} (6 at most)`);
    ok(st.ring1_frame >= 0 && st.ring1_frame <= 15, `run: its 3 by 3 whole at frame ${st.ring1_frame} (15 at most)`);
    ok(j.not_whole_frames <= 5, `run: frames the dog stood in a block not yet whole: ${j.not_whole_frames} (5 at most)`);
    ok(st.p99_us <= 8000, `run: the town's work a frame, p99 ${(st.p99_us / 1000).toFixed(1)} ms (8 at most; longest ${(st.max_us / 1000).toFixed(1)} ms)`);
  }
  const e = errors(out); ok(e.length === 0, 'run: no script errors' + (e.length ? ': ' + e.slice(0, 3).join(' | ') : ''));
}
if (only.includes('climb')) {
  const out = godot(1000, 'res://town/town.tscn', ['n=5', 'run=climb']);
  const tops = [...out.matchAll(/top=([0-9.]+)/g)].map(m => Number(m[1]));
  const top = tops.length ? Math.max(...tops) : 0;
  ok(top >= 2.5, `climb: the dog got up to ${top.toFixed(2)} m (the garage roofs are at 2.9)`);
  const e = errors(out); ok(e.length === 0, 'climb: no script errors' + (e.length ? ': ' + e.slice(0, 3).join(' | ') : ''));
}
if (only.includes('world')) {
  for (const dog of ['blocks', 'painted']) {
    const out = godot(900, 'res://world/world.tscn', ['--tour=town,street,town,garden,town', '--dog=' + dog]);
    const ins = (out.match(/world: town first frame/g) || []).length;
    ok(ins === 3, `world (${dog} dog): into the town three times (${ins}), first time ${(out.match(/world: town in ([0-9.]+) ms \(built/) || [])[1]} ms`);
    ok(/world: warm-up drawn/.test(out), `world (${dog} dog): the warm-up was drawn and taken away`);
    const e = errors(out); ok(e.length === 0, `world (${dog} dog): no script errors` + (e.length ? ': ' + e.slice(0, 3).join(' | ') : ''));
  }
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
