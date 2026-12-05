# The WORLD lane's step 10 budget table (brief 119): per beat and part of the day, the BROWSER's own counter where a
# browser run measured that view on the phone build (draw calls / triangles), else the headless census, marked "est."
# (it read 15 % low to 60 % high against the browser: an estimate, not a measure).
# python3 -I test/world-budget10.py CENSUS.json SHOTS_DIR [prefer-tag-for-b00] > table.md
import json, sys, glob, os
cen = json.load(open(sys.argv[1]))
pref = sys.argv[3] if len(sys.argv) > 3 else 'ti2'
br = {}
files = sorted(glob.glob(os.path.join(sys.argv[2], 'beats-*.json')), key=lambda f: (os.path.getmtime(f)))
for f in files:
    tag = os.path.basename(f)[6:-5]
    for k, v in json.load(open(f)).items():
        if isinstance(v, dict) and 'draw_calls' in v:
            if k.startswith('b00_') and tag != pref:
                continue                      # the title: only the run of the released framing
            if str(v.get('goal', '')).startswith('Zzz') and not (k.startswith('b11_') or k.startswith('b12_')):
                continue                      # measured while the dream was up (a tour that napped first): not that view
            br[k] = v
parts = ['morning', 'midday', 'evening', 'night']
beats = sorted({k.rsplit('_', 1)[0] for k in cen} | {k.rsplit('_', 1)[0] for k in br})
print('| Beat | ' + ' | '.join(parts) + ' |')
print('|---|' + '---|' * len(parts))
wm = we = None
nm = ne = 0
for b in beats:
    label = next((d[f'{b}_{p}']['label'] for d in (br, cen) for p in parts if f'{b}_{p}' in d), b)
    cells = []
    for p in parts:
        k = f'{b}_{p}'
        m, c = br.get(k), cen.get(k)
        if m:
            nm += 1
            s = f"**{m['draw_calls']} / {m['triangles']:,}**"
            if m['draw_calls'] >= 150 or m['triangles'] >= 60000:
                s += ' OVER'
            if wm is None or m['triangles'] > wm[0]:
                wm = (m['triangles'], label, p, m)
        elif c:
            ne += 1
            s = f"{c['draw_calls']} / {c['triangles']:,} est."
            if c['draw_calls'] >= 150 or c['triangles'] >= 60000:
                s += ' (est. over)'
            if we is None or c['triangles'] > we[0]:
                we = (c['triangles'], label, p, c)
        else:
            s = '(evening only)' if b in ('b00', 'b12', 'b13') else '-'
        cells.append(s)
    print(f'| {label} | ' + ' | '.join(cells) + ' |')
print()
print(f"Measured in the browser (bold): {nm} views; worst {wm[1]} at {wm[2]}: {wm[3]['draw_calls']} / {wm[3]['triangles']:,}.")
print(f"Estimated only (census, est.): {ne} views; worst estimate {we[1]} at {we[2]}: {we[3]['draw_calls']} / {we[3]['triangles']:,}.")
