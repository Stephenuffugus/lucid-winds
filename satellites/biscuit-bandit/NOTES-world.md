# NOTES-world.md: the WORLD lane (the merge and the phone build), 4 Dec 2026

## Step 10b, THE SECOND TAKE AND A SECOND RELEASE (from 19:49 UTC 5 Dec) — RESUME (keep true)
- TAKEN (19:50-19:52, dog last): STORY f95b9de8c (25ca61676), TOWN a4ec08f3d (6a776eb37), CAST ab3b5e298 (ce88984c3),
  DOG dcf13b025 (127fee2f8: NO STICK AT GATES 6e89ec973 + be87d34dd + 7361e407d, BEAT LENS BOTH SIDES 21282cfb8, FADE
  DOES NOT STOP THE LENS a597702db). Every merge clean but RESUME.md (both sides kept). SOUND, KINDS: nothing new taken
  (KINDS has brief 138 commits, not asked for); CITY still not.
- THE ASKS OF THE WORLD LANE in the four reports: CAST (137) a faint front fill on the porch faces at night: DONE
  289743756 (`FillCast`, a directional light on layer 20, no shadow, 0.22 at night only, from the lens's side;
  `?castfill=0` takes it off to measure it costs no draw call). TOWN (135) the lamps' pools onto the road and the windows'
  spill reaching it: NOT one line, not done. STORY (139) and DOG (141): nothing asked of WORLD.
- RUNNING (scratch /tmp/biscuit-scratch-world): every lane's suite on 289743756 (final.sh -> m/final-289743756/
  summary.txt); the clumsy bot ev_clumsy x10 over three isolated copies (b10/bots.sh -> b10/clumsy-{0,4,7}.log, each
  run a CLUMSY line); ev_tut_lens by name x10 (b10/tut-summary.txt); the picture + budget chain on the staged build
  (index.pck md5 b7ffa576..., served on 8959; b10/chain.sh -> b10/chain.log, rows in shots/beats-{t1..t8,n1..n3}.json).
- PROVEN (20:16): ev_tut_lens by name 10/10 (identical runs, the lens on side 1 each time, hid_dog 0.2 at the limit);
  world-loop 6/6; dog 71/72 (camera_walls red as on the DOG lane's own head: nearest 0.43 m, 7 frames, never in a
  solid). ev_clumsy x10 on 289743756: 10/10 through the old lady's gate (every run took the meal), 9/10 finished the
  evening; k6 stuck at (6.1, -6.7) in the dog's own yard on the walk home to the basket (after_nap "home"); 6 of the 10
  log one short stop at (8.8, -6.2) by the kitchen door and finish. k6 re-run alone on dcf13b025 and on the merge
  (b10/clumsy-6-*.log) to see if the merge (TOWN a4ec08f3d, CAST ab3b5e298) is the cause.
- THE PAGE (20:04-20:15, my headless runs at nice 19): first frame 23-43 s, about 10 s a frame at 844, the title's
  Play 74 s (step 10: 100 s and more). TOUCH: not possible on this box (a whole evening would be hours); bots stand.
- SHOT + MEASURED (evening, 844): title 95 / 37,896; second one AFTER Play 84 / 41,784; out of the door 88 / 43,527;
  Tut tut 1 (2.93 s left) 115 / 57,661. b09b/b09c did not fit in one 200 s run: b09m/b09e each a run of its own.
- RELEASED 20:27 (tools/release-web.sh, DRY green, not pushed): **1e7ea10bc from f1748fd41** (its game files are
  289743756's). The release rebuilt the served folder: index.pck d5a83380... (the staged b7ffa576... was the same game);
  the chain after 20:27 checks the new hash (b10/chain3.sh, stage2.md5). Every row before 20:27 is on the staged build.
- MEASURED (20:16-20:44, browser counter): evening at 844: title 95 / 37,896; second one after Play 84 / 41,784; the
  kitchen door 88 / 43,527; the street from her gate 82 / 42,656; a hello 74 / 38,451; the cat 83 / 36,000; her window
  80 / 47,135; Tut tut 2.93 s left 115 / 57,661, 1.2 s left 82 / 45,999, its last frame 114 / **59,893** (107 under:
  the thinnest line; frames between 1.2 s and its end not measured). Night at 422: Tut tut 3.07 s 80 / 42,345, 1.47 s
  80 / 44,477, just after 79 / 44,381. THE CAST FILL: the same night frame (3.07 s left, the old lady in it) 80 / 42,345
  with it and 80 / 42,345 with `castfill=0`: no draw call, no triangle.
- FOUND: 422 and 844 are NOT the same count (step 10 said they were): the evening Tut tut at 844 is ~15,000 triangles
  over the night one at 422. Likely the painted dog's imported model (Godot makes LODs on import and picks them by
  pixels on screen), so a 422 row reads LOW against a phone. Night re-measured at 844 (b10/chain5.log, n7, n1, n3, n8).
- SUITES on 289743756 (m/final-289743756/summary.txt + b10/cases-summary.txt, each its own user://): world-loop 6/6,
  dog 71/72 (camera_walls, as the DOG lane's own), cast 80/80, sound 6/6, world-facing 39/39, world-look 31 + 5 picture
  rows not measured (as step 10), story 67/71 (ev_title_unseen/caught as step 10, asked of STORY then; turn2 and
  turn3_big NEW: the DOG head's, see the asks), snout 9/11 in the full run (camera_states as step 10; tap_to_stay 1/1
  alone on the merge and on the dog head: load), kinds 6/8 "runner did not finish" under load (re-run alone with a long
  limit: b10/c-kinds-merge/out.log). Town-home, town, street: still running at 21:08.
- MORE ROWS (844): the steal (evening) 101 / 49,412; the basket 73 / 35,596; the dream 14 / 6,388; woken at night
  102 / 47,120; worst (her kitchen corner) 34 / 28,417; night Tut tut just after its end 112 / 58,923.
- THE SHEET `sheets/step10-loop.png` (21:09, 277 KB, 16 cells, 0 NOT SHOT, all 844 x 390 from the player's camera with
  the buttons; step 10's kept as step10-loop-a.png; b10/sheet.sh). OPENED. WRONG IN IT: (0) the title: her face still
  tucked in the basket, the cupboard and the door leaf outweigh the evening; (1) second one, now AFTER Play: she sits
  seen from behind in the basket with her bowls and lead beside her (reads "a dog lives here"), but small in a big empty
  floor; (2) out of the door: good, her coat reads pale and glassy; (3) the street: nobody in her lens now (a neighbour
  far behind her), but her own pickets and gate leaf fill both sides; (4) the hello: the child's face is UNDER the goal
  line, a puppy cut by the left edge under the joystick; (5) THE CAT: still nothing but rose leaves and brick (no dog, no
  cat): the rose's fade does not take in this page's frame although ev_seen_cat passes headless: the worst frame of the
  evening; (6) her window: reads; (6) the steal: the old lady cut by the top under the steps row, a stool bottom left,
  the sausages do not read; (7) Tut tut 1 (2.9 s left): the dog's head in (her muzzle cut by the bottom), her face
  under her "Tut tut!" bubble, which also sits on the goal line, "Ha ha, you" written over her portrait; (7) Tut tut 2
  (1.2 s, its own run, the lens on the other side): the best of the three, both faces in, finger out, but her "Go on,
  you." bubble sits on the steps row, the dog's back half under the joystick; (7) Tut tut 3 (its last frame): the beat
  is over, the lens behind her again, the old lady's head under the goal line; (x) her gate: reads, the dog in the
  gap between the pillars (placed, not mid-slide); (8) the basket: the door leaf a third of the frame, the kitchen
  washed yellow; (9) the dream: unchanged, flat, the moon's sausages a pizza, nothing says a touch ends it; (10) night:
  reads as night, the kennel's red roof the loudest thing, no lamp pool in the frame, the cat on the fence near the
  menu button; WORST on purpose (her kitchen corner): she reads against the pale wall now, the room washed yellow.
- THE GATE (evening, 844): 106 / 46,532.
- SUITES, the rest (21:22): town-home 15/16 (home_basket: only its frame-time part, worst 119 ms against 50 in the first
  frames in the basket, alone on the merge too; she reaches 15.9 of 16.4 m, never stuck: wall clock), town 27/28 and
  street 14/15 (both `bin`: the DOG head's, see the asks), kinds alone 14/16 (choose_no_overlap, dog_hello_side: the
  painted dog's model, as step 10).
- NIGHT ROWS (844): second one 76 / 36,959; the steal 100 / 49,316; her gate 104 / 46,828; the green end 102 / 47,662.
- THE BUDGET TABLE, step 10b (21:28; the browser's own counter on the release build at 844 x 390 unless marked;
  draw calls / triangles; the cast present, the full look on; b10/table.py):

| Beat | evening | night |
|---|---|---|
| 0 the title | 95 / 37,896 | - |
| 1 second one (after Play) | 84 / 41,784 | 76 / 36,959 |
| 2 the kitchen door | 88 / 43,527 | - |
| 3 the street from her gate | 82 / 42,656 | - |
| 4 a hello | 74 / 38,451 | - |
| 5 the cat | 83 / 36,000 | - |
| 6a her window | 80 / 47,135 | - |
| 6b the steal (the meal) | 101 / 49,412 | 100 / 49,316 |
| 7b Tut tut, 2.9-3.1 s left | 115 / 57,661 | 112 / 56,513 |
| 7b Tut tut, 1.2 s left | 82 / 45,999 | (422: 80 / 44,477) |
| 7b Tut tut, its last frame / just after | **114 / 59,893** | 112 / 58,923 |
| x the old lady's gate | 106 / 46,532 | 104 / 46,828 |
| x the street from the green end | 105 / 49,088 | 102 / 47,662 |
| 8 the basket | 73 / 35,596 | - |
| 9b the dream | 14 / 6,388 | - |
| 10 woken at night | (night) 102 / 47,120 | |
| worst: her kitchen corner | 34 / 28,417 | - |

  All under 150 / 60,000; the thinnest the Tut tut's last frame at evening, 107 triangles under; the Tut tut's frames
  between 1.2 s and its end are not all measured. **422 READS LOW:** the same night Tut tut frame (3.07 s left) is
  80 / 42,345 at 422 x 195 and 112 / 56,513 at 844 x 390 (32 draw calls and 14,168 triangles more): step 10's rows
  taken at 422 were low too. Cause not traced (the draw calls differ, so not only the painted dog's LODs). Measure at
  844 or more from now on.
- world-beats.mjs: b09b/b09c step the Tut tut by the GAME's clock (2.0 s and 0.6 s left); b18 the old lady's front
  gate with the dog in the gap off the pavement (placed, not caught mid-slide).

## Asked of other lanes (step 10b)
- **CAST + TOWN (whoever owns what stands in her yard at evening):** the STORY's clumsy bot, seed k6 (ev_clumsy with
  CLUMSY_N=7 and the loop started at k=6; my runner /tmp/biscuit-scratch-world/b10/bots.sh COMMIT clumsy 6-7), finishes on
  the DOG head dcf13b025 (97.8 s, no stop) and sticks EVERY time on the merge 289743756 at (6.1, -6.7), in the dog's
  own yard 2 m west of her kitchen door, walking home to the basket (after_nap "home"). The merge adds TOWN a4ec08f3d and
  CAST ab3b5e298 to the dog's head; neither adds a solid thing there (the only new collider is the squirrel's stump),
  so my guess is somebody standing in her way on the new rounds (a stop, a step aside, the following cat). Not traced.
- **DOG (first):** she no longer TIPS A BIN. The STREET suite's `bin` and the TOWN suite's `bin` pass on the STORY head
  f95b9de8c and the TOWN head a4ec08f3d (1/1 each) and FAIL on the DOG head dcf13b025 alone and on the merge (0/1 each):
  `tipped false, spilled false, up 1`. Likely NO STICK AT GATES: she slides along the bin instead of pushing into it.
  A thing that tips (a bin, anything light) should still go over when she runs into it. Kept the dog anyway (the brief
  names that head; the gate stick was the first-five-minutes fault).
- **DOG:** the STORY suite's `turn2` and `turn3_big` (the corner game's second and third visits: in by the cat flap,
  onto the box under her window, nose to the plate) pass on the STORY head f95b9de8c alone (2/2) and FAIL on the DOG
  head dcf13b025 alone (0/2) and on the merge (0/2): `blocked true, thru true, inside true, up 0.39, got false` (she
  gets in and up, never to the plate). Likely the slide/hop of NO STICK AT GATES on the box or the sill. The corner game
  is a drawer place, not on the title-to-basket evening; I kept the dog (its gate mend is this step's first fault).
- **STORY:** ev_tut_lens should start the lens on the room side too (the DOG lane asked it; 10 of 10 runs here are the
  same run, side 1).
- **TOWN (report 135):** the lamps' pools onto the road and the windows' spill reaching it: not a one-line change, not
  done in 10b.

## Asked of other lanes (brief 119, step 10)
- **STORY:** (1) play the SOUND lane's evening voices where you now play older ones: `goal_pop` for the "pat" at a goal
  change (story_evening.gd ~172), `lady_tut` for the old "tut" (story_lady.gd ~387), `lady_pleased` for her laugh at the
  fuss; the world plays nap, dream, wake, friend_up and her gasp (`lady_surprised`) itself (world_cues.gd): drop those
  five from world_cues if you call them. (2) `StoryClock.tell()` runs deferred after `_ready` and errors when its place
  was built and taken out of the tree (the drawer's prebuild did that to "Her lunch"; the world no longer prebuilds it):
  `if not is_inside_tree(): return`.
  (3) your `title_open()` (story_test.gd) opens the world as a page that wants no title: since brief 119 the world STARTS
  in Home, so the evening starts and saves before your title call, and `ev_title_unseen`/`ev_title_caught` read
  `title_has_save` true (66/68 on fd2b6a375; every other part of both runs passes). The page sets the title before
  Home is built (`window.bbTitleWanted`): one line after `add_child(wnode)`: `wnode.get("title").set("on", true)`
  (my `world_loop_test.gd` does exactly that).
- **KINDS:** with the painted dog's real model in the project (the release has it), `choose_no_overlap` and
  `dog_hello_side` fail: "Invalid access to property or key 'mesh_inst' on a base object of type 'Node3D
  (hero_body.gd)'" (19/21 on fd2b6a375).
- **SNIFF (whoever holds game/snout now):** `camera_states` max_step_m 0.668 on the merged camera (10/11).
- **DOG:** (1) a sleep pose for the title with her chin on the basket's rim, face to the lens (the curl tucks her face
  below the rim: the title's picture never shows it); (2) the plan's rim hook on her own material (`set_rim(strength)` on dog_body.gd and the painted dog); the world
  lights her rim with a real light until then.
- **TOWN:** test/town-home-rules.mjs and town-rules.mjs stop at 230 s: under load 16 they finish 7 of 13 and 21 of 28
  (every case that ran passed); a longer limit, or say the cases come in two runs.

## Step 10, THE TAKE AND THE RELEASE (brief 119, from 16:07 UTC 5 Dec) — RESUME (keep true)
- TAKEN (16:08-16:20): STORY c75e4d378 (0e0a676e9, RESUME.md conflict only), TOWN db55e04eb (e52dd6394, clean),
  CAST 7154098de = FAR BUILDS READY (88d2dc78d, clean), SOUND 9e6105241 (3a66362cf, clean), DOG 993204983 = after
  BEAT LENS READY e2ac70748 (fa59c41bd, RESUME.md only), KINDS a6b9a2cca as drawer places (49bf127c5, RESUME.md only).
  CITY NOT taken: its newest report (124) never says ready and five of its views were not measured again.
- WIRED: bd40ffd98 Home = res://story/home_evening.tscn (STORY's ask), "Home, the town's page" + "Choose a dog" +
  "Dogs on the green" in the drawer, START_PLACE home, drawer places not built under the loading screen; Play and
  Continue play SOUND's "button" and re-tell the clock; the drawer's Light pick SETS the story's clock; window.buzz.
  1077fe27b the title holds the evening from the first frame (bbTitleWanted read before Home is built; a late title
  holds it too). 33504a043 world_cues.gd: nap, dream, wake, friend_up, lady_surprised joined by watching the story.
- RULES (mine): test/world-loop-rules.mjs (game/world/test/world_loop_test.gd, extends the story's test for its bot):
  loop_second_one ok (away 1.00, lens 1.96 m behind, in the basket, evening, goal line by 5 s); full run loop1.log.
- LANE SUITES on the merges: `/tmp/biscuit-scratch-world/suite.sh TAG COMMIT suite[:cases] ...` (own scratch m/TAG,
  summary.txt). m2-town (e52dd6394): street 15/15; town-home 6/6 + town 21/21 before THEIR runners' own 230 s limit
  (load 16 on 2 cores): the rest to run by name. m1-story (0e0a676e9) running.
- BUDGET + SHEET: test/world-beats.mjs (PART, W, SHOT=1, TITLE=1, TAG; rows in $BB_SHOTS/beats-TAG.json). Stage:
  `tools/release-web.sh --stage`, served from /tmp/biscuit-scratch-world/release/dog-dev on 8959.
- THE CONTRACTS OF PART 4 (both sides, checked in code on the merge; the rules that prove them in brackets):
  | Contract | Side A | Side B | Joined? |
  |---|---|---|---|
  | Part of day | STORY's clock tells `day_listener` | WORLD look, SOUND bed (air.gd), CAST rounds + meal, TOWN lamps (h_lights) + life (h_life) all in the group; the drawer's Light pick SETS the clock (bd40ffd98) | yes (story clock_parts, look-rules) |
  | The ground | TOWN's `ground_kind` on HOME | SOUND's dog_sound and DOG's dust + dog.gd ask it | yes (home_ground, story ev_joined) |
  | The context button | DOG's paw | `hello_kind` take (STORY's PlatePaw), nap (TOWN's HomeBasket -> STORY's nap) | yes (story ev bots) |
  | The steal beat | STORY calls `steal_beat` | DOG: held picture, jaw, gulp; SOUND "steal" via the dog's sound signal, "gulp" by dog_sound; the page's buzz: `window.buzz` (bd40ffd98) | yes; the buzz unfelt (no phone here) |
  | "Tut tut" | STORY calls CAST `perform("tut_tut", dog)` + `frame_two` | CAST's beat; DOG's frame_two takes the BEAT LENS; the dog's guilty is CAST's to call; SOUND: the old "tut" plays, the new `lady_tut` is NOT called | yes but the new voice: no |
  | The goal line | STORY draws it | DOG keeps the top middle clear | yes (dog controls rules) |
  | Friend faces | STORY's steps + row on screen | CAST's markers over heads (one draw call) | yes (joined in STORY 768bec6d7) |
  | Saving | STORY, group `remembers` | clock, evening, CAST rounds + meal | yes (story ev_save, my loop_continue) |
  | The title | WORLD | STORY's `story_loop` (has_save, start_evening); held from the first frame (1077fe27b) | yes (loop_second_one) |
  | The look | WORLD | TOWN's 13 lamps in group `lamp`; CAST's `set_rim`/`rim_all`; DOG's rim hook NOT there (a real rim light from the world stands in) | lamps, cast: yes; dog hook: no |
- THE EVENING'S SOUNDS (SOUND report 117): steal yes (dog), gulp yes (dog_sound), title button yes (world_title), nap,
  dream, wake, friend_up yes and the old lady's gasp `lady_surprised` yes (world_cues.gd, 33504a043); goal_pop NO (the
  story plays its old "pat"), lady_tut NO (the old "tut"), lady_pleased NO (the old "laugh"): one line each, asked.
- LATE TAKE (16:39-16:47): STORY 5fc19ab61 = CAT SEEN (5b7020885): its new ev_seen_cat ok; DOG 01b56a254 (eedeb61ae):
  dog_hello_held, beat_lens, hello_button, controls_clear 4/4 in 73 s. CAST (FAR BUILDS READY already in), TOWN, SOUND:
  nothing new. Both kept.
- FOUND: every headless Godot on this box shares ONE user:// (~/.local/share/godot/app_userdata/<project>): the STORY
  lane's own suite clears and writes story.json under mine. ev_second_one "failed" twice (0.74 m, 3.82 m) and my
  loop_unseen lost its save that way; with its own XDG_DATA_HOME ev_second_one passes (0.00 m) and loop_unseen passes
  alone (Continue after the nap: night, the empty plate, the friends). test/world-suite.mjs runs any lane's scene
  with its own user:// and a long limit; final.sh runs every suite on one commit (m/final-<commit>/summary.txt).
- THE BROWSER TODAY: 91 s to the first frame, ~12 s a frame at 422 px, the page closed at ~155 s: ONE view a run.
  world-beats.mjs now launches Chrome with --disable-gpu-watchdog --disable-hang-monitor (guess: the watchdog).
- THE CENSUS (game/world/test/world_census.gd, test/world-census.mjs, rows in /tmp/biscuit-scratch-world/census.json):
  headless, every visible mesh in the player's camera at each beat and part + the sun's shadow sweep; window set to
  844 x 390 (the headless window is 1280 x 720). At 1280 x 720 it read LOW against the browser (second one evening
  53 / 28,505 against 72 / 36,579). Use: browser numbers at evening, the census's part-to-part change for the rest.
- FINAL SUITES on fd2b6a375 (m/final-fd2b6a375/summary.txt, each lane's own scene via world-suite.mjs, own user://):
  world-loop 5/5, dog 67/68 (frame_share, wall clock under load), cast 76/76, sound 6/6, story 66/68 (ev_title_* in
  its own harness, see the asks), town-home 13/13, town 28/28, street 15/15 (m2), kinds 19/21 (painted, asks), snout
  10/11, world-facing 38/39 -> portrait mended 74c7c2556 (9/9), world-look 31 ok + 5 browser rows not measured.
- THE TITLE: seen 17:13 (her back, a lump) -> 029c02250 across the door line, nearer, higher; seen 17:28 (bigger,
  whole, words clear; head tucked away, tail over the rim at the lens) -> her nose three quarters to the lens (stage
  st3, served from 17:38). ti2 run queued to see it.
- BROWSER QUEUE (beats-chain.sh, pairs at 844 with SHOT): b07,b13 / b12,b05 / b04,b10 / b01b,b02 / b08,b17 / b16,b06.
  Seen so far: b03 (gate, evening) 78 / 40,223; title (old) 93 / 37,770, (mended once) 95 / 38,786.
- CENSUS: an estimate only (15 % low to 40 % high against the browser); worst estimate the steal/Tut tut at midday
  ~121 / 54,000.
- RELEASED (each DRY green, not pushed): 18:16 2fe0cba9d (from e3d3b0f0c), 18:39 0e9ccb16e (from 9b88b4ece: the
  budget mend), 19:05 **1c9a1f0b7 (from cedfcf08e: Play no longer re-lights the same evening) = STEP 10**.
  PHONE-BUILD.txt line one written (the step 9 lines kept under it). STEP10-DONE.md: 34 yes, 3 no, 1 not checked.
- THE BUDGET MEND (7288f2148): the sun's shadow 5 m from the lens at every part, none while the lens or the dog is in
  the old lady's room (world_light `_indoor_shadow`). Before it the census put the steal, away and the Tut tut at
  60,008 to 61,728 at morning and night; the browser measured the Tut tut at night 118 / 58,172 (before the mend).
- THE BROWSER TODAY: 16 to 90 s to the first frame (load 8 to 16), 5 to 50 s a frame; EVERY tap on the title's Play
  stalled the page 100 s and more (never shot after Play); headless the Play call is 65 ms (rule loop_play_ms).
  Second one after Play is proven by rule only (loop_second_one); the sheet's "second one" is the page opened at Home.
- THE TITLE (seen 17:13, 17:28, 17:52, 18:09): released with the 17:52 framing: she lies across the line to the open
  kitchen door, her nose three quarters to the lens, the lens 1.45 m off and 0.95 m over her; the evening through the
  door, the words and Play clear, she about 40 % of the height; HER FACE DOES NOT SHOW (the curled sleep tucks it into
  the basket below the rim; from 1.35 m up the door showed the floor and the face still did not read). Asked of DOG.
- THE BUDGET TABLE: `python3 -I test/world-budget10.py census.json shots/` (browser rows in bold lead; census rows
  "est."). Final numbers in the report and STEP10-DONE.md.
- THE SHEET `sheets/step10-loop.png` (19:41, 273 KB, 16 frames from the player's camera at 844 x 390 with the buttons;
  OPENED). Shot on the release's builds (from 892c2ac34; the title's run on the released framing). WRONG IN IT:
  (0) the title: her face does not show (curled, tucked under the rim), the cupboard and the door leaf outweigh the
  evening through the door; (1) second one is the page opened at Home, NOT after Play: she sits side-on, the lens at
  her side, the kitchen's left half washed pale; (2) "second five" is the same frame (the page never reached five
  seconds of game time: still the first line); (3) out of the door: good; the street from her gate: her own pickets and
  gate leaf fill both sides; (4) a hello: the faces small; (5) the cat: the lens in her climbing rose, no dog and no cat
  (CAT SEEN's fade did not take in the frames this page drew); (6) her window: good; the steal: the old lady cut by the
  top, a stool fills the bottom left; (7) away unseen: good, the kennel's red roof the loudest thing; the Tut tut
  (beat lens): her face hidden (bent down under her friend marker), her bubble on the goal line, the dog half under the
  Jump button; (8) the basket: the door leaf fills the right quarter, the kitchen washed yellow; (9) the dream: flat
  2D unlike the game, she is a plain orange ball, the moon's sausages read as a pizza, nothing says a touch ends it;
  (10) woken at night: reads, but no lamp pool in the frame; the next day: the empty plate is not in the frame and her
  "Well I never" sits over the drawer's icon; WORST (on purpose): her kitchen's far corner, washed pale, she against a
  pale cupboard with almost no contrast.
- THE BUDGET TABLE at 19:40 (draw calls / triangles; bold = the browser's own counter on the phone build at 844 x 390 or
  422 x 195 (the same frustum); "est." = the headless census; the cast present, the full look on):

| Beat | morning | midday | evening | night |
|---|---|---|---|---|
| 0 the title | (evening only) | (evening only) | **95 / 38,786** | (evening only) |
| 1 second one | **73 / 37,965** | **71 / 36,343** | **72 / 36,579** | **76 / 37,815** |
| 2 second five, the goal line | - | - | **72 / 36,579** | - |
| 2 the goal, the kitchen door | **90 / 44,336** | **85 / 42,762** | **87 / 43,096** | **88 / 44,083** |
| 3 out to Home, her gate | **77 / 41,853** | **74 / 40,139** | **78 / 40,223** | **87 / 43,522** |
| 4 a hello (the child) | **86 / 45,097** | **71 / 39,640** | **71 / 39,013** | **86 / 47,576** |
| 5 the cat on its wall | **109 / 52,994** | **104 / 47,802** | **81 / 33,969** | 86 / 30,206 est. |
| 6a her window | **83 / 48,148** | **90 / 51,316** | **82 / 46,483** | **81 / 47,625** |
| 6b the steal | **96 / 46,878** | **107 / 48,745** | **107 / 49,926** | **105 / 48,803** |
| 7a away unseen | **100 / 48,353** | **102 / 47,360** | **103 / 50,866** | 108 / 53,709 est. |
| 7b Tut tut | **114 / 58,586** | **113 / 56,776** | **119 / 56,394** | **118 / 58,172** |
| 8 back to the basket | **75 / 36,618** | **73 / 38,475** | **73 / 37,048** | 57 / 31,002 est. |
| 9a the nap | 67 / 27,025 est. | **11 / 7,025** | **11 / 6,736** | 69 / 26,845 est. |
| 9b the dream | (evening only) | (evening only) | **11 / 6,382** | (evening only) |
| 10 woken, the next part | (evening only) | (evening only) | **101 / 47,849** | (evening only) |
| x the street from the green end | **99 / 48,936** | **95 / 49,110** | **101 / 49,578** | **98 / 47,234** |
| x worst: the arch | 30 / 20,844 est. | **30 / 20,818** | **40 / 24,138** | **35 / 22,926** |
| x worst: the kitchen corner | 21 / 21,359 est. | **32 / 29,153** | **33 / 28,119** | **45 / 33,182** |
| 11 the next day, the plate empty | - | - | **84 / 47,814** | - |

Measured in the browser (bold): 54 views; worst 7b Tut tut at morning: 114 / 58,586.
Estimated only (census, est.): 7 views; worst estimate 7a away unseen at night: 108 / 53,709.


## Step 10, FINISH THE LOOK (brief 132, from 12:05 UTC 5 Dec) — RESUME (keep true)
- Order: (1) measure Home's 12 views at evening + night with the cast; (2) shoot the seven cells (midday x3, the
  evening gate, the dream, second one after Play x2), open, mend; (3) the pool is light; (4) a warm night; (5) the
  title's frame. Sheet look-3.png. STOP at once if reports/131-biscuit-story-the-evening-lives-in-home.done exists.
- b16 = 8b235d3ab (head code at start) serves on 8959. chain19 (`/tmp/biscuit-scratch-world/chain19.sh`, log
  chain19.log, runs run19-*.log): tour:hb1, tour:hb2 (W=422, numbers only: Home's 12 views at evening + night),
  special3 (W=844: m-gate, e-gate, m-street_mid, dream, m-green_street, worst shop fronts), play (title, a REAL
  touch on Play, the game's own pictures after-play, -2, -3). Queued 12:07 behind four lanes.
- 9c9daa271 the tours hb1/hb2 and the play job. 3a6a9dcc5 ITEM 3 in code (unseen): real lights at the 7 lamps
  nearest her (`_near`/`_assign`, `_lamp_info`), no painted disc in the full look, post shadows (`_post_shadows`,
  `_home_posts`), 3 window lights (`_win_spots`). Rules 32 ok / 4 fail (reads by part: old rows).
- ITEM 1 MEASURED (W=422 = the same frustum; the cast's rounds in): hb1 on b16 (8b235d3ab), hb2 on b17 (3bf419ebe):
  green_street ev 105 / **63,433 OVER**, night 99 / 52,379; gate 77 / 55,637, 70 / 50,491; street_mid 80 / 40,024,
  79 / 36,346; postman 96 / 46,035, 90 / 46,279; child 62 / 33,712, 59 / 33,436; baker 67 / 39,353, 64 / 35,385;
  arch_street 94 / 49,142, 93 / 45,674; lane_join 69 / 42,774, 62 / 41,208; green 40 / 29,141, 36 / 27,909;
  gardener 41 / 31,874, 40 / 28,394; lane 99 / 54,945, 88 / 47,869; along_viaduct 63 / 35,401, 56 / 29,945.
  Only green_street at evening is over. hbx (chain20) measures what the evening sun's shadow costs there.
- b17 = 3bf419ebe (items 3, 4, 5 in code) serves on 8959 from 12:23; special3 and play run on it.
- TOWN (job 130) has HomeLamps (13: 3 street, 9 porch, 1 shop), HomeBasket, the kitchen: NOT merged (its notes
  still say green_street 141 / 64,387 OVER at 12:05). Merge only when its notes say the table is under.
- BOX RESTART 13:02 (scratch gone; no picture of b17 was ever taken). RESTARTED 13:29: b18 = 42f8a8345 (= b17's
  code) built 13:36, serves on 8959 (copy `web-b18`). `/tmp/biscuit-scratch-world/chain.sh TAG job@W ...` runs jobs
  under the lock (checks the served pck), log `chain.log`, runs `run-TAG-job.log`, pictures copied to `shots-TAG/`.
  Queued 13:37: special3, hbx@422, play, night2, title. The OLD cells (brief 129's b15 and 118's) are cropped out of
  `sheets/look-2.png` into `/tmp/biscuit-scratch-world/old2/` (400 x 185 each). In code, not built: the tour rows
  carry the shadow pass's own draws/tris (`sh_draws`, `sh_tris`). TOWN restarted its job 130 at 13:27.
- SEEN on b18 (opened): special3 13:42 (midday cold blue-grey, shaded walls near-black navy; the evening gate a pink
  frame with a salmon wall band; the dream a pale wash, she +0.04, its things behind the lens); hbx 13:50 (green_street
  evening 63,291 at 7.5 m, 59,731 at 5 m, 57,961 at 3.5 m, 56,949 no shadow; night 52,343; gate 55,637 / 50,701);
  play 14:00 (after Play x2 SHOT at last: she wakes in the basket, lens behind her; the kennel roof the loudest red);
  night2 14:09 (grey-blue, not violet; the salmon disc gone, she glows in the pool, pool +0.167 from 10 m; but the
  pool lit the pavement strip, not the road; no pool from her gate (TOWN's lamps not merged)); title 14:17 (no pill,
  street behind her; but she was cut by the bottom edge, seen from behind, the lens held at 1.5 m by the house wall).
- MENDED: 19a24afb3 (midday, evening, dream), d8f4f3885 (budget: evening reach 4.5 m, morning 7.5 m, dome 640 tris;
  pool = the lamp's whole reach, post shadow 0.4; door fanlight spill), 6372c0726 (the title's frame).
- b19 = d8f4f3885 serves on 8959 from 14:21 (chain b19: reads1..4, special3, night2). trial = merge-tree of 6372c0726
  + TOWN 970708c80 (pictures only, never committed; scratch `/tmp/biscuit-scratch-world/trial`), tour trial1 + title.
- ITEM 1 DONE, THE TABLE (b19 = d8f4f3885, W=844, the cast's rounds in Home, full look; reads1..4 at 14:21-15:04):
  every view of Home at all four parts under 150 / 60,000. Worst: green_street at evening 99 / 57,449 (was 63,291
  on b18). Cells: draws / triangles (the shadow pass's share), her read (d = her against the ring round her).
  Reads first: morning 11 of 12 (child +0.061), midday 9 of 12 (child -0.028, gardener +0.067, lane +0.052),
  evening 12 of 12, night 12 of 12. Midday mended in 202e35599 (her fill and rim up); b20 measures midday (readsM).
- b20 = 202e35599 (midday fill and rim up), readsM at W=422, 15:26: midday 8 of 12 (child -0.001, baker +0.073,
  green +0.070, lane +0.072 below 0.08; gardener +0.067 -> +0.101, lane +0.052 -> +0.072, child -0.028 -> -0.001).
  W=422 does not read the same as 844 (baker and green moved DOWN with a brighter dog): MIDDAY IS STILL OPEN. The
  look-rules on the head: 35 ok, 1 FAIL (midday). Next: midday is a pale-paving problem (her against pale paving
  in the child's, baker's, green's and lane's views); a darker, warmer paving at midday (the grade's ceiling on
  low-saturation pale values, VAL_CEIL for midday only) rather than a brighter dog; re-measure at 844 (reads1..4).
- THE SHEET `sheets/look-3.png` (15:37, 286 KB, opened; `/tmp/biscuit-scratch-world/make-look3.sh`): OLD (cropped from
  look-2.png) beside NEW. WRONG IN IT: midday warmer, the shaded walls brown not navy, but she sits on pale beige
  paving (reads 9 of 12); the evening gate less pink, but the brick front wall is still the loudest band; the dream
  (b19) a pale cream wash, she +0.067, the floating things over the top of the frame (lowered in 76a442d30, UNSEEN);
  the pool (b18) lights the pavement strip more than the road (the whole reach since d8f4f3885, UNSEEN); from her
  gate at night no pool and nothing warm but her windows (TOWN's porch lamps not merged); the title on b18 cut her
  at the bottom (the frame fix 6372c0726 UNSEEN); after Play the kennel roof is the loudest red. NOT SHOT: the trial
  build's title was shot at 15:51: with TOWN's kitchen she is whole, curled in the basket, a third of the frame on the
  right, the open kitchen door and the warm evening behind her, the words and Play clear (in the sheet). Wrong: the
  door's panel fills more than the view through it (a fence and a tree, not the street); the basket rim hides her
  head. Port 8959 stopped 15:52 (free for brief 119).
- TRIAL (6372c0726 + TOWN 970708c80, pictures only), tour trial1 shot 15:40, opened: night gate 88 / 40,464 (her
  porch light and a neighbour's glow in view, warm on the door and wall, but their pools fall behind the front wall:
  still no pool on her side); evening gate 91 / 44,446 (the brick band still loud); night green 44 / 28,205 (dark, no
  pool); night green_street 114 / 43,591: a flat SALMON disc on the road ahead of her (TOWN's own painted pool under my
  real light?) and a ring of bright WHITE blobs round her feet (the newer dog's dust, unlit at night?); evening
  green_street 112 / 53,017 (TOWN's culls: 4,400 under b19's 57,449).
- NOT MERGED: TOWN (c93953ec6; its notes say every view under 58,000 / 150 since 14:46): left to brief 119, merge first
  and re-measure (reads1..4, budget) with TOWN's lamps and kitchen in.

| View | morning | midday | evening | night |
|---|---|---|---|---|
| green_street | 101 / 56,065 (5,534 shadow), +0.215 | 103 / 56,785 (6,594 shadow), +0.125 | 99 / 57,449 (998 shadow), +0.250 | 97 / 51,711 (5,510 shadow), +0.314 |
| gate | 72 / 50,089 (5,000 shadow), +0.119 | 76 / 52,969 (7,054 shadow), +0.107 | 75 / 54,645 (6,570 shadow), +0.173 | 70 / 49,979 (5,024 shadow), +0.225 |
| street_mid | 81 / 38,750 (3,136 shadow), +0.251 | 79 / 35,566 (3,346 shadow), +0.141 | 77 / 38,456 (1,750 shadow), +0.246 | 79 / 35,748 (3,216 shadow), +0.327 |
| postman | 92 / 43,225 (4,236 shadow), +0.177 | 92 / 47,393 (6,114 shadow), +0.133 | 93 / 44,365 (5,634 shadow), +0.154 | 92 / 45,901 (4,296 shadow), +0.152 |
| child | 69 / 40,290 (6,226 shadow), +0.061 FAIL | 61 / 35,032 (3,304 shadow), -0.028 FAIL | 58 / 32,018 (1,472 shadow), +0.109 | 59 / 32,950 (3,172 shadow), +0.187 |
| baker | 69 / 41,763 (2,778 shadow), +0.202 | 68 / 38,513 (2,922 shadow), +0.084 | 66 / 37,773 (1,338 shadow), +0.098 | 65 / 34,849 (2,574 shadow), +0.223 |
| arch_street | 93 / 50,120 (1,374 shadow), +0.228 | 91 / 43,960 (1,542 shadow), +0.166 | 93 / 48,326 (1,422 shadow), +0.237 | 92 / 45,148 (2,418 shadow), +0.244 |
| lane_join | 60 / 39,012 (2,568 shadow), +0.201 | 62 / 41,146 (5,162 shadow), +0.126 | 67 / 42,118 (5,748 shadow), +0.178 | 62 / 40,696 (4,386 shadow), +0.228 |
| green | 37 / 29,301 (2,904 shadow), +0.125 | 37 / 30,127 (2,904 shadow), +0.095 | 40 / 28,629 (2,186 shadow), +0.205 | 36 / 27,397 (1,134 shadow), +0.223 |
| gardener | 46 / 36,626 (5,752 shadow), +0.129 | 44 / 35,512 (6,328 shadow), +0.067 FAIL | 41 / 31,362 (1,792 shadow), +0.164 | 40 / 27,882 (1,106 shadow), +0.222 |
| lane | 87 / 47,487 (5,064 shadow), +0.171 | 90 / 47,667 (5,580 shadow), +0.052 FAIL | 97 / 54,191 (7,210 shadow), +0.140 | 88 / 47,357 (5,064 shadow), +0.257 |
| along_viaduct | 59 / 36,141 (246 shadow), +0.265 | 57 / 33,287 (786 shadow), +0.173 | 59 / 34,503 (450 shadow), +0.125 | 57 / 30,139 (246 shadow), +0.256 |


## Step 10, THE LOOK'S SECOND PASS (brief 129, "night is night", from 10:35 UTC 5 Dec) — RESUME (keep true)
- MERGED: the dog eb3c127da (0cbf06f20), the cast ef5dea5f8 (50c4da98e). NOT the town or the story (brief 119).
- ITEM 1 (room first), in code: b77e9b7c9 the cast's CastRounds stand in Home (world_main `_home_cast`, once under
  HomeWorld, skipped if one is there; `?cast=0` leaves Home empty; a tour's part settles them); 5e9178080 full look:
  people/animals cast no real shadow, small (<1.2 m across, <2.4 m high) and flat (<0.2 m) casters off, night
  reach 7 m, the cast's rim hook `CastRig.rim_all` by part; 0cf7698cf TOWN's four stand-in folk of the same roles
  put away while the rounds stand (two postmen otherwise), cast figures beyond 30 m not drawn, late casters cut,
  Evening reach 10 m. Home's casters at evening (headless count) 17,084 -> 12,304 triangles.
- MEASURED on b13 (= 5e9178080, before the folk/reach cut), chain15 (`/tmp/biscuit-scratch-world/chain15.sh`):
  green_street evening 113 / **69,059** (OVER), morning 64,361, midday 64,807, night 56,571; gate evening 58,355;
  street_mid 36,896 to 43,444. So the cast in Home costs about 10,000 triangles at green_street.
- ITEM 2 (night), first cut in code c4fef86bc: moon/shade halved, deep sky, deep blue haze sooner, her fill low,
  rim 1.15, pools reach 4.8 m (POOL_R) with a 0.95 heart, near lights 2.8 / 7.5 m, lit windows' patches and halos
  (`_window_scan` over frames, one mesh `LampGlowWindows`). UNSEEN in the browser.
- 8f98f508e: tour step `hat` (HOME metres) and tour `night2` (gate, green, in the pool, the pool from 10 m, worst).
  b14 = 8f98f508e serves on 8959; chain16 (night2, reads1..3, budget) queued 10:58 behind four lanes' runs.
  OLD pictures (b13 = night/midday of brief 118 with the cast) kept in `/tmp/biscuit-scratch-world/shots-old/`.
- ITEMS 3 + 4 first cut in code 68e2f146b (NOT in b14): midday's own sun/shade/sky/grade (FULL "midday"), her
  fill 0.62..0.85; the grade is a 3D LUT `grade_lut3` with SAT_CEIL 0.6 / VAL_CEIL 0.86 outside HER_HUE 14..44
  degrees (`?ceiling=0` = the 1D lift/gain); the night glass `room` gradient (emission 0.78, brighter up a storey).
- SEEN b14 night (chain16 night2, opened 11:08 `look-n1.png`): darker than 118 but the road still a lit violet;
  the pool from 10 m faint; standing in the pool: a strong warm pool round her (she reads -0.004 against it).
  Mended 0a0b20dc1: moon 0.13, shade 0.24, lift lower; the pool a deep orange (0.95, 0.44, 0.11), heart 0.78.
- ITEM 5 in code b9bb2850b: dream(on) adds `DreamWorld` (a ring of 18 cloud puffs 13-22 m out, a biscuit, a bone,
  a sausage, a ball floating and turning; ~2,600 tris, 2 draws); FULL "dream" mint/violet sky, fog 0.045.
- ITEM 6 in code 0a0b20dc1: world_title `_basket` (TOWN's group `dog_basket` when merged; else `StandInBasket`
  at HOME (7.4, -5.0) facing her gate, meta stand_in); she naps in it; the lens at her left, 1.9 m; her body's
  scale breathes (title only); Play: `wake_up()` + the follow camera behind her.
- RULES c80e870bb: headless +5 (basket, lens close, second one, the ceiling x2, the 3D table) = 28 with the
  script check; from the tours' rows: the pool (margin 0.12, tour step `px`), reads-first 11 of 12 per part.
- b15 = 61a8c23fb (everything above). 8b235d3ab: Evening's reach 7.5 m (green_street at evening was 63,687 on b14
  with the cast after the first cuts: STILL OVER there; the 7.5 m reach is UNMEASURED).
- STOPPED 11:19 UTC: report 113's .done appeared (brief 119 needs this folder). Shot on b15 before stopping: the
  night tour (night2) and the title (see the report 129 and the sheet). NOT RUN on the final build: special3
  (midday, the evening gate, the dream, the worst shop fronts), reads1..3 (the reads-first table) and the budget
  tour. So: item 1's table is b14's (12 Home rows), items 3, 4, 5 are UNSEEN, and the rules' browser cases
  (pool, reads by part) read whatever rows are in `$BB_SCRATCH/shots` (`node test/world-look-rules.mjs`).
- SEEN on b15 (61a8c23fb), opened: night2 (11:20, `look-n2.png`) and the title (11:30); the sheet
  `sheets/look-2.png` (225 KB, 20 cells, OLD = brief 118's look beside NEW; 7 cells NOT SHOT). Rows: n-gate 71 /
  50,703; n-green 36 / 27,909; in the pool 80 / 39,768; the pool from 10 m 85 / 45,053; n-green_street 100 / 52,383;
  darkest lane 90 / 49,331; by the viaduct 55 / 29,967; the title 67 / 52.3k (the pill). Reads at night on b15: 6 of 7
  (in the pool +0.05: her ginger against the orange pool). The pool rule: +0.318 (kerb in the pool 0.632 against the
  kerb 5 m off 0.314; zoomed, an orange band across the road round the post). The rules at the head: 29 passed,
  4 failed (reads by part: the rows are b13/b14's and incomplete, NOT the final build).
- WRONG IN look-2.png: (1) night is darker than 118 and pools read, but it is still a strong blue-violet, not a
  dark warm night; no pool is in the view from her gate (Home has three lamps in 95 m); (2) standing in a pool, the
  pool is a big flat salmon-orange disc, too saturated, and her ginger is lost against it; (3) the pool from 10 m
  is a thin band, small in the frame; (4) the title: she is cut by the bottom edge (the lens 1.9 m, 1.0 m up: raise
  and pull back a little), a large salmon brick wall fills the right half, the "In development" pill with debug
  numbers crowds the top left; (5) at night her cream chest and trousers read white under the rim; (6) lit
  windows' patches on the pavement do not show in these views; (7) midday, the evening gate, the dream and
  second one after Play are NOT SHOT (the page died after the title picture again: TargetCloseError in the
  first q() after the screenshot, before Play).
- ASKED (brief 129): TOWN: `HomeWorld.folk()` gives nobody whose role the cast's rounds have (the world hides
  your four stand-ins from outside now); more lamps in Home (from her gate no pool is in view); your HomeLamp
  `reach`/`colour` metas are read, and your HomeBasket (group `dog_basket`) replaces my stand-in at the title by
  itself. DOG: a sleeping breath that shows (6 mm at 0.35 Hz is invisible; the title scales her body 3.5 % as a
  stand-in). STORY: the nap calls `dream(true)` / `dream(false)` on the group `world_look` (unchanged); if your
  evening adds CastRounds to Home, the world adds none.
- TO FINISH THE PROOF (brief 119 or the next shift; /tmp may be gone): build the head, serve on 8959 (check the
  served index.pck sha256 against the build's), then one run each (W=844, budget W=640):
  `BB_SCRATCH=/tmp/biscuit-scratch-world BB_URL=http://127.0.0.1:8959/ W=844 flock -w 1200 /tmp/batch-browser.lock
  timeout 200 node test/world-look10.mjs tour:special3` (then tour:reads1, tour:reads2, tour:reads3, title,
  W=640 tour:budget); keep the OLD pictures (brief 118's look) apart before they are overwritten; the sheet:
  `COLS=4 CELL_W=400 python3 test/world-sheet.py OUT path label ...` (pairs OLD, NEW; the cell list is in the
  report 129); `node test/world-look-rules.mjs` for the pool and reads cases.

## Step 10, THE LOOK (brief 118, started 07:51 UTC 5 Dec) — RESUME (keep true)
- Built on step 9 (biscuit-world-dec04 0ced1f3ff). No lane merged, nothing released (brief 119 does that).
- ONE switch: the drawer's "Full look / Light look" (`world_look.gd`, `?look=light`). Light = step 9's four
  lights exactly. Default: full.
- FILES: `game/world/world_look.gd` (the switch, the probe, the grade, the vignette, the reads measure, the tour),
  `world_light.gd` (FULL parts with cross-fades, the dream, lamps from group `lamp`, halos, two real near lights,
  the rim lights), `world_ground.gd` (contact shadows, still things' ovals, wall-foot shade), `world_title.gd`
  (the world behind the title), `world_page.gd` (`WorldPage.buzz(ms)`), `web_shell/shell.html` (the title layer,
  `window.bbBuzz`), `test/world-look10.mjs` (probe and the tours: reads1, reads2, special, budget).
- DONE in code (commits 7eb53fdc1 .. d3e03c414), each part checked headless (no script errors) and world-facing
  39/39: steps 1 (probe) 2 (grades, fades, dream) 3 (contact) 4 (wall-foot shade) 5 (lamps, halos, near lights,
  moon) 6 (vignette, layer -1, corners 0.1) 7 (rim lights; the reads measure) 8 (title, buzz).
- BROWSER: chain `/tmp/biscuit-scratch-world/chain10.sh` (log chain10.log, runs run10-*.log, pictures
  `/tmp/biscuit-scratch-world/shots/t-*.png`, rows `shots/tour-*.json`). Server 8959 serves `b6/web`.
- STEP 1, WHAT THIS RENDERER GIVES, BY TEST (`test/world-look10.mjs probe`, the in-game `look_probe_all`): the
  Street at Evening in the light look, the world held still, each effect alone against the frame drawn just
  before it; "moved" = share of the picture that changed by more than 2 % (the noise: 1.6 to 2.6 %); frame =
  the time between two frames in the page here (two shared cores drawing in software, load 8 to 13: the
  base itself ran 1.7 to 2.0 s, so only a large change means anything). Runs: 640 px (run 4) and 422 px (probe2).

| Effect | Works in the phone build? (picture moved) | Draw calls / triangles | Frame here (base 1.7 to 2.0 s) | Used? |
|---|---|---|---|---|
| Sun's real shadow (one sun, orthogonal) | yes: off, 84 % of the picture moves | **the shadow pass is 28 draw calls and 16,400 triangles** of the Street's 67 / 55,300 | off: 2.3 s (noise) | kept, reach 30 m in the full look (Home's own 12 m stands) |
| Soft shadow (blur 2.5, soft-medium filter) | barely: 4.2 % moved against 2.6 % noise (hard vs the place's own: 2.6 %) | 0 more | 2.1 s | blur 1.6 kept (free); the softness that shows is the contact shadows' |
| Glow (bloom), threshold 0.8 | yes, and NOT kept to lamps: at Evening with no lamp lit it moved 31 to 37 % of the picture | 0 more by the counter | 2.2 to 3.9 s | **no**: each lamp has a halo of its own |
| Ambient occlusion (SSAO) | the picture moved 32 to 37 % (not looked at: I did not see what it shaded) | 0 more by the counter | **3.6 s (+75 %)** | **no**: too costly with no phone frame rate; stand-in: a soft band at every wall's foot |
| Colour correction (lift and gain per channel) | yes, 94 % moved | 0 more | 2.5 s | **the grade** (with the saturation adjustment) |
| Adjustments (brightness, contrast, saturation) | yes, 81 % moved | 0 more | 2.4 s | saturation only |
| A full-screen pass (canvas shader reading the picture) | yes, 83 % moved | +1 draw call, +2 triangles | 1.9 s | no: the colour correction does the grade with no pass |
| Vignette (a gradient picture, no read of the picture) | yes: the corners 0.20 darker at strength 0.5 | +1 draw call | 1.7 s | yes, at 0.1 (a tenth) |
| Depth fog (the haze) | yes: off, 67 % moved | 0 | 3.4 s (noise) | yes, a haze per part |
| Two real lamp lights (omni, no shadow) | yes, 53 % moved | 0 more by the counter | 2.5 s | yes, the two lamps nearest her at night |
- RULES: `test/world-look-rules.mjs` (headless) 22/22 at f71acb3ce; world-facing 39/39.
- PICTURES: `/tmp/biscuit-scratch-world/chain11.sh` (reads1, special, title, reads2, budget on build b7; logs
  run11-*.log). b8 = the head after f71acb3ce. The sheet: `/tmp/biscuit-scratch-world/make-look-sheet.sh`;
  the tables: `python3 -I test/world-look10-tables.py /tmp/biscuit-scratch-world/shots`.
- FIRST PICTURES (b7, `look/q1.png`: the gate and the green street, four parts; opened 08:40). Seen: morning warm
  and clean; midday pale grey paving, she nearly melts into it (gate at midday: her 0.61 on 0.65, -0.04: BELOW
  my floor of 0.08; green street midday +0.05, gate morning +0.05, also below); evening: a gold sky with a rose
  road on the green street (no mud), but at the gate the ground and the wall go rose-brown; night: she is the
  brightest thing (+0.16 to +0.30) but washed to cream, her ginger gone; and NO LAMP POOL anywhere at night.
  Why no lamps: the lamp meshes were hidden beyond 70 m measured from their own origin, the place's origin,
  and HOME lies about 70 m from it (mended 03cb7c0fe: each row's mesh stands at its own cell; probably the
  same for far blocks of step 9's Town in the light look). Tuned in 03cb7c0fe: her day fill up (0.2), night's
  light on her and the rim down (0.35/0.55 and 0.9), Evening's shade lighter (0.64) and its haze less brown,
  the contact shadow under her darker at midday. Budget seen in Home (full look, no cast in HOME on this
  branch): 77 to 112 draw calls, 54,865 to **59,497** triangles (the gate at evening: the low sun's shadow
  pass reaches more things).
- SPECIAL on b9 (`look/q2.png`, opened 08:54): light beside full at night look nearly the same; the lamp pool
  near the lamp in the middle reads as a WHITE patch (warm added onto a bright blue ground saturates), and from
  the player's camera along the street no pool reads at all; under the lamp looking up: the lantern and its
  own halo, stars, good (she is out of frame there on purpose); the far street at night is a lit arch, never
  black; the darkest lane at night reads (+0.16), the far end visible; into the low evening sun: warm haze, she
  is small but reads (+0.16); the paw close-up: a dark oval under her, paw spots not distinct from it; the dream:
  pink and lilac, soft, strange; she reads weakly in it (+0.07, below the floor). The doorway: not shot (time).
  Mended in bb7354416 (night's near ground darker: ambient 0.82 -> 0.58, far haze lighter and sooner; pools a
  deeper softer gold; near lights 2.2; her lifted in the dream). Numbers there: 34 to 92 draw calls, 28,600 to
  57,400 triangles.
- THE TITLE on b9 (`shots/t-title.png`, opened 09:09): the evening street from behind and above her toward the
  arch and the low sun, bunting, lit windows: warm, no mud; the title and Play (232 x 56 px) on the left; mute and
  full screen (52 x 52) on the right edge; Continue hidden (no save: the STORY lane's `story_loop` is not there
  yet); her controls hidden. WRONG: the two round buttons drew EMPTY BOXES (emoji the test browser has no font
  for; now SVG, 10b10c7ef, not seen); she STANDS instead of sleeping (`set_mood("sleepy")` does not lay her
  down: asked of the DOG lane); the "In development" pill sits over the top left corner. The page died after
  Play was pressed (no picture of second one after Play; the headless rule shows the follow camera is back).
- b10's folder holds b11's build (db32507e0: midday and morning fill and rim) for chain13. The measured build
  for every table and the sheet is db32507e0 + 10b10c7ef's page (not in it: 10b10c7ef's SVG icons, and the
  "nothing drawn by day" of the commit after, both unmeasured).
- SPECIAL2 on b11 (`look/q3.png`, opened 09:24): night far street and darkest lane readable, never black (+0.10,
  +0.18); she is no longer washed out at night (+0.23 in the street, light look +0.29); the dream soft, pink and
  lilac, strange (she +0.079: just under the floor); night close to the lamp: only a warm patch at the frame's
  left edge: THE POOLS ARE STILL FAINT from the player's camera (Home has three lamps, none in the sheet's
  views, and the night ground is still a fairly light blue); a shop's long glass front glows as one flat
  yellow wall (step 7's window shader, in the light look too); the doorway at midday: the wall-foot shade is
  barely visible (clean, never dirty, but hardly there), and she is under the floor there (+0.048).
- THE SHEET `sheets/look.png` (420 KB, 25 cells, 844 x 390 from the player's camera, made 09:37 by
  `/tmp/biscuit-scratch-world/make-look-sheet.sh`, OPENED). What is wrong in it:
  1. Midday is flat and washed: pale grey road, pale sky; the grade gives it little character.
  2. Night reads as a bright periwinkle "blue day": warm windows, but NO lamp pool in any of the three Home views
     (Home has three lamps, none in these frames; the near ground is still too light for a pool to tell).
  3. Evening: warm rose and gold on the street (no mud, no grey), but at the gate the front wall is a hot red block
     and the shade has a rose-brown cast.
  4. Full beside light in a still frame: nearly the same (the contact shadows, a slightly warmer grade); the
     difference is in the fades, the shadows under everything and the night.
  5. The title: she is tiny at the bottom and standing (not asleep); the eye goes to the lit arch and the words;
     the "In development" pill crowds the top left; the round buttons drew as empty boxes (now SVG, unseen).
  6. The dream: soft and strange, but she is nearly the road's colour (+0.079).
  7. Night far down the street: a shop's glass front glows as one flat yellow wall and pulls the eye.
  8. The paw close-up: one dark oval; the paw spots do not read apart from it.
  9. The wall-foot shade (doorway cell) is so light it is hardly there: clean, never dirty, but faint.
  10. Second one after Play: NOT SHOT (the page died after the click).
  11. The sheet's own 200-colour palette bands the skies (the sheet maker's, not the game's).
- WHAT THE FULL LOOK COSTS (engine counters; Home, no cast of its own in HOME on this branch: 5 movers = her and
  four small animals):
  * the contact shadows of everything that moves: 1 draw call, 372 triangles (her with paw spots, 4 movers);
  * the still things' ovals and the wall-foot shade: 1 draw call, 1,512 triangles in Home (91 things, 68 walls),
    552 in the Street (25, 30);
  * the vignette: 1 draw call; the grade: 0 (the environment's own colour correction and saturation);
  * the lamps: step 9's pools and posts plus a halo (+30 triangles a lamp); by day not drawn (7f1a6d551, unmeasured);
  * the two real near lights: 0 draw calls by the counter (the frame time here moved within its noise, +22 %);
  * the rim lights: 0 (two directional lights without shadow on her and the cast's layers);
  * the sun's shadow: reach 30 m at most (Home's own 12 m unchanged).
  Side by side, Home's street at night: LIGHT 84 / 38,542, FULL 88 / 40,652 (+4 draw calls, +2,110 triangles).
  Home, every view and part measured: 77 to 123 draw calls, 40,012 to 59,497 triangles; the worst triangles the
  gate at Evening, 59,497 (503 to spare; the low sun's shadow takes in more), the most draw calls the postman's
  corner at Evening, 123. **With the cast in HOME (the CAST lane's residents are not on this branch) Home at
  Evening will pass 60,000**: asked of TOWN and CAST below.
- SHE READS FIRST, the rule and its table (`look_reads`/the tour, `test/world-look10.mjs tour:reads1..3`, the
  measured build db32507e0): her own skinned points projected into a 160-cell grid are her pixels; the cells 2 to 4
  out that she does not cover are what is round her; luminance 0..1 of the drawn picture. FLOOR: |her - round| >=
  0.08 (set by me: at 0.08 the frames I judged by eye as "she reads" pass and the gate at midday does not).
  Twelve fixed views are HOME_VIEWS (the town lane's named views: the chase camera dead behind her).
  ### She reads first: her brightness minus the ring round her (luminance 0..1), Home, full look, 844 x 390
  | View | Morning | Midday | Evening | Night | her share of the frame |
  |---|---|---|---|---|---|
  | green_street | +0.164 (0.60 on 0.44) | +0.088 (0.61 on 0.52) | +0.202 (0.48 on 0.28) | +0.256 (0.53 on 0.27) | 2.1 % |
  | gate | +0.073 (0.61 on 0.54) **BELOW** | +0.031 (0.65 on 0.61) **BELOW** | +0.143 (0.56 on 0.42) | +0.124 (0.53 on 0.41) | 2.3 % |
  | street_mid | +0.211 (0.58 on 0.37) | +0.088 (0.61 on 0.52) | +0.202 (0.49 on 0.29) | +0.253 (0.53 on 0.28) | 2.1 % |
  | postman | +0.147 (0.57 on 0.42) | +0.104 (0.61 on 0.51) | +0.129 (0.55 on 0.42) | +0.137 (0.51 on 0.37) | 2.4 % |
  | child | +0.001 (0.67 on 0.67) **BELOW** | -0.098 (0.70 on 0.79) | +0.076 (0.53 on 0.46) **BELOW** | +0.080 (0.51 on 0.43) | 2.1 % |
  | baker | +0.148 (0.71 on 0.56) | +0.021 (0.66 on 0.64) **BELOW** | +0.093 (0.52 on 0.43) | +0.110 (0.47 on 0.36) | 2.3 % |
  | arch_street | +0.191 (0.61 on 0.42) | +0.104 (0.67 on 0.57) | +0.184 (0.50 on 0.31) | +0.135 (0.47 on 0.33) | 2.1 % |
  | lane_join | +0.179 (0.62 on 0.44) | +0.082 (0.71 on 0.62) | +0.159 (0.51 on 0.35) | +0.117 (0.48 on 0.36) | 2.1 % |
  | green | +0.061 (0.63 on 0.57) **BELOW** | +0.006 (0.66 on 0.66) **BELOW** | +0.155 (0.54 on 0.39) | +0.120 (0.49 on 0.37) | 2.1 % |
  | gardener | +0.106 (0.66 on 0.55) | +0.058 (0.72 on 0.66) **BELOW** | +0.145 (0.53 on 0.38) | +0.096 (0.48 on 0.38) | 2.4 % |
  | lane | +0.143 (0.59 on 0.45) | -0.018 (0.62 on 0.64) **BELOW** | +0.157 (0.54 on 0.38) | +0.183 (0.50 on 0.31) | 2.1 % |
  | along_viaduct | +0.230 (0.72 on 0.49) | +0.116 (0.68 on 0.56) | +0.076 (0.53 on 0.46) **BELOW** | +0.154 (0.47 on 0.32) | 2.2 % |

  Worst line: child at morning: +0.001 (her 0.670, round her 0.669); floor 0.08
  Below the floor: 10 of 48: h-gate-morning +0.073, h-gate-midday +0.031, h-child-morning +0.001, h-child-evening +0.076, h-baker-midday +0.021, h-green-morning +0.061, h-green-midday +0.006, h-gardener-midday +0.058, h-lane-midday -0.018, h-along_viaduct-evening +0.076
  By part: Night 12 of 12, Evening 10, Morning 9, **Midday 6 of 12**. Every failure is pale paving or pale grass
  round her at a bright part of the day: she reads there by colour (ginger on grey or green), not by brightness.
  Tried and kept: her fill up by day, a rim of sun on her edges, midday's grade a touch lower at the top (midday
  went from +0.01..+0.07 in four views to +0.03..+0.10). Not tried: darker paving at midday (the TOWN lane's
  colours), a darker contact pool round her at midday than now.
- THE BUDGET TABLE, step 10 (browser, engine counters, draw calls / triangles, the measured build db32507e0, each
  place at the moment it is entered (`tour:budget`), with the cast each place has; Home from the reads tours):
| Place | Evening, full | Night, full | Night, LIGHT (step 9) | moving shadows (movers, tris) | still + wall shade (tris) |
|---|---|---|---|---|---|
| Home (12 views x 4 parts, see above) | 85 to 123 / 40,012 to **59,497** | 78 to 108 / 40,656 to 57,137 | street_mid 84 / 38,542 (full 88 / 40,652) | 5, 372 | 1,512 |
| Street | 73 / 57,143 | 59 / 52,613 | 56 / 51,537 | 5, 372 | 552 |
| Her lunch (corner) | 82 / 57,867 | 81 / 57,487 | 78 / 56,631 | 3, 192 | 632 |
| Town (second one) | 43 / 34,451 | 43 / 34,451 | 39 / 33,137 | 1, 84 | 568 |
| Meet the neighbours | 72 / **59,981** | 72 / **59,981** | 69 / 58,779 | 17, 1,176 | 24 |
| Kitchen | **132** / 47,155 | 132 / 47,155 | 129 / 46,901 | 1, 60 | 192 |
| Garden | 52 / 29,175 | 52 / 29,175 | 49 / 29,001 | 1, 84 | 88 |
| Meet the dog | 5 / 20,578 | 5 / 20,578 | 4 / 20,576 | 0 | 0 |
| Sounds | a 2D board | | | | |
  Every view under 150 and 60,000. Thinnest: Meet the neighbours 59,981 (19 to spare; full adds +3 calls,
  +1,202 triangles; after the measured build the people's ovals became plain fans, 56cb535ba: about 400 fewer,
  UNMEASURED in the browser), Home's gate at Evening 59,497 with no resident in Home on this branch. The most
  draw calls: the Kitchen, 132. The full look over the light, by place: +3 or +4 draw calls, +200 to +2,100
  triangles. Her reads at each place's second one (not the rule's views): Town at night -0.004, Kitchen -0.017,
  Garden +0.04 to +0.05, Street at night +0.09 (light look +0.06), Her lunch +0.11, Meet the neighbours -0.08.
- REPORT: `week-dec03/reports/118-biscuit-step-ten-look.md`. My server on 8959 is stopped.
- NEXT SHIFT (brief 119, the take): merge the lanes; then, for the look: (1) the night's lamp pools from the
  player's camera (Home's lamps marked by TOWN, the night ground darker still, look again); (2) midday's reads
  (6 of 12): darker paving or a deeper pool round her; (3) Home and Meet the neighbours at the triangle line
  with the cast present (the TOWN lane's shadow casters); (4) see the title's SVG icons and second one after Play.

## Asked of the STORY lane (step 10, the look)
1. **The part of the day:** call `get_tree().call_group("day_listener", "on_day_part", part, fade_seconds)`; the look
   cross-fades sun, shade, haze, sky, windows, lamps, moon, rim and grade over `fade_seconds` (2 to 4 s reads well).
2. **The dream:** `get_tree().call_group("world_look", "dream", true, 1.0)` when she falls asleep, `dream(false, 1.0)`
   when she wakes (if your clock moved the day on in between, she wakes into the new part). Only the look hears it.
3. **The title (plan part 4):** a node in the group `story_loop` with `has_save() -> bool` and
   `start_evening(fresh: bool)` (fresh = Play, false = Continue). The title calls them; until they exist there is
   no Continue and Play puts her in Home behind her. The title shows Home at evening with her asleep
   (`set_mood("sleepy")`) where she stands; if the basket is elsewhere, tell me its place and the title's
   camera goes there.
## Asked of the TOWN lane (step 10, the look)
0. **Home at Evening is at 59,497 triangles with no resident in it** (the gate view, the full look; 57,000 to
   58,600 elsewhere at Evening): the residents will take it over 60,000. The shadow pass is the big one (in the
   Street it is 16,400 of 55,300): fewer casters in Home's shadow (`cast_shadow` off on the flat fronts and
   small details, which the contact shadows now seat) would pay for the cast.
1. **Mark every lamp:** `add_to_group("lamp")` on a Node3D whose origin is the BULB (optional meta
   `lamp_strength`, 0 to 1). A marked lamp pools light, gets a halo, and the two real near lights follow it.
   Until then the look reads Home's three from `home_world.gd`'s own constants (`LAMP`, `STREET_W`, `V0`, `PAVE_S`).
2. Keep lamp panes `C_LAMP` (1.0, 0.93, 0.66) or (1.0, 0.92, 0.66): they glow at night by their colour.
## Asked of the DOG lane (step 10, the look)
0. **At the title she should be asleep:** the title calls `dog.set_mood("sleepy", 1.0, 0.0)` and she stays
   standing. Please make "sleepy" with no seconds lie her down (channel `lie` to 1), or tell me the call.
1. **`WorldPage.buzz(ms)`** (`game/world/world_page.gd`, a global class) is the page's buzz for the steal beat;
   `WorldPage.muted()` the page's mute.
2. **The rim's material hook:** the look shines a rim light on render layer 19 (her) from behind at night. The
   body of shapes' own `rim` (0.12, tint 0.5) multiplies it: if you give the body `set_rim(strength: float)`,
   the look will call it each part (night 0.35, evening 0.2, day 0.06) instead of leaving the varnish of step 6.
   The painted dog the same, please.
3. The reads measure reads her shape from the body of shapes' own arrays (`_V`, `_G`, `_rest_inv`, `_BI`):
   please keep those names, or give the body `screen_mask(cam, grid_w, grid_h) -> PackedByteArray`.
## Asked of the CAST lane (step 10, the look)
1. Every greetable's meshes get render layer 20 (the cast's softer rim at night). A `set_rim(strength)` on
   each body, as above, would be the one material hook.
2. The contact shadows find people as `CastPerson`, `StreetPerson`, `StoryLady`, animals as `CastCat`,
   `StoryCat`, `CastDog`, `CastSquirrel`, `CastCrow`, and anything `greetable`: a new kind of resident is
   shaded as soon as it is greetable.

## Step 9 (brief 108, started 05:07 UTC 5 Dec) — RESUME (keep true)
- MERGED 05:08 to 05:27, no conflicts, all branched from 90fd57aa0: dog `biscuit-dec04` c0aef336a (fast-forward;
  HELLO READY 7f3fbd59c: the paw button), story `biscuit-story-dec04` 7714f9c9c (my merge message says ac92e00f8: the
  story lane's head had moved by the time of the merge to include the cast head), cast 8dbcea4c9 (came in through
  the story head: realistic people, HELLO READY, extras, OLD LADY / CHILD / POSTMAN / CROW / PUPPY READY), town
  690b8623d (Home under budget on its own page), sound b4f46111c (files replace made sounds, music, -6 dB).
- RULES on the merge: room 48/48, story 41/41, cast 47/47, sound 6/6, town 28/28, home 5/5, street 15/15, sniff
  11/11, hero 42/49 (paws_up and camera_tight as at step 8; tug, nose, wear, come_on, shake_wave: the painted body
  does not show the DOG lane's five new moves; no HERO lane is running), world-town 12/15 (her block whole at frame
  9: better than step 8's 15, as step 7's 9 to 10, still over my 6), NEW world-facing 36/36.
- THE SOUND RUNNER still reads `$BB_SCRATCH/wav/` while its Godot side writes `/tmp/biscuit-scratch-sound/wav/`
  (asked at step 8, not mended): `ln -s /tmp/biscuit-scratch-sound/wav /tmp/biscuit-scratch-world/wav` first.
- WHICH WAY SHE FACES, settled with numbers (`test/world-facing.mjs`, `game/world/world_probe.gd`): at second one in
  every place the player steers her (Home, Her lunch, Town, Street, Meet the neighbours, Kitchen, Garden) her forward
  and the lens's forward agree (dot 0.97 to 1.0), her head is 0.25 to 0.30 m FARTHER from the lens than her middle,
  and with the stick forward one second she goes 1.4 to 3 m, 0.81 to 0.98 of it away from the lens. The camera IS
  behind her. What reads as a face (the quick look `/tmp/biscuit-scratch-world/look/backs.png` and step 8's viaduct
  frame zoomed): from the chase camera's height the BLUE COLLAR RING crosses the lower back of her round head like a
  mouth or a pair of eyes, the two hanging ears frame it like a face, and the TAIL's cream plume, carried high and
  curled forward, stands right under it and reads as a pale chest. Asked of the DOG lane (below). Not covered by the
  rule, with reason: Sounds (no dog), Meet the dog (a model stand: you drag round her face on purpose).
- BUILT for step 9 (game/world/): the portrait guard (`world_main.gd _guard_portrait`: the drift to her face after
  five still seconds tests its arc for solids first and is held back where a wall is in the way; headless, facing the
  cat's wall the lens went behind it 139 frames of 480 without the guard, 0 with; in the open garden the portrait
  still comes); Her lunch opens on the dog (`_open_on_dog`: one shot put in front of the story's opening look, from
  behind and above her looking past her to the cottage); Meet the neighbours opens BETWEEN the old lady and the
  postman (each turned half to her, half to the lens; bridge `lineup_faces` gives each face's height in pixels), the
  cast's cheap scruffy dog (1,824 triangles, was 8,103), the child's puppy, the cast's eight extras on the lawns, far
  people `set_far`; the van's rear end dressed (it was the blank white rectangle at Evening: doors, seam, windows,
  handles, tail lights, bumper, plate, one mesh); Evening's sun warmer and stronger (0.62 to 0.74, a deeper gold, the
  lilac shade kept); the market at Night lit on its far side and mid-square (in the market's view); the music
  plumbing (release copies `music/`, the worker never holds it, Music on/off in the drawer only when there are songs).
- PICTURES: `/tmp/biscuit-scratch-world/chain1b.sh` (build 1: face street+town, face home, green, lineup, handback)
  then `chain2.sh` (build 2 = the candidate in `/tmp/biscuit-scratch-world/b2/release/dog-dev`: lights, budget x3,
  worst). Each part is one `test/world-step9.mjs` run; facts in `shots/s9-facts.jsonl`, logs `run-*.log`, `run2-*.log`.
- 05:45 to 06:40 (candidate two, then three): every place opens on a three-quarter view (`SETTLE_SIDE` 0.44 rad behind
  her right shoulder; the Town behind her LEFT, toward its terraces: at her right the frame was two thirds bare road).
  The browser lock gives this lane about one run in fifteen minutes and the page dies at about 170 s: one or two
  places a run (`chain4.sh`, `chain5.sh`).
- BUDGET so far (browser, engine counters, cast present): Street Midday 49 / 49,653 (busiest 63 / 47,129), Night
  70 / 52,131; Town Midday 56 / 48,385 (busiest 53 / 52,997), Night 40 / 46,771 (busiest 62 / 54,001); HOME at second
  one 87 / 56,726 (step 8: 87 / 68,619: the town lane's cut did it, nothing removed by me).
- BUDGET, more: Meet the neighbours at second one 69 / 58,779 (the thinnest margin: the old lady and the postman
  near her with real shadows, eight extras, the puppy); Meet the dog 4 / 20,576; Her lunch's opening look at her window
  69 / 40.7k (the page's pill; its sweep was lost when the page died). Each sweep after second one died with the page
  (the box's 150 to 170 s), so most "busiest" cells are second one.
- RELEASED 07:16 UTC: step 9 = `biscuit-web-dec04` 390a42a51648064fd4ad3dca36055baaaf351627, from biscuit-world-dec04
  5a5fa8677, DRY green (main 40628a87a has dog-dev: an update). First visit 12.5 MB packed / 42.2 MB not; an update
  2.34 MB. DO NOT RELEASE STEP 9 AGAIN. PHONE-BUILD.txt line one written (the file before: `/tmp/biscuit-scratch-world/
  PHONE-BUILD.before9.txt`). The server on 8959 now serves the release (`/tmp/biscuit-scratch-world/release/dog-dev`).
- SEEN in the release's pictures so far (for the next shift; step 9 is cut, nothing changed after it):
  * Meet the neighbours at second one (`s9-t01-lineup.png`): lively (the old lady reaching to her, the postman ahead,
    extras and the puppy down the lane, the Hello paw lit), BUT the grown-ups' heads sit at the top edge: the old lady's
    hair and glasses are under the In development pill, her head bowed over the dog so the player sees the top of it,
    not her face; the postman's cap touches the top. The lineup's own proximity answer (`_answer`: the old lady's
    `act("pat")`) fires at second one and keeps her standing; the cast's own "down to her level" bend only comes with
    no act running. NEXT: no proximity answer in the first seconds (cd 6 s at the start), let them bend, and let the
    Hello paw give the answer. Her KNEE pokes through the front of her skirt (a flesh patch at the hem): CAST lane.
  * The three-quarter view helps (her length, ear and muzzle line show) but the pale oval on the back of her skull over
    the collar still reads as a small face at phone size: the DOG lane's fix (asked below).
  * The lights run on the release: Street at Evening 66 / 55,587 (the van out of the frame with the three-quarter view;
    lilac light, her warm in it: a dusk more than a golden evening still); the market at Night 39 / 45,755 (the town's
    `market` view looks along her back dead behind: still mostly flat blue round a dark doorway; the far row of posts I
    lit does not show: hidden behind the market's middle block, I think; NOT mended); HOME along the viaduct 53 /
    31,719: the DARK SLAB is still there, and from above (`s9-home-viaduct-above.png`) it is a long narrow dark box,
    about 0.35 m wide and 3 m or more long, lying on the ground along the foot of the viaduct's west face (home-local
    x about 52.2, z -9 to -5, beside the view `h:along_viaduct`); close to the lens it reads as a pit. TOWN lane's.
  * HER LUNCH on the release (`s9-lunch-0..3.png`, the run `handback`): at story second 0.85 the frame is the corner of
    her cottage (wall, drainpipe, quoins) and the dog is behind the lens: MY FAULT, the shot I put in front of the
    opening look GLIDES from behind the dog to her window and passes the cottage's corner. Mended on the branch
    (909c7bc06: the dog shot held 1.8 s, then a CUT to the window), not released; said in the release line. From
    second 2.2 on the opening reads well (through her window, the old lady at her table, the sausages, easing in).
    The HAND-BACK was NOT SEEN: on this page the game clock advanced about one second in 45 real seconds and the page
    died at story second 4.3 (the look lasts about 9). It needs a page that lives longer or a faster box.
### The budget table, step 9 (browser, the engine's own counters, draw calls / triangles, cast present, the release
### or candidate three: the same game; the page dies at 150 to 170 s, so a sweep after second one often died with it)
| Place | Second one, Midday | Busiest seen, Midday | Second one, Night | Busiest seen, Night |
|---|---|---|---|---|
| Street | 49 / 49,653 | 63 / 47,129 (sweep); Evening 66 / 55,587 | 70 / 52,131 | 70 / 52,131 |
| Her lunch | the opening look 68 / 39,100 (pill) | 72 / 41,100 (pill, the look at her window) | NOT MEASURED (the page died) | |
| Town | 72 / 56,393 (the release, behind her left; 56 / 48,385 behind her right on cand. 2) | 53 / 52,997 (sweep, cand. 2) | 40 / 46,771; market 39 / 45,755 | 62 / 54,001 (sweep) |
| Home | 92 / 57,524 (87 / 56,726 on cand. 2) | along the viaduct 53 / 31,719; the town lane's own: from the bench ~58,100 | NOT MEASURED (the page died) | |
| Meet the neighbours | **69 / 58,779** | 69 / 58,779 (the sweep found no more) | (its own light only) | |
| Kitchen | 129 / 46,901 (the most draw calls) | 129 / 46,901 | (indoors) | |
| Garden | 49 / 29,001 | 49 / 29,001 | (indoors) | |
| Meet the dog | 4 / 20,576 | 4 / 20,576 | (indoors) | |
| Sounds | a 2D board | | | |
Worst line: Meet the neighbours at second one, 69 / 58,779 (1,221 triangles to spare: the old lady and the postman
near her with real shadows, eight extras, the puppy). Home passes (step 8: 87 / 68,619): the TOWN lane's cut did it,
I removed nothing. The Kitchen's 129 draw calls is the nearest to 150.

- DONE 07:47: the sheet `sheets/world-step9.png` (319 KB, 20 cells, OPENED). What is wrong in it:
  1. Her head from behind still reads as a small face at phone size in every second one (the pale oval on the back of
     her skull over the blue collar, framed by the ears): the three-quarter view helps (her length and ear show) but
     does not cure it. The DOG lane's (asked below, exactly where).
  2. Her lunch, second one: the opening look glides past the corner of her cottage (wall, drainpipe, no dog) for about
     a second: MY fault, in the release, mended on the branch (909c7bc06), said in the release line.
  3. Her lunch's hand-back: NOT SHOT (the page died at story second 4.3 of 9).
  4. Meet the neighbours: the grown-ups' heads at the top edge, the old lady's under the pill and bowed over the dog
     (the proximity pat keeps her standing), her knee through her skirt.
  5. Kitchen: cramped, a pale wall fills the left half; 129 draw calls, the nearest to 150.
  6. The market at Night: still flat blue round a dark doorway; my far row of lamps does not show in this view.
  7. Home along the viaduct: the dark slab (a long narrow dark box at the viaduct's foot) still reads as a pit.
  8. Street at Evening: a lilac dusk more than a golden evening; the van is out of the frame now, and its dressed rear
     end was NEVER SEEN in a picture.
  9. WORST on purpose (Her lunch at Night, left still): the drift no longer goes over the wall (guard held), but a gold
     paw sign floats in mid-air by her door, the cat sits half under the paw-print strip, and the view is 87 / 59,332
     (668 triangles to spare).
- AFTER THE RELEASE: `chain6.sh` ran all five parts (07:14 to 07:46). My server on 8959 is stopped.
- NEXT SHIFT FIRST: (1) the director decides on pinning step 9 knowing fault 2 (Her lunch's first second); (2) the DOG
  lane mends the back of her head; (3) Meet the neighbours: no proximity answer for the first seconds so the old lady
  and the postman bend to her, the Hello paw gives the answer; (4) the TOWN lane's slab and the market's doorway;
  (5) measure Her lunch and Home at Night and see the hand-back (a page that lives longer than 170 s).

## Asked of the DOG lane (step 9)
1. **What reads as a face from behind, exactly** (`shots/s9-face-street-t01.png` zoomed, the chase camera at 844 x 390,
   step 8's start angle 14 degrees off her tail): `game/scripts/dog_body.gd`, the fur block after `_mark("jaw_topknot")`:
   the two NAPE tufts `_tuft("neck", Vector3(0.0, nt[0], nt[1]), Vector3(0, 0.25, 1), ...)` for nt = [0.056, 0.058] and
   [0.104, 0.012] point straight back and end in pale `C_TUFT` (0.88, 0.64, 0.40): from behind they are ONE pale spot dead
   centre on the back of her head just above the collar, and read as a NOSE; the two side neck tufts (x = +-0.07) end in
   the same pale colour and read as CHEEKS; the blue collar ring under them reads as a mouth or a pair of eyes, the
   two hanging ears frame it, and the high cream tail plume next to it reads as a pale chest. The body is NOT turned
   (rule `test/world-facing.mjs`: her head is 0.29 m farther from the lens than her middle in every place). Asked: the
   nape tufts' tips `C_SADDLE` or `C_COAT` (or no nape tufts), the side neck tufts' tips `C_COAT`, the collar a little
   lower and thinner at the back (hidden under the scruff from above), and a look from the chase camera dead behind
   and 25 degrees round. ALSO (the quick look with the tufts darkened in a scratch copy, `/tmp/biscuit-scratch-world/
   look/nape.png`: the pale spot does not go): the head sphere `_sph("head", ..., C_CROWN, C_BELLY, 0.5, -0.45)`
   (dog_body.gd:727) shades to the pale C_BELLY on its underside, and from behind and above that pale underside shows
   as a patch on the back of her skull just above the collar. The pale belly colour wants to stay on the FRONT of
   the head only (the throat and the chin), the back of the skull ginger down to the collar. Until then the world opens every place 25 degrees round behind her right shoulder
   (`world_main.gd SETTLE_SIDE`), where her length and her muzzle's line show.
2. **The portrait drift through walls** (STEP8-LOOK 4): guarded from the world (`_guard_portrait`: the arc tested for
   solids, the idle clock held back). The test belongs inside `follow_cam.gd` (the same nine rays before `want_front`).
3. `paws_up`, `camera_tight` and the five new moves (tug, nose, wear, come_on, shake_wave) fail with the painted body
   in the hero suite (no HERO lane tonight): the painted dog is only an option in the drawer.
4. A gamepad has no hello (A is Grab; the contract names only the paw and E): the owner's call.

## Asked of the TOWN lane (step 9)
0. The dark slab along the viaduct (above, `s9-home-viaduct-above.png`): what is it? If it is a drain or a plinth,
   a lighter colour or a grate pattern; if it is the gap's shadow box, drop it there. Also: the market view at Night
   still faces a dark doorway (the market's middle block): a lamp or a lit window there would do more than my posts.
1. The town still builds slower round a sprinting dog than at step 6 (world-town `run` on the step 9 merge: her block
   whole at frame 9, the 3 by 3 at 21, 8 frames standing in a block not yet whole; step 6: 5, 17, 4; step 8: 15).
   Better than step 8, as step 7. On a phone at 60 frames a second, 9 frames is 0.15 s of a block popping in at a sprint.

## Asked of the SOUND lane (step 9)
1. Still: `test/sound-rules.mjs` reads `$BB_SCRATCH/wav/`, its Godot side writes `/tmp/biscuit-scratch-sound/wav/`.


## Step 8 (brief 77, started 22:31 UTC) — RESUME (keep true)
- MERGED at 22:33 to 22:36, no conflicts, all five branched from 48ff94b8f: dog `biscuit-dec04` 518fc7998
  (fast-forward), story 8ac62998d, cast 624b46dc9 (has the pose fix a14343df2), sound 2ba68b825, town
  bce0993d4 (STILL AT WORK at the take: HOME's shell and join, no picture of it by its lane yet).
- Rules on the merge (04a78debf): room 38/38, story 22/22, cast 17/17, home 3/3, town 28/28, street 15/15,
  sniff 11/11, hero 38/39 (paws_up, the painted body, as step 7), world-town 10/15 (the three sprint
  cases as step 7, her block whole at frame 11; plus two "no script errors" from sfx's deferred hook in a
  place built out of view: MERGE FIX in `scripts/sfx.gd _hook`, 55fe1dc27). sound: its runner reads WAVs
  its Godot side writes to the hard-coded `/tmp/biscuit-scratch-sound/wav/` (run it with that scratch).
- BUILT (game/world/): the drawer in step 8's order (Home, Her lunch, Town, Street, Meet the neighbours,
  Sounds, then Kitchen, Garden, Meet the dog); the page still opens in the Street (`START_PLACE`);
  `lineup.tscn` + `lineup_main.gd` ("Meet the neighbours": the cast's cat, five residents and the scruffy
  dog along a garden lane; each looks at her inside 7 m and answers once inside 2.6 m, again after 6 s
  away; a bark near them gets a second answer; a caption names the nearest by role; real shadows inside
  6 m, the cast's soft blob beyond); `_settle()` (every place opens on its follow camera behind her: the
  portrait drift put back, a kept place swings behind her); `_shade_dogs()` (the dog's shadow: real, the
  story lane's skinned stand-in (default), or a soft blob; the street keeps its own blob); Light: Evening
  cooler (lilac-blue shade, haze and sky, the warm kept to the sun's side, sun 0.62 a little higher), the
  market's six lamps and a bulb over each stall at Night, the town's two other glass colours glow, Home
  takes the lights (no stand-in lamps in Home itself). Page: "Sound on/off" (window.bbMuted, kept).
- THE CUT (22:56 UTC): the lanes kept working, so their heads were taken again before any picture: dog
  ce2dd144a (Give), story a7e7403de, cast 048cf3168, town 2a65bd1f5 (HOME's spots), sound unchanged
  2ba68b825; all clean (a6b16f4f9). Step 8 is THIS cut; anything later is the next build. After the sfx
  merge fix world-town is 12/15 (only the three sprint cases, her block whole at frame 12).
- Rules on the cut (a6b16f4f9): room 42/42, story 22/22, cast 17/17, sound 4/4, home 5/5, town 28/28,
  street 15/15, sniff 11/11, hero 41/43 (paws_up as step 7; camera_tight, the dog lane's new case, on the
  painted body: 22 walk frames over 62 % of the height), world-town 12/15 (her block whole at frame 15).
- RELEASED 23:50 UTC: step 8 = `biscuit-web-dec04` 6b85617a87b843fe5c2e0e77ef420a77a3393373, from
  biscuit-world-dec04 fb4f47eba, DRY green (main 9503f7e77 has dog-dev: an update). Data 2,078,300 B; first
  visit 12.1 MB packed / 41.9 MB not; an update 2.02 MB. DO NOT RELEASE STEP 8 AGAIN.
- Pictures (browser, build four = the release less the stall-pool fix): Street 49 / 49,517 at second one
  (Evening 66 / 56,155, Night 56 / 52,197); Her lunch 57 / 37,444 (its opening look), Night 52 / 52,044;
  line-up 64 / 49,248, the old lady 60 / 53,753, the dog's shadow in one held view real 59 / 55,141,
  stand-in 59 / 47,904, blob 59 / 47,468; Town 71 / 55,947 (after a phone's first second of building),
  market Night 37 / 44,627, Evening 41 / 45,607; HOME 87 / 68,619 at second one, Night 92 / 68,611: OVER
  60,000 (asked of the TOWN lane).
- PHONE-BUILD.txt line one written (23:55; the file before it: `/tmp/biscuit-scratch-world/PHONE-BUILD.before8.txt`).
- DONE 00:31: the release's own pictures (market at Night 37 / 44,627, Sounds, HOME from the green 95 / 68,307,
  along the viaduct 48 / 41,823), the sheet `sheets/world-step8.png` (249 KB, opened), the report
  `week-dec03/reports/77-biscuit-step-eight.md`. My server on 8959 is stopped.
- NEXT SHIFT FIRST: the owner opens step 8 (6b85617a8; the director pins it). Then HOME's budget with the town
  lane (it is 8,300 triangles over); then the Evening's sun a touch warmer (0.72, gold) with a look at the van;
  then take the lanes' heads after 22:56 for step 9.

### The sheet `sheets/world-step8.png` (opened 00:17): what is wrong
- Her lunch at second one is the story's opening look (now a rich room: pink wallpaper, the check cloth,
  sausages, the old lady), not the dog from behind: that opening is the story lane's.
- WORST of the build (on purpose, the corner at Night some seconds after the opening look): the chase
  camera's five-second portrait drifted round to her face ACROSS the cat's wall; she is hidden behind it
  with the cat lying in front (asked of the DOG lane).
- The market at Night (release): the streak is gone, but from its named view it is still mostly flat blue;
  the stall bulbs and the market's lamps I lit are out of this frame (the view faces the blank door).
- Evening: no longer one muddy orange-brown and the van no longer burns white, the dog is warm against
  cool, but it now reads more like an overcast dusk than a golden evening (the sun at 0.62 is weak; try
  0.72 with a warmer gold while keeping the lilac shade, and LOOK at the van).
- The Town at second one: the terraces, people and colour on the right; the left half is still bare grey
  road and a green bank. HOME: the gate and the dark brick posts fill the left third; white shrub balls
  read as snow; over budget.
- Meet the neighbours: the residents are small at the chase camera's distance and their faces do not read;
  the old lady's pat ended before the held picture.
- The Street at second one is from behind, but the back of her head reads as a face (asked of the DOG lane).

### The budget table, step 8 (browser, the engine's own counters, draw calls / triangles, cast present)
The page here draws about one frame a second and lives two to three minutes, so the four-way sweep (`budgetA`,
`budgetB`) finished only the Street and HOME; the other "busiest" cells are the busiest views I shot.

| Place | Second one, Midday | Busiest seen, Midday | Second one, Night | Busiest seen, Night |
|---|---|---|---|---|
| Street | 49 / 49,517 | 50 / 50,617 (sweep); Evening 66 / 56,155 | 62 / 51,863 | 56 / 52,197 |
| Her lunch | 57 / 37,444 (the opening look) | (story lane, its branch: the yard 81 / 55,500) | 52 / 52,044 | |
| Town | 71 / 55,947 (after a phone's first second of building) | | market 37 / 44,627 | Evening market 41 / 45,607 |
| HOME | **86 / 68,615 and 87 / 68,619: OVER** | **from the green 95 / 68,307: OVER**; along the viaduct 48 / 41,823 | **92 / 68,611: OVER** | |
| Meet the neighbours | 64 / 49,248 | 63 / 53,829 (beside the old lady); her real shadow 59 / 55,141 | (its own light) | |
| Kitchen, Garden, Meet the dog | not measured at step 8 (unchanged but for the dog's shadow stand-in, which only takes away) | | | |
| Sounds | a 2D board, no 3D | | | |

Worst line: HOME from the green, 95 draw calls / 68,307 triangles (68,619 at her gate, 92 / 68,611 at Night):
over 60,000. Everything
else measured is under 150 and 60,000; the highest is the Street at Evening, 66 / 56,155.

### The dog's shadow (measured in one held view in the line-up, cast present)
Real: 59 / 55,141. The story lane's stand-in on her own bones: 59 / 47,904 (452 triangles instead of 7,689).
A round blob: 59 / 47,468. The stand-in looks the same as the real one from the chase camera (long shadow,
legs and tail); the blob loses her shape and costs only 436 fewer. Chosen: the stand-in, in every place
that had her real shadow (the line-up, the Kitchen, the Garden; the corner already had it; the Street, the
Town and HOME keep their own blob). Bought: about 7,200 triangles a view wherever she is in sight.

## Asked of the TOWN lane (step 8)
1. HOME is over budget: 87 draw calls / 68,619 triangles at second one (at her gate, looking east to the
   arches), 92 / 68,611 at Night (browser, engine counters, build four). The rule is 60,000 in any view.
   It is in step 8's drawer anyway (it is the best second one in the game) and said in the release line.
2. The town builds slower still round a sprinting dog: world-town `run`, her block whole at frame 15 (step 7:
   9 to 10; my limit 6), 3 by 3 at 26 (15), 14 frames standing in a block not yet whole (5).
3. HOME's second one: the gate and the dark brick posts fill the left third; the white shrub balls on the
   front walls read as snow.

## Asked of the DOG lane (step 8)
1. From behind, a gold spot on the back of her head with the blue collar ring reads as a FACE at the chase
   camera's distance: the director read the Street's second one as "turned to the lens" when the camera
   was behind her (`s8-street-t01.png` zoomed: tail, back of the head, no eyes).
2. The portrait drift (five still seconds) takes the camera across walls: in Her lunch it went over the
   cat's wall and she was hidden behind it with the cat in front. Not through a wall, please.
3. `camera_tight` fails with the painted body in the hero suite (22 walk frames over 62 % of the height).

## Asked of the SOUND lane (step 8)
1. `test/sound-rules.mjs` reads WAVs from `$BB_SCRATCH/wav/` but `sound/test/*.gd` writes them to the fixed
   `/tmp/biscuit-scratch-sound/wav/`: on any other scratch the runner dies (ENOENT). Read the path from the
   command line or the environment.
2. `scripts/sfx.gd _hook` ran while its place was out of the tree (the phone build makes every place once
   and takes it straight out): engine errors `!is_inside_tree()` from `dog_sound.ground_under`. Merge fix in
   place (hook on the next `tree_entered`); keep it or do better.

## Asked of the DOG lane (evening, from the director's step 6 look)
1. **The varnish.** The body of shapes' material has `rim = 0.12`, `rim_tint = 0.5` at roughness 0.9: when
   the camera looks INTO the sun (the town's shops and homes shots of step 6) the rim lights her whole
   silhouette and she reads glossy, like a varnished wooden toy, while her face is in the dark. The world
   lane now gives her a light of her own (`game/world/world_light.gd`, `DogLight`: no shadow, no shine,
   reaches only render layer 19, which the world puts on every dog mesh) that comes up as the camera
   turns toward the sun, so her front is lit in every place. The shine itself is yours: a smaller rim
   (0.04 to 0.06) would stop the varnish at the source. Please keep layer 19 free.

## Asked of the TOWN lane (evening)
1. **The haze.** The town's fog `fog_light_color` (0.78, 0.84, 0.9) bleaches the far houses toward white
   (STEP6-LOOK 2). The world lane sets it, from outside and only while the Town is in view, to
   (0.6, 0.71, 0.86) with the sky dome's horizon at (0.72, 0.81, 0.91): far things go toward the sky's
   blue and keep their colour. The fix belongs in `town_main.gd _env()`; until then it rides in the world.
2. **Lamps.** The town has no street lamps. At Night the world lane stands its own (a post at every block
   corner and mid-side, a pool of light under each): stand-ins for the look proof. Real lamps in the blocks
   (posts with a lamp-coloured pane, `C_LAMP`) would glow by themselves at night (see "The four lights").
3. Keep window glass `C_GLASS` (0.26, 0.36, 0.48) and lamp panes `C_LAMP` (1.0, 0.93, 0.66): the night
   shader lights exactly those vertex colours. A new glass colour stays dark at night.
4. **The town builds slower round a sprinting dog than at step 6** (my `world-town-rules.mjs run`, natively,
   the 5 by 5 sprint corner to corner at the normal 3 ms budget, the box at load 7.5, 20:14 UTC):
   step 6 town: her block whole at frame 5, the 3 by 3 at 17, 4 frames standing in a block not yet whole;
   the evening town (73e03d4d1), sectioned: 9, 19, 12; open (`sections=0`): 9, 23, 8. The limits I set at
   step 5 are 6, 15, 5, so the case fails at step 7 (said in the release line). On a phone that is a block
   seen popping in at a sprint. Your own suite passes (27/27); please look at what in the evening blocks
   costs the stream (the critters? the fine details? the line's 40 m meshes?).
5. The market at night has no lamp in sight (the world lane's stand-in lamps stand at block corners): a
   lamp or a string of lights over the stalls is what the square wants. The named view "market" still
   faces the blank beige door with the clock tower out of frame (STEP6-LOOK 3).

## Asked of the STORY lane (evening)
1. The night's lamp pool in the corner is placed at your lamp's head (-3.5, 4.0, 3.75) by number; if the
   lamp moves, say so. Your windows use the street's `C_GLASS`, so they glow at night.

## Shared changes (made by this lane)
- `game/web_shell/shell.html` (the page shell, owned by this lane): `noindex`; a loading line in
  megabytes; "best on its side" hint when upright; the service worker registered after the game starts.
- `web/privacy.html`: `noindex`, "In development", what the browser keeps (the game's files), an
  "Open source" section; the release fills the engine's licences in at `<!--@LICENCES@-->`.
- `web/manifest.webmanifest`: `"id": "./"` (was the old folder name).
- New: `tools/release-web.sh`, `test/world-serve.py`, `test/world-load.mjs`.
- Step 5 (afternoon): `game/street/street_ui.gd` `_draw_goals`, the paw prints moved from the top
  middle to the top right, left of any button in the top band (one block; `game/street/` is the TOWN
  lane's this afternoon, so a step 6 conflict there is mine to take). New: `test/world-town.mjs`,
  `test/world-town-rules.mjs`. The page shell's drawer rewritten (this lane's file).

## Step 5 (released 14:07 UTC, `biscuit-web-dec04` 8a2d2f287, from biscuit-world-dec04 b217f75f0)
- Merged `biscuit-town-dec04` 794761c7e (only new files: `game/town/`, two tests, NOTES-town). Clean.
- **Town** is a place in the drawer (Street, Town, Kitchen, Garden, Meet the dog; still opens in the
  Street). It is the only place NOT built under the loading screen (`"prebuild": false` in PLACES):
  choosing it builds the town's base (ground, roads, edges, tower) in that one frame, then the blocks
  stream round the dog as it runs, as on its own. Headless entry 0.4 to 0.6 s; browser here 1.5 to 2.8 s.
  The town keeps no clock and answers no `state`, so `world_main.gd` answers `state` for it (town
  seconds, dog, controls, camera, the route's corner) and `town_at` (put the dog down and let go).
  Both dogs run in it: headless tours into the town with Blocks and with Painted, no script errors.
  **The painted dog in the town was not run in the browser** (not shot, no numbers).
- **The stall, found:** it was NOT a material being compiled. The street's shape baker (`StreetGeo._prim`,
  a static cache) asks the renderer for a shape's points back (`PrimitiveMesh.get_mesh_arrays()`) the
  first time each shape is used, and reading back from the GPU makes the page wait until the GPU has
  finished all it was given: in software that is a whole frame (1 to 2.5 s); on a phone, one GPU frame.
  The street fills 30 shapes at start; the town needs 15 more (tapered trunks, posts, the bandstand;
  10 in its base, 5 in the park's and others' blocks). **The warm-up** (`_warm_up` + `_warm_shapes`,
  first frame, under the loading screen): one sub-pixel triangle with each of the town's four material
  kinds in front of the lens for three frames, and a dry run of every block's pieces at every level into
  a holder never put in the scene (no colliders), so only the shape cache stays; plus the base's 10
  shapes by name. Cost 102 to 154 ms in the browser here (132 ms headless). `?warm=0` turns it off.
- **The two numbers** (browser, software drawing, 40 s in the town from entry, `world-town.mjs stall`):
  warm-up OFF: longest single build step **1,920 ms** (park shell pieces: 959 and 1,919 ms), entry
  1,912 ms, blocks done in 31 s. Warm-up ON: longest build step **3 ms**, no step over 30 ms, entry
  1,496 ms, blocks done in 18.5 s. The worst frame stays about 3.9 s in both: that is the entry frame
  (software drawing here is about 1 frame a second, so frame times say nothing else).
- **The hitch meter:** in the town the numbers line reads `1 fps · worst 967 ms · 42 draw calls · 20.8k
  triangles`. "worst" is the longest gap between two drawn frames in the last ten seconds, timed by the
  page (requestAnimationFrame), cleared when the page is hidden. The entry frame counts for ten seconds.
- **Drawer:** a strip `20vw` wide (169 px at 844), two columns (one when upright), eight buttons of
  48 px: five places, Blocks dog / Painted dog, Numbers on/off. A pick closes it, so does a touch outside
  it; the pill hides while it is open. At 844 x 390 it ends at y 206, the stick's top is at 208.
- **Paw prints** top right (at 844 x 390 x 485 to 738, left of Sit), off the middle of the picture.
- Rules on the merged tree: room 29/29, hero 30/30, street 15/15, sniff 11/11, town 15/15
  (`test/world-town-rules.mjs`: the 5 by 5 sprint run, the roof climb, the world scene into the town
  three times with each dog).
- Browser by real touch (`world-town.mjs look` then `run`): the drawer opens by touch, Town by touch, the
  drawer closed on the pick; second one in the town 61 draw calls / 31,854 triangles (51 / 25,570 on the
  next run); a thumb with Run on along the north road **55.4 m** (my time guard stopped it short of 60;
  the page here draws about 1 frame a second), at most 71 draw calls / 38,922 triangles on the way, no
  build step over 15 ms, no console errors.
- What is wrong in the pictures (sheet `sheets/world-step5.png`): the run ended on the verge against
  the north hedge, a flat green wall filling two thirds of the frame (the hedge reads as a slab; and my
  steering let the dog drift onto the verge); the dog is a fifth of the height in the town too; the
  first view is mostly empty grey road under a pale sky; the paw prints' dark box sits over the trees.

## The phone build (release branch `biscuit-web-dec04`, folder `satellites/dog-dev/`)
`tools/release-web.sh` builds the export (`tools/build-web.sh`), lays out the served files, commits
exactly that folder on `biscuit-web-dec04` (worktree `/tmp/lw-biscuit-web`, only that folder checked
out) and runs the site's wrapper with `DRY=1` against a pin in `$BB_SCRATCH/pins/`. It never pushes
and never runs the wrapper without `DRY=1`. `--stage` builds and lays out only.

Served files: `index.html`, `sw.js`, `index.pck` (change with the game); `index.wasm`, `index.js`,
`index.audio.worklet.js`, `index.audio.position.worklet.js` (the engine: byte for byte the same in
every build); `privacy.html`, `manifest.webmanifest`, `icon.svg`. `index.png` (the engine's boot
splash) is not used by our page and is left out.

### Addresses blanked in the engine's script (the wrapper refuses any absolute address)
The scheme `https://` is dropped (the words stay) from exactly three addresses, each inside a
comment, so nothing can ever ask for them; any other address in a later engine stops the release:
- `index.js`: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises`, in the
  engine's doc comment for its start-up API.
- `index.audio.worklet.js`, `index.audio.position.worklet.js`: `https://godotengine.org`, in the
  licence header comment ("This file is part of GODOT ENGINE"). The copyright and permission
  notice in the same header are kept whole.

### Wrong types from the host
Served locally by `test/world-serve.py` with `.wasm` as `text/plain` and `.pck` as
`application/octet-stream`: the game loads (first frame 17.0 s with the network slowed to about
40 Mbit/s, no console errors). The engine itself re-wraps the `.wasm` as `application/wasm`
before compiling (`index.js`, "new Response(... 'content-type', 'application/wasm')"), and reads
the `.pck` as bytes, so no type from the host matters. A patch of my own for this was written,
proved unnecessary by a probe, and removed.

### Service worker
Two caches: `dog-dev-engine-<engine version>-<engine bytes hash>` (cache first, kept across
updates) and `dog-dev-<game version>-<build hash>` (`SHELL_VERSION`; page, data, privacy,
manifest, icon; network first so a new build shows at once, the copy when offline). Registered
only after the game has started, so a first visit never downloads the engine twice. Proved: a
reload took the engine and the data from the service worker; first frame 3.0 s instead of 17.

### Licences
`release-web.sh` asks the engine itself (`Engine.get_license_text()`, `get_copyright_info()`,
`get_license_info()`, headless) and puts the texts at the end of `privacy.html`, linked from its
"Open source" section. They live there, not in a file of their own, because privacy.html is the
one served page the wrapper lets hold plain text addresses, and the licence texts hold some.

## Places in one build (game/world/)
`world/world.tscn` is the phone build's start scene (`release-web.sh` exports with
`BB_SCENE=res://world/world.tscn`; the project's main scene is unchanged). `world_main.gd` builds
every place once before the first frame (each put into the tree and taken out in the same moment,
so no two places ever share a physics step), then puts the start place in as the current scene and
stays beside it at the root. Changing place takes the old one out of the tree (kept, not freed),
puts the other in, makes its camera current and calls its `_bridge()` so the bridge answers for the
place in view. Start place: the first of Street, Kitchen, Garden in the build; `?place=garden` on
the page picks another. Bridge: `world` (places, current, build and change times), `world_go`.

Measured (browser, software drawing, loaded box): building Kitchen 0.5 to 0.8 s and Garden 1.1
to 2.2 s at start (under "Starting the game"); every change after that 4 to 12 ms. Headless: 1 to
3 ms. The first build of a place on its own took up to 1.9 s here, so building at start is what
keeps a change under a second.

## The drawer and the numbers (page shell)
A touch on "In development" (a 48 px button) opens a small panel: Places (one button each, the
current one lit), any choices the game lists (`choices` in `world`), Numbers on/off, Close. The
numbers sit under the line, on by default: frames a second, draw calls and triangles this frame,
from `Bridge.perf()` (the engine's own counters), read twice a second.

## Proof (real touch, 844 x 390, build of 08:12 with Kitchen + Garden)
`test/world-play.mjs`: second one in the start place, a thumb from second 2.5 moved the dog 2.16 m
by second ten, the drawer opened by touch, Garden entered by touch in 11.7 ms and the thumb moved
that dog 4.15 m, Sniff held by touch (the view went into the eyes), back to the Kitchen in 4.3 ms
with the dog where it was left, no console errors. ALL PASSED.
`test/play.mjs sausages 844x390 10` with `BB_URL='http://127.0.0.1:8959/?place=kitchen&x='` (the
ROOM lane's own route, inside the world build): the sausages carried home by touch, game 22.5 s,
no "Hey".

## Merges
- SNIFF (`biscuit-sniff-dec04` 2e4c640b4) at 08:03, after its report: clean.
- STREET (`biscuit-street-dec04` 6504d7b8f) at 08:57, after its report (08:48): two one-line
  conflicts in shared files, `test/harness.mjs` (took the street's `BB_PORT` line) and
  `tools/build-web.sh` (a comment). Rule tests after it: room 22/22, street 15/15, sniff 11/11.
- Step 3 plan (09:45): `biscuit-dec04` (the dog) and `biscuit-hero-dec04` (the painted dog); the
  page shell conflicts are taken from this lane (the dog lane's change there was a darker pill
  behind "In development": kept, same numbers). A trial merge of the dog lane at 09:16 passed room
  29/29 and sniff 11/11 but the street's `ball` case failed: the new dog scrabbles before a sprint
  from a stand, so the case's 40-frame sprint (0.67 s) never reaches the ball (kicked 0.02 m).
  With 90 frames it kicks it 7.84 m. The fix is that one number in the test, a merge fix, said here.

## Step 3 (released 10:00 UTC, `biscuit-web-dec04` 020ea2f02)
- Merged `biscuit-dec04` and `biscuit-hero-dec04` at 09:36 and again at the 09:45 cut (dog
  cd1c6da72, hero 2f28be8c1; the cut added notes and test files only, no game code). Conflicts:
  the page shell (taken from this lane, the dog lane's darker pill kept), `test/harness.mjs` (the
  `BB_PORT` line). Merge fix: the street's `ball` case sprints 90 frames, not 40 (the new scrabble).
- Rule tests on the merged tree: room 29/29, hero 30/30, street 15/15, sniff 11/11.
- Drawer: Places Street, Kitchen, Garden, Meet the dog; Dog: Blocks / Painted.
- Files (release 020ea2f02): index.wasm 39,514,754 (gzip 10,054,758), index.js 279,807 (68,465),
  audio worklets 7,290 and 2,965, index.pck 1,366,868 (1,335,330), index.html, sw.js 3,110,
  privacy.html 101,005 (30,255), manifest 554, icon 446. First visit 11.5 MB if the host packs,
  41.2 MB if not; an update (page, sw.js, data) 1.34 MB.
- Browser by real touch on this game content: second one in the street (87 draw calls, 42,922
  triangles), second ten moved 4.63 m, drawer opened (part `tour`). Part `places` (10:02, ALL
  PASSED): Kitchen by touch in 2.3 ms (179 / 44,630), thumb moved the dog 1.34 m; Garden in 6.6 ms
  (94 / 24,426), moved 3.68 m; Sniff held by touch (76 / 21,194); back to the street in 1.9 ms with
  the dog where it was left; no script errors. Part `dog` (Painted by touch, the painted dog moved
  3.68 m in the street, Meet the dog by touch in 7.6 ms) passed on a trial merge at 09:34.
  On the final build the `dog` part was NOT run: it queued 7 minutes for the browser lock and gave
  up at 10:12. Headless on the final tree, the painted dog worn through Street, Kitchen, Meet the
  dog and Garden: no script errors (`check.sh 420 res://world/world.tscn -- --dog=painted --tour=...`).
- Sheet: `/home/codespace/lw-drafts/drops-dec04/biscuit/sheets/world-phone-build.png`.
- Release 020ea2f02 was built from biscuit-world-dec04 2687c1ab9 (the commits after it are notes).

## Start here (a fresh builder)
```
S=satellites/biscuit-bandit; export BB_SCRATCH=/tmp/biscuit-scratch-world BISCUIT_SCRATCH=/tmp/biscuit-scratch-world
$S/tools/release-web.sh --stage            # build + lay out satellites/dog-dev in scratch (no commit)
$S/tools/release-web.sh                    # the same, commit on biscuit-web-dec04, wrapper DRY=1 proof
python3 -I $S/test/world-serve.py 8959 $BB_SCRATCH/release/dog-dev &   # OUTSIDE the lock, pid saved
BB_URL=http://127.0.0.1:8959/ flock /tmp/batch-browser.lock timeout 220 node $S/test/world-play.mjs '' tour   # then places, dog
BB_URL=http://127.0.0.1:8959/ flock /tmp/batch-browser.lock timeout 220 node $S/test/world-load.mjs
node $S/test/world-town-rules.mjs          # the town's rules, headless (after tools/check.sh 1 res://world/world.tscn)
BB_URL=http://127.0.0.1:8959/ flock -w 600 /tmp/batch-browser.lock timeout 200 node $S/test/world-town.mjs look   # then: run; stall warm=0; stall
BB_URL=http://127.0.0.1:8959/ flock -w 600 /tmp/batch-browser.lock timeout 200 node $S/test/world-step6.mjs street   # then: town (corners settle with town_budget)
# evening, 4 Dec: the page here lives about two minutes and draws a light in about 50 s: two or three jobs a run
BB_URL=http://127.0.0.1:8959/ flock -w 600 /tmp/batch-browser.lock timeout 200 node $S/test/world-light.mjs street:night,street:evening   # close:<l> backlane costs reallamps market:<l> shopsall
BB_URL=http://127.0.0.1:8959/ flock -w 600 /tmp/batch-browser.lock timeout 200 node $S/test/world-step7.mjs street   # then: corner, town
COLS=4 python3 $S/test/world-sheet.py out.png a.png "label" b.png "label" ...   # four across ("-" leaves a cell empty)
```
The suites on a merge, one after another (about five minutes): the script `suites.sh` in this lane's scratch runs
`rules hero-rules street-rules snout-rules town-rules story-rules world-town-rules` after `tools/check.sh 1
res://world/world.tscn`. The painted dog's model is not in git: copy `game/hero/assets/` into any second
worktree before its hero suite, or every hero case fails for want of a body.

## Step 2 proof (real touch, 844 x 390, release b3543b888)
`test/world-play.mjs`: second one in the Street (112 draw calls, 46,202 triangles); a thumb from
second 2.5 moved the dog 4.00 m by second ten; drawer by touch; Kitchen in 2.8 ms (249 / 51,886),
the thumb moved that dog 1.96 m; Garden in 12.9 ms (144 / 30,986), moved 4.15 m; Sniff held by
touch, into the eyes (126 / 27,754). Then the headless page closed itself (the box's known fault,
also in the street lane's notes) before the last check (back to the street). Builds at start: street
571 ms, kitchen 1,075 ms, garden 711 ms (browser, software drawing).

## The host (read from the site's .htaccess on main, not changed)
It packs (gzip) html, css, js, json, svg, manifest. NOT `.wasm` and NOT `.pck`: unless the host's
own defaults pack them, the first visit is about 40 MB, not 10. One line each in that file
(`AddType application/wasm .wasm` and `AddOutputFilterByType DEFLATE application/wasm
application/octet-stream`) would make it about 10. That file is the whole site's: the owner's call.
`.pck` has no cache rule (host default); the service worker asks every time, so an update is never
mixed with old data. `sw.js` is `no-store` there: an update is seen at the next visit.

## Between step 5 and step 6 (14:10 to 14:40)
- **Meet the dog as it opens** (picture opened): at step 4's 1.1 m the face filled the top right corner
  and the frame cut the ears and the top of the head off. My number: `show.gd` `dist` 1.1 to 1.5. Now
  the whole dog stands in frame, the head about a third of the screen's height, the face (eyes to chin)
  about a fifth; the ear tip nearly touches the top edge; the dog sits right of centre; the fur reads
  shredded close up (HERO lane's model). 4 draw calls, 20,576 triangles. Not in a release yet (step 6).
- **The garden through the dog's eyes** (opened): at step 4's grey (x1.15) the lawn, the fence and the
  bed were all dark grey; only the flower heads read. My number: the grey x1.5 (`garden_world.gd`
  shader and `garden_main.gd` `_apply_desat`). Now the lawn is a light grey-green floor, the fence a
  mid-grey wall of planks, the flower heads pale discs on a dark bed: told apart. Still wrong: the house
  wall at the back right stays near black, the cyan smell ribbon runs under the Sniff button. 76 draw
  calls, 21,194 triangles. Sniff rules 11/11 after it.
- **Painted dog in the town** (browser): second one 61 draw calls / 35,906 triangles, the thumb moved it
  3.70 m with at most 64 / 40,616; no console errors. It wears its own shadow and the town's round one.
  In the street the painted dog reaches 89 / 58,090 (close to the 60k line).
- Painted chosen by touch from the new drawer, then Meet the dog by touch: passed (`world-play.mjs dog`).
- The box ran at load 8 to 9.5 this hour: the headless page closed itself twice mid-run; a first frame
  took 11 to 21 s.

## Step 7 (released 20:52 UTC, `biscuit-web-dec04` 0f886d481, from biscuit-world-dec04 155692dc5)
- At the 20:45 cut: merged `biscuit-dec04` 093de8d38 (the dog: a round ginger tail, feathered thighs,
  shorter legs, one smooth body, the four verbs), `biscuit-town-dec04` eab8d0dff (two sections, two
  funnels through the viaduct) and `biscuit-story-dec04` 860e71933 (the old lady's corner, "Her lunch").
  One conflict, the paw prints (below), fixed by script. Nothing left out.
- Rules on the merged tree: room 38/38, hero 38/39 (`paws_up`, the painted body), street 15/15, sniff
  11/11, town 27/27, story 20/20, world-town 12/15 (the three `run` cases; asked of the TOWN lane, 4).
- In the drawer: Street, Town, Her lunch, Kitchen, Garden, Meet the dog; Light (four); Dog (two); Numbers.
- Sizes: data file 1,738,788 B; first visit 11.8 MB packed / 41.6 MB not; an update 1.70 MB. DRY green.
- The deploy wrapper read main at 7858cff5c (step 5's deploy): step 6 is not on it as this box sees main; step 7 is an update.

- Browser on the release (`test/world-step7.mjs street|corner|town`, 20:51 to 21:06, engine counters):
  the Street at second one 49 / 49,517; "Her lunch" chosen by TOUCH from the drawer, entered in 7.5 ms,
  47 / 32,704 (that run's two minutes ran out before its picture); Her lunch opened directly: second one
  47 / 32,704, at Night 46 / 52,639; the Town at second one 26 / 31,137; the arches funnel's north mouth
  21 / 39,261; the gap's mouth 33 / 38,201, at Night 27 / 33,263. "worst N ms" on the line in all three;
  no console errors (the street's known deferred-shadow error when the game starts elsewhere is filtered,
  it is not this step's). ALL PASSED in the corner and town parts.
- Sheet `sheets/world-step7.png` (146 KB), opened. What is wrong:
  - the Street at second one: she is NOT seen from behind; she has turned three-quarters to the lens;
  - Her lunch at second one (the story lane's opening look through her window): her room is washed out,
    cream on white, she is a pale grey figure, and the dog is not in the frame. Second one there is
    readable but not inviting;
  - Her lunch at Night: the lit windows across the road and the cat on its wall read well, but the dog
    sits bottom right under the Run and Grab buttons;
  - the Town at second one is dull: an empty pale road, a flat green verge, a white sky (said plainly,
    as STEP6-LOOK 3 asked); the viaduct is far off;
  - the arches funnel's mouth reads as a dark door in a brick wall more than a way through;
  - the gap at Night: the dog is warm and clear in a blue lane, but the gap itself is not in the frame.

### Before the take
- Trial merges at 18:55 and 20:05 (not committed): no conflict at 18:55; at 20:05 ONE, in
  `game/street/street_ui.gd _draw_goals`: the TOWN lane took the dark bar away from behind the paw prints
  (a soft shadow under each paw) and put them back at the top middle; the WORLD lane had moved them top
  right at step 5 (clear of people's heads, left of Sit). Merge fix: my place, their look
  (`/tmp/biscuit-scratch-world/resolve-street-ui.py`, applied by the take script).
- Trial suites (20:05 heads dog b2fc5c1a4, town 73e03d4d1, story 860e71933): room 38/38, hero 38/39,
  street 15/15, sniff 11/11, town 27/27, story 20/20, world-town 12/15.
  - hero `paws_up`: the painted body does not show paws up (the dog lane wrote this as asked of the HERO
    lane; the brain does the take, the painted dog simply stands). Not a merge fault.
  - world-town `run` (3 cases): the town builds slower round a sprinting dog (asked of the TOWN lane, 4).
  - My first trial's hero 33/39 was my mistake: the painted dog's model is not in git and was not copied
    into the trial worktree (no body worn).
- The corner is the place "Her lunch" (PLACES, built under the loading screen like the others; the
  story lane's line, with my label). The Light pick works there (36 windows, one lamp, the moon).
- "worst N ms" is on the numbers line in every place now (was the town only).

## The four lights (evening, a LOOK proof; `game/world/world_light.gd`, `test/world-light.mjs`)
The drawer's "Light" pick: Morning, Midday, Evening, Night (buttons "Morning light" ...). **Midday is the
places' own light, untouched, and the default**; no clock runs, nobody keeps a routine. It works in the
Street, the Town and the story's corner; the Kitchen, the Garden and Meet the dog keep their own light.
`?light=night` on the page opens in that light; `?lamps=real` and `?doglight=0` are for measuring.
- **How it is put on (no other lane's file edited):** each place's own sun, environment and sky dome are
  found, their values kept, changed, and put back on the next pick or change of place. The sky is a NEW
  dome made on the CPU (24 x 12, both windings, one draw call) coloured horizon to zenith with a glow on
  the sun's side: reading the place's dome back cost 2 to 3 s a pick here (the GPU read-back stall of the
  town's warm-up); now a pick costs 4 to 40 ms. The three new materials (night windows, moon, lamp glow)
  are drawn once, sub-pixel, under the loading screen with the town's warm-up.
- **The stand-ins chosen** (cheapest that looks right):
  - windows glow by their own colour: the places' one shared vertex-colour material is swapped, while
    Evening or Night is on, for a shader that lights any pixel whose vertex colour is window glass
    (`C_GLASS`) or a lamp pane (`C_LAMP`) from inside: **0 draw calls**; the town's streamed blocks are
    dressed as they arrive (`node_added`);
  - lamps: a soft pool on the ground, a bulb and a faint see-through cone, all in ONE additive mesh a row
    of blocks (the street: 6 lamps, one mesh; the town: a post at every block corner and mid-side, 150,
    one mesh of posts and one of glow a row, drawn to 120 m): **+1 to +2 draw calls, about 2k triangles**;
  - the moon and 90 stars: one unshaded mesh riding with the dome: **+1 draw call**;
  - the sun and the sky: a tint, an angle and a dome: **0**;
  - the dog's own light (all four lights, and the step 6 fix): **0 measured** (51 / 50,313 at midday with
    and without it; 54 and 53 at night).
- **Real lamps, measured:** six OmniLight3D at the street's lamp heads at Night, no shadow. At energy 2.2,
  range 7.5: 54 draw calls / 50,533 triangles, the same as the painted pools (54 / 50,821), and too faint
  to see on the ground (`light-street-night-real.png`; I first wrote "no light drawn": wrong). At energy 22,
  range 15 (21:10): 56 / 51,945 against the pools' 55 / 52,065, and the whole street washed warm pink
  (`light-street-night-real-x10.png`). So in this renderer an omni light with no shadow adds **no draw
  call**: it is lit in the same pass. Its cost is per pixel, on the phone's graphics chip, which these
  counters cannot show; only the owner's phone can. The painted pools stay tonight's answer (a pool with
  an edge, a known cost); real lamps tuned between the two (energy about 5, range about 6) are worth one
  look on his phone.
- **Numbers (draw calls / triangles), browser, the engine's own counters, 4 Dec 19:00 to 20:04:**

  | View | Morning | Midday | Evening | Night |
  |---|---|---|---|---|
  | Street, opening view (same view: dog put back, postman held) | 54 / 52,625 | 51 / 50,313 | 66 / 54,735 | 56 / 50,725 |
  | The dog close (held portrait) | 48 / 43,915 | 34 / 33,357 | 35 / 34,425 | 34 / 31,133 |
  | Town market (the town lane's named view) | 30 / 47,565 | 30 / 47,565 | 30 / 47,565 | 35 / 48,489 |
  | Town shops, the busiest corner (one settled view) | 42 / 56,105 | (24 / 35,395, the camera had turned; step 6: 41 / 54,125) | 46 / 56,157 | 45 / 55,485 |
  | Night, the back lane (alley), facing away from every lamp | | | | 24 / 30,851 |
  | Night, 6 real omni lamps instead of the pools (2.2 / 7.5; and x10) | | | | 54 / 50,533; 56 / 51,945 |

  Highest of all: 66 draw calls, 56,157 triangles. Under 150 and 60,000 everywhere. A first try with
  evening lamps and the town's lamps in long row meshes reached 58,567 in the market: cut (no lamps in
  the evening; the town's lamps at block corners only, a small mesh a block drawn to 70 m).
- **Sheet** `lw-drafts/drops-dec04/biscuit/sheets/four-lights.png` (255 KB), opened. What is wrong:
  - the back lane at night (the worst on purpose) is readable and the dog is clear, but it is a flat blue
    box with nothing warm in it but her: no lamp, no window, no reason to go down it at night;
  - the market view faces the blank beige door in every light (STEP6-LOOK 3; the town lane's view), and
    the market at night has no lamp in sight (my lamps stand at block corners): a dull blue square;
    the market's evening barely differs from its morning;
  - the van's side panel glares white in the evening (a big white surface square to the low sun);
  - the night pools in these pictures are the first, whitish ones and the cone reads as a searchlight
    wedge: both changed after (deeper orange pool, cone alpha 0.13 to 0.07), shot again in step 7;
  - the morning's far end is a pale glare, nearly the town's old white haze (the mist was thinned once);
  - the dog's light makes her a touch orange at night (wanted: she is the warm thing in a blue picture).
  - after the sheet's first version (21:11, the last row): the warmer pools are still FAINT at the chase
    camera's distance (a slight warm tint round the post, not a pool a child would run to); real lamps
    at ten times flood the whole street. Somewhere between is the night to show him. The back lane was
    shot before its wall lamp (added 20:08, in step 7, not shot again).
  - AFTER step 7 (21:13 to 21:25, on this branch, for the next build): the pools brighter and tighter
    (radius 1.5 / 3.6 m, a strong warm heart): a clear warm pool round the post and on the wall top; the
    back lane's wall lamp at half strength (at full, its pool and cone washed the narrow lane nearly
    white). Street at Night 56 / 52,197; the back lane at Night 25 / 32,375. Step 7 keeps the fainter pools.
- **Which would I walk a dog in?** Evening first (gold light, long shadows, a peach sky), **Night second**
  (the high street with every shop window lit is the most inviting picture on the sheet), Morning third,
  Midday last.

## Step 6 (released 16:31 UTC, `biscuit-web-dec04` 24b4bd55e, from biscuit-world-dec04 23b0a1f03)
- At the 16:15 cut: merged `biscuit-dec04` b7227ede6 (the dog lane: the dog to hug, a closer camera,
  lighter buttons) and `biscuit-town-dec04` 46f772d38 (the town lane: colour, mischief and people in
  every near block). No conflicts, no merge fixes (both lanes had fixed the two cases the 14:36 trial
  found). Nothing left out.
- Rules on the merged tree: room 34/34, hero 35/35, street 15/15, sniff 11/11, town 21/21 (the town
  lane's `test/town-rules.mjs`), world-town 15/15.
- Browser by touch (`world-step6.mjs`), engine counters of the drawn frame: street second one 49 draw
  calls / 48,097 triangles; the dog close 44 / 38,765; town second one 34 / 32,915 (entered in 1.65 s);
  corners with the build budget raised for the picture: shops 41 / 54,125 (the busiest), homes 37 /
  44,741, market 30 / 46,701, harbour 12 / 27,505. No view over 150 or 60,000. No console errors.
  Draw calls fell by half since step 5 (the dog lane's lighter buttons, the town's merged world mesh).
- Sizes: data file 1,495,384 B; first visit 11.6 MB packed / 41.3 MB not; an update 1.46 MB.
- The deploy wrapper found `satellites/dog-dev/` already on main (7858cff5c "dog-dev first deploy ...
  from 8a2d2f287"): step 5 was deployed after 14:07, not by this lane. Step 6 would be an update.
- Wrong in the pictures (sheet `sheets/world-step6.png`, opened): a pale blotch on the dog's rump reads
  as a stain from behind (street, town, market); at the shops corner the dog side-on in shade reads as a
  cluster of brown balls; the postman passing in the dog-close shot is cut off at the top of the frame;
  the town's first view is half empty pale road and a flat green verge; the shops street ends in haze
  with a flat dark hedge slab; the numbers pill covers part of a market awning; a scene object shows
  through the paw bar's see-through box.

## Step 6 preparation (14:35 to 14:55)
- A trial merge at 14:36 (heads biscuit-dec04 135d57c0a, biscuit-town-dec04 241375e79), not committed,
  undone: no conflicts (`street_ui.gd` merged by itself, my paw prints and the book at y 64 kept).
  Suites: room 30/30, street 15/15, sniff 11/11, world-town 15/15; hero 30/31 (the dog lane's new
  `dog_share` read `body.tris`, which the painted body has not) and the town lane's own 20/21 (`ball`:
  the new dog's scrabble). Both lanes were told; both fixed it on their branches (dog 46da76184, town
  bd351a9cd).
- `test/world-step6.mjs street|town`: second one in the Street, the dog close (nobody touches; the
  camera comes round to the face after a few still seconds), Town by touch, second one at the normal
  budget, then the town's named corners with the build budget raised (`town_budget`, pictures only).
  Tried on the step 5 build: street 87 / 42,922, dog close 88 / 34,446; town second one 68 / 36,640
  (61 / 31,854 on other runs); corners: shops 82 / 47,778, homes 80 / 43,368, market 72 / 39,790.

## Packing the engine with a .htaccess inside satellites/dog-dev/ (4 Dec, 14:25; looked up, NOT done)
The director decides; the site's root `.htaccess` is not touched and none was added to the release.
- **Cloudflare (in front) packs `application/wasm` itself.** It is on Cloudflare's default list of
  compressed types (developers.cloudflare.com, speed/optimization/content/compression), as are
  text/plain and javascript: a browser that asks for it gets the engine packed (Zstandard on the free
  plan, Brotli on Pro), whatever LiteSpeed does. So the one thing a folder `.htaccess` can usefully
  set is the TYPE the host gives the engine file.
- **LiteSpeed's own packing is set for the whole server** (its WebAdmin "Compressible Types"); a
  LiteSpeed staff answer on their forum says Apache's `AddOutputFilterByType` is not supported in
  `.htaccess`. So a DEFLATE line in the folder may do nothing on this host; it is harmless if ignored.
- **The data file does not need packing:** `index.pck` packs from 1,428,224 to 1,391,674 bytes (2.6%);
  it is mostly the painted dog's already-packed picture. Only the engine (39.5 MB, 10.05 MB packed)
  matters.
- The three lines, for `satellites/dog-dev/.htaccess`:
  ```
  AddType application/wasm .wasm
  <IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE application/wasm
  </IfModule>
  ```
  (the last three are one block; the first line is the one that counts behind Cloudflare). Before
  adding anything: on any phone or computer, open the live page once, then the browser's network
  list, `index.wasm`: if `content-encoding` already says `zstd`, `br` or `gzip`, the first visit is
  already about 10 MB and nothing is needed. Not checked from this box: the host answers this box
  with a robot check and then blocks it, so the live site is never asked from here.
- The release tool would need one more file in the served set (and the deploy wrapper's list of
  allowed files may refuse a `.htaccess`): not tried.

## Decisions made alone
- (evening) **Midday in the Town is not exactly step 6's look:** its far haze goes toward the sky's blue
  (STEP6-LOOK 2). Midday in the Street and the corner is exactly the places' own light.
- (evening) **The dog's own light is on in every outdoor place in every light, Midday included**: it is
  strong only when the camera faces the sun, so the Street's usual view barely changes (51 draw calls
  with and without it). It is what makes her the same dog in the Town.
- (evening) Evening has lit windows and no lamps (the brief asks for windows starting to glow; town lamps
  at evening took the market to 58,567 triangles).
- (evening) The Town has no lamps of its own, so at Night the world lane stands 100 stand-in posts at
  block corners; the Street gets one wall lamp of mine over the shop's back door, for the back lane.
- (evening) The Light pick changes only the outdoor places; the drawer says so in one line.
- (evening) `?light=morning|evening|night` on the page opens in that light (pictures, and for the owner).
- Licences inside privacy.html (above), about 100 KB (30 KB packed), read only when opened.
- The loading line counts what the host says it sends (`content-length`), so it reads about
  10 MB on a host that packs and 40 MB on one that does not. Both are the truth.
- Network first for the page and the data (a dev build should always be the newest); cache first
  for the engine.
- Every place is built once under the loading screen (1 to 3 s more there on this box) so that
  every change of place is a few milliseconds. The loading screen stays until the first picture.
- Places are kept when you leave them: coming back finds the food and the dog where they were.
- The Painted dog is worn in the Street and the Kitchen; the Garden keeps the block dog (its sniff
  poses write onto that body's own bones). Meet the dog is the painted dog by itself.
- The painted dog's texture ships as a lossy image (data file 1.2 MB instead of 6.3 MB).
- The numbers sit inside the 48 px "In development" button (as a second line), so the pill is
  48 px tall and clears the street's book button.
