# IMAGO: engineering design (v1, 2 Dec 2026)

This sits beside Stephen's design, `HANDOFF_v1.0.md`. The handoff says WHAT the game is; this says HOW it is built, settles what the
handoff leaves open, and gives every missing number a starting value. Where the two disagree about a rule of play, the handoff's
section 4 wins and this file is wrong: say so in NOTES.md and fix this file.

Written by the director (Claude Fable). Builders: read sections 1 to 9 before writing code. Sections 10 to 13 are for planning.

## 1. Decisions made here (each is the director's, each easy to undo)

1. **A web game first.** Plain JavaScript modules, Canvas 2D, Web Audio. No framework, no build step, no network at run time.
   It lives at `satellites/imago/` like the studio's other games, so it gets the arcade, offline play and the Android wrapper for free.
   The simulation is engine-neutral (section 3), so a Steam build later is a shell round the same core.
2. **The simulation is a separate thing from the page.** `src/sim/` never touches the DOM, the clock, `Math.random` or floating point.
   It runs in node. Everything about the rules is proven there, in seconds, with no browser.
3. **Only commands change the world.** The page turns touches into commands stamped with a tick. The same save, seed and command
   list always give the same night, byte for byte. A night's command list is its replay, its test, and (filtered to throws) tomorrow's sky.
4. **Becomings are a data table; what they DO is a small set of operations in code.** A new becoming made of existing operations is a row.
   A new operation is code and is planned as code.
5. **The renderer is replaceable.** M1 draws plain shapes. It reads a snapshot and a list of events and knows nothing else, so the
   paper-peepshow renderer can replace it without touching the rules.
6. **Working title only.** The folder is `satellites/imago/`. The store name is not cleared (section 13).

## 2. Files

```
satellites/imago/
  index.html            the shell: one canvas, the trays, no inline game logic beyond boot
  sw.js  manifest.webmanifest  privacy.html  icon-*.png      (from M2 on; M1 has index.html only)
  src/sim/   fixed.js rng.js rules.js world.js place.js contacts.js impact.js movers.js visitors.js home.js night.js
             tick.js commands.js save.js names.js
  src/view/  layout.js project.js draw.js anim.js panel.js
  src/input/ pointer.js
  src/main.js           the loop: real time -> ticks, commands in, snapshot out
  test/      sim.mjs (node, the whole rule suite)  fuzz.mjs (node)  play.mjs (browser, one run)
  tools/     night.mjs (plays a command script in node and prints the board as text)  bots.mjs (section 11)
  docs/      HANDOFF_v1.0.md  ENGINEERING.md  briefs/
  NOTES.md  RESUME.md
```
The page loads `src/main.js` as a module. Node tests import the same `src/sim/*.js` files. No file under `src/sim/` may import from
`src/view/`, `src/input/` or use `window`, `document`, `Date`, `performance` or `Math.random`.

## 3. The simulation core

### 3.1 Numbers
- 30 ticks a second. A night is 7200 ticks. All timers are whole ticks.
- Positions are integers: **65536 units to a cell** (`U`). Column `c` is 0 to 6, row `r` is 0 to 7. **Row 0 is the row next to the sill,
  row 7 is the far row.** A point is `(x, z)`: `x` across (0 to 7U), `z` away from the house (0 to 8U). The door is at `(3U + U/2, 0)`.
- No floating point in `src/sim/`. Speeds are whole units a tick. Divisions are integer divisions written with `Math.trunc` or shifts.
- Orders are fixed: wherever the rules say "each Thing", go by ascending id. Never iterate a `Set` or object in insertion order
  for anything that changes state: keep sorted id arrays.

### 3.2 State (one plain object, JSON-able, no classes with hidden state)
```
S = { schema:1, rules:"w1.0", seed, tick, night, attempt,
      rng:{visitors, hatch, chimneyTrait, chimneyObject},          // four streams, each a 32-bit state (section 3.6)
      nextId, things:{id:Thing}, thingIds:[...],                   // ascending
      occ:[56],            // cell -> id of the resting Thing or occupant fixture there, or 0
      ter:[56],            // cell -> {k:"soil"} or a terrain effect {k, until, by}
      visitors:{id:Visitor}, visitorIds:[...],
      shelf:[7], jar:0, guests:[ids in order of arrival], latchOpen:false,
      tools:{sack:{sat:0}, shelf:{sat:0}, ...}, throwReadyAt:0,
      schedule:[...tonight's arrivals], events:[...this tick's events for the view, cleared each tick],
      log:{tonight:[throw records], last:[...]}, brood:{rootId:left}, stats:{...} }
Thing = { id, fam, variant, mark, knock, gen, traits:[<=3], lineage:[fam or variant names], parents:[], echoOf:0,
          owner:{k:"world"|"shelf"|"jar"|"in"|"parcel"|"flight"|"guest", at},
          x, z, cell, mode:"rest"|"walk"|"fly"|"fixture"|"wait", age, ep, epTicks, latch:{soil, water, light, gust},
          fix:null | {kind, layer:"occ"|"ter", blocks, cells:[...], until, ret}, pay:[], settle }
Visitor = { id, type, stack:[thing ids, top first], want, x, z, col, speed, state:"walk"|"lay"|"sit"|"husk", layAt, size, slowUntil }
```
A Thing held by a visitor has owner `{k:"in", at:visitorId}`. Every Thing has exactly one owner at every tick. That one rule is the
"nothing is lost, nothing is copied" promise, and `test/fuzz.mjs` checks it after every tick.

### 3.3 One tick (`tick.js`), in the handoff's order
0. Apply this tick's commands (section 3.5). Advance the night's phase. Spawn scheduled visitors.
1. Committed impacts (flights that land this tick) and changes of owner (guests let in, lays placed).
2. Deliberate tool contacts. 3. Contacts from visitors' bodies. 4. Environmental contacts (soil episodes, wet, lit, gusts). 5. Natural ageing.
6. Movers move (walkers, visitors, rolling Things). Arrivals at the door join `guests` or sit on their tool.
7. Fixture timers: expiry returns the named form; producers (Nest, Tree) make their next Thing.
A Thing changes form at most once a tick: keep `changedAt` and skip a second contact until the next tick.
Each step appends plain events (`{t:"lay", visitor, thing, cell}`, `{t:"become", id, from, to, contact}`, `{t:"knock", id}` ...) to `S.events`.
The view animates from events. The simulation never waits for an animation.

### 3.4 Rules the handoff leaves open, settled here (starting values)
- **Throw.** A throw flies for 12 ticks, then lands on its target cell. 24 ticks must pass between throws (the handoff's 0.8 s).
- **Who is hit.** A visitor is hit if the cell under its centre (or any cell its width covers) is in the landing footprint.
- **Lay.** Pop from the top of the stack (bottom if the striker is Sharp; two if Heavy). The laid Thing is placed at the cell one row
  FARTHER from the house than the visitor, by the placement rule. It is born with one trait: the trait its striker's family leaves.
- **Bounce.** After a hit the striker goes to the cell one row farther than its target (same column), by the placement rule, and
  rests. A throw that hits nobody rests in its target cell. The lay is placed before the bounce.
- **Placement** (`place.js`): the intended cell, then outward by Chebyshev distance, ties by row then column. Board full: the Thing
  stays attached to its source as a bundle (owner `in`), drawn and inspectable.
- **A resting episode** starts each time a Thing comes to rest (thrown, bounced, laid, set down, blown, hatched). Becoming something
  else in place does NOT start one. Soil fires once an episode, after 60 ticks (Egg 180, Rooting 30) on bare soil.
- **Ageing** counts while the owner is the world and the Thing is not a fixture and not on Salt. Walking counts. Becoming resets it.
  Delays: Tuber 900, Fish 540, Plant 300, Walker 720, Egg 600, Bone 1350 ticks.
- **Fixtures have a layer.** `occ` fixtures take the cell's occupant place (Potato Vine, Tree, Nest, Rib Fence, Lantern Fish, Bloom ...);
  some block movers (Tree, Rib Fence), some only affect who crosses (Vine). `ter` fixtures lie on the ground and Things can rest on
  them (Yesterday's Doormat, Chalk Line, Salt, The Previous Version). Either way the fixture IS the Thing: same id, mark, lineage.
- **Walkers** move at 1311 units a tick (0.6 cell a second), Heavy at half. They follow a distance field from the door over cells
  that are not blocked (`movers.js`, rebuilt when a blocking fixture appears or goes). 15 ticks of settling after landing first.
- **Visitors' speed comes from the night.** Each arrival line is `{ tick, type, col, cross }`: `cross` is the ticks from entering
  (the middle of the far row) to reaching the door along its path. At spawn the simulation measures that path (the distance field's
  cell count times U, plus the half cell from row 0's centre to the door) and gives the visitor the whole-number speed
  `ceil(length / cross)`, so it arrives in at most `cross` ticks if nothing slows it. Visitors walk straight down their column, round
  blockers by the same field. Every line is timed so `tick + cross` is at most 6900 (the house by 230 s). Night one: Ushers at 20 s
  (column 3, 110 s), 80 s (column 1, 80 s), 125 s (column 5, 70 s), 165 s (column 2, 60 s). A line without `cross` falls back to
  103 units a tick (old saves and the fuzz only).
- **At the door** a Thing with legs joins `guests` (owner `guest`). With the latch open one guest is let in every 30 ticks, first
  come first, unless a command names one. It takes the lowest free shelf slot, generation plus one. A full shelf: it waits.
- **A visitor at the door** sits on the tool it wants (M1: the Usher on the shelf). A sat-on shelf cannot be thrown from and takes
  no guests. A throw onto the model house is one impact on every sitter; what they lay lands on row 0 by the placement rule;
  an emptied sitter leaves as a husk token (M1: it simply goes). The sack always works.
- **Names** (`names.js`): traits in order, then the family or variant, then the generation: "Heavy Slick Fishplant, 2nd generation".

### 3.5 Commands (the only inputs)
`{k:"throw", from:"sack"|slot, cell}` `{k:"throw", from, roof:true}` `{k:"latch", open}` `{k:"admit", id}`
and from later milestones `{k:"set", from, cell}` `{k:"tool", tool, cell|row|dir}`.
`commands.js` validates each against the state (recovery, a sat-on shelf, an empty slot) and returns false without changing anything
if it is not allowed. The page shows a refusal as a small shake; it never queues a refused command.
Each accepted command is appended to `S.log.tonight` with its tick. A replay is `{seed, schema, rules, commands:[{tick, ...}]}`.

### 3.6 Randomness
Four streams, each `mulberry32` on its own 32-bit state seeded from the campaign seed and the stream's name. Only the four uses the
handoff lists may draw. Marks and knock motifs are NOT random draws: they are a hash of the Thing's id and the campaign seed.

### 3.7 Saving
`save.js` turns `S` into a string and back with nothing lost; `hash(S)` is a 32-bit FNV over the canonical string.
The page saves to `localStorage["imago.save.v1"]` at dusk, at dawn and when the page is hidden. A load in the middle of a night
followed by the rest of the commands must end on the same hash as the unbroken night (a test).

## 4. The becomings as data (`rules.js`)

`BECOME[family][contact] = { to, variant, fix, op, n, ret, note }`. Week 1's 36 rows, with the operation each needs and the
milestone that first builds it. A row whose operation is not built yet is listed in `STUBS` and does nothing: no error, no change,
an event `{t:"stub"}` so the view can show a small "not yet" shimmer. Never fake a row.

| Family | Contact | Result | Operation | First built |
| --- | --- | --- | --- | --- |
| Tuber | Soil | Potato Vine, occ fixture 600 ticks, returns Tuber | fixture + slow crossers (half speed 60 ticks) | M1 |
| Tuber | Time | Yesterday's Doormat, ter fixture 720, up to 3 cells, returns Tuber | fixture + things on it age double | M1 |
| Tuber | Water / Light / Wind / Press | Potato's Breath / Watcher / Rolling Spud / The Apology | cloud, reveal, roll-impact, hold | M3 to M6 |
| Fish | Soil | Fishplant (Plant) | morph | M1 |
| Fish | Time | Bones (Bone) | morph | M1 |
| Fish | Water / Light / Wind / Press | Fish in a Coat / Lantern Fish / Flying Fish / Three Little Excuses | unpack-3, light fixture, glide, split-3 | M3 to M6 |
| Plant | Time | Walker | morph + legs | M1 |
| Plant | Soil | Tree, occ fixture, permanent, blocks, an Egg every 600 ticks, 3 a night | fixture + producer | M1 (rule only: no way to reach it until Set Down) |
| Plant | Water / Light / Wind / Press | Bloom / The Long Wrist / Forwarding Addresses / Welcome Tongue | lure, reach, split-3, speed-up | M3 to M6 |
| Walker | Time | The Spare Room | container | M3 |
| Walker | Soil | Sitter (Plant), only if pinned | morph | M6 |
| Walker | Water / Light / Wind / Press | Trouser Fish / Shadow Twin / Tumbler / Egg | morph, decoy, roll-impact, fold | M3 to M6 |
| Egg | Soil | Nest, occ fixture: a small Walker every 360 ticks, three, then Bone | fixture + producer + morph | M1 |
| Egg | Time | Something Else: a random family, one rare trait | hatch (the hatch stream) | M1 (rare traits kept, effects from M6) |
| Egg | Water / Light / Wind / Press | Lifeboat Egg / Walker / Runaway Button / Yolk Sun | carry, morph, roll, light fixture | M3 to M6 |
| Bone | Soil | Rib Fence, occ fixture, 3 cells wide, blocks, until dawn, returns Bone | fixture | M1 |
| Bone | Time | The Previous Version, ter fixture, permanent | trait copy | M3 |
| Bone | Water / Light / Wind / Press | Coral / Chalk Line / The Whistling Finger / Salt | grow, steer, stop-row, terrain | M3 to M6 |

Trait effects built in M1: Heavy (lay two, half speed), Sharp (lay from the bottom), Legged (walks home whatever its family),
Rooting (soil after 30 ticks). The others are recorded on the Thing and shown, with effects from M3.

## 5. The screen (`layout.js`, `project.js`)

Ruling, round three: the mirror is proportional (window rows `wch` shorter than table rows `ch`) and that is accepted for now; `FIG_W` in `layout.js` stays the one switch.

Portrait. From the top: the window, the sill band, the table, the shelf row, the tool row. Let `W` and `H` be the canvas size in
CSS pixels after safe areas.
- `tray = clamp(52, W/7, 64)` for each of the two tray rows. `sill = 30`. `view = (H - 2*tray - sill - FOOT) / 2`, `FOOT = 56` (the one line of words; at dawn the 48 px Again button). `cw = W/7`, `ch = view/8`.
- The sill's middle is at `sy = view + sill/2`.
- **Table:** `(x, z)` draws at `(x/U*cw, sy + sill/2 + z/U*ch)`. Far is the bottom of the table.
- **Window:** `(x, z)` draws at `(x/U*cw, sy - sill/2 - z/U*wch)`. Far is the top. A Thing stands on that point, drawn upright,
  scaled `1 - 0.38*z/(8U)`. Draw far Things first (a husk counts as half a row farther, so it stands behind the living in its row).
  Round two: above the far row a strip of sky as tall as the tallest far figure (an Usher with three inside); the plain is the rest,
  so `wch = (view - sky)/8` is shorter than the table's `ch`. Depths in the two views are in the same proportion, not equal.
- **Table:** a toy model seen from above. Every Thing is a counter (paper disc, thick ink rim, family glyph, mark, feet if legged),
  `min(0.7cw, 0.92ch)` across; a visitor is a larger lilac disc with a pip for each Thing inside; a fixture is a square tile in its
  family's tint over its cells (blocking: thicker rim). A counter under a visitor shows its rim.
- So a Thing in the window is always straight above its miniature, and one function pair does both views. Nothing else may place things.
- The model house sits on the sill band over column 3: it is the drop target for the roof and the tap target for the latch
  (the whole sill band is the latch; the house is where roof throws land).
- The shelf's seven slots and the tool row's seven slots line up with the seven columns. Tool row: the sack in slot 0, five tool
  slots, the jar in slot 6. A tool not yet in the game is an empty outline, never a locked icon with words.
- 360 by 640 is the smallest screen: `ch` is about 31 px there. That is tight and is the first thing M5 measures. Do not shrink the
  window to help the table: the handoff's mirror needs equal heights.

## 6. Touch (`pointer.js`)

- Pointer events only. A drag that starts on the sack or a shelf slot carries an **aim puck** drawn 56 px above the finger; the cell
  under the PUCK, not under the finger, is the target. The target cell is outlined on the table AND in the window, joined by a
  faint vertical line.
- **Snap with memory:** the chosen cell changes only when the puck is more than a quarter of a cell inside another cell.
- Release over the table: a throw command for the next tick. Release on the model house: a roof throw. Release anywhere else: cancel,
  nothing logged, no recovery spent.
- **Aim time:** while a drag is in progress the loop feeds real time to the simulation at one third speed. Interface motion (the puck,
  the outline) stays at full speed. This lives in `main.js` only; the simulation does not know.
- Tap a Thing, a visitor or a slot: the inspect panel (name, traits, generation, the forms it has been). Tap the sill: the latch.
- Tap versus drag is decided from the events' own times and distances (8 px), never from frames.
- A second way to do every drag, from M5: tap the source, then tap the cell.

## 7. Drawing in M1 (`draw.js`): plain, but already in the game's voice

**2 Dec, later:** the owner chose a 3D look. `docs/ART.md` is now the target; this section describes only the rules prototype's drawing.

Kitchen palette: paper `#F2E5C7`, ink `#27242C`, vermilion `#CF593E`, pond `#397B78`, yolk `#E7B943`. Flat shapes, ink outline,
one hard long shadow each in the window. No gradients on creatures, no emoji, no text on the play area.
- Six families as six silhouettes that cannot be confused at 20 px: Tuber (a lumpy oval with two eye dots), Fish (a fish), Plant
  (a sprout with two leaves), Walker (its previous silhouette standing on two legs), Egg, Bone (three ribs).
- **The mark** is on every form of a Thing at the same relative place: M1 uses one of 12 small glyphs (a crooked eye, three freckles,
  a notch, a ring ...) picked by the id hash, in vermilion. A legged Thing keeps the tint of the first family it ever was.
- A visitor shows one bulge for each Thing still inside. The Usher is tall on two stilt legs.
- A becoming is never a pop: M1 cross-fades the two silhouettes over 12 frames with a squash. (The painted flow is M2's job.)
- A guest at the window is drawn large, close to the glass, tapping its own rhythm: the knock is 3 to 5 taps, long or short, from the id hash.
- Teaching without words (round two, counted in ticks): from second 4 until the first throw, every 8 s, a ghost hand drags a
  potato from the sack to the middle of the table (column 3, row 3); a potato on bare soil is a Potato Vine 2 s later. Once a visitor
  has been on the plain 8 s and nothing has been laid, every 8 s it drags to where that visitor's piece will be when the throw lands,
  until the first lay; then never again. During dusk the window's sky goes from warm dusk to night. When the first guest knocks, the sill glows and a ghost finger taps it.
  When the first Thing lands on the shelf, its slot glows once. At most one short line of words on the whole screen, below the trays.

## 8. Tests (the Testing Law: node for every step, the browser once)

- `node test/sim.mjs` (seconds): each built rule; the first-night proof as a scripted night (a potato on the Usher at second 30:
  a Fish behind it; 60 ticks later a Fishplant; 300 ticks later a Walker; it reaches the door; the latch; the shelf at generation 2
  with traits Heavy, Slick, Rooting; thrown again it makes the Usher lay two); once-per-episode Soil; Heavy and Sharp; a full shelf;
  a full board; the Usher sitting on the shelf and being knocked off through the roof; dawn's single Time step.
- `node test/fuzz.mjs`: 200 seeds of random legal commands for a whole night each. After every tick: one owner per Thing, no cell with
  two occupants, no Thing lost or copied, no NaN, no fraction. Same seed twice gives the same hash. Save at a random tick, load, finish:
  same hash.
- `test/play.mjs` (one browser run, 390 by 844 and 360 by 640, touch): a real drag from the sack lands a potato where the outline
  said; the two views agree for every Thing (window x equals table x, and the two z distances from the sill are equal); a cancel logs
  nothing; aim time slows the night; no page error; no request outside the game's folder.

## 9. Looking (the studio rule: a visual change is not done until someone has looked)

`tools/night.mjs --script first-fish.json --every 30` prints the board as text each second: enough to judge rules.
For the screen: one shot of the first second, one mid-night with a guest knocking, one of the shelf after a homecoming, at 390 by 844
and at 360 by 640. Open them. Name three things wrong before reporting.

## 10. Milestones, mapped to the handoff's section 14

| | What is built | Who judges |
| --- | --- | --- |
| M1 | Sections 3 to 9 above: night one, the Usher, the sack, Soil and Time, the shelf, the latch, plain shapes | the director's look, then Stephen's thumb with nobody explaining |
| M2 | One polished chain: the mark, the knock with sound, the homecoming close shot, the family voices (synthesised stand-ins), the painted becoming for Fish to Plant to Walker; the shell (worker, manifest, icons, privacy) | "which fish was it?" asked of someone watching |
| M3 | Owners under strain: containers, splits, a timed fixture returning, guest moods, a stolen tool and its Bent return, the no-path squeeze | the fuzz suite at 1000 seeds; a crowded minute played by hand |
| M4 | Night two and three, the echo log, the sky | replay tests; night two's throws fall on night three to the tick |
| M5 | Controls on real phones: tap-tap, previews, pause, background resume, the miss rate measured | Stephen and two other people on phones |
| M6 | The whole Kitchen: seven nights, eight visitors, all 36 rows, the Landlord, the turn, Bent tools, the Almanac | bots (section 11) and people |
| M7 | The Bathroom | one sentence must explain what is new |

## 11. Balance by machine, puzzles by people

The handoff's main worries are numbers: how many Things come home a night, and whether throwing potatoes as fast as possible wins.
Because a night is a command list, both can be measured before a person plays:
- `tools/bots.mjs` plays whole nights in node with three scripted players: **the Spammer** (a potato at the nearest visitor whenever
  the recovery allows), **the Gardener** (hits early, lets everything home, throws the oldest shelf Thing first), **the Sleeper**
  (does nothing). For each: visitors emptied, tools sat on, homecomings a night, the shelf at dawn.
- Targets to tune toward (starting guesses): on night one the Gardener sees 3 to 6 homecomings and the Spammer fewer than 2;
  the Gardener always empties the Usher; the Sleeper loses the shelf but can still win it back through the roof.
- **A night's arrivals are a small data file** (`src/sim/nights/n1.js`: tick, visitor, column). That is where people design:
  Stephen, his testers and Astra can change a night by editing six lines, and the bots say at once whether it can still be won.

## 12. Risks the director sees (said plainly)

- **The board is small.** Two mirrored views halve the play area. On a 360 by 640 phone a table cell is 51 by 31 px. If M5 shows people
  missing cells, the fixes in order: a taller puck offset, fatter snap memory, then a table that grows while aiming.
- **Eyes in two places.** The thumb aims on the table while the show is in the window. If testers never look up, the vertical line
  and the landing shadow in the window must do more.
- **Night one teaches seven things.** M1's acceptance test (nobody explaining) is the guard. If it fails, cut what night one shows, not the rule.
- **Thirty-six becomings are about fifteen operations of code**, some hard (containers, splits with shared budgets, steering). They are
  spread over M3 to M6 on purpose. Nobody should promise the Kitchen in a week.
- **The art is three styles.** The plain renderer comes first so the game can be judged ugly; the peepshow renderer is its own job at M2.

## 13. The name (screened 2 Dec 2026: one web search each, no trademark search)

- **IMAGO is crowded.** On Steam: "IMAGO: Beyond the Nightmares" (horror), "Imago" (a 3D platformer about bugs), "IMAGO", "Imago Season",
  "Looking for Imago", "Magnus Imago". On phones: **"Imago" by Arkadium (2015), reviewed as "a puzzle game for iOS that's all about
  transformations"**, with stages named Egg, Caterpillar, Chrysalis, Imago. That last one is close in both name and idea.
- **"Everything Comes Home"**: no game of that name turned up (nearest: "Everyone Goes Home", Steam, 2019).
- So: IMAGO is fine as the working title of a private build. Before any public listing it needs a different store name, or the
  subtitle promoted to the title. Stephen's call.
