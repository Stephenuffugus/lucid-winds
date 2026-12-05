# NOTES.md: Biscuit Bandit, the ROOM lane, then the DOG lane

## The DOG lane, 5 Dec 2026, brief 140 (NO STICK AT GATES, BEAT LENS BOTH SIDES, FADE DOES NOT STOP THE LENS)

- **For every lane: how to put a thing in the fade group.** `node.add_to_group("cam_fade")` on the MeshInstance3D itself (or
  any VisualInstance3D, or a CollisionObject3D whose parent is the drawn thing): standing between the lens and the dog it fades
  to 0.75 transparency (or its own `cam_fade(alpha)` is called if it has one), and its collider (the node, or its parent if
  that is a body) is never a wall to the lens. Meshes work now (until 140 a mesh in the group threw in `_fade_tick` and stopped
  the lens step; STORY faded through point nodes instead: those still work too). Rule `fade_mesh`.
- **NO STICK AT GATES:** pushed into a wall, fence, post or hedge at any angle short of straight on she slides along it at her
  full pace; straight on she stops, a push to either side frees her in 5 frames; a post's lip is peeled round; an inside corner
  stops her; a kerb or a step (a flat top 4 to 52 cm up) is still hers to hop, never slid along. A funnel draws her through a
  gate, doorway or hedge gap within a metre of her path (at most 25 degrees, stick within 45 degrees, her way blocked, never at a
  run, never into a gap under a table). TOWN: a wall she should hop by herself when run at with the stick held: set
  `collider.set_meta("dog_hop", true)` (nothing sets it today). Tests read `dog.wall_slide`, `dog.funnel_deg`,
  `dog.slide_frames`, `dog.funnel_frames`, `dog.peels`, `dog.corner_frames`.
- **BEAT LENS BOTH SIDES:** the beat lens weighs both sides as each would stand (pulled in by its wall) and takes the one that
  holds her head top and the dog's head and chin with 8 % to spare (else the one nearest to it); then every frame its field of
  view opens (up to 80 degrees) as far as needed to keep them in from where the lens really stands. `cam.beat_lens` gains
  `sides`, `holds`, `fov`, `fov_max`.

## The DOG lane, 5 Dec 2026, brief 136 (the beat lens and the asks; the commits of 16:05-17:14 say "brief 133" by mistake: it is 136): what changed

- **THE BEAT LENS (BEAT LENS READY):** when a person PERFORMS a beat at her (the old lady's `perform("tut_tut", dog)`; any person
  with `frame_points()`), the lens frames that person's head, hands and hips and the dog's head: from her side swung 20 degrees
  toward the dog, at the dog's eye height, 1.2 to 1.9 m out, in over 0.4 s, holding for the beat, back behind her in 0.3 s; never in
  a wall (the side with room, then pulled in), not in a place's first 20 s, a push of the stick ends it at once. **STORY's call:**
  `cam.frame_beat(person, dog)` (seconds 0 = while she performs); STORY's present `frame_two(lady, dog, 4)` right after
  `perform` already takes it (the lady node or its `cast_body.body` both work). Rule `beat_lens`: her head 51 to 58 px at 844 x 390
  (the chase lens: 30), both heads in every frame.
- **A DOG-TO-DOG HELLO HELD TO ITS END (asked by KINDS):** `frame_two(dog, another dog, s)` (and her paw's hello to any
  `town_dog` / dog-like greetable, by itself, 2.4 s) is a dog-sized two-shot from the side with room: both whole dogs in the
  frame with 12 % to spare, the lens never under 0.45 m off the ground nor nearer than 0.9 m to either dog; it HOLDS while the
  other dog answers (its `hello_busy()` if it has one, else a town dog's state circle / bow / yap / spin / thump while greet_t
  runs), 9 s at most, then glides back behind her. Rule `dog_hello_held` (standing and lying: held 3.55 s to the end of the bow,
  178/178 frames both whole, lens 0.45 m up at least, 1.47 m from the nearer dog). KINDS: your `kind_cam_fit._dog_two` can go.
- **THE GOAL STRIP'S SWITCH:** `ui.goals_visible = false` draws no goal strip (the Dogs green, Choose your dog); its room at
  the top stays clear of controls either way. (KINDS: your `_draw_goals` override can go.)
- **frame_share is a wall-clock rule:** under the box's load of 14 to 16 (six lanes' engines at once) it fails with the OLD camera
  as well (16:29, old 5,017 us per frame, new 4,622 us); it passed at 16:03 under a lighter load. Re-run it on a quiet box.
- **ASLEEP, SHE BREATHES (asked by WORLD):** `dog.nap()` now sends `breath` (3.2 s a breath, in over 40 %), an ear twitch
  (`ear_l`/`ear_r`, every 3.5-8 s, the first at 2.6 s) and `dream_run` (1.8 s every 10-18 s, the first at 7 s, a small tail thump).
  The body swells ONLY the skin weighted to the root (her barrel) about `BREATH_AT`: the back rises 2.6 cm, the flanks 1.3 cm each
  side (4.5 px from 2 m at 844 x 390); the front paws paddle. Seeded: the same nap every time. Rule `asleep_breathes`.
  WORLD: the title's 6 % scale stand-in can go.
- **DUST THAT BELONGS TO THE HOUR (asked by WORLD):** `DogDust` is a `day_listener` (`on_day_part`): its puffs carry the hour's
  light (`DogDust.LIGHT`: night 0.13/0.16/0.24, evening warm 0.74/0.6/0.46) and the warmth of any lamp's pool they rise in (group
  `lamp`, metas colour/reach/on). Unshaded still: ONE draw call, no light passes. Pavement puff luminance: midday 0.93, evening
  0.58, night 0.15, night in a pool 0.69 (warm). Rule `dust_by_hour`.
- **SEEN FROM BEHIND (5):** caught, her head turns 0.75 rad toward the lens (`caught_side`, fixed when caught; only a quarter of it
  while she looks up at whoever caught her) and the paw she lifts is the one on the lens side; the gulp's throat swell is doubled
  (`GULP_X` 0.64) and a LICK follows (channel `lick`, 0.55 s, the tongue up over the nose and across); in a turn the head LEADS in
  (`HEAD_LEAD` 0.6 x the lean) and the tail STREAMS out (`TAIL_STREAM` 0.55 x, more to the tip). Rule `seen_from_behind`.
  KINDS: new channels only (`breath`, `dream_run`, `lick`, `caught_side`) and new consts/vars; no function renamed or removed.
- **THE BEAT LENS AT THE COTTAGE (the wall test):** `node test/dog-walls.mjs beat_walls` on a build of this head merged with
  TOWN's newest HOME (`git merge-tree --write-tree HEAD biscuit-town-dec04`, archived to /tmp/biscuit-scratch/ht): ten "Tut tut"s,
  her on her front step and at its foot, the dog 0.85 m from her at five angles: 2,350 frames, the lens NEVER in a solid (it was
  6 frames inside a stack of pots on the glide there: the glide is now pulled in along the line to the aim too). Her head 45 px
  and both heads in the frame in 1,817 of 2,050 settled frames (89 %); the misses are her raised finger's moment and the laugh
  (her head top at the edge for a few frames) and her head at 42.6 px when she stands tall on her step. Tuned for it: the lens
  rises 0.7 of the way from the dog's eye to the middle of them (`BEAT_LIFT`), both heads AND the dog's chin are key points with
  8 % to spare (`BEAT_KEY_SPARE`), the beat eases at 6 (`BEAT_EASE`).
- **STORY's own call, on a scratch merge (17:25, nothing committed of it):** this head merged with `biscuit-story-dec04`
  (merge-tree), the story's `evening.on_caught()` called in HOME with a dog put on her room's floor beside her: once it took the
  beat lens for her whole beat (235 frames, both heads in 205/205, her head 54.6 px or more); in the later runs the same setup made
  her SHOO the dog (a dog standing in her room) and the story carried it to her window within 40 frames, so the lens let go
  ("apart") after 51 frames. That probe is not the evening's real path: the real caught path is the STORY bot `ev_bot_caught`,
  run with this camera below. Probes in /tmp/biscuit-scratch/st/proj/story/test/beat_probe*.gd (they extend STORY's test).
- **STORY's REAL caught path with this camera (17:35, scratch merge, STORY's own bot `ev_bot_caught`):** the beat lens fires at
  her `on_caught()`, but the dog is 2.6 m from her (the dog at (0.97, -6.17) by her table, she at her door (-1.15, -4.67)), and
  the story moves her on to another act within 12 frames: at first the lens let go with that act. Now `frame_two(a, b, s)` holds the
  beat lens the s seconds asked (4.0), whatever act she moves to: 144 frames (2.4 s), both heads in 88 of 114 settled frames, her
  head 40.5 px at the least, then the story parts them by more than 3.5 m and the chase lens comes back. **Asked of STORY:** at
  `on_caught()` bring the dog within 0.9 m of her (the CAST lane asked it too: she reaches 0.6 m to ruffle) and keep her own
  `perform("tut_tut")` playing its 3.9 s (no other act on top), and keep the two together for those 3.9 s. Then the player sees
  what `beat_lens` proves on open ground: her head 50 to 59 px, both heads in every frame.
- **A fault in my own tests, found in the pictures (17:58):** `look_at(target, UP, true)` turns a cast person AWAY (the cast faces
  -Z, as its shows place them): until 17:58 the debug lady and both beat tests had her BACK to the dog, and the first NEW pictures
  show her from behind. Mended; `beat_lens` now also asks her face toward the lens in every frame: 211/211, her head 55.6 to 69.8
  px; the cottage sweep (4 beats) never in a solid, her head 48.6 px at least, both heads in 95 % of settled frames.
- **What is wrong in `sheets/dog-lens.png` (18:22, opened):** the fixed build's NEW 1-3 and the ease-in show the joke (her face
  with glasses, the straight arm out over the dog's nose, the dog looking up), but her "Tut tut!" bubble lies over the goal strip,
  at 0.1 s her head is under the strip, at 1.4 s the dog shows the back of its head. NEW 4-6 are the 17:12 build (her back to the
  lens, and the lens let go early: both mended). NOT SHOT: the ease back, the stick, the dogs' hello, asleep, night dust, item 5,
  the worst angle (the page closes at about 200 s; each wait for the lock was about 20 minutes). Re-shoot: build
  (`BB_SCRATCH=/tmp/biscuit-scratch/lensweb2 tools/build-web.sh`), serve, `MODES="more five night" /tmp/biscuit-scratch/lens-pics.sh`.
- **The beat lets go when the two part:** further apart than 3.5 m (`BEAT_APART`) or a wall between her chest and the dog's head
  for 0.3 s (`BEAT_WALL_S`; her own body is not a wall): the chase lens again. Found when a probe dog slid out of her open window
  mid-beat and the lens stared at her through the wall. Rule `beat_lens` checks "apart".

## The DOG lane, 5 Dec 2026, brief 127 (the feel you can SEE): what changed, what is wrong

Commits (66/66 at each, press table unchanged, worst line the jump at 83 ms): eb3c127da (1), 6ce0f328e (2) (3) (5), 48e4fd424 the
sheet maker. Nothing of the body contract renamed or removed (KINDS: `dog_body.gd` has new vars and channels only).

| Piece | What it is now |
|---|---|
| New body channels | `crouch` (0..1, snapped in within 2 frames), `air_v` (+1 rising .. -1 falling), `lunge` (the steal), `gulp` (0 jaw .. 1 chest, the throat's swell), `caught` (already sent: now drives a low body, flat ears `CAUGHT_EAR`, a lifted trembling paw), `yawn` (head thrown back), `stretch` (the long bow). A body that ignores them is still correct. |
| The jump | `JUMP_CROUCH` unchanged (0.05 s): the crouch is DEEPER, not longer (chest down, rump up, ears back, tail flagged). In the air: hind legs thrust back rising, all four tucked at the top, front reaching falling, ears and tail lifting. `HANG_V` 1.4 / `HANG_G` 0.5: a fifth longer in the air at the canon's SAME top height (0.9 / 1.1 m); a jump carries about a fifth further. `dog.hang`, `dog.jump_base_y`. The lens follows only `JUMP_FOLLOW` 0.3 of her rise. Landing squash twice as deep, legs fold. |
| Lean, skid, ears | `LEAN_K` 0.08 (was 0.04), `LEAN_MAX` 0.8 rad, rump swing x2; skid swing 1.25 rad, roll 0.5, front paws scrabble; ear and tail overshoot on a stop x2 (`TAIL_LAG_ACC` 3.2). |
| Dust | `DogDust`: 64 quads, ONE draw call; two-toned puffs (light core, darker rim); `GROUND` tones (darker on tile and wood, light on street); `BITS` (grass flecks, gravel grit, puddle drops); `MARK` (flat skid marks, 2.2 s). `dust.puff(p, v, size, col, life, grav)`, `dust.bits(kind, p, v, scale)`, `dust.mark(kind, p, way, width, life)`. Ground kinds `puddle` and `water` splash if TOWN ever answers them. |
| The steal | the held picture is the LUNGE; `cam.push_in()` (32 % in 0.16 s, back over 0.9 s; only nearer her along the free line); eyes squeezed shut through the gulp. |
| The lens in tight places | it first comes in LOW behind her shoulder (`TIGHT[7]`, swung `SHOULDER_YAW` 0.55 rad to the open side, looking a little down, 1.3 m back), never while she is perched; only then does it rise over her. `SHOULDER_ON` switches it. |

### Asked of other lanes (brief 127)
- **STORY**: the meal she steals: give it its real shape (a chop, a sausage, a pie slice) in your corner; the room's picture page uses a
  chop (meat and bone) until then. At this camera distance a 15 cm brown chop disappears against her ginger coat: make the meal LIGHT
  or bright against her (a pink ham slice, a white fish, a golden pie), or 20 cm or more.
- **TOWN**: `ground_kind` could answer `puddle` (and `water`) where there is one: she splashes.
- **WORLD**: nothing new; the dust is still one draw call (64 quads, 128 triangles at most).

### What is wrong in `sheets/dog-feel-2.png` (final, 12:04 UTC, 6c333a729 and the jump row 558eed88a, opened)
- The top of the jump (re-shot 12:03 at 558eed88a, the lens following 0.6 of her rise): high (0.93 m) and tucked, her body just
  under the goal strip, the tail's tip at its edge. From behind the crouch is HELD for the picture (the real one is three frames).
- The lean still does not read in a still from behind at a trot: she is small, the roll is lost in her outline. In motion it shows;
  as one frame a stranger would call it "turning".
- The steal: the pink chop shows at her nose before and in the lunge, but is small (about 15 px); the lunge reads as "head down to
  it" more than "the whole of her shot forward"; the push-in reads (she is bigger in snap); the gulp's swell down her throat cannot be
  seen at this size (the head going up can); the tail spin reads only as a high tail in a still.
- The caught look: from her side it reads (low, head down, ears flat); from straight behind she is a low small lump.
- Dust: dark street (two big light puffs), lawn (flecks), gravel (grit and rings) read; on the pale tile it is two small grey rings.
- The kitchen corner NEW: the lens is low behind her shoulder (0.83 m up, was 1.59), not staring down; but she stands half against
  a pale wall that fills a third of the frame, and the counter's top cuts across behind her.
- The yawn and the stretch are quick looks (no browser frame of waking in the sheet).

### The straight answer: shown each strip with its label hidden, which would a stranger still not name?
The lean (it reads as "turning"), the gulp (the throat's swell is invisible at phone size: "she ate it" reads, "she gulped" does not),
the caught look from straight behind (a low lump), and the tile dust (too faint). Named without help: the jump (crouch, top, landing),
the skid on gravel and lawn, the steal's lunge and push-in, the cower from the side, the yawn and the stretch (quick look).

### Item 4 (the low lens): the history (now DONE, see the third try)
With `TRY_ORDER = [0, 7, 1, ...]` (the low over-the-shoulder place tried before any rise), rule camera_walls put the lens INSIDE a
solid once (the room's east side, tight 7, the lens under the floor line: y -0.71) and 0.36 m from her (14 frames under the limit);
camera_tight's lock-up chose it at rest (lens 0.53 m up) and she was over 62 % of the screen for 15 frames. Likely cause: the shoulder
test casts from the pivot with the yaw swung, but the place then eases its YAW through `dodge` while `low` and `rise` ease separately,
so the eased lens passes through places that were never cast; and the pitch +0.04 under a -9 degree base still drops the lens to the
floor line in the room's corner.
Second try (11:03 to 11:08, now in follow_cam.gd behind `SHOULDER_ON := false`): the shoulder always looks a little DOWN
(TIGHT[7] = [-0.06, -0.08, 0]) and must stand 1.3 m back; leaving it cuts the swing home; the swing waits while a rise is held; the
shoulder place cuts to its own swing when taken. Results, ON: camera_tight PASSES (re-cut: at rest the lens may be low behind her
shoulder, tight 7, 1.5 m back, 0.72 m up, she is 47 % of the height); camera_walls: never inside a solid, but 10 frames nearer than
0.72 m (0.55 m) on leg 4, a perched rise right after the shoulder. Next: when she is perched (cam.perch > 0) never take the shoulder
(the perch already swings the lens to her right shoulder), then run the full sweep and HOME's test/dog-walls.mjs before turning it on.
**Third try, 11:14: DONE and ON.** The shoulder is never taken while she is perched. ON: camera_walls 1,520 frames, never in a solid,
nearest 1.12 m (as before); camera_tight passes (at rest LOW behind her shoulder, 1.5 m back, 0.72 m up, she is 47 % of the height);
camera_perch passes; HOME's sweep (test/dog-walls.mjs, TOWN's home.tscn in /tmp/biscuit-scratch/lanes) 2,230 frames, never in a
solid, nearest 1.78 m; 66/66. The switch: `SHOULDER_ON` in follow_cam.gd.

## The DOG lane, 5 Dec 2026, STEP 10 (brief 114, the feel): what other lanes call now

Branch `biscuit-dec04`, the world's step 9 head (0ced1f3ff) merged in first (22d2acfbd, 54/54 on it). Built on
the plan's recommendations for: none of the ten questions directly; "Tut tut is the worst" (a comic beat: the
caught look ends in a hopeful wag) and "she may eat what she steals" (the gulp) are the owner's own order.
A commit and a rule each; the rules are 66 (`node test/rules.mjs`, about 3 to 4 minutes on this busy box) plus
`node test/dog-walls.mjs` (HOME, the camera's wall sweep).

### Asked of other lanes (step 10)
- **STORY**: call `dog.steal_beat(item)` at the take (it hides the item, never frees it; `ate(item)` says when);
  for "Tut tut" `dog.set_mood("guilty", 1, 4)` and `cam.frame_two(lady, dog, 4)` (`cam.end_two()` ends it early);
  the nap: `dog.nap()` then `dog.wake_up()` (signal `woke`); `dog.is_sneaking()` and `dog.heard_r` (metres)
  for the cat and the old lady; your Sniff button can go into the paused panel with one line,
  `ui.add_action("sniff", "Sniff", "nose", hide.toggle_sniff)` (on screen it sits 3 px into Bark's touch area
  at 844 x 390; the nearer centre wins, so it still works); the plate and the basket join `greetable` with
  `hello_kind()` "take" and "nap" (the paw says Take / Nap and calls their `on_dog_hello`).
- **WORLD**: the page's `window.buzz(ms)` (the dog calls it at the steal; without it she uses
  navigator.vibrate). Her shadow's stand-in is on her own body now (a "ShadowProxy" beside DogMesh,
  SHADOWS_ONLY, 452 triangles): `_shade_dogs` finds it and still flips real/blob as before. The dust is ONE
  more draw call (MultiMesh "PawDust", at most 96 triangles, none indoors on carpet).
- **SOUND**: names `steal`, `gulp`, `yawn`, `sneak_on`, `sneak_off` (plus `hello`). Footsteps by
  `dog.ground_kind()` and quieter while `dog.is_sneaking()`.
- **TOWN**: `ground_kind(p)` on the section root is read (`dog.room`); things that should FADE between the lens
  and her instead of stopping the lens (lamp posts, branches, signs): add them to the group `cam_fade`.
- **CAST**: your `offers(what, at)` after a hello is now answered: she takes a biscuit or a crust and gulps
  (`dog.eat_treat(at)`); hide the offer mesh at about 1.0 s (she closes on it at 0.9 s).

| Piece | What it is | Rule |
|---|---|---|
| The screen (ui.gd) | Stick left; Jump (bottom right) and Bark (left of it); the paw ABOVE them only while something is in reach (a greetable; a food in reach in the room, "Take"; the bed while carrying, "Drop"); Turn shares the paw's place; one small Actions button top right. Every button 48 px+ as drawn, SAFE_SIDE 48 px from the sides (a notch on its side is 47), SAFE_BOTTOM 22 (the home bar); upright 16/47/34. Nothing above 44 px between a quarter and three quarters of the width. The touch nearest a button's centre wins. | `screen_layout`, `controls_clear` |
| The Actions panel | `ui.open_actions()` / `close_actions()` (the button or Tab; Escape closes; keys 1-9 pick). PAUSES the game (`get_tree().paused`, the ui runs ALWAYS). Sit, Lie down, Shake, Sneak, Grab/Drop (88 px buttons with pictures), then the lanes' own: `ui.add_action(id, label, picture, callable)`, `ui.remove_action(id)`; pressing closes the panel first. A touch outside the card closes it. Keys: C sneak, X lie down, H shake. | `screen_layout` |
| Gait by reach | The touch stick: under 0.42 of its reach a walk, a trot by 0.72, from 0.9 a run (`ui.run_on`, every scene already reads it), back to a trot under 0.8. Keyboard: keys trot, Shift runs, Alt walks. | `gait_sneak` |
| Sneak | `dog.toggle_sneak()`, `set_sneak(on)`, `is_sneaking()`; belly low (channel sneak 1, standing too), at most 1.1 m/s, quiet, no dust, a mark over the stick. The part-way walk keeps careful paws (sneak 0.35). `dog.heard_r` / `heard_radius()`: still 1 m, walk 4.6, trot 7.8, run 13.2; x0.3 sneaking; 10 m for 0.8 s after a bark, a landing, a skid. | `gait_sneak`, `quiet_walk` |
| Lie down | `dog.toggle_lie()`, `lying()`: lies with her head up (lie 0.8); the stick or Jump gets her up. | `screen_layout` |
| The feel | A crouch before the jump (0.05 s; signal `jumped`, `landed(strength)`); the scrabble never holds her off the mark (only the run's kick past a trot is late); a lean into every turn from a walk; the skid slides 1.7x on tile and wood, 0.6x on carpet (`dog.ground_kind()`, `skid_slip()`); the tail LAGS on a spring (`body.tail_lag`); paw dust by ground in ONE MultiMesh (`DogDust`). | `feel`, `press_motion`, `moves_cute` |
| The steal | `dog.steal_beat(item)`: the picture holds 0.1 s (her pose and the lens, `cam.hold()`; clock and sound run on), the jaw snaps, the food glides in, a gulp, the tail spins; `buzz(ms)`; control back at 0.45 s. `stealing()`, `held_picture()`. | `steal_caught` |
| The caught look | `set_mood("guilty", 1, s)`: ears flat, eyes wide, tail low, a cower, no walking for 0.8 s; the last quarter (at most 0.9 s) one hopeful wag, ears half up. | `steal_caught`, `ears_spring` |
| Waking | `dog.nap()`, `dog.wake_up()` (2.87 s: head up, yawn, stretch, shake, steps out; the stick or Jump cuts it at once), signal `woke`. | `wake_up` |
| The camera | Look-ahead on the aim (`cam.ahead`); `cam.frame_two(a, b, s)`, `end_two()`, `two_shot_on()`; `cam.hold(s)`; the fade group `cam_fade`; never in a wall (cut to the tight place, a DODGE round her out of a corner, a false perch mended); a take or a treat swings it to her side. | `camera_walls`, `frame_two`, `hand_two_shot`, test/dog-walls.mjs |
| Her shadow | The body builds its own ShadowProxy (452 shadow triangles instead of 8,095). | `shadow_standin` |
| From behind | No pale underside or pale nape tips; a ruff over the collar's back; one dark ear only. 8,095 triangles. | `faces_away` (lens dot -0.97, head 0.26 m farther than her middle) |

### Press to motion (rule `press_motion`, physics frames at 60 a second, through the input actions)
| Move | Before (step 9 head) | After | Limit |
|---|---|---|---|
| Jump (press to 1 cm up) | 2 frames, 33 ms | 5 frames, 83 ms (the crouch) | 120 ms |
| Start (still to 5 cm/s) | 1, 17 ms | 1, 17 ms | 2 frames |
| Stop (let go at a trot to slowing) | 1, 17 ms | 1, 17 ms | 2 frames |
| Turn (stick swung 90 degrees to her heading moving) | 1, 17 ms | 1, 17 ms | the frame the stick moves |
| Run start (full stick + run, to 0.5 m/s) | **10, 167 ms** (the scrabble held her) | 4, 67 ms | 4 frames |
Worst line now: the jump, 83 ms (by design: the crouch).

### The camera's wall tests
- Room (`camera_walls`): both rooms' eight walls, hugging and straight into each, 1,520 frames: never in a solid,
  never nearer her middle than 0.72 m after the first 8 frames of a leg (nearest 1.12 m); right after the test
  teleports her into the NW corner the lens is 0.66 m for two frames (not a place a player reaches).
- HOME (`test/dog-walls.mjs`, TOWN's home.tscn): the passage (in, both sides, at a run), the back lane (north
  wall, south wall, at a run), the churchyard wall, the viaduct's face (along both ways, at a run): 2,230
  frames, never in a solid, nearest 1.78 m. Before the fixes: 7 frames inside the lane's north wall (a false
  perch) and 22 in the room (the 0.7 m floor pushed the lens into walls).

### Her scripts' share of a frame (rule `frame_share`, headless, this busy 2-core box, 600 frames of trotting,
turns, runs and skids): brain 290 us, body 391 us, camera 248 us, dust 30 us = 0.96 ms a frame. A phone four
times slower: 3.8 ms, 23 % of a 60 Hz frame. Not measured: the ui's drawing (in the page's 2D pass).

### Budget (her part)
She is 8,095 triangles (was 7,825: the nape ruff), 1 draw call; her shadow 452 triangles (was 7,825 drawn
again); the dust 1 draw call, at most 96 triangles; the controls unchanged (one triangle array + labels).

### Other lanes' suites with this dog (5 Dec, 09:30-09:45, own scratch /tmp/biscuit-scratch/lanes)
story 41/41, town-home 5/5, sniff 11/11 (after keeping the walk's old speed ramp: its first-person walk was
tuned to it), street 14/15: `ball` FAILS on STAGING, not on her: the kick puts her 2 m east of wherever the
carried ball came to rest, and with the step 10 body (the lean moves her mouth) the dropped ball rolls 2 m
further west, with a static (`Static1`) between her and it; she runs into it. **Asked of the TOWN lane:** stage
the kick at a fixed open spot (or ray-check the 2 m). Not edited (their file).

### The sheet `lw-drafts/drops-dec04/biscuit/sheets/dog-feel.png` (opened). What is wrong in it
- Builds: the layout and the panel from 7f43e274 (before the softer ruff); the moves, the steal and the skid
  from the served build of their run (f48cff35 from 09:48 on). The proof from behind is the quick look (her
  mesh, not the game's light).
- The crouch before the jump is hard to see at this size (0.05 s, a squash); the jump is low from her side.
- The lean frame does not show a clear lean (she is near the door frame, the turn is gentle).
- The steal: the jaw snap and the gulp's head-up are small at phone size; the food is a plain yellow block
  (the STORY lane's meal will be the real thing); the tail spin reads as a curl, not a spin, in a still.
- The kitchen corner: the lens climbs high and looks steeply down on her (the tight rise), she is small.
- From behind at 0.9 m the nape ruff still shows three soft lumps.
- The skid (re-shot along the kitchen's open side at 10:08, from 6 m/s): the back end swings wide and she leans
  at step 4, turns by 11, trots off by 23; the DUST does not show (gravel-coloured puffs on the pale tile floor,
  a few pixels). The first skid shots ran into the partition wall (she rears up against it: a frame worth a
  look by itself, running into a wall at a sprint makes her rear up).

### The two straight answers
- **Which move still answers late?** None by the limits. The latest is the jump, 83 ms (the crouch, on
  purpose; the limit is 120). The run's KICK past a trot is late on smooth ground for 0.35 s on purpose (the
  scrabble); she leaves the mark at once (67 ms to 0.5 m/s).
- **Where can the camera still be pushed into a wall?** In the sweeps (3,750 frames, the room and HOME's
  passage, lane, churchyard wall and viaduct) nowhere. Still possible: (1) inside a MESH with no collider (a
  tree crown, a washing line): the lens casts only against colliders; (2) during a glide (frame_two's hand
  back, take_back) the lens moves on a straight line that is not cast, so it can cut a wall's corner for a
  few frames; (3) right after a place moves her (a teleport into a corner) it comes to 0.66 m of her for two
  frames; (4) the player's own drag toward a wall is pulled in by the cast, but not swept in every place;
  (5) the STORY corner's cottage kitchen was not swept (TOWN's home.tscn was).

### Decided alone
- Bark sits LEFT of Jump on the bottom row (not above it), the paw above both; Actions at the top RIGHT corner
  (the STORY lane's panel is top left).
- The paw also answers a food in reach in the room (Take) and the bed while carrying (Drop), so the room plays
  without opening the panel.
- The part-way stick is a careful walk (sneak 0.35), the Sneak toggle is the belly-low creep.
- Old rules re-cut to the brief: `moves_cute` (the scrabble may not slow her off the mark; the skid may last
  longer on tile), `camera_tight` (8 frames over 62 % allowed: she stands taller in the walk), `quiet_walk`,
  `under_table` (stick values mapped to the new reach). The watchdog 900 s, the runner 420 s.
- At a run the lens does not ease further back (the director wanted her a third of the screen at a sprint,
  brief 79); the look-ahead eases out instead.
- The fade: no lane's geometry fades today (none is in `cam_fade` yet); the room's table still dithers.


## The DOG lane, 5 Dec 2026, the short job (the director's asks after the sheet of 05:15 UTC)

Branch `biscuit-dec04`, from c0aef336a. A commit and a rule each; 54/54 rules at the end. What the other
lanes can call now (nothing of the body contract was renamed or removed; the KINDS lane's `dog_body.gd`
functions are all still there):

| Piece | What it is | Rule |
|---|---|---|
| The lens rests BEHIND her (`follow_cam.gd`) | The drift to her face (the portrait) happens only when she has stood still `FRONT_AFTER` (8 s) with no touch, key or camera drag (`ui.touch_age`, the controls are in group `bb_controls`), the place is older than `PLACE_CALM` (20 s, `cam.place_t`; a section crossing that keeps the same camera calls `cam.new_place()`), and no goal or mission step waits. The switch: `cam.front_drift = false` (never). The goal hook: `cam.goal_waiting = true/false` set by the place; left `null`, the camera asks up the tree for `goal_waiting()` (the room: a food not home) or `in_mission() != null` (the STORY corner). The stick (or a touch off the camera) breaks the portrait: the stick steers from behind her at once and the picture ORBITS back behind her in 0.3 s (never through her). After a hello, a give or a tug, the two-shot holds 1 s, then the lens swings back behind her (`VERB_HOLD`, `VERB_BACK`). | `lens_rests`, `front_portrait` |
| The STORY lane's asks | The paw goes the moment its someone leaves the group `greetable` (a hiding cat), back when it rejoins. A hello given sitting stays sitting: the paw's pat and ask, and the paw's play sign as a SEATED excited wag (a bow would stand her up), and the story's `greet()` / `hello()`. `play_bow()` itself still stands her up. | `hello_asks` |
| Take (the CAST lane's ask) | `dog.take_from(thing: Node3D) -> bool`: the mirror of Give. Anything held out (the cast's CastTreat, a letter, a ball, or an Item): she looks at it, turns to it, reaches her nose up with her mouth softly open (channel `take`), and at 0.9 s it glides the last centimetres into her jaws. She carries it as an Item of the new kind `held` (`Item.wrap_held(thing)`; not food: given, not stolen); Grab puts it down, Give gives it on. Meta `mouth_xf` (Transform3D) on the thing sets how it sits in her jaws. Refused (false) if she carries something, is in the air, caught, tugging, or the thing is more than 1.6 m off. The thumb moving before the take calls it off (it stays in the hand). Signals `took(thing, item)`, `take_refused(thing)`; state `taking`, `takes`, `take`; sound name `take`. `dog.can_take(thing)`. | `take_from` |
| The paw only for someone in front of HER | It always was measured from her nose and middle (never the lens): the sheet's "worst" stand-in was 1.93 m at 68.7 degrees, inside her cone. The margin that keeps a chosen one is now 2.3 m and 75 degrees (was 2.5 and 85). | `paw_her_front` |
| Sausages after a hand-over | A string nobody carries simulates itself (`Item._physics_process`): in a hand (`on_fetched`) it hangs and swings and settles in about 2 s; put down it falls and lies along the ground, then rests. | `sausages_after` |
| Sprint ears, profile | At a sprint the ears stream back and DOWN along the neck, close in, 20 % longer, tips unfolded and fluttering (`SPRINT_EAR`, `SPRINT_TIP`, `SPRINT_EAR_LONG`). The cheek tufts are a warm cream (`C_CHEEK`), the dark ear a shade lighter, hanging a little further back at rest (`EAR_BACK`). | (pictures; `dog_share`, `ears_spring` still pass) |
| The lens can look UP (the CITY lane's ask) | The player's own camera drag (the free right half of the screen; the right stick; I and K) tilts the view up to 55 degrees. Past 7 degrees only the AIM tilts: the lens stays low behind her, never under her or the ground. Standing still the tilt stays; it eases back level when she runs (1.6 rad/s). The place's hook: `cam.add_tall(id, foot: Vector3, top_y: float, reach := 8.0)` and `cam.remove_tall(id)`: standing still 1.5 s within `reach` of `foot`, nobody holding the camera, the lens turns to look past her toward it and rises to take in its top; the stick ends it. `cam.aim_pitch`, snapshot `aim_pitch_deg`, `tall`. | `lens_up` |

Pictures: `test/dog-asks.mjs new|old` on the room build (debug commands `cam_goal`, `cam_place`, `hand`,
`hand_crust`, `take_crust`, `hand_fetch`: test pages only).

### The sheet `lw-drafts/drops-dec04/biscuit/sheets/dog-asks.png` (07:45 UTC, 443 KB, opened)
From the player's camera at 844 x 390 with the controls on; builds checked by sha1 before each run (NEW 8bb364cb
for the sprint, 7b5ac453 for the rest: the same game but the sprint ears; OLD 21e67aac = 0aec9d9a8). Runs:
`test/dog-asks.mjs` modes old, newa, newb, sprint_old, sprint_new (each under two minutes), sheet by
`test/dog-asks-sheet.py`. What is wrong in it:
- **Second one and second eight:** the lens is behind her both times. But at second eight her ear scratch (the
  idle chain at six still seconds) turns her head back over her shoulder, so a bit of her face shows from behind.
  Sparkles from the bed's goal outline float beside her.
- **The sprint OLD and NEW are not one staging:** the OLD run on this box did not reach full speed in its time
  (5.4 m/s), so OLD is last shift's 7.1 m/s frame in the living room and NEW is 7.0 m/s along the kitchen. NEW:
  the ears hang lower, at the sides of her head, not as two discs on top; but at this size and from a lens 1 m
  up still rising off the partition wall, they read as short rounded flaps, not long streaming ears. The quick
  look from straight behind (no browser) shows them long and pointed: the game frame is weaker than that.
- **Profile OLD and NEW:** the change is small at this size: a cream cheek and a lighter ear set a little back;
  the dark ear still covers the back half of the side of her head.
- **Sausages handed over and not taken:** they lie down (the rule `sausages_after` proves it), but in the crop
  they are a small pink heap half hidden by her paws, beside the crust she dropped.
- **Sausages in the hand:** they swing in an arc (no post), but the stand-in hand is out of the frame, so the
  string seems to hang from nothing.
- **Take:** it reads at 2x: she reaches, then the crust is in her mouth and Drop is up. The stand-in hand is a pale
  disc on a blue stick with no person, and the crust is small. The CAST lane's people will make this frame.

## The DOG lane, 5 Dec 2026 (after the owner played step 8): HELLO READY, the hello contract's dog side

Branch `biscuit-dec04` with the world's step 8 head (90fd57aa0) merged in first (47/47 on it). What
the CAST and STORY lanes build against (the contract is in BISCUIT-COMMON.md, 01:40 UTC 5 Dec):

| Piece | What it is |
|---|---|
| Joining | `add_to_group("greetable")` + `func on_dog_hello(dog: Node) -> void`. Optional `greet_spot() -> Vector3` (default the node's position), `hello_kind() -> String` (`pat`, `play`, `give`, `ask`; anything else reads as `pat`). Hidden nodes (`is_visible_in_tree()` false) and nodes more than 2 m above or below her are skipped. |
| In reach | `dog.greet_near` (a Node3D or null), kept every physics frame: the nearest greetable within 2.2 m of her (flat distance, her middle to the greet spot) and within 70 degrees of her nose. Once chosen it is kept to 2.5 m and 85 degrees (no flicker at the edge); another must be 0.3 m nearer to take over. Caught (`guilty`), no one. |
| The paw | ONE button, drawn only while `greet_near` is set, in Turn's place (`ui.SHARED`: Turn shows only with a long thing in her mouth; the paw wins the place, except while the loaf is stuck at the gap). It pops in (a quarter second) and pulses for two seconds, then glows slowly. Picture: a paw print and a small sign: pat a heart, play a ball, give an open hand, ask a question mark. Label "Hello", or "Give" when she carries something and is within Give's reach (1.6 m) of them (`greet_kind()` is then `give`). In the same triangle array as every other control (no new draw call). The ui calls the dog itself (`ui._the_dog()`: the scene's `dog`, else group `player_dog`), so street, town, story and the room all have it without a line of their own; it does NOT emit `pressed("hello")`. |
| The key | E while the paw is up says hello and the event goes no further; with no one in reach E is Grab as before. (Input action `hello` = E.) A keyboard player sees "E  Say hello" (or "E  Give it") on a small card above the key line. No gamepad hello yet. |
| What a hello does | `dog.say_hello(node := greet_near) -> bool`: a short stop (for 0.8 s the stick is not obeyed: a thumb left on it does not walk her past them; then it walks her on; state `hello_hold`), she turns to them (6 rad/s), wags (happy 2 s, mood pleased), the hello pose toward the greet spot (channel `hello`); then `node.on_dog_hello(dog)`, then the signal `said_hello(node)`. Carrying a thing and within 1.6 m (Give's reach), the hello IS a give: she sits and offers it up (`dog.give(spot)`; signal `offered(at, item)` when the offer is up; the person takes it with `dog.hand_over()`). Otherwise what she does matches the paw's sign: `pat` the hello pose (nose up to them, tail going), `play` a play bow at them (channel `bow`, mood excited), `ask` the hello pose with a head tilt (mood curious). A second hello within 0.6 s does nothing. Sound name `hello` (the SOUND lane's `sfx.gd` ignores names it does not have). |
| The camera | While the hello pose is up and the player is not holding the camera, the lens swings round to her side (as for Give and Tug), and its AIM (not the lens) leans toward the one she greets (45 % of the way, at most 0.9 m): a two-shot, she on one side, they on the other (rule `hello_button`: at least 0.6 rad round after a second, her box over 20 % of the height and their head inside the picture at 844 x 390). A first try leaned the pivot instead: that walked the lens into her head (58 % of the height). |
| State (`dog.snapshot()`) | `greet_near` (its name or ""), `greet_kind`, `hellos` (count), `said_to` (the last one's name). |
| Test stand-in | `scripts/greeter_stub.gd` (`GreeterStub`): a plain figure that bends to her when told; the room's debug `{"greeter": [x, y, z, kind, yaw]}`, `{"greeters_clear": 1}` (test pages only). Not a resident: the CAST lane's people are the real ones. |
| Rule | `hello_button` (in reach / behind / 2.7 m / 80 degrees / kept to 2.35 m; a real touch on the paw: told once, a second tap at once ignored, she faces them within 15 degrees, the pose (a play bow for `play`); walking past with the stick held, E stops her (speed 0 after 0.37 s), she faces them, then walks on; E far from anyone drops the sausages, E beside them gives them; the shared place; whole on screen, 48 px, on three phones). `controls_clear` now skips pairs in `ui.SHARED`. |

With this dog (5 Dec, 02:10 UTC, each lane's own suite in its own scratch under /tmp/biscuit-scratch/lanes):
story 22/22, street 15/15, sniff 11/11, town 28/28, home 5/5.

### The sheet `lw-drafts/drops-dec04/biscuit/sheets/dog-moves.png` (remade 05:08 UTC 5 Dec, opened)
Made by `test/dog-moves-make.sh` (510 KB): the four camera faults OLD beside NEW, the hello button, the six
moves at their best and at their worst angle, all from the player's camera at 844 x 390 with the controls
on. Last night's sheet is kept beside it as `dog-moves-before-hello.png`; its cells (the staged tight place,
the crate, the hand back, the six moves) are reused, cut from it. The hello frames are the 04:48 retake on
the newest build, except the two-shot (the 02:25 run: in the retake the frame came late and the old drift
to her face after five still seconds had taken over; that frame is in the sheet too). What is still wrong:
- **NOT SHOT: the real gap OLD and NEW.** On the right town build too (04:52, checked by sha1) the town's
  cross runner never reported her in the gap within 175 s. Fault 1 has only the staged lock-up pair and the
  TOWN lane's own rule `gap_cam` (the lens never nearer her shoulders than 2.0 m at a trot).
- **The sprint OLD/NEW is in** (the room, 05:06, both at 7.1 m/s into the doorway): the old camera 29.8 %
  of the height with her ears flaring out like wings, the new 34.2 % with them laid back. But from straight
  behind, the laid-back ears read as two round mouse ears on top of her head. The street NEW is there too.
- **The paw reads:** gold, pops in, pulses; the heart is clear; Give (a cupped palm with a ball) reads as a
  ball in a bowl, the word does the work.
- **The two-shot works but faces do not meet:** the stand-in's head is at the top edge; a grown-up 1.6 m off
  is mostly legs from a dog's-eye lens: the CAST lane's crouch is what makes the hello read. Her face in
  profile is dark (the dark left ear over her cheek, in shade).
- **The worst angle:** the player holding the lens in front of her: the paw lights for someone behind the
  lens. The play bow itself reads from there (front down, rump up, tail high) and is the best hello frame.
- **After a hand-over the sausages stand on end beside her like a post** (old, the item's rest; the CAST
  lane's hands should take them before it shows).
- **HELLO no one:** the lens had not settled after the test placed her (she fills the middle). Staging.
- **Her tail** is a soft brush to a cream point now from behind and three quarters (the whisk of fingers is
  gone, 50c606cf4; `sheets/dog-tail.png`).

### Why three pictures were missing (5 Dec, 04:40: MY mistake, not a fault in the game)
A server I started at 02:33 for the street build (`tools/serve.sh` with `BB_SCRATCH=.../worldweb`) kept port
8955; every later `serve.sh start` without that scratch printed a pid but could not bind. So every browser run
from 02:33 to 04:35 was served the WORLD build: the room's debug drive (`{"move": ...}`) and the town's gap
runner (`run=cross`) were not in it, and she "never moved" (that frame in the street with a van at 03:40 was
the world build). Headless she moves every time, also at 1 frame a second with 12 physics steps a frame. There
is no fault in the dog here. The fix: the picture turn now checks that the served `index.pck` is the build it
names (`/tmp/biscuit-scratch/pics2.sh`, a sha1 of the file against the one served) before shooting. Lesson for
`tools/serve.sh`: a start that cannot bind must fail, not print a pid. Every hello picture in the 04:02 sheet
is from the 02:25 run, which was served the right build.

### The straight answer (with the hello)
A child laughs at the **tug's tumble**, the **shake** in motion and **wear** with the real sheet. The
**hello's play bow** at the child or a puppy is a smile; the hello's laugh comes from the answer (the ball
thrown, the crust, the fuss), which is the CAST lane's. **Come on** is charming. **Give**, **Nose** and the
plain **hello** (pat) are poses: clear, but they say nothing without someone who answers.

Asked of the CAST lane: put every person and animal in `greetable` with `on_dog_hello`; give a
`greet_spot()` at the height of their hands or face (she faces it; the button measures to it). For a
person holding out a hand for the thing in her mouth: connect `dog.offered` (or check `dog.giving()`
in `on_dog_hello`) and call `dog.hand_over()`. Crouch or bend so faces meet at her height (the two-shot shows only legs otherwise).
Asked of the STORY lane: what a hello is worth (signal `said_hello(node)`, state `hellos`, `said_to`); still:
end the opening look with `main.cam.take_back(self, 1.2)`. Asked of the SOUND lane: a sound for the name
`hello` (a soft happy whine or a snort), with the eight names of brief 79. Asked of the TOWN lane: the
cross runner's gap leg on a busy box (the dog lane's gap pictures never reached it); `dog.shake_off(1.2)` at
the puddle. Asked of the WORLD lane: step 9 carries the paw with no lane's line; a gamepad has no hello yet
(A is Grab; the contract names only the paw and E): the owner's call if pads matter.

## The DOG lane, brief 79 (4 Dec 2026, night): the camera's four faults and six new moves

Branch `biscuit-dec04`, with the head of `biscuit-world-dec04` (48ff94b8f) merged in first. Rules
`node test/rules.mjs`: 47/47 (38 before + 9 new), green at every commit. The body contract's surface
is unchanged; everything below is ADDED. The dog is still 7,689 triangles, ONE draw call plus its
shadow (rule dog_share checks the mesh).

### The camera (`follow_cam.gd`), a rule each
| Fault | What it does now | Rule |
|---|---|---|
| Inside her in a tight place (funnel.png 7) | When the lens cannot stand behind her at 0.75 of its boom it does not slide onto her back: it tries `TIGHT` in order: rise 20, 37, 54 degrees over her; the same rises from a step (0.45 m) behind her when she is under boards; then low along the floor. The first that stands at least her length (0.9 m) back wins; a fast swing (a cut) when the eased place is blocked; back to normal only after 0.4 s clear. Snapshot: `tight`, `rise` | `camera_tight` (a lock-up of boxes: at rest 2.09 m from her, 1.45 m above, she is 37 % of the height; walking out and back in, never under 0.9 m, never inside a solid) |
| Does not rise on furniture (the STORY lane's ask 5) | `perch`: four rays 0.7 m round her measure how far the ground drops; from 0.28 m (full at 0.6) the lens rises 24 degrees more, steps 29 degrees round to her right shoulder and leans its aim 0.35 m past her. Snapshot: `perch`, `perch_h` | `camera_perch` (on a 0.7 m crate the lens is 1.57 m over her paws, the plate 0.95 m past her middle is seen 0.24 m clear of her head, both on screen; on the ground 0.79) |
| Small at a sprint, ears like wings | Sprint mode boom 1.6, lens 60 (was 1.8, 64): 30 % of the height at 844 x 390 (walk 33 %, trot 30 %); the mode eases (boom under 3 cm, lens under half a degree a frame). The body: at a sprint the ears lie back along the neck (`sprint_w` in `dog_body.gd`) | `dog_share` (every pace at least 25 %, the easing) |
| Left under the buttons after another lane's opening look (world-step7.png) | `cam.take_back(other_camera, seconds)`: this camera is current at once, starts where the other stood and glides to its own place AIMED AT HER the whole way. `cam.handback()` reads 0 to 1. `ui.clear_rect(w, h)`: the part of the screen clear of the stick, every button and the strips | `camera_handback` (she starts under the buttons; from the first frame of the hand back her middle is in the clear part; at rest her whole box is, on three phones) |

Also (decided alone, after the sheet showed Give and Tug saying nothing from behind): while she gives
or tugs, and the player is not holding the camera, the lens swings round to her side (`VERB_SIDE` 1.0
rad, the side it is already on); rule `give` checks it is at least 0.7 rad round after 2 s.

The night picture of "Her lunch" in `world-step7.png` was taken a few frames into the corner, while
the STORY lane's opening look was still easing down to the chase camera (its last 1.2 s look at a
point between the cat and the dog). See "Asked of the STORY lane" below.

### The moves (`dog.gd` the brain, `dog_body.gd` the poses), a rule each
| Move | Call (the STORY lane) | Signal | Channels (body) | State (`dog.snapshot()`) | Rule |
|---|---|---|---|---|---|
| Give | `dog.give(to: Vector3, seconds := 4.0) -> bool` (carrying, still, within 1.6 m); `dog.hand_over() -> Item` (lets go: the item is put down under her mouth for the story to move into their hands; she is proud); `dog.can_give(to)` | `offered(at, item)` once when the offer is up | `give` (sitting tall, nose up to them, right front paw patting the air, tail sweeping, hopeful brows) | `give`, `giving`, `gives` | `give` |
| Tug | `dog.tug(anchor: Vector3) -> bool` (not carrying; anchor = where the other end is held); Grab lets go; `dog.tug_release()` = the OTHER side lets go | `tug_tumbled` | `tug`, `tug_pull`, `tug_shake` (front low, rump up, heaving back, head shaking in bursts), `tumble` (down on her bottom, eyes wide) | `tugging`, `tug_force` (0.35 to 1: the thumb away from the anchor pulls harder; the story judges who wins), `tug_shakes`, `tumbles`, `tumble` | `tug` |
| Nose | `dog.add_nose_target(id, point)` / `remove_nose_target(id)`; Grab with nothing to take pushes the nearest one within 0.85 m ahead (0 to 1 m up); or `dog.nose(point, id) -> bool` | `nosed(id, at)` at the touch | `nose` (a quick push of the nose, the body leaning in) | `nose`, `nosed` (last id), `noses` | `nose` |
| Wear | `dog.wear(thing: Node3D, seconds := 14.0) -> bool` hangs it from the body socket `body.wear` (`DogBody.WEAR_AT`, on her shoulders; a body without one: the body); `dog.take_off() -> Node3D` | `unworn(thing)` | `wear` (head lower, ears flat), `peep` (every 3.2 s her face pokes out and looks one way, then the other) | `wearing` (the thing's name), `wear`, `peep` | `wear` (it slips off by itself after `seconds`, and at any shake) |
| Come on | set `dog.follower` (a Vector3 or a Node3D) while something could follow; Bark with it behind her (over 60 degrees off her nose, within 12 m) is "come on"; or `dog.come_on(at) -> bool` | `called(at)` (the story moves the follower) | `come_on`, `come_on_side` (+1 over her LEFT shoulder, -1 her right) | `come_on`, `calls` | `come_on` |
| Shake | `dog.shake_off(seconds := 1.2)` (as before, now the whole body) | | `shake` (the contract's, 1 throughout), `shake_body`, `shake_wave` (0 at her nose to 1 at her tail end) | `shakes` | `shake_wave` |

New sound names the brain emits (the SOUND lane's `sfx.gd` ignores names it does not have):
`give`, `tug`, `tumble`, `nose`, `wear`, `unwear`, `come_on`, `shake`.

### The sheet `lw-drafts/drops-dec04/biscuit/sheets/dog-moves.png` (opened, 5 Dec 00:00)
Made with `test/dog-moves.mjs cam|hand|moves1|moves2` (the room build, test blocks staged in the
living room), `test/dog-sprint.mjs old|new` (the phone build's street, real keys, `?oldcam=1` for the
old camera) and `test/dog-moves-sheet.py`. OLD beside NEW for the tight place, the crate and the hand
back (OLD there is the director's own step 7 frame); each move at its best moment and at its worst
angle on purpose, all from the player's camera with the controls on. What is still wrong in it:
- **The tight place NEW is mended but not lovely:** the lens rises from a step behind her and looks
  down steeply (54 degrees more), so she is small, seen from above, and the boards are a brown band
  across the top third. It is staged with test blocks in the room, not the town's real gap: the first
  look in the real gap is still owed (in the phone build, `?place=town`).
- **The crate NEW works:** the table, the plates and the bun are beyond her; her head is low in the
  frame and the view is from high on her right.
- **Give** from the player's camera reads only as "she sits": the thing in her mouth is small and the
  paw patting the air is hidden by her own body from behind. **Tug** without a rope or a puppy reads as
  a play bow; the dropped sausages stood up beside her like a post. **Nose** reads as sniffing a board;
  the latch is a speck. **Wear** with my test sheet (a white box with straight sides) reads as a little
  table on her back: the real sheet is the street lane's; her face does poke out under it. In the worst
  wear frame she had walked on into the doorway.
- **Come on** reads at once: her face turned back over her shoulder at the camera. From in front the
  same turn reads as a stare.
- **Shake** cannot be judged in a still: one frame is a dog with a fanned tail. It needs moving pictures.
- The labels of the first row overlap (the sheet maker's text is wider than its column).

### The straight answer
A child would laugh at the **tug's tumble** (the other side lets go and she flops back on her bottom,
eyes wide, then wags) and at the **shake** in motion (the wave from her nose to the end of her tail with
the ears flapping), and at **wear** once it is the real sheet (the silly ghost already made the director
laugh; now she peeps out). **Come on** is charming, not funny. **Give** and **Nose** are only poses: sweet
and clear in the quick look, but from behind they say nothing without a person or a latch that answers.

### Asked of other lanes
- **STORY:** end the opening look with `main.cam.take_back(self, 1.2)` (in `story_intro.gd`, where the
  last segment now eases to the chase camera by itself), so the dog is aimed at from the first frame of
  the hand back. Use the six moves by the names above (M4/M2 give, M5 tug, M9/M7 nose and come on, M11
  wear). `dog.paws_up` and the perch camera together show the plate at the take.
- **TOWN:** call `dog.shake_off(1.2)` when she comes out of the arch's puddle (and any water). The gap
  under the lock-up's boards is now handled by the camera (it rises from a step behind her, then goes
  low under the boards); no change to the gap's shape is needed.
- **SOUND:** the eight new sound names above, if you want them heard (a soft "come on" woof, a
  tug growl, a nose "boop", a shake's flapping ears).
- **HERO (the painted dog):** the six new channels are not shown by `hero_body.gd`; `shake` still is.


## The DOG lane (4 Dec 2026, second evening pass): from the side and from behind, a dog and not parts

The director's seven, from the close-up sheet, in his order, a commit and a rules run (38/38) each.
Nothing changed in the face from the front (skull, eyes, brows, nose), the collar, the verbs, the
channels or the body contract. Still ONE skinned mesh, 1 draw call plus its shadow.

**The tools that made it possible** (`dog_body.gd`):
- `_loft(path, rad, cols, wts, ...)`: a tube laid along a path, ONE smooth skin (each ring shared
  with the next), each ring skinned between two bones with blended weights (`wts`: [bone a, bone b,
  weight of b]), so it bends smoothly and no joint or ring shows. Optional fur ridges (`lobe`), a
  squashed cross-section (`scl`), colour runs like `_add` (`top`, `bot`, `paints`).
- `_chain_w(prefix, n, z0, step, z)`: the two bones a point lies between along a chain.
- `_body_skin(rings, ...)`: the body as one skin of elliptical rings along the spine, normals
  averaged over its own faces.
- Vertices now carry up to two bones each (the GPU blends them; the pivot fallback `?pivots=1`
  still binds each to its first bone). `game/test/dog_dump.gd` blends the same way, so the quick
  look (`tools/dog-look.sh`) shows the real skin. New quick-look view `lowb` (low, close behind),
  new poses `sit` and `walk`.
- Four new bones `paw0`..`paw3` (33 bones), posed every frame to take back most of the leg's tilt
  (`PAW_LEVEL` 0.85): paws stay flat on the ground standing, sitting, bowing, lying, on a top.

**1. The tail is a tail.** A round brush, `_loft` over `tail0`..`tail4` (13 rings, 12 sides, soft
fur ridges that twist), slim at the root (r 0.03), fullest two thirds along (r 0.06), closing to a
soft round end; ginger like her back (darker on top) with only the last third going to cream; 12
soft tufts lying BACK along its fuller part all round (shingles, not petals) and a soft end tuft.
Round from every side: never a sheet. The wag is as big as before (same amplitude). The carriage
changed so it never hides her head from the chase camera: it arcs back and down along its length
(a sabre: `seg_x` 0.18 a joint), "out behind" starts at -0.45 rad (was -0.6), "high" is -0.85
(was -1.3: upright, it stood right in front of her head; seen in the phone build in the garden at
rest), a high tail leans to her RIGHT at the root (`HIGH_TAIL_SIDE` 0.3, away from her dark left
ear) and curls on round to that side along its length (`HIGH_TAIL_CURL` 0.2 a joint), so from
behind it reads as an arc, not end-on as a pale blob; at a run it streams out level
(`_animate_tail(..., run)`), so a sprint never points it up over her head. Carrying: still to her
left, as before.

**2. The trousers are feathering** (`_trousers`): five soft tufts growing out of the back edge of
each thigh, ginger at the root going to cream at the end, longer at the top, hanging back and
down, flat across the leg (they show in the leg's outline from the side); the thigh's very back
goes a lighter ginger so the cream comes in through the fur. No cream oval painted on the rump.

**3. A young dog's legs.** Each leg is ONE `_loft` from inside the body to the paw, rings
blended over root, hip, knee and paw bones, so the shoulder and the thigh grow out of the body and
no knee or elbow ball shows. Front: a shoulder bulge (r 0.064), the upper arm back to the elbow, a
straight forearm narrowing to a wrist (r 0.029), the pastern into the paw. Where a leg grows out of the body, its top three rings take the body's
light (normals turned toward the body ellipsoid's, 100 / 75 / 35 %), so no crease or ball shows
at the shoulder or the thigh. Hind: a round thigh out
of the rump (r 0.092, a little flat side to side), the stifle forward, the gaskin back to a narrow
hock (r 0.028, 2.4 cm behind the line), down to the paw; the thigh's top sits 2 cm in from the
hip so it does not bulge out of the rump like a ball. Big soft pale paws (5.6 x 3.4 x 6.8 cm,
three toes) on their own bones, kept flat. The capsule, the bone lengths and the hip places did
not change; the legs read shorter because the chest is deeper (4). Walk, trot, sprint, sit, the
quiet walk, paws up, the bow checked in the quick look; the step hop and paws up rule tests pass.

**4. The body** (`_body_skin`): 14 elliptical rings along the spine, 16 sides, one skin, normals
averaged over its faces: a chest deeper than the waist (bottom at 0.166 m, was 0.195), the belly
tucked up to 0.264 m at the waist, a round rump; the saddle, the cap over the rump, the bib and the
belly colour as before. The outline is broken by tufts: at each elbow (on the front legs), a soft
fringe lying back under the belly (five, coat to pale; long and low so they do not read as a row
of teats), two along the back of the neck. The four dark crest tufts along the back are GONE: on
the smooth skin they lay flat and read in the game's light as a row of dark spots down her spine
(seen in the room's pictures at 20:38; the quick look did not show it). The saddle colour stays.

**5. The head from the side.** The skull, the eyes, the brows, the nose, the collar: untouched,
so the front is the front it was. Each ear is ONE soft flap (`_loft` over the two ear bones and
the head: narrow root, broad middle r 0.06, a round tip; thin, 0.3 of its width; pinkish-tan on
the inside face): no two balls stacked. The cheeks are three soft tufts a side lying back toward
the neck (were two round puffs). A flare grows the muzzle into the skull (4 rings, coat to muzzle
cream, the ginger bridge on top), so there is no crease where a ball met a ball. The chin is
slimmer and muzzle-coloured, its two little tufts laid forward (they hung like teeth).

**6. The dark ear at a trot and a sprint.** At speed the ears stream back less (0.6, was 0.85)
and flare OUT (toward 0.75 rad, was IN toward 0.35): both show past the head's outline from
behind at every pace, the dark one on her left, still flopping once a stride.

**7. The play bow's front paws lie flat**: the new paw bones (above) take back 85 % of the leg's
tilt, so in the bow, the sit, lying down and paws up the paws lie flat.

**Numbers.** The dog: 7,689 triangles (was 8,055; body 889, collar 340, head and muzzle 956, eyes 898, ears
and cheeks 544, jaw and forelock 384, fur 468, legs 2,316, tail 894), one mesh,
1 draw call plus its shadow, 33 bones (four paw bones added). Rules 38/38 at every commit. In the
phone build (the WORLD branch 4320673d4 with these scripts over it): street 15/15, sniff 11/11,
town 21/21, no script errors; the street at rest 49 draw calls, 49.7k triangles.

**The sheet** `lw-drafts/drops-dec04/biscuit/sheets/dog-fur.png` (1084 x 1491, 265 KB), every
picture OLD above or beside NEW: from behind at rest, trot and sprint in the street and the garden
from the player's chase camera at 844 x 390 (phone build: the WORLD branch 4320673d4 with these
scripts over it; OLD = the 17:45 pictures of the last pass's dog), then in the room: low and close
behind (the worst angle), the side, three quarters from behind, carrying from behind, sitting, paws
up, and the front and the guilty face big. Made by `test/dog-behind.mjs` (the garden sprint now
starts again from the lawn's west end: a real sprint, speed 7), `test/dog-verbs.mjs views` (new:
`three-quarters-behind`, `sit`, `paws-up-behind`; after paws up she keeps the bun, so "carrying"
shows the bun in OLD and NEW alike) and `test/dog-fur-sheet.py OUT SHOTS new p2 was p2`.

**What I saw wrong in it** (the 21:10 sheet, opened):
1. Low and close behind (the worst angle), the fringe now breaks the outline at the outer sides of
   the thighs; on her right thigh one pale tuft still shows against the ginger at that angle.
2. From the side the hind thigh is a rounded haunch (no longer a ball on a stick); the legs read
   sturdier but not much shorter (the bones did not change, only the chest got deeper); the back is
   one smooth line with nothing breaking it now the crest is gone.
3. Three quarters from behind, the tail's cream end still reads a little as a cotton puff.
4. At a sprint in the street she is small on the screen (the camera's pull back; not this pass), and
   her ears flare sideways like small wings (they do show, the dark one on her left).
5. The front is as sweet as before (skull, eyes, nose untouched); the ears from the front are a
   little straighter-edged leaves than the old ovals.
6. In the street trot a walker passes right in front of the camera (the street's people, not the dog).
7. The quick look (`tools/dog-look.sh`) did NOT show the dark crest spots (an earlier state); only
   the game's own render did. A shape change is not seen until the room's views are shot.

**After the sheet (20:55, commit dd05524d5):** the trouser fringe moved to the OUTER back edge
of each thigh (half way between behind and outside, lying flat to it), so it is in her outline from
behind and from the side and the middle of the thigh's back stays ginger; the hind leg tapers
gradually from thigh to hock (radii 0.086, 0.08, 0.066, 0.05, 0.036, 0.03; was a ball on a
stick); the tail's last tufts lie closer and its end tuft is smaller. The sheet was remade from this head at 21:10 (the room's views and the street and garden runs
all shot again; tags `p2`), so `dog-fur.png` shows dd05524d5.

**Straight answer.** From behind, where the player is, at phone size: a dog. A ginger dog with a
brush tail held off to one side, both ears out, the dark one on her left, feathered thighs. From
the side, close: no longer a toy made of parts (no rings, no balls stacked, no jointed tubes), but
still a plush toy of a dog: smooth tubes for legs, a round haunch, one smooth coat with few breaks.
Toy, a soft one, from the side.

**Decisions I made alone.** The high tail is 49 degrees at the root, not upright, and leans and
curls to her RIGHT (away from the dark left ear); a running tail streams level. The trousers and
the paws stay pale (the painted candidate has ginger paws; the pale paws were the afternoon's
choice and read as "big soft paws"). Four paw bones (33 bones). No crest along the back. The
skeleton, the bone lengths, the capsule and the mouth socket did not change, so the legs are not
truly shorter; a deeper chest makes them read shorter. Vertices may now carry two bones (the
`?pivots=1` fallback binds each to its first).


## The DOG lane (4 Dec 2026, evening): the dog from behind, a dog's face, four verbs

**For the STORY and HERO lanes: what the dog adds tonight (nothing renamed, nothing removed).**

| What | Kind | Means |
|---|---|---|
| `sneak` | channel, 0..1 | the quiet walk: body lower, head low, each paw lifted high, tail low and nearly still |
| `paws_up` | channel, 0..1 | front paws up on an edge, reared on the hind legs, head out over the top |
| `paws_h` | channel, metres | the edge's height over her paws (0.5 to 0.95) |
| `hello` | channel, 0..1 | the slow nose-forward sniff (with `look` on the thing she greets) |
| `bow` | channel, 0..1 | the play bow: front down to the elbows, rump up, tail high and going |
| `dog.quiet` | bool | walking softly (stick part way) or standing still, and no bark, hard landing, bump, scrabble, skid or drop for 0.8 s. A trot or a sprint is never quiet. For "does the cat (or the old lady) hear her" |
| `dog.sneaking` | bool | moving at the quiet walk |
| `dog.step_hops`, `hopping` | int, bool | the step hops so far; in the air on one |
| `dog.try_paws_up()`, `dog.paws_target()` | calls | what Grab does with nothing in floor reach; `paws_target()` says if there is food she could take from a top here |
| `dog.paws_w`, `paws_took`, `paws_count` | state | the paws-up weight; the kind she took on the last paws up ("" if none) |
| `dog.can_hello(point)`, `dog.hello(point, seconds := 2.6)`, `dog.play_bow(seconds := 1.6, point = null)` | calls, return bool | the story decides when; refused (false, nothing happens) unless she stands still within 1 m |
| `dog.bark_soft` | bool | the last bark was given sitting or standing still: a softer woof (sound `bark_soft`) that keeps the quiet; a bark on the move is the full one (asked by STORY) |
| `dog.paws_up(at: Vector3) -> bool`, signal `paws_reached(at)` | call, signal | paws up toward a point (asked by STORY): the edge is found between her and `at`, its height is `at.y` less 3 cm (0.5 to 0.95 m over her paws), so a table solid to the dog higher than it looks still works; `paws_reached` fires at the moment she takes; an `Item` within 0.25 m of `at` goes into her mouth. False if out of reach or not on the ground |
| `dog.greet(seconds := 2.5, point = null) -> bool` | call | the still, friendly greeting (asked by STORY): a happy face and a soft wag, and the hello pose toward `point` (or just ahead of her nose) if she is standing still |
| bridge `state` | `dog.quiet`, `dog.sneaking`, `dog.step_hops`, `dog.hopping`, `dog.paws_up`, `dog.paws_took`, `dog.paws_count`, `dog.hello`, `dog.bow`, and `dog.ch` has the channels | |
| bridge `debug` (`?test=1`) | `{"hello": [x, y, z], "hello_s": 2.6}`, `{"bow": 1.6}`, `{"paws_up": true}` | |

**What a level needs for the verbs (STORY, TOWN):** the step hop climbs a top 0.22 to 0.52 m above
her paws (a kerb under 0.22 is the old small hop), after 0.12 s of pushing at it; she lands with her
middle up to 0.77 m past where she stood, and only where her whole body fits (capsule radius 0.22,
0.8 long, so a sill needs about 0.5 m of clear opening above it and 0.45 m of width, and must not
be backed by a wall closer than 0.4 m). Down is walking off or a plain jump. Paws up wants a top
0.5 to 0.95 m over her paws with the food within 0.34 m of its edge and room for her to stand 0.42 m
from the edge; food lying on such a top is never taken by a stretch from the floor any more (a
thing hanging off the edge with nothing under it, like the sausages, still is). What she takes
is an `Item` in `dog.items` (`can_grab()`, `grab_point()`): a plate's lunch can be an `Item` of
kind "bun" set up at the plate (`it.setup("bun", xf, xf)`, `dog.items.append(it)`), as the
`paws_up` rule test and the `bun` debug command do. All the verbs' rays use the dog's own
collision mask, so furniture on the camera-skip layer counts as a top or an edge.

**Asked of the HERO lane (the painted body):** show `paws_up` and `paws_h`, `bow`, `hello` and
`sneak` when you can; until then those verbs work in the brain and the painted dog simply stands.
The mouth socket of the body of shapes moved lower and nearer: (0, -0.04, -0.2) -> (0, -0.08,
-0.165) in the head's frame, and the loaf now sits off-centre (item.gd: +0.055 m to her right,
tilted). The painted body keeps its own socket.

**Shared changes:** two new files only, `tools/dog-look.sh` and `tools/dog-look.py` (the quick
look: the posed body of shapes dumped by headless Godot through `game/test/dog_dump.tscn` and
drawn by a small numpy z-buffer in about 15 s, no browser; poses in `test/dogpose.json`). Nothing
else outside `game/scripts/`, `game/test/` and the room's tests.

**1. The dog from behind** (`dog_body.gd`). Ears set higher and further out (bone at 0.106,
0.082, 0.03), flared 0.42 rad from the head at rest and folded down at their middle (-0.32), so
both show past the head's outline from behind and flop; at a trot they flop once a stride, a beat
apart (0.12 to 0.86 rad measured headless).
The left ear is the dark one (the stray's mark), the right ginger with a dark tip. The tail is a
plume: five soft cores growing fuller toward the end, soft tufts splayed both ways from the second
joint on, coat at the root to cream to a big white brush at the tip; it is carried up a little at
"out behind" (base -0.6 rad) so it stands above the rump, and the wag is a sideways swing in the
tail's own frame (pitch, then the wag), so a high tail still wags side to side (amplitude 0.16 +
0.7 x wag, was 0.1 + 0.55). Pale cream trousers on the backs of the thighs (a colour run plus one
long soft tuft each). A blue collar (0.09, 0.36, 0.86: opposite the ginger) with a gold tag on its
own bone (29 bones now), a little pendulum knocked by every stride and lurch (about 0.4 rad
each way at a trot). A darker saddle down
the back and a darker cap over the top of the rump, seen from behind. The bottom wiggles: at a
trot the back end sways with the stride (0.11 rad yaw, about 5 cm at the rump; 0.06 roll; the
head counter-turns), and
standing with a big wag the rump swings with the tail.

**2. The face.** A real short muzzle (cream, 0.088 m deep, a ginger bridge running down its top)
with a small nose at its end, two upper lips; eyes that are big and bright: a white eyeball with a
thin dark rim, a warm brown iris (0.55, 0.32, 0.13) darkening at its edge, a dark pupil, a big and
a small catch-light, all on ginger fur (no dark patch); pale brow tufts that still do the guilty
look; one forelock instead of the round tufts that read as a bear's ears.

**3. Fluff and legs.** `_tuft`: a soft rounded clump (fat in the middle, a soft round end,
flattened the way it lies), replacing the thin pointed locks: five big overlapping ones on the
chest, two per cheek, four darker along the back, one at each elbow, the trousers, the tail. No
belly fringe (it read as a row of teats in profile). Legs taper (`_cyl`): a thick top, a joint
ball, a narrow wrist or hock, a chunky pale paw with three toes. Body: a deep chest with a pale
bib, a slimmer middle, a round rump.

**4. Carrying.** The mouth socket is lower and nearer (above), the loaf sits 5.5 cm to her right
with a jaunty tilt: from the front both eyes show over it, from behind it sticks out past the head.

**5. The verbs** (a commit and a rule test each): `quiet_walk`, `step_hop` (crate 0.45, sill 0.45
higher, through the window and a landing; a 0.7 m block, a shallow shelf against a wall and a top
under a shelf all refused), `paws_up` (a 0.75 table, a 0.9 counter, food 0.6 m in refused),
`hello_bow`. `kerb_hop` now expects 0.45 m to be hopped and 0.7 m not.

**6. Small ones.** Every button, the stick and its knob keep a thin dark edge on both sides of the
pale outline (`ui.gd`, same triangle array, same draw calls). The dog sheet's curious portrait
frames the whole lifted ear.

**Carrying, after the sheet:** while she carries (the brain's `jaw_open`), the tail is held curved
0.55 rad off to her left (the loaf sticks out on her right): in the first sheet the proud upright
plume hid her head and most of the loaf from the chase camera.

**What I saw wrong in the sheet** (`sheets/dog-behind.png`, opened 18:00):
1. From behind at 844 x 390 the marks that read at once are the white plume and the blue collar;
   the dark left ear reads at rest, much less at a trot or a sprint (small, against the head).
2. From the side she is still a toy made of shapes: the leg tubes show their joints, the barrel is
   long. The face, the bib and the tail read as fluff; the legs and body do not.
3. In the game's warm light the muzzle is big and very pale from the front.
4. The garden "sprint" pictures ended at the gate (11 m of lawn is used up before the shot): no real
   sprint picture in the garden.
5. The play bow's front paws stand on their pads at an angle (the paw has no bone of its own).
6. Paws up seen from behind and to the side reads as a leap; from the side it is clear.
7. The worst angle on purpose (low, close behind at a trot): the plume fills the frame like a white
   duster; nothing broken, no gap or see-through part.

**Other lanes' suites with this dog** (a copy of `biscuit-world-dec04` 227998513 with this
branch's `game/scripts/` and `rules_test.gd` over it, 18:05): street 15/15, sniff 11/11, town
21/21, these rules 38/38; the street, garden and town scenes run 400 frames headless with no
error. `world-town-rules` 13/15: its two failures are the painted dog's model file missing in my
copy (`res://hero/assets/dog_rigged.glb`, built by the HERO lane's tools, not in git), not this dog.
The HERO suite (these rules with the painted body worn) was not run for the same reason.

**Numbers.** The dog: 8,055 triangles (body 1,000, collar and tag 340, head and muzzle 884, eyes
898, ears and cheeks 792, jaw and forelock 384, fur 576, legs 2,206, tail 975), one mesh, 1 draw
call plus its shadow, 29 bones. Rule tests: 38 (34 + quiet_walk, step_hop, paws_up, hello_bow);
the runner's watchdog 240 -> 480 game seconds.


## The DOG lane (4 Dec 2026, afternoon): a dog a child wants to hug, big on the screen

**Shared changes:** none. Every edit is in `game/scripts/`, `game/test/rules_test.gd` and the
room's tests (`test/dogsheet.json`, `test/dogshots.mjs`, new `test/dog-onscreen.mjs`,
`test/hud-cost.mjs`, `test/dog-sheet.py`).

**1. The dog fills its share of the screen** (`follow_cam.gd`). The canon's chase camera (explore
boom 2.6 m, FOV 70; sprint 3.2, FOV 80) left the dog at 20 % of the screen's height standing and
10 % at a sprint. Now explore boom 2.0, FOV 58, pitch -9; sprint boom 1.8, FOV 64, a stiffer
spring (8 Hz); heavy 2.2, FOV 60. Decision: the owner's "the dog is the star" wins over the
canon numbers. Measured by the rule test `dog_share` (the posed body's vertices projected
through the live camera at 844 x 390 on open ground): standing 33 to 35 %, a full sprint never
under 24 to 26 % (the pull back is the spring's lag plus the wider lens). The same case laps the
kitchen table and checks the lens is never inside furniture; `camera_under_table` still passes.
The camera no longer assumes a table: the Tablecloth fade runs only when the room's script has
`TABLE_CENTER`, `TABLE_SIZE` and `table_top_mat`. New bridge command `dog_screen` (any place,
registered by the dog when it enters the tree): the dog's drawn box as fractions of the screen.
In the phone build at second one (`test/dog-onscreen.mjs`): street 21 % -> 34 %, garden
36 % -> 45 %, kitchen 38 % both (its opening frame is a close shot until the first move).

**2. The body** (`dog_body.gd _build_shapes`), still ONE skinned mesh, one draw call (two with
its shadow), 8,910 triangles (was 5,948; limit 9,000, checked in `dog_share`). Proportions: a
big round skull (radii 0.138 / 0.125 / 0.13 m, a puppy's share), a short soft tan muzzle with a
ginger bridge, a nose a third the size, big dark eyes set wide (iris 0.032 m filling the front,
two catch-lights that stay put while the eye looks round), soft brow smudges, a round barrel
(r 0.135) with a pale chest that sticks out, a round rump, short thick legs (r 0.05 / 0.044)
with big pale paws and three toes each, a tail thick at the root with a round brush at the tip.
The scruff is fur LOCKS (`_lock`, `_patch`: curved tapering tufts, 4 or 5 sides, rooted inside
the body) at the cheeks, a fringe on the head, the beard, a chest ruff, the neck, along the
back, under the belly, round the rump, at the elbows, behind the hind legs and hocks, along the
tail and at the ear tips. Colours: candidate A's table as before, plus countershading in the
vertex colours (darker back, paler belly, a darker crown), darker ear tips (both ears) so the
ears read from behind, an inside of the mouth that shows when it opens, a soft rim light
(rim 0.25) so the edges read like fur. The head bone, the mouth socket and every pose-tree name
and place are unchanged (the garden writes `head.position` from `HEAD_BASE`); the hips moved
out 1 cm for the wider barrel (others only rotate them).

**3. Bold:** the alert ear half lifts (1.2 rad, was 2.2: out to the side with the tip flopped
over, lower while the head tilts); a skid swings the back end 50 degrees and leans; a fast turn
(the zoomies) leans the body into the loop (0.5 rad) with the hind legs tucked and the back end
out, read from the dog's own turning (no channel); the ears stream back at a run and in a skid
(back along the head, never up). The sheet frames the whole dog lying and asleep.

**4. Controls** (`ui.gd`): thin pale outlines round a soft see-through fill with a faint dark
halo, a small cluster bottom right, the stick bottom left; `layout_for(w, h)` is the one place
the layout lives. Every shape of the controls AND the goal tracker is one triangle array; the
labels are one run of text (with a 1 px shadow). Measured in the browser (HUD shown minus
hidden): 49 draw calls before, 2 now; the room view 179 -> 132. The buttons' shapes are kept and
rebuilt only when something on them changes. `controls_clear`: at 844x390, 667x375 and 568x320
every button whole on screen (Sit too: it was off the top at 568 x 320), touch areas 48 px or
more, none overlapping, none over the dog standing or running. By REAL touches in the browser at
568 x 320 (`test/controls-touch.mjs`, all passed): Sit sits and stands, Bark and Jump work when
tapped 35 px off their centres (inside the touch area), the stick moves the dog, Run with the
stick held reaches 6.4 m/s. (Run switches itself off while the dog stands still: the game's
own rule, kept.)

**5. Asked by the street lane:** a kerb hop (`dog.gd _kerb_hop`, up to 0.22 m: a ray finds a
flat step top ahead, head room and room beyond are checked, then a small hop); `dog.dig`
(0 to 1) sent as the NEW channel `dig` (nose down, front paws scraping in turn, the rear up);
`dog.shake_off(seconds)` drives the contract's `shake` channel, now a bolder wet-dog shake (the
body rolls 0.3 rad at 7 Hz, the head and the tail follow a beat behind); the bridge takes a
JavaScript object or plain JSON text for any command (`Bridge.parse_text`), and `debug` takes text.

**Channels added:** `dig` (this afternoon), `roll` (this morning). Nothing renamed.
**Rule tests:** 34 (29 this morning + dog_share, controls_clear, kerb_hop, dig_shake; and
moves_cute and ears_spring check the bolder moves). `dog_share` checks triangles only on this
body, so the HERO suite (painted body worn) passes too (asked by the WORLD lane).

**Other lanes' suites with this dog** (run on a copy of `biscuit-world-dec04` 43f101965 with
this branch's `game/scripts/` and `rules_test.gd` over it, 4 Dec about 16:00): the street's
`street-rules.mjs` 15/15, the sniff lane's `snout-rules.mjs` 11/11, the hero suite
`hero-rules.mjs` (these rules with the painted body worn) 35/35. The street and garden scenes run
300 to 400 frames headless with no script error after every body commit.

**Numbers** (`test/hud-cost.mjs`, `test/dog-onscreen.mjs`, 844 x 390, headless Chrome): the room
view 179 -> 132 draw calls (under the 150 budget for the first time), 53,750 triangles; the
street at second one 87 -> 49 draw calls, 48,100 triangles; the garden 94 -> 46, 33,500. The
dog: 1 draw call (+1 shadow), 8,910 triangles. The controls and the goal tracker: 2 draw calls
(49 before: the brief's "about 37" was the buttons alone).

**What I saw wrong in my sheets** (`sheets/dog-hug.png`, `sheets/dog-on-screen.png`, final
shots 15:35, opened):
1. Would a seven-year-old hug it? From the front and caught, I think yes now: big round dark
   eyes with catch-lights, a round head, a small nose, a fluffy pale chest. From behind and from
   the side, not quite: the legs still read as smooth tubes (no knee knobs any more), the body
   from the side is still a long barrel, the muzzle is a large pale ball.
2. The alert ear, half lifted, shows its lining square to the camera: an ear now, not a horn;
   the lining is now tan (was pink), still the biggest shape in the curious picture.
3. The chest fur still has a faint pattern of scales close up.
4. In the street's shade the coat reads darker brown; in the garden's sun it is bright orange.
5. Over a white road line the Jump button's ring is faint (its icon and label read).
6. Mid-skid, the test camera sits against the sofa (a blue corner in the picture): framing only.

**Decisions made alone:** the canon camera numbers give way to the dog's share of the screen;
the dog's head bone and mouth socket stay where they were (carrying rules, the garden's poses);
the controls' labels stay (12 px, a shadow under) so a child knows what each does; the controls
got a soft DARK see-through fill (pale on pale vanished over the road line); the alert ear test
now asks for a lifted ear below a horn (1.0 to 1.9 rad, was over 2.0); the zoomies lean and the
skid swing come from the dog's own turning, so no new channel was needed for them.

---

## Shared changes (DOG lane, 4 Dec morning)
- `game/web_shell/shell.html`: the `#devtag` CSS only (a dark pill behind "In development", text
  brighter). One rule changed, nothing else in the page.

## The DOG lane (4 Dec 2026, morning): a dog people fall for

**One brain, two bodies.** `game/scripts/dog_mood.gd` (class `DogMood`) holds the feelings and
all the "dumb and cute" timing as numbers. `dog.gd` owns one (`dog.mood`), feeds it what the dog
is doing each physics frame, and sends its output through `body.set_channels(c)` before
`body.animate(...)`. The body of shapes (`dog_body.gd`) only shows the channels.

**The mood call:** `dog.set_mood(name, strength := 1.0, seconds := 0.0)`, names `pleased`,
`excited`, `proud`, `curious`, `guilty`, `sleepy` (`""` or `neutral` clears; an unknown name is
ignored). seconds 0 HOLDS the mood until the next held call; a timed call shows over the held
mood, then gives way to it (decision: so a lane's held mood survives the dog's own quick
reactions). Each mood also gives the dog a voice (`yip`, `huff`, `whine`, `yawn`, in `sfx.gd`).

| mood | tail | ears | eyes, brows |
|---|---|---|---|
| pleased | loose wide wag, a little up | hanging | squeezed happy |
| excited | the helicopter (spin) | lifted | a little wide, brows up |
| proud (the base mood while carrying) | high and stiff, quick small wag | lifted a little | a little happy |
| curious | straight out, still | the ALERT ear (right) up, head tilt | brows raised |
| guilty | tucked | flat back | worried brows, eyes up, wide when caught |
| sleepy (the base mood after 16 still s) | low | drooping | heavy lids |

**What the game already calls:** a food brought home: excited + zoomies. The watcher's "Hey":
guilty, eyes wide. A bark the watcher answers: pleased. The watcher says "Hm" within 8 m: curious,
head tilt (it alternates sides), ears lift. Carrying: proud. Standing still: the idle chain.

**Channels sent every frame** (all of the contract's list): `ear_l ear_r ear_alert ear_flip
tail_height tail_wag tail_rate tail_spin head_tilt look blink eye_wide eye_happy brow pant skid
scrabble scratch lie shake`. **Added (never renamed):** `roll` (0 to 1, the dog tipped onto its
side after the tail chase). `look` is absent when there is nothing to look at.

**Dumb and cute, with the numbers** (all constants in `dog_mood.gd`; none takes control longer
than 0.5 s: the rule tests press the stick and count frames):
- sprint from a stand on a smooth floor (not the rug): paws scrabble 0.35 s at 25% grip;
- a turn more than 60 degrees off at a sprint: the back end swings wide and the dog slides on
  the old line for 0.45 s;
- let go after running: it slides, then sits down too late (0.5 s, drawn only);
- a person talks nearby: head tilt 1.6 s;
- still 6 s: scratches an ear (1.6 s); 10 s: chases its tail (1.5 s, spinning on the spot), falls
  over (1.3 s), its ear flips inside out; 16 s: lies down; 22 s: asleep. Any touch: up at once;
- a food home: zoomies, a tight fast loop for 2.4 s, only while the thumb is off the stick;
- running 1 s or more then stopping: pants (not with food in the mouth);
- the first and then every third hard landing (a hop onto furniture counts), or the tail-chase
  fall: one ear inside out until a head shake (1.5 s still, or 5 s at most).

**Ears on springs** (`dog_body.gd` `_animate_ears`): two segments per ear, driven by the head's
own acceleration in the body's frame: they stream back as the dog speeds up, the outside ear
swings out on a turn, they flap on the trot's bounce, lift when it hears, flatten when scolded.

**Eyes:** look at food in reach, at the person who spoke or caught it, at the way ahead, and at the
camera during the portrait; blink every 2 to 4.5 s; wide when caught; squeezed when pleased.
**The portrait** (`follow_cam.gd`): five still seconds (no thumb, no camera touch, not under the
table, not in the opening frame) and the camera drifts round to the face over about 3 s; the
first touch ends it, and the dog runs off away from the lens so the follow swings in behind.

**The mouth:** carried things hang from `body.mouth`; the loaf crosswise sticks out both sides,
the sausages hang from the LEFT corner (the right corner moved the string off the coat stand's
catch radius in the snag test), the head tips back under the platter, a bark lifts the nose,
drops the jaw wide and jolts the body; panting shows the tongue.

**The body of shapes** is one skinned mesh on a Skeleton3D (28 bones, rigid binding, one
material with vertex colours): **1 draw call (2 with its shadow), 5,948 triangles, 28 bones.** The look
table (candidate A) is at the top of `dog_body.gd`. The bones are a RenderingServer skeleton set every frame
from the pose tree below (a Skeleton3D node drew only the rest pose in the web build: PIPELINE
lesson 10). `?pivots=1` builds the same dog as one mesh per moving part (28 draw calls), a
fallback if a phone ever shows the dog stuck in its rest pose.

**Numbers, measured 09:10** (`test/measure.mjs`, 844 x 390, the whole room scene, shadow pass
included): draw calls **179** (was 249 with the old dog of 26 meshes), triangles 44,630 (was
51,886), objects 201 (was 271). The dog alone: 1 mesh, 1 surface, 1 draw call plus 1 in the
shadow pass, 5,948 triangles. The scene is still over the 150 draw-call budget: the room, the
cook and the screen controls are the rest (not this lane's job this morning; the cook is the
next big one, built of pivots like the old dog).

**The pose tree (for the merge):** the body keeps the old body's node names and places
(`model`, `head`, `jaw`, `ears[2]`, `hips[4]`, `knees[4]`, `tail[5]`, `mouth` under `head`); the
body poses those nodes, anything outside may change them after `animate()` (the SNIFF lane's
`garden_main.gd _pose` does), and the bones copy them in `_process` (priority 100, after
everyone). Checked headless at 08:52: the SNIFF garden scene and the STREET scene, each with
this dog, run 400 frames with no script error. The STREET lane's shadow thinning finds the one
mesh and switches its shadow off as before.

**What I saw in the dog sheet** (`sheets/dog-sheet.png`, first whole at 09:27, parts re-shot
at 09:40 and 09:50 as the box got busy, opened each time; the poses are set by
test hooks: real moods and channels, the same body code the game runs):
1. Reads: from behind at a trot the tail curls up and one ear flies out; curious has the alert
   ear straight up with its pink lining and the head tilted; guilty has the head down, the eyes
   looking up and worried brows; asleep lies flat with the chin down; proud carries the loaf
   across the jaw, sticking out both sides, tail high.
2. Would a seven-year-old want to hug it? Not yet. What stops them: the legs were thin sticks
   with blocky pale socks (now a little thicker, coat coloured, pale paws only); the body is separate lumps (a seam at the neck, a chest ball, a rump
   ball) with no fluff; the nose is a big black ball; the beard tufts read as white blobs.
3. The guilty ears stood up like little horns (the dropped head tipped them up): FIXED (they lie
   back along the neck), re-shot 09:50: they read as pressed back.
4. The alert ear is tall, like a rabbit's. Lowered to 2.35 rad with the tip folded over more
   (re-shot 09:50): better, still tall. Next: a shorter second flap only while alert.
5. Asleep: the hind legs stretched out behind like a frog's. FIXED (tucked under, the tail wraps
   round, re-shot 09:40). The sheet's camera cuts the head off in that picture (framing only).
6. Mid-skid reads only as "turning": the back end's swing is small at this camera.
7. Opening frame (09:20): the dog hides the sausage outline at the bed's east end; the left wall
   is still pale yellow in the sun.

**Gait names:** the body still says `gallop` for the sprint gait (the contract's comment says
`sprint`). Kept: every lane's copy of the rule tests checks `gallop`; a rename would break the
merge. The HERO body may say either; nothing in the brain reads the gait name.

**Test hooks** (debug, `?test=1` or headless only): `mood`, `shot` (a dog-relative camera),
`pose` (channels held over the brain's, pictures only), `move`, `stop`, `say`, `caught`, `hud`.
`test/dogshots.mjs open|sheet` takes the opening frame and the dog sheet.

---

# Part 2 "a dog in a room" (greybox), the ROOM lane

The design team's first question: movement, camera, grab and drop, one watcher, in a
furnished room. Is it fun with nothing to do but be a dog? This is that room. The game was
invented by a child ("the young designer"). Working title, not cleared: `GAME_TITLE` in
`game/scripts/game_info.gd`. The dog has no name on screen (the design's name is not cleared).

## Canon numbers used (from design_v3, 00_CANON and 01/04)

| What | Value used | Where in code | Source |
|---|---|---|---|
| Walk / trot / sprint | 1.6 / 3.6 / 7.0 m/s | `dog.gd` WALK, TROT, SPRINT | C§2.1 |
| Turn rates | stand 360, walk 300, trot 260, sprint 150 deg/s | `dog.gd` TURN_* | C§2.1 |
| Jump | 0.9 m standing, 1.1 m from a sprint | `dog.gd` JUMP_H* | C§2.1 |
| Coyote / buffer | 0.12 / 0.15 s | `dog.gd` | C§2.1 |
| Standing shape | horizontal capsule r 0.22, length 0.80 | `dog.gd` _ready | C§2.2 |
| Withers, nose to tail base | 0.50 m, 0.80 m | `dog_body.gd` | C§2.1 |
| Mouth reach | 0.6 m (0.62 used) and 0.32 m up or down | `dog.gd` REACH | C§2.1 |
| Carry: loaf, sausages (class M) | speed x0.85, jump x0.8, bark muffled to 5 m | `item.gd` setup | C§4.1 |
| Carry: platter | speed x0.5, no jump, bark blocked | `item.gd` | C§4.1 XL numbers, carried not dragged (see decisions) |
| Gap check | crosswise length must fit the gap; end-first section fits | real collision proxies | C§4.1, 01 §2.3 |
| Rotation | two orientations, a snap, offered at the gap | `dog.gd` turn_item | 01 §2.3 |
| Snag | tagged posts only, a short yank, auto release, never drops the prize | `item.gd` CATCH, 0.35 s pin, 0.4 s yank | 01 §2.3 |
| Eye cone | 55 deg half angle, 14 m, 15 deg down | `watcher.gd` | C§6.3 |
| Fill | 50/s at 5 m or nearer to 10/s at 14 m, sprint x1.5, decay 15/s | `watcher.gd` _sight | C§6.3 |
| Taking while seen | instant | `watcher.gd` on_dog_grabbed | C§6.1 |
| Under-table cover | blocks the eye cone | `room.gd` cover_rects, `watcher.gd` | 01 §6.4 |
| Bark | 14 m lure, 2 s cooldown; the watcher turns and looks 3 s | `dog.gd`, `watcher.gd` hear_bark | 01 §3.1, §6.2 DISTRACTED |
| Camera Explore | boom 2.6, pivot 0.55, FOV 70, pitch -8, spring 6 Hz | `follow_cam.gd` MODES | C§11, 04 §2.1 |
| Camera Sprint / Heavy | 3.2/0.6/80/-10/4 Hz, 2.9/0.6/70/-10/5 Hz | same | C§11, 04 §2.1 |
| Tablecloth Cam | boom 1.1, FOV 72, pitch +2, table top within 1.2 m fades to 20% | same | C§11, 04 §2.2 |
| Camera collision | 0.12 m sphere cast, in at once, out over 0.5 s, never under 0.7 m | same | 04 §2.2, C§11 |
| Auto-centre | after 2.5 s idle, always on (Simple) | same | 04 §2.1 |
| Simple Controls | left stick move; A grab/put down; B hop; X bark; Y sit; RT run | `ui.gd`, `input_setup.gd` | C§13.1 |
| Keyboard | WASD move, Shift sprint, Alt walk, E or left click grab, Space jump, Q bark, R sit (Be Cute base pose), T turn item | `input_setup.gd` | 04 §6.2 (T for turn is ours) |

## Decisions made alone (with the reason)

1. **Engine Godot 4.7.2**, the newest stable on the official list (the brief's ruling).
2. **Only the no-threads web template is fetched**, cut out of the 1.28 GB archive by HTTP
   Range; its SHA-256 pin is ours, taken from the officially checked archive (ENGINE.md).
3. **Self-contained editor mode** (`_sc_` file) so nothing lands in the home folder.
4. **The build copies `game/` to scratch** and imports there: the `.godot/` cache never sits in
   the repository. The `*.gd.uid` files Godot writes are committed.
5. **No service worker** in this brief: caching a 40 MB engine while it changes daily would
   serve stale builds on the owner's phone. Add one when the engine is pinned for release.
6. **Icons are one SVG** (`web/icon.svg`): the brief commits no binary asset.
7. **The privacy page names no contact address**: the house rule says add none, and this
   game has no page yet. Add the studio's address when the game gets a public page.
8. **Platter is carried, not dragged.** Canon makes a platter XL (always dragged); the brief
   says "slow, and the food slides if the dog sprints". Used XL speed (x0.5) and no jump,
   carried by the rim. The three buns slide ONLY while sprinting (its bounce and turns); a
   walk or trot, and even a bump into a wall, never spills them. A fallen bun lies where it
   fell and can be carried home on its own (class XS) to fill its outline on the bed.
9. **"Hey" makes the dog put the food down** (a guilty 1.3 s crouch), then the watcher walks
   over, picks it up and puts it back where it was. Canon's forced-drop list does not name
   this; it is the gentlest reading of "takes it back" for a room proof.
10. **The door is a narrow cottage door (0.70 m) left ajar at 62 degrees**, leaving 0.57 m.
    The dog (0.44) and the round platter (0.42) pass; the loaf crosswise (0.62) catches and
    the Turn button appears; end-first it passes. An earlier 0.88 m door at 38 degrees made
    the passage a sharp diagonal that jammed the platter: a test caught it.
11. **The loaf is 0.62 m** (canon's M class says up to 0.55); longer so it can catch on a gap
    the dog fits through. Its class numbers stay M.
12. **Turning the loaf is a button (Turn / T / a shoulder button)**, shown only while carrying
    it, pulsing after it catches. Canon offers auto-turn at marked gaps in Simple Controls;
    left off here because the catch-and-turn IS the joke the brief asks for.
13. **Snags are an authored catch**: a dragged link within 0.25 m of a tagged post (table legs,
    chair legs, the coat stand) pins to it for 0.35 s and yanks the dog 0.4 s, then pops off
    (1.5 s cooldown). A pure physics wrap almost never happened, so the catch radius is wide.
14. **A coat stand** stands on the way from the door to the bed: a snag post for the sausages.
15. **The bed is on the north wall** and the first camera looks north-east from behind the dog,
    so the bed (with three glowing shapes of the foods, rising motes) and the door ajar with
    the kitchen beyond are both in the first frame. "Outlines" are drawn twice: flat outlines
    on the cushion and see-through glowing shapes of each food, because flat lines are
    unreadable from across a room at dog height.
16. **The camera only swings in behind while the dog runs roughly away from it.** Running
    sideways or toward the lens it holds still. Without this, a thumb held to one side
    chases a turning camera round in circles (found by the touch play script).
17. **The door assist** (Simple Controls) eases the dog onto the line through the gap only when
    the dog is already lined up and the thumb points through it.
18. **No omni lights.** The Compatibility renderer draws every object again for each omni
    light that reaches it. One sun (one orthogonal shadow pass) plus ambient. The bed glows by
    its own unshaded shapes and motes.
19. **Static shapes are merged by material** at start (`Mk.merge_meshes`): the room went from
    about 300 mesh instances to 28; the dog and the watcher merge per animated pivot.
20. **Test hooks:** `window.bbQuery(cmd, arg)`; `debug` commands work only on `?test=1` pages or
    headless; `?catchup=N` lets physics take up to N steps per drawn frame (software-drawn test
    browser only; the game's rules stay 60 steps a second).
21. **Words on screen:** "Hey", "Hm", "Aww", button labels, one keyboard line that fades, "Press
    T to turn the loaf" for keyboard players, "All three are home." and "Play again".

## The watcher's routine (fixed, no randomness)

Work at the counter facing it 7 s; "Hm" (0.8 s, the head turns first); turn and look over the
kitchen 3.5 s with a head sweep; walk to the sink; face it 6 s; "Hm"; look 3 s; walk back.
Beside the cook (the stool, the loaf) the dog's head is inside the cone while they chop: take
the loaf while they are at the sink. The table hides the sausages' end from the work spot.

## What I saw wrong in the pictures (opened, 844 x 390 and 390 x 844)

Shots are in `/tmp/biscuit-scratch/shots/` (scratch; re-make with `test/shots.mjs`).

First set (06:30):
1. **Second one:** dog, bed, coat stand, the door ajar with the kitchen beyond all read. But
   the three shapes on the bed are small from the start view; the motes did not show.
   FIXED: the bed's rim now glows gold and pulses, motes are bigger. Still small: a stranger
   reads the goal from the tracker at the top first, the bed second.
2. **Walls washed out to white** where the sun hits the kitchen walls. FIXED: sun 0.9,
   ambient 0.78.
3. **The camera passes very close to the coat stand** (second ten: the pole fills the left
   third). NOT FIXED: thin poles do not push the camera; a fade for near props is the fix
   (04 §2.2 "occluders dither").
4. **In a corner the camera is squeezed by walls** (the sausage swing shot: a wall fills half
   the frame). NOT FIXED: canon's Corner Cam (04 §2.3) is the answer; not built.
5. **The "Hey" shot pointed away from the cook** and the under-table and swing shots overshot
   their spots: set-up mistakes in `test/shots.mjs`, FIXED there.
6. **Upright:** not broken, but the dog is small and half the screen was ceiling; the goal
   tracker overlapped the "In development" line. FIXED: upright the camera looks further
   down and the tracker sits lower.
7. **The loaf in the dog's mouth is hard to see from behind** (a thin pale stick). FIXED
   (darker crust, a little thicker); not yet re-shot at the time of writing.
8. The kitchen at dog height is all chair legs and table legs: the signature image the design
   asks for. The hanging sausages read well from under the table.

Second set (07:04, after the fixes above):
9. **Under the table** (Tablecloth Cam engaged, table top faded): the dog framed by chair and
   table legs, the cook beyond at the counter. The best picture of the day. Wrong: the sausage
   string hanging off the table end cuts across the top of the frame, right through the dog's
   head; and the kitchen floor washed out to near white. Floor FIXED (darker tile); the
   sausages NOT fixed (move their home along the table edge, or fade near props).
10. **"Hey":** the cook points and says "Hey" while the dog stands at the bench with the
    platter and its three buns. Wrong: a yellow "?" sat on top of the word. FIXED (no "?"
    while a word shows), not re-shot.
11. **Sausages mid swing:** the string trails out to the side behind the trotting dog. Reads.
    The camera is low and a dropped loaf glows in the foreground (left from an earlier set-up).
12. **Second one** again: the bed's gold rim is still too thin to see from the start view.
13. **Upright, second ten** (after the tilt): the tracker clears the "In development" line.
    Still: the dog is small and a third of the screen is ceiling. Upright keeps the width's
    70+ degree view, which makes a very tall vertical view. Playable, not good: a closer
    upright camera (or a narrower width view) is the next try.

## Facts to check
None shown to the player.
