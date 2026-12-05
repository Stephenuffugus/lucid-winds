# NOTES-city.md: the CITY lane (brief 112+: a street of big buildings; the lift and the ferry as funnels; the statue)

**RESUME (keep this block true after every commit)**
- Branch `biscuit-city-dec05`, worktree `/tmp/lw-biscuit-city`, port 8964, scratch `/tmp/biscuit-scratch-city/`
  (and `/tmp/biscuit-scratch-city2/`: build there, then `rsync -a .../city2/web/ .../city/web/` when no city browser
  run is going, so a queued run never loads half a build).
- Owns `game/city/`, `test/city-*`, `NOTES-city.md`. No shared file changed.
- SHIFT 2 (brief 5 Dec 05:50, "Not wider: better"), from 07:20 UTC. Merged `biscuit-cast-dec04` 4e958806b (clean),
  rules 6/6 on it. Order: 1 people, 2 the roof, 3 the street's ends, 4 the statue, 5 the boat seen whole, 6 a
  tower's top; then the budget table with people, both timers, sheet `sheets/city-second.png`.
- DONE 1 (07:32): two CROWDS (CityCrowd = the cast's extras with the city's looks: 7 a pavement, 1 draw + 1 blob
  draw each, 5,538 and 5,760 triangles) cross at the zebras and stop at 14 shop windows; who stays put: the doorman
  (CityDoorman: a hello = down, a fuss, his cap), the cart's cook, one on a bench, one at a cafe table, a woman and a
  child and a man waiting at the avenue crossing, one on the quay; four cheap dogs (CastDog 1,824 / 1,568) with
  their people (two walk beside crowd extras). Rule `people`: 7 people and a dog in the player's frame at second
  one. Rules 7/7. Browser budget NOT yet measured with people.
- DONE 2 (07:42): THE ROOF. `CityBelow` (shown only while the roof is built): one mesh of the low city out to
  440 m (warm roofs, parks, roof gardens, water tanks, washing on lines on the shells and the street's own roofs,
  the harbour's piers and moored boats, a lighthouse, the tram's rails), 72 people as dots walking the pavements
  (one MultiMesh), a tram running to and fro on the north road, a boat with a red sail round the bay; 10,250
  triangles. From the roof the haze is thinner and bluer (fog 0.0016 -> 0.0009). `CityScope`: the telescope at
  the east railing on a stone stand with a paw rest; Grab in front of it, a hello, or just stopping in front of it
  puts her paws up (the DOG lane's `paws_up`) and the view goes into a round eyepiece for 4.5 s on the island's
  own near statue (built once at load, hidden but then). Rule `roof`. Rules 8/8. Not yet looked at in the browser.
- DONE 3 (07:46): THE STREET'S ENDS. The painted boards are gone. West: a railway bridge over the avenue (green
  riveted girders, brick abutments against the end buildings, a lamp under it each side) and under it a row of big
  stone planters with flowers and gold-tipped bollards: the eye goes over them and on down the avenue between the
  shells. South end of the cross street: the same planters. Three meshes now (west 3,540, north railing 2,772,
  south 2,148) so a view draws only the end it faces (they were one box of 4,422 over the whole west). Rules 8/8.
- DONE 4 (08:00): THE STATUE. She is 1.8 times bigger (37.8 m: every part built at her origin, its mesh scaled
  where she stands; the island widened to 76 by 60 m, the ring path out to 22 m), her copper a truer verdigris
  green, a warm glow round the torch (a 2-triangle additive card, seen from everywhere), the haze thinner and
  bluer over the water and on the island (0.0008; the street 0.0012, was 0.0016). THE LOOKOUT: a round of pale
  stone with a half ring of flowers where the path leaves the landing (x 161.5); she stops on it and the camera
  turns to the statue and tilts up (0.37: more tips the follow camera into its tight places and it looks LESS
  up), the dog looks up at the torch. Rule `statue`: from the quay at second one she is 24% of the frame tall;
  through a crossing she is dead ahead and grows every 2 s from 15 to 30 degrees; at the lookout she runs from
  2% to 70% of the frame, the dog's head at 49%. BUDGET CUTS (the first look: the street at second one was 69,902
  triangles, OVER): crowds 7 -> 6 a pavement; the skipper not drawn past 45 m; the ferry past 45 m a 200-triangle
  shape of itself; the lift car not past 30 m; the street's ends cast no shadow. Native colour pass of that view
  51,374 -> 43,217. Rules 9/9. Browser not yet measured again.
- DONE 5 (08:20): THE BOAT IS WANTED. She rides 0.8 m higher than the quay (`CityFerry.RISE`: the hull drawn
  that much deeper with a second white line low on it, so it still meets the water), the gangway a ramp from the
  bow down to the quay or the stage (2.6 m, 17 degrees, rails), the quay's coping a 0.1 m kerb. The quay's start
  spot moved back to (38, -7.5) by the avenue's end and the ticket hut out of the way: at second one the bow,
  the stern, the portholes on the hull (over the quay's edge), the funnel, the skipper and the statue are all in
  the frame. The boat greets her when she first comes within 20 m: `sfx.play("ferry_horn")` (asked of the SOUND
  lane by that name), a RING of steam rising and widening from the funnel, the skipper waves; her bark gets the
  same answer. Rule `boat`. Rules 10/10.
- DONE 6 (08:25): A TOWER'S TOP FROM ITS FOOT. Awnings span the shop window only, never the door; the bus
  shelter moved off the sweet shop's door (x 8 -> 19); the tower a warmer, darker stone (was cream: it burned
  white in the sun); the upper windows' glass less sky-bright with height (0.004 -> 0.0015 a metre, capped 0.7).
  The `tower_foot` view stands at the tower's sweet shop door. Rule `doors`: straight up from 2 m to 40 m, 0.9 m
  in front of each of the 21 doors, meets no triangle of the street (37,660 tested). Rules 11/11.
- DONE (08:20-10:00): both timers with the people (bar met: worst ride frame 8.4 ms, worst crossing 8.3 ms CPU,
  against 43.8 ms in the plain street); the budget table with the people (below: worst the street at second one,
  66 calls, 57,735 triangles); found by LOOKING and fixed: the street over budget (69,902 -> 57,735), the eyepiece
  looking at the tube's own inside (the lens now past its end; the roof rule checks it), the crane's mast through
  the bridge, the lookout's flowers as lumps, the lookout view at the wrong spot. Rules 11/11.
- Sheet `sheets/city-second.png` (20 frames, 370 KB, opened 10:12): see its section below. STOPPED 10:17 UTC
  (three hours). NOT measured this shift (the shared browser lock never came round again): lobby, lobby_in,
  quay_edge, under_boat, up: their numbers are the first shift's (before the people). The shots folder still
  holds those first-shift pictures: do not mistake them for new ones.
- NEXT (a later shift): the roof's east view (the follow camera is pushed in by the pergola: a clear spot at the
  east railing, or a lower pergola); the lawn at the default camera shows only her pedestal (she is 38 m: the
  camera should lift a little anywhere on the island, not only at the lookout); the tower's top from its door
  still shows the shop's pink fascia from 0.5 m; the cast's cheaper extra when it exists (the crowds back to 7).

## Run it
```
SAT=/tmp/lw-biscuit-city/satellites/biscuit-bandit; export BB_SCRATCH=/tmp/biscuit-scratch-city BB_PORT=8964
node $SAT/test/city-rules.mjs                 # rules (census, edges, lift_round, ferry_round, water, stranded)
node $SAT/test/city-rules.mjs dump && python3 $SAT/test/city-shape.py /tmp/biscuit-scratch-city/shape.json out.png   # the statue and boat, no browser
node $SAT/test/city-rules.mjs timer_lift      # the native timer: a street walk, then ten rides each way
node $SAT/test/city-rules.mjs timer_ferry     # the same for the crossing
BB_SCENE=res://city/city.tscn $SAT/tools/build-web.sh; $SAT/tools/serve.sh start
#   page: http://127.0.0.1:8964/?open=street (or open=quay); views: bbQuery('view', 'street1'|'cross'|'up'|...)
```

## The timers (native, headless, `--fixed-fps 60`, on this box loaded 10 to 13 times over its 2 cores)
Every frame's own time is kept two ways: the wall clock between frames (everything the engine did, plus the box's
load) and the main thread's own CPU clock (`TownStream.cpu_ns()`: the load is not in it). The bar: the worst frame
during a ride (from the doors shutting to the doors open) or a crossing (from casting off to tied up at the other side)
is no worse than the worst frame of a plain walk in the street (her trotting to and fro along the avenue with the eight
people and three dogs about). Build budget in a funnel: 700 us a frame plus one job.

| Run | Frames | Worst (wall) | p99 (wall) | Worst (CPU) | p99 (CPU) | Worst build slice (wall) | Mean ride |
|---|---|---|---|---|---|---|---|
| The street, plain (lift run) | 3,695 | 163.5 ms | 49.2 ms | **42.5 ms** | 14.1 ms | | |
| The lift UP x10 (street let go, roof built) | 9,209 | 64.4 ms | 22.8 ms | **4.1 ms** | 3.0 ms | 5.2 ms | 15.3 s |
| The lift DOWN x10 (roof let go, street built) | 9,210 | 121.3 ms | 28.3 ms | **5.1 ms** | 3.8 ms | 17.7 ms | 15.3 s |
| The street, plain (ferry run) | 3,625 | 148.9 ms | 38.3 ms | **41.0 ms** | 14.1 ms | | |
| The ferry OUT x10 (street let go, island built) | 21,730 | 126.9 ms | 33.0 ms | **5.8 ms** | 3.6 ms | 22.1 ms | 36.2 s |
| The ferry BACK x10 (island let go, street built) | 21,730 | 101.9 ms | 35.7 ms | **7.3 ms** | 3.9 ms | 21.5 ms | 36.2 s |
| *Again on the final code (12 m pieces, 04:25):* | | | | | | | |
| The street, plain (lift run) | 3,695 | 70.8 ms | 28.6 ms | **41.9 ms** | 13.5 ms | | |
| The lift UP x10 | 9,209 | 31.9 ms | 13.1 ms | **5.3 ms** | 2.8 ms | 18.5 ms | 15.3 s |
| The lift DOWN x10 | 9,210 | 43.8 ms | 15.7 ms | **6.6 ms** | 3.8 ms | 22.9 ms | 15.3 s |
| The street, plain (ferry run) | 3,637 | 89.2 ms | 28.9 ms | **43.6 ms** | 13.9 ms | | |
| The ferry OUT x10 | 21,730 | 61.3 ms | 16.0 ms | **4.7 ms** | 2.7 ms | 9.3 ms | 36.2 s |
| The ferry BACK x10 | 21,730 | 46.5 ms | 15.5 ms | **5.6 ms** | 3.1 ms | 11.7 ms | 36.2 s |

| *Second shift, WITH THE PEOPLE (two crowds, nine who stay put, four dogs), 08:20-08:50 UTC:* | | | | | | | |
| The street, plain (lift run) | 3,695 | 201.2 ms | 72.7 ms | **43.8 ms** | 16.3 ms | | |
| The lift UP x10 | 9,209 | 68.6 ms | 21.9 ms | **6.2 ms** | 5.1 ms | 9.7 ms | 15.3 s |
| The lift DOWN x10 | 9,210 | 58.7 ms | 29.3 ms | **8.4 ms** | 5.3 ms | 24.4 ms | 15.3 s |
| The street, plain (ferry run) | 3,628 | 191.1 ms | 60.5 ms | **43.3 ms** | 15.1 ms | | |
| The ferry OUT x10 | 21,730 | 103.5 ms | 29.9 ms | **7.7 ms** | 4.8 ms | 16.7 ms | 36.2 s |
| The ferry BACK x10 | 21,730 | 79.8 ms | 31.0 ms | **8.3 ms** | 4.8 ms | 31.6 ms | 36.2 s |

(Second shift: the box ran seven lanes and their browsers; the wall clock is that load. The CPU clock is the game.)
Bar met, both clocks: every ride's and every crossing's worst frame is under the street's worst, and by the CPU clock
under the street's p99. The street's frames are dearer because eight people and three dogs pose there every frame; in
a funnel nobody of the chunk left behind is alive and the figures of the chunk ahead are only lent from the pool. All
ten rides each way and all ten crossings each way arrived (no held frame: the chunk ahead was always ready in time).
The wall-clock worst numbers are the box's load (a 120 ms frame with a 5 ms CPU frame is the scheduler, not the game).

## What the pictures showed, and what was changed (the browser, 844 x 390, the player's camera)
Seen (opened) and mended before the sheet, in the order found:
1. The quay at second one: the water glared cyan; the ferry was seen end-on (it read as a little house) and hid the
   statue exactly behind it. Water darker and rougher; the quay opening moved north of the berth (the boat side-on).
2. The second quay opening: a striped ticket hut filled half the frame. Moved clear of it.
3. The street at second one: **72,674 triangles (over)**; looking up: 61,924 (over). The small things (shop goods,
   flowers, lamps' heads) were drawn within 30 m of their 24 m piece's middle: now 16 m; fewer goods on the upper
   shelves; lighter trees; eight-sided wheels. (Measured again in run F.)
4. Looking up did not look up: the follow camera's lens drops below her when it tilts up and its full boom meets the
   pavement, so the picture stays level. Looking up is shot with the boom pulled in to 1.3 m (asked of the DOG lane).
5. The roof view looked down at a flower bed of giant pastel balls: flowers made small, the view turned to look out
   east over the water.
6. From the lawn her head and torch were above the frame: the statue moved 8 m further east (x 200) and the lawn view
   tilts up a little; now she should stand whole in one frame (run G).
7. The ferry's fore-deck benches framed the deck view like two dark walls, and the deck's plank lines flickered: the
   benches lower and pale, no plank lines.
8. Over the quay's edge: the lifebuoy on its post was drawn as eight loose blocks (it read as debris in the water):
   now a ring (the boat's two as well).
9. In every held view she turned round to the lens (the dog's own idle look): a held view now keeps her facing its way.
10. The lawn and the paths glared (neon green, near white), the pavements and the quay read near white, the skyline
   read as white blobs: all a shade darker; the sun and the sky's light a little lower.

## Asked of the TOWN lane
- Nothing blocks the city. What the city took from the town is the METHOD, not the classes (TownStream and TownData are
  a grid of blocks; a city chunk is laid by hand): build in small jobs under a per-frame budget (700 us in a funnel, the
  town's number), keep what is being built hidden until whole, let the chunk behind go one piece a frame, time every
  frame by the thread's own CPU clock (`TownStream.cpu_ns()`, read only). If Home's arch ever leads into a city chunk,
  `game/city/city_chunk.gd` (a root, a job list, `want()`, `drop()`, `step(budget)`, `alive()`) is small enough to share:
  say if you want it moved somewhere both lanes own.

## THE BUDGET TABLE, SECOND SHIFT (5 Dec 08:40-10:00 UTC, the browser, 844 x 390, the player's camera, the
## engine's own counters, both passes). People present: two crowds of five, nine who stay put, four dogs.
## "not measured": the shared browser closed the page before it (seven lanes queue on one lock today).
| View | Where | Draw calls | Triangles |
|---|---|---|---|
| first | the street at second one (a fresh page, the avenue's west end looking east) | 66 | 57,735 |
| cross | the crossroads | 46 | 49,363 |
| up | looking up, the chase camera (its boom pulled in: it stays level) | not measured | |
| up_eyes | looking up between the towers, from her eyes | 31 | 41,291 |
| shop | a shop front at her eye height | 23 | 38,707 |
| lobby | the lobby | not measured | |
| lobby_in | in at the held-open side door (the doorman) | not measured | |
| roof | the roof, the city below | 17 | 39,739 |
| firstquay | the quay at second one, the boat in (a fresh page) | 29 | 38,646 |
| deck_ahead | the deck mid-water, the statue ahead | 16 | 24,252 |
| deck_back | the deck mid-water, facing back (the city behind) | 11 | 25,561 |
| lawn | the lawn facing the statue | 22 | 42,323 |
| join | WORST: the join, built street to skyline | 22 | 37,567 |
| tower_foot | WORST: a tower's top from its foot | 24 | 33,119 |
| quay_edge | WORST: over the quay's edge into the water | not measured | |
| under_boat | WORST: in the water under the boat's side | not measured | |
| join_far | the west end from 20 m back: the bridge over the road | 35 | 46,961 |
| roof_east | the roof's east railing, the bay below | 23 | 46,176 |
| scope | through the telescope's eyepiece | 19 | 30,106 |
| roof_down | WORST: straight down over the roof's corner | 23 | 41,048 |
| lookout | the island's lookout: she towers over the dog | 26 | 45,839 |
| isle_back | WORST: the island's far side, out to sea | 13 | 28,081 |

The worst line: **the street at second one, 66 draw calls, 57,735 triangles** (with the people; it was 69,902
at the first look this shift and 61,715 at the second: what was given up is under "Decisions made alone").
Every view measured is inside 150 and 60,000; the next worst is the crossroads (46, 49,363).

## THE BUDGET TABLE, FIRST SHIFT (the browser, 844 x 390, the player's camera, the engine's own counters of the drawn frame:
## both passes, shadows included). Eight passers-by and three dogs live in the street chunk; each view counts
## whoever is in it. The street chunk alone is 49,600 triangles in 70 meshes; no view draws all of it.
| View | Where | Draw calls | Triangles |
|---|---|---|---|
| first | the street at second one (a fresh page, the avenue's west end looking east) | 62 | 57,418 |
| cross | the crossroads | 39 | 44,071 |
| up | looking up, the chase camera (its boom pulled in: it stays level) | 37 | 59,168 |
| up_eyes | looking up between the towers, from her eyes | 34 | 45,223 |
| shop | a shop front at her eye height | 25 | 45,703 |
| lobby | the lobby | 25 | 31,465 |
| lobby_in | in at the held-open side door (the doorman) | 34 | 42,005 |
| roof | the roof, the city below | 14 | 28,625 |
| firstquay | the quay at second one, the boat in (a fresh page) | 26 | 37,900 |
| deck_ahead | the deck mid-water, the statue ahead | 15 | 24,250 |
| deck_back | the deck mid-water, facing back (the city behind) | 11 | 25,753 |
| lawn | the lawn facing the statue | 26 | 43,979 |
| join | WORST: the join, built street to skyline | 21 | 46,075 |
| tower_foot | WORST: a tower's top from its foot | 30 | 35,639 |
| quay_edge | WORST: over the quay's edge into the water | 17 | 34,789 |
| under_boat | WORST: in the water under the boat's side | 21 | 37,372 |

The worst line: **the street at second one, 62 draw calls and 57,418 triangles** (it was 72,674 at first, then
62,874, then 60,234: each cut is in "What the pictures showed"). Every other view is under 46,100 triangles and 40
draw calls. `up` (the chase camera with its boom pulled in) is kept only to show it does not look up.

How it stays inside (what is shared or batched):
- ONE material for everything that does not move (`CityGeo.city_mat()`): the windows are a pattern in its shader,
  4,473 windows on 122 floors of 8 buildings (6 to 30 floors) cost no triangle; a tower is a dozen boxes.
- The street is baked into 12 m pieces a side and a group: the big things (fronts, awnings, trees, cars) cast the
  sun's shadow and are drawn at any distance; the small things (goods in the windows, flowers, bins, hydrants,
  benches, the cart) are not drawn past 14 m from their piece's middle and cast none; the towers above the shops cast
  none (the sun's shadows reach 12 m: a tower's shadow would pop in near her).
- People past 15 m are a 120-triangle stand-in in their own colours; dogs past 14 m a 150-triangle stand-in (the
  CAST lane's people are about 2,200 triangles, the scruffy dog 8,103).
- The skyline is ONE mesh of 288 triangles (48 towers: a front, a side and a top each); the shells round the chunk
  one mesh of 2,116; the street's own buildings far off one mesh of 972; her far shape 277.

## THE SHEET `sheets/city-second.png` (second shift, composed and OPENED 10:12 UTC; 20 frames, 370 KB)
Old (cut from `city-first.png`, labels in rose) beside new for each of the six, then the worst angle of each
place. Every new frame is from this shift's builds (checked by the served pck's hash before each run); the lawn
frame was shot before the lookout's flowers were made small (they are small in the lookout frame).

Straight answers:
- **"I want to go there"**: frame 5, through the telescope: the statue whole and green in a brass ring, her
  torch glowing, over the blue bay. Next to it, the lookout (frame 11): she towers over the dog.
- **"That looks broken"**: frame 15, a tower's top from its door: pink and white slabs at a slant, no top of a
  building to read. Close behind it the lookout's dog, whose head twists back to the lens while her body faces
  the statue (it reads as a broken neck: the dog lane's held-view turn).

What is wrong in it (worst first):
1. The dog faces or twists to the lens in most held frames (roof east, mid-crossing, lookout, far side, deck
   back): the dog lane's open fault, worst at the lookout.
2. The roof's east view is the weakest new frame: the follow camera is pushed in by the pergola; deck, a bed and
   a post fill it, the bay is a strip. The roof's reward is the view straight down over the corner (boats,
   water tanks, roof gardens, the harbour), where the telescope fills a third.
3. The lawn at the default camera: she is a pedestal with no figure (she is 38 m now); only the lookout lifts the
   camera. The lookout itself has two lamp posts as black bars at the frame's edges.
4. The quay at second one: a berth lamp post stands in front of the boat's middle, the railing crosses the hull,
   gulls bunch before the gangway, and the boat is smaller than in the old frame (the spot moved back so the
   statue fits too). The hull does show: blue, a white line.
5. The tower's top from its door: no awning now and the sky is blue, but the shop's pink fascia fills a third
   from 0.5 m and the tower's top is lost behind its own setbacks.
6. The street at second one: people now (eight in frame, a puppy), but small and thin at 6 to 15 m, and the
   nearest walks right behind the dog's head.
7. The deck facing back: the camera still climbs over the cabin and looks straight down (first shift's fault).

## THE SHEET `sheets/city-first.png` (opened 05:05, remade and opened again 05:18 with frames 6 and 11 shot again; 15 frames, 286 KB)
Straight answers:
- **Does it feel like a BIG city from a dog's height?** Yes from her eyes looking up (frame 2: the 30-floor tower's
  windows run to the sky, its clock, the brick neighbour leaning in) and at the crossroads (frame 4: towers on every
  corner, the skyline at every street end). No from the chase camera on the pavement (frame 1): its frame stops at the
  second floor, so there it is a busy street, not a tall one, and the chase camera cannot tilt up (asked of the DOG
  lane). The city is dense where she walks: parked cars, a cart, crates of fruit, trees, lamps, people.
- **Would a child want to get on that boat?** I think yes, once it is close: a small blue and white boat with a red
  funnel, a skipper in a white cap who waves when the horn goes (the horn also answers her bark), a gangway straight
  onto a deck she can trot round, and the statue in view across the water from the moment she steps onto the quay.
  But from the quay (frame 7) its blue hull is hidden below the quay's edge, so it reads first as a white cabin with a
  red roof; and the horn has no sound yet (no sound is made in code).

What is wrong in the sheet (worst first):
1. **She faces the lens in most held frames** (3, 5, 6, 12, 14). The view keeps her heading; her body still turns
   round to the lens: it is the dog lane's open fault (step 8, point 1), not the city's, but the city shows it most.
2. **The roof (6)**: from the west railing the city lies below her now (the building tops, the street, the skyline),
   but it reads washed pale and flat: from 98 m the windows' pattern fades to its average and the roofs are plain.
   (The first roof frame looked down at a bird bath; the second put her inside a tree's tub: both views moved.)
3. **A tower's top from its foot (11)**: from her eyes at the tower's quay side, the sweet shop's striped awning and
   pole fill the lens and hide the wall going up; from under the lobby's canopy (the frame before) the canopy and her
   own ear did. Standing at a shop front she cannot see the top of the building she is at: true, and not pretty.
4. **The shop front (3)**: a passing child fills the right third of the frame from 1 m; the goods read (loaves, cakes,
   flowers), the faces of the shops are dim.
5. **The quay (7)**, shot again at 05:24 from nearer the berth: the boat fills the middle (the skipper in his white
   cap in the wheelhouse, the funnel, the gangway), the statue clear of it on the left; but the boat's blue hull is
   below the quay's edge, so from the quay it is a white cabin on the water, and her statue is small (160 m off).
6. **The deck facing back (15)**: the camera climbs over the cabin and looks straight down at her. Not a place a
   player stands long, but it shows the follow camera has no good place beside the cabin.
7. **The lawn (9)**: she stands whole in the frame now, torch and crown; the pedestal is big and grey beside a
   smallish figure (as the real one is), the lawn is a flat even green.
8. **The join (10)** works: the builders' boards (a house, a tree, a sun, two orange blobs meant as a dog that do not
   read as one) with the city going on above them, never a flat card.
9. The far skyline reads as pale grey blocks from the deck (8), not as a city of windows: too far and too few.
10. In the water by the boat (13): she paddles beside the blue hull, its red waterline and tyres: not a fright, and
   nothing see-through.

## Asked of the CAST lane
- (5 Dec, second shift) A `looks` argument to `CastExtras.setup` (so `CityCrowd` need not copy `_make`), and
  a cheaper extra (500 triangles?) for crowds seen from 10 m and on: two crowds of five cost 9,600 triangles,
  the most of any one thing in the street's first frame after the dog herself.
- People far off: a person is 1,900 to 2,400 triangles at any distance. The city shows a 120-triangle stand-in in the
  person's own colours past 24 m (`CityWalker.far_person_mesh`); a far version from the person kit itself would read better.
- Dogs in the world: the scruffy dog is the dog's own 8,103-triangle body. The city shows three of them, each a
  150-triangle stand-in past 14 m. A cheaper dog body (2,000 to 3,000 triangles) would let a street hold more dogs.

## Asked of the DOG lane
- (5 Dec, second shift) The telescope on the roof uses `paws_up(at)` and `paws_reached`: a longer hold (a
  `seconds` argument) would let her stay up while the eyepiece view lasts (4.5 s; today she is down at 1.35 s).
- The lookout on the island sets `dog.look_hint` to the torch (she looks up at the statue): it works because the
  dog reads it before the camera clears it each frame; a `dog.look_at_point(p, seconds)` would be safer.
- Looking up: the follow camera's pitch stops at +0.5 rad. From the foot of the 98 m tower the top is out of reach
  (the top of the frame is about 64 degrees up). Could a drag up go to about +0.9 when the dog stands still?

## Asked of the KINDS lane
- The three dogs in the city are the CAST lane's scruffy dog. When kinds exist, `CityMain._street_people()` names
  three dogs ("d_south", "d_quay", "d_cafe"): give them kinds there.

## Asked of the WORLD lane
- (5 Dec, second shift) "The ferry" place now opens at (38, -7.5) on the quay (the whole boat and the statue in
  frame); nothing else changes for the drawer.
- Two places in the In development drawer (step 6 of brief 112+):
  - **"The city"**: `res://city/city.tscn` (opens on the avenue's south pavement at the west end, looking east down the
    avenue: towers either side, the water and the statue at its end). `"painted": true` should be fine (the dog is the
    dog lane's). It builds the street chunk and makes its 15 people and dogs once at load (about 0.5 to 1 s natively on
    this loaded box): `"prebuild": false` is safer.
  - **"The ferry"**: `res://city/ferry.tscn` (the same scene opening on the quay with the boat in at the berth and the
    statue across the water). The same notes.
  - Both scenes share the budget rules of every place (150 draw calls, 60,000 triangles; numbers below). The city keeps
    its people's figures in a pool across tree exits (freed only when the scene is deleted).
- The horn: `sfx.play("horn")` is called when the ferry leaves and when she barks near it; there is no "horn" sound yet
  (nothing is made in code, as the owner asked). For the SOUND lane: a short low ship's horn, two notes.

## Asked of the SOUND lane
- `ferry_horn`: the little ferry's horn, two short low notes, a toy's not a liner's. Called by name
  (`sfx.play("ferry_horn")`) when she first comes near the boat, when it leaves, and when she barks near it.
  Until a file exists the funnel puffs a ring of steam.

## Shared changes
- none

## Decisions made alone (second shift, 5 Dec)
- The statue 1.8 times (37.8 m), the island widened to 76 by 60 m for her; the haze over the water thinner.
- The boat rides 0.8 m high in the water (a taller toy) with a ramp gangway, rather than a lowered quay.
- Crowds of FIVE a pavement (not eight): the budget's price for people in the street's first frame. Given up
  for them: two of each crowd, the full skipper and ferry past 45 m, the quay's railings past 55 m, the street's
  ends' shadows, and the old five walking full-build passers-by (now everyone who walks is a crowd's cheap extra).
- A lookout spot (the camera turns and tilts up by itself when she stops there) instead of moving the statue
  nearer the landing; the doorman tips his cap (the cast's own act) as his own answer.
- The telescope works with NO button too (stop in front of it): a child finds it without a word.

## Decisions made alone (first shift)
- Toy scale: a floor is 3.2 m, the shops' floor 4.5 m; the tower 30 floors (97.8 m to its roof garden); the statue 21 m
  (star base 2.4, pedestal 8.0, figure 10.6 heel to flame); the island 130 m off the quay (a crossing of 37.5 s).
- Windows are a PATTERN in one shader on every wall (no window is a triangle): 4,473 windows on 122 floors of 8 buildings.
- The tall buildings cast no sun shadow (the sun's shadows reach 12 m; a 98 m tower's shadow would pop in near the dog).
- The lift: she is held to the car's floor while it rides (a static floor moved 0.2 m a frame let her slip through it in
  the first test); her body is posed by the lift then (ears lift as it starts, she watches the numbers).
- The ferry is double-ended in effect: it lies bow-in at both ends, backs out, turns round in 5 s, crosses.
- The people and dogs are made once at load and lent to the chunk (a scruffy dog's body took 128 ms to build in one
  job: never inside a funnel). A chunk that is let go gives them back (out of the scene: nothing drawn, nothing ticking).
- A dog farther than 14 m from the camera is a 150-triangle stand-in (the scruffy body is 8,103 triangles).
- No real building, shop, brand, street name or flag: every sign is a picture (a loaf, a bone, books, a cup).
- The city is not her real city: nothing says which city it is (the owner has not said).
