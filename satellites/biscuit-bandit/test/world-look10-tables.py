"""Step 10's look (WORLD lane): the tables from the tours' rows (shots/tour-*.json) and the probe's lines.
Usage: python3 -I test/world-look10-tables.py SHOTS_DIR [probe logs...]
Prints: the reads-first table (her luminance minus the ring round her, per view and part; the floor), the
budget table (draw calls / triangles, full look, evening and night, and night in the light look), the probe."""
import json, os, sys, glob

shots = sys.argv[1]
FLOOR = 0.08
rows = []
for f in sorted(glob.glob(os.path.join(shots, "tour-*.json"))):
    try:
        rows += json.load(open(f))
    except Exception as e:
        print("could not read", f, e)

reads = [r for r in rows if str(r.get("name", "")).startswith("h-")]
if reads:
    print("\n### She reads first: her brightness minus the ring round her (luminance 0..1), Home, full look, 844 x 390")
    parts = ["morning", "midday", "evening", "night"]
    views = []
    for r in reads:
        v = r["name"][2:].rsplit("-", 1)[0]
        if v not in views:
            views.append(v)
    print("| View | " + " | ".join(p.capitalize() for p in parts) + " | her share of the frame |")
    print("|---|" + "---|" * (len(parts) + 1))
    worst = None
    for v in views:
        cells = []
        share = ""
        for p in parts:
            r = next((x for x in reads if x["name"] == f"h-{v}-{p}"), None)
            if r is None:
                cells.append("not measured")
                continue
            if "d" not in r:
                cells.append(r.get("error", "?"))
                continue
            d = r["d"]
            mark = "" if abs(d) >= FLOOR else " **BELOW**"
            cells.append(f"{d:+.3f} ({r['her']:.2f} on {r['round']:.2f}){mark}")
            share = f"{r.get('share', 0) * 100:.1f} %"
            if worst is None or abs(d) < abs(worst[2]):
                worst = (v, p, d, r)
        print(f"| {v} | " + " | ".join(cells) + f" | {share} |")
    if worst:
        print(f"\nWorst line: {worst[0]} at {worst[1]}: {worst[2]:+.3f} (her {worst[3]['her']:.3f}, round her {worst[3]['round']:.3f}); floor {FLOOR}")
    below = [r for r in reads if "d" in r and abs(r["d"]) < FLOOR]
    print(f"Below the floor: {len(below)} of {len([r for r in reads if 'd' in r])}: " + ", ".join(f"{r['name']} {r['d']:+.3f}" for r in below))

bud = [r for r in rows if str(r.get("name", "")).startswith("b-") or not str(r.get("name", "")).startswith("h-")]
if bud:
    print("\n### Draw calls / triangles (the engine's own counters), every row of every tour")
    print("| Row | Place | Part | Look | Draw calls | Triangles | ground (movers / still / walls / dyn tris / still tris) |")
    print("|---|---|---|---|---|---|---|")
    for r in rows:
        g = r.get("ground", {})
        gs = f"{g.get('movers', '-')} / {g.get('still', '-')} / {g.get('walls', '-')} / {g.get('dyn_tris', '-')} / {g.get('still_tris', '-')}" if g else ""
        over = " **OVER**" if r.get("draws", 0) > 150 or r.get("tris", 0) > 60000 else ""
        print(f"| {r.get('name')} | {r.get('place')} | {r.get('part')} | {r.get('look')} | {int(r.get('draws', 0))} | {int(r.get('tris', 0)):,}{over} | {gs} |")

for f in sys.argv[2:]:
    print(f"\n### Probe lines from {os.path.basename(f)}")
    for line in open(f):
        if line.startswith("PROBE"):
            r = json.loads(line[6:])
            print(f"| {r['fx']} | {r.get('draws')} | {int(r.get('tris', 0)):,} | {r.get('ms')} ms | diff {r.get('diff', '-')} | moved {r.get('moved', '-')} | lum {r.get('lum')} | centre {r.get('centre_dl', '-')} | corner {r.get('corner_dl', '-')} | {r.get('said', '')} |")
