# Brouhaha handoff

Read `DESIGN.md` for what the game is and which calls are his. This file is how to build on it.

**Where it stands.** Take four. Playable from bell to knockout: twelve fighters, twelve bodies, 36 staged specials, 72 named combos, an up and a down attack each, 12 counters, 48 own skills, launches, wall hits, a crowd, a skill tree, nine pieces of gear, a practice ring, clay and ink looks. Touch, keys and controller.

**He has seen take one** and asked for: specials on the left, swipe left to hop and right to dash, tap beats dash, hold left to block, a skill tree with the counter first, more variety than parry and attack, camera work on counters, a look at how Tekken and Street Fighter do it, and claymation. All of that went into take two. **He said "This is getting really good"** and asked for a large roster, diverse combos and specials, animated specials, and skills that relate to the character. That was take three. He then asked for power bars you can watch fill, a stick for up and down attacks that a block still stops, combos that are not the same on everyone, and a proper character plan before any new fighter. The first three are take four. **He has not judged take four yet. Do not build new fighters: he is choosing concepts in `CHARACTERS.md`.**

## Run it
Serve this folder and open it. There is no build step.

    node tests/run.mjs 30       41 rules checks, then the win table. The number is fights per pairing and side. Add a bigger one for a truer table
    node tests/touch.mjs /tmp/look    real touches at 412x915, 360x640 and 844x390, the skill board, a full fight at each
    node tests/look.mjs /tmp/look     pictures. Add menu, fight, new, rig <ids>, combos <ids> or shows <ids>. All 36 specials take about 12 minutes on a software renderer. Then OPEN them
    node tests/tune.mjs 12 10         nudges health and attack until everyone wins about half, and WRITES the numbers back
    node tests/roster.mjs             writes ROSTER.md from the game data

The two browser tests need Playwright and Chrome. Set `PW` and `CHROME` if yours live somewhere else.

## Proven, and not
- **Proven by test:** each fighter's own chain length, no more than 10 hits without a way out in 6,000 random combo hunts, no combo input shared by more than two fighters, up and down blocked by any block, down catches a hop, counter and dodge windows, block mashing never counters, twelve counters with their own results, a repeated counter is worth less, a tap beats a dash across a fair window for every fighter, every named combo comes out and only with its skill, juggles end, the crowd tires, heavies break blocks, a third cannot be stopped, each fighter's rule, all 48 own skills run a full fight, gear theft and return, nobody leaves the ring, same seed gives the same fight.
- **Proven in a browser:** every gesture by scripted touch, no page errors, every button 48 px or more, nothing wider than the screen.
- **Measured:** 85 to 103 draw calls and about 45,000 triangles in an ordinary fight in clay. The thirds peak higher: 286 calls and 81,000 triangles for Whole Front Lawn, about 200 for the rest measured. The ink look costs about 70% more calls.
- **Not proven: that it feels good in a human hand, or its frame rate on a real phone.** It has only run on a software renderer. **Clay does more work per pixel than ink, so check it first.** If frames run long the page lowers its own sharpness, then drops shadows (`ease` in view.js).
- **Not proven: balance between people.** The table below is bots against bots.

Row beats column, percent, 120 fights each, no gear, both on the Mean AI with every skill:

| | Raspu | Goose | Tofu | Racco | Pigeo | Medus | Grand | Horse | Bigfo | Mime | Vendi | Flami | All |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Rasputin |  | 63 | 40 | 57 | 33 | 48 | 37 | 48 | 57 | 45 | 45 | 61 | 48 |
| Goose | 41 |  | 37 | 72 | 58 | 37 | 66 | 38 | 49 | 60 | 41 | 43 | 49 |
| Tofu | 56 | 62 |  | 40 | 62 | 58 | 69 | 39 | 39 | 38 | 43 | 49 | 50 |
| Raccoons | 45 | 40 | 71 |  | 58 | 43 | 33 | 43 | 48 | 35 | 73 | 38 | 48 |
| Pigeons | 73 | 51 | 36 | 48 |  | 53 | 49 | 57 | 64 | 50 | 44 | 41 | 51 |
| Medusa | 52 | 60 | 53 | 52 | 53 |  | 34 | 51 | 62 | 43 | 56 | 56 | 52 |
| Grandma | 67 | 39 | 32 | 56 | 46 | 59 |  | 58 | 36 | 41 | 28 | 59 | 47 |
| Horseman | 48 | 59 | 51 | 50 | 34 | 42 | 43 |  | 54 | 51 | 47 | 69 | 50 |
| Bigfoot | 44 | 57 | 54 | 58 | 36 | 40 | 64 | 35 |  | 66 | 61 | 48 | 51 |
| Mime | 49 | 46 | 55 | 53 | 49 | 55 | 53 | 45 | 35 |  | 71 | 28 | 49 |
| Vending | 52 | 62 | 58 | 28 | 60 | 58 | 62 | 53 | 51 | 27 |  | 44 | 50 |
| Flamingo | 38 | 62 | 52 | 62 | 63 | 48 | 47 | 31 | 58 | 61 | 58 |  | 52 |

Middle fight length 46 seconds, shortest 13, longest 92. Gear and Easy or Fair levels have not been measured.

**Keep every fighter between 45 and 55 overall, and no single matchup above 75.**

## Files
| File | Job |
| --- | --- |
| sim.js | The whole fight. No drawing, sound, clock or browser |
| fighters.js, cast.js | The roster: numbers, moves, one rule, four own skills each. Data with small hooks. The first four live in fighters.js, the other eight in cast.js |
| combos.js | Chain length, style, up and down attacks and the six combos of every fighter. **Start here to change how someone feels** |
| poses2.js | Up and down poses for every body, and the combo hits |
| skills.js | The skill tree and what each rival level knows |
| gear.js | Equipment. Same hook names as a fighter |
| ai.js | The rival. Sees what a player sees, a little late |
| rigs2.js | The eight newer bodies |
| shows.js | The staging of all 36 specials, one function each |
| rigs.js | The first four bodies, the base classes, the skin (Tube), dangling parts (Rope), hats and hand items |
| poses.js | Every pose, and `animOf`, the one place rules time becomes body time |
| view.js | Tent, camera, sparks, thrown things |
| sound.js | Placeholder sounds, synthesised |
| game.js, index.html | Menus, thumbs, HUD, the clock |

## Contracts. Breaking one costs a week later
1. **sim.js never learns about drawing.** The view reads the world and `w.ev`. It never writes to it.
2. **No Math.random and no clock in sim.js, fighters.js, gear.js or ai.js.** Use `w.rand()`. Replays, the daily bout and online all rest on this.
3. **In:** `step(world, inputA, inputB)` 60 times a second. An input is `{ press, block, heavy }` and press is light, up, down, medium, back, heavy, s1, s2 or s3. The heavy press is what combos read, the held flag is what charging reads.
4. **Out, `w.ev`:** swing, hit, blocked, clean, counter, counterhit, route, launch, splat, slam, thud, swap, fresh, stale, evade, clash, break, dash, back, charge, special, fx, immune, wipe, steal, soak, dry, split, lob, lobhit, lobmiss, revive, bar, dot, bell, ko.
5. **All damage goes through `hurt`, all effects through `addFx`.** That is where the hooks live.
6. **Slow motion is the page running the rules slower.** It never changes a rule.
7. **Knockback is a push that slows down** (`shove`), never a jump in x. Wall hits depend on it.
8. `w.snap` holds the fight during a counter. The counter's own `run` lands on tick `at` and must leave the other fighter in stun, hit, air or down.
9. Distance is in body widths, x to the right. The ring runs from -4.6 to 4.6.

10. **Rule only hooks** go through `ask` in sim.js: dodge, guarded, guard, rooted, light. The first to answer true wins. Everything else uses `on`.
11. **Shows only draw.** The view resets every borrowed body field (lift, big, tip2 and so on) each frame, so a show never cleans up. Do not turn a body in both its pose and its show: that once put the Vending Machine through the floor.

## How a body moves
A pose is about 20 numbers: hips, lean, twist, where each hand and foot is. Every number chases its target on a spring, so any pose can interrupt any other and still flow. Two bone IK bends the elbows and knees. `Tube` wraps skin round the result. Ropes hang off that and trail behind.

**Tuning feel, in the order that pays:**
1. `k` and `z` in `animOf`. Stiffness is snap, z under 1 is overshoot. Strikes are 1700 and .55, idle is 130 and .58.
2. The windup and strike poses. Push them further apart before adding frames.
3. `stop` on the move in sim.js. That is the freeze on contact and most of the weight.
4. Only then su, ac and rc. Those change balance, so rerun the table.

## Combos, counters and camera
- **A combo** is one line in combos.js: `seq` (L tap, U up, D down, M swipe in, H hold, B swipe back), a `pose`, and any of launch, push (negative pulls), selfPush, swap, after, knock, fx, hit. `on: 1` lets them keep going. If one `seq` begins another, the short one flows into the long one. The first two are open, `route2` and `route3` open two more each (`ROUTE_SKILL` in sim.js).
- **In the air** the attacker leaps to meet the victim. That is only looks: reach ignores height.
- **A counter** is `counter: { name, line, at, len, run }`, drawn with the poses `cw` (the catch) and `cs` (the answer).
- **Camera shots** are `shoot(kind, who, seconds)` in view.js: orbit, over, face, low, wall. Add new ones there.
- **Clay** is `clay()` in rigs.js, one shader on every body. The twelve a second hold is in `frame`. If a hit ever feels late, look at `fresh` first.

## Adding a fighter
1. Write its rule, its two answers, its six combos, its up and down attacks and its counter in DESIGN.md. If the counter leads to the same follow up as someone else's, think again.
2. Add an entry to `cast.js` with hooks for the rule and four own skills: the rule bent, a special changed, the counter changed, the payoff. Add the id to `ORDER`. Add a test for the rule and run the table.
3. Reuse a body or extend `Doll` in `rigs2.js`. A rig needs `pose(p, dt)`, a `head` anchor and a `hand` anchor. Gear then works by itself. Add its hat position to `HAT`.
4. Add its poses. Missing keys fall back to idle, so it moves on day one.
5. Write its three shows in `shows.js`. The top of that file says what a show is given.
6. Run `look.mjs` with rig and shows for its id and look at every picture. Then `tune.mjs`, then `roster.mjs`.

## Art: replacing the bodies
The bodies are drawn in code so the movement could be settled first. When models arrive from Blender or Meshy:
- Keep the pose numbers and the springs. Drive real bones from `bones()` instead of tubes.
- Ask for a neutral stance facing +x, feet at 0, about 2 units tall, mouth and eyelids as separate meshes, under 8,000 triangles.
- Paint no light into the texture. The clay shader does dents, ridges and light, so plain flat colours work best.
- The Tofu must match his own game in `satellites/tofu`: cream block, two dot eyes.
- Order: Goose first. She has the clearest silhouette and the longest neck, so she shows every mistake.

## Build order. Do not skip gate 1
1. **Feel on his phone.** Real frame rate first, aim for 60. Then `T.parry`, `T.evade`, `T.dashV`, the hold time (160 ms in game.js), swipe length (26 px), and how long a counter holds the fight (`len`, 40 to 52 ticks). **Gate: he says it moves right.**
2. **His roster call.** Twelve are in. He has not said which are favourites or cuts.
3. **Goose to full art and sound**, one fighter all the way up to the studio bar. **Gate: he says that is the look.** Then the rest.
4. **First story and the board screen**, which is also the Monthly Mess with one page.
5. One fighter at a time. Trickster, Brute and Brain are thinnest.

If the first or second take does not land, stop and take it to him before a third.

## Before it goes on the shelf
Nothing here is on main and it is not wired to the portal. Still needed: the tester gate, a card, `?embed=1`, manifest, icons and service worker, sunbeams, privacy page, licence files for Alfa Slab One, Atkinson Hyperlegible and three.js, and a proper check that the name is free. A quick search found no fighting game called Brouhaha. That is not a trademark search.

## Known gaps
- Bots do not understand the new rules. They repeat moves into the Pigeons, block Medusa and ignore dropped snacks, so those fighters will play differently in human hands.
- On an upright phone a fighter who hops back or lies down near the edge can slip partly out of frame.
- The Vending Machine and the Pigeons read best up close. The Pigeons need a proper pigeon model first of anyone.
- The rival picks combos at random and does not know matchups. It fights Rasputin the same way it fights Tofu.
- In a very wide view the crowd ends at the sides.
- Practice lists your combos but does not draw reach on the floor yet.
- Skills are not explained in a fight. After learning Counter, a first timer needs one guided try.
- Three times 1 beats one time 3 for some fighters. Look at special damage per bar once people have played.
- Loose raccoons are drawn behind the fight and cannot be hit. Decide whether they should be.
- The page keeps the last picks in local storage under `brouhaha`.
