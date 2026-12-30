# Brouhaha handoff

Read `DESIGN.md` for what the game is and which calls are his. This file is how to build on it.

**Where it stands.** Playable from bell to knockout: four fighters, four different skeletons, three specials each, nine pieces of gear, three rival levels, a practice ring, touch, keys and controller. He has seen it only as a private preview. **He has not judged it yet.**

## Run it
Serve this folder and open it. There is no build step.

    node tests/run.mjs          20 rules checks, then the win table (add a number for more fights)
    node tests/touch.mjs /tmp/look    real touches at 412x915, 360x640 and 844x390, a full fight at each
    node tests/look.mjs /tmp/look     73 pictures: the menu and every move of every fighter. Then OPEN them

The two browser tests need Playwright and Chrome. Set `PW` and `CHROME` if yours live somewhere else.

## Proven, and not
- **Proven by test:** five links at most, parry and dodge windows, block mashing never parries, heavies break blocks, a third cannot be stopped, each fighter's rule, gear theft and return, nobody leaves the ring, same seed gives the same fight.
- **Proven in a browser:** every gesture by scripted touch, no page errors, every button 48 px or more, nothing wider than the screen.
- **Measured:** 145 to 165 draw calls and about 55,000 triangles in a fight.
- **Not proven: that it feels good in a human hand, or its frame rate on a real phone.** It has only run on a software renderer. Start there.
- **Not proven: balance between people.** The table below is bots against bots.

Row beats column, percent, 800 fights each, no gear, both on the Mean AI:

| | Rasputin | Goose | Tofu | Raccoons | All |
| --- | --- | --- | --- | --- | --- |
| Rasputin | | 65 | 43 | 48 | 52 |
| Goose | 33 | | 37 | 73 | 48 |
| Tofu | 60 | 64 | | 30 | 51 |
| Raccoons | 54 | 25 | 72 | | 50 |

One piece of gear moves a bare fight from 50 to between 48 (Frying Pan) and 55 (Colander). The pan and the sock are worth more to people than to bots, who rarely parry or dodge on purpose.

Middle fight length 43 seconds, shortest 19, longest 65. **Keep every fighter between 45 and 55 overall, and no single matchup above 75.**

## Files
| File | Job |
| --- | --- |
| sim.js | The whole fight. No drawing, sound, clock or browser |
| fighters.js | The roster: numbers, moves, one rule each. Data with small hooks |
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
3. **In:** `step(world, inputA, inputB)` 60 times a second. An input is `{ press, block, heavy }` and press is light, medium, back, s1, s2 or s3.
4. **Out, `w.ev`:** swing, hit, blocked, parry, evade, clash, break, dash, back, charge, special, fx, immune, wipe, steal, soak, dry, split, lob, lobhit, lobmiss, revive, bar, dot, bell, ko.
5. **All damage goes through `hurt`, all effects through `addFx`.** That is where the hooks live.
6. **Slow motion is the page running the rules slower.** It never changes a rule.
7. Distance is in body widths, x to the right. The ring runs from -4.6 to 4.6.

## How a body moves
A pose is about 20 numbers: hips, lean, twist, where each hand and foot is. Every number chases its target on a spring, so any pose can interrupt any other and still flow. Two bone IK bends the elbows and knees. `Tube` wraps skin round the result. Ropes hang off that and trail behind.

**Tuning feel, in the order that pays:**
1. `k` and `z` in `animOf`. Stiffness is snap, z under 1 is overshoot. Strikes are 1700 and .55, idle is 130 and .58.
2. The windup and strike poses. Push them further apart before adding frames.
3. `stop` on the move in sim.js. That is the freeze on contact and most of the weight.
4. Only then su, ac and rc. Those change balance, so rerun the table.

## Adding a fighter
1. Write its rule and its two answers in DESIGN.md. If you cannot, stop.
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
- Keep the ink outline and the three step light, or the roster stops looking like one game.
- The Tofu must match his own game in `satellites/tofu`: cream block, thick outline, two dot eyes.
- Order: Goose first. She has the clearest silhouette and the longest neck, so she shows every mistake.

## Build order. Do not skip gate 1
1. **Feel on his phone.** Real frame rate first, aim for 60. Then `T.parry`, `T.evade`, `T.dashV`, the hold time (160 ms in game.js) and swipe length (24 px). **Gate: he says it moves right.**
2. **His roster call.** He was shown 30 names and has not chosen. Four are standing in.
3. **Goose to full art and sound**, one fighter all the way up to the studio bar. **Gate: he says that is the look.** Then the other three.
4. **First story and the board screen**, which is also the Monthly Mess with one page.
5. A Brain (the wheel has a hole), then one fighter at a time.

If the first or second take does not land, stop and take it to him before a third.

## Before it goes on the shelf
Nothing here is on main and it is not wired to the portal. Still needed: the tester gate, a card, `?embed=1`, manifest, icons and service worker, sunbeams, privacy page, licence files for Alfa Slab One, Atkinson Hyperlegible and three.js, and a proper check that the name is free. A quick search found no fighting game called Brouhaha. That is not a trademark search.

## Known gaps
- The rival does not know matchups. It fights Rasputin the same way it fights Tofu.
- In a very wide view the crowd ends at the sides.
- Practice shows numbers but does not draw reach on the floor yet.
- Three times 1 beats one time 3 for some fighters. Look at special damage per bar once people have played.
- Loose raccoons are drawn behind the fight and cannot be hit. Decide whether they should be.
- The page keeps the last picks in local storage under `brouhaha`.
