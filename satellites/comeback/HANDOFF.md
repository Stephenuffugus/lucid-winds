# HANDOFF: Comeback, boomerang juggling pinball (comeback)

Updated: 2026-12-31 00:15 ET by Opus 5.6 on branch `comeback-dec29` (last commit: see `git log -1`)

## The game in two lines
Three thumb pads and several boomerangs always in the air: catch, flick, catch, flick, up a long pinball machine. It should feel like juggling: fast, never hovering, and a drop is your own fault.

## Where it stands
- Live version: not live. Nothing here is on main.
- On the branch: the grey box the owner likes, and the painted Van Gogh room drawn over the same game, with one big moment, the third lock.
- The room has now been looked at, upright and sideways, and its seven worst faults are worked on: the ride keeps the boomerang and the moon in the picture the whole way, no number, call or pause button lies over it, the bare canvas is a charcoal village and sky, the score and the status have a line each, points near one spot join into one, the goal line counts the boomerangs in the lock, and the sideways start shows all three sunflowers.
- The rules, the feel and the state hash are what they were.

## This round's goal and what done looks like
A stranger with the sound off understands the third lock: this one is going in, it went in, now there are three. Done = a strip of twelve frames each way round in which every frame can be named.

## Next steps, in order
1. **The owner plays it on his phone.** `?fps=1` shows the frame time there, `?plain=1` the grey box. No more on the look before that.
2. What the builder would fix next, worst first: upright the bare canvas is only a strip at the right edge, so floor 1 shows little of the drawn village there; in the short ride the boomerangs lie over each other at the moon and one can sit half under the line of words; the long ride swings sideways fast at about 0.4 s before it settles behind the boomerang.
3. Only after his yes: the finale (the sky turns, every star a target), then the next moment. Neither is built.

## Decided, and calls still open
- Decided: `sim.js`, `table.js` and `bot.js` are byte for byte what they were. The room only reads them. Keep it so.
- Decided: `?plain=1` is the grey box, unchanged, for comparing.
- Decided: upright the camera is the grey box's own, so rings and pads stay where the thumb learned them. Sideways the room has its own camera, wider and lower: pads are about 110 px apart (51 in the grey box).
- Decided: lamp gold only on what the thumb wants now. So the power line is pale sky and the bumper stars are pale straw. Bits thrown off a bounce take the colour of the thing hit and never a boomerang's own colour, because the mint one was lost in a mint burst.
- Decided: in the menu the sliders and the long rules sit behind one button, "Rules and feel". In the room the lock is called the moon, not the pink pocket.
- Decided: swipes made while the game stands still are dropped; when it goes on, the thumbs are read afresh.
- Decided: where the page cannot start the room (no WebGL, a missing file) the grey box plays on.
- **Open, the owner's call: the name of the mode the third lock opens.** The room shows no name, only "Double points, free drops". Three to pick from: **Full Moon**, **Moonrise**, **Three Moons**. Default until the owner says: no name.

- Decided: during a ride, long or short, the page has the class `ride`. `room/hud.js` hides the numbers, the call and the pause button by it; the opening's own line is the only text.
- Decided: `moment.js` holds the times, `room/ride.js` holds the camera. The camera is fitted so that the boomerang and the moon are both inside the picture from the seat to the hit. Change one of the two and take the strip again.

## Guesses we are betting on
- 2.15 s for the first ride and 0.84 s after that is right. Fails if the owner taps it away every time.
- Floor 1 at a bit over half painted looks like a picture begun. Fails if a stranger thinks it did not load. Upright only the right edge and the upper right corner are bare; sideways it is the whole right side.
- A phone draws it at 60. Fails if `?fps=1` shows more than 17 ms or the step number keeps climbing. The two charcoal pictures are larger than before and take a few MB more of picture memory.

## Checked, and not checked
- Seen, by software drawing on a computer: the long ride in twelve frames upright (412x915) and sideways (915x412), the short ride in eight frames both ways, floors 1, 3 and 5 and a late busy moment both ways, the start, play, the pause and upgrade panels, after a skip, after a whole ride and out of power at 390x844 and 844x390, two boomerangs in the lock, and the grey box start.
- Checked by numbers: `node tests/run.js` 30 of 30; the state hash before and after the third lock the same for a whole ride, a short one and one skipped by a tap; the old build and this one end on the same hash under the same swipes, both ways round, and with `?plain=1`; most 12 draws and 89,407 triangles, as before; score and status do not touch up to 9,999,999,999 at 412, 390 and 360 wide.
- Not checked: a real phone, the frame rate, the sound by ear, a stranger's eyes.

## If the box died mid job
- Safe: everything in this folder is committed. The pictures were scratch and can be taken again.

## Where this session fell short
- No fresh pair of eyes judged the pictures; the builder judged his own.
- The strips were taken before the last small changes to the size and margin of the called line. Those are only in `room/hud.js`.
- An old small oddity stays: the goal can read "Swat the bugs, 0 left" for a moment just before a wave.

---
# Everything a builder needs to know

## His words, take by take
**His words, 29 Dec 2026, on the first take:** "extremely boring. When I said juggling I meant like literally at least three and you're going to have to like catch flick, catch flick. It's going to have to kind of feel like you're juggling and then I really want like a more futuristic better graphics, detailed pinball game and we can have different tables ... all different kinds of themes and styles and art styles." And: "focus on the mechanics and the core skeleton of the game and the physics and everything."

**His words on the second take, same night:** "It's getting there. There's not nearly enough stuff up there. They're literally just going up and straight back down. There's no kind of juggle back and forth, so this is definitely going to take some unique messing around keep going"

**His words on the third take, same night:** "Good start but I need to be able to direct the boomerangs. It seems like they're always on the same flight paths. They need to kind of follow the angle I flick at and track velocity"

**His words on the fourth take, 30 Dec:** "There's no losing. I think the table or game needs to be much larger and we need to figure out a way to elaborate the gameplay loop. There just keeps getting more and more which is fun but what are the objectives here on the table besides not dropping it"

**His words on the fifth take, 30 Dec:** "I ended up stopping after a few minutes I never lost. It's pretty fun. The machine needs to be a lot longer I think with a lot more going on and more diverse game loop but it's pretty good"

**His words on the sixth take, 30 Dec:** "A lot of times if I don't flick it fast enough or if I send it too far to the side it's okay if it goes the other thumb but it hovers sometimes like it just goes out in really slowly hovers. I think that's garbage. It needs to be fast. Like if I screw up like that it needs to bounce back and I can easily drop it. We also could probably have more than just two points of catch. Maybe three at least to start one in the middle and we have to be able to catch and throw on these points just like on real juggling. It's like as you throw you should be able to catch and not necessarily have to tap to catch because you're going to be throwing and the catch will be like where your thumb is releasing the next one."

**His words on the seventh take, 30 Dec:** "It's pretty good. Really forgiving. I haven't lost or gone down at all and that sucks to complain about but we need it to pose a challenge in some way"

**His words on the eighth take, 30 Dec:** "I seem to lose though without dropping it like is it just constantly going down so a little confused". He reached floor 4 of machine 1, top heat 3, 243 sparks. He was right: power drained all the time.

**His words on the ninth take, 30 Dec:** "I just want you to greatly expand. I want the the whole table to be bigger. I want it to be more intricate. I want things to bounce around more. I want to feel like you're playing pinball with it. I know this is just the skeleton so I'm curious what it's going to turn into, but I just want this really fleshed out as much as we can".

**Take ten, the grey box:** real bounce physics, long tables of about 60 parts, four door layouts, the Pinfield floor, slingshots, windmills, locks and multiball. Power never drains by itself (take nine).

## The room and the moment: files
| File | Job |
| --- | --- |
| room/room.js | Builds each floor, draws a frame: `room.draw(t, dt, view)`. Reads the sim, never writes |
| room/paint.js, things.js | The strokes, and the things built of them |
| room/oil.js | The one lamp and the paint shaders |
| room/flow.js | Everything that moves, packed into a few draws |
| room/ride.js | The camera and paint of the third lock |
| room/hud.js | Painted plates, buttons and sliders over the page's own elements |
| room/pace.js, frame-time.js | Fewer pixels when a phone is slow; the `?fps=1` line |
| moment.js | The moment as a clock only. LONG and SHORT hold its times |
| room/art/ | Baked pictures, 5.2 MB. Made by `look/` (`paint.py`, then `charcoal.py`, then `pack.py`) |

On the event `multi` the page calls `lockRide()`: it hashes the state, stops stepping, and starts the clock. `resume()` hashes again and compares; `GAME.proof` holds the last pair. `S.floors` and `S.floor` set how much of the canvas is painted (`share` in room.js); the finale can hang on the same number.

## Run it
Serve this folder and open it. Tests: `node satellites/comeback/tests/run.js`. All 30 must pass after any change to table, sim or bot. `node tests/feel.js` measures how much like pinball it is: bounces a throw, flight times, rarest parts.
**Watch it** plays itself. **Practice** cannot be lost. Four sliders tune feel live: speed, flick power, forgiveness, aim help.

## What is proven, and what is not
- Proven by test: every flight keeps moving (never under 12 m/s in free flight, a weak flick is back in under half a second), nothing sits inside a bumper or gets stuck, a throw leaves exactly along the flicked angle, a harder flick goes farther and leaves faster, three quarters of throws bounce and the top tenth bounce 13 times or more, all three pads get used, every part of every table gets hit in play, exact replay from a seed.
- Proven by test: standing still loses, juggling safely without chasing goals still loses, but slowly (about four minutes for a very accurate bot), every job can be finished, and new, average, good and expert bots rank in that order.
- Proven in a browser at 390x780, headless desktop Chrome: about 60 frames a second, no page errors, and two scripted thumbs caught 41 in 25 seconds with no drops. A real phone's frame rate is not measured.
- **Not proven: that it is fun in a human hand.** No real phone has run it. Bot game lengths (the `bot` lines in the tests) come from made up error rates. Treat them as a comparison tool, not a forecast.

## His verdict on take ten, and what he wants next
**His words, 30 Dec:** "I think this is pretty good and you know one of the big things will be how we flush the game out and add like depth like sometimes when you trigger like special events like multi-boom multirang I don't know like the multi balls. We already kind of have multiple balls going at all times so I don't know what it'll be for this game but we could like follow the last one in and have it like hit the triggers and show like some animations when going into lake challenge modes and stuff which would be cool but that'll come once we're in the code space for the developing."

So the grey box has done its job. Next is depth and show. The "Big moments" section of `DESIGN.md` has the plan. The third lock is built this way; the others are not:
- It is screen work. Stop calling `sim.step()` during the show, play the animation, then carry on. The sim needs no change and replays stay exact. Drop thumb swipes made during the freeze, but keep `cover()` up to date so a thumb already on a pad counts when play resumes.
- The freeze is the whole table, never one boomerang waiting in the air. He called hovering "garbage".
- Triggers already exist as events: `lock` (`n` of `need`), `multi`, `floor`, `live`, `boss`, `stageClear`, `vaultWon`, `rattle`.
- `lock` and `multi` fire in the same step on the third lock, after the boomerang has already gone in. To follow it in, keep the last second or so of `posOf()` for each boomerang and replay that.
- The multiball mode has no final name, and a mode with only double points and free drops is thin when several are always flying. Give each table its own rule for it.

## Files
| File | Job |
| --- | --- |
| table.js | Every number, the parts, the table layouts. Data only |
| sim.js | The whole game. No drawing, sound, clock or browser |
| bot.js | Plays through the same two inputs as a person. Attract mode and balance |
| index.html | The page: swipes, beeps, menu, the freeze, and the grey box drawing (`?plain=1`) |

## The loop, as coded
1. `MACHINES` lists the floors, bottom to top. `enter(i)` brings in a floor: the old one rolls down, the new one slides in, `S.live` is false until it lands, then `setup()` starts it. **Boomerangs are never cleared.** Keep it that way; it is what makes the climb feel like one long machine.
2. Floor kinds (`S.mode`):
   - `doors`: three doors, one job drawn from `JOBS` for each, any two (`doorsNeeded`) clear the floor.
   - `climb`: `S.blocks` slide toward the hands. Throws bounce off them, like a brick breaker. The Sharp edge perk lets one pass through first.
   - `pins`: rack up `pinsNeed` bounces.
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
2. **Out:** state `S` and `drain()` events: catch (with `rattle`), throw, bounce, side, rattle, clash, lock, multi, hit, score, bank, row, cross, portal, spill, grab, haul, key, deliver, job, jobDone, floor, live, floorClear, smash, crash, wave, pop, dent, leak, bird, beam, alarm, vaultWon, boss, bossHit, shot, block, shock, stageClear, feed, lose, fumble, drop, burn, bomb, boom, dodge, defuse, heat, over. Art and sound react to events and never change the sim.
3. **Nothing waits in the air.** This is the rule he cares about most. No flight may be slowed or stretched to make a catch easier. If you need to avoid a pile up, change the pad, not the speed. `choosePad()` does this and may shift a landing by at most 15 percent of the trip home.
4. **The way out belongs to the player.** Angle, distance and speed are the flick's (aim help aside), until something solid is in the way. Only the pad it falls to is chosen, from where it ends up and which way it was drifting.
5. **Two kinds of flight.** Every airborne rang has `r.f`.
   - *Live* (`r.f.live`): `flyStep()` moves `r.q` (x, d, vx, vd) 120 times a second. It flies free for `left` metres, then curls home on a `turn` radius. Every solid reflects it in `bounce()`, which also gives the kick and a few more free metres (`kick`, `carry`). Below `line` and falling, `comeHome()` picks the pad.
   - *Path*: a fixed curve for rails, the vortex, bombs and the last drop. `r.f.next` puts it back into live flight.
   - Draw with `posOf(rang, time)` for both. A landing is known only once `r.f.arrive` is a real number, about 0.6 to 0.9 seconds ahead; the ring and dotted line show it.
   - `predict()` runs the same steps ahead for aim help, the bot and the tests. If you change `flyStep`, it follows.
   - Safety stops: `maxBounce`, `maxAir`, `rattleMax`, `longest`. Past them it ignores solids and comes home. Keep them; without them it can rattle in a corner for a minute.
6. **Speed is the rate you play the sim** (`S.speed`). Drive the band from the same clock. There is no beat grid any more; music follows the player.
7. **No Math.random and no Date in sim.js.**
8. World is metres: x right, y up, d away from the player. In three.js, z = -d.

## Table kit
`TABLES` holds the door layouts, used in turn. `ROOMS` holds one room for each other floor kind. Each is `table(id, name, parts)`, where parts come from small helpers (`bump`, `post`, `sling`, `wall`, `mill`, `mover`, `bank`, `stand`, `gate`, `stars`, `portal`, `vortex`, `lock`, `orbit`, `cross`, `doors`) and `both()` mirrors one to the other side. `base` is on every table except the Shaft. Ids are made for you. Portals pair up in the order listed.

Every door layout needs exactly three doors. Jobs live in `JOBS` and count a device tag, or `loot`, `courier`, `row`, `cross`, `combo`, `multi`. Perks live in `PERKS`.

| kind | What it does |
| --- | --- |
| star, gate, door | Pass through: light, spinner, job door |
| bumper, sling, mill | Solid, and kick hard. `mill` turns at `w0` radians a second |
| mover, target, post, wall | Solid. `mover` slides; `target` drops when hit, `h` makes it stand along a wall |
| ramp | Entered only going away from you. Rides `via`, then flies on from the end |
| vortex, portal, lock | Take it for a moment. `lock` holds three, only ones the player threw, then multiball |

**A layout is ready when** the tests pass, `node tests/shotmap.js 0` shows a different result every few degrees on hard flicks, `node tests/feel.js` shows no part near zero, and you have looked at it on a phone sized screen. Two traps to avoid: a pocket narrower than about a metre between solids, and anything solid below d = 9, where throws need room to cross.

**The twist** is the one rule a table adds. It is not coded yet. Add it as a `twist` object on the table with small hooks called from sim.js (start of step, plan a throw, touch a device), seeded and deterministic. Changing `r.q` during live flight is safe.

## Build order. Do not skip gate 1
1. **Feel on his phone.** Defaults to settle: `speed0`, `launch`, `homeSpeed`, `follow`, `late`, `reach`, the power numbers, and V0 / V1 / VS in index.html, which map thumb speed to power and decide what counts as a swing. Gate: he says it feels like juggling.
2. **Paint, Van Gogh room,** to the full studio bar. Write `LOOK.md` first, one card per table. (Written, with three stills made by the code in `look/`. The owner said yes; the room is in the game and has been looked at on a computer. The phone comes next.)
3. **Table kit proof:** First Contact from data, art and one twist.
4. Rest of Paint, then the other tables in DESIGN.md. Daily challenge. VR.

He asked for more messing around with the feel, so keep experimenting on the grey box. Bring him each version to play before art starts.

**Worth trying next:** flippers the player can trigger; a second small table inside the first, reached by a rail; magnets that swing a throw; parts that change after each job.

## Before it goes on the shelf
Not wired to the portal, and nothing here is on main. Still needed: the `?embed=1` protocol from NEW_SATELLITE_BRIEF.md, manifest and service worker, icons, sunbeams, reduced motion, a card behind the tester key, font licence file for Jost.

## Known gaps
- Aim help runs inside the sim, so the slider value must be saved with a replay.
- The top corner lights are reached mostly by bounces, almost never by a clean throw.
- Half of all bot throws bounce once or not at all, because the bot flicks softly as often as hard. Watch what real players do.
- Balance comes from bots: new about 125 s, average 155 s, good 275 s, expert 360 s, near perfect 400 to 770 s. If he says it is too easy, raise `costDrop` or lower `heatUp`; do not bring the drain back.
- Scores now reach hundreds of millions. Rescale before leaderboards.
- The shaft speeds up when the way ahead is clear. If you add a floor kind, make sure playing well makes it end sooner.
- Bots win the vault every time. Real players may not; watch it.
- One room per floor kind. Each needs more layouts.
- The door layouts share the same parts. They need twists before they feel like different places.
- Art, music and the twist hooks do not exist yet.
