#!/usr/bin/env python3
"""The CITY lane's budget table from city-perf.json (the engine's own counters of the frame drawn at each view,
844 x 390, the player's camera, both passes: shadows included). Usage: python3 test/city-table.py perf.json"""
import sys, json
P = json.load(open(sys.argv[1]))
rows = [("first", "the street at second one (a fresh page, the avenue's west end looking east)"), ("cross", "the crossroads"),
        ("up", "looking up, the chase camera (its boom pulled in: it stays level)"), ("up_eyes", "looking up between the towers, from her eyes"), ("shop", "a shop front at her eye height"),
        ("lobby", "the lobby"), ("lobby_in", "in at the held-open side door (the doorman)"), ("roof", "the roof, the city below"),
        ("firstquay", "the quay at second one, the boat in (a fresh page)"), ("deck_ahead", "the deck mid-water, the statue ahead"),
        ("deck_back", "the deck mid-water, facing back (the city behind)"), ("lawn", "the lawn facing the statue"),
        ("join", "WORST: the join, built street to skyline"), ("tower_foot", "WORST: a tower's top from its foot"),
        ("quay_edge", "WORST: over the quay's edge into the water"), ("under_boat", "WORST: in the water under the boat's side"),
        ("join_far", "the west end from 20 m back: the bridge over the road"), ("roof_east", "the roof's east railing, the bay below"),
        ("scope", "through the telescope's eyepiece"), ("roof_down", "WORST: straight down over the roof's corner"),
        ("lookout", "the island's lookout: she towers over the dog"), ("isle_back", "WORST: the island's far side, out to sea")]
print("| View | Where | Draw calls | Triangles |")
print("|---|---|---|---|")
for k, lab in rows:
    v = P.get(k)
    if not v:
        print(f"| {k} | {lab} | not measured | |"); continue
    c, t = v['perf'][0], v['perf'][1]
    flag = " **over**" if t > 60000 or c > 150 else ""
    print(f"| {k} | {lab} | {c} | {t:,}{flag} |")
