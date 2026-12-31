# Brouhaha handoff

Read `DESIGN.md` for what the game is and which calls are his. This file is how to build on it.

**Where it stands, 31 Dec, after the clean clay run (clay 18 to 30).** Take nine, on branch `brouhaha-dec29`. The owner said her neck showed in her beak, that details need cleaning, and that it is not smooth. The Goose's neck, throat, mouth and wings and Dracula's hands, eyes, brows, coat and cloak were resculpted, a blow now throws a burst of clay, and bodies in a fight move on every frame. Six fighters in the menu: Goose, Medusa, Horseman, Bigfoot, Rasputin and Dracula. **The Goose and Dracula are sculpted clay**: one skin each, pressed with thumb marks, bent by bones. The ring, the lamp, the crowd, the loose clay and every third special are new for all six. **Medusa, the Horseman, Bigfoot and Rasputin still wear the old jointed bodies** and look plainly simpler beside the two. A new player opens on Goose against Dracula. An older save keeps its points, gear and skills but opens once on those two in the clay look (`made` in game.js). Seven others left the menu. Their rules, bodies and specials are all still in the files and still load.

**Local branch `look/brouhaha-rules`, 31 Dec: the rival's power is yours to manage.** Rules, AI, tests, one chip, one coach line and one horn. No fighter, mode or name was added. How it works is under Power in `DESIGN.md`. Merged here, and drawn: see contract 4 for what the body does and for the three still open.

**Same branch, later on 31 Dec: the owner's three asks after playing it.** *A combo runs straight into a special they cannot block* (the link, contract 12, `tests/link.mjs`). *The rival's special can be seen:* their three are badges with the numbers in, on their side of the top row, and the name of what they throw comes up there with the answer beside it the moment the wind up starts. *The ring is wider*, 8 each way instead of 4.6, with a door, tubs and a gong to tell its ends apart. The page also makes its picture lighter half a second after a phone falls behind, not two (`smooth.js`).

**Same branch, 31 Dec, 08:00 to 08:45: smoothness and writing.** Physics, the film's cloth, sill and name cards, the loose clay and every shader are made ready before the first blow, so the opening of a fight and of a third no longer stalls (see Getting ready). Numbers, words and names each keep to one place (see Writing over a fight). The crowd moves in every picture.

**Seen in the last pictures, not mended:** at the start of her lunge the smear (`uSmear` in clay/skin.js, about a fifteenth of a second) most likely is what pulls her tail back into a square block with a flat end. Try the same small share for the tail that the skull has, and look at it in a real fight. Lying flat, her wing is whole but short and knobbly.

**Same branch, 31 Dec, 08:45 to 09:45: her wing and their feet.** The Goose's wing no longer opens at the elbow in a block or a fall. A planted foot of the two clay fighters stays where it is (see Planted feet). **Goose against Dracula is still unfair, 27 to 74.** A search over small numbers was tried, its best set did not hold on fresh fights, and no number was changed (see the table and the lines under it).

**Next: the owner plays Goose against Dracula on a phone and says whether that is the look. Stop there.** After a yes, sculpt the other four one at a time (see The clay pipeline). Do not start Frankenstein's Monster before the owner answers.

**The owner has seen takes one to seven**, said "This is getting really good", then on 30 Dec gave the direction lower down. That section wins over everything older here.

## Run it
Serve this folder and open it. There is no build step.

    node tests/run.mjs 30       rules checks, then the win table. The number is fights per pairing and side. Add a bigger one for a truer table
    node tests/touch.mjs /tmp/look    real touches sideways, held upright, and small, the skill board, a full fight at each. Add an id to be that fighter. SIZE=390x844 runs that one size
    node tests/look.mjs /tmp/look     pictures. Add menu <ids>, fight, new, rig, combos, shows, age, flat, each with <ids> and a <foe>, or bout <id> <foe> for a whole real fight (SIZE=412x915 for it upright. Its first picture can catch the clay bodies just swapped in, before their first frame: a test fault, look from the second one on). Then OPEN them
    node tests/power.mjs fight 24     two scripted players, one who ignores power and one who manages it. off 24 is the bait table, feed is hits until three bars
    node tests/look.mjs /tmp/look third goose dracula    a whole third special as pictures. menu also prints how much the first screen downloads
    node tools/clay/stage.mjs a.jpg 844x390 goose dracula near heavy:30 x8:4    lure:0 and brew:0 show those two. The real fight drawn to a file in a second or two, with no browser. Its words are at the top of the file, among them guard and drop, on:, and spot:x,y, a close view of one place on the floor that does not follow the fighters, which is how to see a foot slide
    node tests/tune.mjs 12 10         nudges health and attack until everyone wins about half, and WRITES the numbers back
    node tests/roster.mjs             writes ROSTER.md from the game data

The two browser tests need Playwright and Chrome. Set `PW` and `CHROME` if yours live somewhere else.

## Proven, and not
- **Proven by test:** each fighter's own chain length, never hit forever, no two fighters share a string, up blocked by any block, immunities hold and fears double, counter and dodge windows, block mashing never counters, every counter with its own result, a repeated counter is worth less, a tap beats a dash across a fair window for every fighter, every named combo comes out and only with its skill, juggles end, the crowd tires, heavies break blocks, a third cannot be stopped, each fighter's rule, all 48 own skills run a full fight, gear theft and return, nobody leaves the ring, same seed gives the same fight.
- **Proven by test, power:** long combos feed and short ones do not, a shove ends a combo and floors them, a special that lands nothing leaves them open, brewing fills a bar in six seconds and each of its answers ends it, only the Horseman, Medusa and Rasputin brew, a rival bites when you stand off and always shows a tell first.
- **Measured, two scripted players, 50 fights a fighter at each level.** Same thumbs, one ignores power, one manages it (short combos and a shove, stands off at three bars, punishes a wasted special). The rival reaches three bars after 4.4 combos when ignored, 6.0 before this run.

  | | Wins, ignores | Wins, manages | Three bars a fight | Thirds eaten a fight |
  | --- | --- | --- | --- | --- |
  | Easy | 98 | 99 | .87 to .29 | .43 to .10 |
  | Fair | 46 | 52 | .77 to .28 | .54 to .18 |
  | Mean | 3 | 3 | .41 to .21 | .33 to .18 |
  | All | 49 | 51 | .68 to .26 | .43 to .15 |

  The rival links his specials too, so Mean is a little harder than it was (8 wins in a hundred before the link, 3 now). On Mean managing saves thirds but not fights: the scripted thumbs hardly win there at all, so a person has to say.
- **Proven in a browser:** every gesture by scripted touch, no page errors, every button 48 px or more, nothing wider than the screen.
- **Measured, Goose against Dracula, sculpted:** 18 to 22 draw calls and 102,000 to 137,000 triangles in the picture tool, loose clay included, and up to 21 calls and 129,000 triangles in their third specials. One reading in the real page gave 65 calls and 95,000 triangles. In the old bodies the same moment took 126 draw calls and 53,728 triangles. One of the two against an old body: 75 to 81 calls. Two old bodies in the new ring: 83 to 122 calls. Dracula's bats peak at 85 to 89.
- **Measured, the first screen's download:** 1,364 KB in 36 files, against 1,062 KB for the files the page loaded before the clay. The two sculpted bodies, 786 KB together (Goose 393,091 bytes and 14,726 triangles, Dracula 392,618 and 15,334), are asked for straight after it, and the running geese and the box of earth (324 KB) and the physics (2.9 MB, 1.1 MB if the host packs it) once the menu has stood still for a moment, or when a fight begins if that is sooner. The old bodies stand in until the clay arrives.
- **Measured on the old bodies:** their thirds peak higher, 286 calls for Whole Front Lawn. The ink look costs about 70% more calls and always uses the old bodies.
- **Not proven: that it feels good in a human hand, or its frame rate on a real phone.** It has only run on a software renderer. **Clay does more work per pixel than ink, so check it first.** If frames run long for half a second the page lowers its own sharpness, then drops shadows (`ease` in view.js, asked for by smooth.js), and stays there for the visit.
- **Not proven: balance between people.** The table below is bots against bots.

Row beats column, percent, 1200 fights a pairing, no gear, both on the Mean AI with every skill, on the wide ring with the link. These are the numbers in the game:

| | Goose | Medusa | Horseman | Bigfoot | Rasputin | Dracula | All |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Goose | . | 62 | 44 | 52 | 62 | 27 | 49 |
| Medusa | 38 | . | 65 | 41 | 61 | 48 | 51 |
| Horseman | 56 | 35 | . | 63 | 44 | 64 | 52 |
| Bigfoot | 48 | 59 | 37 | . | 53 | 51 | 50 |
| Rasputin | 38 | 40 | 56 | 47 | . | 58 | 48 |
| Dracula | 74 | 52 | 36 | 49 | 43 | . | 51 |

**Tried on 31 Dec to bring Goose against Dracula to 42 or better with small numbers only (damage, wind up, reach, power gained), and not kept.** The best set read 42 on the fights it was tuned on and 38 on 1200 fresh ones, and pushed three other pairings past 65:

| | Goose | Medusa | Horseman | Bigfoot | Rasputin | Dracula | All |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Goose | . | 64 | 48 | 51 | 64 | 38 | 53 |
| Medusa | 36 | . | 69 | 38 | 64 | 56 | 53 |
| Horseman | 52 | 31 | . | 57 | 42 | 69 | 50 |
| Bigfoot | 49 | 63 | 43 | . | 56 | 57 | 53 |
| Rasputin | 36 | 36 | 58 | 44 | . | 68 | 48 |
| Dracula | 62 | 44 | 31 | 43 | 32 | . | 42 |

That set, old to new. Goose: attack 17.26 to 17.86, light damage .76 to .85 and power 7 to 9, upper damage .85 to .89, heavy reach 1.15 to 1.2 and power 9 to 10, ender damage 1.6 to 1.7, first wind up 15 to 14, second wind up 18 to 19, third damage 1.95 to 1.83. Dracula: light wind up 6 to 7 and power 7 to 9, upper damage .9 to .94, heavy wind up 4 to 5, first damage 3.5 to 3.92, second 1.35 to 1.27, third 6.4 to 6.78. Medusa: attack 18.14 to 18.9, first 3.4 to 3.2, second 1.2 to 1.13, third 6.4 to 7. Bigfoot: attack 17.3 to 18.5. Horseman: attack 16.39 to 16.8, burn of his combo 330 to 225 ticks. Rasputin: attack 13.66 to 14.1.

What was learned: slowing Dracula's light and heavy by one tick is what helped the Goose most (taking either back cost her 6 or 7 points), but with this set he loses more often to the Horseman and Rasputin too. Half a point of attack either way moved the pairing by a point or two. So numbers shared by all pairings may not be able to mend this one. A guess, not tested: something that counts only between these two, which would be a rule and so the owner's call. **Judge any set on fresh seeds and at least 1200 fights a pairing:** at 400 a pairing moves 4 or 5 points by luck.

Middle fight length 32 seconds, shortest 11, longest 52. Dracula's fights last 32.9 seconds on average and the others 31.9, so his healing does not stall. Gear and Easy or Fair levels have not been measured. After the link and the wide ring all six had life and damage set again with `tests/tune.mjs`.

**Measured, a whole combo with a special on the end** (`tests/bite.mjs`, share of a full life, average over the six rivals): a first adds up to 11 to 17 percent, a second 17 to 23, a third 26 to 41. The worst single case is 78, Bigfoot's longest combo and Whole Front Lawn on Rasputin, for all three bars. Nothing takes a whole life.

**Keep every fighter between 45 and 55 overall, and no single matchup above 75.**

## Files
| File | Job |
| --- | --- |
| sim.js | The whole fight. No drawing, sound, clock or browser |
| fighters.js, cast.js | The roster: numbers, moves, one rule, four own skills each. Data with small hooks. The first four live in fighters.js, Dracula and the rest in cast.js. `ORDER` is who is in the menu and who the rival can be |
| combos.js | Chain length, style, the up hit, the one effect combo and the immunities of every fighter. **Start here to change how someone feels** |
| poses2.js | Up and down poses for every body, and the combo hits |
| skills.js | The skill tree and what each rival level knows |
| gear.js | Equipment. Same hook names as a fighter |
| ai.js | The rival. Sees what a player sees, a little late |
| rigs2.js | Eight newer bodies and `Doll`, the base for a person |
| rigs3.js | The legends: Dracula's body, cloak, age, hat place and poses. The next legend goes here |
| shows.js | The staging of every special, one function each, and `c` for a counter that needs a stage of its own |
| clay/bodies.js | The Goose and Dracula as fighters: takes the same pose numbers as the old bodies and hands them to one skin. Blinks, mouths, squash, dents, age |
| clay/skin.js | One skinned clay body, its shader (boil, dents, smear, grey, age) and the loader. Bump `V` here whenever a file in clay/ changes |
| clay/goose.js, clay/dracula.js | The bones. Read by the game and by the sculpting tool, so clay always fits bone |
| clay/set.js | Ring, table, sawdust, lamp, clay crowd |
| clay/bits.js | Clay lumps, sawdust, cotton wool, feathers, the pressed star. One draw call a kind |
| clay/cinema.js, clay/thirds.js | The film frame every third plays in, and the two films staged for the Goose and Dracula |
| vendor/rapier.js | Physics for the lumps. Carried to the phone once the menu stands, unpacked before the first blow, never needed: without it lumps fall by plain sums (tried on 31 Dec with the file blocked: two fights and four thirds, no page errors; no test in the repo checks it). The same file as in `satellites/keepsies/lib` |
| tools/clay/ | Everything offline: the sculpts, the baker, the picture tools. The game never loads it |
| mat.webp | Grey surface picture (thumb marks, cloth, leather) that `dark()` in rigs.js uses to keep near blacks apart |
| rigs.js | The first four bodies, the base classes, the skin (Tube), dangling parts (Rope), hats and hand items |
| poses.js | Every pose, `BEATS` (which pose a special shows at which tick), and `animOf`, the one place rules time becomes body time |
| view.js | Tent, camera, sparks, thrown things |
| sound.js | Placeholder sounds, synthesised |
| zz.js | ZzFX, a tiny sound maker (MIT). So far only the horn when the rival reaches three bars |
| smooth.js | Decides from frame times when the picture should be a step lighter. Also the figures behind the test line: set `window.BH_METER = true` before game.js in a copy of the page and a corner shows middle frame, slowest in twenty, frames over 25 ms, sharpness and shadows. Nobody else ever sees it |
| tests/link.mjs, tests/bite.mjs, tests/smooth.mjs | Every landed blow into every special against a rival who blocks, dodges and mashes. How much of a life a combo and a special take. Made up frame times into smooth.js |
| tests/touch.mjs at 640x360 | Fails eight lines (31 Dec), every one a gesture begun at the right hand test point (512, 198), just under the practice row. A probe the same day: a tap, a swipe and an up flick at (512, 270) all work, and the failing point is bare canvas, so the browser most likely hands a touch that close to the row's button. Practice only. 844x390 and 412x915 pass every line |
| tests/says.mjs | The words that name the rival's special: every name with every answer, every 20 ms of the badge's leap, at three sizes. Clear at 844x390 and 412x915. **Still fails at 640x360:** the words for a ready third come 1.4 px under the pause button |
| tests/power.mjs | The two scripted players, the bait table and the feeding table |
| game.js, index.html | Menus, thumbs, HUD, the clock |

## Contracts. Breaking one costs a week later
1. **sim.js never learns about drawing.** The view reads the world and `w.ev`. It never writes to it.
2. **No Math.random and no clock in sim.js, fighters.js, gear.js or ai.js.** Use `w.rand()`. Replays, the daily bout and online all rest on this.
3. **In:** `step(world, inputA, inputB)` 60 times a second. An input is `{ press, block, heavy }` and press is light, up, down, medium, back, heavy, s1, s2 or s3. The heavy press is what combos read, the held flag is what charging reads. A heavy press while your own hit is landing is the shove: it ends the combo and floors them.
4. **Out, `w.ev`:** swing, hit, blocked, clean, counter, counterhit, route, launch, splat, slam, thud, swap, fresh, stale, evade, clash, break, dash, back, charge, special, fx, immune, wipe, steal, soak, sip, full, younger, letgo, dry, split, lob, lobhit, lobmiss, revive, bar, dot, bell, ko. New 31 Dec: nearing, reached, spent, lured, eager, wasted, shove, spill. `i` is the one it happens to. **What the look draws for each** (`on`, `sign` and `brews` in view.js, poses `lurew`, `puffed`, `shovew`, `shoves` in poses2.js):

   | Event | When | Drawn |
   | --- | --- | --- |
   | `nearing` | two and a half bars | their 3 fills orange behind the number and beats slowly (`.near`). Yours the same on its bar |
   | `reached` | three bars, a third is ready | unmistakable at arm's length without reading a number: the bar and the third button change shape and wobble, the coach line and the horn are in. On their side the 3 grows from a round badge into a star that beats, and the words Three bars and the name of their third come up beside it. **Not yet: the body and the light** |
   | `spent` {from} | dropped back under 3 or under 2.5 | the bar and button go back. Nothing more |
   | `lured` {n} | they are about to spend special n at you from a stand off. 18, 14 or 10 ticks of warning on Easy, Fair and Mean | full height, one held breath, a small tremble, sawdust at the feet. The Goose lifts her chest, Dracula flings his cloak out with a hand at his mouth. The pose is dropped the moment the special starts |
   | `eager` | they hold three and come at you for it | their star shakes for just under a second (`.eager`). **Not yet:** the body should lean in |
   | `linked` {n} | a special pressed out of a landed blow. `i` is the one doing it | the word Linked over the name, a short bright chime, a camera push and an eighth of a second at half speed. While the window is open the buttons that can be paid for are ringed (`.go`) |
   | `special` {n, name}, theirs | the wind up of their one or two starts | name and answer in their row (`says`), whole from the first frame; the badge with its number leaps beside them and grows away from them, a warning note, a third of a second at half speed. When it is linked it says so instead, because there is no answer left |
   | `wasted` {n} | special n landed nothing, `f.wasted` until they recover | hands on knees, panting, breath puffs and sweat, for all of `f.wasted`. The Goose lets her horn drop on the floor |
   | `shove` | your hold after a landed hit | hands or both wings drawn in to the chest, then straight out, one long shape. The mark is `rig.shoved` |
   | `fx` {fx: 'brew'} | power brewing starts, about six to eight seconds | two strings of warm clay beads (#ffb03a) wind up round the body into the chest while it swells and glows, bigger and brighter as the time runs out |
   | `spill` {why} | brewing ended: heavy, fall, lock, taken, or spent by their own special | the glow goes out and warm lumps burst from the chest onto the floor. Not for spent |
5. **All damage goes through `hurt`, all effects through `addFx`.** That is where the hooks live.
6. **Slow motion is the page running the rules slower.** It never changes a rule.
7. **Knockback is a push that slows down** (`shove`), never a jump in x. Wall hits depend on it.
8. `w.snap` holds the fight during a counter. The counter's own `run` lands on tick `at` and must leave the other fighter in stun, hit, air or down.
9. Distance is in body widths, x to the right. The ring runs from -8 to 8 (`HALF` in sim.js, and the view and the tests read it from there). Nobody can back further than 8 from the other (`APART`): the one who backs away stops, the one who stands still is never dragged. That is the widest picture the camera has to hold.

10. **Rule only hooks** go through `ask` in sim.js: dodge, guarded, guard, rooted, light. The first to answer true wins. Everything else uses `on`.
11. **Shows only draw.** A show may ask for its own framing with `v.want`. The view resets that and every borrowed body field (lift, big, tip2, bare and so on) each frame, so a show never cleans up. Do not turn a body in both its pose and its show: that once put the Vending Machine through the floor.

12. **The link.** A blow of yours that LANDS opens a window of 22 ticks (`T.link`, `f.link`, `linkOpen`). A special pressed in it, or up to 14 ticks before it while the blow is still coming (`T.linkBuf`), belongs to the combo: `w.link` stands until it ends, they stay in the hit they are in, and nothing they do stops it: no block, hop, parry, blur or steady nerve. Getting up from dying is the one thing that does. A blocked blow opens nothing, so a special after it is blocked as ever. A guard broken by a heavy opens it. A special straight after a counter is not a link. It works the same for the rival: how often they use it is `link` in ai.js. A tap that comes after the special was asked for does not wipe it out.

## Dracula, how he works
- `f.mem.youth` in cast.js is his age, 0 starved to 1 fed. `thirst` moves it every 20 ticks: up while the rival bleeds, down slowly otherwise, down fast while he burns. The body reads it in `Count.extras`: hair white to iron grey, back bent to straight, cheeks hollow to full, eyes sunk to bright. His attack follows it, .92 to 1.12.
- He heals only from Bleed on the rival, at most .26 of his health in a fight, half as much again with Seconds.
- A rival who cannot bleed (Horseman, Bigfoot) still gives him .24 of his age each time a Bleed is refused, and no health. Hook `dry` in cast.js, called by `addFx`. Without it his age never moved in those two fights.
- Two answers for whoever faces him: Burn, or end the Bleed (block the up, or put him on the floor and it lets go).
- Book only: black without a speck of colour, long white moustache, beak, brows, pointed ears, long nails. **Never** a collar, a red lining, a medallion, a widow's peak or evening dress.
- Near blacks are `dark()` clays with a cool rim. Check any change with `look.mjs <out> flat`: he has to be told from the Horseman and Rasputin as a plain black shape.

## How a body moves
A pose is about 20 numbers: hips, lean, twist, where each hand and foot is. Every number chases its target on a spring, so any pose can interrupt any other and still flow. Two bone IK bends the elbows and knees. `Tube` wraps skin round the result. Ropes hang off that and trail behind.

**Smooth in the fight, clay in the films.** Since 31 Dec a body in a fight is posed on every frame. Only a third special is still held at about twelve a second (`frame` in view.js). A held hit freezes both and shakes the struck one side to side, and during that freeze a struck body is still driven into its hit pose (`lands`): without the old hold a body met the freeze standing at ease. Script time on this box, no drawing, Goose against Dracula: 0.30 ms a frame before, about 0.4 after, and the worst frames fell from 1.2 to 0.4 to 0.7 ms. No phone has run it.

**Planted feet.** `Clay.plant(p, dt)` in clay/bodies.js. A foot of a sculpted body that carries weight keeps its place on the floor. When the pose wants it more than 13 cm away it is lifted, carried over and put down, one foot at a time; in a wind up it already aims for where the blow will stand. A body that is shoved drags its feet, and that skid cuts a groove (`g.cut`, drawn by `feet` in clay/set.js, gone after four seconds) and kicks up dust. In the air, falling, down, dashing, and in a film or a snapped pose (`r.free`, set in view.js) the feet are loose and follow the pose. The shake of a held hit leans a clay body over its feet, it does not move them. Each planted foot has its own small shadow. Shadows and grooves lie at .046, just above the star's slab: lower, and the middle of the ring hides them. Measured in the real fight, both feet together, sliding under weight in a heavy blow: Goose 81 cm before, 9 after, Dracula 248 and 10. The four old bodies do not do this yet.

**Getting ready.** `warm(w)` in view.js does one small job a picture and remembers it in `did`: ask for every shader at once, build the physics world, then draw one of each loose clay kind, the ring, the stars, the two name cards, the cloth, the sill and the props of the two thirds, all at a hundred thousandth of their size. That is the only sure way to get a program, a shape and its pictures onto the graphics chip without showing them. It runs while the menu stands still (every fifth picture), under the Ready card, in the first 14 ticks of a fight and after a knock out. It skips anybody who is not in this fight.
- **Physics comes in two steps** (clay/bits.js). `bringPhysics()` only carries the file, `physics()` unpacks it, because unpacking 2.9 MB holds the page for a moment. It used to be asked for in the first second of a fight. On the box that never cost a picture over 3 times the middle one, so how much it helps a phone is a guess.
- **Name cards are kept for the pair** (`cardOf` and `only` in clay/cinema.js), about 7 MB of picture each on the graphics chip, and thrown away when the fighter leaves. A rematch cuts nothing again.
- `view.warmed` marks a picture that did such a job. smooth.js is not shown it, so a phone is not judged slow by it.
- **The name card was the big cost**, not the shaders: its relief was blurred again for every stroke. Now everything is drawn first and blurred once.
- **A new effect in a fight or a film needs a line in `warm`** or its first showing will stall.
- **Measured 31 Dec on the box, one visit each with the same seed, slowest picture as times the middle one (the box draws in software, so only the ratio means anything):** opening of the Goose's third 16.6 before, 1.3 after; Dracula's 9.4 and 1.2; the same in a rematch 13.4 and 1.3, 10.0 and 1.4; first five seconds of the first fight 2.8 and 2.1, of the second 1.3 and 2.7 (no picture over 3 in either). The menu's own worst is 4.9, once, while a card is cut. The menu answers a tap no later than before.

**Writing over a fight.** One place for each kind, all in game.js. *Numbers* (`number`): one a fighter, over the head, moved to the nearest spot that is clear of both faces (`faces()` in view.js) and of the other number, and pushed aside if a head swings into it (`makeWay`). *Words* such as Counter or a stolen hat (`word`): one line at the feet of the fighter it is about, one row higher while a name is down there. *Names* of specials, counters and links (`card`): low in the middle. *The rival's* special: at their badges, as before. Do not add a fourth place.

**Tuning feel, in the order that pays:**
1. `k` and `z` in `animOf`. Stiffness is snap, z under 1 is overshoot. Strikes are 1700 and .55, idle is 130 and .58.
2. The windup and strike poses. Push them further apart before adding frames.
3. `stop` on the move in sim.js. That is the freeze on contact and most of the weight.
4. *Wished for by the clay run, not done, because sim.js was not its file:* `stop` of 9 for a light, 11 for a medium and 13 for a heavy. They are 4, 6 and 13 today. The longer hold would let the dent and the star be seen. Rerun the table after.
5. Only then su, ac and rc. Those change balance, so rerun the table.

## The trick
- `trick` in combos.js, `spells` and `normal` in sim.js. The trick fires the moment the keys pressed END with the fighter's string, so it works from a tap or off a dash. A string is always shorter than the chain to leave room for that dash.
- It takes the place of the knockdown. Same combo, one key different, their effect instead.
- `fears` doubles damage over time from that effect. `immune` stops it landing.

## Combos, counters and camera
- **A combo** is one line in combos.js: `seq` (L tap, U up, D down, M swipe in, H hold, B swipe back), a `pose`, and any of launch, push (negative pulls), selfPush, swap, after, knock, fx, hit. `on: 1` lets them keep going. If one `seq` begins another, the short one flows into the long one. The first two are open, `route2` and `route3` open two more each (`ROUTE_SKILL` in sim.js).
- **In the air** the attacker leaps to meet the victim. That is only looks: reach ignores height.
- **A counter** is `counter: { name, line, at, len, run }`, drawn with the poses `cw` (the catch) and `cs` (the answer).
- **Camera shots** are `shoot(kind, who, seconds)` in view.js: orbit, over, face, low, wall. Add new ones there.
- **A tall fighter** sets `tall` on the rig. The ordinary shot rises as he straightens, and his titles sit along the bottom edge (`card(t, s, low)` in game.js) so they never cover his face. `view.under` lowers both fighters in practice, below the row of buttons.
- **Clay** on the old bodies is `clay()` in rigs.js, on the sculpted two it is `clayMat` in clay/skin.js. The hold for films is in `frame`. If a hit ever feels late, look at `fresh` first, then `lands`. How far a head may reach towards the rival is clamped in clay/bodies.js (`gap`), with more room for a low head.
- **A third special** opens the film frame (`Cinema` in clay/cinema.js) by itself for all six: bars of set timber, no buttons, its own lamps, three to five cuts, a clay name card, a curtain back to the fight. Cuts are data in that file. The page runs the rules slower while it plays (contract 6).

## Adding a fighter
1. Write its rule, its two answers, its one string and its effect, its immunities and its counter in DESIGN.md. If the counter leads to the same follow up as someone else's, think again.
2. Add an entry to `cast.js` with hooks for the rule and four own skills: the rule bent, a special changed, the counter changed, the payoff. Add the id to `ORDER`. Add a test for the rule and run the table.
3. Reuse a body or extend `Doll` in `rigs2.js`. A rig needs `pose(p, dt)`, a `head` anchor and a `hand` anchor. Gear then works by itself. Add its hat position to `HAT`.
4. Add its poses. Missing keys fall back to idle, so it moves on day one.
5. Write its three shows in `shows.js`. The top of that file says what a show is given.
6. Run `look.mjs` with rig and shows for its id and look at every picture. Then `tune.mjs`, then `roster.mjs`.

## The clay pipeline: one command makes one fighter
    CLAY_TMP=/tmp/clay node tools/clay/make.mjs goose --size 2048

About 80 seconds. It sculpts `tools/clay/goose.mjs` on the bones in `clay/goose.js`, thins it to about 15,000 triangles, cuts and lays out the skin in Blender (`lay.py`), presses the fine detail into it and writes `clay/goose.bin`, `goose.z.bin` (the same, packed, what a phone takes), `goose-c.webp` (colour) and `goose-n.webp` (thumb marks). It needs node, `blender` on the path (or `BLENDER=`), python3 with PIL and numpy.

    export RIG=<a folder whose node_modules hold gl and @napi-rs/canvas>
    node tools/clay/turn.mjs goose /tmp/a.jpg head      turntable, head or body, add hungry for a starved Dracula
    node tools/clay/sheet.mjs goose /tmp/a.jpg head      the sheet to judge by: eight poses from three sides in four seconds. head, body or hand, then hungry, then pose keys if you want only some
    node tools/clay/scan.mjs dracula /tmp/a.jpg          the numbers. The inside of every wall is painted pink and the body is drawn from 14 sides in eight poses, so a pink pixel is a hole a player could see. Then every part is tested against every other for points pressed deeper than at rest
    node tools/clay/set.mjs      the crowd, the kerb and the sawdust
    node tools/clay/props.mjs    the running geese and the box of earth

**The next fighter, in this order:**
1. `clay/<id>.js`: copy the nearer of the two (`goose.js` for a beast, `dracula.js` for a person). Bone names, `REST` and `bones(P)`. Add it to `BODIES` in clay/skin.js.
2. `tools/clay/<id>.mjs`: the sculpt. Head first, look, then the rest. Big forms, then one thing pressed by a thumb on each of them. Words are in `knead.mjs`: blob, roll, thumb, and so on. Each part says how many triangles it may keep: a face deserves a third of them.
3. Run make.mjs, open the turntable. Its silhouette has to read in flat black.
4. A class in `clay/bodies.js` beside `Goose` and `Count`, and one entry in `BODY` in view.js. Keep `head`, `hand`, `HAT` and every borrowed field in contract 11, or the shows break.
5. Look at it with stage.mjs against the Goose, then its film in clay/thirds.js.

**Rules the clean clay run left behind.** The Goose's neck is one curve, `neckOf(P)` in clay/goose.js, read by the sculpt and by the game, and its top always enters the skull the way the skull stands (`NAPE`). Change it there and nowhere else, then run make.mjs. Walls inside the head are thrown away by the baker unless a part says `swings: true`, for a wing or jaw that turns far enough to show them. A pose may only bend what the weights in `tools/clay/<id>.mjs` allow, so a weight change needs a bake too. Dracula's cloak hangs from the shoulders and is kept behind his back only when he stands (`back` in clay/bodies.js). His low hand rests on the coat, not in it. The sculpted two take a little warm light back from the lit floor (`lamp` in clay/skin.js), or whatever leans over it goes grey. It dims with the lamps, so the films keep their dark.

What went wrong once, so it does not again: parts sculpted as separate lumps need a real overlap or light leaks between them. An eyelid is its own part, swapped, never stretched. A cloak is part of the skin and hangs on its own bones. Tiny islands in the layout cost more download than any picture (`lay.py` now melts them together).

## The owner's direction, 30 Dec, after playing it. This wins over anything older in these files

**31 Dec, after he played it on his phone:** a swipe goes the way the thumb goes, at them to dash and away to hop, whichever side you stand on (`inward()` in game.js; both sides are checked in tests/touch.mjs). The third special is to become a full cinema scene, and holding a rival under three bars is part of the game. His words are in DESIGN.md. Every fighter is to look like professional clay work and move like it, and that comes before any new fighter.
- **Stay close to Contest of Champions.** Stop adding. The hat fight is gone, and so are the crowd meter, the timing ring, the down attack, the aiming stick and the input trail in fights. Take six (`32c9518b`) has them if they are ever wanted.
- **Always sideways**, fight filling the screen, health and power along the top edge, specials down the left edge. Held upright or rotation locked, the page turns itself (`turned`, `spot`, `VW`, `VH` in game.js). Never read `innerWidth` or `clientX` anywhere else.
- **One string per fighter with an UP in it** that sets off their effect: tap, tap, UP, tap. An up is blocked by the same block as anything else. Whether up stays at all is still his call.
- **Immunities that make sense from who the character is** (`NATURE` in combos.js). Shock and Poison were added so there is something to be immune to.
- **Roster, 30 Dec: legends everyone knows, plus the Goose.** She is the one nonsense fighter he keeps. She is for his partner, so she gets the most care of anyone. Medusa, Horseman, Bigfoot and Rasputin stay. Raccoons, Pigeons, Grandma, Mime, Tofu, Vending Machine and Flamingo have left the menu, done 31 Dec. Keep their code: the bodies and specials are worth reusing.
- **Dracula is built.** Still to build, one at a time, Frankenstein's Monster first and only after the owner has played Dracula: Monster (Shock charges him, fears Burn; design from the 1818 book, never the film's flat head and bolts). Mummy (no Bleed or Poison, fears Burn). Monkey King (armor cannot be Cracked). Robin Hood (steals power and buffs). Big Bad Wolf (hits harder as you bleed, blows you to the boards). Baba Yaga (Heal block). Blackbeard (lit beard, no Burn). That makes 13 with the Goose.
- **The wheel is already in** (`WHEEL` in sim.js): Spook > Beast > Trickster > Brute > Brain > Spook. 14% more damage into the one you beat, 10% less into the one that beats you. He is open to five or six. *Done 31 Dec, on his yes:* Medusa and Rasputin are Brain now. On the menu that is Spook 2 (Horseman, Dracula), Beast 2 (Goose, Bigfoot), Brain 2 (Medusa, Rasputin), Trickster and Brute empty. *Proposed* for those still to come, his call: Spook = Horseman, Dracula, Mummy. Beast = Goose, Bigfoot, Wolf. Trickster = Monkey King, Robin Hood. Brute = Monster, Blackbeard. Brain = Medusa, Rasputin, Baba Yaga.
- **Goose toolkit, *proposed*, he wants to work this out himself:** she counters many fighters because she is a thief. Whatever makes you strong, she takes: buffs first, then gear, then power. That beats anyone who builds up (Dracula's healing, Monkey King's armor, a charged Monster). Her price: no immunities, Shock hurts double, Spooks have class advantage, and she has little to steal from fighters who never build anything, such as the Horseman.
- One great fight comes before a bigger roster. The name has to change. He has not said yes to going live, so nothing goes on main.

## Build order. Do not skip gate 1
1. **Feel on his phone.** Real frame rate first, aim for 60. Then `T.parry`, `T.evade`, `T.dashV`, the hold time (160 ms in game.js), swipe length (26 px), and how long a counter holds the fight (`len`, 40 to 52 ticks). **Gate: he says it moves right.**
2. **Dracula, on his phone.** Does it read in one round that he feeds and grows younger, and is he fun on both sides. **Gate: he answers before the next fighter.**
3. **Goose to full art and sound**, one fighter all the way up to the studio bar. **Gate: he says that is the look.** Then the rest.
4. **First story and the board screen**, which is also the Monthly Mess with one page.
5. One fighter at a time. Trickster and Brute are empty on the menu.

If the first or second take does not land, stop and take it to him before a third.

## Before it goes on the shelf
Nothing here is on main and it is not wired to the portal. Still needed: the tester gate, a card, `?embed=1`, manifest, icons and service worker, sunbeams, privacy page, and a proper check that the name is free. **The name has to change:** a Steam game called BrouHaHa came out in November 2026, and there is a phone party game with the name too. The owner has said yes to a new one and has not picked it.

## Known gaps
- **Four of the six are not sculpted yet**, and beside the two that are it shows.
- **Scan, 31 Dec:** pink pixels in eight poses, before and after: Goose 13,413 and 8,805, Dracula 8,752 and 681. The Goose's elbow crease was mended later that day: the wing goes round the shoulder in a block and a fall and never folds shorter than its feathers allow (block 3,871 to 70, down 4,791 to 52). Dracula's is his coat slit when he lies down. Deepest presses: his forearm 13 cm through the cloak behind him in a jab, his nails 9 cm into the hip his hand rests on, her brow 5 cm into her bill.
- Somebody who taps Fight before the menu has stood still for a few seconds gets the getting ready under the Ready card, where there is nothing to control yet. No phone has shown how that feels.
- The hit burst still covers a face for a few pictures, and a low name can touch a fighter who is lying down.
- `crowd()` costs 0.01 ms of script a picture on the box (0.04 a step before).
- The feet of the four old bodies still slide.
- The horn and the bats are still the old flat ones, and Bigfoot's trees are flat shaded.
- In his film the hopping coffin is plain and the painted star has a hard edge in the moonlight.
- Hats and stolen gear fly in an arc drawn by `fly` in view.js. They are not physics bodies yet.
- The loose clay is written here by hand in bits.js, because the particle library that was looked at needs a newer three.js than the one in vendor.
- Bots do not understand the rules. They do not hurry to end a Bleed on themselves or save Burn for Dracula, so people will find him easier to beat than the table says. They do not shove a brewing rival on purpose either.
- The horn for three bars has been measured, not heard. Nobody has tried a bait or a shove with a real thumb.
- Once a third starts there is no answer, by his design. The most you can do is have baited it, blocked, or shoved before it.
- On an upright phone a fighter who hops back or lies down near the edge can slip partly out of frame.
- The rival picks combos at random and does not know matchups. It fights Rasputin the same way it fights the Goose.
- Practice lists your combos but does not draw reach on the floor yet.
- Skills are not explained in a fight. After learning Counter, a first timer needs one guided try.
- Three times 1 beats one time 3 for some fighters. Look at special damage per bar once people have played.
- The page keeps the last picks in local storage under `brouhaha`. A pick that has left the menu becomes the Goose or Dracula.
- No draw call or download figure here comes from a phone.
