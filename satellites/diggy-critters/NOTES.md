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
- Flaky as dropped, not loosened: `t2 tame` failed once in four runs. Animals are placed with `Math.random`, and once a villager stood between the player and the pig, so the cookie tap opened the shop. The check is unchanged.

## Part 2: looking first, as a seven year old would

Shot at 390 x 844 (touch), 360 x 640 and 844 x 390 with real taps: the start card, Survival, goals, crafting, the Make hub, Critter Maker, Paint a Block, taming and riding a pet, night, Sky Island, One Block, Flat Builder, Treasure Hunt, World Card, Friends. Screenshots in `/tmp/diggy-scratch/look/`.

What a seven year old trips on, and what I did:
1. **The World Card button on the start card was invisible**: white words on a white card (it never got a colour). It is teal now.
2. **One Block starts by staring at empty sky.** The magic block is under your feet and you cannot see it, so "dig the block under your feet" means nothing. You now arrive looking down at the block.
3. **Tapping a thing did not touch that thing.** Every tap acted on whatever sat under the little cross in the middle of the screen, so a child who taps the pig on screen digs the grass in the middle instead. A tap (and a hold) now acts on what the finger touched, and the dig bar and the outline follow the finger. The cross still works for anyone who aims with it. The ported `hold_to_dig` check touched at (300,300) while aiming at the middle; it now touches the middle of the screen, and a new check `tap_where_you_touch` digs a block 20 degrees off centre by tapping it.
4. **Riding a pet put a big pink heart in front of your eyes.** The "this is my pet" heart was drawn on the pet you sit on. Not on the ridden pet any more.
5. **Friends offered "Start a room" first and hid the catch at the bottom** in grown-up words. The first thing in the panel is now: "Playing on other phones is not switched on yet. It is coming! For now you can try a room with two tabs on this device."
6. **The 🔨 crafting panel at the start is thirty grey cards** and no clue what to do. When nothing can be made yet it says "🌳 Dig a tree trunk to get wood. Wood makes planks, and planks make lots of things!"
7. Landscape: once Survival added the 🔨 button, the minimap slid on top of the ⭐ goals button, so ⭐ could not be pressed (the map took the tap). The map now moves whenever the top buttons change.
8. The small lines under the mode names were 11.5 px; now 12.5 px.
At 360 x 640 the Paint a Block slots wrap to a lonely eighth slot on its own row; that is part 5's.
9. Found by the ported `one_creatures_pop_beside` check (it failed once here): a hopping critter (bunny, frog) on a sky island could hop off the edge, because the "do not walk off the edge" look only happened while it stood on the ground, and hoppers are in the air most of the time. Now the edge look happens in the air too. (A critter falling into the void is a sad thing to see.)
