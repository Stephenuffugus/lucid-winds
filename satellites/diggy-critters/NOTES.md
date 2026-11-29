# Diggy Critters: builder notes (29 Nov 2026)

Decisions made alone, written down as they were made. Newest at the bottom of each part.

## Part 1: the test port

- The nine Python Playwright suites in `tests/` are kept untouched. Their node + puppeteer port is in `test/` (`t1_world.mjs` ... `t9_cards.mjs`, `common.mjs`, `run_all.sh`), check for check, same check names.
- `common.mjs` wraps puppeteer in the few Playwright calls the suites use (`tap`, `fill`, `evaluate` with a function string, `wait_for_timeout`, `set_viewport_size`, contexts with their own storage, init scripts), so each port reads line for line like its original.
- Every page opens in its own window (`newPage({type:'window'})`). With tabs, only the front tab animates in headless Chrome, and the two-player suites hung. Playwright keeps every page visible, so this matches the original.
- `wait_game(ms)`: where an original waited for the simulation to move something (climbing a ladder, a pet following, Gloops spawning, a race clock), the port waits the same number of GAME seconds (`__dbg.ptime`), capped at four times the wall time. On this shared 2 core box SwiftShader ran at 8 to 18 frames a second and the ladder climb failed by wall time only (43 of 52 blocks in 7 s; the same climb reaches the top in 6 game seconds). The conditions themselves are unchanged.
- The mock Firebase (`tests/mock_firebase.py`, standard library only) runs as its own process with `python3 -I`, port 8947, started and stopped by pid inside each suite. The check that read the mock's tree in memory (`fire_database_layout`) reads the same tree over the mock's REST `GET` instead.
- `t1_world` has no named checks in the original (screenshots only); the port prints its errors and fails only if the page logged an error.
- **Green as dropped** (29 Nov, game file untouched): t1 0 errors (screenshots only), t2 27/27, t3 23/23, t4 6/6, t5 1/1, t6 37/37, t7 52/52, t8 53/53, t9 21/21. 220 named checks, all pass.
- This box has no emoji font, so every emoji in a screenshot here is an empty box. Phones draw them. Anything I say about how emoji look is therefore not seen, only reasoned.
