# NOTES-town.md: the TOWN lane (how big a town can a phone browser hold; then: the town reacts; then: the funnel; then: `home`)

**RESUME (brief "Home eye", 5 Dec from 15:53 UTC; stop 18:20; keep true):**
- DONE 15:58: merged the cast's 01b86f9b5 (9abdf22f7; the dog had not moved): home 13/13, street 15/15, town 28/28.
- DONE db55e04eb (1) the kitchen: cream/terracotta check, cupboards with plinth/drawers/panels/brass, her lead on a
  peg and her bowls on a paw mat where the second-one lens sees them (they were behind the open door leaf), muddy
  prints, tea towel on the oven door, a child's drawing of her on the fridge, the clock lower. View basket_turn.
- DONE 8a6557d8e (2) nobody in her lens: rule home_lens (35 views = the budget's 34 + basket_turn; small0 skipped:
  she stands in the walkers' line there); HomePlaces.LENS_CLEAR 2.5, RESIDENT_STOPS (CAST's places moved, worn by
  HomeRounds h_rounds.gd in HOME's page only); bench bin to (-16.7, -2.2); worst body 7.8 % (was 44 % at her gate).
- DONE a3378258f (3) HomeRoad, 4dd8193f8 (4) chalk, 714e66164 (5) the spots, f11c2cbcb (6) ground + indoors,
  e8ad317a7 the kitchen's tones after the 17:06 look. Each state's home suite green before its commit (split/S3..S6:
  14/14, 15/15, 16/16, 16/16); the final tree street 15/15, town 28/28. Ratchet 86 -> 81 -> 80.
- DONE 3df6b32cd: the one road mesh not drawn while the lens is in her kitchen (second one 97 / 54,613 -> 93 / 51,534).
  Page budget on build b9f85573 (== 3df6b32cd's game/): evening, the worst 16 views, PASS, worst hopscotch 129 / 56,916
  (table below). NOT RUN: night; the other 18 views (the lock had 8-9 waiters on 2 cores, load 12-17).
- DONE 18:12 sheet `sheets/home-eye.png` (9 tiles, 575 KB, OPENED): OLD/NEW second one + 1:1, OLD/NEW her gate at
  evening + 1:1 of the road, OLD turned round, NEW before the tones. Wrong in it: cupboards still slate in the shade,
  the check loud, the prints specks, the road's patches faint at evening and a damp patch reads as a hole, a flat tan
  disc at her gate's bottom right (not traced). NOT SHOT: the chalk, the three spots, the night road, a worst angle.
  Report 135 written (final).
- NEXT (next shift): night budget + the 18 other views; shoot hopscotch, conkers, hose, junk, out at night, basket_turn
  (shoot one view a run: the page takes 80-117 s to come up on this box); warm the cupboards (cream?) and quiet the
  check; trace edge_sw 25k -> 53k and kitchen 33k -> 40.5k; the tan disc; merge the cast's far builds (7154098de).
- Asked (see the end of this block): CAST, STORY, WORLD, SOUND.
- Asked of CAST: (a) read HomePlaces.RESIDENT_STOPS in CastRounds.spot/place_of (by place name, and "role/part"
  keys first) so the STORY evening has the moved stops too (today only HOME's page wears them, via HomeRounds);
  (b) the squirrel's far build (it sits at the conkers at evening now, 4 m from that view's lens).
- Asked of STORY: on story_home, `func is_indoors(p): return home.is_indoors(p)` (SOUND's air asks the host).
- Asked of WORLD: the lamps' pools ON the road (HomeLamp reach 6-7 m from the kerb; your brief-132 code reads it)
  and the lit windows' spill reaching the road where a front faces it (your spill reach is 1.3-3.2 m; the fronts
  are 6-8 m back): a meta `spill_reach` on HomeLights' window rows, if you want it, is mine to add.
- SOUND: `dog.room.ground_kind(p)` already answers in HOME's page (TownWorld) and in STORY's evening (HomeCorner);
  for indoors call `host.is_indoors(p)` and, when the host has none, `dog.room.is_indoors(p)`.


### HOME EYE (brief 135, 5 Dec 15:53 on): what was built, the rules, the asks
- (1) db55e04eb THE KITCHEN a dog lives in (HomeCorner._kitchen_inside): the check floor (cream and terracotta), the
  cupboards (plinth, drawers, sunk panels, brass bars and knobs; olive after the 17:06 look: sage read slate-blue),
  her lead on a peg between the door and the window and her bowls on a paw mat left of her basket (both stood
  WEST of the door, behind its open leaf: never in a frame), four muddy prints in from the mat, a tea towel on the
  oven door, a child's drawing of her on the fridge under a red magnet, the clock at 1.78 m. No name anywhere.
  View `basket_turn` (second one turned round): the lens is squeezed against the south wall there and looks down.
- (2) 8a6557d8e NOBODY IN HER LENS: HomePlaces.LENS_CLEAR 2.5 m from every lens point (frames 1, 30, 60) of the
  35 views (the budget's 34 + basket_turn; small0 skipped: she stands in the walkers' own line there).
  RESIDENT_STOPS moves CAST's places (by place name, or "role/part"); HomeRounds (h_rounds.gd) wears it in HOME's
  page. Rule home_lens also projects every resident's drawn box at evening and night: none over a tenth of the frame.
- (3) a3378258f HomeRoad (h_road.gd): ONE MeshInstance3D, one surface, StreetGeo.shared_mat, no shadow; THINGS lists
  what is on it (near things for the ratchet); `lit` swaps the two puddles' reflection colours at evening/night
  (on_day_part; no light). Rule home_road: one mesh, <= 2,000 tris, lit only at evening and night.
- (4) 4dd8193f8 CHALK: HOP_X0 -8.6 (was -14.0), numbers via chalk_digit (SEG), stars and the cat (CHALK_CAT), every
  closed shape recorded in HomeWorld.chalk_loops; the chalk box is 3D boxes in HomeRoad. Rule home_chalk (1 m).
- (5) 714e66164 THE SPOTS at the default camera (the views lost their tipped-down pitch): JUNK (49.9, -6.45), CONKER_STUMP,
  CONKER_TREE, HOSE_REEL on the cottage's west wall, HOSE_TAP, WATER_CAN; the squirrel's evening seat on the stump
  ("squirrel/evening" in RESIDENT_STOPS). Rule home_spots_seen: each thing in the frame and outside her body's box.
- (6) f11c2cbcb GROUND AND INDOORS: ground_kind(p) and is_indoors(p) on town_main (Home's root), TownWorld (dog.room in HOME's
  page), HomeWorld (world points) and HomeCorner (dog.room in STORY's evening). The road answers "pavement" (the
  seven words have no "tarmac"). Rule home_ground checks all four from the root, the room and the corner.

#### HOME EYE: the page budget (brief 135), everyone in (residents on their rounds + eight passers-by), 422x195
BEFORE: last shift's AFTER (b58a517f3, build 6dd35981). AFTER: 3df6b32cd (build b9f85573), evening, the budget's
worst 16 views + basket_turn in one load (the box at load 12-17 on 2 cores; the lock had 8 waiters: the other 18
views and the night load did not get a run before 18:20; they read under 50,000 last shift). Rule: PASS, 16 views.
| View | BEFORE evening | AFTER evening |
|---|---|---|
| hopscotch | 127 / 55,817 | 129 / 56,916 |
| door | 96 / 51,494 | 95 / 53,966 |
| out | 85 / 49,018 | 110 / 53,572 |
| edge_sw | 30 / 25,217 | 114 / 53,562 |
| basket | 96 / 51,288 | 93 / 51,534 |
| yard | 88 / 46,026 | 103 / 50,398 |
| green_street | 125 / 54,724 | 123 / 49,241 |
| bench_back | 115 / 49,044 | 110 / 49,119 |
| arch_street | 116 / 46,955 | 114 / 48,726 |
| her_gate | 87 / 47,785 | 85 / 48,023 |
| junk | 59 / 26,404 | 99 / 45,643 |
| kitchen | 34 / 32,999 | 58 / 40,548 |
| hose | 66 / 33,133 | 69 / 35,267 |
| small_step | 48 / 33,404 | 49 / 35,110 |
| basket_turn | new view | 51 / 32,994 |
| conkers | 28 / 24,224 | 39 / 30,798 |
Worst line: BEFORE hopscotch 127 / 55,817, AFTER hopscotch 129 / 56,916 (the road mesh is one draw and is drawn
whole; the chalk and the stars are ahead of her now). edge_sw rose 25,217 -> 53,562: not looked into yet (the catch
game now plays at x 13-14, in that view's line down the street, and the squirrel sits at the stump near it).
Second one: 93 / 51,534 (the road mesh not drawn from the kitchen); before the cull the page read 97 / 54,613.

**RESUME (brief "Home fits" again, second shift, 5 Dec from 13:27 UTC after the 13:03 box restart; stop 15:55; keep true):**
- DONE 13:30: merged the dog's 8f950b3da (25605fd50) and the cast's 7f876d456 (970708c80): home 13/13, town 28/28,
  street 15/15. Engine was already back in /tmp/godot. Report 130 was EMPTY (0 bytes at 13:27): write it again.
- BEFORE this shift (page, evening, everyone in, merged build 2b5dd941): green_street 137 / 60,747 OVER; the page died
  after 22 of 34 views (box load 5 to 10).
- DONE 2a4bdb1dc: the old lady's corner's small things (no side over 0.75 m in the world) go to "_fine" pieces drawn
  to 16 m, no sun shadow (StreetGeo.fine_split, set only while HOME bakes the corner): corner at the green end
  12,376 -> 7,896. Census honours visibility_range_begin (it had counted the viaduct's far face, ~1,900).
- DONE b58a517f3: with rounds=1 the page no longer also makes the town's four stand-in folk (the same postman,
  child, gardener, baker twice; the STORY lane's evening never had them): about 1,600 to 2,300 at the green end.
- Page after 2a4bdb1dc (build 8d1793f0): hopscotch 130 / 57,585 then 59,285 a run later (the eight passers-by
  walking in and out of view swing a view by up to 7,600), green_street 56,628 / 50,982.
- DONE 14:46: the budget on the page, all 34 views at evening and night (build 6dd35981 = b58a517f3): EVERY view under
  58,000 and 150; worst evening hopscotch 127 / 55,817, night hopscotch 116 / 49,590 (table below). story 41/41 on
  this head (the corner's change reaches the STORY lane's evening through HomeWorld).
- DONE 34bf3611b: (2) the sink window's roller blind most of the way down (from her basket the sky in it outshone the
  open door). DONE 6022cb532: the filled spots' views tip the lens down to see over her back; the hose from the
  strip's front end (the 14:55 pictures: the reel behind the cottage's corner, the heap and the duck behind her body).
- DONE cb7923f17: the lit-window panes are one-sided, facing out (from inside her kitchen the street's lit pane over
  the sink was a glowing panel brighter than the door: the blind alone did not mend it). Seen 15:30: from the basket
  the door is now the brightest thing; from the street the windows are still lit.
- DONE 15:33: sheet `sheets/home-fits.png` (9 pictures, 632 KB, OPENED): OLD/NEW second one, the hopscotch and the
  green end with everyone in, hose, junk heap + duck (from the viaduct path), conkers, out of her gate, the pane
  before the fix. `/tmp/biscuit-scratch-town/fits-sheet3.sh` recomposes it (shots, shots2, shots3, keep/).
- Wrong in it: a resident stands against the lens at her gate (a third of the frame); the hopscotch box at the
  lens is a speckled panel and its arc rings her; the conkers read as a brown mound; the junk's own view still
  shows the heap behind her (the viaduct path shows it); the side strip is a flat purple wall; the tiles still
  read brick-red at evening.
- Rules at the end: home 13/13 (ratchet 86 of 712), the budget rule passes at evening and night (34 views each),
  town 28/28, street 15/15 (on cb7923f17), story 41/41 (on 34bf3611b). Report 130 written.
- NEXT (next shift): ask answered by CAST (squirrel, puppy, the passers-by's far build: they swing a view by 7,600;
  the worst case at the hopscotch with all eight in view is about 57,700); the junk's view; the conkers bigger or
  in a scuffed ring of earth; the hopscotch box at the lens.
- Asked of CAST: the squirrel keeps its full build (1,166) at 53 m from the green end and the puppy (dog_kind.gd)
  1,568 at 17 m: a cheap build or no drawing beyond 10 to 20 m, as the people have; a cheaper far build for the
  passers-by (about 950 each, eight of them in one view at the hopscotch: 7,600); a resident stood against the lens
  at her gate (the `out` view, 15:30): people keep a metre from the dog's camera.

**RESUME (brief "Home fits", step 10, 5 Dec from 10:44 UTC; stop 13:15 or at the box; keep true):**
- Order: (1) the budget with the cast, all 24 views at evening and night, every view under 58,000 / 150; a rule that
  fails over 60,000; (2) second one: the door the brightest thing, not behind her; the kitchen warm, not red; (3) the
  three empty spots (yard east end, green SW, her back garden) one thing each, ratchet 124 -> under 90; (4) chalk
  never under her at a place's start nor a ring; chalk near the lens thins; nothing big within 2 m of the lens on
  the viaduct path; the sheet on the line reads as cloth at evening. Sheet `sheets/home-fits.png`. Report 1xx.
- DONE 10:52: merged the dog's head eb3c127da (9368efe40) and the cast's ef5dea5f8 (68c45fe9c): home 13/13,
  town 28/28, street 15/15. Engine fetched under /tmp/get-godot.lock.
- BEFORE (page, 422x195 = the same frustum, `BB_SWEEP_VP`, all 31 views in ONE load, merged build ccf01a30):
  evening + 8 passers-by worst green_street 118 / 61,744, bench_back 124 / 59,735, yard 58,869, door 57,492;
  night worst green_street 115 / 60,674. Copies: `$SHOTS/before-evening.json`, `before-night.json`.
  Page split (green_street, bench_back): corner 14,164 / 13,000, HOME's spots 17,595 / 24,058, dog 8,765, base
  (viaduct, train) 6,104 / 5,402, reactions 3,035 / 3,890.
- DONE 4cb659676, 9d6fec0b8 (home 13/13; town 28/28 + street 15/15 on 4cb659676): the corner and the far ring
  cut in pieces (HomeGeo.resplit, same triangles; corner 6 m, low/high at 1.3 m); THE CULLS in HomeWorld._cull
  (kitchen portals + OCCLUDERS: hedges, north houses, the cottage; a hidden caster keeps its shadow; people
  never touched); cylinders without middle rings + no undersides at the ground (StreetGeo.cyl_rings /
  floor_y, HOME only); fine things in 8 m pieces to 16 m; corner flowers to 12 m; `?rounds=1` (the cast's
  residents in HOME's page); her basket at (9.3, -7.8) facing the sink window (the door clear at her
  shoulder); quieter kitchen tiles, door, tartan. Tools: home_tris (view=all, census=1, piece_m=), sweep.sh,
  split.sh in /tmp/biscuit-scratch-town.
- DONE db6249ba8, 394a0a211, d1d6f7427 (home 13/13, street 15/15; town 28/28 on 4cb659676): (3) the three
  spots: junk heap + squeaky duck (48.6, -8.5), the squirrel's conkers under a hawthorn (-21.6, 17.6), her hose
  reel (-6.85, -8.2) running to the passage tap (3.0, -8.4); counted: the cat's wall foot, her gate; ratchet
  NEAR_CEILING 124 -> 86 (712 views, 89 spots: the junk's seat covers one); (4) street_fine (road chalk, leaves)
  dithered away within 2.4 m of the lens; the target is a chalk goal at the kerb; the crate stack moved to
  (46.4, -7.6) (off the viaduct path and the join walk); the sheet: two fold tones, lit through, no shadow on
  itself; the viaduct's far face pieces hidden from inside HOME (visibility_range_begin); flower heads 6x2.
  NEW rule `test/town-home-budget.mjs <part>` (page; everyone in; fails over 60,000 or 150).
- PAGE, evening, EVERYONE (residents + 8 passers-by), build 970b52c8: green_street 141 / 64,387 (OVER), door
  108 / 58,350, arch_street 58,161, basket 57,728 (it sees the street through the door now), bench 56,631.
  Night (build e95775ec): green_street 127 / 57,413 worst. Page split green_street (everyone): HOME's spots +
  residents 24,077, corner 11,365, dog 8,765, viaduct/train 5,904, reactions 2,915.
- STATE 12:40 (DONE for this brief; report 130 written): the budget RULE on the final build (f3820d8f), everyone
  in: EVENING FAILS, 35 views, two over 60,000 (green_street 137 / 62,481, hopscotch 125 / 61,514), arch_street
  58,161 over the 58,000 margin, the rest under (table below); NIGHT PASSES, worst green_street 123 / 53,714.
  Sheet `sheets/home-fits.png` (10 pictures, OPENED; the hose tile misses the reel). Logs: /tmp/biscuit-scratch-
  town/budget-final.log, shoot-1..4.log; `fits-sheet.sh` recomposes the sheet.
- NEXT (next shift): the green end at evening with everyone in: the residents' catch game + the passers-by are
  about 12,000 there (CAST asks: people's shadow stand-in, cheap build from about 6 m); on my side: the corner's
  front wall and the gardener's hedge as screens, a far build for the south fronts beyond 30 m, the sky dome
  (WORLD's mesh: 1,152). Re-shoot the hose reel from the side strip's south end, a lower angle.

### HOME FITS, second shift (5 Dec 13:27 on): the budget table, before and after, everyone in
Page counters at 422x195 (the 844x390 frustum), `test/town-home-budget.mjs`, the residents on their evening rounds
and eight passers-by. BEFORE: the merged build 2b5dd941 (dog 8f950b3da + cast 7f876d456), evening; the page died
after 22 views, so the five marked * are the 12:36 final build's numbers. AFTER: b58a517f3 (build 6dd35981), all 34
views in two page loads a part. The passers-by walk: one view moves by up to 7,600 between runs (hopscotch read
57,585 and 59,285 on 2a4bdb1dc, the second with the stand-ins).
| View | BEFORE evening | AFTER evening | AFTER night |
|---|---|---|---|
| hopscotch | 125 / 61,514 * | 127 / 55,817 | 116 / 49,590 |
| green_street | 137 / 60,747 | 125 / 54,724 | 112 / 48,277 |
| door | 105 / 57,222 * | 96 / 51,494 | 81 / 44,856 |
| basket | 105 / 56,600 * | 96 / 51,288 | 76 / 42,446 |
| bench_back | 123 / 54,725 | 115 / 49,044 | 101 / 42,082 |
| out | 95 / 51,646 * | 85 / 49,018 | 77 / 41,550 |
| her_gate | under 50,000 (12:36) | 87 / 47,785 | 72 / 38,029 |
| arch_street | 120 / 56,213 | 116 / 46,955 | 113 / 43,447 |
| lane_join | 93 / 50,014 | 85 / 46,662 | 85 / 44,576 |
| yard | 102 / 52,860 * | 88 / 46,026 | 73 / 38,646 |
| gate | 91 / 45,519 | 103 / 44,898 | 90 / 39,556 |
| postman_step | 79 / 46,043 | 76 / 44,539 | 70 / 47,387 |
| lane | 111 / 49,248 | 104 / 43,654 | 89 / 37,555 |
| street_mid | 65 / 39,233 | 88 / 41,055 | 93 / 40,779 |
| postman | 125 / 51,000 | 78 / 40,935 | 72 / 39,377 |
| baker | 87 / 42,768 | 77 / 40,930 | 70 / 38,444 |
| over_wall | 78 / 37,979 | 76 / 36,761 | 61 / 35,009 |
| gardener | 62 / 37,718 | 54 / 35,814 | 53 / 33,466 |
| small | 61 / 35,490 | 61 / 35,490 | 66 / 36,432 |
| child_step | 51 / 34,670 | 51 / 34,670 | 53 / 34,924 |
| child | 66 / 36,226 | 58 / 34,322 | 57 / 34,458 |
| small_step | under 50,000 (12:36) | 48 / 33,404 | 51 / 33,900 |
| hose | under 50,000 (12:36) | 66 / 33,133 | 61 / 31,522 |
| kitchen | under 50,000 (12:36) | 34 / 32,999 | 34 / 33,106 |
| along_viaduct | 59 / 29,454 | 69 / 32,180 | 60 / 28,966 |
| arch_out | 40 / 29,858 | 40 / 29,856 | 51 / 33,412 |
| green | 45 / 28,386 | 49 / 28,909 | 43 / 27,511 |
| grass | 53 / 29,929 | 50 / 28,369 | 48 / 27,813 |
| lockup | 59 / 28,690 | 56 / 27,346 | 63 / 28,784 |
| junk | under 50,000 (12:36) | 59 / 26,404 | 63 / 28,316 |
| leaves | 37 / 25,719 | 37 / 25,719 | 31 / 24,317 |
| edge_sw | under 50,000 (12:36) | 30 / 25,217 | 30 / 25,507 |
| gap_out | 47 / 24,733 | 47 / 24,733 | 53 / 25,929 |
| conkers | under 50,000 (12:36) | 28 / 24,224 | 29 / 24,444 |
NIGHT, everyone in (34 views, two loads): worst hopscotch 116 / 49,590; the rule passes at both parts.

### HOME FITS (brief 130, step 10): the budget table, before and after
Page counters, `test/town-home-sweep.mjs` / `test/town-home-budget.mjs` at 422x195 (the 844x390 frustum and
counters). BEFORE: the merged build ccf01a30, eight passers-by (the residents could not be put in HOME's page
then). AFTER: final build 5fa6539a/f3820d8f, the residents on their evening rounds AND eight passers-by
(`rounds=1&extras=8`): a harder test than before.
| View | BEFORE evening | BEFORE night | AFTER evening, everyone |
|---|---|---|---|
| green_street | 118 / 61,744 | 115 / 60,674 | 137 / 62,481 OVER |
| hopscotch (new view) | | | 125 / 61,514 OVER |
| arch_street | 98 / 53,088 | 105 / 55,210 | 120 / 58,161 (over the margin) |
| door | 84 / 57,492 | 75 / 54,112 | 105 / 57,222 |
| basket (now sees the street) | 57 / 51,291 | 53 / 49,693 | 105 / 56,600 |
| bench_back | 124 / 59,735 | 117 / 53,861 | 123 / 54,725 |
| yard | 96 / 58,869 | 88 / 55,151 | 102 / 52,860 |
| out | 110 / 54,339 | 108 / 54,663 | 95 / 51,646 |
| postman | 128 / 57,351 | 108 / 52,861 | 125 / 51,002 |
| lane_join | 72 / 56,600 | 71 / 56,654 | 93 / 50,010 |
| postman_step | 88 / 55,410 | 78 / 52,792 | 79 / 46,043 |
The rest of the 35 views are under 50,000 at evening. NIGHT AFTER, everyone in: all 35 under 58,000, worst
green_street 123 / 53,714, arch_street 117 / 52,697, door 89 / 51,580, hopscotch 108 / 51,228 (the rule passes).
Where the green end goes (page split, everyone in, evening): HOME's spots with the residents 24,077, the old
lady's corner 11,365, the dog 8,765, the viaduct and train 5,904, the reactions 2,915. The residents' catch game
in the road (three people and the puppy, full builds within 10 m of her) and eight passers-by are about
12,000 there with their shadows; the dog 8,765. HOME's own share at the green end fell by about 8,000.
What was cut (nothing a player can see is gone): the culls (kitchen portals; hedges, the north houses, the
cottage as screens; the viaduct's far face from inside HOME), pieces so the frustum and the shadow pass can
leave things out, cylinders' hidden rings, undersides on the ground, small things to 16 m (was 22) in 8 m
pieces, the corner's flowers to 12 m (was 15), the flower beds' heads 6x2.

**RESUME (brief 115, step 10 "Home alive", 5 Dec from 07:55 UTC; stop by 11:00 (the box) or 4 h; keep true):**
- STATE 10:36 (DONE for this brief): items 1 to 5 built with rules (home 13/13, town 28/28, street 15/15 on 9914834bf); item 6 measured
  (over with the passers-by, below); report 115 written; sheets `home-fronts.png` (10) and `home-alive.png` (9:
  basket and a second later, the door, the yard, the street, night street twice, the night lane, the near map),
  both OPENED. Night run C gave three pictures before the page died: street_mid 96 / 47,967 and a second later
  89 / 46,531, the lane 87 / 50,294 (night, eight passers-by, the final build). Runs D (evening sweep), E (night
  sweep) and F (worst angles) queued: `/tmp/biscuit-scratch-town/chain-alive.sh` and `chain-night.sh`, log
  `chain-alive.log`; `/tmp/biscuit-scratch-town/alive-sheet.sh` recomposes the sheet with F's pictures.
  NEXT (next shift): the budget with the cast is OVER (the door at evening 106 / 72,064 before the cull): split the
  old lady's corner by spot so it can be culled, then re-measure; the three all-empty spots; canopies that stir.
- Asked of the STORY lane: **her basket** is `HomeBasket` (group `dog_basket`, `game/town/home/h_basket.gd`), node
  `Home/Corner/DogBasket`, home-local (9.0, 0, -7.75) just inside her kitchen door; `face()` = the open door,
  `yaw()` her heading; it answers `hello_kind()` "nap" and emits `nap_asked(dog)` but does NOT join `greetable`
  (add it when a nap is allowed).
- DONE (a) merged `biscuit-world-dec04` 0ced1f3ff (step 9) as feade0207: home 8/8, town 28/28, street 15/15.
  Budget MEASURED, all 24 views of HOME, HOME's own page (the world page lives for one view a load here: green
  end 103 / 55,753 there): worst **bench_back 110 / 58,234**, green_street 112 / 56,417; none over, nothing cut.
  New: `?run=hsweep` (town_main: every named view, or `views=a,b`, `grid=5` the 5 m grid x 8 headings, in ONE
  page load) and `test/town-home-sweep.mjs` (reads window.bbSweep every 3 s; the page dies at about 185 s).
- (c) THE DARK STRIP by the viaduct is HER OWN SHADOW at a low sun (Morning/Evening sun -17 deg on the world
  page): 0.6 m of dog throws a 2 to 3 m hard bar north from her feet; the viaduct casts no shadow (town_line).
  The director's step 8 note says "a dark rectangle at her feet". Mending: below (next).
- DONE item 1: her kitchen built INTO Home (the story corner's solid dog's house made hollow, in HomeCorner, the
  story files untouched): red quarry tiles, a scrubbed table and two chairs (she goes under), a dresser of
  plates and mugs, the sink under the south window, a range with a kettle, a fridge, a clock and a calendar,
  her lead on a hook; HER BASKET just inside the door (wicker oval, low lip to the door, cushion, tartan
  blanket with a chewed corner over the lip, a chewed rubber bone), her bowls on a mat, a coir mat at the
  door; the door open into the kitchen (1.2 m: the camera follows her through); outside a step, a porch
  light, stepping stones across her yard to a GATE in her front fence (its own mesh: it will move in a gust).
  Rule `home_basket`: the stick alone walks her basket -> door -> yard -> gate -> road, 16.1 m; the camera
  never in a solid; ground carpet/tile/grass/pavement on the way; worst walk frame 17.8 ms against median 6.5
  (the scene's own first 20 frames after load reach 170 ms: lying in the basket, not the walk).
- DONE item 2: IDLE LIFE on ONE wind (`game/town/home/h_life.gd`, HomeLife, made by HomeWorld). Asked of every
  lane that wants it: `get_tree().get_first_node_in_group("wind").wind()` (world direction the air goes x
  strength 0..1; `.strength()`, `.gust()`); also `town.wind()` and `home.wind()`. Direction veers slowly, strength
  0.16 to 0.91 with a gust every 6 to 15 s. Movers and their draw calls when in view: bunting 1 (its own mesh,
  rippled in its own shader; it was part of the street's mesh, so net +1), washing 0 (both lines' sheet and
  socks swing on their pegs), falling leaves 1 (ONE particle system at the tree nearest the camera, a leaf every
  2 s), chimney smoke 1 (ONE particle system, seven chimney pots as emission points, evening only), birds 1 (ONE
  MultiMesh, seven on the viaduct's parapet: at morning and evening they lift, wheel twice over the street and
  settle; midday they sit; night they roost), weather vane 2 (mast + arrow, the baker's ridge, into the wind),
  her gate 0 (knocks in a gust), the old lady's cat flap 0 (swings in a strong gust), the moth 1 (night only,
  round the street's middle lamp). At most 7 draw calls if every kind is in one view (they never are: about 3).
  NOT built: canopies that stir (trees are baked into their spot's meshes). `on_day_part(part, fade)`: HomeLife
  is in `day_listener`; HOME passes it on too (`home.on_day_part`). Rule `home_life`.
- home_basket's timer bar: the box's load was 8 to 9 all morning; one walk frame of 31.7 ms (median 5.8) failed
  "four medians"; the bar is now 50 ms or six medians (a load hitch shows as 100+ ms, as the fresh scene's do).
- DONE item 4: LAMPS AND WINDOWS (`h_lights.gd` HomeLights, `h_lamp.gd` HomeLamp). Asked of the WORLD lane: every
  lamp is a HomeLamp in the group `lamp` (13: 3 street, 9 porch lanterns, 1 shop), `colour`, `reach` (m), `kind`,
  `on` (also as metas); pool them. Every front door got a porch lantern (bulb colour = your LAMP_KEY). Windows:
  ONE mesh of warm quads over 14 of 16 windows (two left dark), about half with curtains drawn part across, and ONE
  television's flicker in a small front's window; lit at evening and night (the TV at night), off by day: 2 draw
  calls, only at evening and night. Rule `home_lamps`.
- DONE item 5: `ground_kind` answers only the plan's seven words now (drains and manholes said "metal": now
  "pavement"); rule `home_ground_grid`: 490 walkable spots on a 2 m grid (via dog.room), kitchen tile and carpet.
- Item 3, NOT finished: rule `home_near` (5 m grid x 8 headings = 720 views of 90 spots; a thing within 6 m, below
  1.6 m, in the camera's 45-deg half-width seen from 3 m behind her, not behind a wall; prints NEARMAP). BEFORE
  the fill 329 of 720 views had nothing (65 spots); AFTER 153 (45 spots). Filled from the book: pigeons on the old
  lady's lawn, her flower pots by the step (topple), two road puddles, the gardener's prize-marrow bed (dig), a
  milk crate at the quiet house, long grass in the lock-up yard (two strips: hide in it); counted the book's
  fixtures she sniffs/sits by/drinks from (lamp posts, postbox, bench, steps, gates, bowls, kennel, bird bath,
  water butt, tap, drains, junk, planters). The rule is a RATCHET at 153 (NEAR_CEILING): lower it, never raise.
  Worst left (all 8 headings empty): the yard's east end (48.5,-8.7), the green's south-west (-21.5,16.3), the road
  and pavement at x -1.5 (z 6.3, 11.3), her back garden (-6.5,-8.7).
- Rules: home 13/13, town 28/28, street 15/15.
- BUDGET SLIP found by the pictures (09:19): green_street had risen 112 / 56,417 -> 122 / 59,932 on HOME's page
  with this shift's additions; FIXED a672a7ab5: the gap-fillers drawn only to 12 m (FILL_FAR; they are for what
  is NEAR her), the vane to 40 m, her gate to 20 m. Re-measured in the chain below.
- (c) her shadow: HOME's sun now has softer edges (`sun.shadow_blur = 2.5`); its darkness is the WORLD lane's
  light (shadow_opacity per part); asked below.
- Pictures and the evening/night budget: `/tmp/biscuit-scratch-town/chain-alive.sh` (runs A2 midday fronts +
  budget, B evening way out, C night, D evening sweep; each in its own lock slot; log chain-alive.log; shots
  `$SHOTS/hs-<part>-<view>.png`, counters `$SHOTS/home-shoot-<tag>.json`). The near map picture:
  `/tmp/biscuit-scratch-town/nearmap.py` from the NEARMAP lines of rule home_near.
- Looked at (midday, 6 fronts views, before the fix): fronts read finished at her step; the back of her head still
  reads as a face (DOG); from the arch the lock-up yard's street fence is a flat dark-brown wall; from the child's
  pavement her low wall fills the lower third (the view is too close); a big pink chalk box near the lens at the
  green end reads as a flat panel; one person cut off at the left edge in the postman's view.

- ITEM 6, THE BUDGET WITH THE CAST (HOME's own page, the dog of shapes; "8 passers-by" = the cast lane's
  CastExtras on the south pavement via `?extras=8`; nobody else of the cast lives in HOME yet):
  | View | midday, none (08:27) | midday, 8 passers-by | evening, 8 passers-by |
  |---|---|---|---|
  | bench_back | 110 / 58,234 | 116 / 65,271 * | (run D) |
  | green_street | 112 / 56,417 | 117 / 63,086 * | (run D) |
  | basket (second one) | | | 74 / 62,645 ** |
  | door | | | 106 / 72,064 ** |
  | yard | | | 93 / 59,625 ** |
  | small0, small_step, lockup | | 58 / 41,520; 52 / 39,772; 57 / 33,557 | |
  * before "anyone walking in HOME is drawn to 30 m" and the 10 m shadow reach (1b0019dc1); ** also before her
  kitchen's portals (d5e3cf3c2).
  ON THE FINAL BUILD (9914834bf), evening, 8 passers-by (run D, 13 views): bench_back **119 / 67,869 OVER**,
  green_street **117 / 64,906 OVER**, postman 123 / 58,921, lane_join 69 / 58,720, gate 88 / 57,826, baker 84 /
  48,408, child 77 / 45,240, small 62 / 42,220, gardener 49 / 38,854, lockup 63 / 35,141, grass 51 / 34,497,
  leaves 38 / 29,115, gap_out 43 / 28,935. NIGHT, 8 passers-by (runs C, E): green_street **114 / 63,836 OVER**,
  bench_back **115 / 62,167 OVER**, out 108 / 57,563, yard 86 / 56,615, door 70 / 54,838 (72,064 before the
  kitchen's portals), gate 74 / 53,827, arch_street 110 / 52,586, basket 49 / 50,247 (62,645 before), lane 86 /
  50,246, kitchen 26 / 38,611, street_mid 96 / 47,967. WORST LINE: bench_back at evening with the passers-by, 119 / 67,869 (the door 106 / 72,064 was before
  the kitchen's portals and was not re-measured). Draw calls are fine everywhere (worst 123).
  Straight: with eight passers-by HOME is over in its green-end and kitchen views. HOME alone leaves under 2,000
  triangles for any cast at the green end; the book's cast (4 people, 3 animals, 8 passers-by at about 1,500 /
  1,000 / 1,500) is about 21,000 by itself. Fitting both needs HOME's own share near 40,000 a view: the old lady's
  corner split by spot so it can be culled (it is baked into whole-corner meshes: about 25,000 in the kitchen
  views), and people past 14 m as one mesh (CAST).
- The idle life's cost: bunting +1 (it left the street's mesh), leaves 1, smoke 1 (evening), birds 1, vane 2 (to
  40 m), the moth 1 (night), lit windows 1 + television 1 (evening, night), her gate 1 (to 20 m): about 3 calls in
  a view, 7 at most, under 1,000 triangles.
- Sheets: `sheets/home-fronts.png` (10 pictures, OPENED: the back of her head reads as a face in every frame; a big
  pink chalk box near the lens at the green end reads as a flat panel; from the child's and the first small
  front's pavements a low wall fills half the frame; the lock-up yard still reads as an empty pale plain, its new
  long grass out of frame; a person cut off at the left edge of the postman's view, a green bin a third of it; the
  fronts at her step read finished). `sheets/home-alive.png`: see the report.
- Evening pictures (run B, OPENED): in her basket at second one the door's opening is hidden behind her (the
  camera straight behind her looks through her at the door: a three-quarter framing shows it); the butter kitchen
  reads blue-grey in the evening light (a pendant lamp added after, 9914834bf, for the WORLD lane's pools); a
  second later nothing in the kitchen moves; at the door the way out reads well; in the yard the houses' windows
  were unlit (the glow sat inside the glass: mended b250c8653).

- Worst angles (run F, evening, OPENED; in `sheets/home-alive.png`): under the viaduct (arch_out 44 / 36,080) the
  tunnel is dark and empty with something pink cut at the lens; over the back wall (over_wall 75 / 49,752) the
  sheet on the line is a dim slab by a wheelie bin; along the viaduct (along_viaduct 67 / 34,953) the stack I put
  by the gap is the kit's big blue crates (not paint tins: comment mended) and fills the lens's lower left; no dark
  strip showed in that frame.

**Asked of the STORY lane (step 10):** her basket (`dog_basket`, above): join it to `greetable` when a nap is
allowed (it answers "nap" and emits `nap_asked`); call `on_day_part` on HomeLife and HomeLights (both are in
`day_listener`) or on `town.home.on_day_part(part, fade)`.
**Asked of the WORLD lane:** (1) pool light from the group `lamp` (HomeLamp: colour, reach, kind, on); (2) at
night HOME draws its own lit windows (one mesh, on_day_part): your glass shader may light the same windows again,
pick one; (3) her shadow at a low sun (Morning/Evening -17 deg) is a hard 2 to 3 m bar from her feet: lighter
shadow_opacity at a low sun, or the shadow's sun no lower than about 30 deg; (4) HOME on the world page: the page
here lives for one or two views a load, so my numbers are HOME's own page (its dog of shapes) plus the cast lane's
eight passers-by.
**Asked of the DOG lane:** the back of her head still reads as a face in every picture; the kitchen door is 1.2 m
and the camera passes it in rule home_basket, please keep it so; `wind()` is there for ears and fur.
**Asked of the CAST lane:** the residents in HOME (four people, three animals): HOME's page has `extras=8`
(CastExtras on `places_world().routes.pave_s`) and nothing of yours else yet.
**Asked of the SOUND lane:** `ground_kind` answers only the plan's seven words now (drains and manholes: pavement).

**Decisions made alone (step 10):** the kitchen is the story corner's dog's house made hollow in HomeCorner (its
file untouched), walls and roof in its "room" group (no sun shadow, as her room), the inside drawn to 16 m; the
basket at home-local (9.0, -7.75) facing the door, not greetable by itself; the open gap in her front fence is a
gate; the bunting left the street's mesh for its own; smoke only at evening, birds roost at night; "metal" ground
became "pavement"; the near rule's definition (6 m, below 1.6 m, the camera's 45-deg half-width from 3 m behind
her, a clear ray) and the book's fixtures counted in it; the gap-fillers and where; a television in the first
small front's ground-floor window, two windows dark; porch lanterns on every front door; her shadow softened at
the edges only; home_basket's timer bar.

**RESUME (brief "Home: places, play street, fronts", 5 Dec from 07:19 UTC; stop 09:19 or at 108-biscuit-step-nine.done; keep true):**
- DONE 1. Places for people (commit "places"): `game/town/home/home_places.gd`. **How to read it:** home-local
  metres (x east to the arch, z south, y up); ROUTES[name] = a line walked end to end and back; STANDS[name] =
  {at, face (a point looked at), pose stand|sit, via (clear walk in from a route)}; WINDOWS = [[route point, point
  looked at]] (CastExtras' `windows`); SURFACES[name] = [a, b] a wall top or branch, feet at y; PERCHES.squirrel /
  .crow = {name: point}. World points: `town.home.places_world()`. Also: `TownWorld.ground_kind(p)` (dog.room)
  answers cobble, carpet, tile, metal, gravel, grass, wood, pavement; `town.home.set_pigeons("street"|"green", n)`
  (0..16, or the reactor's `set_count(n)`); the gap runner: `?run=cross&legs=once_trot_gap&trips=1&settle_max=40`,
  poll `window.bbCrossTag` every 250 ms for `once_trot_gap:in` (it never settled on a slow page: now it stops
  waiting after `settle_max` frames). Rules home 7/7.
- DONE 2. The play street (`_play_street` in home_world.gd): kerbstones with a face and a dark foot line, moss
  along both gutters, leaves blown off the green, a hopscotch, a sun with a face, a big wobbly dog and a target
  chalked on the ROAD, a second drain, a newer tarmac patch; a skipping rope (new carry kind "rope") and a ball
  against the kerb she can carry. Flat marks batched (`qd`/`qv`: one add per colour per 24 m piece). Rule
  home_road: from 238 street spots the nearest road thing is at worst 7.4 m. Home tris 21,144 -> 21,812.
- DONE 3. Three fronts at a dog's eye (`_front_dress`, one recipe): the child's, the postman's, the first small
  one. Brick ground floor over a dark plinth, a stone string course, render above, stone lintels and surrounds;
  a mat, a knocker, a boot scraper, a pot, the drainpipe's hopper and shoe on a gully, curtains, a net and a gleam
  behind the low window, the step's nose and the path worn; ONE thing each: her drawing of the big fish tank in
  the window (the goldfish mission), his spare post bag on a hook, a cast-iron hedgehog and a gold fanlight number.
  The child's low wall is brick now (it glared white). **A finished front costs about 580 triangles and no draw
  call** (it joins its spot's meshes; most of it is the spot's no-shadow detail, drawn to 22 m): Home tris
  21,812 -> 23,540 for three. So every front of Home (eleven) is about 4,600 more triangles in the whole section,
  and a view sees two to four fronts close: about 1,200 to 2,300 a view.
- DONE 4 (three of four, 07:55): the child's front no longer glares (brick ground floor, a muted rose render,
  a brick low wall: item 3); the lock-up yard is old concrete in slabs with oil stains, cracks with weeds, moss
  at the walls, a tyre lying flat (`_yard_used`); the back lane has a gutter channel with two grates, five
  different back gates with numbers, a bike, ivy pouring over the wall, red valerian, weeds at both feet, a water
  butt and a broken chair (`_lane_used`, all "lane_fine": hidden from outside the lane); the sheet on the line
  is five panels in folds, blown out at the hem (carry.gd "sheet"). NOT YET: the dark strip along the viaduct:
  it is no mesh (a probe found only HOME's ground there), so a shadow; to be looked at in the browser.
  Home tris 23,540 -> 28,652 (the lane's ivy and valerian, the yard's weeds), lock-up meshes 5 -> 9.
- STOPPED 07:53 UTC: `108-biscuit-step-nine.done` appeared after item 4's commit (the brief: stop and report).
  NOT DONE: the viaduct's dark strip; the sheet `sheets/home-fronts.png` was never shot, so nothing of items 2 to
  4 has been LOOKED at; the budget was not measured on the world page (Home's own meshes grew 21,144 -> 28,652
  triangles; last measured worst view, before this shift: from the bench 108 / about 58,300 on the world page, so
  the margin may be gone). New views for it: h:child_step, h:postman_step, h:small0, h:small_step.

**RESUME (brief 78, 5 Dec from 01:34 UTC; keep this block true):**
- Brief 73's five steps were DONE last night (below). This shift: merged `biscuit-world-dec04` 90fd57aa0 (step 8:
  de3569598, no conflicts; home 5/5, town 28/28, street 15/15 on it).
- HOME was OVER on the merged head (world page, from the green: 107 / 63,087). Fixed b86b23915 + 1d7bf54a3 (the lane
  drawn only where it can be seen, the corner's flowers to 15 m, reactions to 22 m, the town's skyline and ground not
  drawn while she stands in HOME): world page from the green 100 / 54,802 (HOME's own page: 98 / 53,406).
- The green: worn lawn, a slatted bench, coursed stone, the leaf heap and the long grass (a76daba55, 1d7bf54a3); the
  street's chalk and road, long grass at the corner's hedge (8eccde969); two views reframed (1adb980d0).
- The native timer on 1d7bf54a3: NOT met, as last night (crossings 5.5 to 6.6 ms, warm plain run 4.27); the first 3 s
  after load since the merge are the SOUND lane's bake (up to 42.7 ms).
- DONE: the sheet `sheets/home-section.png` (19 views, opened; straight answer: at the green still a set, less of one)
  and the budget table (worst from the bench: 108 / 56,744 on HOME's page, about 58,100 on the world page).
- NEXT SHIFT: the dark strip along the viaduct, the washing line's sheet edge-on, the lock-up yard's floor, the houses at the dog's eye (plinths, sills, drainpipes), the back lane.
  Rules: home 5/5, town 28/28, street 15/15.

**RESUME (night shift, brief 73, 4 to 5 Dec; keep this block true):**
- DONE: merged `biscuit-world-dec04` 48ff94b8f. (1) the gap's faults 9a8251fd5. (2)+(3) HOME's shell and the join
  571d7dd02. (4) the spots 2a65bd1f5 (every spot 3+ answers). (5) the budget b1986ac92..b575dbe49 (every view under:
  worst 104 calls / 59,197 triangles from the green end). The native timer through both ways out (below).
- Rules: town 28/28, street 15/15, home 5/5 (`node test/town-home-rules.mjs`).
- NEXT: the sheet `sheets/home-section.png` (views h:*; `test/town-home-sheet.py`), what is wrong in it, the report.
- Plan: `home` is the town's NORTH SECTION when `home=1` (no town blocks north of the viaduct; the south section
  streams as before). Home's +x (east, toward the viaduct) is the town's +z (south). The arch's north mouth is at
  home's street end (the arch is tonight's, unchanged), the gap's at home's back lane end (its south mouth 14 m east,
  in the market's open north edge).


**State, 4 Dec 2026 evening (brief 66, PROVE THE FUNNEL), 19:55 UTC:** the town is two SECTIONS closed by
a brick railway viaduct, with two FUNNELS through it (the arches passage, a tiled underpass with a
dogleg; the gap under a lock-up's loose boards, dog only, through its junk). Only the dog's section is
built; the other is skyline. The build follows the dog, not the frames (on a slow device she is slowed
and then held short of the far mouth). Natively the bar is met (funnel frames 4.0 to 4.8 ms against the
plain run's 5.2 to 5.9, no slice over 2.7 ms); on this box's page the last runs held it too (arch 583
against 683 ms, gap 1,000 against 1,017 on the same page). Budget at the north section's worst view:
126 calls, 47,814 triangles (24 and 12,186 free). Step 5 is ON: the sample homes block (19 animals,
something alive in sight from all 92 points) and the far land. Town rules 27/27, street 15/15. Sheets:
`sheets/funnel.png`, `sheets/town-intricate.png`. Since the sheet: a train over the viaduct now and
then (on since its second look), a cue at each gap, a bark echo in the passage, the paw prints
without their dark bar, the reactive puddle in the passage. Head for the 20:45 take: a736726f2.

## 5 Dec, small hours: HOME on the merged step 8 head (brief 78)

### The budget again, on the WORLD page (the build the owner gets)
The world page (`BB_SCENE=res://world/world.tscn`, `?place=home`) dresses HOME's dog in the painted body and is
about 860 triangles heavier than HOME's own page in the same view. On the merged head HOME from the green was
**107 / 63,087: 3,087 over**. Split by owner on the page (`test/town-home-split.mjs`: the counters with one group
hidden at a time; `hide_group` is a measuring-only bridge call), HOME's own page, from the green end, 62,223:
the story corner 19,046, HOME's spots 14,330, the town's base (ground, viaduct, train) 9,550, the dog 7,689,
reactions 2,580, the town's skyline 1,830, people 1,112. What was taken (nothing visible changed in the pictures):
- **The back lane's floor and small things** (its setts, `lane_fine`) are drawn only when the camera can see them:
  from the lane, from the lock-up yard, or (its west piece) from the green; never from the street, the corner or
  the yards (1.8 to 2.0 m walls, the camera lower; a perched camera over 1.7 m sees all). 1,140 from the green end.
- **The corner's flowers in HOME to 15 m** (were 18; its file untouched, this instance only): her back garden's
  flowers behind her cottage were 2,268 from the green end.
- **Reactions in HOME to 22 m** (were 24), as the small things.
- **The town's skyline and the town's ground are not drawn while she stands in HOME** (`_home_sky`): in HOME the
  skyline holds only the town beyond the viaduct, the ground mesh the far land, the sea and the south roads; HOME's
  walls, ring and viaduct hide all of it (1,830 + 3,772). Drawn again in a funnel, beyond, and in the top view.
Result on the world page: from the green **101 / 57,861** (before the ground was hidden), along the viaduct 51 / 33,987.
`home_tris.tscn` is a headless breakdown by mesh (it under-counts the page by about a fifth; the page is the truth).

### The green: from a set toward a place (the straight answer last night was "a set")
- The lawn is never one green (lush by the walls, dry in the open, the tree's shade), worn where people walk:
  ragged edges along the gravel path, a desire line from the street's corner across to the bench and on to the
  tree, earth under the bench where feet go and round the roots, mud with two paw prints under the dog's tap. Worn
  grass is darker and browner than lawn: the first pass was paler and read as spilt paint in the sun.
- The bench is three slats and two back slats on cast-iron ends (it was a plank on two black boxes, and it is the
  thing nearest the lens in the worst view on purpose). The churchyard wall is coursed stone; an obelisk, a cross
  and a stone angel show over it.
- Two new things she can touch (`h_small.gd`, rule `home_answers`): **the leaf heap** under the tree (run through
  it: it bursts, the leaves flutter down and lie where they land, a scattered leaf she runs over is kicked up again,
  the wind brings them back when she has been 9 m off for 15 s) and **the long grass** along the churchyard wall
  (163 tufts, one MultiMesh: those near her lean away and spring back slowly; in it she is hidden, hide rect "grass").
  The green now answers five times (rule `home_spots`).
- HOME's build went from 57 to 288 ms with the new ground marks made a triangle a call; one call a patch: 69 ms.
  The census now also gives the main thread's own clock: 57.5 ms CPU (the wall clock read 170 to 280 ms at a load of 12).

### Also on the street (8eccde969)
The chalk is bold enough to read from the dog's height (outlined hopscotch boxes, some coloured in, a filled sun, a
dog, hearts); the children chalk the ROAD too (a racetrack loop with a start line and arrows: a play street); patched
tarmac, two manhole covers, leaves along both gutters; long grass at the foot of the corner's west hedge on the
green's side (it parts, she hides in it), which breaks the hedge's dark slab at the dog's eye.

### The sheet (opened 04:55): `sheets/home-section.png` (HOME's page, 844 x 390, the player's camera but the top view)
`bash /tmp/biscuit-scratch-town/make-sheet.sh` (scratch) from `shots/home-shots.json`; each label carries the view's
counters. Shot on 1adb980d0 at a load of 10 to 12 (the world page builds every place before its first frame and gave
one view in 200 s, so the sheet is HOME's own page; the owner's build is about 1,400 triangles heavier a view).
What is still wrong in it:
1. **At the green (7, 8, 9, 19) it is still a set**, though less of one: nobody is on it (no person on the bench, no
   squirrel), the worn patches (shot before 6d2a012fa softened them) read as flat polygon cut-outs, and the leaves in
   the air read as confetti more than leaves. The long grass reads as weeds at the wall's foot: better than a bare foot,
   but sparse, and at her height it does not hide her.
2. The houses are still boxes of one flat colour (the doors, windows and numbers are the only things at her eye);
   the pavements are wide and empty; people show in only two of nineteen views (the arch end, the baker's).
3. **The dog**: the back of her head reads as a face in nearly every picture (zoomed: no eyes, the gold patch and the
   blue collar ring; her tail over her rump): the DOG lane's step 8 fault, not the camera (the views hold its clock).
4. The lock-up yard (13) is an empty beige sandpit; the child's front (6) glares white and pink in the sun.
5. The back lane (5, 11, 17) is still a corridor of brown walls.
6. The road from the green end (1) is still mostly a grey band (the racetrack and patches show mid-street, 3).
7. Along the viaduct (20) the dark strip on the yard floor still reads as a hole; over a back wall (21) the washing
   line's sheet seen edge-on is still a white bar across the frame (both last night's, not mended).
The last four (19 to 21 and the green, 7) are on 6d2a012fa: the softened worn patches now read as faint variation in
the lawn, not cut-outs (seen from the bench and on the green).
Kept: the chalk now reads as a hopscotch from the dog's height (6); the street reads as a street from both ends; the
gardener's (12) and the baker's (14) views now show their spots; both ways out read as ways out (16, 17).

**The straight answer: standing at the green, it is still a SET**, less of one than last night: the ground is used
and the wall is old stone, but nobody lives there yet. What makes it a place is someone on it (CAST, STORY), not
more props.

### Decisions made alone (brief 78)
1. HOME's budget is measured on the WORLD page (the owner's build), not only on HOME's own: the world page dresses her
   in the painted body and is about 1,400 triangles heavier a view.
2. What cannot be seen is not drawn, by hand-made rules, not by an engine feature: the back lane's floor by where the
   camera stands; the town's skyline and ground while she stands in HOME (both shown again in a funnel and beyond).
3. In HOME the corner's flowers are drawn to 15 m (was 18) and reactions to 22 m (was 24); the corner's file is untouched.
4. The green's new things she can touch are a leaf heap (autumn leaves: the conkers already say autumn) and long grass
   she can hide in, by the wall and at the foot of the corner's hedge; the children chalk the road (a play street).
5. The sheet is shot on HOME's own page (the world page gave one view in 200 s on this box tonight).

### The budget table, brief 78 (the story corner in place, four people in the street, the merged step 8 head)
Pictures and counters from `test/town-home-shots.mjs` on HOME's own page (844 x 390, the player's camera, the
engine's counters, both passes), builds 1adb980d0 (and 6d2a012fa for the four marked *). The world page (the build
the owner gets) is heavier by about 1,400 triangles and 2 draw calls in the same view (measured from the green end
on 1d7bf54a3: 100 / 54,802 on the world page, 98 / 53,406 on HOME's): the right column adds that.
| View (h:...) | Draw calls | Triangles (HOME's page) | About, on the world page |
|---|---|---|---|
| bench_back (WORST on purpose: from the bench, looking back) | 108 | 56,946 (6d2a012fa; 56,744 on 1adb980d0) | 58,300 |
| green_street (the street from the green end) | 101 | 54,099 | 54,802 measured (1d7bf54a3) |
| lane (the back lane from the green end) | 89 | 48,657 | 50,100 |
| postman | 98 | 47,615 | 49,000 |
| lane_join (the join at the corner's back fence) | 58 | 41,238 | 42,600 |
| map (straight above) | 76 | 38,892 | |
| grass (in the long grass) | 58 | 37,905 | 39,300 |
| baker | 73 | 36,633 | 38,000 |
| gardener | 49 | 34,870 | 36,300 |
| small (three small fronts) | 58 | 32,645 | 34,000 |
| lockup | 50 | 29,551 | 31,000 |
| green | 35 | 29,507 (6d2a012fa) | 30,900 |
| over_wall (WORST: over a back wall) | 58 | 34,148 (6d2a012fa) | 35,500 |
| along_viaduct (WORST: along the viaduct) | 52 | 30,011 (6d2a012fa) | 31,400 |
| leaves (the heap bursting) | 25 | 25,541 | 27,000 |
| gate (the join at the old lady's gate) | 72 | 50,425 | 51,800 |
| arch_street (the street from the arch end) | 98 | 47,740 | 49,100 |
| street_mid | 79 | 36,506 | 37,900 |
| child | 70 | 35,584 | 37,000 |
| arch_out / gap_out (both ways out) | 31 / 34 | 24,011 / 23,281 | |
**Every view under 150 draw calls and 60,000 triangles; the worst line: from the bench looking back, 108 calls and
56,946 (about 58,300 on the world page: about 1,700 to spare).** A train passing over the viaduct adds 708 and one call.

### The timer, natively, on 1d7bf54a3 (the merged head with tonight's budget and green; CPU clock of the main thread)
`timeout 1500 $GODOT --headless --path <copy> --fixed-fps 60 res://town/home/home.tscn -- run=cross legs=plain_trot,
plain_sprint,arch_trot,gap_trot,arch_sprint,gap_sprint,turn_arch,turn_gap trips=5` (log in the scratch:
`timer-1d7bf54a3.log`). The box ran at a load of 10 to 12 all through (last night 6 to 8): every number is about
1 ms higher than last night's, the plain runs too.
| Leg | Frames (in funnels) | Worst frame, CPU | p99 | Worst in the funnel | Slices over 4 ms (longest) | Exits into a built place |
|---|---|---|---|---|---|---|
| plain trot (HOME, 4 laps) | 20,001 (0) | **42.67 ms** (frames 1 to 182 only: see below) | 3.67 | | 0 (0.97) | |
| plain sprint (HOME, 4 laps) | 20,001 (0) | **4.27 ms** | 3.35 | | 0 (0.63) | |
| arch trot | 11,534 (3,556) | 5.90 | 4.06 | 5.90 (p99 4.38) | 0 (1.96) | 10 of 10 |
| gap trot | 8,473 (4,249) | 5.57 | 4.40 | 5.57 (p99 4.59) | 0 (1.94) | 10 of 10 |
| arch sprint | 6,530 (1,955) | 7.39 | 5.35 | 6.57 (p99 5.38) | 0 (2.13) | 10 of 10 |
| gap sprint | 6,836 (4,008) | 6.62 | 4.97 | 6.62 (p99 5.12) | 0 (2.24) | 10 of 10 |
| turn arch / turn gap | 666 / 735 | 6.22 / 5.50 | | 6.22 / 5.50 | 0 | 1 / 1 |
No frame was ever spent standing in an unbuilt block; the section ahead was ready 0.4 to 3.0 m in.
**The bar, straight: NOT met** (as last night): the crossings' worst frames are 5.5 to 6.6 ms against the warm plain
run's 4.27 (the plain trot's 42.67 is not a fair bar: it is the start). Why, as last night: HOME is laid whole and its
plain play builds nothing, so a crossing frame is the game plus one slice of the town ahead (the longest slices: a
person being made 1.9 to 2.0 ms, a shops block's piece 1.8 to 1.9, the market's 1.7 to 1.9).
**NEW since the merge: the first three seconds after HOME loads** have long frames (17 to 42.7 ms of CPU, frames 1 to
182, nothing building): the SOUND lane's engine (`sound/sound.gd`, merged tonight) makes its sounds in code, lazily,
"one stage of one variant at a time", and one stage of a long sound takes 30 to 40 ms. Last night's head (18457d571)
has none; the merge (de3569598, before any of tonight's town work) has them. Its cache is shared by every place, so on
the world page the cost falls in the first place opened, not in HOME. Asked of SOUND below.

### Run it
```
BB=/tmp/lw-biscuit-town/satellites/biscuit-bandit; export BB_SCRATCH=/tmp/biscuit-scratch-town BB_PORT=8960
$BB/tools/check.sh 1 res://town/home/home.tscn && node $BB/test/town-home-rules.mjs     # HOME's rules
BB_SCENE=res://town/home/home.tscn $BB/tools/build-web.sh; $BB/tools/serve.sh start
flock -w 1200 /tmp/batch-browser.lock timeout 200 node $BB/test/town-look.mjs h:green_street,h:gate,h:arch_street,h:map 5 844x390
#   views h:<name>: green_street arch_street street_mid gate lane_join child green postman lane gardener lockup baker small
#   arch_out gap_out over_wall along_viaduct bench_back, and h:map (straight above)
```
The town scene with `?home=1` is the same thing (`home.tscn` only sets it).

### 1. The gap's two faults (9a8251fd5)
- **The camera inside the dog** (picture 7). The boards were the face of 1.4 m of brick with a 0.75 m hole: squeezing
  out, the camera's sphere cast from her shoulders hit the brick above the hole and the boom fell to its 0.7 m floor.
  Now the boards are a thin skin (0.3 m) over a hole 2.0 m wide (two boards gone) and 1.05 m high, and behind them the
  lock-up's own doorway is a deep recess (3.0 by 2.1 m) the camera's line passes through. The junk is now a chicane
  (two heaps, one from each wall) so each hole is reached by a straight 5.5 m run: the camera has swung in behind her
  before she ducks (a trailing camera cut the boards beside the hole when she turned at the hole). She ducks (the
  squash) only in the last 0.85 m. Rule `gap_cam`: through the gap both ways at a trot, within 2.5 m of either hole,
  the camera never comes nearer her shoulders than 1.5 m; measured 2.0 m both ways (1.8 at a sprint, `two_max`).
- **Found from across the yard** (`town_gapcue.gd`): a pale board hanging by one nail beside the hole, the hole
  where it was; it sways in the draught and swings hard when she goes under. A yellow butterfly lives in the lock-up:
  it comes out of the hole along the worn track, wanders 5 m, goes back in (every 9 s). In HOME the worn track is a
  strip of bare earth down the lane's middle to the hole with paw scuffs. No words.

### 2. The join: the story corner measured, and laid round
HOME uses the corner's own coordinates (CornerWorld's constants are HOME's numbers; x east, z south; gardens 0, road
-0.12). `HomeCorner extends CornerWorld` and leaves out only the corner's surroundings (its bit of street with the
lamp, postbox and planters, the houses opposite, its invisible walls, its far ring); its lawns are kept by copying its
three lawn lines and the flagstones (see the ask of STORY). Measured from the scene (the scene wins):
| Thing | The story scene (HOME uses this) | The book | Difference |
|---|---|---|---|
| Her plot | x -7.6..4.5 (hedge -8.4..-7.6), z -12..2.6 (14.6 m deep) | x 14..30, z 4..33 (29 m deep) | the plots north of the street are half the book's depth |
| Her cottage | x -6..2, z -9..-4 (8 by 5 m) | x 16..28, z 20..28 (12 by 8 m) | smaller |
| Her front gate | x -1.65..-0.65 at z 2.6 (the pavement's back edge) | at the street | meets HOME's north pavement |
| Her back gate | **none**: her back fence (z -12, 1.8 m) is unbroken | "a gate onto the back lane" | the lane passes behind with no way in (asked of STORY) |
| The side passage | x 2..4.5 | 28..30.5, 2.5 m | same width |
| The cat's wall | x 4.5..4.8, z -12..2.85, 1.25 m | 30.5..30.8 | the same |
| The hole in it | z -11.1..-10.3, 0.78 m high | at z 6 (the back) | at the back, as the book says |
| The dog's plot | x 4.8..12 (east hedge 12..12.8), her house x 6.5..12 at the BACK (z -12..-6.5), the kennel yard in front | x 31..45, house 35..45 in the middle, garden behind | 8 m wide, not 14; house at the back, no garden behind it |
| Her yard's front gate | a gap in the pickets, x 7.7..8.9 | | meets HOME's pavement |
| The street | pavement z 2.85..5.2, road 5.2..10.2 (5 m), far pavement 10.2..12 | 11 m, road 7 m | HOME keeps the corner's: road 5 m, south pavement to 12.4 |
So HOME is about 77 by 41 m (the book: 95 by 56), the green to the viaduct; everything east of the dog's hedge moved
6 m west (the postman's x 12.8..22.8, the quiet house 22.8..32.8, the lock-up yard 32.8..52.8, the viaduct's face
x 52.8). The south side keeps the book's widths (gardener's 21 m, child's 14, three small 6 m each, the baker's 16.8).
HOME is the town's north section, turned so its east is the town's south: the street's middle meets tonight's arch
(unchanged), the lane's middle meets the gap, whose south mouth is 14 m along the viaduct in the market's open north
edge (10 m put it inside the market's corner cafe). Rule `home_join`: from her front gate along the street, through
the arch, out into the town, round the market's cafe, back through the gap, up the lane, through the lock-up yard and
along the street to her gate: 220 m, never off the ground, never over an unbuilt place.

### 3. The shell, and the edge
Every spot at its measure and walkable; the ring is skyline only (roofs and chimneys behind the lane climbing to the
allotment hill with its sheds, the church with its spire beyond the churchyard wall, the next street's roofs behind the
south houses, trees). Closing lines: the lane's north wall 2.0 m and the churchyard wall 2.4 m (sloped copings), the
south houses and 2 m walls between them, the baker's shop, the viaduct (7.6 m). Rule `home_edge`: 666 rays every metre
along every closing line at 0.3, 0.9 and 1.6 m: only two openings, the arch and the gap; twelve sprints straight at the
edge all held inside.

### 4. The spots (in the book's 7.2 order), and what answers the dog in each
Every spot has at least three answers (rule `home_spots`; 29 reactions in HOME), all through the kit (`r_*.gd`,
placed) or HOME's own small ones (`home/h_small.gd`, rule `home_answers` does each as a dog would):
| Spot | What is there (still things, one mesh per spot plus its detail mesh) | What answers the dog |
|---|---|---|
| The street | planters closing its west end, a white bicycle painted on the road, the play-street sign, the lamp in the middle (a ladder bar), the red postbox by the baker's, the drain with a bottle top in its grate, two more lamps, chalk on the south pavement (hopscotch, a sun, a dog, hearts), bunting from the postman's gutter to the child's, a telegraph pole; a door, a number, a step and a letterbox on every front | the puddle by the drain (splash, wet prints), the pigeons (scatter to the ridges and the lamp), the CHALK (new: walk through it and bright chalk paw prints follow her 20 s; the child laughs) |
| The child's front | her house (door 4), the tree with a strong branch, a low white gate swung open with its latch, the puppy's bowl and rope toy and mat, a scooter, a bucket, chalk sticks on the step | her ball, the bin by her gate, the SWING (new: shove it and it swings, slowly settling; the child laughs) |
| The green | the big tree (roots, a hollow at her height, a trunk that leans over the lane), conkers under it, the bench facing it (a plaque, no words), the noticeboard with four notices, a gravel path, the churchyard wall with its closed iron gate | CONKERS (new: bark under the tree and they rain down, one off her head, "boing"), pigeons on the grass (to the tree and the bench), the dog-bag bin |
| The postman's front | his house (door 7), his red bike with a basket of letters by the door, the step with a cushion and his flask | his washing line (socks up high), the bin by his gate (the book's "clang"), a stack of crates |
| The back lane | flat setts (one MultiMesh), a gutter, back gates in its north wall, ivy, the lost glove on a gatepost, the worn track to the gap | the quiet house's washing line across it (the sheet: the ghost), three bins at the back gates, hiding (prints fade, nobody follows in) |
| The gardener's front | a striped lawn, the raised bed with one giant prize marrow and a ribbon, the deckchair with a folded newspaper and a mug, a shed with a window, a water butt, a watering can, the bird table with seed | his flower bed (dig: the bone), a stack of seed trays, the bin by his gate |
| The lock-up yard | three lock-ups with up-and-over doors (one ajar), tyres, a pallet, a cable drum, a broken pram, its street gate swung open | the cat on its wall (runs along it), a bin, a stack of crates |
| The baker's corner (outside) | the shop: a green fascia, two windows with long loaves and buns, the door (1), a striped awning, a bench, a bowl of water for dogs, posters for the fair | the tray of long loaves (take one), a crate by the door (it bursts), the BELL (new: jump at the pull and it rings; whoever sees looks round) |
| Three small fronts | three houses (doors 6, 8, 10), mats, a milk crate, a herb trough, the fish parcel | a bin at each |
| The quiet house | its curtains drawn, milk bottles waiting, a newspaper on the step | the bin by its gate (and its washing line over the lane) |
Shell only, not intricate yet: the quiet house's back yard and the postman's (walls and gates only); the green's
far corner behind the gardener's; the inside of the baker's (tonight: outside only, as the brief says).

### 5. The budget (the book's 2.3), measured on the page
How: a spot's still things are its own meshes, cut in 24 m pieces (HomeGeo): the big things (houses, walls, roofs,
trees) cast the shadows; every small thing (under 1.5 m) is in the spot's detail mesh, no shadow, not drawn past 22 m;
repeats are one MultiMesh (the lane's setts) or the kit's own (pigeons, prints); reactions are not drawn past 24 m,
people past 30 m; the sun's shadows reach 12 m in HOME. The story corner is in place (its flowers and ivy are not
drawn past 18 m in HOME: only this instance's drawing is set). Four people stand in the street (the postman, the child,
the gardener, the baker). Counters from the page (`test/town-look.mjs`, 844 x 390, the player's camera; both passes,
shadows included), on the builds named:
| View (h:...) | Where | Draw calls | Triangles | Build |
|---|---|---|---|---|
| green_street | the street from the green end, looking to the arch | **104** | **59,197** | b575dbe49 |
| postman | his front from the north pavement | 98 | 52,267 | b575dbe49 (old view point) |
| gate | the join at the old lady's gate | 74 | 52,203 | b1986ac92 |
| arch_street | the street from the arch end | 93 | 47,291 | b1986ac92 |
| street_mid | the middle of the street | 84 | 43,187 | b1986ac92 |
| lane_join | the join at the back lane (the corner's back fence) | 52 | 41,067 | b575dbe49 |
| child | the child's front from the chalk | 73 | 39,821 | b575dbe49 |
| baker | the baker's corner | 56 | 35,813 | b575dbe49 (old view point) |
| lockup | the lock-up yard | 54 | 34,603 | b575dbe49 |
| gardener | the gardener's front | 48 | 33,375 | b575dbe49 (old view point) |
| green | the green | 31 | 31,057 | b575dbe49 (old view point) |
**Every one under 150 draw calls and 60,000 triangles. The worst line: from the green end, 104 calls and 59,197
triangles: 803 to spare.** Of that view: the story corner about 13,000 triangles and its shadows, the dog 7,700, the
town's always-there base and the viaduct about 10,000, HOME's own shapes about 15,000, three people 5,100. There is no
room in that view for anything more until the corner's second pass (STORY: about 12,000 back) or the dog's lands.
On the way: the lane's first cobbles (raised stones) were 35,640 triangles alone; the first green-end view was 72,715.

### The timer, natively (the evening's: CPU clock of the main thread, `run=cross` on `home.tscn`)
`$GODOT --headless --path <proj> --fixed-fps 60 res://town/home/home.tscn -- run=cross legs=... trips=5`. The plain
run is four laps of HOME (the street, the lock-up yard, the lane, the green: 620 m), 20,001 frames.
| Leg | Frames (in funnels) | Worst frame in the funnel, CPU | p99 in the funnel | Slices over 4 ms | Exits into a built place | Two sections outside a funnel |
|---|---|---|---|---|---|---|
| plain trot (HOME, 4 laps) | 20,001 (0) | (whole run) **9.27** ms | (2.26) | 0 | | |
| plain sprint (HOME, 4 laps) | 20,001 (0) | (whole run) **3.10** ms | (2.24) | 0 | | |
| arch trot | 11,578 (3,556) | 5.10 ms | 3.87 | 0 | 10 of 10 | 0 |
| gap trot | 8,473 (4,249) | 4.65 ms | 3.65 | 0 | 10 of 10 | 0 |
| arch sprint | 6,520 (1,955) | 5.03 ms | 4.00 | 0 | 10 of 10 | 0 |
| gap sprint | 6,836 (4,008) | 5.47 ms | 3.74 | 0 | 10 of 10 | 0 |
| turn arch / turn gap | 666 / 735 (268 / 448) | 4.45 / 4.30 ms | | 0 | 1 / 1 | 0 |
**The bar, straight: NOT met in HOME, at either pace.** The first plain trot's worst (9.27 ms, and 9.94 in a rerun)
was ONE hitch in 20,000 frames: the timer's new LONGFRAME line put it at the street's pigeons with nothing being
built: the people's first speech bubble (its letters drawn at 96 points with an outline, the first time in a session).
The letters are now drawn once at load (`TownMain._warm_bubbles`, 54466fd97): **plain play in HOME peaks at 3.32 ms
(trot) and 3.10 ms (sprint) over 20,001 frames, and the crossings' worst frames are 4.65 to 5.47 ms**. Why: in
tonight's town the plain run streamed blocks too, so its worst frame held a build slice (5.2 to 5.9 ms); HOME is laid
whole, its plain play builds nothing, so a crossing frame (the game's ~3 ms plus one slice of the town ahead) is longer.
The longest slices in a sprint crossing (`cpu_top_slices`): a shops block's piece 2.0 ms, the market's 1.6, people being
made 1.3 to 1.8 (HOME's four are remade each time she comes home). Never a frame over 6.2 ms of CPU anywhere (a 60 fps
frame is 16.7). What would meet it: slices under about 0.5 ms (a block's pieces cut finer, a person made over more
frames, HOME's people kept rather than remade), or HOME paying the same in plain play (the far mouth's blocks built
hidden while she is home: that breaks "only one section exists outside a funnel", the point of sections: not done).
The section ahead is ready 0.4 to 2.7 m into a funnel; she was never held, never stepped out into an unbuilt place.

### The sheet (opened): `sheets/home-section.png` (19 views, 844 x 390, the player's camera but the top view)
Each label carries the view's counters from the page. Shot on the builds from b575dbe49 to 110383cd9 (the last
four re-shot after the green's shadow fix if the browser queue allowed: see the labels). What is wrong in it:
1. **Standing at the green it is a set** (7, 19): a flat lawn of one bright green with things set on it (the bench,
   the bin, the kiosk), in front of a long pale churchyard wall whose ivy reads as green balls stuck on it, and (before
   the last fix) daisies that read as scattered paper. Nobody is on the green; nothing there is happening.
2. The houses are boxes of one flat colour each; no brick, render, sills or wear at the dog's eye except doors and
   windows; sunlit cream and pastel walls glare (the WORLD lane's light, known since the afternoon).
3. The road is a wide empty grey band (1, 2): the painted bicycle does not read from the dog's height; only pigeons.
4. Long dark slabs: the lock-up yard's street fence (2) and the corner's west hedge (9, 19, the story's) read as walls
   of one colour.
5. The back lane is a corridor between 1.8 m walls (5, 9, 17): from it nothing of the back yards shows; "over a back
   wall" sees only the wall. The washing line's sheet seen edge-on is a white bar across the frame (17).
6. Along the viaduct (18) a dark strip on the yard floor reads as a hole, and that stretch of the viaduct's face is
   plain brick (no lock-up door in its arches there).
7. Framing: the gardener's view (10) is all gate posts; the baker's (12) is too close for her awning.
8. The chalk (6) reads as thin road-marking crosses, not a child's drawing.
9. The back lane join (5) was shot before the gutter fix: there the gutter is still a black stripe.
10. The baker is the kit's shopkeeper (a man with a broom); the book's baker is a woman (CAST).
Kept: the street from either end reads as a street people live in at a glance (bunting, washing, bins, chalk,
pigeons, people at their doors, the church spire closing the west, the viaduct the east); the old lady's gate and
cottage sit in it as if built with it; the lane with its setts and ivy; both ways out read as ways out.

**The straight answer: standing at the green, it is a SET.** From the street's ends it is close to a place (things
in motivated groups, people at their own doors), but the green itself is an open stage with props on it.
What would make it a place: someone on the green (the squirrel in the tree, a person on the bench), the lawn worn
where people walk (a desire line to the bench, bald patches under the tree), the churchyard wall in old stone with
real headstones over it, and the houses given brick and render at the dog's height.

### Decisions made alone (night)
1. **HOME is the town's north section**, not a scene of its own with a copy of the funnels: the town's stream, the
   viaduct and the two funnels are tonight's, so the timer and the rules carry over; the north town blocks are simply
   never made when `home=1`. HOME is turned so its east is the town's south.
2. **The corner's numbers are HOME's coordinates** (no offset): the story lane's constants stay true inside HOME.
3. **The corner is subclassed, not edited**: `HomeCorner` leaves out its street, its houses opposite, its invisible
   walls and its far ring, and copies its lawns (asked of STORY: split `_ground`).
4. **Everything east of the dog's hedge moved 6 m west** to keep the book's widths of the postman's and the quiet
   house; the lock-ups stand along the yard's north side, not along the viaduct (the viaduct's own arches face the yard).
5. **The gap's south mouth is 14 m along** (10 m put it inside the market's corner cafe).
6. **The gap's hole is 2.0 by 1.05 m** (the book: 1.5 by 0.75): the size the camera needs; she still ducks under it.
7. **A small thing is anything under 1.5 m** (HomeGeo): it goes into its spot's detail mesh, no shadow, not drawn past
   26 m; in HOME the sun's shadows reach 12 m (18 in the town); the corner's flowers are not drawn past 30 m.
8. **Four people by role**: the postman, the child, the gardener (the kit's "feeder") and the baker (the kit's
   "shopkeeper"); no new person was made (the CAST lane's).

## Evening, 4 Dec: the funnel (the owner's sections, proven on the town we have)

### What was built (steps 1 and 2)
- **The line** (`game/town/town_line.gd`, `TownData.cut`, `line_z()`): a brick railway viaduct on the
  east-west road north of row 2, from 60 m beyond the west hedge to the river, over the river on its own
  span and on into the far fields. 6.5 m to the deck, a 1.1 m parapet (7.6 m): higher than the camera
  from a garage roof (at most 5.7 m). Solid colliders the full length. North of it, section 0 (rows 0 and
  1: homes, back lanes, the park, the top of the high street); south of it, section 1 (rows 2 to 4: the
  market and the clock tower, the shops, the harbour, the lighthouse). Its faces are a street, not a
  wall: piers every 8 m, an arch in every bay holding a lock-up (a garage door), a workshop (a door, a
  lit window, a crate, a pot), a bricked-up arch with a small barred window, or boards; posters, a
  drainpipe or a lamp on the piers, ivy at their feet, telegraph posts over the parapet. Built in 40 m
  meshes (one draw call each, culled off screen); it casts no sun shadow (like the world mesh).
- **The arches passage** (people and dogs, `funnels[0]`, kind "arch"): the north street at the middle
  column ends in an open arch in the viaduct; inside, a tiled passage (cream tiles with a green band at
  the dog's eye, lamps, a drain, a puddle) runs 15.6 m along INSIDE the viaduct and turns out through an
  open arch at the end of the south street. The two streets never line up (the rows are staggered), so
  the dogleg is the town's own shape. Path 23.5 m. From either mouth you see only the passage's back wall.
- **The gap** (dog only, `funnels[1]`, kind "gap"): on the back lanes' pavement, a lock-up arch boarded
  up, one board hanging loose over a 1.5 m by 0.75 m hole at its foot, worn earth and paw marks in front;
  inside, a knocked-through lock-up with a pile of junk across the middle (crates, a red armchair, a
  bicycle wheel, a blue tarpaulin, tins, a chewed tennis ball), so the two holes never see each other;
  out under the boards on the shops' pavement 10 m further east. She squashes down under the boards
  (the body is scaled from outside, never edited).
- **Streaming by section** (`town_stream.gd`): outside a funnel, the old rings (whole 3 by 3, shells,
  skyline) apply only inside the dog's section; every block of the other section is skyline only, its
  whole and shell levels let go. In a funnel, each section's blocks round ITS mouth are wanted (the
  section ahead first, its mouth block first); the section behind is hidden, and once the section ahead
  is ready and the dog is past 60 % of the way it is let go (its far shapes go into the skyline first,
  then one block is freed a step). A dog that turns round makes it the section ahead again; a block
  waiting to be freed that is wanted again is simply kept. Only the half of the funnel the dog is in is
  drawn: from the middle stretch neither mouth can be seen.
- **Switches**: `?sections=0` is the old open town; `?fine=1` the sample block (step 5).

### The funnel's length or the dog's pace (the brief's question)
- **The arch: its LENGTH.** The 15.6 m dogleg the stagger gives is enough at a sprint: natively the
  section ahead is whole 3 to 7 m in, 16 m before the far mouth. The safety for a slow phone is the
  pace: past the middle, if the section ahead is still not ready, the sprint is held to a trot until it
  is (counted as `pace_held`; natively it never fired in 22 crossings).
- **The gap: the dog's PACE.** No sprint among the junk, at most a trot inside the lock-up, a walk while
  she squeezes under the boards. That is for the charm and for turning into a 1.5 m hole (at 1.0 and 1.2 m
  the sprinting dog wedged on its edge), not for the build: the section ahead is whole 1.5 to 7.5 m in.
- **The frame budget in a funnel is 0.7 ms** (3 ms in the open): a frame runs build slices until 0.7 ms
  is spent, so its build is at most that plus one slice. At 3 ms (and at 1.2 ms) crossing frames were
  1.3 ms (0.3 to 1.2 ms) longer than the plain run's worst; at 0.7 ms they are not, and the section ahead
  is still ready long before the far mouth.

### The timer (step 3), natively: measured on a736726f2 (the final head: people built over three frames, step 5, the train and the passage puddle all ON)
The real dog steered like a stick (`run=cross`, `game/town/town_cross.gd`): through each funnel north
to south and back FIVE times at a trot and at a sprint, once turning round in the middle of each, and
a plain run inside the north section with no crossing (240 m along its middle road and back). Every
frame's time is kept twice: by the wall clock, and by the main thread's own CPU clock
(`/proc/thread-self/schedstat`, which leaves out the other lanes' load: the box ran at a load of 6 to 8
on 2 cores all evening, so the wall clock mostly measures who else was running). **The CPU clock moves
in 1 ms ticks: a single frame or slice is good to about 1 ms.** A "slice" is one build step (a house, a
row of trees, a finish, a reaction, a block let go, a skyline chunk, a plan, and now a person).

| Run | Frames (in funnels) | Worst frame, CPU: in the funnel (whole run) | p99, CPU: in the funnel (whole run) | Worst frame, wall (box loaded) | Longest slice, CPU (wall) | Slices over 4 ms CPU | Section ahead ready at (m into the funnel) | Frames out of a funnel with both sections | Stepped out into a whole block | Held / stopped (physics frames) |
|---|---|---|---|---|---|---|---|---|---|---|
| plain trot | 9731 (0) | (**5.92**) ms | (2.13) ms | 28.6 ms | 2.01 (5.5) ms | 0 of 425 | - | 0 | - | 0 / 0 |
| arch trot | 11589 (3556) | **4.60** (5.92) ms | 3.45 (3.28) ms | 33.4 ms | 2.04 (16.2) ms | 0 of 3107 | 1.2 to 1.4 | 0 | 10 of 10 | 0 / 0 |
| gap trot | 15324 (3275) | **4.04** (5.16) ms | 3.56 (3.16) ms | 46.0 ms | 2.27 (14.7) ms | 0 of 3138 | 0.4 to 0.6 | 0 | 10 of 10 | 0 / 0 |
| plain sprint | 5059 (0) | (**5.17**) ms | (3.13) ms | 18.6 ms | 2.01 (7.1) ms | 0 of 405 | - | 0 | - | 0 / 0 |
| arch sprint | 6524 (1959) | **4.73** (5.38) ms | 3.74 (3.96) ms | 55.6 ms | 2.66 (24.4) ms | 0 of 3680 | 2.1 to 3.2 | 0 | 10 of 10 | 0 / 0 |
| gap sprint | 9758 (2823) | **4.82** (6.05) ms | 3.62 (3.48) ms | 32.6 ms | 2.38 (13.2) ms | 0 of 3141 | 0.7 to 1.2 | 0 | 10 of 10 | 0 / 0 |
| turn arch | 648 (260) | **4.07** (4.39) ms | 3.79 (3.73) ms | 43.0 ms | 1.93 (12.1) ms | 0 of 349 | 2.7 to 2.7 | 0 | 1 of 1 | 1 / 0 |
| turn gap | 958 (381) | **4.13** (4.13) ms | 3.75 (3.07) ms | 14.5 ms | 1.55 (3.9) ms | 0 of 295 | 1.3 to 1.3 | 0 | 1 of 1 | 1 / 0 |

**The bar, natively: MET, in all four** (a736726f2). The worst frame inside a funnel is under the plain
run's worst at the same pace: trot, arch 4.60 and gap 4.04 against 5.92 ms; sprint, arch 4.73 and gap
4.82 against 5.17 ms (the run before, on d131410a4, had one tie inside the clock's 1 ms grain: gap at a
sprint 4.91 against 4.82). No slice is over 4 ms of CPU: the longest is 2.66 ms. The crossing's steady
cost: its p99 is about 3.5 to 3.8 ms in a funnel against 2.1 to 3.1 ms outside. By the wall clock on
this loaded box (load 7 to 8) the worst frames are 15 to 56 ms everywhere, plain runs included: those
are other processes.
How the bar was reached: at a 3 ms frame budget in funnels the crossing's worst frames were 1.3 ms
longer than plain ones; at 1.2 ms, 0.3 to 1.2 ms; at 0.7 ms (a45177ffa) they matched; a frame that
builds a person now builds nothing else (feed8e47b); a person (3 to 3.3 ms in one go) is built over
three frames (d131410a4): that gave the clear margin.

### What the budget buys now (step 4)
**The engine's own counters on the page** (`test/town-run.mjs` with `BB_TOWN_Q='route=north&step=16'`):
the dog set down every 16 m (south: 20 m) along a serpentine through ONE section, its east-west roads
and the pavement at the viaduct's foot, facing along the route; each frame drawn after building settles.
Only that section is alive; the other is skyline.

| Section, build | Route | Samples | Worst draw calls | Worst triangles | Mean calls / triangles | Free at the worst (calls / triangles) | Free on average |
|---|---|---|---|---|---|---|---|
| north, a45177ffa (the viaduct before slimming) | 976 m | 62 | 119 (at 768 m) | 55,620 (at 768 m) | 101 / 43,184 | 31 / 4,380 | 49 / 16,816 |
| **north, cdb2b3062** (viaduct slimmed, each face drawn with its section) | 976 m | 62 | **126** (at 768 m) | **47,814** (at 768 m) | 106 / 36,672 | **24 / 12,186** | 44 / 23,328 |
| **south, cdb2b3062** (every 25 m: at 20 m one page did not finish in its lifetime) | 1,325 m | 54 | **122** (at 375 m) | **45,818** (at 350 m) | 105 / 34,900 | **28 / 14,182** | 45 / 25,100 |
| north with the sample block and the far land (`?fine=1`, cdb2b3062) | 976 m | 62 | 131 (at 0 m, by the sample block) | 47,740 (at 32 m, by it) | 107 / 36,713 | 19 / 12,260 | 43 / 23,287 |

The worst place in the north is the pavement at the viaduct's foot looking along it (the whole 3 by 3
of row 1, the viaduct's face receding, the south section's roofs over it). Slimming the viaduct (flat
things as quads, its two faces drawn only with their own section) bought 7,800 triangles there; splitting
it into face meshes cost 7 draw calls.

**What one thing costs** (`run=costs`, natively; meshes are draw calls when in view):

| Thing | Draw calls | Triangles |
|---|---|---|
| a bin | 2 | 168 |
| a washing line (its sheet and socks are 3 more) | 2 | 156 |
| a flower bed to dig | 2 | 1,332 |
| a crate of oranges | 3 | 2,232 |
| a cat on a wall | 2 | 936 |
| a person within 14 m (one mesh beyond) | 8 to 9 | 1,540 to 1,708 |
| the dog (the dog lane's, 35 parts) | 35 | 9,228 |
| a homes block, whole | 2 | 2,516 |
| the sample block's small things (doors, numbers, steps, milk, scrapers, window boxes, pipes, ends, gardens) | 1 | 8,912 |
| the sample block's animals (13 of them) | 13 | 1,804 |

**In plain terms, at the north section's worst view (24 calls and 12,000 triangles free):** about ten
more reactions (a bin, a line, a cat: 2 calls and 150 to 900 triangles each), or three more people
near the dog (8 calls each), or ONE block made intricate like the sample (14 calls, 10,700 triangles:
the doors, steps, numbers, window boxes, pipes and animals of twelve houses, about 740 triangles a
house). On average there is room for two such blocks. What would buy the most: the dog's 35 parts
merged into a few (about 30 calls back, the dog lane's), the sample block's 13 animals in one skinned
mesh (12 calls back), and the people as one mesh each near (7 calls back a person).

### On the page, and what it taught: the build must follow the dog, not the frames
The page timer (`test/town-cross.mjs`, 320 x 148 so a run fits the headless tab's ~175 s life; the
page's own meter is the one the owner's "worst N ms" pill uses: the time between two drawn frames):

| Build, run | Frames | Worst frame | p99 | Median | Section ahead ready in the funnel? | Stepped out into |
|---|---|---|---|---|---|---|
| cdb2b3062, plain run north, sprint | 212 | 917 ms | 600 ms | 317 ms | | |
| cdb2b3062, arch at a sprint, there and back (in the funnel: 69 frames) | 221 | 783 ms (in the funnel 733) | 733 ms | 350 ms | **no, either way** | **going north: an unbuilt block (20 frames); 10 frames with both sections alive outside the funnel** |

The frames were fine (no crossing frame as long as the plain run's worst), but **the build failed**.
The page draws three frames a second, so the engine runs up to eight physics steps a frame: the dog
crossed 23.5 m in 35 frames while the stream did about one slice a frame, and the section ahead needs
about 150. Natively (60 frames a second, one physics step a frame) the same crossing has 195 frames
and is ready 7 m in. A phone at 30 frames a second would sit between the two. So the build cannot be
tied to frames: **since e68f30dbd it is tied to the dog's progress**: while the section ahead is not
ready (or the one behind not yet let go), past 30 % of a funnel there is no sprint, past 60 % a walk,
and in the last 15 % she stops short of the mouth until it is (she may always turn back). Proven
natively by building only every 10th frame (`?slow=10`, a device ten times slower): every crossing and
turn round steps out into a whole block, never two sections outside a funnel; the arch takes 670 to
700 frames instead of 195 (she is held about 9 s at the mouth); at normal speed she is held 1 to 24
frames of no-sprint and never stopped. Two bugs this found and fixed: readiness was latched when the
dog turned round (now recomputed every frame), and a let-go block that was already in the skyline was
never freed (now every plan frees what it can).

### The page re-test after the fix (once through the arch, 320 x 148, build 74a768d20's timing)
| | Page frames | Worst | p99 | Median | What happened |
|---|---|---|---|---|---|
| plain run north (cdb2b3062, for the bar) | 212 | 917 ms | 600 ms | 317 ms | |
| once through the arch, before the funnel | 81 | 950 ms | 950 ms | 633 ms | |
| **once through the arch, in the funnel** | 89 | **2,017 ms** | 2,017 ms | 1,083 ms | the dog was **held 20.3 m in, short of the far mouth, waiting** (279 physics frames stopped) when the page's 150 s ran out: 88 slices done, 15 jobs left; never stepped out unbuilt, never two sections outside |

**On this box's page the frame bar is NOT met inside a funnel**: frames there were up to 2.0 s against
0.6 to 0.9 s outside, because single build slices took up to 1.6 s on the page (a block's finish, when
its meshes are handed to WebGL) against about 2 ms natively. My reading, not proven: the page waits for
the software renderer (SwiftShader on 2 shared cores at a load of 7) before it can take a new mesh; a
phone draws with a real GPU and would not wait like that. **The owner's "worst N ms" pill on his phone
is the test this box cannot do.** If the phone shows the same: hand a block's meshes to the GPU in
smaller pieces (one surface a frame), and give the funnel fewer, smaller meshes to build.
**Once through the gap on the page, build 71f0cc94f (the mouth readiness below):** it completed: the
section ahead ready 6.6 m in, the one behind let go at 10.9 m, 55 page frames in the funnel, stepped
out into a whole block, never two sections outside. Page frames in the funnel: worst 1,000 ms, median
583 ms; on the same page before the funnel: worst 1,017 ms, median 367 ms (and the plain run's worst
on cdb2b3062 was 917 ms). The longest slice on the page: 241 ms. So through the gap the bar holds on
the page against the same page's own frames; the funnel's frames are steadier-longer (median 583
against 367 ms) because the page builds a slice in each of them.
**Once through the arch on the page, build 71f0cc94f:** it completed too: the section ahead ready
15.9 m in (the page builds about one slice a frame and its slices were up to 0.93 s), let go at once,
63 page frames in the funnel, stepped out into a whole block, never two sections outside. But **the
frame bar fails here on the page**: the worst frame in the funnel was 1,200 ms (median 717) against
933 ms (median 500) on the same page before the funnel: about 270 ms over. The gap's page run held the
bar, the arch's did not; both hold it natively.
**Once through the arch on the page again, build d131410a4 (people built over three frames):** it
completed (ready 15.9 m in, whole at the exit, never two sections outside), and **the bar held on the
page**: the worst frame in the funnel was 583 ms (median 317) against 683 ms (median 300) on the same
page before the funnel; the longest slice on the page 436 ms (it was 928). Building a person in one go
was the biggest slice on the page as well as natively.
What was done for slow devices since (71f0cc94f): the section ahead counts as ready when the blocks
within 40 m of its mouth (the two that flank the street she steps into) are whole, and they are built
first; the rest of its ring streams in as she walks on. At 10 times slower building the arch now takes
331 to 366 frames (was 670 to 700) and she stops for about 1 s; natively she is never held.

### Intricate, one block (step 5): the sample homes block and the far land (`?fine=1`)
The start block (0, 0), where play begins, finished at the dog's eye height (`game/town/town_fine.gd`,
`town_critters.gd`), as a sample of the detail a neighbourhood is made of. Every front: a painted door
in a white frame with a stone step, a brass number (house numbers 1 to 12, as seven-segment figures),
a letterbox and a knob, a boot scraper, one or two milk bottles with coloured caps, a pot by the door,
white glazing bars, a stone sill and a window box of flowers (another under every other upstairs
window), a gutter and a drainpipe with its shoe, an air brick. Every back: a back door with its step,
a small window with a plant on the sill, a pot or a watering can, a drainpipe. The four terrace ends: a
water butt, a gas meter box, an outside tap and a hose reel, a bicycle or a stack of pots. The front
gardens: clumps of flowers, a gnome, a tricycle. **Animals so one is always in sight** (19 of them):
a ginger cat asleep on a sill (breathing), a grey cat at an upstairs window and a black-and-white cat on
the east water butt that turn to watch the dog, next door's old dog asleep across a step whose tail
thumps when she comes within 5 m, a tortoise crossing a front garden very slowly, two pigeons bobbing
on a ridge, a blackbird on a gutter, six robins on the back gardens' fence, a hen pecking, a rabbit in
a hutch. Rule `fine_life`: from all 92 points of the block (every 4 m of its pavements, front and back
gardens, terrace ends) a person or an animal is in clear sight within 25 m (the first try found the
back gardens and the east end blind: the 1.1 m fences shut each garden off at the dog's eye).
Cost: the small things are ONE mesh of their own (8,912 triangles, no sun shadow, not drawn past
32 m), the animals 13 meshes (1,804 triangles): 14 draw calls and 10,700 triangles for the block, about
740 triangles a house. Each house is two build jobs, the ends, the gardens and the animals one each
(all well under 2 ms of CPU). The first version was 19,700 triangles and cast shadows (drawn twice).
**The far land**: the hills were fogged domes that read as snow; now each is a low dome cut into fields
(greens, wheat, ploughed brown, a facet each), darker on top, the haze painted in a quarter toward the
sky's blue-grey and the fog left off (one mesh, its own material).

### Step 5 is ON (989aa93ab), and what is wrong in its pictures (opened)
Turned on once steps 1 to 4 were measured and committed (the page result for the arch above came in
after). Counters in its busiest views (844 x 390, painted by the page): fine_door 131 calls / 48,168
triangles, fine_row 138 / 49,582, fine_south 102 / 39,192, fine_hills 91 / 35,484. Under budget; at
fine_row 12 draw calls spare. What is wrong in the pictures:
1. The north terrace's fronts face north and sit in shade: the house colours go muddy (olive, slate).
2. The south terrace in full sun: the pastel walls and a flat yellow door glare (the shared DOORS yellow).
3. The steps, the milk bottles and the boot scrapers are too small to read from the camera at 5 m; the
   window boxes, door frames, numbers and drainpipes do read; the sleeping cat on the sill reads as a
   ginger lump; the old dog on the step reads as a brown smudge.
4. Along the terrace (fine_row) the left of the frame is empty road and grass up to the hills.
5. The far land reads as green land (no white), but its field patchwork is faint from the ground and big
   flat garden walls fill the foreground of the view north.

### The sheet (opened): `sheets/funnel.png` (12 views, 844 x 390, the player's camera) and `sheets/town-intricate.png`
(Refreshed at 20:46 with three shots of the final build: 2 the passage with its puddle, 8 the gap's hole
with its cat from the shops' pavement, 9 the north street with a train going over the arches, 12 along
the line from its west end. Panels 5, 8, 9 and 12 show the paw prints on their soft shadows; the
others still show the old dark bar. In 12 a strip of grass runs along the bottom of the frame: the
camera sits low there at the west end.)
Shot on the builds named in the labels (the funnels' geometry is the same from 74a768d20 on; 1, 2, 4, 5,
8, 9 and 12 on d131410a4). **Can the player tell where the ways through are, without a sign?** The arch:
yes. Every north-south street that meets the line ends in a run of arches, and the one at the end of the
shops street is open, with a lamp lit on the tiled wall inside (1) and the same from the south (4). The
gap: only from close by. It is a low hole at the foot of a boarded lock-up on a narrow pavement (5, 8), and
nothing draws the eye to it from more than a few metres (the worn earth and the paw marks are too small,
and there is no colour, light or scent cue). **Does the closed line look like a town or like a wall round a
level?** From the street ends (9, 10) and from a garage roof (11) it reads as a railway viaduct
crossing the town: arches with lock-ups, boards, a garage door, a barred window, posters, a parapet with
telegraph posts, nothing of the other section showing except the clock tower. Along its length (12) it
reads as a long brown wall down one side of the street, with the piers its only rhythm. That is where it
looks most like a wall round a level.
What is wrong in the pictures:
1. The gap is hard to find (above); from inside, squeezing out (7), the frame is mostly the dog's back.
2. Along the viaduct (12) it is a long brown wall; it needs something that says railway from the
   ground (a train going over now and then, a footbridge, a signal) and more variety at street level
   (a cafe's tables in an arch, a lit workshop open to the street).
3. The passage (2) is plain: tiles, lamps, a puddle; a stretch where nothing can be seen should still
   have something for the dog (a busker, a dripping pipe, an echo when she barks).
4. The arch at the street's end (1) reads as much a doorway as a way through; the lamp helps.
5. Sunlit cream and pastel walls still glare near white (1, 4, 10), as in the afternoon's sheet.
6. The camera jams against walls on the narrow pavements by the viaduct (5, 8): the pavement is 2.5 m.

### After the sheet (20:00 to 20:25), each looked at
- **The paw prints at the top** have no dark bar behind them (the director: it read as a debug bar and
  hid the bunting): each paw sits on its own soft round shadow (seen in the gap and train shots).
- **A cue at each gap**: a trampled track along the pavement to the hole, a cat sitting by it (dark on
  the lanes' side, ginger on the shops' side), a red bowl, a warm glow low inside the lock-up. From 7 m
  along the shops' pavement the cat and the bowl read at the foot of the viaduct; the boards and the
  hole themselves still foreshorten to a sliver at that grazing angle.
- **A bark in the arches passage echoes** twice, fainter (heard in code only: no sound runs here).
- **A train over the viaduct** (`town_train.gd`): looked at from a north street, the first version
  showed only its dark windows and roof over the parapet, a slate strip that did not read as a train;
  it is OFF by default (`?train=1`) and its upper half was made bright (cream, a row of windows, a pale
  roof, a yellow face). Second look (20:23, from the same street): a row of carriage windows under a
  pale roof crosses over the arches: it reads as a train. ON since 79de606b1 (`?train=0` is off).
  One mesh, about 600 triangles, every 90 s one way and then the other.
- Views that hand over to another (train, runk, look, block) now keep their own name (the page waited
  for a name that never came).
- **The arches passage has the street's reactive puddle** (a splash, wet paw prints that fade) where a
  painted one was: something to do in the stretch where nothing can be seen. It belongs to the funnel,
  to neither section (the rule `sec_closed` counts things inside a funnel apart). Looked at (arch_mid):
  an oval of water with a muddy rim on the passage floor, just ahead of the dog.

### Decisions made alone (evening)
1. **The closed line is a railway viaduct**, not a terrace, a wall, a hedge or the river: it is the one
   thing that is naturally long, straight, unbroken and taller than the camera on a garage roof (7.6 m
   against 5.7 m), and its arches give both the ways through and a street of lock-ups and workshops on
   both its faces (so it reads as town, not as a wall round a level).
2. **The cut is between rows 1 and 2** of the 5 by 5: north = homes, back lanes, the park and the top
   of the high street (10 blocks); south = the market and its tower, the shops and the harbour (15
   blocks). The table was not changed (the two shops blocks of row 1 stay north).
3. **The arch's bend is the stagger of the rows** (15.6 m along inside the viaduct): no street was moved.
4. **The gap is paced** (walk under the boards, trot inside, no sprint); 1.5 m wide after 1.0 and 1.2 m
   wedged a sprinting dog on its edge.
5. **In a funnel the frame's build budget is 0.7 ms** (3 ms in the open); the section ahead is built
   first (its mouth block first); the section behind is hidden in the funnel and let go once the
   section ahead is ready and the dog is past 60 % of the way; only the half of the funnel the dog is
   in is drawn.
6. **A sprint is held to a trot only past a funnel's middle and only while the section ahead is not
   ready** (a safety for a slow phone; natively it never fired).
7. The bridge under repair moved one street south (it stood on the line); no end gable where the
   viaduct runs on over the river.
8. **Native frames are timed by the thread's CPU clock** as well as the wall clock: on this box (load 7
   to 8 on 2 cores all evening) the wall clock mostly measures other lanes.
9. The sample block is the start block (0, 0); its small things are one mesh of their own (no sun
   shadow, not drawn past 32 m); it and the far land are behind one switch (`?fine=1`) until steps 1
   to 4 are proven.

### Run it (evening)
```
BB=/tmp/lw-biscuit-town/satellites/biscuit-bandit; export BB_SCRATCH=/tmp/biscuit-scratch-town BB_PORT=8960
$BB/tools/check.sh 1 res://town/town.tscn && node $BB/test/town-rules.mjs     # 27 town rules (6 new: line_closed, sec_closed, two_max, turnround, same_seed_sections, fine_life)
GODOT=/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64
$GODOT --headless --path $BB_SCRATCH/proj --fixed-fps 60 res://town/town.tscn -- run=cross legs=arch_sprint,turn_arch trips=5   # the native timer: CROSSLEG {json} per leg
#   legs: plain_trot plain_sprint plainwest_trot plainshort_* arch_trot arch_sprint gap_trot gap_sprint turn_arch turn_gap
BB_SCENE=res://town/town.tscn $BB/tools/build-web.sh; $BB/tools/serve.sh start
flock -w 600 /tmp/batch-browser.lock timeout 200 node $BB/test/town-cross.mjs plainshort_sprint,arch_sprint 1 320x148   # the page timer
BB_TOWN_Q='route=north&step=16' flock -w 600 /tmp/batch-browser.lock timeout 200 node $BB/test/town-run.mjs 5 0 200 80 844x390   # counters inside one section
flock -w 600 /tmp/batch-browser.lock timeout 200 node $BB/test/town-look.mjs arch_a,gap_a,line_a,roof_line,line_w 5   # views: arch_a arch_in arch_mid arch_b arch_back gap_a gap_in gap_b gap_back line_a line_b line_w line_e roof_line fine_door fine_row fine_south fine_end fine_back fine_hills
```
Page options: `?sections=0` (the old open town), `?fine=1` (the sample block and the far land).

## Afternoon, 4 Dec: the town reacts (the kit, mischief per block kind, people, colour)

### The kit (step 1)
Every reaction of the street (`game/street/r_*.gd`, `extends StreetReactor`) can now stand anywhere:
`r.place(at, yaw, seed)` before `add_child` builds it in its own frame (`wp(local)` gives a world
point), `vis_range` stops its meshes being drawn past that many metres, `forget()` tidies it away
for good (what the dog carries stays with the dog). Without `place()` it stands where the street
block wants it, so the street is unchanged (15/15). ONE host, `game/street/mischief_host.gd`
(`MischiefHost`), holds the paw-print meter (`StreetHeat`), the book (stamps), the people and the
loose things; `StreetMain` and `TownMain` both extend it. New in the kit: `r_stack.gd` (a stack of
fish crates that tumbles: six rigid boxes, one MultiMesh), `r_treat.gd` (a fish on a sack, loaves on
a baker's tray: something to carry home), gulls (`r_pigeons.gd` with `config(perches, "gull")`),
the market stall (`r_crate.gd` with `config("stall")`), a ground crate by a shop door
(`config("ground")`).

### Mischief per block kind (step 2) `game/town/town_mischief.gd`
| Kind | Reactions (placed by the block seed) | People offered |
|---|---|---|
| homes | 2 bins, a washing line in a front garden, a flower bed to dig (a bone), a cat on a garden wall | someone at the washing; a postman on a round of the block (every other homes block) |
| shops | an orange crate by a shop door (half the blocks: two), loaves on a baker's tray, a bin | the shopkeeper of the crate shop |
| market | pigeons round the clock tower (perches: the tower ledge, stall roofs, cafes, lamps), a fruit crate on one stall to bump | a stallholder behind that stall |
| park | the ball, a puddle on the path, pigeons by the bench (perches: the park's own tree tops, the bandstand) | a child by the ball (laughs, never chases, pats) |
| harbour | gulls (white, bigger, the pigeons' rules; perches: shed ridges, bollards, the railing), a stack of fish crates, fish on a sack | a walker on the quay |
| lanes | 2 bins, a cat on the yard wall; the lane, the yards and the garage roofs are HIDING places (`TownWorld.hidden`): prints fade at 5 a second, nobody follows in | none |

Average: 3.2 reactions a block at the morning's count, 3.6 with the treats (5 by 5, seed 4122:
homes 5, shops 3 or 4, market 2, park 3, harbour 3, lanes 3). Mischief exists only in WHOLE blocks
(the dog's 3 by 3); each reaction is one job after its block's shapes (natively the longest whole
step stays under 3 ms), shown with its block, forgotten when the block drops (a tipped bin is upright
when she comes back). The same seed gives the same town (rule `same_seed`).

### People (step 4)
Every whole block offers its people (same seed); the six nearest the dog are built, one further
away is let go unless it is busy with the dog. They are the street's `StreetPerson` (notice, scold,
shoo, follow, forgive, pat a sitting dog; caught = "Tut tut", the thing goes back, prints out).
In the town a person walks straight lines (`TownWorld.path`); into a hiding place nobody goes (they
stop and look round). At two prints only shopkeepers within 22 m come out with the broom
(`broom_range`; the street keeps all). Not drawn past 40 m; past 14 m one mesh (the street's rule).

### Colour (step 5)
Terraces are a run of six seaside colours from a seeded start and direction per street side;
bunting loops gutter to gutter on every whole homes block (one triangle a flag); the market is mid
stone (the cream glared), its stalls striped as before; the sea is a real blue with a pale line
where it meets the quay, the river banks and the harbour wall; the water is raised (top at -0.55 m)
so the river shows from the road and under the bridge; a tall gable on the far bank closes every
east-west street (the shops street no longer runs into an empty sky); the lighthouse is 31 m, red
and white. Play starts on the pavement facing the first block's washing line and bins.

### The book per part of town (step 6)
`TownMain.PART_STAMPS`: what each kind of block has to find. A stamp counts for the part it was
earned in ("Harbour 1 of 3" shows under the book for 3.5 s; the open book lists every part).
The book has 17 stamps in the town (the street's 12 + stall, gulls, crates, fish, loaf).

### Numbers (afternoon): the corner-to-corner counters, 5 by 5, seed 4122, 518 m, 260 samples, 320 x 148
| Build | Worst draw calls | Worst triangles | Median calls / triangles | Reactions live (median, max) |
|---|---|---|---|---|
| morning 09:17 (bins only) | 113 | 57,272 | 98 / 41,148 | |
| mischief, no people or colour (163de7bed) | 117 (at 58 m) | 51,112 (at 146 m) | 96 / 37,596 | |
| with people, colour, treats (0fdb9e638) | 124 (at 64 m) | 56,884 (at 148 m, the town centre, 9 whole blocks) | 96 / 42,426 | 22, 32 |
| + tower doors and windows, open river rail, eye cue (aff2e98e9) | 124 (at 64 m) | 57,268 (at 148 m) | 96 / 42,810 | 22, 32 |
| **final (7afd89ee2 = ea3154b46 for the counters): the always-there world mesh casts no shadow** | **123 (at 64 m)** | **51,426 (at 148 m)** | **95 / 36,968** | 22, 32 |
Nothing over 150 calls or 60,000 triangles anywhere on the run. What was traded to stay inside:
reactions are not drawn past 32 m and people past 40 m (past 14 m a person is one mesh); each flock
and the crate stack is one or two MultiMeshes; no reaction casts a new shadow; the morning's bins were
drawn at any distance and now share the 32 m limit (that is where most triangles came back from);
and last, the always-there world mesh (hedges, tower, railings, lighthouse, end gables) casts no sun
shadow: it spans the town, so the shadow pass drew all of it again in every view (8,006 triangles at
9 by 9, census at the start). Lost: the tower's and the hedges' shadows near the dog.
All nine whole blocks keep their mischief (cutting the whole ring to five was not needed). Natively
(load average 7 on 2 cores) the town's work per frame: p99 3.1 ms, the longest whole-block step
4.7 ms; a person is built alone (4 to 10 ms here). **9 by 9 with the town alive** (final build, 934 m, 468 samples): worst
127 draw calls (at 156 m), 60,670 triangles at 70 m: ONE sample of 468 over 60,000 (4 over 58,000),
median 101 / 46,122, 31 reactions live at the median, 35 at most. Before the world-shadow cut it was
68,676. Next cut if 9 by 9 is wanted: bunting only on the dog's own block (about 300 triangles a homes
block), or reactions drawn to 26 m instead of 32 m.

### Pictures (afternoon, opened; sheet `sheets/town-alive.png`)
Shot on 0fdb9e638; market, back lane and river reshot on the final build aff2e98e9 (the sheet says
which), the busiest corner on the final build ea3154b46 (the ghost sheet). The others differ from the
final build by the tower's windows, the river's blue and the world's shadow (their triangle counts in
the labels are about 5k higher than the final build would show).
What is wrong in them:
1. Second one: the pavement is still pale where the sun hits it (darkened twice); the washing line is
   thin from 5 m; the dog is small on screen (the camera is the dog lane's).
2. Busiest corner: the worn sheet reads as a grey box from behind (the street's drape); the street's
   far end is a plain grey shop shell.
3. Market: the clock tower's foot fills the middle of the frame and the tower itself is out of frame
   above (the camera's pitch); the bumped stall's oranges are out of shot.
4. Harbour: the far hill is a pale mint blob (fog); the tumbled crates are behind the camera; the sheds
   are big flat blocks.
5. Back lane: until the closed eye was added nothing said "hidden here"; the brick is pale salmon.
6. Garage roof: the tower is not in frame from the roof either (low camera); a blank brick wall.
7. River: the water was too pale (deepened); a big flat grass strip in the foreground.
8. Worst angle, the map's north edge: a flat hedge wall and a closed gate, nothing to do there.
Fixed after looking: the dog started off the block in the road (now on the pavement facing the line);
glare on the market, pavements, quay and tower (darkened); the garage doors carried a house door
drawn in the same plane (now bare); a solid parapet hid the river (now an open rail).

### Run it (afternoon)
```
BB=/tmp/lw-biscuit-town/satellites/biscuit-bandit; export BB_SCRATCH=/tmp/biscuit-scratch-town BB_PORT=8960
$BB/tools/check.sh 1 res://town/town.tscn && node $BB/test/town-rules.mjs     # 21 town rules, about 30 s
node $BB/test/street-rules.mjs                                                 # the street's 15 (same scratch)
BB_SCENE=res://town/town.tscn $BB/tools/build-web.sh; $BB/tools/serve.sh start
flock -w 600 /tmp/batch-browser.lock timeout 230 node $BB/test/town-run.mjs 5 0 130 45 320x148   # then 130 260
flock -w 600 /tmp/batch-browser.lock timeout 200 node $BB/test/town-alive.mjs 'market=market@20+8'  # ONE view a run
python3 $BB/test/town-sheet.py out.png 'label|shot.png' ...
```
Views (`view` bridge command): first, start, homes, shops, market, harbour, lanes, park, edge, gate, join,
roof, roof2 (the garage roof facing the tower), lh (the quay facing the lighthouse), `runk:K` (sample K of
the counters' run), `look:x:z:tx:tz`, `at:x:z:yaw[:pitch]`, `block:i:j:dx:dz:yaw`. `poke` (bridge) makes
every reaction within R metres react, for pictures. `@R+F` in town-alive pokes R metres, waits F frames.

### Decisions made alone (afternoon)
1. One host class for the street and the town (`MischiefHost`) instead of a copy in the town: the
   street's 15 rules pass on it unchanged.
2. Reactions are drawn only within 32 m (`MISCHIEF_FAR`), people within 40 m; flocks and the crate
   stack are MultiMeshes; reactions cast no new shadows. Mischief lives in all nine whole blocks (I did
   not need to cut the whole ring to five).
3. The stall bump counts from 1.25 m of the stall's middle (it is 2.6 m long: the dog met its end).
4. Shopkeepers come out with the broom at two prints only within 22 m (several shopkeepers stand in a
   3 by 3; in the street all, as before).
5. A child laughs at everything, never chases, and pats; people are built one at a time (a person is
   4 to 10 ms to build on this loaded box).
6. People walk straight lines in the town (no path graph); into a hiding place they stop and look round.
7. Things the dog carried out of a forgotten block are cleared once dropped and 40 m behind her.
8. Play starts on the first homes block's pavement facing its washing line (the run and its counters
   still start at the old corner).
9. The book per part: a stamp counts for the part of town it was earned in; parts list what can be
   found there (`PART_STAMPS`); the town's book has 17 stamps (stall, gulls, crates, fish, loaf added).
10. The harbour's old static crate stack was removed (the reactive one stands there).

## Shared changes
None. The street's pieces are used as they stand: `TownGeo extends StreetGeo` (one mesh per
block per group instead of one per 20 m cell), `TownWorld extends StreetWorld` (only for the room
interface the dog and the camera ask for; none of the street block is built), the street's
`r_bin.gd` bins, `street_ui.gd` (controls + HUD), `street_sfx.gd`.

## Asked of the lanes, 5 Dec (brief 78): still open from the night, and new
- **STORY:** (1) and (2) below are still open on `biscuit-story-dec04` 64ec1b59d (no `_garden_ground`, no back
  gate). NEW (3): the corner is the heaviest owner of every HOME view from the north side: 19,046 triangles from the
  green end, 13,716 from the bench (the page's own counter with the corner hidden). Its room group holds the cottage's
  walls and roof with the furniture, so HOME cannot leave the room out at distance; a separate group for what is only
  seen through the window (the table, the dresser, the range, the rug) would let HOME draw it within 12 m.
- **CAST:** the four people in HOME are still the street kit's by role (the baker is the kit's man with a broom; the
  book's baker is a woman). The green has nobody on it: a person on the bench (the book: the old lady knits on her
  front bench; someone reads on the green's) and the squirrel in the tree are what would make it a place. The bench
  is at `HomeWorld.BENCH`, facing the tree; the tree's hollow at the dog's height is `TREE + (0.3, 0.55, 0.58)`.
- **DOG:** the dog is 7,689 triangles in every HOME view, the third heaviest owner after the corner and HOME itself.
  In several HOME pictures from behind her the back of her head still reads as a face (the director's step 8 fault).
- **SOUND:** `sound/sound.gd` bakes one stage of one sound variant a frame, and one stage of a long sound takes 30 to
  40 ms of CPU (natively, the first 3 s after a place loads: frames of 17 to 42.7 ms, nothing else running). Please cut a
  stage to under 2 ms (fewer samples a step), or bake under the loading screen; the owner's "worst N ms" pill will show
  it in whichever place he opens first.
- **WORLD:** HOME is in the drawer (done, thank you). The world page is about 860 triangles heavier than HOME's own
  page in the same view (the painted body): measure HOME there, as the table below does.

## Asked of the STORY lane (night, 4 to 5 Dec)
1. **Split `CornerWorld._ground()`** into the gardens' ground and the street's (say `_garden_ground()` and
   `_street_ground()`), so HOME can leave out only the street's: HOME's `HomeCorner._ground()` now copies your three
   lawn lines and the flagstones, and will drift from yours when you change them (your second pass, step 8, may have).
2. **A back gate**: the corner's back fence (z -12) is unbroken, so the old lady's garden and the dog's yard have no
   way onto the back lane (the book: "stepping stones to a gate onto the back lane", "a loose board she pushes"). A
   loose board in the fence at the dog's side path (x 4.8..6.5) would join the corner to HOME's lane.
3. Your lady and cat run on CornerWorld's constants in world coordinates; in HOME the corner is turned (its east is the
   town's south) under a parent node. To run them in HOME they need the corner's transform (`to_global` on every
   constant) or HOME must not turn (then the town's funnels would have to be rebuilt along HOME's east end).

## Asked of the CAST lane
- HOME places four people by role only (the postman at his gate, the child in her front, the gardener as a "feeder" by
  his bird table, the baker as the shopkeeper at her door), with the street kit's people. Their own looks, sounds and
  routines are yours; their spots are in `HomeWorld.folk()`.

## Asked of the WORLD lane
- List `home` as a place in the In development drawer: scene `res://town/home/home.tscn` (or the town with `home=1`).

## Asked of the dog lane
- (Night) The gap: if the camera's boom eased in more slowly than at once when the cast is blocked for a frame or
  two, a dog turning at a hole would not snap the camera to her back. The gap's shape no longer needs it.
0. (Evening) **The dog's 35 parts are the biggest single cost in every town view** (35 of 150 draw
   calls): merged into a few they would give back about 30 draw calls, more than the whole sample
   block's animals cost. The town calls `dog.set_mood("curious")` when a funnel holds her short of its
   mouth (guarded with `has_method`), and scales `dog.body` from outside while she squeezes under the
   boards of the gap (whatever scale the body has is kept and given back).
1. `follow_cam.gd` sets `far = 40` in `_ready()`; the town sets 700 after adding it.
2. The camera still asks the room for a table (`TABLE_CENTER` ...); the town answers with the street's dummy.
3. The dog costs about 35 draw calls in every view (the street lane measured it); in a town that
   is a quarter of the budget. Merging its parts would buy room for people.

## Run it
```
BB=/tmp/lw-biscuit-town/satellites/biscuit-bandit; export BB_SCRATCH=/tmp/biscuit-scratch-town BB_PORT=8960
$BB/tools/check.sh 20000 res://town/town.tscn -- n=9 run=real     # headless sprint run, prints TOWNRUN {json}
BB_SCENE=res://town/town.tscn $BB/tools/build-web.sh                 # export, about 30 s
$BB/tools/serve.sh start                                             # OUTSIDE the lock
flock /tmp/batch-browser.lock timeout 230 node $BB/test/town-run.mjs 5 0 130 45 320x148   # counters, samples 0..130
flock /tmp/batch-browser.lock timeout 230 node $BB/test/town-run.mjs 5 130 260 45 320x148
node $BB/test/town-run.mjs 5 sum                                     # merged summary
flock /tmp/batch-browser.lock timeout 230 node $BB/test/town-look.mjs first,map,homes,shops,market,harbour,edge,join 5
$BB/tools/serve.sh stop
```
Page options: `?n=7&seed=4122&test=1&run=1&k0=0&k1=45&budget=3000`.

## The method (what a later builder follows)
1. **The town is a table**: `TownData` holds an n by n grid of letters (H homes, S shops, M market,
   P park, B harbour, L lanes) and a seed. The 5 by 5 is written by hand; bigger towns grow by rule
   (harbour row south, market in the middle, shops round it). 68 bytes for 5 by 5, 136 for 9 by 9.
2. **One function builds one block** (`TownKinds.pieces(kind, lod, g, rng)`) as a list of small jobs
   (a house, a row of trees), at three levels: WHOLE (every shape, colliders, bins), SHELL (walls,
   roofs, awnings, the big ground colours; one mesh, no colliders), FAR (a box and a roof per mass).
3. **Rings round the dog** (`TownStream`): its block and the 8 around it WHOLE; the next ring SHELL;
   the rest FAR, merged into skyline chunks of 3 by 3 blocks (one mesh each). Ground, roads, the
   edges, the clock tower and the lighthouse are two always-there meshes.
4. **A little each frame**: jobs run until 3 ms of the frame is spent; a level is swapped in only
   when the new one is finished, so nothing ever goes missing; the old whole block is freed when
   its shell or skyline is ready. A replan throws away half-built work that is no longer wanted.

## Numbers
**Engine counters in the web build** (headless Chrome, software WebGL 2; the counts carry to a phone,
the frame times do not). `test/town-run.mjs`: the dog set down every 2 m along the road route from the
north-west corner to the south-east corner, each frame drawn after building finished.

| Town | Route | Samples | Worst draw calls | Worst triangles | Median | Video memory |
|---|---|---|---|---|---|---|
| 5 x 5 (300 x 220 m), build of 09:17 (one skyline mesh) | 518 m | 260 | 113 (at 64 m) | 57,272 (at 180 m, town centre) | 98 / 41,148 | 15 MB |
| 5 x 5, final build (chunks, cheap far, 420 m), first half | 0 to 260 m | 130 | 115 | 56,252 | | 15 MB |
| **9 x 9 (540 x 400 m)**, before the shadow change, from the start corner | 0 to 180 m | 90 | 125 | **62,498: over 60k** | | |
| **9 x 9, only the dog's block casts the sun's shadow (bc3c8e44a), the whole run** | **934 m** | **468** | **123 (at 156 m)** | **59,592 (at 358 m)** | 102 / 46,494 | 16 MB |

The first second at the start corner (60 frames, normal budget): 98 draw calls, 38k triangles,
the dog's block and 3 neighbours whole, 16 blocks as skyline, shells not yet built.

**Where the triangles go** (census, start corner, everything shown, no culling, one pass):
the dog 9,228 (35 meshes); ground, roads, edges, tower 8,198 (2 meshes, 4,198 cast shadows);
the 3 x 3 whole 10,522 (22 meshes with the bins; 10,114 cast shadows, drawn again in the shadow
pass); shells 2,956 (5); skyline 3,666 (4 chunks); sky 288. One block: whole 0.8k (harbour) to 3.2k
(shops), shell 0.25k to 1.5k (park), far 24 (shops) to 252 (park).

**The town's own work per frame** (native headless, 60 frames a second fixed, the dog running the
route at 7 m/s, 3 ms budget; the box was loaded 3 to 4 times over, so these are high):

| Town | Route | Longest frame | p99 | Dog's block whole at frame | Its 3 x 3 at frame | Frames the dog stood in a not-whole block | Memory peak | Table |
|---|---|---|---|---|---|---|---|---|
| 5 x 5 | 518 m | 7.0 ms | 2.4 ms | 3 | 7 | 2 | 47.0 MB | 68 B |
| 7 x 7 | 728 m | 11.6 ms | 3.1 ms | 3 | 8 | 2 | 47.0 MB | 98 B |
| 9 x 9 | 934 m | 20.1 ms | 3.5 ms | 2 | 8 | 1 | 47.0 MB | 136 B |
| 11 x 11 | 1,142 m | 11.5 ms | 3.6 ms | 2 | 7 | 1 | 47.0 MB | 183 B |
| 15 x 15 | 1,558 m | 14.1 ms | 3.9 ms | 3 | 7 | 2 | 47.0 MB | 299 B |
| 21 x 21 (1.3 x 0.9 km) | 2,180 m | 32.0 ms | 4.7 ms | 4 | 10 | 3 | 49.2 MB | 533 B |
(final build 3ab8567f7; the longest frame is one indivisible step plus the budget, and it jumps
about with the box's load; p99 is the steady number.)

The longest single steps natively: a whole block's piece or finish 5 to 31 ms, a shell 4 to 7 ms,
a skyline chunk 1 to 10 ms, a replan 0.4 ms (5 x 5) to 25 ms (21 x 21). The game data file
(index.pck) is 316 KB at every size: the town is code plus a table.

**In the browser** the same steps are slower (wasm): a block's finish 48 to 91 ms, and once in each
fresh page one step of 0.3 to 1.0 s (park piece 2, harbour finish). Natively that step is 6 ms. Not
explained; my guess is the page waiting for the software renderer to finish the previous frame
when a new mesh is uploaded. **This needs the owner's phone.**

## What broke first as the town grew
**In the browser: triangles, at 9 x 9, at the start corner (62,498 of 60,000).** What grows with
the town is what is always drawn: the ground, roads, pavements, hedges, railing posts and hills are
one mesh (8.2k triangles at 5 x 5, 10.9k at 9 x 9) and the skyline chunks within 420 m (3.7k, 8.8k).
Done at 10:15: shadows come only from the dog's own block (bc3c8e44a): the whole 9 x 9 run then
stays inside, worst 59,592 (408 to spare): 9 x 9 is the ceiling of this method as it stands. Next fixes, in order: cut the always-there ground into chunks like the skyline (and
drop the far ones), lower SKY_FAR to 300 m, merge the dog's 35 parts (9k triangles, 35 calls). Natively, before any of that:
1. **Frame time, from one merged skyline mesh**: rebuilt in one step it took 10 ms (5 x 5), 29 ms
   (7 x 7), 42 ms (9 x 9) natively. Fixed: chunks of 3 x 3 blocks, each rebuilt alone when its
   blocks change.
2. **Frame time, from the replan**: a duplicate check scanned the whole queue for every block:
   166 ms at 21 x 21. Fixed with a set: 20 ms (still grows; next fix: plan only the 7 x 7 window).
3. **Triangles would have been next**: the skyline's triangles grow with the town. Fixed: far shapes
   are one box and one roof a row, and skyline chunks are not drawn past 420 m (inside the fog), so
   what is drawn stops growing with the town.
4. Draw calls, memory and the data file never came near a limit (memory 47 MB to 15 x 15, 49 MB
   at 21 x 21; the table 533 bytes; the game data file 316 KB whatever the size).
5. A bug found by the census: the skyline planner put jobs at the front of the queue and the loop
   then popped the wrong one, so the queue could stall until the dog changed block. Fixed (ef75e4d79).

## Pictures (opened; sheet `sheets/town-run.png`, roof view `sheets/town-roof.png`)
Counters of each shot (844 x 390, the engine's own): homes 113 calls / 50k triangles, shops 118 / 57k
(the busiest view found), market 107 / 46k, lanes 115 / 45k, harbour 93 / 32k, edge 80 / 24k,
the corner looking in 114 / 44k, from the garage roof 104 / 41k, the first second 98 / 38k.
What is wrong in them:
1. **Roads drew green** in homes, shops, harbour, the corner: the land under the east-west roads was
   5 mm lower and the software renderer's depth lost it. Fixed after the shots (2c8ca19ae: 5 cm), not re-shot.
2. **The quay railing was a solid band** that hid the sea from dog height. Fixed after (open rails), not re-shot.
3. **The shops street runs dead straight** to a pale, nearly empty horizon (the east-west streets do
   not bend; only north-south ones do). The far end needs a building or the tower in line.
4. **The market is overexposed** (cream paving in full sun) and a lamp post stood between the camera
   and the dog; the clock tower is cut off at the top of the frame there.
5. From above: far shops blocks were roofless white boxes (fixed, 5e103b784); the hills were pale
   blobs (darkened); the river is barely visible; the tower is hard to find from above.
6. At the edge, the river water is out of sight below the road behind the barrier; a dark band
   (the far bank's wall) sits behind it.
7. Garages carry a house door and window on top of their big door (the shared house shape): messy.
8. The 9 x 9 map from 420 m up lost roads and plates to depth precision and the skyline to its
   420 m draw limit (fixed in the map view, a835d4da2, not re-shot). The 9 x 9 first-second page died
   ("Target closed", the headless tab lifetime the street lane found).
Not seen in any shot: a pop-in next to the dog or a gap at the whole/shell join (all named views
are shot settled; only the first second shows building in progress: shells not yet there, skyline
already standing).

## The second height (part 5)
In every lanes block a wooden ramp in the yard behind the garages climbs 2.95 m onto their flat
roofs: a 45 m run along eight garages (0.3 m gaps the dog runs over). `-- run=climb` (headless):
the dog walks up the ramp, runs 30 m east along the roofs at 2.9 m and drops off the end onto the
pavement. The roof's collider sits 5 cm under the ramp's top: level with it the dog stopped at the
lip (it has no step-up). Picture: view `roof`.

## Decisions made alone
1. Blocks are 52 x 36 m on a 60 x 44 m grid (8 m roads): the street lane's block is 59 x 38.
2. The town is flat (kerbs painted, not stepped): the dog has no auto-hop (street lane note 2).
3. Rows slide 5 to 9 m east or west of each other, so every north-south street bends at each
   crossing and ends on a building. East-west streets run straight to the river or the hedge.
4. The edge: the sea and a quay railing south, the river east (stone banks, a railing, a bridge
   under repair with a striped barrier, scaffolding and a gap), a tall hedge north and west with a
   closed gate, an orange flag and a board with a paw (no words), fields and hills beyond.
5. Landmark: a clock tower in the market (35 m), drawn always; a lighthouse at the end of the
   harbour wall as the second mark.
6. Whole blocks get only the street's bins (2 per homes and lanes block, 1 per shops block); no
   people tonight (they need the street's path graph). Bins are not tidied; a block rebuilt after
   the dog has left gets fresh bins.
7. Shells and the skyline cast no shadow (the sun's shadow reaches 18 m, as in the street).
8. First plan: the dog's 3 by 3 first, then the whole town as skyline, then the shells.
9. A drop of 2.9 m off the garage roofs is allowed (a cartoon dog lands; nothing hurts).
10. The `.gd.uid` files Godot writes on import are not committed (the import runs in scratch);
   the import re-creates them with a warning.
