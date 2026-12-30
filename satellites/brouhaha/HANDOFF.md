# Brouhaha handoff

Read `DESIGN.md` for what the game is and which calls are his. This file is how to build on it.

**Where it stands.** Take two. Playable from bell to knockout: four fighters, four skeletons, three specials, three named combos and one counter each, launches, wall hits, a crowd, a skill tree, nine pieces of gear, a practice ring, clay and ink looks. Touch, keys and controller.

**He has seen take one** and asked for: specials on the left, swipe left to hop and right to dash, tap beats dash, hold left to block, a skill tree with the counter first, more variety than parry and attack, camera work on counters, a look at how Tekken and Street Fighter do it, and claymation. All of that is in take two. **He has not judged take two yet.**

## Run it
Serve this folder and open it. There is no build step.

    node tests/run.mjs          27 rules checks, then the win table (add a number for more fights)
    node tests/touch.mjs /tmp/look    real touches at 412x915, 360x640 and 844x390, the skill board, a full fight at each
    node tests/look.mjs /tmp/look     117 pictures: every move, counter, combo and wall hit. Add new, fight or menu to take only some. Then OPEN them

The two browser tests need Playwright and Chrome. Set `PW` and `CHROME` if yours live somewhere else.

## Proven, and not
- **Proven by test:** five links at most (six off the boards), counter and dodge windows, block mashing never counters, four counters with four different results, a repeated counter is worth less, a tap beats a dash across a fair window for every fighter, every named combo comes out and only with its skill, juggles end, the crowd tires, heavies break blocks, a third cannot be stopped, each fighter's rule, gear theft and return, nobody leaves the ring, same seed gives the same fight.
- **Proven in a browser:** every gesture by scripted touch, no page errors, every button 48 px or more, nothing wider than the screen.
- **Measured:** 84 to 95 draw calls and about 44,000 triangles in a fight in clay. The ink look costs about 70% more calls.
- **Not proven: that it feels good in a human hand, or its frame rate on a real phone.** It has only run on a software renderer. **Clay does more work per pixel than ink, so check it first.** If frames run long the page lowers its own sharpness, then drops shadows (`ease` in view.js).
- **Not proven: balance between people.** The table below is bots against bots.

Row beats column, percent, 800 fights each, no gear, both on the Mean AI with every skill:

| | Rasputin | Goose | Tofu | Raccoons | All |
| --- | --- | --- | --- | --- | --- |
| Rasputin | | 61 | 43 | 50 | 51 |
| Goose | 37 | | 37 | 73 | 49 |
| Tofu | 59 | 63 | | 31 | 51 |
| Raccoons | 45 | 25 | 69 | | 47 |

Middle fight length 45 seconds, shortest 16, longest 74. Gear and Easy or Fair levels have not been measured since the change.

**Keep every fighter between 45 and 55 overall, and no single matchup above 75.**

## Files
| File | Job |
| --- | --- |
| sim.js | The whole fight. No drawing, sound, clock or browser |
| fighters.js | The roster: numbers, moves, one rule each. Data with small hooks |
| skills.js | The skill tree and what each rival level knows |
| gear.js | Equipment. Same hook names as a fighter |
| ai.js | The rival. Sees what a player sees, a little late |
| rigs.js | The four skeletons, the skin (Tube), dangling parts (Rope), hats and hand items |
| poses.js | Every pose, and `animOf`, the one place rules time becomes body time |
| view.js | Tent, camera, sparks, thrown things, the four third specials |
| sound.js | Placeholder sounds, synthesised |
| game.js, index.html | Menus, thumbs, HUD, the clock |

## Contracts. Breaking one costs a week later
1. **sim.js never learns about drawing.** The view reads the world and `w.ev`. It never writes to it.
2. **No Math.random and no clock in sim.js, fighters.js, gear.js or ai.js.** Use `w.rand()`. Replays, the daily bout and online all rest on this.
3. **In:** `step(world, inputA, inputB)` 60 times a second. An input is `{ press, block, heavy }` and press is light, medium, back, heavy, s1, s2 or s3. The heavy press is what combos read, the held flag is what charging reads.
4. **Out, `w.ev`:** swing, hit, blocked, clean, counter, counterhit, route, launch, splat, slam, thud, swap, fresh, stale, evade, clash, break, dash, back, charge, special, fx, immune, wipe, steal, soak, dry, split, lob, lobhit, lobmiss, revive, bar, dot, bell, ko.
5. **All damage goes through `hurt`, all effects through `addFx`.** That is where the hooks live.
6. **Slow motion is the page running the rules slower.** It never changes a rule.
7. **Knockback is a push that slows down** (`shove`), never a jump in x. Wall hits depend on it.
8. `w.snap` holds the fight during a counter. The counter's own `run` lands on tick `at` and must leave the other fighter in stun, hit, air or down.
9. Distance is in body widths, x to the right. The ring runs from -4.6 to 4.6.

## How a body moves
A pose is about 20 numbers: hips, lean, twist, where each hand and foot is. Every number chases its target on a spring, so any pose can interrupt any other and still flow. Two bone IK bends the elbows and knees. `Tube` wraps skin round the result. Ropes hang off that and trail behind.

**Tuning feel, in the order that pays:**
1. `k` and `z` in `animOf`. Stiffness is snap, z under 1 is overshoot. Strikes are 1700 and .55, idle is 130 and .58.
2. The windup and strike poses. Push them further apart before adding frames.
3. `stop` on the move in sim.js. That is the freeze on contact and most of the weight.
4. Only then su, ac and rc. Those change balance, so rerun the table.

## Combos, counters and camera
- **A combo** is one line in `routes`: `seq` (L tap, M swipe in, H hold, B swipe back), a `pose`, and any of launch, push (negative pulls), selfPush, swap, after, knock, fx, hit. `on: 1` lets them keep going.
- **A counter** is `counter: { name, line, at, len, run }`, drawn with the poses `cw` (the catch) and `cs` (the answer).
- **Camera shots** are `shoot(kind, who, seconds)` in view.js: orbit, over, face, low, wall. Add new ones there.
- **Clay** is `clay()` in rigs.js, one shader on every body. The twelve a second hold is in `frame`. If a hit ever feels late, look at `fresh` first.

## Adding a fighter
1. Write its rule, its two answers, its three combos and its counter in DESIGN.md. If the counter leads to the same follow up as someone else's, think again.
2. Add an entry to `fighters.js` and hooks for the rule. Add a test for the rule and run the table.
3. Reuse a rig (`puppet`, `stack`, `bird`, `block`) or add a class in `rigs.js`. A rig needs `pose(p, dt)`, a `head` anchor and a `hand` anchor. Gear then works by itself. Add its hat position to `HAT`.
4. Add its poses. Missing keys fall back to idle, so it moves on day one.
5. Give its third a prop in `stage3` and `cine` in view.js.
6. Add its id to `tests/look.mjs`, run it, and look at every picture.

Known limit: about a dozen lines in view.js check a fighter by id (projectiles, rings, thirds). Fine for four. **Move them into a `show` block on the fighter's data before the eighth.**

## Art: replacing the bodies
The bodies are drawn in code so the movement could be settled first. When models arrive from Blender or Meshy:
- Keep the pose numbers and the springs. Drive real bones from `bones()` instead of tubes.
- Ask for a neutral stance facing +x, feet at 0, about 2 units tall, mouth and eyelids as separate meshes, under 8,000 triangles.
- Paint no light into the texture. The clay shader does dents, ridges and light, so plain flat colours work best.
- The Tofu must match his own game in `satellites/tofu`: cream block, two dot eyes.
- Order: Goose first. She has the clearest silhouette and the longest neck, so she shows every mistake.

## Build order. Do not skip gate 1
1. **Feel on his phone.** Real frame rate first, aim for 60. Then `T.parry`, `T.evade`, `T.dashV`, the hold time (160 ms in game.js), swipe length (26 px), and how long a counter holds the fight (`len`, 40 to 52 ticks). **Gate: he says it moves right.**
2. **His roster call.** He was shown 30 names and has not chosen. Four are standing in.
3. **Goose to full art and sound**, one fighter all the way up to the studio bar. **Gate: he says that is the look.** Then the other three.
4. **First story and the board screen**, which is also the Monthly Mess with one page.
5. A Brain (the wheel has a hole), then one fighter at a time.

If the first or second take does not land, stop and take it to him before a third.

## Before it goes on the shelf
Nothing here is on main and it is not wired to the portal. Still needed: the tester gate, a card, `?embed=1`, manifest, icons and service worker, sunbeams, privacy page, licence files for Alfa Slab One, Atkinson Hyperlegible and three.js, and a proper check that the name is free. A quick search found no fighting game called Brouhaha. That is not a trademark search.

## Known gaps
- The rival picks combos at random and does not know matchups. It fights Rasputin the same way it fights Tofu.
- In a very wide view the crowd ends at the sides.
- Practice lists your combos but does not draw reach on the floor yet.
- Skills are not explained in a fight. After learning Counter, a first timer needs one guided try.
- Three times 1 beats one time 3 for some fighters. Look at special damage per bar once people have played.
- Loose raccoons are drawn behind the fight and cannot be hit. Decide whether they should be.
- The page keeps the last picks in local storage under `brouhaha`.
