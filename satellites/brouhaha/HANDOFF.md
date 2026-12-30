# Brouhaha handoff

Read `DESIGN.md` for what the game is and which calls are his. This file is how to build on it.

**Where it stands.** Take five. Playable from bell to knockout: twelve fighters, twelve bodies, 36 staged specials, 72 named combos, an up and a down attack each, 12 counters, 48 own skills, launches, wall hits, a crowd, a skill tree, nine pieces of gear, a practice ring, clay and ink looks. Touch, keys and controller.

**He has seen take one** and asked for: specials on the left, swipe left to hop and right to dash, tap beats dash, hold left to block, a skill tree with the counter first, more variety than parry and attack, camera work on counters, a look at how Tekken and Street Fighter do it, and claymation. All of that went into take two. **He said "This is getting really good"** and asked for a large roster, diverse combos and specials, animated specials, and skills that relate to the character. That was take three. He then asked for power bars you can watch fill, a stick for up and down attacks that a block still stops, combos that are not the same on everyone, and a proper character plan before any new fighter. The first three were take four. **He said "This is so fun!" and that he is loving it, with a lot of tweaking still to do.** Take five adds the combo grammar and the beat, and proposes leveling, books, bonds, areas and a 55 fighter roster in `GAMEPLAN.md`. **The plan is out for review with Astra (`ASTRA_REVIEW.md`). Wait for that and for his decision.** **He has not judged take five yet. Do not build new fighters: he is choosing concepts in `CHARACTERS.md`.**

## Run it
Serve this folder and open it. There is no build step.

    node tests/run.mjs 30       43 rules checks, then the win table. The number is fights per pairing and side. Add a bigger one for a truer table
    node tests/touch.mjs /tmp/look    real touches at 412x915, 360x640 and 844x390, the skill board, a full fight at each
    node tests/hat.mjs /tmp/look      the first fight as a brand new player meets it, on three screens. About seven minutes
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

Row beats column, percent, 80 fights each, no gear, both on the Mean AI with every skill:

| | Raspu | Goose | Tofu | Racco | Pigeo | Medus | Grand | Horse | Bigfo | Mime | Vendi | Flami | All |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Rasputin |  | 59 | 38 | 58 | 36 | 65 | 30 | 50 | 60 | 51 | 49 | 58 | 50 |
| Goose | 44 |  | 35 | 71 | 54 | 40 | 59 | 44 | 48 | 70 | 46 | 40 | 50 |
| Tofu | 51 | 54 |  | 35 | 60 | 55 | 69 | 44 | 54 | 45 | 48 | 43 | 51 |
| Raccoons | 54 | 29 | 64 |  | 60 | 53 | 49 | 59 | 45 | 49 | 70 | 41 | 52 |
| Pigeons | 68 | 45 | 38 | 51 |  | 59 | 48 | 61 | 68 | 55 | 35 | 43 | 52 |
| Medusa | 49 | 59 | 50 | 44 | 54 |  | 31 | 59 | 65 | 39 | 38 | 60 | 50 |
| Grandma | 60 | 40 | 35 | 59 | 50 | 68 |  | 58 | 48 | 55 | 35 | 54 | 51 |
| Horseman | 45 | 63 | 45 | 45 | 43 | 38 | 30 |  | 55 | 53 | 51 | 65 | 48 |
| Bigfoot | 46 | 45 | 56 | 59 | 38 | 34 | 54 | 44 |  | 65 | 58 | 44 | 49 |
| Mime | 45 | 33 | 56 | 50 | 45 | 64 | 40 | 59 | 28 |  | 64 | 35 | 47 |
| Vending | 48 | 63 | 54 | 34 | 69 | 55 | 60 | 49 | 56 | 23 |  | 53 | 51 |
| Flamingo | 36 | 54 | 44 | 63 | 60 | 38 | 34 | 40 | 44 | 64 | 51 |  | 48 |

Middle fight length 43 seconds, shortest 12, longest 94. Gear and Easy or Fair levels have not been measured.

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

## The beat
- `onBeat`, `beat` and `SLACK` in sim.js. After a hit the world holds (`w.stop`), then the window opens around `beat(f)` ticks later, 3 either side: 4 for flurry fighters, 5 for most, 7 for three link fighters. The hold counts as early.
- Only the first press after each hit is judged (`f.judged`). `link` scores it. `tight` and `loose` are the events, `route` carries `perfect`.
- **The page judges when the thumb lands**, not when it lifts, and passes it as `tag` with the press. Lose that and every tap reads late.
- Rivals hit the beat by level: 8, 30, 55 and 80 percent (`tight` in ai.js).
- Clean links are +3% damage each up to five, no extra power. Perfect adds no damage: +8 crowd and the chord. Cut on 30 Dec after Astra's review, so timing is style and a small edge, never the price of entry. Still guesses. Tune them by feel on a real phone.
- `notes` in sound.js plays the scale. Each fighter has a home note. The Mime is silent on purpose.
- The last key grammar is in the header of combos.js, and run.mjs fails a combo that breaks it.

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

## The hat fight: what a new player sees first
Goose against a Vending Machine in a Party Hat. Opens by itself on a first visit, or from the gold button on the menu. `bout`, `boutTick`, `boutEvents` and `TIP` in game.js.
- Five hits in a row and she steals the hat. It flies across (`fly` in view.js) and brings a bar of power (`taken` in gear.js: 100 off the victim, 100 to the thief).
- The machine waits for that, or 40 seconds. About four seconds later it rocks, then falls on her. That one cannot be blocked.
- Then Rematch, Swap sides, or **Tell Stephen how it went**, which opens the phone's share sheet with test notes. Nothing is sent by the page itself.
- The rival is soft here on purpose: 80% health, 70% attack, lowest AI. A scripted beginner who only taps steals the hat in about 2 seconds of contact and wins in about 40.
- The timing ring fades as a player lands clean links. Pause has Ring off, fades or always.
- **What to learn from five people:** did they notice the hat move, did they laugh when it fell, and did they press Rematch without being asked.

## Decided 30 Dec
- **Hold at twelve fighters until one fight is great.** No new characters, no collecting, no areas yet.
- A new name. A public test on his site for about five people.
- Taken from Astra's review: smaller timing bonus, a ring that fades, a real reward for stealing gear. Leaning, not decided: one assist per fight, signature on the second copy or by mastering the fighter's trick, bonds whole at one star.

## Build order. Do not skip gate 1
1. **Feel on his phone.** Real frame rate first, aim for 60. Then `T.parry`, `T.evade`, `T.dashV`, the hold time (160 ms in game.js), swipe length (26 px), and how long a counter holds the fight (`len`, 40 to 52 ticks). **Gate: he says it moves right.**
2. **His roster call.** Twelve are in. He has not said which are favourites or cuts.
3. **Goose to full art and sound**, one fighter all the way up to the studio bar. **Gate: he says that is the look.** Then the rest.
4. **First story and the board screen**, which is also the Monthly Mess with one page.
5. One fighter at a time. Trickster, Brute and Brain are thinnest.

If the first or second take does not land, stop and take it to him before a third.

## Before it goes on the shelf
Nothing here is on main and it is not wired to the portal. Still needed: the tester gate, a card, `?embed=1`, manifest, icons and service worker, sunbeams, privacy page, and a proper check that the name is free. **The name has to change:** a Steam game called BrouHaHa came out in November 2026, and there is a phone party game with the name too. Stephen has said yes to a new one and has not picked it.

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
