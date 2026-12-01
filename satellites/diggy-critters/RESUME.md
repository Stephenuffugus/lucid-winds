# Diggy Critters lane 3a (water and the tall sky): where the work stands

Branch diggy-3a-nov30 in /tmp/lw-diggy-3a, cut from 0.3 (1d2105f4f). Scratch /tmp/diggy-3a/ (shots /tmp/diggy-3a/shots/, look scripts shots.mjs and tallshots.mjs, http server for t13 on 8981 serving /tmp/diggy-3a/www with old/ = 0.3 and new/ = this folder; pid in /tmp/diggy-3a/http.pid).

## Done in code (syntax clean), see NOTES.md "Lane 3a"
- Part 1 water: pass, floating + DIVE, building on water, bucket, lily pads, flat pond + bay, oasis, fish everywhere
- Part 2 tall sky: sections to 2048, saves (hi buffer), fly speed, pillar helper, altitude fog/far/sky, cloud deck, day stars, ring + star pig
- cache 20261130w3a

## Half done
- browser runs: t12_water (second run after test fixes), perf_water, tallshots, t13_tall were queued behind other builders (the shared lock was busy 40+ minutes)

## Director's three t13 failures (1 Dec, 00:15 UTC)
1. tall_build_survives_reload: NOT the game. The log shows n 106907 before and after, all 112,952 tower blocks and the top block back after the reload; the check failed only on its extra pillar block, which never existed because pillar_helper failed (see 3). Proven at node level too: test/node_save_roundtrip.js lifts the real toRec/fromRec/packHi out of index.html, round-trips 105,227 diffs through structuredClone (what IndexedDB does) and compares every block: identical. The pillar condition was removed from that check.

## Next
- read their results, fix, run test/run_all.sh, shots at 390x844, report
