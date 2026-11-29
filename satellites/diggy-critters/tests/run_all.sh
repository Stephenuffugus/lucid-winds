#!/bin/sh
# Runs every test script; each prints PASS/FAIL lines and a JSON summary. Screenshots go to tests/shots/.
cd "$(dirname "$0")"
for t in t1_world t2_survival t3_creative_save t4_blocks_perf t5_sandbox t6_modes t7_friends t8_make t9_cards; do
  echo "== $t"; python3 "$t.py" || echo "!! $t crashed"
done
