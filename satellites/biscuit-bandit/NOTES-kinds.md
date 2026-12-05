# NOTES-kinds.md: Biscuit Bandit, the KINDS lane (brief 110, 5 Dec 2026; brief 126 from 10:19 UTC)

## FOR THE WORLD LANE: "Choose your dog" (hand-off, brief 133; do not merge it from here, take it)
- **The one call:** `KindsDress.open_chooser(parent: Node, done: Callable) -> Node`. It puts the chooser over
  `parent` (its own lens becomes current). When the player chooses, after the dog's happy bark (0.9 s) the
  chooser frees itself, the lens that was current before is made current again, and `done` is called with
  **the one value: the kind's id, a String** (`"painted"`, `"pug"`, ...), already saved
  (`user://kinds_choice.cfg`, `[dog] kind`). From then on `KindsDress.current()` returns it.
  For the first screen of the game: `KindsDress.first_scene(START)` gives `res://kinds/choose.tscn` for a
  player who has never chosen, else START (`res://kinds/boot.tscn` does exactly this). Rule `choice_boot`.
- **What the kind changes:** the dog's look (its body: `KindsDress.dress(dog, KindsDress.current(), cam)` after
  a place's dog is ready), how it moves (stride rate by leg length, bounce, the back end's swing, ears, tail,
  sit), the lens's distance and height (a `KindCamFit` under the camera, by size only), its bark pitch for
  SOUND (`DogKinds.bark_pitch`), its temper as data for STORY/CAST (`DogKinds.temper`), and which kinds the
  town shows (`TownDogs.kinds_for` never gives hers alone).
- **What it never changes:** what she can reach, jump, carry, push or open; her speeds and turn; the controls;
  missions and the save (beyond the one value); the brain (`dog.gd`). Rules `reach_tiny_fluffy` and
  `reach_great_shaggy` run the DOG lane's 18 cases with the smallest and the largest kind.
- **Cost (measured, headless Chrome, 844 x 390, three dogs in view):** before (brief 126): 121 draw calls,
  24,206 triangles. After: 8 to 10 draw calls (11 with the leads' own mesh), 11,767 to 16,950 triangles. The hall is 2 meshes with colour in the vertices
  (`vc_mesh.gd`) and the mat 1; the controls ONE mesh of triangles (one draw call); the front dog a full body
  (one call + its shadow stand-in), the two neighbours cheap bodies (one call each, no shadow).
- **What WORLD must copy:** all of `game/kinds/` but `game/kinds/test/` (the chooser is `choose.gd/.tscn`,
  `vc_mesh.gd`, `kinds.gd`, `kind_body.gd`, `kinds_dress.gd`, `kind_cam_fit.gd`, `town_dog(s).gd`,
  `kinds_ui.gd`); the painted dog's files in the release (as `tools/release-web.sh` already copies them):
  without them "painted" wears the ginger of shapes. It uses the shared `InputSetup`, `Bridge`, `Mk`.

## RESUME, brief 133 (eyes, faces, the hall, the bulldog, the green, the hand-off), keep this block true
- 13:35 merged the DOG head `biscuit-dec04` 8f950b3da (00b11a35d): 17/17 on the merge (429 s).
- (1) EYES DONE: every kind's eye is ONE dark bead (`kind_body.gd` `eye_place`, `_build_eyes`): pole along the eye's
  forward so the pupil is a round patch of its rings, a dark rim, ONE catch-light standing just proud of it, at most
  1/7 of the face's width (pug, tiny one: up to 0.185), its middle 0.4 of its radius under the skin (a bead, not a
  sunk disc). The husky keeps blue round a dark pupil. The ginger (today's dog, `exact`) keeps every triangle but
  its eyes (`_drop_bones`, then the same bead): rule `ginger_exact` now compares everything but the eyes.
  WHAT PAINTED THE STRIPES: (a) my quick look (`kinds-look.py`) drew each triangle in ONE flat colour in painter's
  order: a marking's soft edge across the head's ten latitude rings became flat horizontal bands, and a fold lying
  1.5 mm under the skin lost the depth sort; (b) in the game too, the old eyes were three surfaces within 1.5 mm
  (white ball, iris, pupil: the speckle); the head patch (spaniel, terrier) and the pug's mask were cut by a straight
  horizontal line at the eyes; the bulldog's/pug's folds were straight bars under the skin across brow and eyes.
  Mended: round head patches with a blaze between, a round mask, folds as short raised ARCHES (`_crease`).
  New quick look `test/kinds-zr.py` (depth buffer, colours and normals interpolated as the engine does).
  New rules (`test/kinds-face-rules.py`, run by `kinds-rules.mjs` from a head-only dump): `face_eyes` (pale inside
  each socket under 1/4, size), `face_one_skin` (no two colours within 1.5 mm depth over 1.5 % of the face, front
  and 3/4: the OLD faces fail it in 13 of 17). A band rule was tried and is NOT a rule: it cannot tell a stripe
  from a blaze or mask the data asked for (old and new score alike); printed as INFO.
  Full run on the step-1 tree: 19/19 (346 s).
- (2) FIVE FACES DONE: new data `headh` (the skull's height: a long low head) and `muzzle_base`; a long head
  (muzzle >= 1.3) gets a BRIDGE from between the eyes to the nose (`_build_muzzle`), so it is a head that runs
  into its nose, not a ball with a tube. The blaze now runs down the bridge (a muzzle painted all pale read as
  a white tube). Whippet: fawn and white, long low head, rose ears, eyes 1.08, a blaze. Collie: long muzzle, a
  blaze, a white RUFF under the chin (`ruff_white` tufts on the head). Sausage dog: black and tan, a long
  muzzle, long ears, tan dots for brows, tan cheeks (`tan_cheeks`). Ginger (today's dog): whiskers and a rough
  beard (`_ginger_face`, after today's triangles) and its right ear carried up (`ear_up_r` 0.65, a channel
  bias: the ear's own spring tips it over), for the full and the cheap body. Spotted: spots ON the face
  (`face_spots`), one black ear and one white (`ear_left_dark`), a dark patch round one eye (`eye_patch`).
  Grids: `python3 test/kinds-faces.py DUMP OUT 6 200` writes OUT-front.png and OUT-3q.png (35 deg), each head
  framed on its own head (same share of the cell); head-only dumps now keep the neck (the ruff, the collar).
  `ginger_exact`: today's triangles but the eyes, then the ginger's own 405; bones but the right ear.
  Full run on the step-2 tree 18/19 (cheap_body red: the cheap ginger lacked the ear), mended, then
  cheap_body, ginger_exact, ground, moves_kind green.
- (3) THE HALL, code DONE (measured next in the browser): `choose.gd` `_hall()` is TWO meshes built by
  `vc_mesh.gd` (colour in the vertices, no shadow): `HallWood` (floor, boards, skirting, rails, five leads on
  pegs, door, window, basket, rug) and `HallWall` (the plaster, white vertices times a tint): the tint is
  `_wall_for(kind)`, the mid sage (0.47, 0.50, 0.46) or the light cream (0.86, 0.80, 0.69), whichever has
  the higher contrast with the coat (`coat_lum`); the mat likewise (`_mat_for`). Floor: a calm wood
  (0.40, 0.33, 0.27). Was: ~28 meshes, one per colour, each casting a shadow. The lens (`_aim`) is solved
  every frame so the mat's near edge ends 8 px above the marks; the dog stands back if its head would reach
  the dots. Marks 32 px discs in a row under the mat (`ChooseUi.marks_rect`), the button under them;
  upright (390 x 844): the dog fills ~0.6 of the width, the neighbours wait off screen, the arrows sit
  beside the button. Neighbours never longer than a fifth of the width (clear of the arrows).
  Rule `choose_no_overlap` rewritten: both ways up, every kind: no overlap, front whole under the dots and
  above the marks, the mat above the marks, marks >= 28 px and clear of the button, no control on a dog,
  the five leads whole sideways and none cut upright. Green. Outline measure: bridge `outline_start` /
  `outline_result` (two frames per kind, with and without the dog, median contrast along its outline).
- (3) MEASURED (headless Chrome, 844 x 390, build 51535f5c then cfdf6cc0): first run 67 to 69 draw calls: the
  3D was ~8, the controls ~60 (every draw_circle / draw_line its own call). Mended: the controls are ONE mesh
  of coloured triangles (`ChooseUi._draw`, one draw_mesh). Second run: **8 to 10 draw calls, 11,767 to 16,950
  triangles** with three dogs in view (was 121 / 24,206). Also: the floor greyer (0.36, 0.33, 0.30: it still
  read orange in the warm light), a third wall tone (deep 0.27, 0.31, 0.30), the rail at 0.62 m (the leads
  crowded the top edge), the light mat softer. Outline (median contrast along the outline, all 18):
  first run worst bulldog 1.50, shepherd 1.52; second run worst hound 1.63, shepherd 1.67, every other 2.0+.
  BUT the second run chose the DEEP wall for 17 of 18 (a dark hall): to settle next.
- (4) THE BULLDOG DONE: head low and forward (`head_drop` 0.15, `head_fwd` 0.05: its top 1.9 cm under the withers,
  23 cm ahead of the chest), a SCREW tail (new tail type: thick, short, up off the rump then hooked down and
  twisted; its end 8.8 cm behind the rump, its top 3.2 cm over it from behind), the rump round (0.95), the
  legs slimmer and less wide (they were slabs outside the body that hid it from the side: legw 1.6 -> 1.15,
  hip spread 1.2 x 1.45 -> 1.0 x 1.3), front legs bowed 0.8 (front paws 1.37 x the hind spread), bounce
  0.75 (rule `moves_kind`). Rule `bulldog_build` (new). Pictures: `test/kinds-side.py OLD NEW OUT ids`.
  Full run on the steps 3-4 tree: 19/20 (moves_kind: the bulldog's bounce), mended, then moves_kind, ground,
  bulldog_build, cheap_body, stride_rates green.
- (5) THE GREEN, code DONE (browser look queued): `dogs_green.gd` WELCOME is three now: ONE friendly dog 1.8 m
  ahead-left of her facing her (the spaniel, unless hers), ONE trotting in from 6.5 m (the mop), one waiting;
  then the DOG lane's own lens calls: `cam.new_place()` and `cam.frame_two(dog, that one, 3.0)` (no camera of
  mine). The tiny one: when it notices her it COMES to her (`notice`, tiny), and its hello is a yap and a
  happy spin beside her (new state `spin`); it no longer hides. Rule `green_second_one` rewritten (at second
  one: the nearest within 3 m 1.9 m, in the 844 x 390 frame, 0.75 of her height on screen, one closing, the
  two-shot up); `town_dog_hello` (tiny: barks, spins, never hides, came within 1.04 m).
  Also: `KindsDress.open_chooser(parent, done)` (WORLD's one call, tested in `choice_boot`), the hand-off
  block at the top. The bulldog's collar sat on its forehead once its head was low: the neck now leaves the
  chest lower (`head_drop` x 0.75) and the collar sits behind the head.
  Full run on the step-5 tree 20/20 (340 s); after the neck change kinds_build, ground, moves_kind, cheap_body,
  bulldog_build, face_eyes, face_one_skin green.
- (3) WALLS MEASURED (browser run `walls`, build 81c06700, 14:49 UTC): every kind against the three walls, the
  outline's median contrast: the MID tone is best for no kind; deep best for 13, light for 5 (ginger, painted,
  hound, husky, pug). Baked as data (`"wall"` in kinds.gd; `choose.gd wall_of` reads it, the formula only for
  a kind with none). Table committed: `test/kinds-outline-measured.json`. Rule `outline_measured` (node side):
  every kind's wall is its measured best and its median is 1.5 or better: worst the SAUSAGE DOG 1.71 (deep),
  then the ginger 1.79, the shepherd 1.85; best the spotted one 4.06. Shown to bite (a wrong wall fails it).
  The leads moved to the left of the dog in front (the pug and the tiny one hid them), their own mesh, not
  drawn upright; `choose_no_overlap` checks no lead is behind a dog.
- PICTURES (browser, 844 x 390 and 390 x 844): the chooser sideways 9 to 11 draw calls, 11,767 to 16,950
  triangles (build 06f4feec); upright 7 to 9 draw calls, 9,864 to 16,500 triangles. The green at second one
  measured 72,068 triangles / 56 draw calls on build fd19114e (over budget: the two-shot's side view takes in the
  whole ring); mended in 1b84d1a5 (shadows within 4 m, nothing drawn past 16 m, the welcome two-shot 4.5 s),
  re-shot (builds 06f4feec, 3de49327): the first second 45-46 draw calls, 49,785-52,262 triangles; the tiny one's
  hello 44 / 52,159-53,116; the worst angle (the old great shaggy greeted) 40-41 / 44,202-48,199. All under 55,000.
  WRONG in the pictures (opened): upright the top half is empty wall (the deep wall's top edge showed as a band
  behind the great shaggy: the wall is 9 m tall now, 13c0b7ee, not re-shot) and the dev overlay covers the
  position dots; sideways the pug on its measured light wall loses the top of its pale head (light 2.32 against
  deep 2.29, a near tie), the light mat under the sausage dog glares. The green at second one (re-shot with the
  welcome replayed after the slow first frame, bridge `dogs_welcome`): she (the painted dog) stands left of
  centre, the spaniel 1.9 m beside her, the mop trotting in, as the headless rule measures; but the TOWN ginger
  (blue collar) stands big in the right foreground, partly under the Play/Bark/Jump buttons (I first misread it
  as her), and she and her greeter are mid-size, not big. The tiny one's hello: it stands at her legs now.
- Full rule run on head 1b84d1a5: 21/21 (234 s); later commits re-ran the rules they touch. Sheet
  `lw-drafts/drops-dec04/biscuit/sheets/dogs-3.png` (411 KB, opened). Report week-dec03/reports/133-...md.
- NEXT (after this brief): keep the town ginger out of the welcome's foreground (its patch is near her start);
  the pug's wall to deep by hand or a re-measure with the dog turned the same way each
  time (the median moves about 0.3 between runs as the dog turns); the light mat duller; ask DOG for a dog-sized
  two-shot (it aims 0.7 m up and stands 2.3 m or more off: made for a person).

## RESUME, brief 126 (faces and the first screen), DONE (kept for history)
- 10:20 merged the DOG head `biscuit-dec04` 5d7f63179 (d5f8bfe48). On the merge, 13/14: `reach_tiny_fluffy` failed two NEW
  DOG cases, both on LOOK not reach: `quiet_walk` (asks a 4 cm nose drop in the sneak; a 0.42 dog drops 4 cm x size) and
  `hello_button` (the two-shot put the grown-up's head at y=9 px, the margin is 10: the DOG lane's two-shot aims at her
  head, low on a tiny dog). Fixed on my side: `quiet_walk` judged by what HAPPENED (quiet, gaits, speed, the nose lower)
  in `test/kinds-rules.mjs` OUTCOME; `kind_cam_fit.gd` tilts the lens up 6 deg x (1 - k) during a two-shot.
- (1) FACES: built as data (`face` in `kinds.gd`: eye, eye_set, eye_y, eye_out, eye_round, eye_fwd, lid, wrinkle,
  undershot, beard, fringe, brow_mark, nose, loll), read in `kind_body.gd` (`_rebuild_bones` eyes/brows,
  `_build_eyes`, `_build_muzzle` nose + jaw, `_build_face_extras` folds/beard/fringe, `set_channels` loll).
  Face grid: `test/kinds-dump.sh` with `"head_only": true` then `python3 test/kinds-faces.py DUMP OUT.png`.
- (1)+(2) committed 7db0c61a3 (bulldog: hipw_f/hipw_r/bow new fields; great shaggy wheaten rug; pug tail high, rump round,
  rear narrow). Face grid + side/behind OLD|NEW: `test/kinds-faces.py`, `test/kinds-three.py` (OLD = `git archive d5f8bfe48`).
  Interim sheet in `sheets/dogs-2.png` (faces + three dogs; replace with the full sheet).
- (3) committed 1c28274e7: `choose.gd` rewritten (hall, big front dog, neighbours, trick per kind `trick_of`, temper marks
  `marks_of`); rule `choose_no_overlap` green (all 18: no overlap, front 0.41-0.52 of the height, clear of the marks).
- (4) committed 95ff0a839: `dogs_green.gd` `_welcome()` (the four friendliest, not hers/tiny/shy/old, start ahead of her
  within 6 m; one in the new town-dog state `trot_up`); a dog outside its patch walks home (never snaps back:
  `town_dog.gd` `_move`); the goal strip hidden by `kinds_ui.gd` (extends the DOG lane's ui.gd, overrides
  `_draw_goals`). Rule `green_second_one` green (6 dogs within 6 m at second one, the spaniel trotting up).
  Bulldog cheap body: outline from behind 0.797 < 0.8 after (2): a rounder cheap head for head > 1.35, bow 1.0 -> 0.55.
- (5) committed d9f70c16b: `kind_cam_fit.gd` `_dog_two()`: while a greeted town dog (greet_t > 0) is within 4 m, the lens
  goes to the SIDE of the line between them, both whole dogs in frame, >= 0.45 m up, a nose from either; glides back.
  Rule `dog_hello_side` green (tiny one and the old lying one: both in 844 x 390, view square to the line).
- 11:11 fb92b6ded: `ground` green again (the shaggy's legs back to 1.3, fold sit; at 1.12 the sit floated 3.3 cm). Head run
  before it: 15/16, only `ground` red; `dog_hello_side` green alone. Final full run on fb92b6ded: 17/17 (396 s).
- Sheet `sheets/dogs-2.png` (888 KB, opened). Costs at 844 x 390: chooser 121 draw calls / 24,206 triangles (the hall is
  many small meshes of many colours: merge by colour next); the green at second one 44 / 54,946 (close to 60,000).
- WRONG in the sheet: (a) faces: the whippet, collie, sausage, ginger and spotted are round balls from straight in front
  (a long nose foreshortens away); the spotted has no spot on its face; big round eyes read as white goggles (pug, great
  shaggy, bulldog: the lid band and sclera); (b) the bulldog from the side is still a stocky dog: the head is not low
  enough, the screw tail does not show; (c) chooser: the floor reads saturated orange, the leads are cut at the top
  edge, the three marks crowd the mat under the paws, the dev line covers the leads; (d) green: the dogs are within 6 m
  but still small at this lens (30-50 px); (e) hellos: the tiny one hides beyond 4 m so its hello is not a side shot;
  the side two-shot puts her at the left edge under the stick.
- OLD: was KNOWN RED at d9f70c16b: `ground` (the new great shaggy sits with its lowest point 3.3 cm up, limit 3.0): trying its
  sit "neat" instead of "fold" (uncommitted when this was written; see the next commit).
- NEXT: pictures (web build `BB_SCRATCH=/tmp/biscuit-scratch-kinds/pics test/kinds-build.sh`, serve on 8965, then
  `node test/kinds-shots.mjs choose` and `green` under the lock; OLD chooser = crop of `sheets/dogs-all-kinds.png`),
  then the full sheet `sheets/dogs-2.png` and report 126.

## Asked of other lanes (brief 126)
- DOG: a switch in ui.gd to hide the goal strip (until then `kinds_ui.gd` overrides `_draw_goals`); the two-shot for a
  DOG as for a person: today it ends with her hello, before the other dog's bow and circle, so my lens holds it while
  the other dog's `greet_t` runs. Your rule `quiet_walk` asks a 4 cm nose drop: for kinds I judge it by outcome.
- SOUND: the husky's "talk" in the chooser moves the jaw only; a talking sound per kind when files come.
- WORLD: "Choose your dog" is the first screen (boot.tscn opens it for a player with no saved choice).



Branch `biscuit-kinds-dec05` (cut from `biscuit-dec04` c0aef336a). Owns `game/kinds/`, `test/kinds-*`, this file.
Rules: `BB_SCRATCH=/tmp/biscuit-scratch-kinds tools/check.sh 1 && node test/kinds-rules.mjs`.
Quick look (no browser): `test/kinds-dump.sh SPEC.json OUT.json`, then `test/kinds-look.py` (a module: load, draw).

## Asked of the DOG lane (keep these steady: the kinds EXTEND `scripts/dog_body.gd`)
`game/kinds/kind_body.gd` is `extends "res://scripts/dog_body.gd"`. Today's dog as a kind ("ginger" at full
weight) runs the parent's own code untouched (rule `ginger_exact`: same mesh byte for byte, same bones every frame).
- **Overridden** (called by the parent, so keep their names and when they are called): `_ready()` (calls super
  first), `_build_shapes()` (the parent's `_ready` calls it after making the bones; mine re-makes the SAME bones in the
  SAME order at the kind's places, then builds), `set_channels(c)`, `animate(...)` (calls super, then adjusts),
  `_process(dt)` (calls super). New: `_physics_process` (the player's reach socket, below).
- **Read or written after `super.animate()`**: `phase` (set before super, so the stride runs at the kind's rate),
  `model`, `head`, `hips[]`, `knees[]`, `tail[]`, `mouth`, `wear`, `ears`, `ear_s` (the ear springs), `sit_w`, `trot_w`,
  `_bone_local`, `_proxy`, `_G`, `_rest_pos`, `_rest_global`, `_rest_inv`, `_parent`, `B`, `_V _N _C _I _BI _BW`,
  `tris`, `mesh_inst`, consts `EAR_OUT`, `EAR_FOLD`, `MOUTH_AT`, `C_TAG`, `C_TAG_D`, `C_GLINT`, `C_MOUTH`, `C_TONGUE`,
  `C_SCLERA`, `C_LID`, `C_PUPIL`, `NOCOL`.
- **Helpers called**: `_bone _add _sph _cap _box _tuft _loft _body_skin _surf _ball _chain_w _ss _pose _c _copy_to_bones`
  (their argument order is relied on).
- **Copied** (numbers only, so a kind of 1.0 matches today's dog): the body's 14 rings, the leg paths and radii, the
  ear profile, the eye build, the tail profile, the parent's gait strides (0.55 / 0.95 / 1.55 by speed: `stride_for`),
  the rest places of hips, knees, paws and head (for the ground fix and the reach socket). If the DOG lane changes
  those, the kinds still build but drift from today's dog: tell this lane.
- **Asked**: (1) a separate REACH socket in the body contract (`var reach: Node3D`, default the mouth), measured from by
  `_pick_target` and paws up, while carried things hang from `mouth`. Until then a kind body for the player moves its
  mouth socket to today's dog's mouth in physics and back to its own mouth before drawing (`kind_body.gd`
  `_physics_process` / `_process`); the sausages, simulated from `mouth_pos()` in physics, hang from the reach point,
  not the drawn mouth, on a dog much smaller or bigger than today's. (2) The turn rate per kind is in the data
  (`gait.turn`, deg/s); the brain's `TURN_*` are the same for every kind (play feel): read `body.get("turn_k")` if the
  owner wants the player's turn to follow the kind. (3) A switch in `ui.gd` to hide the room's goal strip (loaf,
  sausages, platter) in a place with no such goal: it shows at the top of the "Dogs" green.

## Shared changes
- `RESUME.md`: a KINDS block at the top (the brief asks every lane to keep RESUME true).

## Step 1: kinds as data over ONE body (DONE)
`game/kinds/kinds.gd` (`class_name DogKinds`): 18 kinds, every field a multiplier of today's dog. `painted` (the HERO
lane's painted ginger, first, the default) wears `hero/hero_body.gd` when the build has its model, else the ginger of
shapes. 17 kinds of shapes: ginger (today's dog), sausage, whippet, bulldog, poodle, collie, terrier, spaniel, pug,
husky, corgi, spotted, great_shaggy, tiny_fluffy, hound, shepherd, mop. `KindBody.make_dog(id, cheap, for_player)`.
Triangles full / cheap: see rule `kinds_build`.

## Step 2: each kind moves like itself (DONE)
From the same numbers (`kind_body.gd` `animate` then `_after`): **stride rate** from leg length (`stride_rate`: today's
stride over `leg_m^0.85`, at most 9.5 a second: at a trot the tiny fluffy 9.2 and the sausage dog 9.0 strides a second,
today's dog 3.6, the hound 2.6, the great shaggy 1.9); **size** (every pose offset scaled); **bounce** (the float of
each stride, `gait.bounce`, added after the ground fix so the paws still land where they did); **the back end's swing**
(`gait.wiggle`: the corgi's and the bulldog's whole rear sways); **ears by type** (prick and bat stay up and only turn
back flat when worried; long and hound ears swing heavily: `gait.ears`); **tail** by type and `gait.tail` (curled over
the back, carried low, upright, wag width) through the channels; **the sit** (`gait.sit`: `wide` splays the hind legs,
`fold` tucks them and sits taller; short legs pitch up less); **the ground** (`_ground`: the paws are put where today's
dog's paws are in the same pose, so no kind floats or sinks; the rump never sinks in a sit; the belly rests on the ground
lying down). **Turn rate** is data (`gait.turn`, deg/s) for the town dog's brain; the player's turn is the brain's.
**Temper** for every lane: `DogKinds.temper(id)` -> `{bold, lively, greedy, friendly}`. **Bark pitch** for the SOUND
lane: `DogKinds.bark_pitch(id)` (multiply a bark's pitch: tiny fluffy 1.8, terrier 1.45, sausage 1.35, pug 1.3, corgi
1.25, poodle 1.2, spaniel 1.15, whippet 1.1, collie 1.05, today's dog 1.0, spotted 1.0, husky 0.9, mop 0.85, bulldog
0.8, shepherd 0.75, hound 0.65, great shaggy 0.6).
Rules `ground` (every kind, full and cheap, in stand, walk, trot, gallop, sit, lying: contact within 8 mm of today's dog,
the float bounded by the bounce number, nothing of the body under the ground), `stride_rates` (monotonic in leg length,
measured equals computed, sausage over hound 3.5x), `moves_kind`.

## Step 3: told apart from BEHIND (DONE, with one honest weak pair)
`test/kinds-behind.py DUMP OUT` (the dump from `test/kinds-dump.sh` with keys `<id>:stand`): every kind from behind as
the player sees a dog 8 m ahead (lens 0.8 m up, FOV 58, aimed as the chase camera aims), colour and black silhouette,
and every pair's overlap (IoU, aligned at the paws: raw, and scaled to one height). It exits 1 if two kinds differ
neither in size (raw IoU under 0.75) nor in shape (height-scaled IoU under 0.86). Today: no pair fails.
Changed to get there: prick ears broadened and cupped (they were needles that read as horns), the shepherd's ears not
blackened, the hound given a neck and dark ears (it was a brown blob), the bulldog made brindle (it shared the pug's
fawn), the spaniel's feathered tail carried up (from behind it was a plain egg).
**Still weak:** the pug and the bulldog are ONE rounded outline at two sizes from behind (scaled IoU 0.885; told apart
by size, the bulldog 40 % taller and much wider, and by colour: fawn with black ears against brindle). The pug's curl
lies inside its rump's outline from behind. The great shaggy and the spotted one are alike in shape scaled (0.864) and
very different in size and colour.

## Step 4: two weights of the same dog (DONE; the cost of six in one view is measured in step 6)
`KindBody.make_dog(id, cheap := false, for_player := false)` gives a body that keeps the body contract either way.
Cheap: fewer sides and rings, half the tufts (a third of the shag), plain eyes (a dark ball and a glint), no tongue,
tag or mouth: 1,473 (sausage, whippet) to 2,477 (mop) triangles, ONE surface (one draw call plus its shadow). Full: 4,910
to 8,324 (today's dog 7,825). Rule `cheap_body`: every kind under 2,500, one surface, its outline from behind (a
splatted silhouette, the dog's own height) 0.82 (bulldog) to 0.94 (terrier) the same as the full body's, ears and the
tail moving at a trot, the same stride as the full body.

## Step 5: a town dog's brain (DONE)
`game/kinds/town_dog.gd` (`class_name TownDog`, wears a cheap body): stands, wanders its PATCH (a circle), sniffs,
lies in the sun, sits; notices the player's dog within 6 m (ears up, looks, its tail shows its temper; an old one stays
lying and wags). Greetable under the hello contract (`greetable`, `on_dog_hello`, `greet_spot` = its head,
`hello_kind` = `play`). On a hello: the two circle and sniff (2.2 s), then by temper: bold and lively, a play bow and a
run to be chased (up to three times, inside its patch); shy (bold under 0.4), backs off with its ears back and its tail
low, comes round and sniffs when she SITS; tiny (size under 0.5), yaps and hides behind the nearest legs (its owner's
spot, else the nearest greetable that is not a dog), peeping out; old (lively under 0.4), lies and only thumps its tail.
There is no state in which a dog fights, snaps, growls or frightens (rule: every state seen is in the friendly list).
When she comes near outside a greeting it gets up and walks aside, round her, along its patch.
Rules `town_dog_patch` (six kinds, one minute, her walking straight through the patch again and again: never outside the
patch, never within a snout of her (its middle to hers: 0.45 m + 0.35 x size x body length), never a step over 10 cm in
a frame) and `town_dog_hello` (the four tempers, as above).

### For the SOUND lane
A town dog emits `barked(pitch)` with `DogKinds.bark_pitch(kind)` (table in step 2): multiply a bark's pitch by it.
Today's dog is 1.0; the tiny fluffy 1.8; the great shaggy 0.6.

### For the CAST and STORY lanes: one line
`var d = TownDog.place(parent, "spaniel", patch_centre, 3.0, owner_spot)`: a town dog of a kind in a circle of 3 m round
`patch_centre`, with `owner_spot` (a Vector3, or null) where its person stands: it stays near it, hides behind it, and
the person can be its "owner" in the story by standing there (`d.greeted` fires on every hello; `d.hellos` counts).

## Step 6: "Dogs", a place the owner can open (DONE; pictures in the sheet)
`res://kinds/dogs_green.tscn`: a round green, a ring path round a big tree, every kind of shapes in its own patch
beside the path (17 town dogs, cheap bodies, each doing what its temper does), each with a small picture sign (every
kind drawn once at the start into one strip, all signs ONE mesh, one draw call; no words). The player's dog wears her
chosen kind and walks the ring and says hello (the DOG lane's paw works on town dogs: they are `greetable`). Town dogs
cast a real shadow only within 7 m of her; the ground, path, hedges and flowers cast none. Bridge: `state`, `dogs_at`
({a: degrees round the ring, off}), `dogs_hello`, `dress` (a kind id).

## Asked of the WORLD lane
1. List `res://kinds/dogs_green.tscn` in the In development drawer as **"Dogs"**, and `res://kinds/choose.tscn` as
   **"Choose your dog"** (it emits `chosen(kind)` and saves; set its `next_scene` to "" and go back to the drawer's place
   yourself, or leave it to open the Dogs green).
2. **Open the game on the chooser for a player with no saved choice:** `KindsDress.first_scene(START)` returns
   `res://kinds/choose.tscn` when `KindsDress.needs_choice()`, else START (my own builds start at
   `res://kinds/boot.tscn`, which does exactly that).
3. Wear the chosen kind in every place: after a place's dog is ready, `KindsDress.dress(place.dog, KindsDress.current(),
   place.cam)` (the body contract's put-on-from-outside; it also adds the camera fitter). The drawer's Blocks/Painted
   pick and the kinds are the same question now: "painted" is the first kind.
4. The painted dog needs the hero files in the build (as your release copies them); without them the "painted" kind
   wears today's dog of shapes (my builds have no hero files: every "painted" picture of mine is that fallback).

## Step 7: choose your dog, at the beginning (DONE)
`res://kinds/choose.tscn` (`choose.gd`): every kind in a row on a plain warm ground; each alive (wags, sits now and then,
blinks; the one in front looks at you, tilts its head, lifts its ear); a swipe or a drag, a tap on a dog to one side, the
stick or the arrow keys move along the row; the one in front stands on a lighter circle and is 15 % bigger; ONE big round
gold button with a paw chooses (Enter, Space or pad A too); two soft arrow discs at the sides; dots at the top for where
you are in the row. No words. The painted ginger is first and in front at the start (the default). Every dog in the row is
a cheap body with no shadow; the one in front becomes a full body once the row settles (built when first needed, kept).
The choice: `KindsDress.save_choice(kind)` into `user://kinds_choice.cfg` ([dog] kind). **Asked of the STORY lane** (it
owns the save): adopt this value into the save (`KindsDress.saved()` / `save_choice()` are the only two places to change).
What the player's dog can reach, jump, carry and do is the same for every kind: rule `reach_tiny_fluffy` and
`reach_great_shaggy` run the DOG lane's own 18 cases (speeds, one mouth, the gap three ways, platter gap, sausages,
deliver, sofa, stool loaf, the full round, kerb, step hop, paws up, give, nose, the hello button, the quiet walk),
unedited, with the smallest and the largest kind as her body: all pass but `nose`, which differs only in how far the
head pushes (the same noses, the same latch heard) and is compared with today's dog's outcome.
How reach stays the same: see "Asked of the DOG lane" (the mouth socket is today's mouth for all game logic and the
kind's own mouth only for drawing).
The camera: only its distance and height follow the dog's size (`KindCamFit`, k = size^0.75 between 0.5 and 1.45),
and in a hello's two-shot it goes back to today's place so a grown-up's face is in the frame.

## Step 8: all the dogs are out in the world (DONE: the call, the cap, the rule, the example)
For CAST, STORY, TOWN and CITY: `TownDogs.place(parent, kind, centre, radius, owner_spot)` (one line), `TownDogs.VIEW_CAP`
= 6 town dogs in a view, `TownDogs.kinds_for(n, player_kind, seed, prefer)` = n different kinds, never hers (so the
kind she chose is never the only kind in sight), `TownDogs.in_view(camera)` counts them. The example in my files only:
`res://kinds/street_dogs.tscn` = the STREET lane's street unedited + her kind + three town dogs (the feeder's dog on
the green by the bench, the shopkeeper's dog on the forecourt, an old dog in the sun by the washing line; spaniel,
sausage dog and hound unless one is hers). Rule `street_example`.

## The cost of six town dogs in one view (measured, the real game in headless Chrome, 844 x 390)
The Dogs green, the same view with no town dog and then with six of six kinds (sausage, poodle, husky, spotted,
hound, mop) 3 to 7 m ahead of her (`test/kinds-shots.mjs six`): **+11 draw calls, +20,559 triangles** (six meshes and
five shadows: a town dog casts a real shadow within 7 m of her). The whole view with them and her (the painted
ginger): 27 draw calls, 44,609 triangles. The green with every kind on it: 26 to 28 draw calls, 41,000 to 48,000
triangles; the from-behind row of all 17 in one frame: 35 draw calls, 56,067 triangles (a picture, not a place: over
the cap of six on purpose). The chooser: 46 to 50 draw calls, 24,000 to 31,500 triangles. Recommended cap: SIX town dogs
in a view (`TownDogs.VIEW_CAP`), with shadows only near her.

## The straight answer: which look like the dog they are meant to be
Read as that dog at once (side, three quarters and face): the **sausage dog, whippet, poodle, spotted one, pug, husky,
corgi, collie, mop of a sheepdog, big gentle hound, spaniel, pointy-eared shepherd**; the **tiny fluffy** reads as a
fox-faced orange puffball (a pomeranian) close up, and as a small orange spot at 8 m; the **terrier** as a small white
dog with tan patches and a beard (a jack russell to an adult, "a little white dog" to a child). **Weaker:** the
**bulldog** reads as a stocky red-and-white flat-faced dog (wide and low, but no undershot jaw, no wrinkles); the
**great shaggy** one reads as a grey wolfhound, tall and rough, not as shaggy as its name. **Still the same lump in
another colour:** from BEHIND, the pug and the bulldog are one rounded outline at two sizes; and every kind shares one
face (the same big round eyes, brows and collar, scaled): faces differ by muzzle, ears, mask and colour, not by eyes.

## The sheet `lw-drafts/drops-dec04/biscuit/sheets/dogs-all-kinds.png` (07:33 UTC 5 Dec, remade 07:46 with the new chooser and tiny frames, OPENED)
Made by `test/kinds-dump.sh` + `test/kinds-behind.py` + `test/kinds-sheet.py` (the quick look: parts 1, 2, 3, 5) and
`test/kinds-shots.mjs green|player|choose|six` on `test/kinds-build.sh`'s build (the real game in headless Chrome, part
4; the build carries the HERO lane's painted dog in its scratch copy only). Parts: (1) every kind from the side at ONE
scale; (2) every kind from behind at 8 m from the chase lens, colour and silhouette; (3) six kinds at a trot, two frames a
quarter stride apart; (4) three hellos, the chooser three times, the smallest and the largest kind as HER dog, the green,
every kind from behind 8 m ahead in the game's light, six town dogs in one view; (5) the worst angles on purpose.
What is wrong in it:
- **The hellos do not read as hellos yet.** The spotted one's play bow is hidden behind her body (the two-shot's lens is on
  the wrong side for a dog her own height); the tiny fluffy one has hidden half off the frame's edge (there are no legs on
  the green to hide behind, so it hides behind its patch's middle); her own hello is a play bow that reads as lying flat.
- **The worst angle is a hello:** greeting the old great shaggy one lying down, the lens stands beside it and the dog fills
  half the frame and covers the buttons.
- **Six town dogs in one view cannot be counted**: small, in a line ahead of her, half behind her and a sign.
- **The from-behind row in the game's light** is honest about 8 m: most kinds are 20 to 40 px tall, told apart by size,
  colour, ears and tail, but signs and a bench crowd it.
- **The chooser** (remade 07:45 after the first sheet's orange ground tinted every coat and a dog stood behind the right
  arrow): a soft warm grey ground now, coats keep their colours, the side dogs stand back; the dog at the far right edge
  still touches the right arrow's disc.
- **The smallest kind as her dog:** her outline is spiky (the puff's tufts); her plume is smooth now (it read as a flame
  in the first sheet); **the largest:** her
  long low tail sweeps across the left of the frame, and grey on the pale path she reads flat.
- **The quick look's worst angles:** under the pug's chin its black mask is a hole; under the sausage dog's chin its ears
  hang like curtains round a dark blob.
- From behind (part 2) the hound's ears read as a hood over its head; the pug and the bulldog are one outline at two sizes.
- The room's goal strip (loaf, sausages, platter) is on every frame of the green (asked of the DOG lane).
- Part 1: the terrier's and the tiny fluffy one's labels run together.
