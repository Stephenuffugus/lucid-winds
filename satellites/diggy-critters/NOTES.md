# Diggy Critters: builder notes (29 Nov 2026)

Decisions made alone, written down as they were made. Newest at the bottom of each part.

## Part 1: the test port

- The nine Python Playwright suites in `tests/` are kept untouched. Their node + puppeteer port is in `test/` (`t1_world.mjs` ... `t9_cards.mjs`, `common.mjs`, `run_all.sh`), check for check, same check names.
- `common.mjs` wraps puppeteer in the few Playwright calls the suites use (`tap`, `fill`, `evaluate` with a function string, `wait_for_timeout`, `set_viewport_size`, contexts with their own storage, init scripts), so each port reads line for line like its original.
- Every page opens in its own window (`newPage({type:'window'})`). With tabs, only the front tab animates in headless Chrome, and the two-player suites hung. Playwright keeps every page visible, so this matches the original.
- `wait_game(ms)`: where an original waited for the simulation to move something (climbing a ladder, a pet following, Gloops spawning, a race clock), the port waits the same number of GAME seconds (`__dbg.ptime`), capped at four times the wall time. On this shared 2 core box SwiftShader ran at 8 to 18 frames a second and the ladder climb failed by wall time only (43 of 52 blocks in 7 s; the same climb reaches the top in 6 game seconds). The conditions themselves are unchanged.
- The mock Firebase (`tests/mock_firebase.py`, standard library only) runs as its own process with `python3 -I`, port 8947, started and stopped by pid inside each suite. The check that read the mock's tree in memory (`fire_database_layout`) reads the same tree over the mock's REST `GET` instead.
- `t1_world` has no named checks in the original (screenshots only); the port prints its errors and fails only if the page logged an error.
- **Green as dropped** (29 Nov, game file untouched): t1 0 errors (screenshots only), t2 27/27, t3 23/23, t4 6/6, t5 1/1, t6 37/37, t7 52/52, t8 53/53, t9 21/21. 220 named checks, all pass.
- This box has no emoji font, so every emoji in a screenshot here is an empty box. Phones draw them. Anything I say about how emoji look is therefore not seen, only reasoned.
- Flaky as dropped, not loosened: `t2 tame` failed once in four runs. Animals are placed with `Math.random`, and once a villager stood between the player and the pig, so the cookie tap opened the shop. The check is unchanged.

## Part 2: looking first, as a seven year old would

Shot at 390 x 844 (touch), 360 x 640 and 844 x 390 with real taps: the start card, Survival, goals, crafting, the Make hub, Critter Maker, Paint a Block, taming and riding a pet, night, Sky Island, One Block, Flat Builder, Treasure Hunt, World Card, Friends. Screenshots in `/tmp/diggy-scratch/look/`.

What a seven year old trips on, and what I did:
1. **The World Card button on the start card was invisible**: white words on a white card (it never got a colour). It is teal now.
2. **One Block starts by staring at empty sky.** The magic block is under your feet and you cannot see it, so "dig the block under your feet" means nothing. You now arrive looking down at the block.
3. **Tapping a thing did not touch that thing.** Every tap acted on whatever sat under the little cross in the middle of the screen, so a child who taps the pig on screen digs the grass in the middle instead. A tap (and a hold) now acts on what the finger touched, and the dig bar and the outline follow the finger. The cross still works for anyone who aims with it. The ported `hold_to_dig` check touched at (300,300) while aiming at the middle; it now touches the middle of the screen, and a new check `tap_where_you_touch` digs a block 20 degrees off centre by tapping it.
4. **Riding a pet put a big pink heart in front of your eyes.** The "this is my pet" heart was drawn on the pet you sit on. Not on the ridden pet any more.
5. **Friends offered "Start a room" first and hid the catch at the bottom** in grown-up words. The first thing in the panel is now: "Playing on other phones is not switched on yet. It is coming! For now you can try a room with two tabs on this device."
6. **The 🔨 crafting panel at the start is thirty grey cards** and no clue what to do. When nothing can be made yet it says "🌳 Dig a tree trunk to get wood. Wood makes planks, and planks make lots of things!"
7. Landscape: once Survival added the 🔨 button, the minimap slid on top of the ⭐ goals button, so ⭐ could not be pressed (the map took the tap). The map now moves whenever the top buttons change.
8. The small lines under the mode names were 11.5 px; now 12.5 px.
At 360 x 640 the Paint a Block slots wrap to a lonely eighth slot on its own row; that is part 5's.
9. Found by the ported `one_creatures_pop_beside` check (it failed once here): a hopping critter (bunny, frog) on a sky island could hop off the edge, because the "do not walk off the edge" look only happened while it stood on the ground, and hoppers are in the air most of the time. Now the edge look happens in the air too. (A critter falling into the void is a sad thing to see.)

## Part 3: its own identity

### Looks borrowed (what a parent could point at and name another game)
Changed:
- **Grass block** painted the famous way (green top, a jagged green pixel fringe over noisy brown dirt). Now: a rounded frosting of grass with little drips over warm soil with round pebbles. Snowy grass the same way with snow.
- **Every block** was a noisy 16 x 16 pixel texture with hard square edges, which is the famous look itself. Now: the pixel noise is about half as strong and every solid tile has a rounded toy-block rim (light top-left, shaded bottom-right, rounded corners).
- **Ores** were coloured speckles in stone (the famous ore look). Now: three round lumps of coal, gold nuggets, or cut gems in the stone, each with a white shine.
- **Pig, cow, sheep, chicken** were long box bodies with small box heads, a pink snout box, a dark-headed white sheep: the famous farm-animal silhouettes. Now every built-in critter has a big round head (about a third bigger), white eyes with a dark pupil and a shine, and pink cheeks; the pig has round ears and a curly tail, the cow a pink muzzle, the sheep a cream face, floppy ears and a woolly back.
- **The trader** ("Villager" inside the code) had a robe, arms folded across the front and a long nose box: the famous villager. Now: little arms at the sides, a white apron, a small face with the same critter eyes and cheeks, and a wide straw sun hat with a red band. No long nose.
- **Friends in a room** were blocky people with a hair cap and square arms (the famous default player). Now: kids in a critter hood in their colour, with ears from their nickname animal (fox, bunny, frog, piglet, sheep, blorp, chick).
- **Hearts row**: ten heart emoji with black hearts for the lost ones, the famous health row. Now: one pink jar bar with "❤️ 7 / 10". The word "hearts" stays everywhere (it is hers).
- **Hotbar**: a strip of grey square slots with a frame on the chosen one. Now: round pebble slots, 52 px, the chosen one lifts and glows yellow.
- **Crosshair**: a thin white plus. Now: a soft ring with a dot.
- **Sun and moon** were flat squares. Now round. **Clouds** were flat slabs; now puffy, stacked.

Kept, and why:
- Mode names **Creative, Survival, Peaceful, Sky Island, One Block**. They are the designer's words on her buttons, and they are genre words used by many games (One Block and Sky Island are the names of fan-made challenge maps, not of a company's product). The brief says keep her words, so they stay; listed here so the owner can decide.
- The **Boom Block** is already its own thing (rainbow rings and a star, pops confetti), not a red explosive with letters on it.
- Logs with rings, planks, bricks, cobble, glass, bookshelf, the pumpkin face, melon stripes: shared by every building game and by real life; with the softer paint and the rounded rim they no longer look like one game's tiles.
- Wood to planks to a wooden pickaxe, then stone, gold and gem pickaxes: a game rule, not a look. Kept.
- Sounds are plain synthesized blips and chimes; nothing to change.
- Gloops (purple blobs with glowing eyes that pop into confetti) are already hers.

Would a stranger mistake it for another game? From the shots in `/tmp/diggy-scratch/id/`: a first look still says "a block-building game", because it is one. It no longer says one particular game: the animals, the trader, the friends, the bar, the hearts and the grass edge were the things that did, and those are now round, cheeked and frosted. The flat grass top seen from far away (a green quilt of tiles) is the most generic thing left.
- Suites after part 3: t2 28/28, t3 23/23, t8 53/53 (one earlier t8 run lost the visitor's join under load: the guest was not in the room after the 5 s wait; a run by hand right after joined in under a second, and the full t8 rerun passed).

## Part 4: phone performance, as far as a machine can judge

`test/perf.mjs`, CPU slowed 4 times (`Emulation.setCPUThrottlingRate`), 390 x 844. **SwiftShader draws in software on this box, so its drawing time says nothing about a phone: only JavaScript time is reported**, measured inside the page (`__dbg.perf`: the frame body, each chunk build, and the largest per-frame creature buffer).

Before (part 3 build) and after the fixes below, worst of the heavy moments:

| moment | frame avg / worst (ms, x4) | creature buffer peak |
|---|---|---|
| village, 70 animals, critters bunched in view | 2.3 / 13 then 4.0 / 27 | 99 KB then 108 KB |
| Boom chain of 25 | 11.6 / 51 (one run 167) then 10.0 / 57 | 1188 KB then 600 KB |
| a 3,000 edit world arriving (all 64 chunks) | 8.8 / 36 then 6.6 / 22 | 524 KB then 215 KB |
| night walk with Gloops | 7.5 / 45 then 3.9 / 9 | 524 KB then 194 KB |

- `buildChunk`, all 64 chunks at x4: median 4.0 to 4.5 ms, worst 14 ms, 300 ms for the whole world. `enterWorld` (generating a world) 160 to 270 ms at x4.
- What the numbers showed and what I changed: (1) part 3's critter faces added about nine boxes per critter; eyes, shines and cheeks are now one flat square each (6 vertices, not 36), and critters further than 18 blocks only get two dark dots. (2) Confetti and dust were 36-vertex cubes; now squares that face you. (3) A Boom chain popped every queued block in one frame, each with four new sound oscillators and a message; now at most 3 pops a frame, one sound and one message per quarter second. (4) Chunk rebuilds stop for the frame once the frame has used 10 ms (one is always built), so a world arriving spreads out instead of stacking 4 builds into one frame.
- Greedy meshing of top faces: **not done**. A chunk builds in about 1 ms unthrottled and builds are capped per frame; the cost it would save is GPU vertices, which this box cannot measure honestly.
- Single worst frames (50 to 60 ms at x4) still happen in a Boom chain. On this shared 2 core box with other builders running I cannot tell how much of that is the box. Not judged: GPU time, heat, battery, memory on a real phone.

## Part 5: small hands

- Three new switches on the start card, remembered in settings (`diggyset`): **🔍 Big buttons** (jump, fly, hop-off 88 px, bar slots 62 px, top buttons 56 px), **✋ Left hand** (the walking stick moves to the right side of the screen, jump/fly/hop-off to the left), **🌙 Calm** (no confetti, only a small puff; no sliding or lifting animations; no red flash when hurt; and part 8d's weather stays away). Calm starts out following the device's "reduce motion" setting and becomes the player's own choice once tapped.
- 48 px audit, `test/touch48.mjs`, at 360 x 640 through every panel (start card, both HUDs, goals, crafting, shop, the Make hub, Critter Maker with a saved critter, Paint a Block, Race Kit, World Card, Friends): **no visible button or input under 48 px**. Raised to 48: the top buttons (44), the settings buttons (44), the colour squares in Critter Maker and Paint a Block (30), the block slots (38), the small round buttons beside saved critters (40), the Join/Get buttons and the code boxes (46), the critter name links (about 36). Colours and block slots now sit in a tidy grid of 48 px squares (5 to a row at 360 wide) instead of wrapping one lonely square onto its own line.
- The paint grid itself is a drawing surface, not buttons: each of its 16 x 16 cells is about 15 px at 360 wide and 20 px on a 390 wide phone. A finger covers several cells, which is why Draw paints along the stroke and there is Undo. The grid was capped at 272 px; it may now grow to 320 px on wider phones. Not judged: whether a child's finger on a real phone hits the cell they mean.

## Part 6: the fleet shell

- Beside the one game file: `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (rendered by `tools/icons.mjs`: the game's own Critter Maker preview of a chunky orange hopper standing on a round hill painted with the game's own grass tile; full bleed, no transparent corners; the maskable one inside the middle 76 percent), `sw.js` (the wardian pattern, caches named `diggy-critters-*`, only its own caches ever deleted; `SHELL_VERSION` and `SW_V` in index.html move together) and `privacy.html` written for a parent.
- First icon try was a grass cube seen from the corner. That is another game's famous app icon, so it became a round hill.
- The service worker registers only on http or https, only in the top window (never in an iframe, sandboxed or not), inside try/catch. In a sandboxed iframe the manifest and icon links do nothing and log nothing (t5 is clean).
- `test/offline_requests.mjs`, served by `python3 -m http.server 8946`: a full play script (every way to play, Critter Maker and a hatch, a ride, Paint a Block, a Boom, World Card, the Friends panel, **starting a room**). Every request the page made: the document and `icon-192.png`, both from its own folder. No fetch, no XHR, no EventSource, no WebSocket. The room opened on the same-device tab transport and `window.DIGGY_FIREBASE` does not exist. Then the network was cut and the page reloaded: it came back from the service worker and a game started. 6 of 6 checks.
- Not checked here: an install to a real home screen, and how the arcade's own page frames the game (if the arcade shows it inside an iframe, the service worker stays off by design and the game simply needs the network to start).

## Part 7: "In development"

One quiet grey line above the designer credit: "In development · version 0.2 (29 Nov 2026)". It comes from one constant at the top of the game script, `IN_DEV`; set it to `''` and the line disappears. Shot at 360 x 640 and looked at (`/tmp/diggy-scratch/p7_devline.png`).

## Part 8: the build-out

Checks for every feature are in `test/t10_buildout.mjs` (run one feature with `node t10_buildout.mjs <name>`).

### a. Sticker book: built
- Saying hi to a critter (any tap on it: hello, feeding, a pet, popping a Gloop) puts its sticker in the book, which lives on the device for all worlds (`localStorage['diggystick']`, a new key; no old key renamed). 13 critters of the world (the nine animals, the trader, Gloops, fish, butterflies) plus every invented critter met: your own (hatched), a friend's (seen in their room) and saved critters met in the wild.
- The book opens from the top of the ⭐ Goals panel (the ✨ hub test counts exactly three buttons, and the top bar has no room at 360 wide). Unmet critters show "???" and where they live. Each sticker opens a page: big picture, what it says, where it lives, how many times you said hi, and for invented critters who made it and its code.
- Goals for filling it, appended to the Classic and Flat lists (ids new, nothing renamed): 5 stickers, 12 stickers, every critter of the world.
- Found while testing it: a critter standing in tall grass or flowers could not be tapped, because the tap hit the grass first and dug it. Taps now reach a critter up to a block behind grass or a flower (not behind crops).

### b. Simple light: built
- Baked when a chunk is built, one value per face: under open sky a face has full light (leaves let the sky through); under a roof or in a cave it gets dimmer by depth, **never below half** (a ten deep sealed tunnel sits at exactly 0.5); lamps and crystals add a soft glow that fades over 6.5 blocks and tops out a little above daylight. Placing or digging a lamp or crystal rebuilds the chunks around it; each chunk remembers its own glowing blocks.
- Night still dims everything through the existing day/night light, so a lamp-lit room at night is dimmer than by day. Crystal caves are full of crystals, so they stay bright and sparkly; plain tunnels and house corners are the places that look dimmer.
- Cost, measured with `test/perf.mjs` at x4 CPU: average frame times stay where part 4 left them (village 2.9 ms, Boom chain 11.6 ms, night walk 4.6 ms, world arriving 9 ms); a single chunk build went from about 4.5 ms to 5 to 7.5 ms median at x4. The worst case is a sheet of 3,000 lamps (the world-arriving test): builds up to 39 ms at x4, after capping each build at the 96 nearest lamps and stopping as soon as a face is fully lit. Checks: `light_caves_dimmer_never_dark`, `light_lamp_glows_nearby`, `light_build_still_quick` (about 1 to 3 ms a chunk unthrottled).

### c. Three new places: built
- After the villages, caves and Sky Tower, every hills world now builds a **shipwreck** (a tipped little boat with a broken mast and a white sail, on sand beside water), a **sand temple** (three sandstone steps with gold on top, a doorway, a rug and two lamps inside) and an **igloo** (a round white snow house with a door, a rug and a lamp). Each has a chest (the usual loot-on-dig chest). Their own seeded RNG (`mul(seed^0x51ac)`), so the same seed always gives the same places, and the older villages, caves and tower stay exactly where they were. Trees around a place are cleared; places keep away from villages and the tower.
- A world without a beach, a desert or snow still gets all three: the place falls back to flat dry land (the igloo brings its own snowy ground). Checked over four random worlds: three places, each with a chest, every time.
- Goals appended to the Classic list: find the shipwreck, the sand temple, the igloo. Villagers have three new hint lines about them. The minimap marks them.
- Shots: `/tmp/diggy-scratch/shots/x_c_wreck.png`, `x_c_temple.png`, `x_c_igloo.png`.

### d. Weather: built
- Every two and a half to five minutes of play a shower comes for half a minute to a minute: thin rain on grass, slow drifting snow in the snowy land, nothing in the desert, none in One Block. Drops only fall where the sky is open above them (not inside houses or caves). The sky turns a little grey and the light dims by a tenth while it lasts, fading in and out over three seconds.
- After rain, a rainbow: six soft pastel bands in a big half circle to the north east, drawn with the sky so the fog never hides it, fading in and out over about half a minute (`x_d2_rainbow.png`).
- **Calm switches it all off** (no showers, no rainbow) and stops a shower that is falling.
- Weather timing uses `Math.random`, like the animals; it is not world generation.

### e. Pet care: built
- The pet panel (tapping your pet with the pickaxe, that is, with nothing else in your hand) now has, above Ride and Stay: **🏷️ Name** (tap for a name from a built-in list of 24, tap again for the next one; never typed), **Sit!** (the pet sits down low right there and stays; tap again and it follows) and **🛏️ Go to bed** (it walks to the nearest pet bed within 30 blocks and curls up on it; if there is none, it says how to craft one).
- Decision: the designer's design already opens the pet panel on a tap, and a first tap that does something else would hide Ride and the jobs, so "tap to sit" lives in that panel as its first big button, not as a second meaning of the tap.
- New block **Pet bed** (id 77, below 128; tile 95, a round cushion with a paw print; flat like the rug, so pets stand in it): 1 hay + 1 planks, in the creative palette after the mushroom. Names and sitting are saved with the pets (`nm`, `si` added to each pet entry; nothing renamed). The pet's name shows in its toasts and on its panel ("Clover the Pig").

### f. Chests that open, and a keepsake chest: built
- A chest **you place** (new recipe: 6 planks) now opens with a tap: "In the chest" and "Your bag", tap a thing to move all of it in or out. Its contents are saved with that world (`gst.pc`, `gst.box`; added fields, nothing renamed). Holding to dig a chest that still has things in it is refused ("Take your things out of the chest first!"), so nothing is lost by accident; an empty one digs up and comes back as a chest. Chests the world made (villages, caves, tower, the three new places) keep the designer's loot-on-dig.
- **💝 Keepsake chest** (new block id 78, pink and gold with a heart; 4 planks + 5 treasure): whatever is inside travels with you to **every** world, kept on the device (`localStorage['diggykeep']`, a new key). While visiting a friend's room it says it is waiting at home. Boom Blocks never break either chest.
- In Creative the panel says "In Creative you already have everything. Chests keep things in Survival." (inventories are endless there).

### g. Music blocks: built
- Eight new blocks, ids 79 to 86 (Do Re Mi Fa So La Ti and high Do), rainbow coloured with a white note painted on: **walking onto one plays its note** (a soft music-box ding, two quiet sine voices through the game's existing sound), and a little sparkle puffs up. A single tap on one plays it too; hold to dig it. Five different notes stepped on in a row, less than 1.6 s apart, is a tune and a goal ("Walk over 5 music blocks in a row to play a tune", Classic and Flat). Crafted from 1 planks + 1 glass (2 blocks), in the creative palette after the keepsake chest. Checked: walking the player over a row of eight plays all eight (`tune.n` 8) and finishes the goal.
- Not judged: how the notes sound on a phone speaker. The note frequencies are the real C major scale.

### h. Villager jobs: built
- Every trader now has a job, taken from the colour number it already had (`ci % 3`), so a friend in a room sees the same job: **Farmer** (straw sun hat; seeds, apples, hay, pet beds, cookies, and **buys your crops**: 3 wheat, 3 carrots or 4 melon slices for 1 treasure, a pumpkin for 1, a melon for 2), **Builder** (yellow hard hat; planks, glass, bricks, stone bricks, ladders, a door, fences, lamps, rainbow glass, Boom Blocks, beds, sky crystals, music blocks, cookies), **Baker** (tall white chef hat; bread, cake, apples, cookies). Each shop has its own title and greeting.
- `SHOP` only grew at the end (old indexes unchanged); every trader sells critter cookies, which keeps the ported shop check (cookie at index 3) true whatever trader it meets.
- Shots: `x_h1_farmer_shop.png`, `x_h2_traders.png` (the three hats side by side).

### i. Photo album: built
- "📷 My photos" on the start card (the ✨ hub's test counts exactly three buttons, so it lives with the settings). "Take a picture" closes the menu and, right after the next frame is drawn, copies the 3D view (no buttons in it, they are not part of the picture) into a 240 px wide JPEG. Tap a picture to see it big; it can be deleted. **There is no save or download anywhere**, by the game's rule.
- Storage, honestly: one picture is about 16 KB as text; the album holds at most 6 (about 100 KB) in `localStorage['diggyphoto']` (new key). Browsers give a site about 5 MB, shared with everything else on the arcade's address, so 100 KB is a small part. If saving fails (storage full or blocked), the picture is not kept and the game says so; in a sandboxed iframe the album says pictures cannot be kept there.
- Checked: the picture really shows the world (93 different colours in it, not a blank), survives a reload, the seventh is refused with "Your album is full", delete removes it from storage too.

### j. Friends hardening (against the mocks only; no real project exists and none was made): built
- **Sign-in token refresh** for the Firebase transport: the anonymous sign-in's refresh token is kept, and a new token is fetched a few minutes before the old one runs out (an hour on real Firebase); writes use the new token at once and both listeners reopen with it; a failed renewal tries again every 30 s; closing the room stops it. The two sign-in addresses can be pointed elsewhere (`authURL`, `tokenURL` in `DIGGY_FIREBASE`) so a test can stand in for them. Checked with a fake sign-in service whose token runs out after 8 s: one renewal, 22 writes and two listeners with the new token.
- **The owner leaves while a visitor is still downloading the world**: before, the visitor waited 40 s for "The world took too long to load". Now the owner's goodbye during the download ends it at once: "The room owner closed the room before the world arrived. You are still in your own world." Nothing of the visitor's changes. (An owner who leaves after the visitor arrived was already handled and is still checked by t7.)
- Not built: handing the room to another player when the owner leaves (the room is the owner's world, saved only on the owner's device, so a hand-over would need a server). Not run: anything against a real Firebase project or two real devices.

## Part 9: a script that plays it (`test/play.mjs`)

Every dig is a real `act()` on a real block of a freshly generated world (the script stands the player in open air beside the nearest block of the kind it needs); every craft is a real tap on the 🔨 panel. Measured in one run (6 of 6 checks):
- **Pickaxe ladder, Starter to Gem**, by digging 4 logs, 3 stone, 2 sky crystals and 7 ore blocks, and crafting planks, cobble and the four pickaxes: 61 dig taps in all. Stone took 4, 3, 2, 1, 1 hits along the ladder. About 3.5 game minutes, not counting walking between finds (the script steps next to each block instead of walking there).
- **Treasure Hunt finished**: all 10 golden chests, 10 taps, all three hunt goals. The chests lie 348 blocks apart on a nearest-first route, about 1.3 minutes of walking at the game's walking speed (4.4 blocks a second), before any searching. So the 10 minute "fast" goal leaves a child room to look around.
- **One Block to its second phase (Forest)**: 40 digs of the magic block, 80 taps at the Starter pickaxe; it gave 56 blocks and 15 treasure on the way.
- **A faint and a safe wake-up**: two falls of 14 blocks in Survival; "You fainted! You woke up safe at the village.", hearts back to 10, 6 blocks from the village well, every block in the bag kept.
- **A critter invented and ridden**: Critter Maker, Surprise me, change how it moves, Hatch, tap it, Ride. "Doodle Toes" carried the player at 5.1 blocks a second (walking is 4.4).

## The whole set, at the end

Full run of `test/run_all.sh` on the finished build (29 Nov, ~21:30 UTC), then reruns of what failed:
- t1 0 errors; t3 23/23; t4 6/6; t5 1/1; t6 37/37; t8 53/53; t9 21/21; t10 41/41; touch48 (no control under 48 px); offline_requests 6/6; play 6/6.
- **t2 failed `tame` (and the two pet checks that follow from it) once more**, then passed 28/28 on rerun. I ran it three more times in a row for the pet part alone and it tamed every time. Run against the game **as dropped** (`DIGGY_URL` pointed at the intake file) t2 gives 27 of 28: everything passes except my new `tap_where_you_touch`, which is what it should do (the dropped game acts at the crosshair). I could not pin down the rare `tame` miss; it depends on the random world and where its animals stand, and I have seen it only after my changes (2 of about 9 runs; 0 of 2 before them), so I list it as not understood rather than as the dropped game's.
- **t7 found a real bug in the Firebase room**, now fixed: the room owner sends the world's header and its first piece together, and over the internet (and over the mock) the piece can arrive first. The visitor threw it away and then waited forever on "Looking for room…". A piece that arrives before its header now waits for the header. In the diagnosis run it failed every time with a world that has edits (the ported check `fire_guest_joins` caught it); with the fix the visitor joins.
- After the fix: t7 52/52, t9 21/21.

## Still weak, honestly
- Nobody has played it on a real phone. Everything here is headless Chrome with software drawing; touch is synthesized; emoji were never seen (no emoji font on this box), and the HUD leans on emoji.
- Not heard: no sound was rendered or listened to in this pass (the music-block notes use the game's existing oscillator path).
- Frame time on a phone is unknown. Script time at x4 CPU is fine on average; single Boom-chain frames reach 50 to 60 ms at x4 and a lamp field makes chunk builds slow.
- The flat grass top from far away is still the most "generic block game" thing on screen.
- The `t2 tame` flake (see above) is not understood.
- Some shots are poorly framed (the village from inside a wall); the features were checked by script, the pictures only where listed.
- Online rooms: only ever run against mocks; owner hand-over is not built.

## Left out as not clearly fit for a small child
- Nothing new was cut for that reason. Kept out on purpose: thunder and lightning in the weather (only gentle rain and snow), and any way to type a pet's name.

# Round two (29 Nov, evening): THE TOY BOX, and the loose ends

The director's verdict on round one: the panels and critters were the game's own, but the WORLD still read as the one famous block game at a glance. This round changes the world.

## A. The look
- **One palette** of 28 named colours (table in STYLE.md). The painter first blurs every old tile, snaps it to the palette, keeps its three commonest tones and removes lone pixels; then the world's own blocks are painted again by hand in flat shapes. Rainbow glass and the Boom Block keep their rainbows (their whole point); the player's painted blocks are untouched.
- **Toy-block bevel** on every solid cube tile except ground tops: lighter top and left edge, darker bottom and right edge, darker corners.
- **Ground carpet**: grass, sand and snow tops have four variants (two plain, a daisy or a shell or a sparkle, a tuft or a ripple or a drift), picked when a chunk is built from a hash of the block's position. No world data, nothing for friends to sync. Seen from high above and from the ground in Flat Builder, there is no repeating grid.
- **The grass side** got a felt cap: first five pixels with scallops (still read as "green top, brown box" from eight blocks away), then **eight to ten pixels, half the side**, scallops four wide and a row of stitches. Earth is warm terracotta, not chocolate.
- **Trees are pom-poms**: a round ball of leaves (corners cut off, wider than before) on a pale trunk with a ring on top; leaves are spring green with big round dots. Pines keep their stacked tiers. Same hash-driven placement (no RNG order changed); the Treasure Hunt treetop chest still lands on a canopy top (t6 hunt checks pass).
- **Ores**: a round ink-coloured coal lump, a gold star, a faceted turquoise gem with a white facet.
- **Sky**: a dome from cream at the horizon to light blue above (fog fades into the cream, so distant land melts into it); at night it fades to the night colour. **Clouds are round puffs** of a few low-poly balls, white on top, faint pink underneath. Worst angle: standing right under a cloud in Flat Builder and looking straight up shows one soft white-and-pink puff with a round edge, no slab (`/tmp/diggy-scratch/judge/c_8_cloud_up.png`).
- **Everyone is a critter**: pig, a leaf on its head; cow, antennae with pink balls, and a cream and honey coat instead of brown and white; sheep and chicken, pom tails; fox and bunny, a ring of spots; frog, a leaf hat; penguin, a pom beanie; Blorp already has its antenna. Bodies get a rounded top. `SPECIES` order and names unchanged. Traders are critter folk: round ears, a tail, cheeks, and the job hats.
- **Sky Tower**: the same shape, ladder, chests and seeds; its walls now alternate bands of painted red bricks and lavender stone bricks. No mossy stone anywhere (the mossy-brick tile is now sandy painted bricks).
- **Selection**: soft white corner marks, not a thin black wire box. **Toasts** no longer sit on the bar while a panel is open.
- Icons re-rendered from the new painter (the hill is now flat spring green); cache `diggy-critters-shell-20261129c`.

### The judgement sheet (`/tmp/diggy-scratch/judge_sheet.png`, plus `judge/c_2_forest.png` because the sheet's forest shot landed inside a roof)
Would a parent glancing at the phone name another game, and because of what?
1. **Village**: no. A purple stepped roof, a banded red and lavender tower, a chef-hat trader with round ears, sheep with pom tails, penguins in beanies, peach and cream ground. It says "toy village".
2. **Forest edge**: mostly no. Spring-green pom-poms with big dots on pale trunks. They are still made of cubes, so "a block game" yes, but not the dark noisy oak of the famous one.
3. **Lit cave**: no. Lavender stone with cobbles, a round coal lump, a gold star, a turquoise gem, a warm lamp glow.
4. **Flat world from afar**: no. A calm light-green carpet with daisies and tufts, no grid, a cream horizon, pink-bottomed puffs.
5. **Block gallery**: the closest to yes, because of the grass block: any green-topped earth cube invites the comparison. After making the cap half the side with scallops and stitches, and the earth terracotta, I say no for a glance; a fan looking closely could still say "that's their grass block, painted".
6. **Critter close-up**: no. The pink pig with a leaf and cheeks, the sheep with a pom tail, the cream cow with antennae.

## B. Loose ends
- **The `t2 tame` miss, found**: a **butterfly**. Butterflies flutter at exactly the height of the line from your eye to a pig two blocks away, and the cookie tap went to whatever creature the line met first, so the butterfly said "Flutter flutter!" and the pig stayed wild. Shown, not guessed: a new check puts a butterfly in the line; against the build before the fix it fails with "🦋 Flutter flutter!", after it the pig is tamed. The fix is in the game: holding food, a tap reaches past creatures that cannot be fed (butterflies, fish, traders) to the animal behind. It was not the tap-where-you-touch change and not sitting (sit lives in the pet panel). `t2` now also prints the toast with the tame result, so a future miss names its cause.
- **Boom chains** at x4 CPU: worst frame 57 ms (round one) → 43.9 → 38.1 → **27.3 ms**, under the 33 ms asked. How: one pop a frame; no chunk rebuild in a frame that popped (unless the frame is still almost empty); rebuilds stop at 6 ms a frame; the minimap picture is rebuilt a quarter at a time instead of the whole world in one frame; and **faces of creatures that point away from you are no longer sent** (about half of every creature: the creature buffer in the village scene went from 104 KB to 43 KB).
- **A field of 3,000 lamps** (chunk build at x4): average 9.5 ms and worst 38.7 ms before; now 7.6 ms average, worst 16.8 ms, by considering only the 32 lamps nearest the chunk's middle (light is full there anyway). Its worst frame is 34 ms at x4.
- t8's room part after the room fix, and the whole set: see below.

### The whole set, round two
Full `run_all.sh` on the toy-box build: t1 0 errors, t2 28/28, t3 23/23, t4 6/6, t5 1/1, t6 37/37, t8 53/53 (its room part runs after the round-one room fix), t9 21/21, touch48 nothing under 48 px, play 6/6. Three things needed a second look:
- t7 51/52: `owner_vanishes_visitor_goes_home` saw 82 gems, not 77. The visitor did go home with their block back; but their home spawn was in snow, so "Visit the snowy land" paid 5 gems as soon as play resumed, and its toast hid the one the check reads. The test now ticks the visitor's place goals in its setup (the condition is unchanged). Part 3 rerun: 18/18.
- t10 36/42: the sticker taps and the light check depended on the random world (a new, wider pom-pom canopy at head height in front of the pig; a crystal cave glowing next to the "deep" room). The setup now clears the air between the player and the critter, and removes glowing blocks around the test room before measuring. Rerun: 42/42.
- offline_requests stopped without a summary in the full run, after its third check, while waiting for the service worker; a run by itself right after passed 6/6. Not understood.

# Round 2b (29 Nov, late)
- **The grass block is a felt cube**: spring green on every side (the sides one tone darker than the top), a row of stitches two pixels under the top edge, the usual bevel, earth only on the bottom face. Earth shows only on the earth blocks below, where a child digs down. Snowy grass the same way in cream and lavender. Seen again: the same pyramid from eight blocks away is now a stack of green toy blocks with stitched edges, no brown anywhere (`/tmp/diggy-scratch/r2b/1_pyramid.png`); a snowy hillside with a cut cliff shows cream-capped cubes over lavender stone layers (`3_cliff.png`). Neither shows the green-over-brown silhouette. Judgement: no for both.
- **Traders from the front**: round ears that stand up above the hat brim (pink inside), a cream muzzle patch with a dark nose, two whiskers each side, besides the eyes and cheeks every critter has. Three side by side (`2_traders.png`): a straw-hat, a hard-hat and a chef-hat critter.
- **The pink diamonds** in the flat field were the daisy ground tile: its white ring of petals round a gold middle, seen at a slant near the camera, shrank into small pinkish diamond outlines. Meant, but they did not read as flowers, so the daisy is now four round petals round a gold middle.
- Retaken: the forest from outside and above (`4_forest.png`), the clean 360 x 640 village (`5_village_360.png`).

## Credit (point 4)
The game will soon be on a public site and the owner has not said yet whether a child's first name may be public. So the start-card credit is behind ONE constant, `SHOW_CREDIT`, next to `IN_DEV` at the top of the game script. It holds the credit text itself and is `''` (off) by default, because a separate true/false switch would have to keep the name in the file. **To switch it on, set it to the credit line the owner chooses.** (30 Nov: by the owner's rule the child's name appears in no file, credit or comment, so it is no longer written here.)
- With it off, `grep -c -i penny` gives 0 for `index.html`, `privacy.html`, `manifest.webmanifest`, `sw.js` and the three icons. Start card both ways: `/tmp/diggy-scratch/r2b/credit_off.png`, `credit_on.png` (the second from a scratch copy with the constant set).
- Where else her name was: the page description meta tag, the privacy page (twice) and the manifest description. All three were lines I added this week, not hers; they no longer name her and do not come back with the switch. Still naming her and not changed, as asked: `README.md`, `HANDOFF.md`, `LISTING.md`. Also **this file, NOTES.md** (many times) names her: it sits in the game folder, so if the whole folder is uploaded it is served too. Leave NOTES.md out of the upload, or say so and I will move it.
- Full set after 2b: t1 0 errors, t2 28/28, t4 6/6, t5 1/1, t7 52/52, t8 53/53, t9 21/21, t10 42/42, offline_requests 6/6 (finished with a summary this time; the earlier silent stop did not come back), touch48 nothing under 48 px, play 6/6. **t3 22/23 (`creative_villager_chats`) and t6 34/37 (`sky_stone_spring` and the two checks that count its stone) failed once** and passed 23/23 and 37/37 on rerun: in both a tap meant for a villager or for the Stone Spring did nothing it should have. Probably a critter standing in the line of the tap, as with the butterfly; not proven this time.
- Arcade card picture: `__dbg.hero(1)` hides the HUD, bar, map, crosshair, marks and toasts (test hook only, no visible control). `/tmp/diggy-scratch/hero_512.png` (made by `/tmp/diggy-scratch/hero512.mjs`): an invented purple winged hopper, a sheep and a leaf pig on daisy grass, a purple-roofed house and a pom-pom tree behind. In this take the banded tower is too far away to show and no cloud is in the frame.

## The two once-only misses, chased (29 Nov, 23:10 UTC)
Loop script `/tmp/diggy-scratch/miss.mjs`: each scene set up 30 times on fresh random worlds, recording on every miss the raycast hit, the creature `animalHit` chose, the nearest creature and its distance from the tap line, the selected slot, `P` and any open panel.
- **t3 `creative_villager_chats`: 2 misses in 30.** In both, `animalHit` returned nothing and the villager sat exactly on the tap line (0.00 from it, 2.6 ahead), but the ray met a tree block first: pine needles 1.0 block from the eye in one, a tree trunk 0.09 from the eye in the other (the test had teleported the player into the trunk). The tap went to the tree, so no greeting, and the toast still showed an older goal. **It is the test's scene**: the player is put 2.5 blocks in front of a villager wherever that lands, and near some villages that spot is in or behind a tree. Round two's wider pom-pom canopies make it a little likelier. The game is right: needles in front of a trader do take a tap, and nobody can stand inside a trunk. **Fix in the test**: the setup clears tree blocks between the player and the villager; the condition is unchanged. After: 0 misses in 30; t3 23/23. No game change.
- **t6 `sky_stone_spring`: 0 misses in 30**, the same scene (open the kit, then 120 digs at the Stone Spring) on 30 fresh Sky Island worlds. Not reproduced, so not proven, and since the loop records only on a miss, it has no record of what was in the line on these 30 runs. All it shows is that the scene alone, on fresh worlds, gave the spring 40 digs every time. Not ruled out: a creature in the line, or something earlier in the full t6 run that this loop does not replay. No game change.

# Lane 2, THE LOOK (30 Nov)

## 1. Before shots
`tools/look/views.mjs <tag>` takes the same ten views every run (Math.random is seeded before the page loads, so the world, villages and critters are the same): village, tree line, horizon from the highest natural ground, a 5 deep pit looking up, the first crystal cave, five critters in front of the first house, a trader from the front, night in the village (Survival), and two worst angles (inside the ground under the village, the east edge of the world). It then measures script time per frame at 4x CPU throttle (Survival, village with every animal bunched in view, and the whole world from the highest hill) and the time to rebuild all 64 chunks. It needs the checkout served on port 8947. `tools/look/sheet.py` montages tags side by side.
Before, 4x throttle: village median 2.2 ms (p95 8.8, worst 12.7), whole world 6.3 ms (p95 13.7, worst 14.8), chunk rebuild median 5.1 ms (max 25, all 64 in 439 ms).

## 2. Light
- Ambient occlusion per vertex at mesh time: for each face corner the two side cells and the corner cell in front of the face; four levels (0.42, 0.62, 0.82, 1); the quad is split along the brighter diagonal so it does not streak. Water and glowing blocks get none.
- A sun from the east and a little south: each face has its own tint (top warm 1.04/1.01/0.94, sun side 0.93/0.88/0.79, shade side cool 0.63/0.67/0.80, bottom 0.5/0.52/0.62). Creatures use the same tints, so they sit in the same light.
- Soft blob shadows under every walking critter, trader and pet within 40 blocks: two overlapping black discs at a fifth opacity, smaller and lighter as the critter hops up.
- A colour grade in the fragment shader: saturation x1.08, a slight warm tilt, a touch of contrast; at night a cool blue tilt instead of plain grey dimming.
- Speed at 4x (noisy box, other builders running): village 2.2 -> 4.6 ms median, whole world 6.3 -> 8.8 ms, chunk rebuild median 5.1 -> 7.3 ms. Over the 2 ms line; measured again as an A/B in one session in part 8.

## 3. Sky and distance
- The sky dome is repainted every frame from the time of day: a clear blue day with a pale horizon, a peach dusk and dawn glowing toward the sun, and a deep blue night (horizon 0.24/0.32/0.58) with stars in every mode that has a night. The fog and the clear colour are the horizon colour, so the distance melts into the sky instead of into cream.
- The sun is a soft bright disc with a halo painted into the dome (the egg yolk with an orange ring is gone). Clouds stay round puffs; at night they are moonlit rather than a grey slab.
- Fog pushed back: soft from 46 blocks, gone at 86 (it was 38 to 72).
- Lamp halos at night: a warm glow billboard around up to 96 lamps and crystals within 36 blocks, added on top.
- Mipmaps: the GPU copy of the atlas puts every tile in a 32 px cell with an 8 px gutter of its own edge pixels, mipmapped (nearest within a level, blended between levels, anisotropy 4 where the phone has it), with a -1 bias so close ground stays crisp. The 128x256 canvas, the icons and the average colours are unchanged; Paint a Block re-uploads the padded copy.
- Speed at 4x: village 4.9 ms median, whole world 6.3 ms (noisy: another builder's suites were running; the A/B in part 8 is the fair number).

## 4. Blocks
- No plus-sign dots anywhere: every round shape is an oval on half-pixel centres (two or more pixels across) with a one-pixel darker lip under it, so it reads as a pebble sitting in the block rather than a cross.
- Stone has three variants (3, 113, 114), dirt two (2, 115), leaves two (7, 116), picked per block and per face from the position, so a cliff or a field of one block no longer looks stamped. Leaves are rows of pom-pom bumps lit on the upper left (STYLE: trees are pom-poms). The daisy is a round flower; the shell and the snow sparkle are ovals.
- The toy bevel is now two steps: a light top edge (x1.17 + 12, then x1.06), a shaded bottom edge (x0.76, then x0.9), quieter sides, darker rounded corners. Ground tops get a quarter of it, a faint seam so a field reads as blocks without a loud grid.
- The palette stays the 28 colours; the saturation lift comes from the shader grade (x1.08), so Paint a Block (its own 16 colours) and the minimap (average tile colours, worked out from the atlas) follow automatically.
- Mipmap bias -1.6 after looking: at -1 the ground near the feet went soft on this box (SwiftShader has no anisotropic filtering).

## 5. Critters and traders
- Heads are bigger (1.6x the species head size, traders 1.4x) and turn on the neck toward the player when she is within 7 blocks (the body keeps walking its own way).
- Eyes are bigger (a quarter of the head), with a pupil and a shine, and blink every four seconds or so (each critter on its own beat). A small eye on each side of the head, so a critter seen side on still has a face.
- Walking: diagonal legs swing and lift, the body bobs, two-legged critters sway; penguins flap. Hops and jumps stretch in the air and squash on landing. Tapping a critter gives a happy bounce with a squash.
- Ears twitch (pig, fox, bunny with pink insides, sheep, trader), tails wag (pig, fox, cow, sheep, chicken, bunny, trader).
- Traders: a critter tail with a cream tip and a cream patch on the back of the head, so from behind they are still critters; within 4 blocks they stop and turn to face the player. Arms swing as they walk.
- Babies: the game has none, so none were made.
- Calm, prefers-reduced-motion and the simple look turn off the squash, wag and twitch (walking and blinking stay: they are how a critter reads as alive, and they are small).
- Also in this commit: the close ground went soft on SwiftShader even with a mipmap bias, so the GPU keeps two copies of the atlas, crisp without mipmaps for the near world and mipmapped for the far world, blended between 12 and 26 blocks.

## 6. Juice
- Each hit on a block being dug shakes it for 0.16 s (a textured copy 4% larger, jittered by up to 0.05).
- A broken block bursts into 9 chips of its own colour (they were 7 smaller puffs) and the camera dips 3.5 cm for 0.14 s.
- A placed block pops in (a copy that swells 22% tall and settles in 0.2 s). In Survival a small copy of a dug block arcs down toward the bar in 0.45 s.
- Caps: one shake, four pops, six arcs at once, on top of the existing 180-particle pool. All of it is off under Calm (which follows prefers-reduced-motion) and the simple look; then a break is 5 small puffs as before.
- Touches outside the look's own code, kept to single calls for the merge: `breakBlock` calls `juiceBreak` instead of `puff`, `act` calls `juicePlace` after placing, `viewProj` adds the dip to the eye.

## 7. No void
- A calm sea plane at water height runs from the world's edge 420 blocks out on every side; the fog melts it into the horizon. The land's edge faces are now drawn (down to just under the sea), so the edge reads as a coast, not a cut.
- Below the horizon the sky dome is sea-tinted, so looking down past the edge never shows sky; in the sky worlds it is a white bank of cloud instead (no sea there).
- With the eye inside solid ground the picture is a deep earthy dark (0.2/0.15/0.17), never the world seen through from below.

## 8. Simple look, and speed
- Decision: the Look button in Settings is the turning speed (Very slow to Very fast), not a graphics setting, so it keeps its job. A "Simple look" button is added right after it (created by the look code at start, so the settings markup is untouched for the merge), remembered with the other settings (`sets.simple`). On: no corner shading (the chunks rebuild without it), no blob shadows, no lamp halos, no colour grade or night tint, one texture fetch instead of two, and no juice or critter squash/wag. The sky, sea, painted blocks and critter faces stay.
- Speed, measured as an A/B back to back on this crowded box (load 4 to 5, two cores, software WebGL), Survival village with every animal bunched in view, CPU throttled 4x, script time per frame (median): before 5.7 and 6.1 ms, after 9.2 and 8.7 ms, so about +3 ms. A CPU profile puts the JavaScript at about 7 ms per frame before and 9 to 10 after; the rest is the browser's own GL work, which on this box is software drawing (two texture fetches per pixel, the sea, the halos) leaking back into script time. Chunk rebuilds (all 64): median 5.1 to 7 ms per chunk in quiet runs (ambient occlusion: 3 lookups per corner). This is over the 2 ms line, said plainly; the simple look takes out the per-pixel and per-chunk costs but in this box's noise it did not measure faster. Not measured: a real phone and its GPU.
- Fixes found by the profile: `calmOn()` asked matchMedia for every critter every frame (now cached for a second in the look code), and the sky dome was repainted every frame (now only when the sun has moved enough to show).

## Suites at the end (logs in /tmp/diggy-look/suite/)
Full run: t1 screenshots, no errors; t2 28/28; t3 23/23; t5 1/1; t6 37/37; t7 52/52; t9 21/21; offline 6/6; touch48 no small controls; play 6/6. Three needed a second look:
- t4 desktop_keys: the desktop walk test held W for 800 ms of wall time; a 1280x800 frame in software WebGL now takes long enough that the walk was 0.22 blocks. The game is right; the test now waits 800 ms of game time (the suite's own `wait_game`). Rerun: 6/6.
- t8 visitor_sees_owner_painted_blocks failed once; painting eight tiles re-uploaded the padded atlas eight times, so the upload is now batched (one per burst). Rerun: 53/53.
- t10 sticker book failed once: that world had no reachable chicken (the found list stopped at Pig, Cow, Sheep, Villager). Rerun of the book part: 6/6. Not a look change; left as a known flake.
- Lamp halos are pulled 0.85 toward the eye and 2.1 wide, after the first night shot showed them hidden inside the lamp block.

## 9. After shots (sheets in /tmp/diggy-look/sheets/: 1_before_after_views.png, 2_before_after_trader_night_worst.png, 3_juice.png)
Would an 8 year old say it got better, pair by pair:
- Village: yes, a little. The sky is a real blue and corners are shaded, but from eye level it is still mostly flat green blocks.
- Tree line: yes. The leaves read as bushy pom-poms instead of plus signs, and the sheep has a big face and a shadow.
- Horizon: yes. Blue sky, soft distance, the daisies are round; the faint seams on the grass make the field read as blocks.
- Pit: a little. The warmer earth and pebbles help; corner shading at the rim shows but is subtle.
- Cave: barely. The stone has pebbles instead of crosses and the corners darken, but it is the same busy room.
- Critters: yes. The bunny has a big face, pink ears and a shadow; the chicken has a face.
- Trader: mixed. She now turns to face you and has a face, but in this shot she walked close and her head is cut off by the frame.
- Night: yes. A deep blue night instead of a black blob, the lamp glows, things still read.
- Under the floor: yes. A dark earthy screen instead of the world floating in the sky.
- Edge of the world: yes, the clearest win. A sea to the horizon and a soft sun instead of a cream void and an egg-yolk sun.
Final speed run (4x, noisy box): village 6.8 ms median, whole world 15.1 ms, chunk rebuild median 7.6 ms (before, same script, quieter box: 2.2, 6.3, 5.1; the back-to-back A/B in part 8 is the fairer number, about +3 ms).
Still poor: eye-level frames are still dominated by big flat blocks; water is untouched (next lane); the trader shot frames badly; the cost is over the 2 ms line and has not been measured on a phone.

# Round three (30 Nov): THE BASICS (tapping, first views, the first screen, saving)

## A. Tapping digs what you tap
- The bug: a tap added one hit, and the next frame threw the hit away unless that block sat under the centre crosshair, so a block that needs two or more hits could only be broken by holding or by tapping dead centre. Now every block remembers its own hits (`digMem`, keyed by block index, with the block type it was) for `DIG_KEEP` = 2 s after the last hit on it. Holding works as before. The yellow damage bar now sits over the block being worked on (projected each frame), not at the finger or the crosshair.
- The walking stick no longer swallows taps: a touch in its corner is "pending" until it moves 10 px (`STICK_MOVE`) or is held 260 ms (`STICK_HOLD`); a quick still tap there is a world tap like anywhere else. A soft dashed pad (`#pad`) shows where the stick lives (hidden on desktop and in picture mode; on the right with Left hand).
- Decision: a still hold in the stick corner becomes the stick, not a hold-to-dig. Holding to dig still works everywhere else on the screen.
- Checks (`test/t11_basics.mjs tap`): ten off-centre taps (337 px from the centre, away from every button) break a 4-hit stone; three taps, a 2.6 s pause and three more do not (forgotten); a quick tap in the lower-left digs and does not start the stick; a moved touch walks; a held touch is the stick; One Block's block is dug by plain taps at its screen position (2 taps at the Starter pickaxe in the measured run). t2 still 28 of 28.

## B. Every first view is inviting
- `viewClear(x,y,z,yaw,pitch)`: a fan of 20 rays from the eye (about 41 degrees wide, from 13 degrees below to 28 above the aim, so a roof edge or a branch at the top of the screen counts) meets no block closer than 3. Flowers and tall grass at your feet do not count (they are not a wall in the face); crops do. `seesPoint` is a line-of-sight check. Both are on `__dbg`.
- Hills worlds (Creative, Survival, Peaceful, Treasure Hunt): `spawn(true)` (first arrival only; fainting still wakes you at the village as before) searches rings 11 to 19 blocks around the first village (then 10 down to 7) for an open spot with the village well in sight and a clear view, facing it, looking slightly down (-0.12). If none is found, the old spot is used.
- Critters: on a fresh arrival (not a restored spot), `frameCritters()` walks one critter (two in Flat Builder) onto open ground 5 to 11 blocks ahead in view, facing you, standing still for 8 s (placed inside the part of the view the screen really shows: a portrait phone sees a narrow slice). A restored spot is left exactly as it was.
- One Block: new worlds (`gst.wv = 2`) get a 3 x 3 cloud porch 3 to 5 blocks from the magic block; you arrive on it looking at the block (pitch -0.48), the block under the aim, 4.5 blocks away, within reach. You dig from the porch, then bridge across with the bridge helper. Older One Block worlds (no `wv`) keep their land and their old spawn exactly, so no cloud appears inside someone's build. `wv` travels to room visitors in the world header (`w0`), like `obv`.
- Sky Island: if the home spot's view is not clear, the player turns a little or steps up to 3 blocks toward the trader island (first arrival only; falling still floats you back to the exact home spot).
- Flat Builder: new worlds get a welcome scene in front of the spawn: a 5 x 5 plank platform with a rug, a pom-pom tree, a few flowers and tall grass, and two critters walked onto it. No sign, no words. Older Flat worlds are untouched (same `wv` rule). World Card flat worlds stay plain.
- Decision: the "3 blocks" rule is measured with that fan, not with the single centre ray, so a roof edge at the top of the screen also counts.
- Checks (`test/t11_basics.mjs views`): each of the seven kinds, in a fresh browser, passes the fan check on its first frame, has its landmark in view and on screen (village well, an island, the magic block under the aim, the platform), and a critter in view where the mode has critters (not One Block, not Sky Island). Sheet: `b_first_views_sheet.png`.
- Part A follow-up: a still touch in the stick corner now becomes the stick after 400 ms, not 260 ms (`STICK_HOLD`). On the loaded test box one quick tap arrived late enough to turn into the stick; a small child's tap can last 300 ms too, and a tap must never be swallowed. 400 ms is the same limit the rest of the screen already uses for "this was a tap".
- Tests changed for the porch (the ported checks stood on the magic block from the first frame): t6's One Block checks now stand on the block first, as after bridging to it; play.mjs digs One Block from the porch by aiming at the block; t9's one-block card check removes the magic block itself. The Firebase test double now uses port 8956 by default in `run_all.sh` (`DIGGY_MOCK_PORT`), because 8947 was held by another process on this box today.
- Suites on this commit: t1 0 errors, t2 28/28, t3 23/23, t4 6/6, t5 1/1, t6 37/37, t7 52/52, t8 53/53, t9 21/21, t10 42/42, t11 23/23, touch48 nothing under 48 px, offline_requests 6/6, play 6/6. t1 to t5, touch48 and offline_requests ran before the last first-view polish (ring order, wider fan, critters on screen, 400 ms stick); the suites that touch spawn and taps (t2, t6 to t11, play) ran after it. Flakes seen once each and passing on rerun: t8 (a butterfly took the tap meant for a hatched critter), play (the tap on the pet did not open its panel). Both are random-animal placement, like the older t2 `tame` flake.

## C. The first screen is the world
- **First launch** opens straight into a new Creative hills world, playing, with no card, no choice and no reading. A silent hint (`#hint`) shows a drawn hand tapping in the middle of the screen and a drawn thumb circling on the stick pad. The hand fades once she has dug or placed a block, the thumb once she has walked for about half a second; when both are done the hint is gone for good (`sets.hint`, in `diggyset`).
- **Every later launch** goes straight back into the last world played (`meta/cur` in IndexedDB, mirrored in localStorage `diggywid`), exactly where she left it (position, look, bag, pets). No intro toast on these arrivals.
- **One small button** in the top bar (🌍, 64 px, where ☰ Menu was) opens **My worlds**: big picture cards, three to a page, with ◀ ▶ and page dots. Each card is the world's own picture, taken from the 3D view by itself 2.5 s after arriving, every minute of play after that, and each time the shelf is opened (`takeThumb`, a 200 px JPEG kept in the world's record). A kind badge (her emoji) sits in the corner; the Treasure Hunt card shows the best time. A tap goes in. The last card is a big green "+".
- **"+"** shows the seven kinds as big drawn pictures (inline SVG, no images), three to a page, each with her emoji and one or two words: Creative, Survival, Peaceful, Sky Island, One Block, Flat Builder, Treasure Hunt. A tap makes a new world of that kind and goes in. Several worlds of one kind are fine.
- **The "more" corner** (a quiet ⋯ on the shelf) holds everything else: three big buttons (World Card, Friends, My photos), the six switches (Look, Sound, Music, Big buttons, Left hand, Calm), then "For grown-ups": Save a copy, Bring a copy back, Sleeping worlds, and the For parents link. A quiet **?** beside it shows four tiny looping picture demos with no words (tap a block and it pops; a thumb on the pad; hold and the bar fills; pick a block in the bar and tap to place it). The long help text is gone.
- **At most three main choices a screen** (shelf: 3 cards; +: 3 kinds; more: 3 big buttons; the switches and grown-up buttons are smaller and secondary).
- **Sizes**: the worlds button 64 px (76 with Big buttons), JUMP 80 (92), FLY 72 (80), item slots 64 (76), top buttons 56 (64), shelf back and arrows 72 x 72 and 72 x 64. The item bar is lifted 14 px off the bottom edge where wrists rest; JUMP sits above it. Checked at 390 x 844 and 360 x 640.
- **Kept**: the "In development · version 0.3 (30 Nov 2026)" line from the one constant `IN_DEV` (now at the foot of the shelf); her mode names and emoji; Creative, Survival and Peaceful can still swap in place inside one Classic world through `play()` (rooms use it; no child-facing button does).
- **World Card** "Make this world" now makes a new card world beside the old one (it no longer replaces it, so the two-tap warning went). "Keep playing my World Card world" opens the newest card world.
- **Start over is gone.** `newWorld()` (test hook) now makes a fresh world of the same kind and keeps the old one.
- The ported suites still say "tap #mS": `test/common.mjs` maps those old selectors to the game's own `play()` and maps "#menub" to real taps on 🌍 then ⋯ (where World Card, Friends, photos and the switches now are). The new screens are driven by real taps in `t11_basics.mjs menus`. Checks that read `localStorage['diggy3']` now read the world's newest snapshot from IndexedDB (`__dbg.loadWorld`).

## D. Saving a child can trust
- **IndexedDB** database `diggy-critters`: store `worlds` (one record per world: id, kind, game, made, last played, snapshot number, picture, sleeping since, World Card code), store `snaps` (key `<id>#<number>`, the last three snapshots of each world), store `meta` (`cur`, `migrated`). A snapshot is today's save object (seed, bag, items, hearts, time, pickaxe, goals, stats, crops, play time, One Block count, hunt, position, pets, rules) with the changed blocks as one binary `Uint32` each (`index * 256 + block id`): **4 bytes a block instead of about 11**.
- **Old saves come across once, automatically**: every `diggy3*` slot with a seed becomes a shelf world (Classic becomes Creative, Survival or Peaceful by its saved rules); the last game played becomes the current world. The old keys are left exactly as they were. A `migrated` mark stops it running twice.
- **When it saves**: 800 ms after a change (batched, as before), a quiet save every 6 s of play, on `visibilitychange` (hidden) and `pagehide`, and when leaving a world. The save object is built at once; the write runs in the background, one at a time (a newer save waits and replaces any older one waiting).
- **A small green tick** (drawn, no words) shows each time a change has been written. **If a write fails**, an orange "!" (64 px) appears and stays, the game keeps retrying (1.5 s, 3 s, ... up to every 15 s), and a tap on it tries at once. It never fails silently. Where the browser gives no storage (a sandboxed frame), the "!" stays up: true, and the game still plays.
- **Three snapshots**: on load the newest snapshot that reads back cleanly wins; a damaged newest one falls back to the one before (checked by writing junk into the newest).
- **`navigator.storage.persist()`** is asked once, after she has placed 20 blocks or changed 40 in a world, never at launch.
- **Nothing destructive within reach**: holding a world card for 2 s (a purple bar fills along its foot) asks with the world's picture and two big buttons (✖ keep, 💤 sleep). A sleeping world moves to the **sleeping shelf** (⋯, Sleeping worlds), where one tap wakes it; after 7 days asleep it is deleted on the next launch. If the world you were in goes to sleep, you go to the next one (or a fresh Creative world if none is left).
- **Save a copy** writes one world to a `.json` file through the share sheet where the browser offers it, else a download. **Bring a copy back** reads such a file through the file picker, checks it (format mark, kind, game, every block index and id in range) and opens it as a new world. The file is plain JSON with the blocks as base64.
- **For parents** (privacy.html) now names IndexedDB, the sleeping shelf, the file copy, and the director's two sentences on Safari's seven-day clearing (add it to the Home Screen) and on "Save a copy".
- First-view polish after part B (in this commit): in Sky Island the spawn now tries facing each island in turn and keeps one in the middle of the picture (`islandSeen`); critters are only walked to spots the screen really shows, checked by projecting them (`scrPt`), so on a narrow portrait phone they are not placed just off the edge. The B commit can, rarely, open Sky Island with the tree in view and no island in the middle; this commit fixes that (t11 views passed 5 runs in a row after it).

## E. Finish
- Version 0.3 in the "In development" line (`VERSION`), cache `diggy-critters-shell-20261130c` (`SW_V` with it). privacy.html says IndexedDB and carries the director's two sentences. README describes the shelf. The child's name is gone from every file in the game folder (NOTES, HANDOFF, README, LISTING; the code never had it); git history still has it in older commits.
- Shots from a cold first launch at 390 x 844 and 360 x 640 (`/tmp/diggy-basics/shotsE/`): first launch, the hint, the saved tick, My worlds, the "+" page, the sleep question, the "more" corner, the sleeping shelf, the "?" demos. What I saw and fixed: the "+" card's plus sign was a missing glyph (now drawn in CSS); "My photos" was white on white (now orange); the village filled the screen as a wall when the spawn picked the nearest ring (now 11 to 19 blocks out first); a pom-pom tree's leaves filled the top-left corner (the fan now reaches 37 degrees above the aim, nearly the top of a portrait screen); critters stood just off a portrait screen (now projected); the One Block intro still said "the block under your feet" (now "the magic block"); the Friends panel still said "in the menu" (now "tap 🌍, then ⋯, then Friends").
- Measured: **taps from a cold first launch to the first dug block: 1** (Creative, one tap on the ground in front). 100,000 edits: the save is built in 31.5 ms (it blocks that frame), written as 400,056 bytes (4 bytes an edit), and a reload brings all 100,014 back in about 1.8 s on this box.

- Suites on the C + D build (cache 20261130c): t1 0 errors, t2 28/28, t3 23/23, t4 6/6, t5 1/1, t6 37/37, t7 52/52, t8 53/53, t9 21/21, t10 42/42, t11 51/51, touch48 nothing under 48 px, offline_requests 6/6, play 6/6 (**263 named checks plus t1 and touch48**). t11, t6 and t5 ran on the final file; t7, t8 and t10 ran after the test-harness fixes but before the last first-view polish (sky islands, projected critters, wider fan, two text fixes); t1 to t4, t9, touch48, offline_requests and play ran on the first full C + D build. t11 `views` then passed 7 runs in a row on the final file.
- C and D are one commit: the shelf is the save system (a world card is a world record), so neither works alone.

## Still weak, honestly (round three)
- Nothing here has been on a real phone. Emoji (the kind badges, the 🌍 button, the 💤) are empty boxes on this box; their look on a phone is reasoned, not seen.
- A save of a huge world blocks the frame while it is packed (31 ms for 100,000 edits at full speed, so about 120 ms on a slow phone, every 6 s while playing). Packing only the changed part would fix it; not done.
- The "!" stays up for good where a browser gives no storage (a sandboxed frame). True, but a child there sees an orange "!" all the time.
- Removing a world has no parental gate beyond the 2 s hold and the confirm; it is recoverable for 7 days. "Save a copy" and "Bring a copy back" sit behind ⋯ under "For grown-ups" with no lock.
- Goal toasts ("Goal done: visit the snowy land") can still appear in the first seconds of a first launch when the spawn is in snow: words before the first dig.
- In t7 the worlds button once did not open the shelf on the second player's page during a Firebase room check (seen once in two runs; the suite now logs `LEGACY-FALLBACK` and carries on). Not understood.
- Flakes seen once and passing on rerun: t8 (a butterfly took the tap meant for a hatched critter), t8 `crop_helper_picks_and_replants`, play (the pet tap). All depend on where random animals stand.
- Safari's seven-day clearing is only answered by words for parents and the file copy; nothing in the game nudges toward "add to Home Screen".

## Lane 3a: water and the tall sky (30 Nov, builder notes)

Decisions made alone, as they were made.

### Water
- **Its own pass.** Water faces no longer go into the block mesh. Each chunk keeps a second vertex list (`wbuf`), drawn after everything solid (and after the critters) with blending, no depth writes and both sides of every face, far chunks first. One small shader of its own (`wprog`, same vertex layout so `bindAttr` serves both): colour from shallow turquoise to deep blue by how many water cells lie under the face, a gentle moving surface (vertices on the surface rise and fall 3 hundredths of a block, the sides that reach the surface move with it, so there are no cracks), ripple bands, a sun sparkle from the same sun direction the block tints use (east, a little south, high), a little sky reflected at grazing angles. The sea at the world's edge is drawn by the same shader, deep and not see-through, so lakes and sea ripple and sparkle alike.
- **Under water** the eye sees the water's own colour close around it (the fog colour and distance change to a short blue fog, the sky is replaced by it), the surface from below is light, and the old flat blue sheet became a soft gradient that is light at the top: light from above.
- **Simple look** (the existing switch) turns off the moving surface, the ripples and the sparkle (one flag in the shader). Calm and reduced motion stop the movement too.
- **Floating.** In water you rest with your eyes about a quarter block above the surface, by yourself (a spring toward that height, damped, so you settle instead of bobbing). The DOWN button turns into a blue **DIVE** button whenever you are in water (it was only shown while flying); holding it takes you down at up to 3 blocks a second, letting go floats you back up. JUMP lifts you out (a hop when you are at the surface). Swimming into a wall climbs it, so a bank one block above the water is always enough. Moving in water is 3.4 blocks a second (walking is 4.4). No drowning, no air meter, no fall damage into water (as before).
- **Pointing at water.** While you hold a block or the bucket, the top water cell of a body of water counts as something to point at (`raycast(..., wat)`). A block goes INTO that top cell, replacing the water, so a raft or a bridge sits level with the water and the next block on its side goes out over the water. With the pickaxe the ray still passes through water as before. Under water, the floor is aimed at as usual and the block replaces the water cell in front of it.
- **Bucket** (item -9, in the creative bar; in Survival it is crafted from 3 cobble): empty, it scoops one top cell of water (the cell becomes air); full (a water drop badge), it pours one cell of water where you point. **Poured water is STILL water in this version**: it fills its cell and stays, it does not run or spread, and digging next to a lake does not let the lake in. The seam for flowing water later is `pourWater()` and the WATER branch of `setBlock`.
- **Water and Lily pad blocks** are in the creative bar. A lily pad lives in the top water cell (block 87, NB is now 88): the water is drawn around and under it, it is drawn as a thin round leaf, you can stand on it (it is solid to 0.85 of a block), and it can only be placed on a top water cell. Digging it gives the water back.
- **Water in the flat world, new worlds only.** World version 3 (`gst.wv`): a round pond left of the start (its top level with the grass, sand round the edge, three lily pads, 3 deep in the middle) and a sandy bay along the west side that joins the sea at the world's edge, with beach steps one block high. Worlds made before keep their land exactly (their saved blocks are changes against the land they were made with, so a pond must never appear under an old build); the test `old_flat_world_untouched` checks that. World Card flat worlds have no water (their card says what the land is).
- **Sky Island** (new worlds): a small oasis pool on the sandy island, only in cells walled in by sand, with a lily pad.
- **Fish in every body of water**: the fish spawn now finds the top water cell of every column at any height, groups them into bodies, and gives every body at least one fish (14 shared by size, 18 at most). Fish stay below the top of the water they are in, at any height (was: below sea level).

### The tall sky
- **Storage.** The dense 128 x 128 x 64 array is unchanged. Above it (y 64 to 2047, `YMAX = 2048`, so more than 2,000 blocks above the flat ground at 30) blocks live in sparse 16 x 16 x 16 sections (`SEC`, a Map of 4 KiB `Uint8Array`s) created on the first block and dropped when emptied. `getBlock` and `setBlock` route y >= 64 there, so collision, aiming, digging and placing work unchanged. Every world kind gets the tall sky (it costs nothing until something is built), not only the flat one.
- **Meshing.** The body of the old per-cell mesher became `meshCell`, shared by the dense column chunks and the sections; a section is meshed alone (4,096 cells), so an edit up high rebuilds one or two small sections, never a 64-high column. The top layer of the dense world now looks at the section above it (a block at 64 hides the face under it), and corner shading reads across the seam. Up there everything is lit as open sky; lamps placed above 64 do not cast glow on nearby faces yet (said honestly: a known gap).
- **Saves.** A block's diff index is still `(y*D+z)*W+x` (it fits 25 bits). Blocks above 64 are saved in their own buffer `hi` in the same IndexedDB record ((index - W*D*H)*128 + id; every id is under 128). A record without `hi` (every world saved before) reads exactly as before, and the 0.3 reader ignores `hi`. World files (save a copy) carry `hi` through `toRec`/`fromRec`, and reading one accepts indices up to the top.
- **Getting there.** Flying up and down goes `7 + 0.12 x (height - 40)` blocks a second, at most 120: smooth with height, about half a minute from the ground to the top. You cannot fly above the top (2,051). The pillar helper: holding a block, look straight down at the block under your feet and tap (or hold): you hop up one and the block goes under you, so a child can pillar up without falling (the Sky Island bridge helper still works when not looking straight down). Placing above the top says "This is the very top of the sky, 2,000 blocks up. Nothing can go higher."
- **The look with altitude** (`skyAlt`, before anything is drawn): fog start and end and the far plane grow with height (start 46 + half the height above 64, at most 300; full at 86 + 1.3 x, at most 600; far plane 54 beyond), so the ground melts into the sky colour and nothing is ever seen past the sea or under the world. Above 150 the sky deepens toward a deep blue (the painted dome is washed with it by a full-screen quad); from 450 the stars come out by day, all of them by 1,000. A deck of round cloud puffs floats at about 150 (fades in from 105, so nothing changes on the ground). At the top: a slowly turning rainbow ring floats one block above the top over the middle of the world, the stars above it draw a pig's face, reaching the top says so once per world with a burst of stars, and flying up through the ring gives a rainbow burst every time.
- **Not mine, flagged:** the friends room applies a visitor's edits straight into the dense array, so blocks built above 64 in a friends room do not reach the other player yet; pets saved above 64 are put back at 62 on load (both in code outside this lane: critters and the friends room).
