# Comeback game design

Dec 29, 2026 · @Stephen Furpahs

Comeback is a futuristic pinball game you play by juggling. At least three boomerangs are always in the air, your thumbs go catch, flick, catch, flick, and every flick is a pinball shot. Each table is its own world with its own art style.

The gameplay core runs today as a plain grey box. Get that feeling great first, then dress it.

## The point of the game

**Climb the machine, fetching as you go, before your power runs out.** A machine is a tower of seven to nine floors, each a full 32 metre table. Clear a floor and the whole machine rolls down past you to the next one. The juggling never stops, even while you climb.

**Every minute or less, a new kind of floor.** Each one asks for a different skill.

| Floor | What happens | How you clear it |
| --- | --- | --- |
| Doors | Three doors, each hiding a job | Finish any two |
| The Shaft | Rows of blocks slide down at your hands, and throws bounce between them | Smash through all of them |
| The Pinfield | A wall to wall field of pegs, bumpers and windmills | Rack up 240 bounces |
| The Nest | Bugs fly at you in waves: straight, weaving, fast and tough | Swat every wave |
| The Vault | A room full of sparks, a sweeping beam and an alarm clock | Bring enough home in time and win an upgrade; too slow costs a lot of power |
| The Crown | The core, which slides around behind two windmills and shoots at your hands | Break it |

A golden bird crosses the table every so often. Hit it for a shower of sparks.

**Every few seconds: fetch.** Hits knock sparks loose. Fly through a spark and the boomerang carries it, up to three at once. It only counts when you catch the boomerang. Drop it and the sparks are gone. Caught sparks refill your power and charge your next throw.

**On a door floor, jobs.** Hit a door to start its job; everything the job needs lights up.

| Job | What you do |
| --- | --- |
| Bring home sparks | Break things, collect, catch |
| Carry the key | Fly to the key, catch it, then hit the right door with that same boomerang |
| Knock down targets | Accurate throws, or lucky rattles |
| Rattle the bumpers | Hard throws up the middle |
| Bounce off the slingshots | Wide throws at the angled kickers |
| Get batted by the windmills | Time a throw into a turning bat |
| Get 6 bounces in one throw | Send it deep and let it rattle |
| Lock three for multiball | Reach the pink pocket at the top, three times |
| Ride the rails | Aim at a rail entrance |
| Light a whole row | Five lights, each one aimed |
| Cross them in the air | Time two throws to pass each other |

**At the top, the core.** Hit its shots in the air to block them. Plain hits chip it. Throws charged with sparks do up to four times the damage, so you fetch under fire, then strike. From the second machine on, it sends bugs too.

**Every run, build and go higher.** Cleaning out a vault or breaking a core lets you pick one of three upgrades, such as a spark magnet, softer gloves, or a sharper edge that smashes more blocks. The next machine stacks its floors in a new order, and runs faster.

**You lose when power hits zero.** It never drains by itself. Drops cost the most; bombs, blocks, bugs, core shots and the vault alarm also hurt, and the screen names the cost each time. A missed catch is free if you save it on its one quick bounce. Bringing sparks home and clearing floors fills it back up. Every floor cleared adds a boomerang, up to seven. Playing safe only delays the end, because heat keeps climbing. The results screen lists what cost you the most. Practice mode turns losing off.

## The feel

**The test for every decision: does it still feel like juggling?** That means hands always busy, a steady pulse, and a scramble when it goes wrong.

- **Three from the first second.** A dropped one is always replaced. Every floor cleared adds one more, up to seven.
- **One motion.** There is no catch button. A thumb on a pad catches whatever lands there, and the end of one throw is already the next catch.
- **Three pads, two thumbs.** There is always one more place to catch than you have thumbs, so you are always sliding to the next landing.
- **Mistakes make a scramble, not a stop.** A missed catch pops back up once. Miss it again and it is gone, along with what it carried.

## The controls

**The throw is the flick.** The boomerang leaves along the line your thumb draws, at the speed your thumb was moving.

| Your flick | What it does |
| --- | --- |
| Angle | Sets the launch direction, matched to what you see on screen |
| Speed | Sets how fast it leaves and how far it goes, from a soft toss to the back wall |
| Curve | A bent swipe bends the flight |
| Aimed at a side wall | Bounces off it like a pinball, as does everything else solid |

**Throw into the catch.** Your thumbs never have to lift. Flick up, and wherever your thumb finishes, left, middle or right, it is ready for whatever lands on that pad. Lift off instead and the pad you left keeps catching for about a quarter second. A pad holds one at a time, so if you have not thrown yet, the next one is gone.

**Nothing hovers.** Every flight runs at its own natural speed and never slows down to help you. A soft flick flops out and comes straight back in about half a second. A wild sideways one rattles off the wall. Hard throws go deep and buy you time.

**It falls where it should.** The boomerang curls toward the middle and drops to the pad beneath it. A straight throw from the side usually crosses to another pad, so throws keep moving around.

A missed catch gets one low, quick hop to another pad. Aim help is tiny, about 3 degrees at most.

## Where the challenge comes from

Catching is easy on purpose. The challenge is everything around it.

- **Heat: the game rises to meet you.** Heat goes up one about every 10 seconds, or every 26 when you are below half power. Each point makes everything faster and sparks heal a little less, and every third one adds a boomerang. Heat also multiplies your score, so playing hot is how you win big. Struggle, and it eases off one.
- **Bombs: the one you must not catch.** A bomb joins the pattern and a red X marks where it will land. Slide or lift off that pad and it fizzles. Be there and it blows up. You can also hit it in the air.
- **Hot hands: you cannot hold on.** A boomerang burns out of your hand after about a second. A ring around the pad shows the time left.

Even a near perfect simulated player loses, usually after 6 to 13 minutes. The question is never whether you lose, only how far up you got.

## Why it stays fair

The game tries not to drop two on the same pad at once. If one is already about to land, the next one falls to a neighbor instead. It does that by choosing the pad, or shifting the landing by a few percent, never by holding a boomerang in the air. Some pile-ups still happen, and they should.

## The pinball skeleton

**Everything solid really bounces.** A throw flies straight, hits whatever is in the way, and reflects off it at the true angle. Bumpers, slingshots and windmills kick it onward, so one good throw can rattle ten or twenty times before it curls home. Two boomerangs that meet in the air knock each other away.

**Rattles pay.** Bounces add up during a throw and pay out only when you catch it, and long ones pay far more. Six in one throw also shakes loose extra sparks. After 16 bounces in one run, or about four seconds, it stops hitting things and comes straight home, so nothing gets stuck.

**Multiball.** The pink pocket at the top locks a boomerang you threw. Lock three and they all burst out together: double points and free drops for 16 seconds.

The table has two zones. The **low zone** is open, so throws can cross and you can read every landing. The **high zone** is packed. Soft flicks keep you juggling low. Hard flicks send one up into the machine.

Every table is built from the same parts, so a new table is a new layout, story and look.

| Part | Zone | Job |
| --- | --- | --- |
| Lights | Low and top | Light all five in a row and sparks spill out |
| Spinners | Low | Score on every pass |
| Slingshots | Middle | Angled kickers over the outer pads, with a lane outside each |
| Windmills | Middle and high | Turning bats that swat a boomerang away |
| Shuttle | Middle | A sliding bat; drops a spark when hit |
| Target banks | Middle | Solid until hit. Clear one for a burst of sparks |
| Wall targets | High | Stand along the side walls, hit by banking a throw |
| Three doors | Middle | Start a job, take the key |
| Bumpers | High | Kick hard, in clusters |
| Pegs and short walls | High | Small bounces that make every path different |
| Rails | High | Carry a boomerang over the top and let it go, still moving |
| Vortex | High | Spins one around, then flings it out |
| Portals | High | In one side, out the other, at the same speed |
| Lock pocket | Top | Three locks start multiball |
| The core | Top | The boss of the stage |
| Twist | Any | One rule only this table has |

Each floor is 13.2 by 32 metres, so a full machine is 224 to 288 metres tall. The grey box has four door layouts (Workshop, Crossroads, Gauntlet and Pinwheel), each with about 60 parts, and one room for each other kind of floor.

**Score** multiplies by how many are in the air, and again for long catch streaks.

## Big moments

**When a special event triggers, the camera follows the boomerang that set it off.** It rides the last one in, hits the trigger with it, and a short animation opens the challenge mode. None of this is in the grey box yet; it gets built with the real graphics.

Most pinball games can pause for a show because one ball is held. Here several are always in the air, so a proposed way to do it:

1. The whole table freezes, every boomerang included. Nothing drifts or lands while you are not looking.
2. The camera chases the last one into the trigger, and the table comes alive around it.
3. The camera swings back, the landing rings light up, and a quick count gives your thumbs time to get set.
4. Play resumes from exactly where it froze.

Keep it to about two seconds, shorter after the first time in a run, and let a tap skip it.

| Moment | What the camera could follow | What it opens |
| --- | --- | --- |
| Third lock | The last one into the pink pocket | The multiball mode, name to be decided. Multirang is one idea |
| Vault | The boomerang that opens the vault door | The timed spark grab |
| Core wakes | One flying up past the core as it opens its eye | The boss fight |
| Core breaks | The hit that finishes it, in slow motion | The climb to the next machine |
| Huge rattle | The one still bouncing, with no freeze | Nothing. It is just a show |

## Paint: the first real table

Paint should be the first finished table, because the play makes the art. Boomerangs trail wet paint, bumpers burst color, and each cleared mission finishes part of a painting. In the finale the painting comes alive and you play inside it.

The loop dresses up naturally here. Sparks become drops of pigment, each floor you climb finishes another part of the picture, and the core is the painting itself waking up. Every themed table should answer the same three questions: what am I fetching, what am I finishing, and what wakes up at the end?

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

You are the drummer. Flights no longer wait for a beat, so the band follows your juggling: the faster you go, the faster it plays. Each catch plays the next note, streaks add layers, and drops strip them away. Every table gets its own band.

## Build order

1. **Feel.** Tune the grey box on real phones. Done when a new player holds three for 30 seconds within ten minutes, and asks for another go.
2. **Paint, one room.** Van Gogh, finished to the full look standard, with sound.
3. **Table kit.** Prove a second layout needs only data, art and one twist. Build First Contact with it.
4. **The rest of Paint, then more tables.**
5. **Daily challenge and shared scores.**
6. **VR.** Real throws and catches on the same core. Smart glasses after that.

## Still open

- [ ] Best starting speed on a phone. The grey box has sliders for speed, forgiveness and aim help to find it.
- [ ] How long should a good run last? Simulated players last from about 2 minutes to about 6.
- [ ] The name. Comeback has not been checked against existing games.
