# The WORLD lane's step 10 budget table (brief 119): the census (headless, the phone's 844 x 390 frame) for every beat
# and part, beside the browser's own counter where a browser run measured that view.
# python3 -I test/world-budget10.py CENSUS.json SHOTS_DIR > table.md
import json, sys, glob, os
cen = json.load(open(sys.argv[1]))
br = {}
for f in glob.glob(os.path.join(sys.argv[2], 'beats-*.json')):
    for k, v in json.load(open(f)).items():
        if isinstance(v, dict) and 'draw_calls' in v:
            br[k] = v
parts = ['morning', 'midday', 'evening', 'night']
beats = sorted({k.rsplit('_', 1)[0] for k in cen})
print('| Beat | ' + ' | '.join(parts) + ' |')
print('|---|' + '---|' * len(parts))
worst = None
for b in beats:
    label = next((cen[f'{b}_{p}']['label'] for p in parts if f'{b}_{p}' in cen), b)
    cells = []
    for p in parts:
        c = cen.get(f'{b}_{p}')
        if not c:
            cells.append('(evening only)' if b in ('b00', 'b12', 'b13') else '-')
            continue
        s = f"{c['draw_calls']} / {c['triangles']:,}"
        m = br.get(f'{b}_{p}')
        if m:
            s += f" (browser {m['draw_calls']} / {m['triangles']:,})"
        over = c['draw_calls'] >= 150 or c['triangles'] >= 60000 or (m and (m['draw_calls'] >= 150 or m['triangles'] >= 60000))
        if over:
            s = '**' + s + ' OVER**'
        cells.append(s)
        t = max(c['triangles'], m['triangles'] if m else 0)
        if worst is None or t > worst[0]:
            worst = (t, b, p, label, c, m)
    print(f'| {label} | ' + ' | '.join(cells) + ' |')
print()
t, b, p, label, c, m = worst
print(f"WORST: {label} at {p}: census {c['draw_calls']} / {c['triangles']:,}" + (f", browser {m['draw_calls']} / {m['triangles']:,}" if m else '') +
      f" (3D {c['draws_3d']} / {c['tris_3d']:,}, the sun's shadow {c['sh_draws']} / {c['sh_tris']:,}); biggest: {c['biggest']}")
pairs = [(cen[k], br[k]) for k in br if k in cen]
if pairs:
    print('CHECK (census against the browser, same view): ' + '; '.join(f"{k['id']}_{k['part']} {k['draw_calls']}/{k['triangles']:,} vs {v['draw_calls']}/{v['triangles']:,}" for k, v in pairs))
