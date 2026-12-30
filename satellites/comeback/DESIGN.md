# Comeback game design

Dec 29, 2026 · @Stephen Furpahs

Comeback is a futuristic pinball game you play by juggling. At least three boomerangs are always in the air, your thumbs go catch, flick, catch, flick, and every flick is a pinball shot. Each table is its own world with its own art style.

The gameplay core runs today as a plain grey box. Get that feeling great first, then dress it.

## The feel

**The test for every decision: does it still feel like juggling?** That means hands always busy, a steady pulse, and a scramble when it goes wrong.

- **Three from the first second.** The game never drops below three while you have spares. Missions raise it to four, then five.
- **One motion.** Swipe up on a side as a boomerang lands. The touch catches it and the swipe throws it.
- **Left, right, left, right.** One boomerang lands per beat and hands alternate, as in real juggling.
- **Mistakes make a scramble, not a stop.** A missed catch pops back up once if you have a rescue left. Drop it for good and another is fed in.

## The controls

| Swipe | What happens | Time in the air |
| --- | --- | --- |
| Short, straight or inward | Crosses to the other hand, stays low on the table | 3 beats |
| Short, outward | Loops back to the same hand | 4 beats |
| Long, straight or inward | Goes deep, then crosses | 5 beats |
| Long, outward | Goes deep, then returns to the same hand | 6 beats |

Long throws buy time and reach the big shots. Short throws keep the pressure on. Choosing between them is the whole game.

The controls forgive a lot. A slightly early press waits with the hand open, and a swipe finished just before the catch still throws on contact. Aim help bends a throw toward the shot the mission wants.

## Why it stays fair

The game books a beat for every landing before the boomerang leaves your hand. Two can never land together. When a bumper knocks one off course, it gets a new beat and enough warning to react.

Real jugglers describe patterns with the same beat counts, so real patterns work here. The game spots them and pays out: Cascade, Fountain, Half shower, High flash, Five up. That is the skill ceiling, and it needs no extra buttons.

## The pinball skeleton

Every table is built from the same six parts. A new table is a new layout, story and look, not new code.

| Part | Job |
| --- | --- |
| Bumpers | Knock a boomerang off its path and change where it lands |
| Targets | One hit each; clear the bank to light the lock |
| Orbits | Fly-through lanes on the outside, the safest points |
| Ramps | Catch a deep throw and ride it back to a set hand; the best way to buy a breath |
| Lock | When lit, swallows two, then fires them back and raises the count |
| Twist | One rule only this table has |

**A run goes like this:** five missions in order, then a finale. Beat the finale and the table starts a faster lap with bigger goals. Boomerang count and speed rise together, and a drop eases both.

**Score** multiplies by how many are in the air, and again for long catch streaks.

## Paint: the first real table

Paint should be the first finished table, because the play makes the art. Boomerangs trail wet paint, bumpers burst color, and each cleared mission finishes part of a painting. In the finale the painting comes alive and you play inside it.

| Room | Medium | Twist | Finale |
| --- | --- | --- | --- |
| Van Gogh | Thick oil | Swirls in the sky carry a throw along their curl | The Starry Night turns, and every star is a target |
| Da Vinci | Silverpoint on toned paper | Shots draw lines, and the lines become ramps | His flying machine finishes drawing itself and takes off |
| Hokusai | Woodblock print | A wave sweeps the table every 16 beats | The Great Wave breaks, and you juggle on top of it |
| Watercolor | Wet wash | Wet areas slow a throw, and colors mix where trails cross | The whole sheet floods with color |

These artists died long ago, so their originals are free to use. Museum photos of the paintings can carry their own terms, so check each source.

Leave out Van Gogh’s ear. It was real self-harm, and it could hurt the game with app stores, schools and parents. Dark humor still fits: portraits that heckle you, or a Mona Lisa who smirks when you drop one.

## More tables

| Table | Look | Twist | Finale |
| --- | --- | --- | --- |
| First Contact | Alien, living metal, light beams | Gravity wells bend throws; beams fire on the beat | Bring down the mothership |
| Grid City | Night city from above, moving traffic | Ramps switch direction every mission | Black out the skyline |
| Reel to Reel | Analog studio, tape and tubes | Every shot records a layer; you play over your own loop | Mix the finished song live |
| Melting Hour | Surreal desert, original art | Time drags in some places and races in others | The clock runs backward |
| Deep Trench | Black water, glowing creatures | You see only what a throw lights up | Wake the giant below |
| Clockwork | Brass gears, steam | The middle of the table turns a notch every 8 beats | Rebuild the machine while it runs |
| Carnival After Dark | Haunted midway | Decoy boomerangs that cast no shadow | Win the rigged game |

## Look

The standard is a modern, detailed, animated pinball machine: layered depth, moving toys, reactive light, camera kicks on big shots. Each table commits fully to one art style. These stay the same on every table so play is never confusing:

1. The boomerang is the brightest thing on screen.
2. Each one keeps its own color and shape from launch to drop.
3. The closing ring and the hand pads read at a glance.
4. The background gets busier only when a mission ends, never in the middle of a catch.

## Sound

The beat is the clock, so sound teaches timing. Each catch plays the next note, streaks add layers, and drops strip them away. Every table gets its own band.

## Build order

1. **Feel.** Tune the grey box on real phones. Done when a new player holds three for 30 seconds within ten minutes, and asks for another go.
2. **Paint, one room.** Van Gogh, finished to the full look standard, with sound.
3. **Table kit.** Prove a second layout needs only data, art and one twist. Build First Contact with it.
4. **The rest of Paint, then more tables.**
5. **Daily challenge and shared scores.**
6. **VR.** Real throws and catches on the same core. Smart glasses after that.

## Still open

- [ ] Best starting speed on a phone. The grey box has sliders for speed, forgiveness and aim help to find it.
- [ ] Is five the right ceiling, or should experts reach seven?
- [ ] The name. Comeback has not been checked against existing games.
