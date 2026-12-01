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
2. old_world_loads_untouched: NOT the game. The 0.3 page's test hook has no B.BRICK, so the test's 40 bricks were setBlock(..., undefined): before the reload getBlock gave 0 and the 40 diffs held undefined, which 0.3's own packDiffs drops on save; after, n was 1 (the glass, which came back, as did the seed and the world id). The test now writes id 12. Node level (test/node_save_roundtrip.js): a record written by the 0.3 code reads identically in the new code, and the new code writes an old world (nothing above 64) back with the same 20 fields, the same block bytes and no hi buffer. Not changed by this lane, said plainly: 0.3 already rewrites the current world every 6 s of play (timed autosave), so 'not rewritten until she changes something' was never true before either; the rewrite is the same record.
3. pillar_helper: most likely the TEST. It stood at x 30, z 100, which in a new flat world (version 3) is the bay: open air over water two blocks down, so the first taps aimed at the water's surface rather than at a block under the feet. The test now uses x 90, z 100 (dry grass). A short browser check of both spots (/tmp/diggy-3a/pillar.mjs, log /tmp/diggy-3a/pillar.log) was queued at 00:22 UTC; its result decides whether the game's pillar code needs work. If x 90 also gives fewer than 6, look at the overlap branch in act() (search "the pillar helper").

## Next
- read their results, fix, run test/run_all.sh, shots at 390x844, report
