#!/bin/sh
# Runs every ported suite, one browser at a time (the box rule), and prints each SUMMARY line.
# Logs go to $DIGGY_LOGS (default /tmp/diggy-scratch), screenshots to $DIGGY_SHOTS (default $DIGGY_LOGS/shots).
cd "$(dirname "$0")"
L=${DIGGY_LOGS:-/tmp/diggy-scratch}; mkdir -p "$L"; export DIGGY_SHOTS=${DIGGY_SHOTS:-$L/shots}
# the Firebase test double needs a free port; 8947 was taken by another process on 30 Nov
export DIGGY_MOCK_PORT=${DIGGY_MOCK_PORT:-8956}
for t in ${SUITES:-t1_world t2_survival t3_creative_save t4_blocks_perf t5_sandbox t6_modes t7_friends t8_make t9_cards t10_buildout t11_basics t12_commands t13_sky t14_view touch48 offline_requests play}; do
  echo "== $t"
  flock /tmp/batch-browser.lock timeout 1500 node "$t.mjs" > "$L/$t.log" 2>&1 || echo "!! $t exit $?"
  grep -E '^(FAIL|SUMMARY)' "$L/$t.log"
done
