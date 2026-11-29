#!/bin/sh
# Runs every ported suite, one browser at a time (the box rule), and prints each SUMMARY line. Logs and screenshots go to /tmp/diggy-scratch/.
cd "$(dirname "$0")"
mkdir -p /tmp/diggy-scratch
for t in t1_world t2_survival t3_creative_save t4_blocks_perf t5_sandbox t6_modes t7_friends t8_make t9_cards t10_buildout touch48 offline_requests play; do
  echo "== $t"
  flock /tmp/batch-browser.lock timeout 1500 node "$t.mjs" > "/tmp/diggy-scratch/$t.log" 2>&1 || echo "!! $t exit $?"
  grep -E '^(FAIL|SUMMARY)' "/tmp/diggy-scratch/$t.log"
done
