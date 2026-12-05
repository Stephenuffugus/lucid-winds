// The WORLD lane's budget census (brief 119), headless: node test/world-census.mjs [evening,night,...] -> rows in
// $BB_SCRATCH/census.json (draw calls and triangles each beat, each part; see game/world/test/world_census.gd).
import { spawnSync } from 'child_process';
import fs from 'fs';
const GODOT = process.env.GODOT || '/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64';
const SCR = process.env.BB_SCRATCH || '/tmp/biscuit-scratch-world';
const PROJ = process.env.PROJ || SCR + '/proj';
const parts = process.argv[2] ? ['--', '--parts=' + process.argv[2]] : [];
const xdg = SCR + '/xdg-census-' + process.pid;
fs.mkdirSync(xdg, { recursive: true });
const t0 = Date.now();
const r = spawnSync(GODOT, ['--headless', '--fixed-fps', '60', '--quit-after', '4000000', '--path', PROJ, 'res://world/test/world_census.tscn', ...parts],
  { encoding: 'utf8', timeout: 3600000, maxBuffer: 1 << 27, env: { ...process.env, XDG_DATA_HOME: xdg } });
fs.rmSync(xdg, { recursive: true, force: true });
const out = (r.stdout || '') + (r.stderr || '');
const rows = out.split('\n').filter(l => l.startsWith('CENSUS ')).map(l => JSON.parse(l.slice(7)));
const file = process.env.OUT || SCR + '/census.json';
const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {};
for (const x of rows) { all[x.id + '_' + x.part] = x; console.log(`${x.id}_${x.part}`.padEnd(14), String(x.draw_calls).padStart(4), String(x.triangles).padStart(7), `(3d ${x.draws_3d}/${x.tris_3d} sh ${x.sh_draws}/${x.sh_tris} 2d ${x.items_2d}) clock ${x.clock} ${x.label}`); }
fs.writeFileSync(file, JSON.stringify(all, null, 1));
const errors = out.split('\n').filter(l => /SCRIPT ERROR|^ERROR/.test(l) && !/dog_rigged|rigged dog not found/.test(l));
if (errors.length) console.log('engine errors:\n' + [...new Set(errors)].slice(0, 12).join('\n'));
console.log(rows.length, 'views in', ((Date.now() - t0) / 1000).toFixed(0), 's', out.includes('DONE') ? '' : '(runner did not finish)');
