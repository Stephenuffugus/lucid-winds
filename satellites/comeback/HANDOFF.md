# Comeback handoff: boomerang juggling pinball

**His words, 29 Dec 2026, on the first take:** "extremely boring. When I said juggling I meant like literally at least three and you're going to have to like catch flick, catch flick. It's going to have to kind of feel like you're juggling and then I really want like a more futuristic better graphics, detailed pinball game and we can have different tables ... all different kinds of themes and styles and art styles." And: "focus on the mechanics and the core skeleton of the game and the physics and everything."

**His words on the second take, same night:** "It's getting there. There's not nearly enough stuff up there. They're literally just going up and straight back down. There's no kind of juggle back and forth, so this is definitely going to take some unique messing around keep going"

**His words on the third take, same night:** "Good start but I need to be able to direct the boomerangs. It seems like they're always on the same flight paths. They need to kind of follow the angle I flick at and track velocity"

**His words on the fourth take, 30 Dec:** "There's no losing. I think the table or game needs to be much larger and we need to figure out a way to elaborate the gameplay loop. There just keeps getting more and more which is fun but what are the objectives here on the table besides not dropping it"

**His words on the fifth take, 30 Dec:** "I ended up stopping after a few minutes I never lost. It's pretty fun. The machine needs to be a lot longer I think with a lot more going on and more diverse game loop but it's pretty good"

**His words on the sixth take, 30 Dec:** "A lot of times if I don't flick it fast enough or if I send it too far to the side it's okay if it goes the other thumb but it hovers sometimes like it just goes out in really slowly hovers. I think that's garbage. It needs to be fast. Like if I screw up like that it needs to bounce back and I can easily drop it. We also could probably have more than just two points of catch. Maybe three at least to start one in the middle and we have to be able to catch and throw on these points just like on real juggling. It's like as you throw you should be able to catch and not necessarily have to tap to catch because you're going to be throwing and the catch will be like where your thumb is releasing the next one."

**His words on the seventh take, 30 Dec:** "It's pretty good. Really forgiving. I haven't lost or gone down at all and that sucks to complain about but we need it to pose a challenge in some way"

**His words on the eighth take, 30 Dec:** "I seem to lose though without dropping it like is it just constantly going down so a little confused". He reached floor 4 of machine 1, top heat 3, 243 sparks. He was right: power drained all the time.

So this folder is the **ninth take: power never drains by itself. Every loss has a cause, shown on screen as it happens and totalled on the results screen. Still a grey box.** He has not judged it yet. Read `DESIGN.md` for the vision and why each rule exists. This file is how to build on it.

## Run it
Serve this folder and open it. Tests: `node satellites/comeback/tests/run.js`. All 32 must pass after any change to table, sim or bot.
**Watch it** plays itself. **Practice** cannot be lost. Four sliders tune feel live: speed, flick power, forgiveness, aim help.

## What is proven, and what is not
- Proven by test: every flight runs at natural speed (longest about 2.3 s of game time, a weak flick is back in about half a second), straight side throws go to another pad, all three pads get used about equally, a throw leaves exactly along the flicked angle, a harder flick goes farther and leaves faster, exact replay from a seed, every device reachable.
- Proven by test: standing still loses, juggling safely without chasing goals still loses, but slowly (about five minutes for a very accurate bot), every job can be finished, and new, average, good and expert bots rank in that order.
- Proven in a browser at 390x780: two scripted thumbs that never lifted made 30 catches with no drops, and a thumb still raised from a throw caught the next one.
- **Not proven: that it is fun in a human hand.** No real phone has run it. Bot game lengths (the `bot` lines in the tests) come from made up error rates. Treat them as a comparison tool, not a forecast.

## Files
| File | Job |
| --- | --- |
| table.js | Every number, the juggling patterns, the table layouts. Data only |
| sim.js | The whole game. No drawing, sound, clock or browser |
| bot.js | Plays through the same two inputs as a person. Attract mode and balance |
| index.html | Grey box screen, swipes, beeps. Throw this away when the real renderer lands |

## The loop, as coded
1. `MACHINES` lists the floors, bottom to top. `enter(i)` brings in a floor: the old one rolls down, the new one slides in, `S.live` is false until it lands, then `setup()` starts it. **Boomerangs are never cleared.** Keep it that way; it is what makes the climb feel like one long machine.
2. Floor kinds (`S.mode`):
   - `doors`: three doors, one job drawn from `JOBS` for each, any two (`doorsNeeded`) clear the floor.
   - `climb`: `S.blocks` slide toward the hands. A throw breaks `smash` blocks, then bounces home.
   - `swarm`: `S.bugs` in waves. drone, weaver, dart, brute. A boomerang goes straight through them.
   - `vault`: bring home `vaultNeed` sparks in `vaultTime`. `S.beam` empties any boomerang that crosses it while lit. Winning gives a perk. Too slow costs power, then you move on.
   - `core`: the boss. Damage is 1 + `r.charge` + perk. Its shots can be blocked. From machine two it also sends bugs.
3. Hits `spill()` loot, `gather()` picks it up in flight (`r.bag`), and only `catchIt()` makes it count.
4. After a vault or a core, `S.phase` is `choose` and the sim waits for `choose(i)`.
5. `S.power` is the only life. It has no passive drain, by his request; do not add one. Every cost goes through `lose(why, n, at)`, which tallies `S.lost[why]` and emits `lose`. Never lower power any other way. A missed catch costs nothing (`costFumble` 0): it hops once, for `hopTime`, and only a real drop costs. All costs and gains are at the top of table.js. At 0, `S.over`.
6. `objective()` returns the current goal as text and numbers. Any screen can show it as is.

To add a floor kind: a room in `ROOMS`, a line in `setup()`, its movement in `moveModes()`, its hits in `fight()`, its text in `objective()`, then put its name in `MACHINES`. The tests check that it can be cleared once you add it to the list there.

`wants(device)` says what the player should aim at right now. The screen lights exactly those. Real art must keep that: if a player cannot tell what to hit, the loop is broken.

## Where the challenge comes from
- **Heat** (`S.heat`, `setHeat`, `cool`): climbs one every `heatUp` real seconds above `heatAt` of full power, every `heatSlow` below it. A drop or bomb below `heatEase` takes one away. Each point adds speed and trims what sparks give back; every third adds a boomerang. Score is multiplied by 1 + heat. This is the only clock and the difficulty curve. Tune heat before touching anything else.
- **Bombs** (`bomb()`, `r.bomb`): in `S.rangs` but never counted, caught or crossed. Only a thumb on the pad at the moment it lands sets it off; the follow through does not. A boomerang can blow it up in the air. A renderer must mark the pad early and unmistakably.
- **Burning** (`hold`, `H.fuse`): a held boomerang leaves the hand after `hold` seconds of game time and has to be saved on the bounce.
- Keep catching generous. Do not make the game harder by shrinking the catch.

## Contracts
1. **In:** `cover(pad, on)`, `flick(pad, angle, power, curve)`, `choose(i)`, `step()`. Pads are 0, 1, 2 from the left. **There is no catch input.** A covered pad catches. Angle is radians from straight up, right is positive. Power is 0 to 1 from flick speed. Curve is -1 to 1 from a bent swipe.
   The page does the thumb reading: left and right position picks the pad, from anywhere in the lower part of the screen, and a flick is found in the movement itself without a lift. `un()` turns screen direction into table angle. Any new renderer or VR build must keep both.
2. **Out:** state `S` and `drain()` events: catch, throw, hit, score, bank, row, cross, ricochet, portal, spill, grab, haul, key, deliver, job, jobDone, floor, live, floorClear, smash, crash, wave, pop, dent, leak, bird, beam, alarm, vaultWon, boss, bossHit, shot, block, shock, stageClear, feed, lose, fumble, drop, burn, bomb, boom, dodge, defuse, heat, over. Art and sound react to events and never change the sim.
3. **Nothing waits in the air.** This is the rule he cares about most. No flight may be slowed or stretched to make a catch easier. If you need to avoid a pile up, change the pad, not the speed. `choosePad()` does this and may shift a landing by at most 15 percent of the trip home.
4. **The way out belongs to the player.** Angle, distance and speed are never changed. Only the pad it falls to is chosen, from where the throw ends up and which way it was drifting. Anything that lets go of a boomerang mid table ends with `release()`.
5. **Position is a lookup:** `posOf(rang, time)`, so it draws smoothly at any refresh rate. Control points stay inside the table, so nothing can leave it.
6. **Speed is the rate you play the sim** (`S.speed`). Drive the band from the same clock. There is no beat grid any more; music follows the player.
7. **No Math.random and no Date in sim.js.**
8. World is metres: x right, y up, d away from the player. In three.js, z = -d.

## Table kit
`TABLES` holds the door layouts, used in turn. `ROOMS` holds one room for each other floor kind, made by `room()` from the same parts. Each is made by `build(id, name, layout)` from a short list of positions. A finished table is:

    { id, name, halfWidth, length, hands: [{x}, {x}], reach, boss: { d, r, sway }, devices: [{ id, kind, tag, x, d, pts, ... }] }

Every door layout needs exactly three `door` devices with n = 0, 1, 2. Jobs live in `JOBS` and count a device tag, or `loot`, `courier`, `row`, `cross`. Perks live in `PERKS`.

Passes through, path unchanged (put these low, where throws cross):

| kind | Extra fields | Behaviour |
| --- | --- | --- |
| star | r | Rollover light. All lit spills sparks and resets the row |
| gate | w | Spinner. Scores every pass |
| mover | w, range, period | Slides side to side, scores when hit |
| target | w, bank | One hit. A cleared bank spills sparks, then resets |
| door | n, r | Starts its job. Takes the key in the courier job |

Takes over the flight (put these high). One of these per flight, then it heads home:

| kind | Extra fields | Behaviour |
| --- | --- | --- |
| bumper | r | Starts a ricochet of 2 to 4 hops between bumpers and rubbers, favouring side to side |
| rubber | r | Wall pad. Only ricochets reach it |
| ramp | w, via (3 points), hand, beats | Entered only going away from you. Rides `via` over the top to `hand` |
| vortex | r | One and a quarter turns, then flings it out |
| portal | r, to | Comes out of the device named in `to` |

**A layout is ready when:** `node tests/shotmap.js` shows soft flicks staying low and hard flicks giving a different shot every few degrees, every device a mission needs is reachable (portals and rails sit at 1 to 2% raw and lean on aim help), and the bots still rank new, average, good, expert in that order.

**The twist** is the one rule a table adds. It is not coded yet. Add it as a `twist` object on the table with small hooks called from sim.js (start of step, plan a throw, touch a device), seeded and deterministic. If it changes a path, re-book the landing.

## Build order. Do not skip gate 1
1. **Feel on his phone.** Defaults to settle: `speed0`, `launch`, `homeSpeed`, `follow`, `late`, `reach`, the power numbers, and V0 / V1 / VS in index.html, which map thumb speed to power and decide what counts as a swing. Gate: he says it feels like juggling.
2. **Paint, Van Gogh room,** to the full studio bar. Write `LOOK.md` first, one card per table.
3. **Table kit proof:** First Contact from data, art and one twist.
4. Rest of Paint, then the other tables in DESIGN.md. Daily challenge. VR.

He asked for more messing around with the feel, so keep experimenting on the grey box. Bring him each version to play before art starts.

**Worth trying next if it still feels thin:** boomerangs that bump each other when they cross; a middle pair of flippers that swat low ones back up; a fourth and fifth boomerang arriving sooner.

## Before it goes on the shelf
Not wired to the portal, and nothing here is on main. Still needed: the `?embed=1` protocol from NEW_SATELLITE_BRIEF.md, manifest and service worker, icons, sunbeams, reduced motion, a card behind the tester key, font licence file for Jost.

## Known gaps
- Aim help runs inside the sim, so the slider value must be saved with a replay.
- Some back bumpers are reached almost only by ricochets.
- Balance comes from bots: new about 155 s, average 260 s, good 325 s, expert 465 s, near perfect 240 to 850 s. These are longer than take eight because the hidden drain is gone. If he says it is too easy, raise `costDrop` or lower `heatUp`; do not bring the drain back.
- The shaft speeds up when the way ahead is clear. If you add a floor kind, make sure playing well makes it end sooner.
- Bots win the vault every time. Real players may not; watch it.
- One room per floor kind. Each needs more layouts.
- The door layouts share the same parts. They need twists before they feel like different places.
- Art, music and the twist hooks do not exist yet.
