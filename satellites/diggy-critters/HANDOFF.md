# HANDOFF: Diggy Critters

For the next Claude Code session (GitHub Codespace). Read this, then `index.html` itself.

## What it is

Diggy Critters is a kid-friendly, off-brand voxel dig-and-build game. The designer is a child. It's a **single self-contained file**, `index.html` (about 145 KB, about 1,900 lines): vanilla HTML/CSS/JS with raw WebGL 1. It uses no libraries and no build step, and it makes no AI/API calls. It makes no network requests unless a player opens or joins a friends room (see "Friends").

It has **seven ways to play** (Creative, Survival, Peaceful, Sky Island, One Block, Flat Builder, Treasure Hunt) and **play with friends** by room code. Read "Game modes" and "Friends" below before touching either. All textures are painted in code into an atlas. It's mobile-first (left-thumb joystick, drag to look, tap to dig/place, hold to repeat) and also has desktop mouse/keyboard controls.

Hard rules to keep:
- One file. No external URLs, fonts or images (the only network use is the friends transports). No `alert/confirm/prompt`. No downloads.
- Friends must stay kid-safe: no typed chat (preset emotes only), nicknames only from the built-in lists, rooms only by code, no public lobby.
- It runs inside a sandboxed iframe. Wrap all `localStorage` use in try/catch. Pointer lock and audio start only from click handlers, with failures caught.
- No `viewport-fit=cover` in the viewport meta.
- Original art and names only. No Minecraft names or look-alike creatures. Keep it kid-friendly: no gore, nothing scary, and the player **faints** instead of dying.
- World gen is deterministic from `seed`. Player edits are stored as **diffs** over the generated world. Any new generated structure must use the seeded RNG `R` (or `hash`), never `Math.random`.
- Keep `window.__dbg` (the test hook) and extend it as needed.
- Phone performance: 128×128×64 world, 16×16 column chunks, distance + behind-camera culling, at most 4 chunk rebuilds per frame, a small number of draw calls.

## File map (line numbers approximate)

| Lines | Section |
|---|---|
| 7–89 | `<style>`: HUD, hotbar `.slot`, round buttons `.rb`, start card and `#modes` grid, `#panel` (craft/shop/goals/friends/emotes), `#map`, name tags `.tag`, room code `.code`/`#codein` |
| 91–132 | DOM: canvas `#cv`, HUD, `#tops` (😀 emotes, ⭐ goals, 🔨 craft, ☰ menu), `#map`, `#tags`, joystick ring, FLY/DOWN/JUMP, `#hot`, start card with the eight mode buttons (`#mC #mS #mP #mSky #mOne #mFlat #mHunt #mF`), `#panel` |
| 133–172 | Constants: world dims, **block ids**, `TILES`, `PLACE` (creative palette order), `NAMES`, block flag tables, `ITEMS` (negative ids), `TIERS` |
| 173–205 | Storage: `GAMES` (one save slot per game), `applySave()`, `saveNow()`, `saveSoon()` (800 ms debounce), `saveHook` (adds player + pets), `netGuest` (visitors never save) |
| 206–451 | World: `getBlock` (void worlds have no floor), `hash`, value noise `vn`, PRNG `mul`, `buildHouse`, `gen()` dispatcher, `genNormal()`, `blob()` + `genSky()`, `genOne()`, `genFlat()`, `genHunt()`, `genCaves()`, `genTower()` |
| 452–467 | GL program/shaders and uniforms (`m`, `sky`, `light`, `fg` fog control) |
| 468–586 | Texture atlas painter (`tile(i,fn)`), `TCOL` average tile colours, `blockCol()` |
| 587–648 | Meshing: `FACES`, typed scratch buffer `cb/cv8`, `boxFaces()` for shaped blocks, `buildChunk()`, `dirtyAt`, `setBlock` (also queues the edit for friends) |
| 649–664 | Sound: `blip()`, generated melody `music()`, `chime()`, `toast()` |
| 665–735 | Player: `spawn()` (home spot in sky worlds, village otherwise), `hits()`, `onLadder`, `hurt()` (faint), `stepPlayer()` |
| 736–902 | Creatures: `SPECIES`, `VILLAGER`, `GLOOP`, `FISH`, `BFLY`, `ALLSP`, `tint()`, `spawnAnimals()` (caps per world type), `addPets`, `petTeleport`, `stepFish`, `stepFlyer`, `stepAnimal` (pet follow, puppets, cliff avoidance), `box`, `cube`, `drawAnimal` |
| 903–943 | Camera `fwd()`, `viewProj(asp, eye)`, `raycast`, `animalHit`, `lightAt` |
| 944–1008 | Goals: `GOALSETS` (one list per game), `GOALS` (the current list), `bump(stat)`, `done(id)` |
| 1009–1074 | Game modes: `PHASES`, `obPick`, `obAdvance` (One Block), `springDrop` (Stone Spring), `openChest` (starter kit), `huntCount/huntNear/huntFound` (Treasure Hunt) |
| 1075–1246 | Actions: `loot`, `tapCreature`, `feed`, `toggleDoor`, `eatCake`, `boom`, `cropDrops`, `breakBlock`, `eat`, `useItem`, `act(place, rep)` (incl. the sky-world bridge helper) |
| 1247–1347 | `RECIPES`, `SHOP`, `craft`, `buy`, `openPanel/closePanel/drawPanel` (craft, shop, goals, friends, emote) |
| 1348–1372 | Hotbar `renderHot()`, `pickSlot()` |
| 1373–1420 | Touch input, mouse + pointer lock, keys |
| 1421–1490 | Menu/modes: `setMode`, `startGame`, `loadGame(id)`, `enterWorld()`, `play(id,mode,peace)`, `newWorld()`, `updMenu()`, settings buttons, `saveHook` |
| 1491–1583 | Sky, particles pool, minimap, `growCrops`, `checkPlaces` (place goals per game) |
| 1584–1808 | Friends: `Net`, `pack/unpack`, transports `trLocal/trClaude/trFire`, `netHost/netJoin/netLeave`, `netSendWorld/netEnterWorld`, `netEv/netState`, `packAnimals/netAnimals`, `netTick`, `drawPlayers` |
| 1809–end | `frame()` main loop, boot (`enterWorld()`), `window.__dbg` |

## Game modes

`game` is one of `classic | sky | one | flat | hunt` (table `GAMES`). Each game has **its own world and its own save slot**, so switching never mixes them. `mode` is still the rule set: `0` creative, `1` survival. Sky Island, One Block and Treasure Hunt force survival rules; Flat Builder forces creative.

| Menu button | `game` | rules | save slot | world |
|---|---|---|---|---|
| 🎨 Creative `#mC` | classic | mode 0 | `diggy3` | normal terrain |
| ❤️ Survival `#mS` | classic | mode 1 | `diggy3` | same world as Creative |
| 🌼 Peaceful `#mP` | classic | mode 1, `peace=1` (no Gloops) | `diggy3` | same world |
| ☁️ Sky Island `#mSky` | sky | mode 1 | `diggy3_sky` | void + floating islands |
| 🧊 One Block `#mOne` | one | mode 1 | `diggy3_one` | void + one magic block |
| 📐 Flat Builder `#mFlat` | flat | mode 0 | `diggy3_flat` | flat grass at y=30 |
| 🗺️ Treasure Hunt `#mHunt` | hunt | mode 1, no Gloops, gem pickaxe | `diggy3_hunt` | normal terrain + 10 golden chests |

`localStorage['diggycur']` remembers the last game. `play(id, mode, peace)` is what the buttons call: it runs `loadGame(id)` (save the old slot, read the new one with `applySave`, then `enterWorld()`), then `startGame`. `enterWorld()` is the one place that builds a world from the current state: `gen()`, mark chunks dirty, `spawn()`, restore the saved position, `spawnAnimals()`, `addPets`, `setMode`. Boot calls it once at the end of the script. `newWorld()` resets only the current game.

**Void worlds** (`voidW` = sky or one): `getBlock` returns AIR below y=0, so things fall out of the world. The player comes back to `home` with everything kept (no hearts lost). Ordinary animals turn around at edges (cliff check in `stepAnimal`) and are removed if they do fall; pets teleport back. In these worlds, tapping the block under your feet with a block selected places it out in front of you (the bridge helper in `act`), because a small child can't aim at the side of the block they stand on.

**Sky Island** (`genSky`): main island (tree, starter chest, **Stone Spring**), plus four islands at 90° steps around a seeded angle: trader (a villager with a tiny farm), crystal, sandy, snowy, plus cloud blocks to hop on. `skyIsl` holds them for the "reach the island" goals. The first chest dug gives a fixed starter kit (`openChest`). The Stone Spring (`SPRING`) never breaks in survival: each completed dig calls `springDrop` (mostly stone, sometimes dirt, sand, wood, snow or treasure).

**One Block** (`genOne`, `obAdvance`): the block at `OBX,OBY,OBZ` (64,30,64) is replaced the moment it is dug, and `ob` counts digs. `PHASES` lists eight phases by count (Meadow 40, Forest 90, Stone 150, Snow 210, Desert 270, Deep Ores 340, Crystal 420, then Everything). Each phase has weighted blocks and creature species. 7% of blocks are chests. Creatures pop out every 14th dig, and a trader pops out once in the Forest phase, but only when there is platform next to the block to stand on (they never spawn on the block itself). A 0.25 s check in the loop regrows the block if anything else removed it. `gst.obv` marks that the trader has appeared, so `genOne` brings them back on load.

**Treasure Hunt** (`genHunt`): after normal gen, ten `GCHEST` blocks are placed with their own seeded RNG: tower top, crystal cave, inside two houses, one under water, one on a treetop, two buried two blocks down, the rest on open ground, all at least 13 apart. `huntSpots` holds them; a chest counts as found when its cell is no longer `GCHEST`. The HUD shows found/total, a timer (`hunt.t`, stops at the end) and a hot/cold hint from `huntNear()`. The best time is kept in settings (`sets.best`) and shown on the menu button.

**Goals** are per game: `GOALSETS[game]`. `GOALS` points at the current list. Stats used by the new goals: `spring`, `placed`, `kinds`, `ob`, `obchest`.

To add a game: add it to `GAMES`, give it a `GOALSETS` list, branch in `gen()`, set `home` if it is not a village spawn, add caps to `ANCAP`/`BFCAP` if it is a new world type, add a menu button and a line in `updMenu()`, and add it to the tests.

## Make your own (✨ hub) — added after the modes and friends work

The product angle: players make the pieces (animals, blocks, games, whole rule sets) by picking, never by typing, and everything has a short share code. All of it is in `index.html`; search for the names below.

**Panels.** `#makeb` opens panel kind `make`. `makePanels()` draws kinds `card`, `make`, `maker`, `paint`, `race`, `pet`. Buttons carry `data-a="action:number"` and go to `makeAct(a,v)`. Pet actions start with `t`, paint with `p`, critter maker with `mk`, world card with `w`.

**Critter Maker.** `MK` is the table of 18 fields (3 are colours from the 16-colour `PAL`). A critter is an array of 18 small numbers; `encCrit/decCrit` turn it into 18 letters of `C32` (no 0, 1, I, O). `spFromCode(code)` builds a species object (`custom` holds the array, `code` the letters) that the normal animal code uses; `drawCustom` draws it from boxes. `hatch(code,x,y,z,pet)` adds one, `hatchMine` is the button. Saved codes: localStorage `diggycrit`, at most 12. `spawnAnimals` picks a saved critter 20% of the time. The live preview (`drawPreview`) renders into a corner of the main GL canvas and copies to `#prev`.

**Pets.** Tapping your pet opens kind `pet` (`PETP` is the pet). `rideStats(sp)` derives speed, jump, glide and seat height from the species; `mount/dismount`, `P.ride`, `#offb`, key R. `JOBS` = friend, Gloop guard, Treasure sniffer (`sniff`), Crop helper; job logic is in `petJob`, called from `stepAnimal`. Jobs and stay are saved with pets.

**Paint a Block.** Block ids 63–70 (`CB0`+0..7), tiles 79–86. `cblk[i]` is a `Uint8Array(256)` of palette indexes or null. `encBlk/decBlk` = 128 bytes as base64. `applyBlkTiles` repaints the atlas. Storage `diggyblk`. Survival recipes have a `cb` field and only show when that block is painted.

**Race Kit.** Blocks `GSTART` 71, `GFIN` 72, `GCHECK` 73, `COIN` 74 (shape 5: not meshed, drawn spinning by `drawCoins`), `BOUNCY` 75, `OOPS` 76. `NB` = 77. Tiles 87–94. `stepCourse` runs the clock (`run`), `toCp` sends you back to a checkpoint, `finishRun` stores the best time in `gst.rb`. Flying cancels a run.

**World Cards.** Game slot `card` (`diggy3_card`). `WCF` is the table of 8 choices; `wc` is the card in play, `wcDraft` the one being edited. `applyCard()` writes the rules into `RUL` (`g` gravity, `j` jump, `sp` walk multiplier, `sky`, `crit`, `soft` = no fall hurt) and into `GAMES.card` (`world`, `mode`, `peace`, `gtop`). It runs from `applySave`, `newWorld` and `netEnterWorld`, and resets `RUL` to normal in every other game. Share code = `encCard(wc)` (8 letters) + `encSeed(seed)` (6 letters). `wcStart(card,seed)` makes the world. Code that used to test `game==='sky'`/`'one'` now tests `G.world`, so a card can borrow those lands. To add a choice to an existing rule, append it to that row's list (old codes stay valid). A whole new rule row changes the code length from 8+6, so `decCard` and the `wimp` action must then accept both lengths.

**In rooms.** New events: `tx` (painted blocks), `fin` (race finish toast), `hatch` (visitor asks the owner to hatch a code). New state slot `cs`: 12 fixed slots of critter codes; animals of invented species travel as species number 100+slot. `w0` carries `wc` when the room is a World Card world. A visitor's own painted blocks and rules come back when they leave.

**Storage keys now:** `diggy3`, `diggy3_sky`, `diggy3_one`, `diggy3_flat`, `diggy3_hunt`, `diggy3_card`, `diggycur`, `diggyset`, `diggycrit`, `diggyblk`.

## Friends (multiplayer)

Friends share **the room owner's world**. The owner taps 👫 Friends, then "Start a room", and gets a 5-letter code. Visitors type the code. Up to 6 players. There is no typed chat: eight preset emotes (`EMOTES`) and nicknames from two built-in word lists (`NICK_A`, `NICK_B`), sent as two small numbers. Nothing a player types reaches another player except the room code, which is filtered to A–Z.

**What is shared**: the world (seed + game + every changed block), block edits both ways, player positions (blocky avatars with name tags, dots on the minimap), emotes, time of day, the One Block count, and the owner's animals near the visitors (visitors see them as puppets and can tap them).

**What is not shared**: inventories, hearts, treasure, goals, pets and crops-in-progress are per player. A visitor starts empty-handed in the room and **never saves** while visiting (`netGuest` makes `saveNow` a no-op). When they leave, their own world is loaded again exactly as it was. Everything a visitor builds is kept in the owner's world.

**Transports** (same messages over each; `netOpen` picks the first available, or `Net.force`):

| kind | what it is | status |
|---|---|---|
| `claude` | the Claude artifact `room` capability (`claude.use('room')`, `join('dg-<code>')`, topic `d` for events, presence for state) | written to the documented contract and tested against a mock of it; **not yet tried with two real viewers** |
| `fire` | Firebase Realtime Database over plain REST + `EventSource` (no SDK). Enabled by setting `window.DIGGY_FIREBASE` before the game script | tested against `tests/mock_firebase.py`; **not yet run against a real Firebase project**. See `FRIENDS-SETUP.md` |
| `local` | `BroadcastChannel` between tabs of one browser | tested; this is the fallback when no online transport exists, and the panel says so |

A transport object is `{id, kind, rate, send(event), state(slot, value), close(), trim?()}` and calls back `h.ev(from, event)`, `h.state(from, slot, value)`, `h.leave(from)`. **Events** are things that happen once. **State** is latest-value-wins and may be dropped.

Events (`netEv`): `hello` (visitor asks for the world), `w0` (world header: game, seed, mode, time, chunk count), `w1` (world chunk), `b` (block edits), `e` (emote index), `tap` (visitor tapped an animal), `sleep`, `ob` (One Block count), `full`, `bye`.
State slots (`netState`): `p` = `[x,y,z,yaw,pitch,nickA,nickB,isOwner]` every 100 ms (200 ms on Firebase); `h` (owner only) = `[tod, mode, ob, peace]` every second, which is also the heartbeat visitors use to notice the owner has gone (9 s); `an` (owner only) = up to 24 nearby animals as 8 numbers each, every 400 ms.

Block edits are packed as `index*128 + blockId` in 4 bytes each and base64 encoded (`pack/unpack`), 500 edits per message, so every message stays under the Claude room's 4 KiB limit. **This needs block ids below 128.** `setBlock` and `boom` push to `Net.edits`; `netTick` (every 100 ms) batches them, sends at most 3 messages per tick (edits and emotes first, world chunks after), and drops players not heard from for 7 s. Incoming edits go through `applyRemote` with `Net.applying` set so they are not echoed. All incoming numbers are range-checked and names are never built from received text.

Joining: `netJoin` opens the transport and sends `hello` every 1.5 s until a `w0` arrives (12 s timeout: "No room found"). Edits that arrive during the download are kept and applied after it. `netEnterWorld` saves the visitor's own game, sets `netGuest`, takes the owner's seed, game and diffs, and calls `enterWorld()`. `netLeave` reloads the visitor's own slot.

Rules while a room is open: the owner cannot switch game or start over (they are told to close the room first); the owner can still switch Creative/Survival in the Classic world and visitors follow. Gloops only chase the owner. Visitors cannot feed or tame the owner's animals.

## Data formats

### Block ids (`world` is a `Uint8Array`, index `I(x,y,z)=(y*D+z)*W+x`; ids must stay below 128 for the friends edit packing)

| id | const | notes |
|---|---|---|
| 0 | AIR | |
| 1–36 | GRASS DIRT STONE SAND WOOD LEAF COAL GOLD GEM ROCK PLANK BRICK WATER LAMP RED BLUE PURP COBBLE SBRICK GLASS ROOF SHELF CHEST FLR FLOWY TALLG SNOWG ICE CACTUS PINE BEDB YEL GRN WHITE PUMP MUSH | original set (ROCK = unbreakable floor, y=0) |
| 37 | DOOR | closed door, solid cube |
| 38 | DOORO | open door, thin panel (orientation guessed from neighbours), walk-through |
| 39 | LADDER | thin panel against a solid neighbour, climbable, not solid |
| 40 | FENCE | cutout cube; collision is 1.5 high so it can't be hopped |
| 41/42 | CRYSTAL / CRYSP | emissive (`EMIT`) sky and pink crystals |
| 43 | HAY | |
| 44 | MBRICK | mossy stone bricks |
| 45 | SANDB | sandstone |
| 46 | CGLASS | rainbow glass (checker cutout = see-through look) |
| 47 | CARPET | 1/16-high rug, not solid |
| 48 | SLAB | half-height, solid (`HALF`), player auto-steps onto it |
| 49 | SHELF2 | jar shelf |
| 50 | MELON | digs into 3 melon slices |
| 51 | CAKE | tap to eat (+4 hearts), hold to pick up |
| 52 | BOOM | tap: confetti pop, clears radius 2.6 sphere (not ROCK/CHEST/WATER), chain-pops other Boom blocks |
| 53 | FARM | tilled dirt, made by planting |
| 54–56 | WHEAT1..3 | crop stages (cross-quad plants) |
| 57–59 | CARROT1..3 | crop stages |
| 60 | SPRING | Stone Spring: in survival it never breaks, each dig gives a block (`springDrop`) |
| 61 | GCHEST | golden treasure chest (Treasure Hunt); not placeable, never goes into the inventory |
| 62 | CLOUD | soft white cloud block |

Flag tables (all `Uint8Array(NB)`): `SOLID`, `OPAQUE` (hides neighbour faces), `PLANT` (cross quads), `HARD` (hits to dig at tier 0), `SHAPE` (1 slab, 2 rug, 3 ladder, 4 open door), `EMIT` (full-bright), `HALF`.

### Tiles / atlas

The atlas is 128×256 px: 8 columns × 16 rows of 16 px tiles. `TILES[id] = [top, side, bottom]` tile indices. UVs use `TU=1/8`, `TV=1/16`. Tile 16 is pure white and is used for untextured geometry (creatures, particles, sky) through `UW/VW`. Tiles 74–78 are the spring (top, side), treasure chest (side, top) and cloud. Free tile slots are **25 and 79–127**. Vertex colour > 1.5 in the red channel means emissive (the shader subtracts 2). Creature/sky colours like `[2.95,2.3,2.45]` are therefore glowing.

### Items (not blocks) use negative ids

`-1` apple, `-2` bread, `-3` carrot, `-4` melon slice, `-5` wheat, `-6` wheat seeds, `-7` carrot seeds, `-8` critter cookie (pet treat). Defined in `ITEMS` (`food` hearts, `plant` crop block, `badge` hotbar corner icon). Hotbar order is set by `ITEM_ORDER`. Counts live in `items` (keys are the negative numbers as strings). Treasure 💎 is the `gems` number (recipe/shop kind `'g'`).

### Saves since 30 Nov 2026 (read this first)
Worlds now live in IndexedDB (`diggy-critters`: stores `worlds`, `snaps`, `meta`), several per kind, each with its last three snapshots; blocks are packed as `Uint32` (`index*256+id`). The old `diggy3*` keys below are read once by `migrate()` and never written or deleted. Settings, critters, painted blocks, stickers, the keepsake chest and photos stay in localStorage as before. See NOTES.md, round three, part D. The start card is gone: see part C (My worlds shelf, the "+" page, the "more" corner).

### Save schema (one JSON object per game: `diggy3`, `diggy3_sky`, `diggy3_one`, `diggy3_flat`, `diggy3_hunt`)

```
{ v:3, game, seed, diffs:{ "<worldIndex>": blockId, ... }, gems, mode:0|1, inv:{ "<blockId>": n }, items:{ "-1": n, ... },
  hp, tod (0..1), tier (0..4), goals:{ id:1 }, gst:{ dug, pet }, crops:{ "<worldIndex>": plantedAtPtime }, ptime,
  peace:0|1 (classic only), ob:<One Block digs>, hunt:{t:<seconds>, fin:0|1},
  at:<Date.now()>, P:{x,y,z,yaw,pitch}, pets:[{ s:<SPECIES index>, x, y, z }] }
```
The classic slot keeps the old `diggy3` key, so saves from before the modes existed still load. `localStorage['diggycur']` is the last game played.
Settings are separate (`localStorage['diggyset']`): `{sens:0..4, snd:0|1, mus:0|1, nick:[0..7,0..7], best:<best hunt seconds>}`. They survive "start over".
Saving: `saveSoon()` after edits, an autosave every 6 s of play, and `saveNow()` on `pagehide`/hidden. On load, the saved position is used only if it's inside the world and not inside a block; otherwise the player spawns at the village.
Crops grow on **play time** (`ptime`, 40 s per stage). Up to 5 minutes of time away is credited on load, so recently planted crops have grown when you come back.

## How things work

**World gen (`gen`)**: The biome comes from low-frequency noise (snow < .36 < grass < .66 < desert). Height is `25+10*vn+4*vn`, and water fills to `WL=28` (ice on snow). Ores come from `hash`. Worm caves use the seeded RNG `R`. Then trees, plants, pumpkins and melons (by `hash`). Then up to 3 villages (well, 1–5 houses with open doors, bed, chest, shelves, rug, a pre-grown farm plot and hay). Then `genCaves` makes 2 crystal rooms (the first has a ladder shaft to the surface, marked by a cobble ring, fences and two lamps). Then `genTower` builds the Sky Tower (17 high, ladder inside, chest at the bottom and on top, fence parapet). Finally `diffs` are applied. `villages`, `caves` and `tower` hold positions for spawn, minimap and goals.

**Meshing**: one GL buffer per 16×16×64 chunk. Faces are culled against `OPAQUE` neighbours and same-id neighbours. Vertex format: 8 floats (x,y,z,u,v,r,g,b), and the shade is baked into the colour. Shaped blocks go through `boxFaces` (sub-box, cull only boundary faces). Water's top face is lowered 0.12. Rebuilds are capped at 4 per frame, and `setBlock` dirties the block's chunk plus its 4 neighbours. The sky (sun/moon/stars) is one static buffer drawn with a rotation matrix from `tod` (depth writes off). Clouds are one static buffer drawn twice with an x-offset. Creatures, particles and the selection outline go into the typed `dyn` buffer each frame (one upload, 2 draws).

**Physics (`stepPlayer`)**: the player is an AABB 0.6×1.8 with axis-separated moves and ≤17 ms substeps. Gravity is 24 and jump is 8. When walking into a 1-block step, auto-jump fires; half slabs are a 0.5 step-up. Water swim helps you climb out of the water when blocked. Ladders: forward or jump climbs, back or down descends (without walking off), and with no input you slide slowly. There's a hop at the top. Fly is creative only. Fall damage (survival) applies to drops > 4.5; `P.safe` skips the first landing after a mode switch. Fainting respawns you at the village and brings pets.

**Creatures**: everything lives in `animals`. Land species wander and hop up 1 block. Villagers chat (creative) or open the shop (survival). Gloops (purple blobs with glowing eyes) spawn only at night in survival, near the player (max 5, 3 taps to "poof"), and vanish by day. Fish swim inside water cells. Butterflies flutter around a home point. Pets (`a.pet`) follow when > 3 blocks away, teleport when > 22 blocks away (only while you're on the ground), show a pink heart, max 6, and are saved by `SPECIES` index.

**Survival loop**: dig hits = `max(1, HARD - tier)`. Pickaxe tiers: Starter → Wood (5 planks) → Stone (3 cobble + 2 planks) → Gold (15💎 + 2 planks) → Gem (30💎 + 2 sky crystals). Chests give random loot when dug. Ores give 💎. Leaves can drop apples, and tall grass drops seeds. Hearts regenerate slowly, and a bed skips the night.

## How to add things

**A block**
1. Add a const before `NB` and bump `NB` (the world is `Uint8Array`, so ids must stay ≤ 255).
2. Paint its tile(s) in the atlas painter with a free index (79–127): `tile(74,(x,y)=>[r,g,b])`. Return `CLR` or `[r,g,b,0]` for cutout pixels.
3. Append `[top,side,bottom]` to `TILES` **in id order**.
4. Set flags: `SOLID`, `OPAQUE`, `PLANT`, `SHAPE`, `EMIT`, `HARD`.
5. Add it to `NAMES`, add it to `PLACE` (creative palette and survival hotbar order), and optionally add a recipe or shop entry.
6. If it drops something special, handle it in `breakBlock`. If tapping it should do something, handle it in `act` (see the DOOR/CAKE/BOOM pattern: `!rep` means a single tap, holding digs).
7. If it changes world gen, keep using `R` or `hash`.

**A creature**: add a species object to `SPECIES` (**append only**, because pets are saved by index). Add spawn rules in `spawnAnimals`, add special body parts in `drawAnimal` (keyed by `s.n`), and give it a `say` line. Non-tamable kinds (like fish) should be separate constants, not entries in `SPECIES`.

**A recipe**: append to `RECIPES`: `{o:<blockId or itemId>, k:<count>, c:[[kind,n],...]}`, where kind is a block id, a negative item id, or `'g'` for treasure. Tool tiers use `{tool:n, c:[...]}`. The panel sorts craftable recipes first and greys out the rest.

**A shop item**: append `{o, k, p}` to `SHOP` (p = price in 💎).

**A goal**: append `{id, n, e, need?, st?, surv?}` to the right list in `GOALSETS`. Trigger it with `done('id')`, or count it with `bump('stat')` (completes when `gst[stat] >= need`). Position goals go in `checkPlaces()`. Goal ids are saved, so don't rename them.

**An item**: add a negative id to `ITEMS` and `ITEM_ORDER`. Use `food` for hearts and `plant` for a seed's crop block.

## Testing

```
pip install playwright
python -m playwright install chromium     # or set CHROME=/path/to/google-chrome
sh tests/run_all.sh                       # or run one: python3 tests/t2_survival.py
```
Headless Chrome with SwiftShader WebGL (`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`), a 390×780 touch/mobile viewport, and the file loaded via `file://`. Every script fails a check if any `pageerror` or console error occurs. Screenshots go to `tests/shots/`; look at them.

- `t1_world.py`: screenshots of the house front and inside, the tower outside and top, the crystal cave, the shaft, fish, butterflies, night sky, sun, dusk, landscape.
- `t2_survival.py`: crafting through real taps (planks, wood pickaxe), dig hits per tier (4,3,2,1,1 for stone), shop through a real villager tap and a real buy tap, goals panel, plant → grow 3 stages → harvest, bread craft and eat, tame + follow + teleport, Boom Block, door toggle, ladder climb up the tower and safe descent, tower-top goal, water exit from a pool, Gloops only at night, sleep, cake, melon, hold-to-dig with synthetic touch, apple double-tap eat, landscape panel.
- `t3_creative_save.py`: creative mode, villager chats, fly up and down through the real FLY tap, one-tap dig, hotbar scroll/tap, minimap toggle, settings buttons, sensitivity applied to a drag, save → reload (position, yaw, inventory, items, treasure, tier, pets, goals, crops, settings), crop growth after reload, new world via the real two-tap button, overlap checks in portrait and landscape.
- `t4_blocks_perf.py`: gallery of all new blocks, slab step-up, door places 2 tall, ladder needs a wall, desktop keys (C, G, Esc, W), FPS print.
- `t5_sandbox.py`: runs inside `<iframe sandbox="allow-scripts">` (localStorage throws) and plays.
- `t6_modes.py`: the mode picker, then each game through real menu taps. Sky Island (spawn, starter kit, Stone Spring, falling and coming home, the home patch regrowing, trader-island goal, animals staying on islands), One Block (block always regrows, phases, HUD, bridge helper, creatures and trader popping out beside the block, missing-block recovery), Flat Builder (place goals, cloud-height goal), Treasure Hunt (10 spread-out chests, HUD, hot/cold, finding all, finish toast, timer stop, best time on the menu), Peaceful (no Gloops at night) versus Survival (Gloops), five separate save slots, state kept when switching and after a reload, start-over resetting only the current game.
- `t7_friends.py`: the same room scenario over all three transports. `local` uses two tabs. `claude` uses an in-page mock of the room capability that enforces its 4 KiB limits and delivers `sameTab` echoes. `fire` starts `mock_firebase.py` on port 8765 and uses separate browser contexts, so the two players have separate storage. Checked on each: room opens, visitor joins by typing the code, the owner's earlier edits arrive, both see each other, movement, block edits both ways, a Boom Block, an emote, shared animals, name tag. Also: short code, unknown code (times out), leave, rejoin, owner cannot switch world, closing the room sends visitors home, a 3,000-edit world arriving over the 4 KiB transport, the visitor's own save left untouched, the visitor's blocks kept in the owner's save, room full at six, and the owner vanishing without a goodbye.
- `t8_make.py` (53 checks): ✨ hub, Critter Maker (parts, codes, save, hatch, reload), pet panel, riding, gliding, stay, sniffer, crop helper, Gloop guard, Paint a Block, Race Kit (clock, coins, checkpoint, finish, best time), survival crafting of the new blocks, HUD overlap, and a two-player room over the mock Firebase (critters, painted blocks, finish message, visitor hatching).
- `t9_cards.py` (21 checks): World Card panel, each rule measured in play (ground, gift, critter count, starry sky, moon jump height, soft landing), reload, share code giving the same land, bad code refused, classic world untouched, hills / only-my-critters / one-block cards, and a room visitor getting the owner's card and their own rules back.
- `mock_firebase.py`: a small stand-in for the Firebase REST + streaming API. It is only a test double: no auth, no rules, no persistence.

`__dbg` also gives `game`, `GAMES`, `play(id,mode,peace)`, `loadGame`, `Net` (set `Net.force='local'` to pick a transport), `netHost/netJoin/netLeave`, `sendEmote`, `ob`, `obAdvance`, `obPhase`, `PHASES`, `OB`, `hunt`, `huntSpots`, `huntCount`, `skyIsl`, `home`, `voidW`, `peace`, `netGuest`, `done`.
`__dbg` gives you `P` (player), `inp` (virtual input), `act(place,rep)`, `getBlock/setBlock`, `B` (block ids), `animals`, `villages`, `caves`, `tower`, `hp`, `setTod`, `setSel`, `inv`, `items`, `gems`, `tier`, `goals`, `gst`, `crops`, `addTime(sec)`, `setMode`, `needHits`, `RECIPES`, `craft(i)`, `SHOP`, `buy(i)`, `openPanel/closePanel/panel`, `feed`, `pets`, `saveNow`, `spawn`, `newWorld`, `seed`, `topSolid`, `renderHot`, `hotList`, `paused`, `sets`, `parts`.
Note: SwiftShader runs at a low frame rate and `dt` is capped at 50 ms, so game time runs slower than wall time in tests. Waits in the scripts are generous for that reason. When you teleport the player in a test, also set `P.fallTop=P.y` and `P.vy=0`.

## Known issues / limits

- Only tested headless (SwiftShader) and through Playwright touch emulation. **Not yet profiled on a real phone.**
- Water is static (no flow) and there's no light propagation. Emissive blocks glow themselves but don't light their surroundings, and caves are as bright as the surface.
- Creative mode is always daytime (the sun sits where survival time left it). Stars and moon only show in survival at night.
- The closed door is a full cube. The open-door and ladder panel orientation is guessed from neighbouring solid blocks.
- Animals treat a slab as a full block (they stand 0.5 above it). Placing a block on a slab's top face leaves a half-block gap.
- Ordinary animals are re-randomised on every load (only pets are saved). Chests placed in creative can be "looted" in survival.
- At the top of a ladder you need to push forward (the hop) and then step sideways. Fences block it straight ahead on the tower.
- Toasts are a single line, so a newer one replaces the older one (goal toasts are delayed 120 ms so they win).
- The minimap heightmap is rebuilt at most every 2.5 s while the world changes (a full scan of 16k columns).
- Some seeds have very little water, so fish fall back to shallow water.
- Clouds can be entered when flying high (you see white).
- A manifest/icon was intentionally skipped.
- Friends, not yet proven for real: the `claude` and `fire` transports have only run against mocks. The first real two-device test of each is still to do. Expect to adjust details (for example Firebase rules, or Claude room send rates).
- Friends: Firebase anonymous sign-in tokens last an hour and are not refreshed, so a session longer than that will stop sending. There is no owner hand-over: when the owner leaves, the room ends.
- Friends: inventories, hearts, goals and pets are per player. Visitors start with nothing in a survival room. Gloops only chase the owner. Visitors' crops grow only while the visitor is there.
- Friends: two players editing the same block in the same instant can end up seeing different blocks there until one of them edits it again (last message wins per client, no ordering).
- Friends: name tags show through walls (on purpose, so friends can find each other).
- Sky worlds: the world edge is an invisible wall 64 blocks out. Water is not available in Sky Island or One Block.
- Treasure Hunt: flying is off, but a Boom Block next to a golden chest will not break it (on purpose).

- Make your own: all of it has only run in headless Chrome. Nobody has yet drawn a block or built a critter with a real finger on a real phone; check the paint grid and colour buttons for size.
- Critter Maker: critters are built from boxes, so some part mixes look odd (that is part of the fun, but "No head" with "Horns" floats the horns on the body). Saved-critter wild spawns are 20% of animals, 100% with the World Card rule.
- Riding: the rider is not drawn (first person only). Friends see the pet move but not who is on it.
- Race Kit: one course per world is assumed. With two start blocks the nearest one you step off wins. Best time is per world, not per course.
- World Cards: one World Card world at a time (making a new one replaces it, after a second tap). "Flat ground" only applies to flat land. Always starry in creative dims the light but Gloops still only come in survival. A share code copies rules and land, not buildings.
- Paint a Block: 8 blocks per player, shared by all of that player's worlds. A World Card with "My painted block 1" ground falls back to grass if block 1 is empty.

## Prioritised backlog

**Next "make your own" ideas (not built):** music blocks you step on to play a tune; a photo mode that saves a picture; a sticker book of every critter met, including friends' inventions; more World Card rows (water level, giant trees, block rain); several saved World Card worlds; a gallery of featured share codes curated by you on the website (no user uploads, so it stays safe).


0. **Friends, for real**: follow `FRIENDS-SETUP.md`, then test two phones on your own site with a real Firebase project. Add token refresh, and consider owner hand-over. In the Claude artifact, open it on two devices and try a room.
1. Real-device performance pass (iOS Safari, mid-range Android): time `buildChunk`, consider greedy meshing for top faces, `Int16` vertex packing, and capping per-frame `dyn` size. Check battery and heat.
2. Simple light: darker caves with crystals/lamps giving falloff (per-vertex light baked at mesh time).
3. Openable chests with a small storage UI (instead of loot-on-dig); a keepsake chest for keeping favourites.
4. Pet tricks: sit/stay toggle by tapping while holding nothing, preset pet names (pick from a list, no text input), and pet beds.
5. More structures: a beach shipwreck, desert sand temple, snowy igloo (each with a chest and a goal).
6. Villager professions (farmer, builder, baker) with different shops. Let players sell crops for 💎.
7. Weather: gentle rain or snow particles and a rainbow after rain.
8. Flowing water and a bucket. A boat for the lake.
9. More goals and a sticker book of all critters seen.
10. A PWA manifest + generated icon + offline service worker (check hosting first).
11. Save slots and an export/import save code (text the kid can copy).
12. Accessibility: a bigger-buttons toggle, a left-handed layout, and a reduced-motion option for the confetti.
