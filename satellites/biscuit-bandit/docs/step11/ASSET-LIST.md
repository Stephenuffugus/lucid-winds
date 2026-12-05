# Biscuit Bandit step 11: asset list

Written 5 Dec 2026 by Claude, from step11-design.md, STACK.md and MESHY-PROMPTS-STEP11.md (Meshy facts and prices read that day).

**Line one:** everything here can be built in code first, as STACK.md says. Meshy is a later swap, and nothing marked **$** happens without Stephen's yes.

**How to read the columns**
- **Made by:** Code (GDScript and shapes), Meshy (prompt in MESHY-PROMPTS-STEP11.md, section 2), Blender (touch-up on a Meshy file), or Sound.
- **Tris / Draws:** the budget for that asset where it is seen (LOD 0, no shadow pass).
- **Lanes:** the design names no step 11 lanes, so two new ones are proposed for its new folders.
  - **FRIENDS** builds game/friends/ (friends.gd, friend.gd, crow, mole, otter, balls and tin bath logic).
  - **LAYERS** builds game/layers/ (layers.gd, the below_*.tscn sets, side_cam.gd).
  - The existing lanes keep their own files: DOG, TOWN, WORLD, CAST, STORY, SOUND.
  - The director assigns the real lanes.
- **$ / yes:**
  - **$** = costs Stephen's credits or money
  - **yes** = needs his answer (the five [PICK] questions, or a buy)
  - blank = neither

| # | Asset | Where it's seen | Made by (step 11) | Later swap | Tris | Draws | Lane | $ / yes |
|---|---|---|---|---|---|---|---|---|
| 1 | Crow (teardrop body, wedge beak, wing plates, fan tail, bead eyes, white feather) | Street, roofs, chimney, gutters | Code | Meshy (2.2), then Blender wing split | 900 code / 1,200 Meshy | 2 code / 1 Meshy (3 if wings split) | FRIENDS | Meshy: **$** 15-25, yes. Crow replacing squirrel: **yes** [PICK] |
| 2 | Mole (squashed body, pink star nose, spade hands, tail) | Green molehills, all three below sets | Code | Meshy (2.3) | 700 code / 1,000 Meshy | 2 / 1 | FRIENDS | Meshy: **$** 15-25, yes. Side-on below: **yes** [PICK] |
| 3 | Otter (capsule body, flat tail, ears, line whiskers, pale chin) | Lock-up yard brook, brook tunnel | Code | Meshy (2.4) | 1,100 code / 1,500 Meshy | 2 / 1 (+1 whisker lines) | FRIENDS | Meshy: **$** 15-25, yes. The brook: **yes** [PICK] |
| 4 | The dog, Meshy body swap (rig + walk, run if given) | Every view | Stays code | Meshy (2.1) + web app Quadruped Dog rig; run and sneak per MESHY section 4; Blender only if no usable run | 4,000 Meshy (code dog as today) | 1 | DOG | Batch 1: 0-5 credits, **$** **yes**. Textured dog 15-25 **$** |
| 5 | Crow gifts: black feather in basket, bottle top, morning shiny thing | Kennel, kitchen step | Code | none | 60 each, 200 in all | 1 (one shared material) | FRIENDS | |
| 6 | Otter's smooth stone on kennel roof | Kennel | Code | none | 40 | shared with #5 | FRIENDS | |
| 7 | Friend faces on screen (crow, mole, otter) | UI, when a friend comes to help | Code (2D drawing in the story UI style) | Render of the Meshy model, if bought | UI | 1 each when shown | STORY | |
| 8 | Below: mole tunnel set, side-on cutaway (earth bands, roots, stones, 3 hill shafts, slopes) | Below (mole) | Code: banded ribbons + one gradient earth shader | none | 6,000 | 20 | LAYERS | |
| 9 | Worm | Below (mole) | Code | none | 100 | 1 | LAYERS | |
| 10 | Glow-worms | Below at night (tunnels, brook tunnel) | Code: one MultiMesh of glowing quads, no real lights | none | 120 | 1 | LAYERS | |
| 11 | Earth iris (0.4 s, in and out) + earth puff | Going below / coming up | Code: screen shader + particle puff | none | 2 + 100 | 2 | LAYERS | |
| 12 | Molehills (3 on the green + the kennel one at best friend) | Green, kennel | Code: noise cone, twitch in vertex shader, MultiMesh | none | 4 × 80 = 320 | 1 | FRIENDS (TOWN gives `earth` ground kind) | |
| 13 | Daisies ring round the molehill | Green | Code: MultiMesh of crossed quads | none | 24 × 4 = 96 | 1 | FRIENDS | |
| 14 | Jam cellar set (walls, steps, kitchen door light strip, floor) | Below (cellar) | Code | none | 5,000 | 15 | LAYERS | |
| 15 | Jam jar shelf | Below (cellar) | Code: plank boxes + jar cylinders in a MultiMesh, about 350 tris, 2 draws | Meshy (2.9) | 350 code / 900 Meshy | 2 / 1 | LAYERS | Meshy: **$** 15-25, yes |
| 16 | Fallen jar + jam puddle | Below (cellar) | Code | none | 60 | 1 | LAYERS | |
| 17 | Coal hatch: chute from below + iron lid in the back lane + lid as hat on her head | Below (cellar), back lane, on the dog | Code: domed disc with ring pattern, about 120 tris | Meshy lid (2.7), untextured | 120 code / 250 Meshy (shared mesh, lane and hat) | 1 each place | LAYERS (chute, lid), DOG (hat on head, shake off) | Meshy: **$** 5-15, yes |
| 18 | Brook tunnel set (old brick arch, ledge, water channel) | Below (brook) | Code: arch ribbon + brick shader | none | 4,000 | 15 | LAYERS | |
| 19 | Drain grate + light bars through it | Below (brook) and the street above it | Code: grate bars mesh + additive light-bar quads | none | 200 + 16 | 3 | LAYERS (grate in street: TOWN places it) | |
| 20 | Child's face looking down through the grate | Below (brook) | Code: reuse CAST's child head, called by name | none | 600 | 2 | CAST (head), LAYERS (shot) | |
| 21 | Brook water surface (yard and tunnel) | Lock-up yard, below (brook) | Code: one water shader in game/look/ | none | 800 | 1 each | WORLD (shader), LAYERS (tunnel use) | |
| 22 | Brook in the lock-up yard (banks, mud slide bank, shallows, reeds, stepping stones) | Street view (yard) | Code | none | 3,000 | 10 | TOWN (adds `water`, `earth` ground kinds) | Brook: **yes** [PICK] |
| 23 | Tin bath by the kennel (counts the balls) | Kennel | Code: lathed oval, about 200 tris | Meshy (2.5), untextured | 200 code / 400 Meshy | 1 | FRIENDS (count), TOWN (place) | Meshy: **$** 5-15, yes. Lost balls as the collection: **yes** [PICK] |
| 24 | 8 lost balls (first 8 of 24, no two alike) | Hidden round the corner; one in a gutter | Code: one low sphere in a MultiMesh + ball shader (stripes, seams, patches); rugby ball as a code ellipsoid | Meshy sheet (2.6) + Blender split, not recommended | 8 × 80 = 640 code / 1,200 Meshy | 1-2 code / up to 8 Meshy | FRIENDS | Meshy sheet: **$** 15-25, yes |
| 25 | Water butt (ball bounces off it; climb route up to the shed) | Street, by the shed | Code: cylinder, hoops, lid, tap, about 250 tris | Meshy (2.8), untextured | 250 code / 500 Meshy | 1 | TOWN | Meshy: **$** 5-15, yes |
| 26 | Shed and lock-up roofs, walkable (above layer) | Street, above | Code: existing roofs + walk collision | none | about 0 new | 0 new | TOWN | |
| 27 | Roof tiles the ball rattles down (tile click per bounce) | Old lady's roof | Existing roof; bounce path in code | none | 0 new | 0 new | FRIENDS | |
| 28 | Washing line (crow's morning perch) | Back gardens | Code (skip if step 10 has one) | none | 50 | 1 | TOWN | |
| 29 | Crow sounds: caw, wing flap, tile click (pitch rising per bounce) | Wherever the crow is | Sound: synthesised in code or CC0 samples, called in sfx.gd by name, 5-10% pitch variation | Stephen's own recordings | n/a | n/a | SOUND | **$** / **yes** only if a paid sample pack or a session is wanted |
| 30 | Mole sounds: snuffle, earth patter, pop | Green, below | Sound, as #29 | as #29 | n/a | n/a | SOUND | as #29 |
| 31 | Otter sounds: chirp, splash, slide | Brook, tunnel | Sound, as #29 | as #29 | n/a | n/a | SOUND | as #29 |
| 32 | Below bed: drip, muffled street above (street bus through a low-pass filter), distant train through the earth (low rumble) | All below views | Sound + audio bus setup | as #29 | n/a | n/a | SOUND | as #29 |
| 33 | Street sound through the drain grate (crossfade by distance to the grate) | Below (brook) | Sound bus send in code | none | n/a | n/a | SOUND | |
| 34 | Bark signal `barked(position)` (no new asset; the Bark sound already exists) | Everywhere | Code | none | n/a | n/a | DOG | |

## Budget check per view (new step 11 things only, code versions unless said)

**Street with the cast and everything present**
- Step 11 adds, worst case all in one view:
  - crow 1,200 (Meshy)
  - mole popping up 1,000 (Meshy)
  - otter on the bank 1,500 (Meshy)
  - gifts and stone 240
  - molehills 320
  - daisies 96
  - brook in the yard 3,000
  - water surface 800
  - grate 216
  - tin bath 400
  - balls 640
  - water butt 500
  - coal lid 250
  - washing line 50
- **That is about 10,200 triangles and about 25 draws**, plus the dog swap if bought (4,000 tris, 1 draw, replacing the code dog).
- The squirrel's removal pays back its share first.
- The step 10 totals in brief 108 are on the box. FRIENDS and TOWN must re-run the budget table there and stay **under 150 draws and 60,000 triangles**.
- The Meshy-only sum (all nine items) is 10,950; see MESHY-PROMPTS-STEP11.md.

**Below, mole tunnels (limit 60 draws, 20,000 tris)**
- tunnel set 6,000 / 20
- worm 100 / 1
- glow-worms 120 / 1
- iris and puff 102 / 2
- mole 1,000 / 1
- the dog 4,000 / 1
- **Total about 11,300 tris and 26 draws.** Fits.

**Below, jam cellar (shares the 60 / 20,000 limit)**
- cellar 5,000 / 15
- Meshy shelf 900 / 1
- fallen jar 60 / 1
- chute and lid 250 / 1
- mole 1,000 / 1
- the dog 4,000 / 1
- **Total about 11,200 tris and 20 draws.** Fits.

**Below, brook tunnel with the otter and water (limit 70 draws, 25,000 tris)**
- tunnel 4,000 / 15
- water 800 / 1
- grate and light bars 216 / 3
- child's head 600 / 2
- glow-worms 120 / 1
- otter 1,500 / 1
- the dog 4,000 / 1
- **Total about 11,200 tris and 24 draws.** Fits.

## What needs Stephen's money or yes

1. **The five animal questions,** all still [PICK]:
   - lost balls as the collection
   - the crow anywhere outdoors
   - side-on below
   - the brook
   - the crow replacing the squirrel

   They touch rows 1, 2, 3, 22, 23 and 24. Each is a single constant or table row.
2. **Any Meshy spend:**
   - Batch 1 (0 to 5 credits): rig the existing painted dog, then an untextured dog.
   - Batch 2 (30 to 50): the crow and the otter.
   - Batch 3 (60 to 120): the textured dog, the mole, the jam shelf and the props.

   Estimates as read 5 Dec 2026; the panel's number wins.
3. **A Meshy plan,** if wanted. Pro is listed at $20 a month, with the first month shown at $10, and 1,000 credits. Free allows only 10 Meshy 6 Lite downloads a month and its CC BY licence needs a credit line.
4. **Sound,** only if a paid sample pack or a recording session is wanted. Otherwise synthesised or CC0, at no cost.
5. **No deploy and no push to main,** as in every step. Stephen sends the deploy line.
