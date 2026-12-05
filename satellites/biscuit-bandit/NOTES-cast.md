# NOTES-cast.md: Biscuit Bandit, the CAST lane (brief 73, 4 Dec 2026 evening)

## RESUME (keep this true after every commit)
- SHIFT 7 (brief 137, from 15:59 UTC 5 Dec, stop by 18:29): far builds, nobody in her lens, not a parade, the old
  lady at night, markers on screen. The dog lane had fast-forwarded onto my head (478985c58): nothing to merge; 75/75.
  16:12 FAR BUILDS READY: CastRig far builds (cast_rig.gd "far builds"): beyond `far_at` metres from the LENS
  (`CastRig.lens_cam`, else the viewport camera, else the dog) a figure wears a cheaper build on the SAME bones and
  material, made once, no shadow (the blob stays); back BUILD_BACK 0.6 m nearer; checked every frame; never inside
  9 m (BUILD_MIN), never while `build_held()` (a person: hello_step or performing; an animal: 5 s after a hello); a
  beat starts on the full build (perform() at under 25 m). People (person.gd `_far_shapes`): 10 m -> 214-240 tris,
  25 m -> 92-100 (was the 800-1,000 `lo` build beyond 8 m from the DOG, gone). Animals beyond 12 m: squirrel 196,
  puppy 172, crow 146, cat 187. Extras: still ONE mesh: all three builds of all eight in one vertex list, each extra's
  build is a choice of index list (`_set_index`), 8 at 20 m = 1,768 tris, all far 752 (was 7,600 always).
  Rules person_lod (rewritten) and far_switch (the lens walks 45 m -> 1 m -> 45 m: nearest change 9.36 m).
  COSTS (TOWN head db55e04eb, scratch only, /tmp/biscuit-scratch-cast/tw): the cast's OWN triangles, headless,
  same walk (seeded) and same views (game/cast/test/cast_home_cost.tscn): green_street 12,792 -> 3,460,
  hopscotch 14,526 -> 4,666 (5,848 at 6 s). Page totals (one sample each; the passers-by walk in and out between
  loads, TOWN saw a view swing 7,600): BEFORE green_street 68 / 47,483, hopscotch 60 / 45,577; AFTER (far builds
  only) 74 / 53,237 and 62 / 46,507. The page sample is NOT a like-for-like comparison: the headless one is.
  16:2x-16:45 items 2, 3, 5 and 4 BUILT (rules 81; full run in rules137e.log):
  (2) cast_rig.gd "out of her lens": a figure at REST within 1 m of the lens, between the lens and the dog, or (a
  person) with chest or face covered while the rest shows (a pillar) steps aside to the open side, DRAWN (`aside`
  moves its meshes, blob and bone_global; owners keep their places), instantly on a camera cut, walks back when its
  owner walks it on; never during a hello or a beat; needs a real camera (never the dog). Extras stopped at a window
  move along the glass. Rule lens_clear; HOME's 36 views headless (cast_home_lens.tscn, TOWN head in scratch):
  evening/midday/night re-run in tmux cast137hc after "covered" was narrowed (logs tw/lens/run2-*.log).
  (3) person.gd: ONE hail at a time (`hail_speaker`; a nearer armed best friend calls, the others wave:
  `hail_quiet`); words only within 8 m of the lens, beyond it the arm + voice "hail_far" (ASK SOUND); bubble.gd
  keeps a card off other cards and heads (a hail's waits its turn, a beat's always shows); own walk phase + own
  stride, and a walker in step with a neighbour within 3 m lengthens the stride; rounds.gather(around, facing,
  roles): arrivals 0.9-1.6 s apart, later ones further out on their own side. Rules one_hail, gather_not_parade,
  best_from_far updated (no words at 12 m).
  (5) friend_marks.gd keep_on_screen: whole inside the frame below the top 12 % (goal strip), clear of 13 % each
  side (buttons), beside the head when there is no room above. Rule marks_on_screen.
  (4) the cast shader at night (rim_all >= 0.3): brightness capped at 0.7 sRGB luma (hue kept; white hair a soft
  grey), no outline light on faces (the speckle). Rule rim_hook extended. Porch faces: ASK WORLD (see report).
  COMMITTED: aa2333af2 (17:07, items 2, 3, 5, 80/80), then item 4 (the night shader, 80/80 at 17:03 on the
  same files). HOME's 36 views headless after "covered" was narrowed: evening, midday, night ALL CLEAR at second one
  (8, 15, 15 figures stepped aside). The cast's own triangles, worst views after: out 7,720 (evening), her_gate 6,014.
  18:26 gather_0 and gather_1 shot too (sheet now 943 KB; the postman's near trouser leg reads white at 3 m: look). STOPPED 18:27, nothing queued.
  18:04 SHEET sheets/cast-far.png composed and OPENED (878 KB; compose: put the shots in one folder with a merged
  cast6-shots.json, see tw/allshots, then `python3 test/cast-sheet-far.py DIR .../sheets/cast-evening-2.png
  .../sheets/cast-far.png tw/sheet-notes.txt`). Got: far_12, far_40, switch a/b/c (s6c: far build at 9.68 m, full
  from 9.38 m: frames a and b look the same at phone size), hail_6 (ONE bubble "There she is!", two wave), gate
  OLD/NEW (nobody in her lens there at second one, so OLD = NEW), the old lady at night OLD/NEW at her door. MISSING:
  far_5, far_20, gather 0-5 (queued in tmux cast137shoot4 at 18:02, log tw/shoot6d.log, shots s6c/shots), hail_12,
  worst_far. SEEN at x5: the night hair is greyer (p98 255 -> 220) but still a pale cap, and her face is STILL
  mottled (glasses, brows, the stand-in lamp behind): item 4 PARTLY. NEXT (a later shift): the night face speckle
  (look at the glasses' rims and the brows under a back light), the missing pictures, the porch faces' floor
  (WORLD asked for a front fill on layer 20 at night).
  17:45 PICTURES (show 6, the lock queue is ~10 deep, a page opens in 78-123 s, 3-4 shots a load): got far_12,
  far_40, switch_a (s6), gate_new, gate_old, lady_nt_new (s6: FAILED staging, her night seat is indoors and the lens
  sat behind a planter). Restaged at her door (lady_nt_*), the switch figure 1.4 m aside (it hid behind the dog's
  head); build s6c (tw/mk6c.sh), queued tw/shoot6c.sh in tmux cast137shoot4 (log tw/shoot6d.log): lady_nt_new/old,
  switch_a/b/c, hail_6 | gather_0-5 | hail_12, worst_far, far_5, far_20. Sheet so far (OPENED): sheets/cast-far.png
  (572 KB, labelled MISSING tiles). SEEN: at 12 m NEW | OLD | FULL (left to right; the lens looks down -x so +z is
  screen left) read the same at a glance; magnified, NEW has no white collar and no face dots. Gate: nobody in the
  lens, the postman's marker whole over his head.
  (older) the sheet. show 6 (cast_show6.tscn) built in /tmp/biscuit-scratch-cast/s6 from sat6 (tw/mk6.sh: TOWN head
  + my cast + WORLD's current world_light.gd, pck 1d4204a0); shots tw/shoot6.sh (tmux cast137shoot2, log
  tw/shoot6b.log; the first run at 17:01 ran out of time: the page took 123 s to open at load 17); compose
  `python3 test/cast-sheet-far.py /tmp/biscuit-scratch-cast/s6/shots .../sheets/cast-evening-2.png
  .../sheets/cast-far.png`, OPEN it, report 137 (an early 3-line one is written).
- FINAL SHIFT 6b (brief 128, 15:50 UTC 5 Dec): ALL FIVE BUILT; sheet `sheets/cast-evening-2.png` composed and OPENED
  (`python3 test/cast-sheet-evening2.py /tmp/biscuit-scratch-cast/shots /tmp/biscuit-scratch-cast/shots
  .../sheets/cast-evening.png .../sheets/cast-evening-2.png`). Report: reports/128-biscuit-cast-a-tut-tut-worth-
  laughing-at.md. The night face is 1.45 (fe7b1c2b2): night 5 of 60 under the floor (all in porch shade, worst
  1.05; was 23 of 30); evening 2 of 20 (1.44, 1.46); midday deep tone 0 of 10. The laugh comes half up (c7b9984b7).
  Shot last (15:46, 15:52, pck bb734248, night face then 1.2): the night street (the postman's face reads in his
  lit doorway), frame_two as it stands (tt_two_23: her small behind the rose bush), the beat lens's cost: 66 draws /
  44,850 triangles (k .36, the whole HOME built, the WORLD's full look).
  NEXT (a later shift): the porch-shade faces at night (5 left: a lamp in front of a face, or a brow a shade
  darker under a roof); the call bubbles at 12 m (6 px: MAX_GROW 2.6 is the limit); the fight and the laugh from
  the chase lens (too small at 3 m); the old lady's white hair glows at night, before and with the night face
  (the cause not looked into: the rim, the edge light or the grade).
- SHIFT 6b (brief 128 resumed after the box restarted 13:03 UTC 5 Dec; every shot of 11:51-12:23 was in /tmp and is
  GONE; stop by 16:25). 13:30 engine back; merged the dog's newer head 8f950b3da (brief 127 done): 75/75 on it.
  13:45 (3e80edafd) THE BEAT LENS asked of DOG: `person.frame_points()` (the top of her head, both fingers, her
  hips, in the world); the show's "ask" two-shot fits those + the dog's head and chest with 12 % to spare, at the
  dog's eye, 34 deg toward the dog: 1.88 m at the gasp, 1.84 at the windup, 1.33-1.41 m at the bend/fight/laugh/
  ruffle (was a fixed 2.3 m: her face ~25 px). Built (pck d37ec28e) and served on 8962; the chain
  /tmp/biscuit-scratch-cast/runs128.sh runs in tmux "cast128" (log runs128.log): tt ask+chase at 05..84, marks,
  steps, street_nt+, the night face rows tone0-5 _nt, old chase, tone0 midday/_ev, street_ev+/worst+.
  13:40 show 5 wears the WORLD lane's step 10 light (biscuit-world-dec04 42f8a8345's world_light.gd copied into a
  SCRATCH copy of the satellite, /tmp/biscuit-scratch-cast/sat, never committed; full look on; its RimCast, my
  stand-in rim dark). SEEN runs 1-2 (13:47, 13:56): the beat lens doubles her (head ~50 px); at the wag (k .36) the
  bubble was an empty card off the top (stale fit + 53 px words) and from the chase lens the dog's head hid the wag.
  FIXED 2e8f26729 (75/75): words at most 26 px (bubble.MAX_PX), the show refits after its lens, the wag 0.59 m across
  and 0.46 m over the dog's head. Round b: build /tmp/biscuit-scratch-cast/b2/web (pck 04b53b5c) swapped into
  /tmp/biscuit-scratch-cast/web; chain runs128b.sh in tmux "cast128b" (log runs128b.log), tt first.
  14:20 SEEN the swing (tt_ask0/ask20 at .36 and .84): at 34 deg the back of the dog's head fills the middle; 20 deg
  shows both faces at the wag: the ask is now 20 deg (bb9521a3a). Shot so far (round b+d, pck b152c5c4): tt_ask20 05-84,
  tt_chase 05-84, tt_ask 36-84 (34 deg), marks_2/4/6, steps_12/7, street_nt (SEEN: the postman sat on his step was
  wholly behind his wall and gate post: 1402022c0 stands him in his lit doorway; re-shoot in tmux cast128e with
  street_ev+/worst+ for the costs, pck 45d4032e). Queued in cast128b: faces tone0/5/3_nt, tone1/2/4_nt, the old
  chase + tt_two_23, tone0_v2/_ev + tone5_v2_ev, the costs again (kill it before its last run if cast128e has them).
  15:00 MEASURED the night faces under WORLD's night as it is (tone0/3/5 _nt, cast-faces.py): 23 of 30 under the floor
  1.5 (worst 1.00; the commit 96a2a7258 says 13: WRONG, it is 23), mostly brows on the deep and dark tones: on a skin
  that dark (luminance ~0.02) even a black brow cannot reach 1.5. Nothing lights a face at night (WORLD's RimCast is
  from behind; the porch lamps hang over the doors, BEHIND whoever stands there). Asked of WORLD: a CAST FILL (show 5's
  `_cast_fill`: the twin of its `_dog_light`, layer 20 only, from the lens's side); measuring 0.5 and 0.3 in tmux
  cast128f (tone0-5 _ntf50, tone0 _ntf30). The night street re-shot (pck 45d4032e): the postman STANDS in his lit
  doorway: cap and face read ~15 px at 10 m, the gate pillar hides his chest from straight across. COSTS (WORLD's
  full look): street_ev 65 draws / 43,775 tris, worst 66 / 51,770, street_nt 55 / 37,931.
  15:05 THE NIGHT FACE instead of an asked light (ca304c49e): the cast's shared shader already gives each face its
  own soft fill (`self_light` 0.55, the same share of every colour on the face); at night it now rises to 1.2 on the
  hook WORLD already calls each part (`CastRig.rim_all`: rim >= 0.3 is night). No light, no pass, no ask. Rule
  rim_hook checks it (1.2 at night, 0.55 else). The cast-fill-light stand-in (`_ntf`) is kept in show 5, unshot.
  Sweep `tone<k>_v2_ntn<NNN>`: the first sweep (15:14) was spoiled by two steps after the face points (heads turned
  to the dog: the eye windows read skin; brows passed at 1.2 and 1.7); fixed 6a8c110dc, re-shot in tmux cast128h
  (tone0/5/3/4/1 at 1.2, tone0 at 1.0) and cast128g (tone2 1.2, tone4/1/2 1.7; tone0 midday, tone0/5 evening; the
  old chase + tt_two_23 + tt_ask20_36+ cost; street_nt+ with the night face). pck cccacaff.
  NEXT: compose `python3 test/cast-sheet-evening2.py /tmp/biscuit-scratch-cast/shots /tmp/biscuit-scratch-cast/shots
  /home/codespace/lw-drafts/drops-dec04/biscuit/sheets/cast-evening.png OUT.png`, OPEN it, `python3
  test/cast-faces.py /tmp/biscuit-scratch-cast/shots --check --v 2` for the night floor, the report.
- SHIFT 6 (brief 128, STEP 10 again: "Tut tut" as a comic beat, a marker that is the friend, step four at 12 m,
  night faces, one deep skin tone back; from 10:26 UTC 5 Dec; the box booted 00:29 and may stop ~11:00).
  Merged the dog's step 10 head 5d7f63179 (`biscuit-dec04`); rules 71/71 on it after one mend: the dog's body
  now carries a SHADOWS_ONLY stand-in mesh, so `scruffy_dog` counts the meshes that are SEEN.
  DONE 1a (10:49, rules 71/71): THE "TUT TUT" AS A COMIC BEAT in person.gd, `perform("tut_tut", dog)`, 3.9 s:
  the gasp (hands to the cheeks), hands to hips, the WINDUP (the finger high over her head), bent right down to
  the dog (the hello's own bend: feet planted, hips back, the free hand on her knee), ONE huge wag of the STRAIGHT
  arm across in front of the dog's face ("Tut tut!"), the FIGHT (her hand over her mouth, the lips twitching),
  the LAUGH (she slaps her thighs, the head back), a RUFFLE of the dog's head ("Go on, you."), up and a kind shoo.
  She TIMES the dog's caught look: hear_person (the dog looks up) + set_mood("guilty", 1, 2.6) so the DOG lane's
  hopeful wag lands in her fight, set_mood("pleased", 1, 1.2) at the ruffle. Mended on the way: a 0-weight
  hand in act_reach marked the hand busy (a bent figure's free hand never rested on its knee). The old beat
  is kept as act "tut_tut_v1" ONLY for the sheet's OLD row. Rule perform_tut_tut rewritten (every part measured).
  Quick look: `test/cast-look.sh` views "two" (frame_two's place) + the dump's "perform" key.
  DONE 2 (11:03, 73/73) A FRIEND'S MARKER IS THAT FRIEND (friend_marks.gd): their own small face drawn by ONE
  shader from a 4 x 16 table texture made in code (one row a friend: skin/coat, hair + style, hat, glasses,
  cheeks; a cat's ears and iris, the puppy's floppy ears) in a ring of four parts that fill (met = one part,
  best friend all four, golden). Still ONE draw call. A stranger has NO marker until the first hello
  (`marks.met(n)`, the dog's `said_hello` signal, or step >= 1). Size: at most 0.24 of the person's own height
  (0.3 m cap; animals 0.2): measured 16-23 % of the body on screen from 7 m. Fades out by the lens (gone within
  1.0 m, whole from 1.6 m; a screen-door dither, still opaque). Rule marks_are_friends; marks_one_draw/clear
  adjusted (the square marker, strangers hidden). THE SHADER IS NOT SEEN YET (headless compiles none).
  DONE 3 (11:03) STEP FOUR FROM 12 M (person.gd): a best friend (friend 3) who sees her within BEST_R 12 m (in
  front, ~110 deg) performs "hail" (4.2 s): the WHOLE arm waved high on her toes, the other hand cupped at the
  mouth with a call (CastWords "call": "Yoo-hoo, sweetheart!", "There she is!", "Doggy! Over here!", "Ahoy
  there, pal!", "Look who it is!"), a step toward her (0.55 m), then down to her with a hand held out palm up;
  the body stays turned to her from 12 m. Step one (friend 1) does nothing until 5 m (the nod). Rule
  best_from_far (old lady, postman, child: hail starts at 11.9 m; at 7 m down with the hand out 0.5 m in front,
  step one stands). friend_react keeps the near ladder only (_far_armed off).
  SEEN 11:22 (browser runs 22-23, build c6bbc848 served = built): the page draws one frame in 3.5-6.7 s on this
  box: 1 to 3 shots a run. (a) frame_two AS IT STANDS (aim = the lower + 0.7 m, 2.3 m out, the game's side: the
  garden) crops her: her head at the top edge, at the windup her finger and "Tut tut!" leave the frame, the rose
  arch's bush covers her lower half in the foreground; the dog is big in the middle. (b) the chase lens behind the
  dog at the gasp: her hands at her face over the dog's back: it reads. Costs: two-shot 76-78 draws / 47.2k tris,
  chase 42 / 38.5k. ASK OF DOG: aim a two-shot with a standing grown-up at her chest (max(lower + 0.7, taller's
  feet + 0.6 x her height)), lens level with it: she and her raised hand stay in. ASK OF TOWN: the rose arch in
  `cam_fade`. Show: "tt_ask_KK" = that framing (labelled), "tt_two_KK" = frame_two as is.
  DONE 5 in code (11:40, 74/74) ONE TRULY DEEP SKIN, BACK (cast_rig.gd): a skin keeps its own colour down to
  DEEP_FLOOR 0.2 (it was lifted to SKIN_FLOOR 0.3: the darkest became a mid brown); under SKIN_FLOOR (is_deep)
  the face reads by LIGHTER, WARMER features: rosy-brown lips >= 1.6 x the skin's luma (lip_of), a warm sheen
  >= 1.75 x on the nose's bridge and tip, the cheekbones and the LIDS (sheen_of; the lid sheen is for the
  squeezed "fond" eye that read 1.39 at night), lighter palms. The cast's deep tone: the tall man in the grey
  coat (extras LOOKS[0], skin 0.3/0.19/0.13, luma 0.22). Rule face_contrast knows deep skins (lips >= 1.55,
  sheen >= 1.7) and wants one in the cast. NOT YET MEASURED in pixels (tone0 rows: sun, shade, evening, night).
  DONE 4 in code (11:40): the old lady's brows darker (0.22 of the skin's luma, was 0.32) and thicker (the far
  brow at the head's edge against white hair, 1.04-1.09 at night); CastRounds.NIGHT_LIGHTS: the light each
  night place needs (the postman's porch lamp, her table lamp, her door lamp: where, colour, reach, strength)
  for TOWN's lamps and WORLD's look; add_stand_in_lights() for a show; rule night_lit. Show street_nt: the
  postman from 10 m under the stand-in porch lamp. NOT YET SEEN.
  PICTURES 11:51: the box draws a frame in 7-12 s; a run opens the page in ~40 s, sets a shot in ~8 s and its
  screenshot took 20-35 s: ONE shot a run. The chain /tmp/biscuit-scratch-cast/runs127.sh runs in tmux
  "cast127" (log runs127.log); the page's pck swapped 11:50:58 for the bubble fix (d8300173; engine files
  identical). Shot so far: tt_two_05/23 (frame_two as is), tt_ask_05/23, tt_chase_05/23. The sheet:
  `python3 test/cast-sheet-evening2.py /tmp/biscuit-scratch-cast/shots /tmp/biscuit-scratch-cast/shots-127
  /home/codespace/lw-drafts/drops-dec04/biscuit/sheets/cast-evening.png OUT.png` (empty tiles say "not shot").
  12:23: the shots now read the game's canvas in the next frame (18 s, not 41): 2-3 shots a run. pck swaps since:
  11:54 (ask lens swung), 12:00:35 (ask lens LOW at the dog's eye: THE ask frames), 11:58 (LOD 8 m), 12:21:46
  (bubble words >= 11 px far away; night/steps with the dog looking aside). Shot with the final framing:
  tt_ask_05/23/36/84, tt_chase_05/23?/36/72/84; street_ev+ (69 draws / 44,533 tris, was 53,804 at LOD 10 m),
  worst+ (70 / 52,528, was 59,405), street_nt+ (52 / 36,120; RE-SHOOT queued: the dog stood in front of the
  postman), steps_12 (RE-SHOOT queued). Queued in tmux cast127/cast128d/cast128e: tt_ask_60, tt_chase_60,
  marks_2/4/6, tt_ask_72, steps_7/12, street_nt, tt_oldchase_30/80, the face rows (shots-127).
  SEEN: the marker shader draws (her own face: white bun, glasses, the ring); the low two-shot reads (.23 the
  finger high and "Tut tut!", .36 bent right down jabbing a straight arm at the dog's face, .84 her hand on
  the dog's head and "Go on, you."); her face is still small (~25 px at 2.3 m) and the rose bush fills a third.
  NEXT: shoot tt_ask + tt_chase at 05 23 36 60 72 84 (3 a run), OLD (tut_tut_v1) chase 2 frames; marks_2/4/6;
  steps_12/7; street_nt; the faces rows tone0_v2(_ev,_nt) + tone5_v2_nt (test/cast-faces.mjs, then
  test/cast-faces.py --check). Sheet: sheets/cast-evening-2.png.
- SHIFT 5 (brief 116, STEP 10 "the neighbours' evening", from 07:56 UTC 5 Dec; stop by 11:50, the box stops ~11:00).
  Merged step 9 (`biscuit-world-dec04` 0ced1f3ff, 616569c03), rules 59/59 on it.
- FINAL 10:20 (shift 5 stopped): `sheets/cast-evening.png` (12 shots, 227 KB) composed and OPENED. Wrong in it:
  (1) in 4 of the 6 "Tut tut" frames her marker hides in the rose arch round her door (markers are depth-tested);
  (2) the "Tut tut" from the chase camera was never re-shot after the fixes (only run 10's tut_3, old framing);
  (3) the evening street is backlit (the sun is west, the way is west): the dog reads dark brown, the cat on
  its wall is ~25 px, the gardener far and small; (4) the empty plate itself does not read through her
  window (her, the marker and "Well I never!" do); (5) at night the postman on his step is ~20 px beside the
  dog; (6) the friends line-up: hearts are specks at 7 m, step one and four stand alike; (7) the worst angle:
  the stand-in dog's ear fills a corner; a marker near the lens (the puppy's in the hello) is very big.
- STATE 10:18: ALL SIX ITEMS BUILT and committed, rules 71/71 at e02df2170. Sheets `sheets/cast-faces.png`
  (midday, OLD beside NEW, 9 rows) and `sheets/cast-evening.png` (opened). The marker fault is FIXED and seen
  (run 19). Run 20 (tut_4, tut_6 with markers) queued 10:02; recompose with `python3 test/cast-sheet-evening.py
  /tmp/biscuit-scratch-cast/shots /home/codespace/lw-drafts/drops-dec04/biscuit/sheets/cast-evening.png`.
  OPEN: the night faces rule 34/40 (the old lady's far brow, the darkest fond eyes); a marker's hearts are
  specks beyond ~5 m.
- NEXT (a later shift): see whether the markers draw in every frame; bigger hearts or a face that changes more
  between steps (a child cannot tell step one from four at 7 m); the night far-brow; a cheaper far cat (2,826).
- DONE 0 "EVERY FACE READS" (08:2x): browser run 3 (08:02, build 1e4356e9 = 1bb43244e) and run 4 (08:1x, build
  ec1b417e = the rose lips below). The pale faces are no longer white (255/225/188 in the sun, was 255/255/253).
  Seen large: a pale face's happy smile read as a red clown grin, so `CastRig.lip_of` turns a pale skin's lips
  rose (lerp 0.75 toward skin x 0.8/0.6/0.6 above luma 0.45; contrast and hue rules still hold). The floor is SET:
  `python3 test/cast-faces.py SHOTS --check --v 2` (FLOOR 1.5: brows, the weaker eye, the mouth vs the skin):
  NEW 50/50 above, worst 1.64 (darkest test tone, porch shade, fond, the closed mouth); OLD worst 1.02.
  Sheet `sheets/cast-faces.png` (`python3 test/cast-sheet-faces.py SHOTS OUT`): OLD beside NEW for four tones.
- DONE 1 ROUNDS BY PART OF DAY: `game/cast/rounds.gd` (CastRounds). Add ONE under HomeWorld at its origin:
  `var r := CastRounds.new(); home_world.add_child(r); r.populate()`. Groups `day_listener` (on_day_part walks
  everyone to their new spot along the pavements: out of their own door, the child in through the arch) and
  `remembers` (save_state {part}; load_state settles at once). The book's part 3 in HOME's coordinates (DAY,
  PLACES). Evening: the child and the postman play catch in the road outside her gate (the book's "some
  evenings"), the puppy between, the gardener at his gate, the old lady at her table, the cat (STORY's, data
  only) on its wall. Night: the postman on his step, the old lady knitting in her chair, all others in.
  Old lady and cat are STORY's: `CastRounds.spot(role, part)` gives their spots; `adopt(role, node)` drives one.
  Rules `rounds_spots` (every part as the book; evening 4 people within 8 m of the way, the cat 5.8 m; night
  2 out), `rounds_walk` (no jump in sight, never through a house, settled in under 37 s). 61/61.
- DONE 2 FRIENDS YOU CAN SEE: `game/cast/friend_marks.gd` (CastFriendMarks): over a friend's head while the dog
  is within 6 m, a small face (flat mouth -> a big open smile, golden at best friend) over three hearts, filled
  one per step (0..3). ALL markers ONE draw call (a MultiMesh faced to the lens on the CPU, an unshaded shader,
  no shadow, fog off). STORY hands the step: `marks.set_step(node, step)` (it calls the person's
  `set_friend`, the standing look of brief 106) or calls `set_friend` itself (the marks see the change). A step
  UP: the face pops (1.4 s) and the person plays `signature()`; signal `stepped_up(node, step)`. Who:
  `marks.watch(node)` / `watch_rounds(rounds)`; the dog: `marks.dog` (else group "dog"). Rules
  `marks_one_draw`, `marks_clear` (standing, seated, crouched in a hello; chase, two-shot, high: the marker is
  3 to 9 px clear above the face). NOT SEEN in a browser yet (the headless renderer compiles no shader).
- Face sheet recomposed 08:3x with OLD for four tones (40 old faces, worst 1.02; 872 KB).
- DONE 3 THE OLD LADY'S EVENING + PERFORM: `person.perform(what)` -> bool: "tut_tut" (4.0 s: hands to her
  hips, the right hand wags a finger, the head shakes 0.57 rad, then a half smile (0.5), a laugh in the
  shoulders and a kind shoo; bubbles "Tut tut!" then "Go on, you."), "gasp" (1.8 s: both hands to her
  cheeks, "Well I never!"), "laugh" ("Oh, you!"); signal `voice(what)` (her sound, SOUND lane) and
  `performed(what)`; `performing` holds the name (a hello waits, the rounds' loop waits). The bubble
  (`game/cast/bubble.gd`, CastBubble) sits BESIDE the head in the lens's plane (2 draws while shown).
  Her evening: the rounds sit her at her table (seat 0.46) eating from a `CastMeal` (`game/cast/meal.gd`:
  plate + sausages and mash, 1 draw); `rounds.visit("old_lady", "lady_door", face)` walks her to her doorway
  (never further) and `rounds.come_back("old_lady")` back to her chair. `meal.take()` empties the plate; it
  REMEMBERS (groups `remembers`, `day_listener`): empty until the next day's meal (midday or evening after a
  night -> morning), through save/load; she does not eat from an empty plate. Rules `perform_tut_tut`,
  `perform_gasp_laugh`, `meal_remembers`, `words_short`. 67/67.
- DONE 6 (most of it) WORDS: `game/cast/words.gd` (CastWords.LINES, 37 lines, every one 4 words or fewer,
  `say(role, what)`, `sound(role, what)` = "<role>.<what>" for the SOUND lane, `WORDS_ON` switch for the
  owner's unanswered question 5). For the STORY lane: this is the table.
- DONE 4 THE CAT NEVER STUCK: found by reading `story/story_cat.gd`: it walks STRAIGHT at its target and gives
  up after 4 s against anything (its ray hits her 0.6 m front wall): a follow round a corner ends at a wall.
  `game/cast/cat_way.gd` (CastCatWay): the corner's six open places and the six openings (her gate, the
  passage's mouth, passage <-> back garden, the hole, the dog's gate, the dog's side path), the kennel and the
  butt walked round; in an opening's throat it goes straight through (the rule found it cutting a fence post,
  the cottage's corner and the hole's edge). STORY's one line: `_walk_to(CastCatWay.next(p, target), spd, dt)`;
  off the wall: `CastCatWay.down_from_wall(toward)`. Rule `cat_never_stuck`: 100 walks from the wall top, the
  lawn, the street, the back garden, the yard, behind the hole, to her step and to a dog: 100 arrive, longest
  9.4 s. TRUST IN THE TAIL: `CastCat.set_trust(0..3)` (low with a twitch, level, up, straight up with the hook
  and a quiver; the owner's channels and a fright still win). Rule `cat_trust_tail`: the tail's top above its
  root at 8 m side-on: -6.3, 3.3, 15.1, 17 px.
- DONE 5 (the hook; the look itself is for the sheet): the WORLD lane's two asks (NOTES-world "Asked of the
  CAST lane"): every cast body's mesh on render layer 20 (`CastRig.CAST_LAYER`, bit 19, still layer 1) and ONE
  material hook `set_rim(strength)` on every body (people, cat, dogs, squirrel, crow, extras): it sets `rim`
  on the ONE material they all share (the look calls it by part: night 0.35, evening 0.2, day 0.06). Rule
  `rim_hook`. 70/70. Evening and night faces: to be SEEN in `sheets/cast-evening.png` (not yet measured).
- UNDER WAY: `sheets/cast-evening.png`. Show 5 (`game/cast/cast_show5.tscn`, extends show 4): HOME
  (HomeWorld alone, without the town's reactions) worn with the WORLD lane's evening/night (`world_light.gd`
  put on from outside), the rounds, the markers, the old lady and her meal, the cat on its wall, a stand-in
  dog. The page draws ~1 frame a second and needs ~30 s to its first frame: 2 to 4 shots a run. Shots:
  `node test/cast-shots5.mjs a,b` under the lock (street shots reuse one street; tut_1..6 go on from the
  frame before, in order); faces in the evening/night: `BB_SHOTS=/tmp/biscuit-scratch-cast/shots-ev node
  test/cast-faces.mjs tone0_v2_nt,...` then `python3 test/cast-faces.py /tmp/biscuit-scratch-cast/shots-ev
  --check`. Compose: `python3 test/cast-sheet-evening.py /tmp/biscuit-scratch-cast/shots OUT`.
- THE BUDGET, MEASURED (browser, whole view, HOME as laid without the town's reactions): the evening street
  with everyone out from x 7.4 (run 9, before the far build): 70 draw calls / 64,716 triangles, OVER; the cast
  19,944 of it (5 people, puppy, squirrel, cat). After `set_lod` (people beyond 10 m: 828-978 triangles) from
  x 12 (run 10): 71 / 53,922. The "Tut tut" two-shot: 47 / 49,861. The markers: 1 draw; a bubble: 2.
- SEEN (run 11, opened, 4 shots): the hello from the chase lens: the dog's body hid the kneeling child (only
  her head and the marker showed); the plate: the dog on the butt hid the window (no old lady, no plate): both
  reframed (from the side; from the passage); the night: the hedge hid the postman on his step (reframed from
  in front of his); the worst angle (low in the road into the evening sun): the child backlit still reads, a
  piece of the stand-in dog fills a corner. Measured: hello 55/56,131; plate 59/48,859; night 55/38,167;
  worst 69/59,405 (the closest to the cap: the whole street from low in the road).
- MEASURED (run 13, the face rows in the WORLD lane's evening and night, with a STAND-IN cast rim light in the
  show, layer 20): 36/40 over the floor 1.5; under it, all "fond": the darkest test tone at night (eyes 1.39,
  squeezed to slits), the old lady at night (grey brows 1.12 under the blue). Mended in 68d3f6d0c, NOT re-shot.
- MEASURED (run 17, after the mend 68d3f6d0c, evening + night rows, the stand-in rim): 34/40 over 1.5, WORSE
  for the old lady: her FAR brow (the weaker of the pair counts) sits at the head's edge against her white
  hair in the three-quarter view: 1.04-1.09 in 4 of 5 night shade moods; by eye (crops opened, the points
  marked) the near brow reads as a dark stroke. The darkest test tone's "fond" eyes still under (1.4). So the
  night rule is NOT met; next: measure the near brow when the head is turned, or darken her brows further.
- SEEN (runs 14-16, opened): the hello from the side reads (the child kneels, pats her, the ball in her hand,
  the old lady visible through her window behind); the "Tut tut" frames 1-5 read in order: hands to her hips,
  the finger up with "Tut tut!", the shake, "Go on, you." with the shoo (frame 6 not shot: out of time);
  friends at step one and four (a line-up of ten, 74,256 triangles: a test, not a game view): at 7 m the
  marker's face reads (golden at best friend), its hearts are specks, and the two stances look alike.
  FIXED AND SEEN (run 19, e02df2170): the markers draw in every frame now (fixed MultiMesh slots, unused ones
  shrunk far below, instead of changing visible_instance_count). WAS: the friend marker drew in some browser frames (the street, the chase hello, tut 1 and 2) and
  NOT in others (the side hello, tut 3 to 5) though headless it is placed, faced to the lens and counted in
  every one (`shown_list`); a MultiMesh update in the web renderer? Next: draw it as a plain mesh rebuilt
  per frame, or set `mm.instance_count` each frame instead of `visible_instance_count`.
- SEEN (run 10, opened): the markers draw (a face over hearts) over the child, the puppy, the postman; the
  "Tut tut" reads (hands on hips, the finger up, the bubble) but a rose bush cut into the bubble's card (fixed:
  drawn over everything) and the frame cut her marker (reframed); the cat on its wall is ~25 px long from the
  evening street view, black and white on her pink wall: it reads, small; the evening view is backlit (the
  WORLD lane's evening sun is in the west, the way to the old lady's front is west): the dog reads dark.
- SHIFT 4 (brief 125, "every face reads, whatever its skin", from 07:21 UTC 5 Dec). STOPPED at 07:53 because
  `reports/108-biscuit-step-nine.done` appeared after item 2's second commit. Two of three browser runs used.
- WHY THE FACES WENT DARK (item 1, measured in browser pictures): the 06:01 shader (27cba2f91) turned vertex
  colours sRGB -> linear ALWAYS; StandardMaterial3D (the old cast material, the dog, the town) does it only
  `if (!OUTPUT_IS_SRGB)`, and the Compatibility renderer's output IS sRGB: the cast was darkened twice. The bench
  (StandardMaterial3D 0.55/0.38/0.24) reached the screen at 203/141/92; a cast skin 0.6/0.42/0.3 at 112/65/50; the
  darkest skin 0.33/0.21/0.15 at about 47/41/40 against brows 25/25/28 (the fog's black at 4 m). On top: every
  feature was "darker than the skin" or the hair's colour (nothing to be darker than on a dark skin), and the eye
  whites and catch-lights glowed (the two white dots).
- MENDED (item 2, 80ff7fd0e + 1bb43244e): the colour path of StandardMaterial3D (`SHADER`; `SHADER_V1` kept
  only for OLD pictures, `CastRig.face_v = 1`); skins kept in a window (luma floor 0.3, a knee above 0.5: the
  fixed path turned a 0.93 skin white, 255/255/253 in run 2); features at a FIXED share of the skin's luma
  (brows 0.4, pupils 0.3, the lid crease 0.55, lips 0.42 to 0.55 and redder, a light on the lower lip, the
  nose's bridge and the cheekbones lit, whites 0.9/0.88/0.84 not glowing); ONE fill over each face
  (`CastRig.face_fill(skin)`, more on a darker face, the same on every part of it); a soft light round every
  outline (`edge_light` 0.35) for dark clothes on a dark wall. Person cap 2,900 -> 3,000 (old lady 2,962).
- RULES 59/59: new `face_contrast` (headless, every tone the game uses + the four test tones); `faces_read`'s
  light check now asks for one fill per face, darker face >= lighter. The browser rule:
  `python3 test/cast-faces.py SHOTS --v 2 --check FLOOR` (pixels at the points show 4 gives; see the table).
- MEASURED (run 2, BEFORE the knee, the per-face fill, the deeper lips and the edge light; 50 NEW faces, six
  tones, five moods, sun and porch shade, 4 m): worst feature 1.36:1 (the darkest test tone, shade, fond, the
  closed mouth); medians brows 4.68, eyes 8.01, mouth 3.20. OLD (run 1): brows 1.02 to 1.42, the darkest face's
  closed mouth in shade 1.26. Pale faces were WHITE in the sun in run 2 (fixed after, not yet seen).
- NOT DONE (needs the third browser run): re-shoot of tones 0-3 + 5 after 1bb43244e (the build on port 8962,
  index.pck md5 1e4356e9..., IS that commit): `flock -w 1200 /tmp/batch-browser.lock timeout 200 node
  test/cast-faces.mjs tone0_v2,tone1_v2,tone2_v2,tone3_v2,lv_b`, then set the floor (planned 1.5:1) from the
  table; the sheet `cast-faces.png` (not made); the friend strip (lv_a/b/c); the bigger breathing cat.
- SHIFT 3 (the director's short brief of 05:15 UTC 5 Dec, after sheet 2; stop at 07:40 or when
  `reports/108-biscuit-step-nine.done` exists; never start step 10). Order: 1 friendship by what they DO,
  2 faces that read, 3 the old lady's bench (STORY), 4 greet_spot/crouch/hand_over (DOG), 5 small things, then
  sheet `sheets/cast-3.png`.
- DONE 1 (05:58): `react()` on approach (REACT_R 5 m, re-armed beyond 7.5 m): 0 `notice`, 1 `nod_lift`,
  2 `call_pat` + `voice("greet")`, 3 BEST by role (old lady `clap`, postman `open_arms`, child `dance`,
  gardener `slap`, baker `delight`); signals `reacted(level, what)`, `voice(what)`; friends face her within
  5.5 m; the best friend's held open arms are GONE (a warm ordinary stand). Bug fixed: the head's look ignored
  the root bone's own turn (a turned person looked past her). Rules 49/49 (`friend_react`, `no_straight_arms`).
- DONE 2 (06:01): faces bigger (eyes 0.155 hr, iris 0.11, catch-light, brows 0.25 hr and thicker, a wider mouth
  with fuller lips, a bigger open mouth with teeth, rosier cheeks), a new mood `fond`, the eyes dart aside by
  themselves; THE FACE'S OWN LIGHT: the cast's material is now a small shader (the old one's look plus
  EMISSION = colour x (1 - vertex alpha) x 0.55); eyes, teeth, lips give off light, the front of the face too
  (more on a darker skin: 0.3 against 0.06). `CastRig.glow`, `glow_front` while building. Rules 50/50
  (`faces_read`: at 4 m the four moods are 3.3 px apart at least; extras_walk made robust to a random glance).
- DONE 3 (06:14) OLD LADY READY (still true, more of her): `set_pose("sit")` + channel `seat` (m) for her bench;
  `set_knitting(true)` (or channel `knit`): hands low together in her lap, two needles and the work (shown only
  while knitting), the head bowed; a hello or an act puts it down and she picks it up again after. A hello from
  the seat: she leans from the hips (no crouch, no step), the pat reaches the dog's head, the biscuit is offered.
  A hand held out: `act("take", 0, point)` (she leans to reach it). A biscuit held up: `act("treat_up", 0,
  dog_head)` (2.8 s, the biscuit shows above her head, then goes). THE CAT: `set_pose("curl")` = curled up ASLEEP
  (the body bent round 2 rad, the head laid down, the tail round to the nose, eyes shut, slow deep breaths); use
  mood `sleepy`. THE SKIRT is skinned now (its front follows both thighs, blended across the middle): no split in
  the bend, it drapes over the knees seated. Rules 53/53 (`old_lady_bench`, `cat_curl`, `skirt_whole`).
- DONE 4 (06:22) the DOG lane's asks: `greet_spot()` is now at the FACE's height as it will be at the hello
  (`greet_height()`; flatten y for distances); the hello's crouch goes deeper during the fuss (a grown-up's face
  0.4 to 0.55 m above a 0.45 m dog head; grown-ups step in to 0.72 m, the old lady 0.6 m, so elbows bend); a
  person TAKES what she gives (polls `dog.giving()` + `give_at` within 1 m: comes down, palm under it,
  `dog.hand_over()`, `item.on_fetched(hand_socket("r"))`, signal `took`; or call `take_from(dog)`); what a person
  holds out (biscuit, crust, letter) is held still at her mouth for `offer_hold` (2.5 s): `offering()`,
  `offer_point()`, and `hand_over()` returns a Node3D "CastTreat" (meta "what", signal `given`); not taken, it
  goes back in the pocket (it used to vanish at 1.3 s as if eaten). A free hand rests on the knee during a hello
  (a bent-over free arm pointed straight back). Rules 56/56 (`greet_height`, `takes_a_give`, `offer_handover`).
- DONE 5 (06:31): the skirt (in 3); every cast figure whose shadow is "real" takes the BLOB by itself beyond
  3 m from the dog and the real one back within (hysteresis 0.25 m; `auto_shadow = false` to switch off;
  `shadow_by_distance()` runs four times a second from `_process`); the squirrel 1.3 -> 1.65 x life (63 px long
  at 8 m on a wall top), the crow 1.45 -> 1.75 (81 px), the crow's flight along a wall top stays in frame.
  Rules 58/58 (`shadow_auto`, `wall_top_reads`).
- DONE 07:13 SHEET 3 `sheets/cast-3.png` (352 KB, five browser runs), opened; what it shows below. 07:20 the
  friend's beckon fixed after it (not re-shot). SHIFT 3 STOPPED at 07:20, all five items done, rules 58/58.
- NEXT (a later shift): re-shoot the friend strip; the seated skirt's back still dips below the seat; the darkest
  face in shade loses its mouth; the old lady's give (her face high, the biscuit behind the dog's head); the
  postman takes the loaf with his letters still in that hand; the sleeping cat reads only near.
- 06:27-06:46 SHEET 3 under way: `game/cast/cast_show3.tscn` (+ `show_dog.gd`, a stand-in dog that can give),
  `test/cast-shots3.mjs`, `test/cast-sheet3.py`. Found by looking and fixed: the best friend's open arms were a
  straight T at 1.0 s (now forward, wide, elbows bent; 60d551250); the friend's call did not read from the front
  (a palm-up beckon added); THE HAIR CAP COVERED THE EYES of every curly head (the child's face in sheet 2; a black
  face in sheet 3's first run): the cap sits back now, and a dark face's own light is lifted (ed0a69526).
- To finish the sheet: build (`BB_SCRATCH=/tmp/biscuit-scratch-cast BB_SCENE=res://cast/cast_show3.tscn
  tools/build-web.sh`), serve on 8962, check the served index.pck's md5, then under the lock
  `node test/cast-shots3.mjs <shots>` (at most 6 a run: the page closes itself), then
  `python3 test/cast-sheet3.py /tmp/biscuit-scratch-cast/shots sheets/cast-3.png`.
- Branch `biscuit-cast-dec04`, worktree `/tmp/lw-biscuit-cast`, port 8962, scratch `/tmp/biscuit-scratch-cast/`.
- Owns `game/cast/`, `test/cast-*`, `NOTES-cast.md` and nothing else. No shared file changed.
- SHIFT 2 (brief 106 amended, from 01:38 UTC 5 Dec): merged `biscuit-world-dec04` 90fd57aa0 (fast-forward), rules green.
  Order: (A) realistic people, (B) the hello contract "HELLO READY", (C) extras, then 1 life when idle, 2 moods
  at 6 m + the four friendship looks, 3 down to her level, 7 the crow "CROW READY", 4 puppy, 5 squirrel, 6 baker.
- DONE (A) 02:02: the person kit rebuilt to real proportions (seven heads grown-up, six and a half old, six a child
  of eight; neck, waist, hips, arms to mid-thigh, hands with a thumb, shoes, shaped hair, one clothing detail
  each); the residents re-dressed. People cost 2,220 to 2,872 triangles (cap raised 2,500 -> 2,900, rule
  `person_cost`). Head at 6 m: 15 px (was 21): the face reads less from afar; item 2 answers with the body.
- DONE (B) 02:11 "HELLO READY": every person, the cat and the scruffy dog are `greetable` and answer (table below).
  Rules 22/22 (`hello_contract`, `hello_answers`, `hello_second`, `hello_take`, `hello_animals`, five new acts in `person_acts`).
- DONE (C) 02:19 EXTRAS: `CastExtras` (game/cast/extras.gd), six looks on the cheap build, ONE mesh for all.
  Rules 24/24 (`extras_cost`, `extras_walk`; channels `lean`, `behind` in `person_channels`).
- DONE item 1 02:23 LIFE: breathing, weight from foot to foot, glances, a fidget of their own, the head follows the
  dog within 8 m, the body turns to her when she stops in front, a walk of their own. Rules 28/28 (`idle_alive`,
  `head_follows`, `turns_body`, `walk_styles`).
- DONE item 2 02:31 MOODS AND THE FOUR LEVELS: mouths that change shape (wide smile with teeth, O, flat line,
  frown), bigger brows, cheeks that lift with a smile, shoulders up when cross or worried, a lean to her when fond;
  `set_friend(0..3)`: stranger, knows her, friend, best friend, each its own outline. Rules 30/30 (`mouth_shapes`,
  `friend_levels`).
- DONE item 3 02:34 DOWN TO HER LEVEL by default (crouch, the old bend, the child kneels; hands on knees); through
  the chase lens at her hello distance the postman's head goes from cut off (-3 px) to 64 px inside. Rules 31/31.
- DONE item 7 02:41 "CROW READY": `game/cast/crow.gd` (CastCrow), 1,076 triangles, 20 bones. Rules 37/37 (six crow rules).
- DONE item 4 02:51 "PUPPY READY": `game/cast/dog_kind.gd` (CastDog, kinds "puppy" 1,568 triangles and "scruffy"
  1,824: the dog next door made cheap, was 8,103). Rules 42/42 (five dog rules).
- DONE item 5 02:55 THE SQUIRREL: `game/cast/squirrel.gd` (CastSquirrel), 1,166 triangles. Rules 46/46 (four squirrel rules).
- DONE item 6 03:02 THE BAKER: role "baker" (and "shopkeeper" now means her too). Rules 47/47 (`baker`).
- 03:05 THE SHOW for sheet 2: `game/cast/cast_show2.tscn` (the town's midday light and sky dome, the chase camera,
  figures stepped by exact game time), 14 shots, `test/cast-shots2.mjs`, `test/cast-sheet2.py`.
- 03:33 LESSON: the rules and the quick look synced into the BUILD's project folder; one ran while a web build was
  exporting and reset its start scene, so the 03:17 build served the dog's room. They now use `$SCR/rules`.
- 03:47 "OLD LADY READY", "CHILD READY", "POSTMAN READY" (after seeing them in the browser); "PUPPY READY" 02:51 and
  "CROW READY" 02:41. 04:49 `sheets/cast-2.png` complete (14 shots) and opened: what it shows and the straight
  answers below. 04:51 hands on the knees fixed (e562acfb6); `bend,worst` retaken 05:06, the sheet recomposed.
- ALL EIGHT ITEMS AND A, B, C DONE. Rules 47/47.
- NEXT (a later shift): the puppy's tumble and the baker's puff
  read better (a darker ground patch, a bigger puff); friendship 1 and 2 further apart (a small wave at 1?); the
  extras' look at a person close up is plain (no mouth, dot eyes) by design.
- To rebuild sheet 2: `BB_SCRATCH=/tmp/biscuit-scratch-cast BB_SCENE=res://cast/cast_show2.tscn tools/build-web.sh`,
  serve as below, then under the lock `node test/cast-shots2.mjs idle_a,idle_b,level_0,level_1,level_2,level_3,bend`,
  `... puppy,wall,baker,door`, `... extras,worst,cap` (each under two minutes), then
  `python3 test/cast-sheet2.py /tmp/biscuit-scratch-cast/shots <faces.png> sheets/cast-2.png` (faces: the quick look).
- Quick look (no browser): `POSES=x.json test/cast-look.sh out.png "pose:view"`; rules `test/cast-rules.sh` (17/17).
- First shift (4 Dec): the cat ("CAT READY"), the person kit, five residents, the scruffy dog, the show, sheet
  `sheets/cast.png`. The skeleton re-attach fix (a14343df2) stands.
- To rebuild the pictures: `BB_SCRATCH=/tmp/biscuit-scratch-cast BB_SCENE=res://cast/cast_show.tscn tools/build-web.sh`,
  `BB_SCRATCH=/tmp/biscuit-scratch-cast BB_PORT=8962 tools/serve.sh start`, then under the lock
  `BB_SCRATCH=/tmp/biscuit-scratch-cast BB_PORT=8962 flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/cast-shots.mjs`,
  then `python3 test/cast-sheet.py /tmp/biscuit-scratch-cast/shots <faces.png> out.png`.

## STEP 10, SHIFT 6 (brief 128): what the other lanes call, and what is asked of them
- STORY: `old_lady.perform("tut_tut", dog)` (3.9 s) and leave the guilty mood to her: she calls the dog's
  `hear_person` and `set_mood("guilty", 1, 2.6)` so the DOG lane's hopeful wag lands while she fights her grin,
  and `set_mood("pleased", 1, 1.2)` at the ruffle. Your own later `set_mood("guilty", 1, 4)` would push the wag
  past her laugh. Put the dog within ~0.9 m of her for the ruffle (she reaches 0.6 m). Friendship markers:
  `marks.met(node)` on a first hello, or the DOG lane's `said_hello` does it once `marks.dog` is the dog.
- DOG (13:45 replaces the 11:22 ask): THE BEAT LENS. frame_two for a grown-up's beat and the dog: today it aims
  at the lower + 0.7 m from 2.3 m, 0.3 m over: her head touches the top edge, her raised arm and the bubble
  leave the frame, she is in profile, her face ~25 px. ASKED: when `a.has_method("frame_points")` (every
  CastPerson has it), keep IN the frame her `frame_points()` (top of her head, both fingers, her hips; world
  points, read every frame) plus the dog's head (+0.12 m) and chest (feet + 0.2 m): aim at the middle of
  their box; the lens at the dog's eye height (feet + 0.55 m), on the side you pick swung 0.35 rad (20 deg)
  toward the dog (14:20, SEEN: at 34 deg the back of the dog's head fills the middle; at 20 both faces read
  at the wag: her glasses and eyes bent to the dog, the dog's eye and muzzle looking up; at 0 both in profile,
  best at the ruffle); distance = the least that keeps every point inside
  the frame with 12 % to spare (FOV 55, the screen's own aspect), clamped 1.3 to 2.6 m; eased at your own
  rate (1 - exp(-4 dt)). The lens then BREATHES with the beat: 1.88 m at the gasp, 1.84 at the finger
  wound up over her head, 1.33-1.41 m bent down to the dog for the wag, the fight, the laugh, the ruffle.
  Show 5's `_fit_beat` (game/cast/cast_show5.gd) is the whole of it in 30 lines: copy it. Still your
  `_free()` pull-in against walls.
- TOWN: (1) lamps at the residents' night places, CastRounds.NIGHT_LIGHTS (the postman's porch lamp over his
  door, her table lamp by her window, a lamp over her door: where, colour, reach, strength); (2) the rose arch's
  bush by her door in the `cam_fade` group (it fills a third of every two-shot at her door).
- WORLD (the rim, exactly; 13:50): from the cast you need nothing more than is there: every cast body's
  meshes on layer 20 (`CastRig.CAST_LAYER`, bit 19, still on layer 1) and the ONE shared material's
  `CastRig.rim_all(s)` (you call it: night 0.35, evening 0.2, dream 0.25, else 0.06; keep those). Your
  RimCast (night 0.5, evening 0.25, from behind toward the lens, following `_rim`) is what the night face
  rows of sheets/cast-evening-2.png were measured under (show 5 wears YOUR step 10 light, full look, from
  biscuit-world-dec04 42f8a8345, put in a scratch copy only; my stand-in rim is dark when yours is there).
  What the cast needs from the LIGHTS (not the rim): CastRounds.NIGHT_LIGHTS, the three places someone
  stands at night: the postman's porch lamp over his door (15.0, 2.35, -3.35), her table lamp (-0.35, 1.25,
  -6.75), a lamp over her door (-1.15, 2.3, -4.45): warm, 3.2-4.5 m reach, no shadow (each is one omni: 3
  lights). Your full look has 3 street lamps on Home ((17.0, 4.0, 5.37) is the nearest to his step: 8 m off,
  it does not light him). The cheap build starts at 8 m (was 10) for your over-cap evening street.
- SOUND: new voice ids: `<role>.call` (a best friend's hail from 12 m, CastWords "call"), and "hail".
- WORLD (15:30, replaces the cast-fill ask): NOTHING new to add for night faces: the cast's own night face rides
  `CastRig.rim_all` (you call it each part; rim >= 0.3 = night raises the faces' own fill 0.55 -> 1.2). Keep
  calling it with 0.35 at night. Measured under YOUR night (full look, 42f8a8345) before it: 23 of 30 faces under
  the floor. Your porch lamps hang over the doors, BEHIND whoever stands there: they light hair and shoulders,
  never a face (that is why the face carries its own fill).
- TOWN (15:30): (1) the rose arch's bush by her door into `cam_fade` (it fills the left third of the two-shot at
  the gasp); (2) from straight across the road the postman's left gate pillar (its ball) hides his chest in his
  doorway at night: a lower pillar cap, or his step a little to the right, if you agree.
- STORY: nothing new to call. The beat is the same 3.9 s `perform("tut_tut", dog)`; she now comes half up for
  the laugh (k .63-.76) and goes back down for the ruffle (.8).

## STEP 10, SHIFT 6: decisions made alone (brief 128)
- The beat lens's numbers (12 % to spare, 1.3-2.6 m, the dog's eye height, 20 degrees toward the dog) are mine,
  chosen from four swings shot side by side (0, 20, 34); the DOG lane may tune them.
- The night face is a fill in the cast's own shader on the part hook, NOT a light WORLD adds: free, my lane, and
  no wait on another lane. Its value 1.45 is from a sweep (1.0 / 1.2 / 1.45 / 1.7); 1.7 made the darker faces as bright at night
  as at noon.
- At night the postman STANDS in his doorway instead of sitting on his step (the book says "on his step").
- The bubble's words are capped at 26 px on the screen (the close lens made them 53 px).
- The pictures wear the WORLD lane's step 10 light (42f8a8345) copied into a scratch copy only, never committed.

## STEP 10: COSTS (browser, 844 x 390, the page's own counts for the WHOLE view; HOME as laid without the
## town's reactions; the WORLD lane's evening/night; the cast present)
| View (show 5) | Draw calls | Triangles | Note |
|---|---|---|---|
| Evening street, everyone out, from x 7.4 (run 9, BEFORE the far build) | 70 | 64,716 | OVER the 60,000; the cast 19,944 |
| Evening street from x 12 (run 10, people beyond 10 m on the cheap build) | 71 | 53,922 | the cat, the cottage, the catch game, the gardener |
| A hello, chase lens (run 11) / from the side (run 14) | 55 / 63 | 56,131 / 55,361 | |
| "Tut tut" two-shot with the whole street built (run 10) / alone (run 12) | 47 / 50 | 49,861 / 50,921 | the bubble 2 draws |
| The empty plate (run 11, old frame) | 59 | 48,859 | the meal 2 draws |
| Night, everyone in but two (run 11) | 55 | 38,167 | |
| Worst: low in the road into the sun (run 11) | 69 | 59,405 | the closest to the cap |
The cast's own: a person 2,614-2,962 triangles near, 828-978 beyond 10 m; the puppy 1,568; the squirrel 1,166;
the cat 2,826; ALL the friend markers 1 draw (2 triangles each); a bubble 2 draws; the meal 2 draws (~450).
Each figure 1 draw + 1 shadow draw within 3 m (a 12-triangle blob beyond).

## STEP 10: Asked of the other lanes (5 Dec, shift 5; for the WORLD take)
- **STORY:** (1) add ONE `CastRounds` under HOME (`var r := CastRounds.new(); home_world.add_child(r);
  r.populate()`); it is a `day_listener` and in `remembers`. Your old lady and cat stay yours: their spots are
  `CastRounds.spot("old_lady"/"cat", part)`; to let the rounds walk your CAST old lady: `r.adopt("old_lady", lady)`,
  then `r.visit("old_lady", "lady_door", face)` when the cat calls and `r.come_back("old_lady")`. (2) The meal:
  `var m := CastMeal.new(); corner.add_child(m); m.position = CornerWorld.PLATE - Vector3(0, 0.01, 0); r.meal = m`;
  `m.take()` at the steal; when she finds it: `lady.perform("gasp")`; caught: `lady.perform("tut_tut")` (4 s);
  `lady.perform("laugh")`. (3) Friend markers: ONE `CastFriendMarks` (`marks.dog = dog; marks.watch_rounds(r);
  marks.watch(lady); marks.watch(cat)`), and on every friendship change `marks.set_step(node, level)`. (4) The
  cat's walk, one line in `story_cat._walk_to` callers: `_walk_to(CastCatWay.next(p, target), spd, dt)`, and
  `cast_adapter` can call `body.set_trust(level)` (the tail reads at 8 m). (5) Every word: `CastWords.LINES`
  (37 lines, 4 words at most, `CastWords.sound(role, what)` for the SOUND lane); the owner's question 5 is one
  switch, `CastWords.WORDS_ON`.
- **SOUND:** each `voice(what)` signal of a person is `CastWords.sound(role, what)` ("old_lady.tut_tut",
  "old_lady.gasp", "old_lady.laugh", "<role>.hello" ...): one file each when the owner's files come.
- **WORLD:** the look's rim hook is on every cast body (`set_rim`, layer 20, asked in NOTES-world). The markers
  are 1 draw call; a bubble 2 while it shows; the meal 2.
- **TOWN:** the rounds walk HOME's pavements by numbers (Z_N 3.9, Z_S 11.3, the gates at x -1.15, 8.3, 15.0,
  10.2, -4.6, the baker's door 45.0): say if a gate or a front moves. A lamp, a bin or the postbox on a walking
  line is walked through (the rounds do not collide).
- **DOG:** the two-shot of the "Tut tut": she stands on her step facing the path; the dog 1.3 m in front of her
  frames well from the side (show 5's tut shots).

## SHEET 3 (`sheets/cast-3.png`): what it shows, what is wrong, the straight answers

Five browser runs on one shared lock (the page closes itself after about six shots; two builds were replaced
between runs after looking found faults, the served index.pck's md5 checked each time). Costs from the browser:
the eight people of the level strips with the dog, ground and sky: 23 draw calls, 44.5k triangles (the far ones
on blob shadows by themselves); four faces under a porch: 19 and 34.9k; one person on a bench: 17 and 21.6k.

Found by looking and FIXED during the shift (each a commit): the best friend's open arms were a straight T at
1.0 s (60d551250); the friend's call did not read from the front (a palm-up beckon); every curly head's hair cap
covered the eyes and brows (the child in sheet 2; a black face in run 1) and a dark face lost its features in
shade (ed0a69526); the show's bench faced the wrong way and the cat hid behind the dog (show only); the seated
skirt hung down through the bench (d45924387, better, not right).

STILL WRONG in the sheet:
- The darkest face (sRGB 0.33/0.21/0.15) in shade keeps its eyes but its mouth nearly goes; at 4 m a face is
  22 px tall and its features 2 to 4 px: happy and fond differ by the tilt and the eyes, which a child may miss.
- Seated, the back of the skirt still hangs a little below the seat (seen from behind, low).
- From the player's chase camera, the dog's own body hides most of what a person does at her face (the seated
  pat, the biscuit at her mouth): the DOG lane's two-shot (camera to her side) is what makes those read.
- The sleeping cat at 3.4 m is a small grey shape lying down; "asleep" needs it closer or the two-shot.
- The old lady bending to give: her face stays high above the dog's (she bends from the waist; the crouchers'
  faces come to within 0.4 to 0.55 m of a dog's head).

- THE FRIEND STRIP in the sheet shows the beckon BEFORE its last fix: the postman's free arm held out sideways for
  the whole two seconds (it read as an arm stretched out; `no_straight_arms` missed it because the elbow is bent
  edge-on to the lens). Fixed after the last browser run (2e9398ddb + the next commit: the hand stays forward at the
  waist), seen only in the quick look, not in the browser: five runs were queued ahead and the two hours were up.

Straight answer, "is there any frame left in which a person looks like a broken model?": yes, one, the friend
strip's sideways beckon, fixed after the sheet but not re-shot. Otherwise none after the fixes. The nearest is the best friend's open arms at about 1.0 s seen from an angle (wide,
elbows bent, a crouch): a welcome, not a T. No arm is held straight out for more than a second anywhere the rule
`no_straight_arms` drives (every resident, every level, the approach, the settle and a hello). Not checked: other
lanes' scenes driving acts with their own points.

## SHIFT 3 (5 Dec 05:40 to 07:40): what changed for the other lanes

| For | What | How |
|---|---|---|
| STORY | friendship shown by what they DO | `set_friend(0..3)` as before; on her approach (within 5 m, re-armed beyond 7.5 m) each plays its reaction once: 0 `notice`, 1 `nod_lift`, 2 `call_pat`, 3 by role (`clap` old lady, `open_arms` postman, `dance` child, `slap` gardener, `delight` baker/shopkeeper; seated: arms-only). Signal `reacted(level, what)`. `react(level)` plays it now (when a level goes up). `react_near = false` turns it off. The held open-arms stance is gone |
| STORY | the old lady's bench | `set_pose("sit")`, channel `seat`, `set_knitting(true)`; a hello from the seat; `act("take", 0, point)`; `act("treat_up", 0, dog_head)` |
| STORY | the cat asleep | `set_pose("curl")` + `set_mood("sleepy")` |
| STORY, SOUND | a friend's greeting | signal `voice("greet")` at a friend's or best friend's reaction (a file from the SOUND lane) |
| DOG | the hello | `greet_spot()` now has the face's height at the hello (`greet_height()`): flatten y for distances. A person takes what she `give()`s by itself (polls `giving()` and `give_at`). What a person holds out: `offering()`, `offer_point()`, `hand_over()` -> Node3D "CastTreat" (meta "what"), signal `given` |
| WORLD | shadows | every cast figure set to a "real" shadow takes the blob beyond 3 m from her by itself (`auto_shadow`) |
| WORLD | the material | the cast's one material is now a small ShaderMaterial (the old StandardMaterial3D's look + the face's own light from the vertex alpha). Same draws. One more shader to compile on the first frame |
| everyone | sizes | the squirrel is 1.65 x life, the crow 1.75 x |

## RESIDENTS READY TO ADOPT (for STORY: one line each to wear them)

Each is `CastResidents.make(role)`, then `add_child`; move the node; everything below is by itself unless named.

- **POSTMAN READY** (`postman`, 2,862 triangles): tall and thin (1.84 m), a red jacket with a white collar and brass buttons, navy trousers, a peaked cap with a badge, the satchel across him, letters in his right hand. Mood `nervous` (his own: the friendship looks show over it); a BRISK stride, arms swinging; he settles his strap; his gesture `glance` (over his shoulder). Down to the dog he CROUCHES, hands on his knees (his head from cut off at the top of the chase frame to 64 px inside). Hello: a pat, then a letter held down to her mouth (`offers("letter")`); a second hello, he tips his cap. A thing in her mouth: he holds out a hand as she comes and takes it on the hello (`took(item)`).
- **CHILD READY** (`child`, 2,868 triangles): a girl of about eight (1.27 m), curly black hair, a yellow T-shirt with a blue stripe, blue shorts, red trainers with white soles, her red ball in her right hand. Mood `happy`; she SKIPS; rocks on her toes; her gesture `bounce`. Down to the dog she KNEELS. Hello: a pat, then she stands and THROWS the ball about 6 m (`threw(to)`, a `CastBall` that lands and rests in the group `cast_ball`; `show_held("r", true)` puts the ball back in her hand); a second hello, both arms up in a jump (`jump_arms`). At friendship 0 the ball is behind her back.
- **OLD LADY READY** (`old_lady`, 2,872 triangles): short and round (1.56 m), white bun, glasses on a chain, a lilac cardigan open over a cream blouse with buttons, a navy skirt with a darker hem, thick tights. Mood `kind`; small quick steps with a sway; she rubs her hands now and then; her gesture `laugh` (whole body). Down to the dog she BENDS at the waist, hands on her knees. Hello: a pat, then a biscuit held to the dog's mouth (`offers("biscuit")`); a second hello, a scratch with both hands and both hands to her cheeks ("Well I never"). The four friendship looks as in the table. For the STORY's table round and her window: `set_pose("sit")` with `seat`, `act("eat")`, `act("tut")`, `act("shoo")`, `look`.
## COSTS (5 Dec): each member with and without a real shadow

| Member | Triangles | With a real shadow: draws, triangles | With a blob: draws, triangles |
|---|---|---|---|
| old lady | 2,872 | 2, 5,744 | 2, 2,884 |
| postman | 2,862 | 2, 5,724 | 2, 2,874 |
| child | 2,868 | 2, 5,736 | 2, 2,880 |
| gardener | 2,542 | 2, 5,084 | 2, 2,554 |
| baker | 2,896 | 2, 5,792 | 2, 2,908 |
| anyone plain | 2,426 | 2, 4,852 | 2, 2,438 |
| the cat | 2,826 | 2, 5,652 | 2, 2,838 |
| the puppy | 1,568 | 2, 3,136 | 2, 1,580 |
| the dog next door (CastDog, cheap) | 1,824 | 2, 3,648 | 2, 1,836 |
| the dog next door (old, the dog's own body) | 8,103 | 2, 16,206 | 2, 8,115 |
| the crow | 1,076 | 2, 2,152 | 2, 1,088 |
| the squirrel | 1,166 | 2, 2,332 | 2, 1,178 |
| eight extras (one merged mesh) | 6,422 | 2, 12,844 | 2, 6,518 (one MultiMesh of 8 blobs) |

The book's cap near her (four people and three animals) with the heaviest of each and real shadows: four people
11,498 + cat 2,826 + puppy 1,568 + crow 1,076 = 16,968 triangles, 7 draws; with the shadow pass 33,936 and 14 draws.
With blob shadows for all seven: 17,052 triangles, 14 draws (7 of them 12-triangle blobs). Add the dog (8,000 to
10,000, and its shadow) and the place. Eight extras: +2 draws and 6,518 triangles (blobs). Measured in the browser
(the `cap` view: the seven with real shadows, eight extras, the dog of shapes, ground and sky): 23 draw calls,
56,128 triangles.

## LIFE: what every person does by themselves (item 1)

With `idle` true (the default; the rule tests turn it off): breathing (the chest rises about 3 to 4 mm, about 15
breaths a minute, each their own rate), the weight on one foot then the other every 3.5 to 8 s (hips over the
foot, the other knee soft), a glance about every 3 to 8 s (eyes first, then the head), and every 7 to 14 s a fidget
that is theirs: the old lady rubs her hands, the postman settles his satchel strap, the child rocks on her toes,
the gardener rubs his chin, the shopkeeper taps his fingers on his folded arms, the baker smooths her apron, anyone
else a hand to a pocket or a scratch of the head. Each person has their own seed: six standing together are never
in step (rule `idle_alive`). Whatever `idle` says: within `FOLLOW` (8 m) the head and the eyes follow the dog
(rule `head_follows`); when she has stopped (0.6 s) within `TURN_R` (2.6 m) in front of them, the body turns to her
and turns back when she goes (rule `turns_body`; the root bone turns, never the node). The walk is theirs (spec
`walk` or by role): `small` (the old lady: short quick steps, a sway), `skip` (the child: a hop off each foot, knees
high), `brisk` (the postman: a long stride, arms swinging, elbows bent, upright), `stroll` (the gardener: a roll).

## MOODS AT SIX METRES AND THE FOUR FRIENDSHIP LOOKS (item 2)

The face: the mouth changes SHAPE (rule `mouth_shapes`): `smile` 1 is a wide U with the corners up and out and the
teeth showing, `mouth_open` with no smile an O (corners in, round), 0 a flat line, -1 a frown (corners down). Brows
are bigger and move more; cheeks lift with a smile. The body joins in: shoulders up when cross or worried; a lean
toward the dog when kind or fond and she is near.

`person.set_friend(level)` (the STORY owns the number; -1 = unset, the mood's own stance as before):

| Level | Standing look (reads by its outline at 6 m) | Face |
|---|---|---|
| 0 stranger | turned well away (side-on), arms folded (or hands behind if they hold things), chin up, a little back; the head still turned to watch her | cool: brows down, no smile |
| 1 knows her | facing, arms easy at the sides | a small smile |
| 2 friend | hands clasped in front (what they hold held to the chest), head on one side, leaning to her | a warm smile, soft eyes |
| 3 best friend | arms open wide, leaning to her, up on the toes now and then | beaming, the teeth showing |

The levels show while the mood is neutral, kind, happy or the resident's own (`role_mood`: the postman's nervous);
a cross or worried moment shows over them. A shopkeeper unfolds his arms from friend up. Rule `friend_levels`.

## DOWN TO HER LEVEL (item 3): the default

When she has stopped (0.6 s) within `DOWN_R` (2 m) in front of or beside a person, they come down to her by
themselves: a grown-up crouches (heels down, hands resting on the knees), the old lady bends at the waist with her
hands on her knees, the child kneels with her hands on her thighs. They stand again when she goes. A stranger
(`set_friend(0)`) stays up. `down_to_her = false` switches it off for a person the STORY wants standing. Rule
`down_default`, through the chase camera's own numbers (2 m boom, 0.79 m up, pitch -9, FOV 58, 844 x 390) with
her 0.9 m from them: the top of the head standing / down, in pixels from the top of the frame: postman -3 / 64,
gardener 10 / 74, old lady 36 / 71, child 76 / 115.

## HELLO: the contract, the CAST side (for DOG, STORY, WORLD)

Every person (`CastPerson`, so every resident), the cat (`CastCat`) and the scruffy dog join the group
`greetable` when they enter the tree and keep the common brief's calls: `on_dog_hello(dog)`, `greet_spot()`
(where she should stand: 0.8 m in front of a person, 0.45 m of the cat, 1 m of the dog), `hello_kind()`
(`pat` the cat and anyone plain, `play` the child and the other dog, `give` the old lady, postman,
shopkeeper/baker, `ask` the gardener). `hello_enabled = false` switches a figure's own answer off (a STORY brain
that answers itself); `greetable = false` before it enters the tree keeps it out of the group.

What a PERSON does on `on_dog_hello(dog)` (about 4 to 6 s; `hello_step` is "" again when done):
1. turns the body to her (the root bone, not the node) and steps up to 0.9 m toward her if she is far;
2. gets DOWN to her: a grown-up crouches (head from about 1.6 m to 1.1 m: in the chase camera's frame), the old
   lady bends at the waist (1.44 m to 1.12 m), the child kneels; the feet stay planted (leg IK);
3. a hand comes down to her head: a pat (first hello) or both hands scratching behind her ears (a second);
4. the one thing that is theirs, then up: the old lady holds out a BISCUIT (a little biscuit appears in her hand),
   the postman holds a LETTER down to her mouth, the shopkeeper/baker a CRUST, the gardener stands and POINTS
   where she may dig, the child stands and THROWS her ball (a `CastBall` flies about 6 m, bounces, rests, in the
   group `cast_ball`, signal `landed(pos)`; the ball in her hand is hidden: `show_held("r", true)` gives it back);
5. a second hello within 25 s: the scratch, then their own gesture from the book: old lady `cheeks` (both
   hands to her cheeks, "Well I never"), postman `tip_cap`, child `jump_arms`, gardener `hmph` (hands on hips,
   chin up, a sniff), shopkeeper/baker `dust` (dusts her hands on the apron). A third and on: a `wave`.
6. CARRYING: when she comes within 2.6 m in front of them with something in her mouth (`dog.carrying`), the
   person holds out a hand, palm up (`wants_items`, default true). A hello then crouches, calls
   `dog.give(hand, 3)`, `dog.hand_over()`, and `item.on_fetched(person.hand_socket("r"))`: the thing is in their hand.

| Signal (person) | When |
|---|---|
| `offers(what, at)` | "biscuit" "crust" "letter" held at her mouth (`at`), "dig" at the spot pointed to: the STORY makes it real |
| `threw(to)` | the child's ball leaves her hand for `to` |
| `took(item)` | the thing from her mouth is in the right hand |
| `hello_answered(answer)` | the end of each answer: "biscuit" "letter" "crust" "dig" "ball" "pat" "take" or the gesture or "wave" |

The dog: `CastRig.the_dog = dog` once per scene, or the cast finds the node named "Dog" itself (once a second at
most). Her head and mouth come from `dog.body.head` / `dog.body.mouth`. The dog's own calls used, all guarded with
`has_method`: `greet(seconds, point)`, `play_bow` (the other dog), `give`, `hand_over`.
The cat: `rub` (friendly), then `purr`, then `wash`. The scruffy dog: a play bow (channel `bow`), then a
helicopter tail and a bark, then an ear scratch, merged over whatever channels its driver sets.
New acts on every person: `throw` (at a point), `cheeks`, `tip_cap`, `jump_arms`, `hmph`, `dust`, `give` and
`take` (a hand held out to a point, palm up). New calls: `hand_socket(side)`, `show_held(side, on)`.

## EXTRAS: the contract (for TOWN, CITY, WORLD)

`var x := CastExtras.new(); x.setup(path, windows, 8); parent.add_child(x)`. `path`: world points through a
place; the extras walk it end to end and back, spread out, alone or in twos (extras 2 and 3, 6 and 7 walk side by
side, now and then looking at each other). `windows`: `[[a point by the path, the point they look at], ...]`:
passing one, an extra (sometimes) stops 3 to 5 s, turns to it, leans in with hands behind the back. The dog within
8 m: the head turns to her and a small smile. Each extra is a child `Extra<n>` (a `CastPerson`), greetable (a pat
and a smile; the crowd holds it and its partner still while it answers).

| | Eight extras |
|---|---|
| Triangles | 6,422 (six looks: 846, 822, 778, 884, 742, 682; the cheap build, spec `"lod": 1`) |
| Draw calls | **1** for all eight (one merged skinned mesh on one skeleton of 272 bones) |
| Shadows | `"blob"` (default): +1 draw, 96 triangles (one MultiMesh of soft discs); `"real"`: +1 draw of 6,422; `"none"` |
| CPU | each extra posed every second frame |
| Bounds | one box round the whole path (+3 m): the crowd is drawn whenever any part of the path is in view |

They are counted apart from the book's cap of four people and three animals near her. New person channels for
anyone: `lean` (0..1, a lean from the hips) and `behind` (0..1, hands clasped behind the back). New spec key
`"lod": 1` (the cheap build: same bones and pose, about 800 triangles) for anyone far away.

## THE PUPPY AND OTHER DOGS: the contract (for STORY, WORLD and the DOG lane's kinds of dog)

`var pup := CastDog.new("puppy"); parent.add_child(pup)` (or `CastDog.new("scruffy")` for the dog next door, now
cheap). Kinds are DATA (`CastDog.KINDS`: withers, body, head, muzzle, ears "drop"/"fold", legs, paws, tail, colours,
a wire coat): a new kind of dog is a table entry, never a new body (the owner, 5 Dec: "a lot of kinds of dog").
The puppy: all paws and ears, a big head, a tricolour coat (white, a black saddle, tan ears and face, a white
blaze), a green collar; never ginger. No brain: move the node; under 0.8 m/s it walks, under 2 trots, faster it
BOUNDS (front paws together, then the hind), its ears flopping on a spring and its bottom wiggling.

| Call | Means |
|---|---|
| `set_mood(m)` | `happy`, `excited` (the puppy's default: tail going, ears up, tongue out), `calm`, `sad` (behind the gate: ears down, tail low, head low), `sleepy` |
| `set_pose(p)` | `stand`, `sit` (rump down, every paw on the ground), `lie` |
| `act(name, seconds := 0, at = null)` | `bounce` 1.6 s (front paws hopping, tail flat out), `tumble` 1.9 s (the book's gesture: the front paws fold, over onto his side with his legs going, up again with a head shake), `bow` 1.6 s (play bow), `tug` 2.4 s (braced, rump low, head shaking side to side: a rope in `mouth_socket()`), `sit` 1.1 s (sits when told and is up again at once), `yap` 0.8 s (two squeaky yaps: signal `yapped` each), `spin` 1.4 s (a circle after its tail), `shake` 1.0 s (the whole-body shake). False for an unknown name |
| `mouth_socket()` | a node in the mouth: a rope, a slipper, a ball |
| hello | greetable, `hello_kind()` "play"; the puppy: `bounce` (and asks her to play bow), then `tumble`, then `yap`; the dog next door: `bow`, then `spin`, then `shake` |
| `set_shadow`, `set_far`, `cost()`, `idle` | as the cat |

| Channel | Range | Moves |
|---|---|---|
| `ear_l`, `ear_r` | -1 back .. 0 hanging .. 1 perked | each ear (they flop by themselves when it moves) |
| `tail_wag`, `tail_up` | 0..1, -1..1 | the wag (its rate grows with it); the tail's carriage |
| `look` | Vector3 | neck and head turn to it |
| `mouth`, `tongue` | 0..1 | the jaw; the tongue out (panting opens the mouth a little) |
| `blink`, `crouch`, `head_tilt`, `bow` | 0..1 (tilt -1..1) | the eyes; low and braced; the puppy's head on one side; the play bow held |

**Cost:** puppy 1,568 triangles, scruffy 1,824 (the old scruffy, the dog's own body recoloured: 8,103), 29 bones,
1 draw + 1 shadow draw (or a blob). The old `scruffy_dog.gd` stays for the lineup until WORLD switches to
`CastDog.new("scruffy")`. Rules `dog_cost`, `dog_channels` (11, both kinds), `dog_acts` (8, the yaps, the hellos),
`dog_poses` (sit, bow), `dog_gait` (walk, trot, bound).

## THE SQUIRREL: the contract (for STORY)

`var sq := CastSquirrel.new(); parent.add_child(sq)`. A grey squirrel (grey-brown, a white belly, a pale ring
round each big dark eye, a bushy tail bigger than itself with a silver fringe), `SIZE` 1.3 times life: on a 1.8 m
wall top 8 m ahead of the chase lens it is 49 x 15 px side-on. No brain: move it along wall and fence tops; under
0.6 m/s it walks, faster it BOUNDS (the hips rocking, the tail trailing low).

| Call | Means |
|---|---|
| `set_pose(p)` | `stand`, `sit` (up on its haunches, the front paws at its chest, the tail rising behind) |
| `act(name, seconds := 0, at = null)` | `freeze` 1.6 s (stops dead, upright, ears up, perfectly still), `flick` 0.9 s (the book's three jerks of the tail; signal `flicked` each), `chatter` 1.4 s (the jaw going fast, the tail waving, "chk-chk-chk": signal `chattered` each burst), `nibble` 2.0 s (paws to its mouth, nibbling), `hold` 2.2 s (holds a shiny thing up in its paws, turning it: put it in `paws_socket()`), `leap` 0.7 s (move the node by `air_k()` along `CastSquirrel.arc(a, b, k, h)`), `dig` 1.6 s (burying a nut), `scratch` 1.2 s. False for an unknown name |
| `paws_socket()` | a node between its front paws |
| hello | greetable, "play": first it `chatter`s at her, then `flick`s its tail, then `leap`s away (tag!) |

| Channel | Range | Moves |
|---|---|---|
| `tail_up` (default 0.75), `tail_curl` (0.6), `tail_flick` | 0..1 | up over its back like a question mark; curled; flicking |
| `look` | Vector3 | neck and head |
| `ears` (0.3), `crouch`, `blink`, `mouth` | 0..1 | |

**Cost:** 1,166 triangles, 28 bones, 1 draw + 1 shadow draw (or a blob). Rules `squirrel_cost`, `squirrel_channels`
(8), `squirrel_acts` (8, the signals, the hello), `squirrel_gait`.

## THE CROW: the contract (for STORY and the animal-friends design)

`var crow := CastCrow.new(); parent.add_child(crow)`. Glossy blue-black, a bright eye (a big glint and a pale
ring), a thick slightly hooked beak, the four fingered primaries of a crow, a long square tail. `SIZE` 1.45 times
life so it reads on a wall top: side-on on a 1.8 m wall 8 m ahead of the chase lens it is 67 x 19 px (life-size
would be 46 x 13), at 4 m 137 x 41 px (rule `crow_reads`). No brain: move the node; under 0.7 m/s it walks (legs in
turn, the head bobbing), faster it hops (both feet). The feet at y = 0: stand it on any top.

| Call | Means |
|---|---|
| `set_mood(m)` | `calm`, `curious` (the head on one side, tail a little up), `pleased` (puffed, tail fanned and up), `wary` (low, sleek, tail down) |
| `set_channels(dict)` | the channels below; a missing key falls back to the mood |
| `act(name, seconds := 0, at = null)` | `hop` 0.45 s (both feet; move the node by `air_k()`), `caw` 1.5 s (three caws: head forward, beak wide, tail flicks; signal `cawed` each), `fly` 1.6 s (spring, wings out, beats, a flutter to land; move the node along `CastCrow.arc(from, to, air_k(), h)`), `land` 0.8 s (the flutter alone), `pick` 1.0 s (bends to `at`, the beak closes: signal `picked(at)`), `drop` 0.6 s (beak opens, a shake: `dropped`), `peck` 1.2 s (three jabs at `at`: `pecked(at)` each), `tug` 1.6 s (grips `at` and pulls back twice, wings half open for balance: `tugged(at)` each pull: a latch, a peg), `strut` 2.4 s (chest out, tail up and fanned, high steps, head bobbing: pleased with itself), `tilt` 1.6 s (the clever look, one side then the other, an eye on `at`), `bob` 1.0 s (a bow). False for an unknown name |
| `air_k()`, `CastCrow.arc(a, b, k, h := 0.6)` | 0..1 in the air during `hop` and `fly`; the arc from perch a to perch b (feet points), peaking h above the higher (rule `crow_fly`) |
| `beak_socket()` | a node at the beak's tip: reparent what it carries there (identity transform) |
| hello | greetable, `hello_kind()` "ask"; first a `tilt` at her, then a `bob`, then a `caw` |
| `set_shadow`, `set_far`, `cost()`, `idle` | as the cat (idle: blinks and the head tilting now and then by itself) |

| Channel | Range | Moves |
|---|---|---|
| `head_tilt` | -1..1 | the clever sideways tilt |
| `look` | Vector3 | neck and head turn to it |
| `beak` | 0..1 | the lower beak opens |
| `wings` | 0 folded .. 1 spread | rolled flat and swept out |
| `flap` | 0..1 | wing beats (with folded wings: the flick of a crow's wings) |
| `tail_fan`, `tail_up` | 0..1, -1..1 | the tail spreads; up or down |
| `crouch`, `puff`, `blink` | 0..1 | low on bent legs; feathers fluffed; the eyes |

**Cost:** 1,076 triangles, 20 bones, 1 draw + 1 shadow draw (or a blob). Rules `crow_cost`, `crow_channels` (10),
`crow_acts` (11 acts and their signals, the beak socket, the hello), `crow_fly`, `crow_reads`, `crow_gait`.

## THE CAT: the contract (for the STORY lane)

`game/cast/cat.tscn` is one Node3D with `cat_body.gd` (class `CastCat`, extends `CastRig`). Or in code:
`var body := CastCat.new(coat); parent.add_child(body)`. It has no brain: whoever owns the cat moves the node
(position and yaw), and the legs follow the node's own speed by themselves (walk under 1 m/s, trot under 2.4,
run above). Everything else is these calls and channels. Local -Z is forward, the feet at y = 0.

| Call | Means |
|---|---|
| `CastCat.new(coat)` / `set_coat(n)` | 0 silver tabby (green eyes), 1 black and white (yellow eyes), 2 cream with dark points (blue eyes). Never ginger: ginger is the dog. `set_coat` on a made cat rebuilds its mesh (do it once, not per frame) |
| `set_pose(p)` | `"stand"` `"sit"` (the tail wraps round its side by itself when calm) `"loaf"` (paws tucked) `"crouch"` (low, the watch before a pounce). Blends in about 0.3 s. Moving or most acts stand it up by themselves |
| `set_mood(m)` | `"calm"` `"friendly"` (tail straight up and hooked, soft eyes, ears forward) `"cross"` (ears flat out, tail low and lashing, slanted narrow eyes, slit pupils, a little puffed and low) `"scared"` (ears flat, tail down, round pupils, crouched) `"playful"` (round pupils, ears up, tip flicking) `"sleepy"`. Sets the default of every channel below |
| `set_channels(dict)` | any channel below, every frame or once; a missing key falls back to the mood; unknown keys are ignored |
| `act(name, seconds := 0.0) -> bool` | one gesture, its own length if seconds is 0; false (nothing happens) for an unknown name. `"wash"` 3.4 s (sits, licks a paw, wipes it over an ear), `"call"` 1.1 s (the open-mouth miaow, head up), `"purr"` 4 s (slow blinks, kneading front paws if not loafing), `"arch"` 2.6 s (back up, legs stiff, tail up and puffed, ears flat, a hiss), `"pounce"` 1.8 s (crouch, bottom wiggle, leap, land), `"play"` 2.4 s (batting with alternate front paws), `"rub"` 3 s (leans and head-bumps along something, alternate sides each time, tail up), `"jump_up"` 0.95 s, `"jump_down"` 0.8 s, `"bolt"` 1.6 s (scared, running legs) |
| `stop_act()`, `acting() -> String`, `act_k() -> float` | stop now; the current act ("" if none); how far through it (0..1, -1 if none) |
| `air_k() -> float` | during `jump_up`, `jump_down` and `pounce`: 0..1 across the part in the air, else -1. Move the node along `CastCat.hop(from, to, air_k(), height)` while it is >= 0 (from and to are where the feet stand) |
| `set_gait(g)` | `"auto"` (default, from its own speed) or force `"stand"` `"walk"` `"trot"` `"run"` |
| `set_shadow(mode)` | `"real"` (default: the engine's shadow, one more draw of the mesh), `"blob"` (a 12-triangle soft disc, for far away), `"none"` |
| `set_far(far: bool)` | far: the blob shadow and posed every third frame (cheaper on the CPU); near: the real shadow, every frame |
| `cost() -> Dictionary` | tris, draws, shadow draws, blob draws, bones |
| `idle` (bool, default true) | blinks, ear twitches, breathing and a small head sway by itself; the rule tests turn it off |
| `CastCat.hop(a, b, k, h := 0.25) -> Vector3` | a point on a jump from a to b at k, peaking h above the higher end |

| Channel | Range | Moves |
|---|---|---|
| `ear_l`, `ear_r` | -1 flat and out ("aeroplane", cross or afraid), 0 up, +1 pricked forward | that ear |
| `ear_turn` | -1..1 | both ears swivel to a side (listening) |
| `tail_up` | -1 down, 0 out behind a little low, +1 straight up | the tail's root |
| `tail_hook` | 0..1 | the tip hooks over (only on a raised tail: the friendly question mark) |
| `tail_lash` | 0..1 | a travelling side-to-side lash (cross) |
| `tail_wrap` | 0..1 | lying round its side, tip forward (given by itself in a calm sit or loaf) |
| `tail_flick` | 0..1 | the last joints twitching (interested) |
| `look` | Vector3, a point in the world, or absent | the neck and head turn to it (pupils a little first), clamped |
| `blink` | 0 open to 1 shut | the eyes |
| `eye_narrow` | 0..1 | content half-shut or a cross squint (with `eye_slant`) |
| `eye_slant` | -1 soft (happy) .. +1 cross (inner corners down) | the eyes' tilt |
| `pupil` | 0 slit .. 1 big and round (play, fright) | the pupils |
| `mouth` | 0..1 | the jaw opens (a miaow, a hiss) |
| `whisker` | -1 back (cross) .. +1 forward (keen) | both whisker fans |
| `puff` | 0..1 | the fur stands up: body and the tail's root fatter |
| `crouch` | 0..1 | low on bent legs |

**How it costs:** 2,826 triangles, 37 bones, ONE draw call, plus one shadow draw (the same 2,826 triangles again)
with `"real"` shadows, or one 12-triangle blob draw instead with `"blob"`. Ten cats: 10 draws + 10 shadow draws,
28,260 triangles (56,520 counting the shadow pass): so a scene wants two or three cats in the real shadow and
the rest on blobs.

**How big it reads** (rule `cat_reads`, a lens like the chase camera's at 844 x 390): 27 px tall at 6 m, 78 px at
2 m, standing and facing the lens. The dog is about 1.5 times its height.

**One line for the STORY lane:** every tick, `body.story_mode(mode, hop_b.y - hop_a.y)` maps the cat's own modes
(wall, puff, flee, away, back, down, up, hop, rub, follow, to_step, call, fussed, home, to_fish, eat) onto the
body (rule `story_modes`); it acts only when the mode changes. Call `body.act("call")` again at each extra call.

**For `story_cat.gd` (STORY lane, its file, its call):** keep `cat` (the node it moves) and put the body under it
instead of `model` and `tail`: `body = CastCat.new(0); cat.add_child(body)`. Then, by mode: `wall` →
`set_pose("loaf")` (or `"sit"`), `puff` → `act("arch")`, `flee`/`away` → `act("bolt")`, `down`/`up` →
`act("jump_down")`/`act("jump_up")` with the hop placed by `air_k()`, `rub` → `act("rub")` + `set_mood("friendly")`,
`follow` → `set_mood("friendly")` (the legs follow by themselves), `call` → `act("call")` each call, `fussed` →
`act("purr")`, `eat` → `set_pose("crouch")` + `set_channels({"look": fish_pos})`. Drop the lines that set
`model.scale`, `model.rotation`, `model.position` and `tail.rotation`: the body does all of that. The Label3D
bubble stays the story's own.

## PEOPLE: the contract (for STORY, TOWN, WORLD) (kept true 5 Dec)

`CastPerson.new(spec)` (then add it), or a resident: `CastResidents.make(role)` with role `old_lady`, `postman`,
`child`, `gardener`, `baker` (and `shopkeeper`, which now makes the baker). Like the cat, it has no brain: move the
node; the legs walk (under 2.2 m/s, each in their own way) or run by themselves from its speed.

| Spec key (all optional) | Means |
|---|---|
| `height` (m), `build` (0 slim .. 1 round), `frame` (0 narrow .. 1 broad shoulders), `bust` (0..1) | the body |
| `age`, `heads` | `"child"` (six heads) `"grown"` (seven) `"old"` (six and a half: a stoop, small steps, grey brows); `heads` overrides |
| `skin` `hair` `top` `bottom` `shoes` `soles` `eyes` `legs_col` (tights, socks) `trim` `hat_col` `bag_col` `blouse` `collar` `buttons` `band` | colours |
| `hair_style` | `"short"` `"bun"` `"curly"` `"pony"` `"bald"` `"long"` `"bob"` |
| `hat` | `""` `"cap"` (with `cap_badge`) `"flatcap"` `"sunhat"` `"beanie"` `"kerchief"` |
| `top_kind`, `sleeves`, `bottom_kind` | `"shirt"` `"cardigan"` `"jacket"`; `"long"` `"rolled"` `"short"`; `"trousers"` `"skirt"` `"shorts"` |
| `detail` | the one detail: `"collar"` `"buttons"` `"pocket"` `"stripe"` `"belt"` (a jacket has a collar and buttons, a cardigan buttons) |
| `apron`, `scarf` | colours (absent: none) |
| `glasses`, `chain`, `cheeks`, `flour` | bools (`flour`: floury forearms and a smudge on the cheek) |
| `bag` | `""` `"satchel"` `"handbag"` |
| `hand_r`, `hand_l` | `""` `"ball"` `"can"` `"letters"` `"cup"` `"sandwich"` `"pad"` `"trowel"` `"loaf"` `"loaf_arm"` |
| `walk` | `"small"` `"skip"` `"brisk"` `"stroll"` (or by role) |
| `lod` | 1: the cheap build (about 800 triangles, same bones and pose) for extras and anyone far |
| `laugh_whole` | 0..1: the laugh takes the whole body (the old lady's) |

| Call | Means |
|---|---|
| `set_pose(p)` | `"stand"` `"sit"` (hips to the channel `seat`, default knee height: put a seat under them) `"kneel"` |
| `set_mood(m)` | `"neutral"` `"kind"` `"happy"` `"cross"` `"worried"` `"surprised"` `"nervous"` `"sleepy"` (the face's defaults; cross and worried raise the shoulders) |
| `set_friend(level)` | -1 unset, 0 stranger, 1 knows her, 2 friend, 3 best friend: the standing look and the face (table above) |
| `act(name, seconds := 0.0, at = null) -> bool` | `"wave"` `"point"` (at) `"tut"` `"shoo"` `"startle"` `"laugh"` `"eat"` `"sip"` `"pat"` (at: the dog's head) `"glance"` `"bounce"` `"water"` `"shake_head"` `"dig"`, and since 5 Dec `"throw"` (at: the ball flies there) `"cheeks"` `"tip_cap"` `"jump_arms"` `"hmph"` `"dust"` `"give"` (at, palm up) `"take"` (at, a hand held out). False for an unknown name |
| `signature(at = null)` | the resident's own gesture: old lady `laugh` (whole body), postman `glance`, child `bounce`, gardener `water`, baker `dust` |
| `on_dog_hello(dog)`, `greet_spot()`, `hello_kind()`, `hand_socket(side)`, `show_held(side, on)` | the hello (table above) |
| `down_to_her`, `wants_items`, `hello_enabled`, `greetable` | switches (all true by default) |
| `stop_act()`, `acting()`, `act_k()`, `set_gait()`, `set_shadow()`, `set_far()`, `cost()`, `idle` | as the cat |

| Channel | Range | Moves |
|---|---|---|
| `smile` | -1 frown .. +1 a wide smile (teeth from 0.65) | the mouth's corners, its middle, the cheeks |
| `mouth_open` | 0..1 | with no smile an O; with a smile a laugh |
| `brow` | -1 cross (inner ends down) .. +1 raised | both brows |
| `worry` | 0..1 | the brows' inner ends up |
| `eye_open` | 0..1.3 (1 normal, 1.3 wide) | the eyes |
| `eye_happy` | 0..1 | the eyes squeezed (a laugh, a pat) |
| `blink` | 0..1 | |
| `look` | Vector3 in the world, or absent | the neck and head turn, the eyes lead (overrides following the dog) |
| `carry` | 0..1 | both forearms forward, hands together in front (put the carried thing at the hands) |
| `fold` | 0..1 | arms folded |
| `lean`, `behind` | 0..1 | a lean from the hips; hands clasped behind the back (looking in a window) |
| `tuck_l` | 0..1 | the left forearm forward along the side (the baker's loaf) |
| `seat` | metres | the seat's height for `"sit"` |

**What each costs (5 Dec)**: old lady 2,872, postman 2,862, child 2,868, gardener 2,542, baker 2,896, anyone plain
2,426 triangles (cap 2,900, rule `person_cost`), 34 bones; 1 draw call plus 1 shadow draw of the same triangles with
`"real"` shadows, or one 12-triangle blob draw. The cheap build (`lod` 1): 682 to 884.

**The baker** (5 Dec, the book's 3.6; `CastResidents.make("baker")`, and "shopkeeper" now makes her too): a
raspberry blouse with the sleeves rolled, floury forearms and hands, a smudge of flour on her cheek, a long white
apron, a white kerchief over her bun, a long loaf along her left forearm at her side (channel `tuck_l`, item
`loaf_arm`); her gesture `dust` dusts her hands on her apron with a small white puff (`cast_puff.gd`, one small
draw for 0.7 s). Rule `baker`. The bald shopkeeper with folded arms is gone.

**What each cost on 4 Dec (before the realistic rebuild)** (triangles; each is 1 draw call, plus 1 shadow draw of the same triangles with `"real"`
shadows, or one 12-triangle blob draw instead): old lady 2,390, child 2,384, gardener 2,306, postman 2,210,
shopkeeper 1,902, a plain person 1,966; the cat 2,826. Ten of the cast together (rule `crowd`, five residents,
four cats and a person): 10 draws, 23,724 triangles, 47,448 counting the shadow pass.

**CPU, not only the GPU:** posing a walking cat each frame costs about 0.37 ms on this box (loaded, two cores),
a walking person about 0.12 ms (headless timing, 600 frames). A phone's CPU running the web build may be two or
three times slower, so ten of the cast near the dog could take several ms of a 16.6 ms frame. `set_far(true)`
puts a figure on its blob shadow and poses it only every third frame (time is kept; rule `crowd`): use it for
anyone more than about 8 m from the dog.

**Kind or cross from six metres, 4 Dec** (rule `face_reads`; since 5 Dec the head is 15 px at 6 m and the body carries the mood, above): the head was 21 px tall at 6 m on an 844 x 390 phone through
the chase lens (69 px at 2 m). A kind mouth's corners stand 1.3 px above its middle and a cross one's 1.0 px below
(3.7 and -4.1 px at 2 m): at six metres the mouth alone is about two pixels of difference, so the posture
carries it (the tut, the shoo, the folded arms, the laugh, the wave) and the brows; at two metres the face reads.

## THE SCRUFFY DOG NEXT DOOR

`load("res://cast/scruffy_dog.gd").new()` is the dog's own body of shapes (`dog_body.gd`, the DOG lane's, read and
never changed) with other numbers: it extends it, lets it build, then recolours the shapes (a pepper-grey wire coat,
tan legs and paws, a red collar instead of the blue, never ginger), roughs the coat with a little mottling and adds a
terrier's beard, brows over the eyes and a crest along the back; the node is scaled to 0.72 (`size`). It keeps the
whole body contract (channels, `animate()`, `mouth`, `head`), so a second dog brain, or the story's own simple
driver, wears it the way the dog wears its body. Cost: 8,103 triangles, 1 draw + its shadow: as dear as the
dog itself. If the neighbourhood wants him often, a cheaper dog wants its own build (asked of nobody yet).

## What sheet 2 shows (`sheets/cast-2.png`, 14 browser shots, opened 04:31, 04:49 and 05:07)
In the town's midday light from the chase camera, 0 console errors in every run.

**Straight answers.** Standing still beside the dog, do they look alive? **Yes when it plays, barely in two
stills:** each breathes, shifts weight every few seconds, glances, fidgets in their own way, and every head turns to
follow her within 8 m; between t and t + 1 s the differences are a few pixels at 4 to 7 m (heads, a hand), so the
pair of stills undersells it. Six together are never in step (rule `idle_alive`). **Could a child sort the four
friendship levels? The ends at once, the middle with a look:** the stranger stands side-on with arms folded (the
child hides her ball behind her), the best friend opens both arms wide: no child confuses those. "Knows her" (arms at
the sides, facing) and "friend" (hands together or the thing held to the chest, a lean, the head on one side) differ
by the hands and the lean: sortable side by side, not at a glance.

**The cost of the book's cap**, measured (the `cap` view: four people and three animals near her, all with REAL
shadows, eight extras behind, the dog, ground and sky): **23 draw calls, 56,128 triangles** with the shadow pass.
Inside 150 / 60,000 in an empty place, but not once a street stands round it: people more than about 3 m from her
want blob shadows (each blob saves its figure's whole triangle count again: 2,400 to 2,900 a person), which brings
the same view to about 39,000.

**What is wrong in the sheet**, heaviest first:
1. (Fixed and reshot.) The first `bend` and `worst` shots showed a crouching grown-up's hands meeting in front of
   the belly, not on the knees: the reach's forearm twist swung them inward. Fixed at e562acfb6 (palms 6 to 11 cm
   from the knee, rule `down_default`); both shots retaken at 05:06 and in the sheet. From above, what looks like a
   hand by the postman's cap is the dog's ginger head past his shoulder.
2. Life in two stills is small: at the player's distance a breath or a weight shift is a pixel or two.
3. Friendship 1 and 2 are the closest pair (above).
4. The tumble of the puppy (redone at 04:48 after the body sank into the ground) reads; the white puppy against the
   pale ground is the weakest of the five even so.
5. The squirrel on the wall top is about 25 px from the chase camera: it reads as a squirrel only because of its
   tail; the flying crow has left the top of the frame (only its shadow on the wall shows).
6. The baker's puff is lost against her white apron; at 4.5 m she is small in her doorway.
7. The extras shot shows four of the eight (the path is wider than the view); the walls of my show burn pale in the
   sun (the show's colours, not the cast's).
8. The faces strip is the quick look, not the game's light.

**What looks right**: the dog is ginger, not striped (the first sheet's stripes were the first show's sun at yaw
145, in front of the lens: her shaded side, her fur's tufts lit and shaded in turn); the people stand at real
heights beside a 2 m door (the postman's cap just under its top, the old lady and the child well below); down to
her, every face is inside the chase frame; the open arms of a best friend read from 6 m; the crow reads as a crow
on a wall top and in the air (its silhouette); the puppy's bounce, bow, tug and bound read.

**How far shapes built in code can go, honestly.** They give real proportions, clean outlines that read at 6 m,
clothes with a detail each, hands that point, pat and hold, faces whose mouths change shape, for 2,400 to 2,900
triangles and one draw a person, and every bit of it is data (a new resident is a dictionary). They cannot give
cloth that folds, skin with real forms (cheekbones, eyelids, lips), separate fingers that curl round a thing, hair
with strands, or a painted texture: up close they stay smooth painted dolls, the joints show as tube bends, and the
colours are flat per vertex. A generated model (Meshy) would add sculpted faces, cloth folds and painted textures,
at about 10,000 triangles each (four times a person's budget: the cap above would not fit), with a rig made by
script as the HERO lane did, and faces that change expression only through the same face bones. It waits on the
owner's yes.

## What the sheet shows (opened 22:42, `sheets/cast.png`)
Straight answers: **from six metres on a phone, not by the face** (the head is 21 px tall, the mouth's corners move
about two pixels between kind and cross), **but yes by how they stand**, since 22:47: a cross person stands with
hands on hips (elbows out: a silhouette that reads at 6 m), a kind one with hands clasped in front, and every gesture
(the tut, the laugh) reads while it plays. The cat: by its tail (straight up and hooked, or low and lashing), the
clearest kind-or-cross signal in the sheet. **Is the cat someone you want to make
friends with? At two metres yes** (big green eyes, white muzzle and socks, the tail up when friendly, the wrapped
sit, the loaf); at six metres it is a small grey cat-shaped thing, readable as a cat, not yet as a character.
Wrong, heaviest first:
1. From the player's camera at 2 m a grown-up's head is above the frame (the postman, the gardener): the face only
   reads when they bend to the dog (the pat shot). Asked of the DOG lane (camera), and of STORY (bend people down).
2. At 6 m the faces do not read and the cats are about 20 px tall.
3. The whole cast with BOTH dogs in one view is 68,000 to 71,000 triangles with shadows: over the 60,000 budget.
   The two dogs are half of it (the scruffy dog is the dog's own 8,103-triangle body). Far ones need `set_far`.
4. The people are plainer and stiffer than the dog: tube limbs, square shoulders, flat panels for the apron and the
   cardigan's front. They read as one family with the cat (round heads, big eyes), less so with the dog's fur.
5. The worst angle (above and behind, the dog running past): nothing broken or see-through; the old lady is a white
   bun on a lilac cardigan, the postman a cap and a red jacket; the cat at her feet reads as a cat (tail up).
6. Seen almost side-on, the "call" cat in the gesture row reads as lying down (it is sitting; the quick look shows it).
7. The first sheet (now replaced) showed every figure as a standing statue: the skeleton bug fixed at a14343df2.

## Asked of other lanes (5 Dec, second shift; the 4 Dec asks below them still stand)
- DOG: the hello button (the common brief) finds `greetable` nodes and calls `on_dog_hello(dog)`: every cast member
  answers. The cast already calls the dog's `greet(seconds, point)`, `play_bow`, `give(to)` and `hand_over()`,
  guarded with `has_method`. The cast finds her by the node named "Dog" (or `CastRig.the_dog = dog`). Wanted: a way
  to put a thing INTO her mouth from a person (the crust, the biscuit, the letter: `offers(what, at)` fires; today
  the cast only shows the offer). The camera: crouching people now bring their faces into the chase frame by
  themselves; no camera change is needed for that.
- STORY: call `person.set_friend(level)` from the friendship number (the four standing looks follow it); give the
  signals meaning (`offers`, `threw`, `took`, `hello_answered`; the crow's `picked`, `pecked`, `tugged`; the
  puppy's `yapped`; the squirrel's `chattered`, `flicked`); set `hello_enabled = false` on anyone whose hello the
  story answers itself. Take `CastDog.new("puppy")`, `CastSquirrel`, `CastCrow` and the baker by their tables.
  "OLD LADY READY", "CHILD READY", "POSTMAN READY", "PUPPY READY": adopt them.
- WORLD: switch the lineup's scruffy dog to `CastDog.new("scruffy")` (8,103 to 1,824 triangles); people more than
  about 8 m from the dog on `set_far(true)`; real shadows for at most the two nearest people.
- TOWN and CITY: `CastExtras.new().setup(path, windows, 8)` in each section that must never look empty (one draw for
  eight); wall and fence tops a squirrel and a crow can stand on (feet at the node's y).
- SOUND: the cast's moments to hang sounds on are signals (`cawed`, `yapped`, `chattered`, `flicked`, `threw`, the
  hello answers).

## Asked of other lanes
- STORY: wear the cat (above: `story_mode()` is one line a tick). Take the head at or after a14343df2 (the pose fix).
  Prefer people who BEND to the dog (`act("pat", ...)`, `set_pose("sit")`): only then is a grown-up's face in the
  player's frame. Use `set_far(true)` for anyone more than about 8 m away.
- DOG (the camera): at 2 m the chase camera's frame ends at a grown-up's chest: the postman's and the gardener's
  heads are above the top of the picture (`sheets/cast.png`, "at 2 m"). When a person within about 3 m speaks or
  gestures to the dog, could the camera pull back and tilt up a little so the face is in frame?
- WORLD: the budget with the cast: ten of them near the dog with real shadows is about 47,000 triangles before the
  dog and the street; the scruffy dog alone is 16,000 with its shadow. Far ones on `set_far(true)` (blob shadow).

## Shared changes
- none

## Decisions made alone (5 Dec, second shift)
- "More realistic" read as the common brief says: real proportions in the painted style, not photo-real. Grown-ups
  seven heads tall, the old six and a half, a child of eight about six. The cap on a person raised from 2,500 to
  2,900 triangles to pay for necks, hands with a thumb, shoes, collars and buttons.
- The gardener re-dressed after the book: a retired man, a flat cap, grey hair, a shirt with a pocket. The child is a
  girl of about eight (the book says "she").
- "shopkeeper" now makes the baker (the book: the shopkeeper becomes her); the bald shopkeeper is gone.
- Each resident's hello answer (biscuit, letter, crust, a place to dig, a thrown ball) and second gesture (the book's
  own: hands to the cheeks, the cap tipped, both arms up, "Hmph", hands dusted) are mine; the STORY gives them worth.
- A stranger (friendship 0) neither comes down to her nor faces her square: side-on, arms folded, watching.
- The crow 1.45 times life, the squirrel 1.3, so both read on a wall top; the puppy a tricolour (never ginger).
- The scruffy dog's cheap body is a `CastDog` kind; the old `scruffy_dog.gd` stays until WORLD switches.
- Extras: eight as ONE merged mesh with blob shadows by default; six looks of my own choosing (heights, builds,
  skin tones and ages spread).

## Decisions made alone
- The cat's coats: silver tabby, black and white, cream with dark points (blue eyes). Ginger refused in the rule test.
- Proportions: big round head and big eyes (a child's cat), legs a little short and thick; withers 0.21 m standing,
  ears to 0.5 m: about two thirds of the dog, as asked.
- A sitting cat whose front paws cannot reach the ground settles lower by itself (no floating paws).
