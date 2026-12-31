# Brouhaha handoff

Read `DESIGN.md` for what the game is and which calls are his. This file is how to build on it.

**Where it stands, 31 Dec.** Take eight, on branch `brouhaha-dec29`. Six fighters in the menu: Goose, Medusa, Horseman, Bigfoot, Rasputin and **Dracula, who is new and whole**: body, age, poses, string, three staged specials, counter, four skills, sounds, portrait. Seven others left the menu. Their rules, bodies and specials are all still in the files and still load.

**Local branch `look/brouhaha-rules`, 31 Dec: the rival's power is yours to manage.** Rules, AI, tests, one chip, one coach line and one horn. No fighter, mode or name was added. How it works is under Power in `DESIGN.md`. **The clay run still has to draw it: the list is under contract 4.**

**Next: the owner plays Dracula on a phone. Stop there. Do not start Frankenstein's Monster before the owner answers.**

**The owner has seen takes one to seven**, said "This is getting really good", then on 30 Dec gave the direction lower down. That section wins over everything older here.

## Run it
Serve this folder and open it. There is no build step.

    node tests/run.mjs 30       rules checks, then the win table. The number is fights per pairing and side. Add a bigger one for a truer table
    node tests/touch.mjs /tmp/look    real touches sideways, held upright, and small, the skill board, a full fight at each. Add an id to be that fighter. SIZE=390x844 runs that one size
    node tests/look.mjs /tmp/look     pictures. Add menu <ids>, fight, new, rig, combos, shows, age, flat, each with <ids> and a <foe>, or bout <id> <foe> for a whole real fight. Then OPEN them
    node tests/power.mjs fight 24     two scripted players, one who ignores power and one who manages it. off 24 is the bait table, feed is hits until three bars
    node tests/tune.mjs 12 10         nudges health and attack until everyone wins about half, and WRITES the numbers back
    node tests/roster.mjs             writes ROSTER.md from the game data

The two browser tests need Playwright and Chrome. Set `PW` and `CHROME` if yours live somewhere else.

## Proven, and not
- **Proven by test:** each fighter's own chain length, never hit forever, no two fighters share a string, up blocked by any block, immunities hold and fears double, counter and dodge windows, block mashing never counters, every counter with its own result, a repeated counter is worth less, a tap beats a dash across a fair window for every fighter, every named combo comes out and only with its skill, juggles end, the crowd tires, heavies break blocks, a third cannot be stopped, each fighter's rule, all 48 own skills run a full fight, gear theft and return, nobody leaves the ring, same seed gives the same fight.
- **Proven by test, power:** long combos feed and short ones do not, a shove ends a combo and floors them, a special that lands nothing leaves them open, brewing fills a bar in six seconds and each of its answers ends it, only the Horseman, Medusa and Rasputin brew, a rival bites when you stand off and always shows a tell first.
- **Measured, two scripted players, 60 fights a pairing at each level.** Same thumbs, one ignores power, one manages it (short combos and a shove, stands off at three bars, punishes a wasted special). The rival reaches three bars after 4.4 combos when ignored, 6.0 before this run.

  | | Wins, ignores | Wins, manages | Three bars a fight | Thirds eaten a fight |
  | --- | --- | --- | --- | --- |
  | Easy | 99 | 100 | .89 to .30 | .43 to .10 |
  | Fair | 51 | 58 | .91 to .46 | .66 to .30 |
  | Mean | 8 | 7 | .83 to .61 | .70 to .54 |
  | All | 53 | 55 | .88 to .46 | .59 to .31 |

  Before this run managing lost, 57 against 51 over all. On Mean it saves thirds but not yet fights: the scripted thumbs hardly win there at all, so a person has to say.
- **Proven in a browser:** every gesture by scripted touch, no page errors, every button 48 px or more, nothing wider than the screen.
- **Measured, Dracula against the Horseman:** 138 to 151 draw calls and about 58,000 triangles.
- **Measured before Dracula:** 85 to 103 draw calls and about 45,000 triangles in an ordinary fight in clay. The thirds peak higher: 286 calls and 81,000 triangles for Whole Front Lawn, about 200 for the rest measured. The ink look costs about 70% more calls.
- **Not proven: that it feels good in a human hand, or its frame rate on a real phone.** It has only run on a software renderer. **Clay does more work per pixel than ink, so check it first.** If frames run long the page lowers its own sharpness, then drops shadows (`ease` in view.js).
- **Not proven: balance between people.** The table below is bots against bots.

Row beats column, percent, 200 fights each, no gear, both on the Mean AI with every skill:

| | Goose | Medusa | Horseman | Bigfoot | Rasputin | Dracula | All |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Goose | . | 67 | 46 | 45 | 67 | 29 | 51 |
| Medusa | 30 | . | 64 | 43 | 50 | 43 | 46 |
| Horseman | 51 | 33 | . | 56 | 42 | 56 | 48 |
| Bigfoot | 51 | 62 | 41 | . | 47 | 45 | 49 |
| Rasputin | 40 | 49 | 61 | 53 | . | 65 | 53 |
| Dracula | 71 | 47 | 42 | 54 | 36 | . | 50 |

Middle fight length 33 seconds, shortest 12, longest 57. Dracula's fights last 33.7 seconds on average and the others run from 28.8 to 35.5, so his healing does not stall. Gear and Easy or Fair levels have not been measured. Bigfoot's fights came down from 38.3 to 34.3 seconds, a hair over a tenth.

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
| mat.webp | Grey surface picture (thumb marks, cloth, leather) that `dark()` in rigs.js uses to keep near blacks apart |
| rigs.js | The first four bodies, the base classes, the skin (Tube), dangling parts (Rope), hats and hand items |
| poses.js | Every pose, `BEATS` (which pose a special shows at which tick), and `animOf`, the one place rules time becomes body time |
| view.js | Tent, camera, sparks, thrown things |
| sound.js | Placeholder sounds, synthesised |
| zz.js | ZzFX, a tiny sound maker (MIT). So far only the horn when the rival reaches three bars |
| tests/power.mjs | The two scripted players, the bait table and the feeding table |
| game.js, index.html | Menus, thumbs, HUD, the clock |

## Contracts. Breaking one costs a week later
1. **sim.js never learns about drawing.** The view reads the world and `w.ev`. It never writes to it.
2. **No Math.random and no clock in sim.js, fighters.js, gear.js or ai.js.** Use `w.rand()`. Replays, the daily bout and online all rest on this.
3. **In:** `step(world, inputA, inputB)` 60 times a second. An input is `{ press, block, heavy }` and press is light, up, down, medium, back, heavy, s1, s2 or s3. The heavy press is what combos read, the held flag is what charging reads. A heavy press while your own hit is landing is the shove: it ends the combo and floors them.
4. **Out, `w.ev`:** swing, hit, blocked, clean, counter, counterhit, route, launch, splat, slam, thud, swap, fresh, stale, evade, clash, break, dash, back, charge, special, fx, immune, wipe, steal, soak, sip, full, younger, letgo, dry, split, lob, lobhit, lobmiss, revive, bar, dot, bell, ko. New 31 Dec: nearing, reached, spent, lured, eager, wasted, shove, spill. `i` is the one it happens to. **What the look has to draw for each:**

   | Event | When | Draw |
   | --- | --- | --- |
   | `nearing` | two and a half bars | the third bar starts to stir |
   | `reached` | three bars, a third is ready | unmistakable at arm's length without reading a number: the bar, the body, the light. The coach line and the horn are in |
   | `spent` {from} | dropped back under 3 or under 2.5 | the same, letting go |
   | `lured` {n} | they are about to spend special n at you from a stand off. 18, 14 or 10 ticks of warning on Easy, Fair and Mean | a tell pose in the body: a breath in, a hand to the prop. **Nothing shows today, and it is what makes a bait readable** |
   | `eager` | they hold three and come at you for it | leaning in |
   | `wasted` {n} | special n landed nothing, `f.wasted` until they recover | puffing, hands on knees, the opening. Only the word shows today |
   | `shove` | your hold after a landed hit | a two handed push of its own. It borrows the heavy today |
   | `fx` {fx: 'brew'} | power brewing starts, about six to eight seconds | something rising off them, warm like the chip (#ffb03a) |
   | `spill` {why} | brewing ended: heavy, fall, lock, taken, or spent by their own special | it goes over, on the floor. Not for spent |
5. **All damage goes through `hurt`, all effects through `addFx`.** That is where the hooks live.
6. **Slow motion is the page running the rules slower.** It never changes a rule.
7. **Knockback is a push that slows down** (`shove`), never a jump in x. Wall hits depend on it.
8. `w.snap` holds the fight during a counter. The counter's own `run` lands on tick `at` and must leave the other fighter in stun, hit, air or down.
9. Distance is in body widths, x to the right. The ring runs from -4.6 to 4.6.

10. **Rule only hooks** go through `ask` in sim.js: dodge, guarded, guard, rooted, light. The first to answer true wins. Everything else uses `on`.
11. **Shows only draw.** A show may ask for its own framing with `v.want`. The view resets that and every borrowed body field (lift, big, tip2, bare and so on) each frame, so a show never cleans up. Do not turn a body in both its pose and its show: that once put the Vending Machine through the floor.

## Dracula, how he works
- `f.mem.youth` in cast.js is his age, 0 starved to 1 fed. `thirst` moves it every 20 ticks: up while the rival bleeds, down slowly otherwise, down fast while he burns. The body reads it in `Count.extras`: hair white to iron grey, back bent to straight, cheeks hollow to full, eyes sunk to bright. His attack follows it, .92 to 1.12.
- He heals only from Bleed on the rival, at most .26 of his health in a fight, half as much again with Seconds.
- A rival who cannot bleed (Horseman, Bigfoot) still gives him .24 of his age each time a Bleed is refused, and no health. Hook `dry` in cast.js, called by `addFx`. Without it his age never moved in those two fights.
- Two answers for whoever faces him: Burn, or end the Bleed (block the up, or put him on the floor and it lets go).
- Book only: black without a speck of colour, long white moustache, beak, brows, pointed ears, long nails. **Never** a collar, a red lining, a medallion, a widow's peak or evening dress.
- Near blacks are `dark()` clays with a cool rim. Check any change with `look.mjs <out> flat`: he has to be told from the Horseman and Rasputin as a plain black shape.

## How a body moves
A pose is about 20 numbers: hips, lean, twist, where each hand and foot is. Every number chases its target on a spring, so any pose can interrupt any other and still flow. Two bone IK bends the elbows and knees. `Tube` wraps skin round the result. Ropes hang off that and trail behind.

**Tuning feel, in the order that pays:**
1. `k` and `z` in `animOf`. Stiffness is snap, z under 1 is overshoot. Strikes are 1700 and .55, idle is 130 and .58.
2. The windup and strike poses. Push them further apart before adding frames.
3. `stop` on the move in sim.js. That is the freeze on contact and most of the weight.
4. Only then su, ac and rc. Those change balance, so rerun the table.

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
- **Clay** is `clay()` in rigs.js, one shader on every body. The twelve a second hold is in `frame`. If a hit ever feels late, look at `fresh` first.

## Adding a fighter
1. Write its rule, its two answers, its one string and its effect, its immunities and its counter in DESIGN.md. If the counter leads to the same follow up as someone else's, think again.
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
- Bots do not understand the rules. They do not hurry to end a Bleed on themselves or save Burn for Dracula, so people will find him easier to beat than the table says. They do not shove a brewing rival on purpose either.
- The horn has been measured, not heard. Nobody has tried a bait or a shove with a real thumb.
- Once a third starts there is no answer, by his design. The most you can do is have baited it, blocked, or shoved before it.
- On an upright phone a fighter who hops back or lies down near the edge can slip partly out of frame.
- The rival picks combos at random and does not know matchups. It fights Rasputin the same way it fights the Goose.
- In a very wide view the crowd ends at the sides.
- Practice lists your combos but does not draw reach on the floor yet.
- Skills are not explained in a fight. After learning Counter, a first timer needs one guided try.
- Three times 1 beats one time 3 for some fighters. Look at special damage per bar once people have played.
- The page keeps the last picks in local storage under `brouhaha`. A pick that has left the menu becomes Medusa or the Horseman.
- The draw calls above were measured before Dracula. His bats have not been measured on a phone.
