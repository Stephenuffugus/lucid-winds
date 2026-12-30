# Comeback handoff: boomerang juggling pinball

**His words, 29 Dec 2026, on the first take:** "extremely boring. When I said juggling I meant like literally at least three and you're going to have to like catch flick, catch flick. It's going to have to kind of feel like you're juggling and then I really want like a more futuristic better graphics, detailed pinball game and we can have different tables ... all different kinds of themes and styles and art styles." And: "focus on the mechanics and the core skeleton of the game and the physics and everything."

So this folder is the **second take: the core only, in a grey box**. He has not judged it yet. Read `DESIGN.md` for the vision and why each rule exists. This file is how to build on it.

## Run it
Serve this folder and open it. Tests: `node satellites/comeback/tests/run.js`. All 10 must pass after any change to table, sim or bot.
**Watch it** plays itself. **No losing** is endless practice. Three sliders tune feel live: speed, forgiveness, aim help.

## What is proven, and what is not
- Proven by test: one landing per beat, hands alternate, three or more always in play, warning before every landing, exact replay from a seed, every device reachable, short straight flicks make a real three ball cascade at about 118 catches a minute.
- Proven in a browser: scripted swipes at 390x780 held a cascade with no drops.
- **Not proven: that it is fun in a human hand.** No real phone has run it. Bot game lengths (290 s new, 672 s average) come from made up error rates. Treat them as a comparison tool, not a forecast.

## Files
| File | Job |
| --- | --- |
| table.js | Every number, the juggling patterns, the table layouts. Data only |
| sim.js | The whole game. No drawing, sound, clock or browser |
| bot.js | Plays through the same two inputs as a person. Attract mode and balance |
| index.html | Grey box screen, swipes, beeps. Throw this away when the real renderer lands |

## Contracts
1. **In:** `press(hand)`, `flick(hand, angle, power)`, `step()`. Touch, keys, bot, VR and replays all use only these. Angle is radians from straight up, right is positive. Power is 0 to 1.
2. **Out:** state `S` and `drain()` events: catch, throw, hit, score, bank, lock, release, mission, trick, feed, fumble, drop, over. Art and sound react to events and never change the sim.
3. **Time is beats.** Even beats belong to the left hand, odd beats to the right. A cross throw is always odd (3, 5), a same hand throw always even (4, 6).
4. **Every flight is booked.** Throws, bounces, ramps, lock releases and feeds all get their landing from `book()`. Never set `arrive` or `beat` by hand. This rule is what keeps juggling possible.
5. **Position is a lookup:** `posOf(rang, time)`, so it draws smoothly at any refresh rate. Control points stay inside the table, so nothing can leave it.
6. **Speed is the rate you play the sim** (`S.speed`). It never moves the beat grid. Drive the band from the same clock.
7. **No Math.random and no Date in sim.js.**
8. World is metres: x right, y up, d away from the player. In three.js, z = -d.

## Table kit
A table is one entry in `TABLES`:

    { id, name, halfWidth, length, hands: [{x}, {x}], reach,
      devices:  [{ id, kind, tag, x, d, pts, ... }],
      missions: [{ id, name, goals: { tag: count }, pts, add }],   // add = extra boomerangs earned
      finale:   { goals, pts, add } }

| kind | Extra fields | Behaviour |
| --- | --- | --- |
| bumper | r | Deflects. A boomerang can bounce twice, then ignores bumpers, ramps and the lock on its way home |
| target | w, bank | One hit. When every target in the bank is down the lock lights and the bank resets |
| gate | w | Fly through, scores every time |
| ramp | w, via (3 points), hand, beats | Entered only going away from you. Rides `via`, then drops to `hand` |
| lock | r, need | Only when lit. Swallows `need`, then releases them and raises the count |

Goals count device tags plus `catch`, `perfect`, `trick`, `bank`, `release`.

**A layout is ready when:** the reach line in the tests shows every device above about 3%, the lock is not on the most natural throw, and the bots still rank new, average, good, expert in that order.

**The twist** is the one rule a table adds. It is not coded yet. Add it as a `twist` object on the table with small hooks called from sim.js (start of step, plan a throw, touch a device), seeded and deterministic. If it changes a path, re-book the landing.

## Build order. Do not skip gate 1
1. **Feel on his phone.** Defaults to settle: `speed0`, `early`, `late`, `farAt`, `outAngle`, `assist`. Then log real catch offsets (`off` on catch events) and tune to those. Gate: he says it feels like juggling.
2. **Paint, Van Gogh room,** to the full studio bar. Write `LOOK.md` first, one card per table.
3. **Table kit proof:** First Contact from data, art and one twist.
4. Rest of Paint, then the other tables in DESIGN.md. Daily challenge. VR.

This is take two. If it does not land, stop and get his direction before building take three.

## Before it goes on the shelf
Not wired to the portal, and nothing here is on main. Still needed: the `?embed=1` protocol from NEW_SATELLITE_BRIEF.md, manifest and service worker, icons, sunbeams, reduced motion, a card behind the tester key, font licence file for Jost.

## Known gaps
- Aim help runs inside the sim, so the slider value must be saved with a replay.
- Ramps are at 4% of raw swipes and lean on aim help. Check they feel earned, not automatic.
- One finger held on a side blocks nothing, but a tap with no swipe leaves a full hand. Watch whether new players get stuck there.
- Art, music and the twist hooks do not exist yet.
