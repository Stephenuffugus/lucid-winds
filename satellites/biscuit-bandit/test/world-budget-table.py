# Step 9: the budget table from test/world-step9.mjs's facts (WORLD lane).
# Every "budget" fact: a place, a light, second one [draw calls, triangles], the busiest of a four-way sweep.
# Prints a markdown table (draw calls / triangles) and the worst line; a later fact for the same cell wins.
# Usage: python3 -I test/world-budget-table.py /tmp/biscuit-scratch-world/shots/s9-facts.jsonl
import json, sys
cells, order = {}, []
for line in open(sys.argv[1]):
    f = json.loads(line)
    if f.get("when") != "budget":
        continue
    k = (f["tag"], f["light"])
    if f["tag"] not in order:
        order.append(f["tag"])
    cells[k] = f
NAMES = {"street": "Street", "corner": "Her lunch", "town": "Town", "home": "Home", "lineup": "Meet the neighbours",
         "kitchen": "Kitchen", "garden": "Garden", "meet": "Meet the dog"}
fmt = lambda a: "%d / %s" % (a[0], format(a[1], ","))
print("| Place | Second one, Midday | Busiest, Midday | Second one, Night | Busiest, Night |")
print("|---|---|---|---|---|")
worst = None
for t in order:
    row = [NAMES.get(t, t)]
    for l in ("midday", "night"):
        f = cells.get((t, l))
        if not f:
            row += ["(indoors: one light)" if l == "night" else "not measured", ""]
            continue
        b = f["busiest"]
        row += [fmt(f["t01"]), fmt(b) + (" (%s)" % b[2] if b[2] != "second one" else "")]
        for a, what in ((f["t01"], "second one"), (b, "busiest")):
            if worst is None or a[1] > worst[0][1]:
                worst = (a, "%s %s %s" % (NAMES.get(t, t), l, what))
    print("| " + " | ".join(row) + " |")
if worst:
    over = "OVER" if worst[0][0] > 150 or worst[0][1] > 60000 else "under 150 and 60,000"
    print("\nWorst line: %s, %s (%s)" % (worst[1], fmt(worst[0]), over))
