# NOTES-hero.md (HERO lane, branch biscuit-hero-dec04)

## SECOND SHIFT, 4 Dec morning: the dog you can steer and see close (report, kept true as I go)
**Where it stands (kept true):** merged the dog lane's head a242463d0. All six parts built; pictures opened:
`sheets/hero-in-play.png` (the eight asked for), `hero-sit-study.png`, `hero-eyes-1024.png`.
1 show scene: done. 2 body on the contract: done (`HeroBody.wear(dog)`). 3 sit: "low" with the tail aside.
4 proof: the real game wearing this body; the dog lane's 22 rule tests pass with it on (23/23 with the
worn check). 5 lids: built, judged stickers when shut, OFF by default. 6 phone: 1024 texture, adds 1.83 MB;
the dog's shadow from a 2,500-triangle copy (the body: 2 draw calls, 12,500 triangles a view).
Two defects of last night found and fixed: the head was turned 48 deg the wrong way; the left eye was
skinned to the floppy ear.

## Asked of the dog lane
- Nothing needed. Two notes: (1) the contract says gait "sprint", your body and rule test say "gallop": this
  body says "gallop" (the rule test `speeds` asks for it). (2) `dog_body.gd` turns the head with
  `rotation.x`, where + raises the nose: so `guilty` and `heavy` RAISE the nose and a bark lowers it. If you
  meant the opposite, flip the signs there; this body lowers the head for guilty and heavy and tosses it up
  on a bark, and adds `head_extra` with Godot's sign (+x = nose up), the same as your body does.

## Shared changes (for the morning merge)
- None this shift. (Last night's, below, are already in the dog lane's head.)

## 1. "Meet the dog" (`game/hero/show.tscn`)
The dog on a plain round floor that fades into the dark, cycling (27 s): stand, walk, trot, stand, head
turn left then right (alert ear up while it looks), sit, sit with a big wag, stand. Nothing to read. One
finger (or the mouse) drags round it, pitch held above the floor; two fingers pinch to come closer (0.75
to 3.2 m; or the wheel). Left alone 4 s, the camera drifts round by itself. The dog walks and trots on the
spot (the floor has no marks, so nothing shows the paws sliding but the shadow).
**Thumb test** (`test/hero-show-touch.mjs`, real touches through Chrome's touch input at 844 x 390, 09:37):
one finger 200 px left turns the camera 1.82 rad round the dog; a finger up stops at the floor (pitch
0.04); two fingers apart come to 0.75 m; together go back to 3.2 m. All pass. Worst angle it allows
(3.2 m, camera at the floor, scratch `shots/hs-touch-end.png`): the dog clean in profile with its shadow,
but the round floor's edge shows as a hard curved horizon (the fog does not hide it), and the dog is small. 4 draw calls, 20,576
triangles (dog 10,000 x 2 for its shadow). Bridge: `show {"yaw","pitch","dist","step","t","idle"}`.

## 2. The body (`game/hero/hero_body.gd`)
Extends the bone driver `hero_dog.gd` (which the lab still uses) with exactly the contract surface:
`mouth`, `head`, `gait`, `wag`, `jaw_open`, `heavy`, `head_extra`, `set_gait`, `animate`, `do_bark`,
`land`, `set_channels`, plus `HeroBody.wear(dog)` which puts it on from outside as the contract says.
- `mouth`: a socket on the head bone, under the nose tip at the lip line, 1 cm in front of the muzzle
  (measured from the mesh at load), its axes the dog's when the head looks ahead, so the dog lane's item
  placement (loaf crosswise) works unchanged. `head`: on the head bone at the skull.
- Shows: `ear_l`, `ear_r` (-1 swung back, +1 out/up), `ear_alert` (the pricked ear stands at 1; at 0 its tip
  folds forward and the ear leans out: a button ear), `tail_height`, `tail_wag`, `tail_rate`, `tail_spin`
  (a cone, 3.2 turns a second), `head_tilt`, `look` (a world point: the head turns to it, clamped),
  `skid` (hips swing wide), `scrabble` (paws cycle on the spot), `shake` (a roll wave head to tail, ears
  kicked), `lie` (belly down, front legs out, asleep lids), `blink`, `eye_happy`, `eye_wide` (part 5).
- Its own business: the ear springs; a lean and a look into a turn from the measured turn rate; a toss of
  the head and an ear kick on a bark; an ear bounce on landing; the guilty crouch (ears back, tail tucked,
  head down); the tail sweeps to the side in a sit; legs reach and tuck in the air; a gallop above 4.6 m/s.
- Ignores without error: `ear_flip`, `brow`, `pant`, `scratch`, `jaw_open` (no mouth was cut).
- Missing keys keep the model's own look: `ear_alert` missing = the ear stands, as drawn.

## 3. The sit, from behind (chosen: "low", tail swept aside)
Sheets: `sheets/hero-sit-study.png` (round 2: three styles from behind at 1.4 m, from the chase camera,
back and front three-quarter); round 1 (four styles + lie) in scratch `sit1.png`.
Styles are data in `hero_dog.gd` `SIT_STYLES` (body pitch, hip drop, hock, thighs out, feet to one side,
pelvis roll), switchable with `set_sit_style()`; legs solved by the same two-bone solve as last night.
- **tight** (last night's): classic from the front; from behind the thighs fold into flat flippers and the
  tail lay straight back AT the camera, which made it worse.
- **puppy** (feet out to one side, pelvis rolled): from behind the same flippers, crooked. Rejected.
- **wide** (haunch bones held out 0.38 rad): frog legs from behind. Rejected.
- **half** (body tipped 0.3): from behind the best legs, but from the front it reads as a crouch about to
  pounce, not a sit. Rejected.
- **low** (tipped 0.4, hips down 0.17, thighs out 0.18): from the front and three-quarter it reads as a sit;
  from behind the two hind legs keep their shape and paws. CHOSEN, with the tail swept round to the dog's
  right along the floor in any sit or lie (it was lying straight back at the camera).
- What is still wrong: from behind at 1.4 m the haunch is thin and rubbery under the fur (no sculpted
  haunch, no corrective shape); at the chase camera's 2.6 m it reads as a sitting dog.
- **Lie** (`lie` channel): front legs straight out, belly down. From the side it reads (a sphinx);
  from behind the hind legs splay as flippers. Kept, but show it from the side or front.

## The head was turned the wrong way all night (fixed)
`fix_head` measured the baked turn correctly (-24 deg, to the dog's left) but the code applied `-fix_head`,
turning the head FURTHER left: about 48 deg in every picture of `hero-walk.png` (the "face turned a little
more than the bones say" in last night's notes). Now the neck turns about its root (clamped at 0.6 rad)
toward the centreline and the head turns the rest: the face points dead ahead (measured: head axis x 0.00).
The head joint is still 4 cm left of the centreline (the neck clamp); the mouth socket inherits it.

## 4. Proof under the real dog
- `game/hero/hero_rules.tscn` (+ `test/hero-rules.mjs`): ALL 22 of the dog lane's rule tests with this body
  put on from outside after every fresh scene, plus `hero_body_worn` (the model loaded, surface whole, the old
  body gone): **23/23 pass**. Mouth socket in the dog's frame (-0.044, 0.485, -0.508); the dog lane's
  carry proxies assume about (0, 0.5, -0.5).
  Run: `BB_SCRATCH=/tmp/biscuit-scratch-hero tools/check.sh 1 res://hero/show.tscn; BISCUIT_SCRATCH=/tmp/biscuit-scratch-hero node test/hero-rules.mjs`
- **Against the dog lane's NEWEST head** (b7faa71db, 09:19, merged in a throwaway worktree, no conflicts):
  their 29 rule tests pass with this body worn (30/30 with the worn check), and every proof move runs
  (sprint 6.18 m/s "gallop"). Their mood brain sends `ear_alert` 0 most of the time, so the pricked ear will
  usually show folded, popping up when curious; it also sends `roll` and `scratch`, which this body ignores.

- `game/hero/proof.tscn`: the dog lane's real game (room, dog brain, chase camera, the loaf) with this body
  worn. `hero_proof {"do": "trot|sprint|turn|carry|carry_stand|drop|sit|bark|stand", "at": [x,y,z],
  "ch": {channels}, "close": {"pos","look","fov"} | {"cam_yaw_add"}}` drives the REAL input actions,
  then pauses the game for a picture. Headless: `tools/check.sh 3000 res://hero/proof.tscn -- --selftest`
  prints what the dog brain reports: trot 3.6 m/s, sprint 6.3 "gallop", turn, carry loaf, drop, sit, bark.
- The live chase camera lags far behind on this box in the browser (8 physics steps per drawn frame, the
  camera eases once per drawn frame); headless it sits 2.6 m behind as designed. The pictures therefore
  snap the live camera (`snap()`, the dog lane's) to where it rests; mid-turn it is left 70% behind the turn.

## 5. Eyes
- **Rig defect found and fixed:** the LEFT eye's paint rode on the floppy-ear bones (ear_L1 0.43, ear_L2
  0.57): last night's dark-ear finder took the dark pupil for ear paint, and the "distance fix" then moved
  it onto the ear. Every swing of the dark ear slid the left eye. `rig.py` now keeps dark paint more than
  4 cm ahead of the ear root out of the ear, and holds everything within 2 cm of either pupil on the head
  bone alone (the right eye had 13% on the pricked ear's root). Verified by `tools/hero/find_eyes.py`: both
  pupils now 100% head. The vault's rigged glb (`hero-dog-a-rigged-20261204.glb`) is the OLD rig: rebuild.
- `tools/hero/find_eyes.py`: maps every very dark texel onto the mesh through the triangle whose UVs hold
  it, clusters on the head: nose (most forward), two pupils (R at -0.068 0.605 -0.387, L at -0.125 0.605
  -0.353, radius 1.1 cm), and samples the coat in a ring 1.2-2.2 cm round each eye: (0.72, 0.51, 0.30).
- **Verdict: OUT (off by default, `lids_on = false`; the proof scene switches them on with `"lids": true`).**
  Round 1 sat on the pupils (1 cm toward the nose) in a dark orange; round 2 (`sheets/hero-eyes-1024.png`)
  is centred between pupil and painted whites in a lighter measured coat colour. Shut, they still read as
  two flat orange discs (stickers): the coat round the eyes renders paler than its sampled colour and the
  dome has no fur. Half shut, with the lash line, they read as sleepy lids and are tolerable. The fix that
  would work: give the lid the face's own texture (UVs copied from the skin above the eye), or a person
  sculpts lids. "eye_happy" reads as a squint at 1.3 m.
- Lids (`hero_body.gd`): a flattened dome over each painted eye on the head bone; a shader shows only the
  part above the upper lid line (`blink`) and below the lower one (`eye_happy`), with a dark lash line at
  the cut. Hidden when open (no cost). `eye_wide` = lids fully back (which is how the eyes are painted, so
  it only cancels a blink). Asleep when `lie` is 1. When the dog sends no `blink` the body blinks by itself
  every 2.5-5.5 s. Brows: NOT added, the brows are painted on the model and code strokes would double them.

## The in-play sheet (`sheets/hero-in-play.png`, eight cells, opened) and what is wrong in it
The dog lane's game with this body worn; live chase camera snapped to its rest place (cells 1-5), close
cameras for 6 and 7, a close camera behind for 8. Cell 2 is from round 4 (spine bend); the others from round 2, before
the spine bend and the shadow copy (at these distances they look the same).
1. **Trot, chase camera:** reads as the painted dog trotting away. At the camera's 2.6 m and FOV 70 the dog
   is a fifth of the frame high: the fur and face are lost; it reads as "a golden dog", not as this dog.
2. **Hard turn:** reads side-on. The trunk was one rigid piece; since 09:15 the spine and chest bend into
   the turn with the measured turn rate (round 4, `round4-keep.png` in scratch: from above the front curves
   in, from outside no tearing). Still not seen in motion.
3. **Carrying the loaf:** the loaf sits crosswise in front of the shut muzzle and reads as held in the teeth
   (close up too: see `hs-w_mouth` in round 1). It is a little wider than the head; there is no jaw clamp.
4. **Sit from behind, chase camera:** reads as a sitting dog with its tail swept to the side.
5. **Sit from the front:** reads as a sit; the face turns a touch to its left (the head joint is 4 cm left
   of the centreline, the neck turn is clamped).
6. **Alert ear up / down:** down is a button fold of the tip, not a hang: the ear root does not drop (as far
   as this skin allows without tearing the skull).
7. **Tail tucked / spinning:** the tuck reads (tail down under the rump). A still cannot show a spin: it
   reads as a tail held out sideways. The spin was not looked at in motion.
8. **Worst:** the sit from behind at 1.3 m: the haunches are thin rubber with no volume, the hind feet splay
   out flat, the back is a straight column. Only a sculpted haunch (a person) fixes this.

## Numbers in play
- The body costs **2 draw calls and 20,000 triangles** in a room view (mesh + its shadow pass), measured in
  the same frozen view with the body shown and hidden (`sheets/hero-eyes-1024.png`, last row): 142 / 51,374
  against 140 / 31,374. The room views with it measured 138 to 159 draw calls and 44,000 to 52,000
  triangles; the 159 view (sit from behind, round 2) is the ROOM over the 150 budget, not the dog.
- 52,000 of the 60,000 triangle budget is tight. Mesh LOD does not help: `lod_bias` 0.2 on the dog changed
  nothing (51,382 triangles against 51,374), so the engine draws this skinned mesh at full detail in both
  passes. So since 09:25 the dog's SHADOW is drawn from a 2,500-triangle copy that `rig.py` exports with
  the same armature (`dog_rigged_shadow.glb`, 74 KB), bound to the live skeleton; the full mesh casts none.
  Looked at (round 5, scratch `round5-keep.png`): the shadow follows the walk and the sit, attached at the
  paws. **The body now costs 2 draw calls and 12,500 triangles**: the chase view went 51,374 -> 43,874,
  "Meet the dog" 20,576 -> 13,076. If the copy is missing the full mesh casts as before.

## 6. For the phone: textures, sizes, and how the WORLD lane gets the dog into a build

Measured 4 Dec 08:44 (`index.pck` of an export with start scene `show.tscn`, no lump, this box):
| Build | index.pck | gzip -9 | the dog adds | texture inside (each of 2 GPU formats) |
|---|---|---|---|---|
| without the dog's files | 159,972 | 151,249 | | |
| 2048 texture | 6,184,480 | 3,977,200 | 6.02 MB (3.83 MB gzipped) | 2,796,268 (ETC2) + 2,796,268 (S3TC) |
| 1024 texture | 1,990,160 | 1,605,565 | 1.83 MB (1.45 MB gzipped) | 699,116 + 699,116 |
- The mesh with its skin is about 0.43 MB of either. The source PNGs are 4.2 MB (2048) and 1.3 MB (1024).
- The texture is stored TWICE because the export asks for both desktop (S3TC) and mobile (ETC2) formats
  (`export_presets.cfg`, a shared file: not mine to change). A phone-only export would halve that part.
- **Recommendation for the phone: 1024.** Looked at (`sheets/hero-eyes-1024.png`): at the closest face
  framing, closer than any game camera, the iris and the edge of the eye white are a little softer than at
  2048 and the face reads the same; "Meet the dog" pinched close at 1024 reads well.

**How the WORLD lane gets the painted dog into a build on this box (six lines):**
1. The dog's made files live in `/tmp/biscuit-scratch-hero/work/` (rigged glb, padded texture); if /tmp was wiped, step 2 remakes them from `/tmp/biscuit-art/raw/dog-a@71.refine.glb` with the box's Blender in about 5 s (the raw is also in the vault release `meshy-biscuit-20261204`).
2. In YOUR checkout, before your build: `HERO_TEX_SIZE=1024 satellites/biscuit-bandit/tools/hero/hero-assets.sh` copies `dog_rigged.glb`, `dog_albedo.png` and its import settings into `game/hero/assets/` (git-ignored, never committed).
3. Leave `HERO_LUMP` unset: the 5.6 MB raw lump is for the HERO lab only and must not go to a phone.
4. Then your usual `tools/build-web.sh` carries them (it copies all of `game/`, ignored files too; the export takes all resources).
5. "Meet the dog" is `res://hero/show.tscn`; to put the painted dog on the playing dog, once the dog is ready: `load("res://hero/hero_body.gd").wear(dog)`.
6. Check before you ship: `tools/check.sh 3000 res://hero/proof.tscn -- --selftest` prints eight PROOF lines with no error, and `BISCUIT_SCRATCH=<your scratch> node test/hero-rules.mjs` says 23/23.

## For the owner's Meshy plan: words for a new request for this same dog, so a script rigs it better
(Each line answers something that cost a fix or a guess this time.)
1. "The same dog, standing square in a neutral rest pose: four legs straight and apart, looking straight ahead along its own body (not at the viewer), tail straight out behind, left and right sides symmetrical."
2. "Mouth slightly open, lips parted about a finger's width, with a dark mouth inside, a tongue and small teeth modelled, so it can be closed and opened."
3. "Both ears modelled free of the head with a clear gap all round; the floppy dark ear hangs loose away from the cheek and never lies on the face."
4. "Eyes modelled as round eyeballs in sockets with separate upper and lower lids, open; not painted on; no dark paint near the eyes that could be mistaken for the ear."
5. "Full, rounded thighs and haunches as separate masses from the belly; even topology under 20,000 triangles; one texture with a tidy, non-overlapping UV layout."

## Decisions made alone (second shift)
- Merged the dog lane's head into this branch first (mechanical, as briefed).
- The body extends the lab's bone driver (one source of motion for the lab, the show and the game).
- gait says "gallop" above 4.6 m/s, not the contract's "sprint": the dog lane's body and rule test say "gallop".
- A missing `ear_alert` keeps the pricked ear up, as drawn; 0 folds it.
- `guilty` and `heavy` LOWER the head and a bark tosses it up (the shapes body does the reverse by a sign:
  noted under "Asked of the dog lane"); `head_extra` uses Godot's sign like the shapes body.
- The neck takes part of the head's straightening (clamped at 0.6 rad) to bring the head toward the centreline.
- Sit "low", tail swept to the dog's RIGHT on the floor in any sit or lie.
- Re-rigged the dog (eye fix). The vault's rigged glb from last night is now outdated; I did not upload the
  new one (no network steps this shift); `hero-assets.sh` remakes it from the raw in 5 s.
- Eye centres for the rig and the lids are measured numbers for THIS dog only, written into the code.
- Lids OFF by default.
- Pictures snap the live chase camera to its rest place (it lags on this box, never on a phone).
- The proof uses the dog lane's real room with its three foods; only the loaf is driven ("one food").
- 1024 texture recommended for the phone.
- The dog's shadow is drawn from a quarter-detail copy (saves 7,500 triangles a view).

# FIRST SHIFT (4 Dec night): can scripts turn the generated dog into the game dog?

**Answer: (b) usable with named fixes.** Scripts alone gave a dog that stands, walks, trots, sits,
turns its head, flops its ear and wags, and at play distance it looks like the drawing and is easy to
love (the face never deforms: the head is rigid). It breaks in three places scripts cannot mend: the
haunches melt flat in a sit (worst from behind, which is where a third-person camera lives), there is
no mouth to carry anything in, and the eyes are paint (no blink, no brows). Details at the end.

**Pictures:** `/home/codespace/lw-drafts/drops-dec04/biscuit/sheets/hero-walk.png` (the eight asked for)
and `hero-closeups.png` (where the skin stretches and sinks). Rebuild: see "Start here".

## Start here (a fresh box)
```
satellites/biscuit-bandit/tools/get-godot.sh
# the raw model: /tmp/biscuit-art/raw/dog-a@71.refine.glb, else from the vault release meshy-biscuit-20261204
satellites/biscuit-bandit/tools/hero/build-hero.sh          # hero-assets.sh (Blender 5 s if needed, padded texture) + export of the lab
#  (second shift: HERO_SCENE=res://hero/show.tscn picks another start scene; the lab can switch scene by the bridge: hero_scene)
BB_SCRATCH=/tmp/biscuit-scratch-hero BB_PORT=8958 satellites/biscuit-bandit/tools/serve.sh start   # OUTSIDE the lock
BB_SCRATCH=/tmp/biscuit-scratch-hero BB_URL=http://127.0.0.1:8958/ HERO_WORST=sit_back \
  flock /tmp/batch-browser.lock timeout 230 node satellites/biscuit-bandit/test/hero-look.mjs sheet
BB_SCRATCH=/tmp/biscuit-scratch-hero BB_PORT=8958 satellites/biscuit-bandit/tools/serve.sh stop
```
Headless check, no browser: `BB_SCRATCH=/tmp/biscuit-scratch-hero tools/check.sh 30 res://hero/hero.tscn -- --selftest`.

## Shared changes (for the morning merge)
- `tools/build-web.sh`, `tools/serve.sh`, `tools/check.sh`: scratch from `BB_SCRATCH`, start scene from
  `BB_SCENE` (build-web only). Byte for byte the same lines as the SNIFF lane's commit bb6829435.
- `test/harness.mjs`: `SHOTS` follows `BB_SCRATCH`. Same line as bb6829435.
- Nothing else shared is touched. The project's main scene is unchanged.

## Asked of the dog lane
- Nothing.

## Where things are
- Scripts (committed): `tools/hero/get-blender.sh`, `inspect.py` (step 2), `clean.py` (step 3), `rig.py` (step 4).
- Files they make (NOT committed, under `/tmp/biscuit-scratch-hero/work/`, copies in the private vault
  release `meshy-biscuit-20261204`): `dog_clean.blend`, `dog_clean_albedo.png`, `dog_rigged.glb`,
  `rig_report.json`, `clean_points.json`, `inspect.json`.
- Blender 4.0.2 (the box's pinned launcher version, same path and checksum; not the newest stable:
  it was already here and has everything used: edge-collapse decimate, bone heat, glTF export).

## Step 2: the lump, read by script (`inspect.py`, raw `dog-a@71.refine.glb`)
- 20,000 triangles, 31,377 vertices as imported (split along texture seams), 9,876 after welding.
  ONE closed piece: 0 open edges, 0 non-manifold edges, 1 loose part. One material, one 2048 x 2048 PNG.
- Bounding box 0.44 x 0.55 x 0.50 (it is normalised to 0.5 tall). It stands turned 62 degrees from the
  axes, so the box hides its length: along its own axis it is 0.64 long, 0.22 wide.
- Legs: four separate regions from the ground up to 0.14 of 0.50; front legs join the chest at 0.16,
  rear at 0.18. Legs do NOT touch each other. Square stance.
- Tail: free of the body for its whole length, sticks straight back at back height, swung about 32 degrees
  to the dog's left.
- Head: big (cute proportions), turned about 27 degrees to the dog's LEFT and a little down: the model was
  posed looking at the camera. The rest pose is not neutral.
- Pricked ear: the dog's right, the highest point, free above the skull for about 6 cm (9 cm at game size).
- Floppy ear: the dog's left, dark paint. FUSED to the side of the head along its length; only its bottom
  2 cm hang free. Found by sampling the paint (104 dark vertices on the left of the head).
- Mouth: shut and painted. No mouth opening, no inside.
- Eyes: paint on the surface.
- Proportions: back line 0.33 of 0.51 nose-to-tail-base = 1.6, the canon's 0.80 / 0.50 = 1.6. Matches.
- The texture is an automatic atlas of hundreds of small islands with black gaps: no person could
  repaint it, and mipmaps pull black into island edges.

## Step 3: clean (`clean.py`)
- Weld the texture seams first (else the decimate opens cracks: the first run went from 9,876 welded
  positions to 13,716 after decimating, i.e. seams pulled apart), then edge-collapse to 10,000 triangles.
  Result: 10,000 triangles, 4,876 vertices, still closed (0 open edges).
- Turned by the four paw centres so the body points forward (Blender +Y = Godot -Z), centred between the
  paws, feet on the ground, scaled x1.52 so the back line is 0.50 m. Then: nose to tail tip 0.97 m,
  pricked ear tip 0.76 m, width 0.35 m.
- Texture kept exactly as painted (the original PNG bytes, no bake, no re-encode). Lost: half the
  triangles' worth of fur-clump silhouette (see the comparison picture).

## Step 4: rig (`rig.py`)
- 26 bones: hips, spine, chest, neck, head, jaw; ear_L1-2, ear_R1-2; tail_1-4; per leg three
  (arm, forearm, fpaw / thigh, shin, hpaw). Placed from slices: paw regions, leg columns tracked up to
  where they join the body (front 0.26 m, rear 0.32 m), hock at the most backward point of the rear
  column, tail from the thin part behind the rump, head from the nose and the two ear roots.
- Automatic weights (bone heat): solved for every vertex (0 unweighted).
- Wrong bone: every vertex gets a geometric label (leg column, tail, ear, skull, trunk); 2,136 of 4,876
  are labelled, the rest are joints and blends and are not judged. FINAL rig, after automatic weights:
  **92 labelled vertices on the wrong part**: trunk 77 of 541 (61 behind the shoulders on the NECK: the
  scruff would ride with the head; 16 flank on the leg tops), floppy ear 15 of 77 (14 on the head: the ear
  is fused to the cheek, so heat flows into the skull). Legs, tail, pricked ear, skull: 0.
  All 92 re-weighted by distance to the bones of the right part: **0 wrong after**.
- Placement lessons: the first head joint sat too far forward (23 skull vertices on the neck: moved it
  behind the ear roots); the first neck root was probed at the shoulders, where the overhanging head is,
  so the neck was 6 cm long inside the head (root it at the withers instead).
- Vault (release meshy-biscuit-20261204, uploaded one at a time, digests read back):
  `hero-dog-a-rigged-20261204.glb` (sha256 9a9838e7...), `hero-dog-a-albedo-padded-20261204.png`
  (01c7cf21...), `hero-dog-a-rig-report-20261204.json` (4a459109...).
- Tried: smoothing the hip and shoulder weights (RIG_SMOOTH=4): 1 wrong vertex left before the fix, but
  no visible change in the pictures, so the measured rig is the unsmoothed one.

## Step 5: into the game (`game/hero/`, start scene `res://hero/hero.tscn`)
- `hero_dog.gd` loads the rigged glb, paints it with the PNG (GPU-compressed, mipmaps, written by
  `build-hero.sh` as an import file) and sets every bone from code each frame. Rotations are given about
  axes in the dog's frame at rest and turned into each bone's frame from its rest pose, so nothing depends
  on how the exporter named the bone axes.
- Gait borrowed from `scripts/dog_body.gd` (not edited): the same phase, per-leg offsets (walk
  0/0.5/0.75/0.25, trot 0/0.5/0.5/0), stance share and swing lift, amplitudes a little smaller. Three
  bones per leg: the paw counter-turns in stance to stay flat and curls in the swing.
- Sit: the body tips up 0.5 rad about the hips joint and drops 0.215 m; the hind legs are solved once by
  a two-bone solve (hock on the floor just behind the hip, metatarsus flat forward). Front legs upright.
  The first try (fixed angles copied in spirit from the dog lane) left the hind paws in the air.
- Head: the model's baked turn is undone in code (head -24 deg, tail +23 deg, measured from the bones),
  then look yaw/pitch split 40/60 between neck and head.
- Ears: a spring per ear driven by the head's acceleration and turning, read in the dog's rest frame,
  plus a flap timed to the gait (the trot bounce is far faster than the ear's own swing, so the spring
  alone barely moved it). The floppy ear may barely move inward: it is fused to the cheek.
- Tail: straightened, raised with pleasure, a wag that ripples down the four bones.
- Jaw: a bone, weighted by heat, opened only in a test picture.
- Every pose in a picture is reached by fixed 1/60 s steps inside the game (`hero_set {sim}`), then
  frozen: the pictures do not depend on how fast the box draws.
- The bridge passes a JavaScript object that does not arrive as a Dictionary: the hero commands take JSON
  text (handled in `hero_main.gd`, nothing shared changed).

### Numbers
| | |
|---|---|
| Triangles, raw / cleaned | 20,000 / 10,000 (4,876 vertices welded; 11,316 in the glb after the texture-seam split) |
| Bones | 26 |
| Wrongly skinned (labelled vertices, 2,136 of 4,876 judged) | 92 after automatic weights (61 back-of-shoulder on the neck, 15 floppy ear on the head, 16 flank on leg tops); 0 after the distance fix |
| Unweighted after automatic weights | 0 (bone heat solved every vertex) |
| Draw calls | the dog: 1 (2 with its shadow). Its view: 4 (dog + floor, each twice). With the raw lump beside it: 6 |
| Triangles drawn | 20,004 in the dog's view (10,000 x 2 passes + floor); 60,004 with the raw lump |
| Files | rigged glb 658 KB; texture PNG 3.9 MB (4.2 MB padded); the lab's index.pck 6.97 MB |
| Blender time | clean 0.8 s, rig 1.1 s, texture padding 51 s |

## Step 6: looking (sheets `hero-walk.png`, `hero-closeups.png`)
What the pictures show, read cell by cell:
- **Standing, mid-walk, mid-trot from the side**: reads as the drawn dog, walking and trotting. No tear
  anywhere. The fur is cut into sharp clumps (the model's own sculpt), which hides most stretching.
- **Sitting, front and side, rear three-quarter**: convincing. Rump down, front legs upright.
- **Sitting from behind (the worst)**: the hind legs fold into smooth rubber flippers, the haunch has no
  volume and sinks, the fur streaks into long smears along the folded thigh. Close up it melts.
  Smoothing the weights (RIG_SMOOTH=4, tried) changed nothing visible: it is the shape, not the weights.
  The fix is a corrective shape for the sit (a person sculpting, a few hours) or a sit that folds less.
- **Shoulder at full trot stride, close**: the skin behind the elbow stretches into streaks and a hard
  crease forms where the chest meets the leg. Not visible at play distance.
- **Belly and inner legs from the floor**: hold; a pink paint patch between the hind legs; a thin web of
  skin when a leg reaches far.
- **Head turned, hard head turn head down, scruff from above**: hold. The clumps hide the neck twist.
- **Ears mid-flop**: the dark ear kicks out and back as it should; the face stays perfect because the
  head never deforms. This is the picture to show the owner.
- **Jaw opened 0.35 rad**: the chin drops and the painted lip line stretches with it; at this size it
  reads as a mouth just ajar. **At 0.7 rad (a bark)** no opening appears at all: the muzzle lengthens
  into a smooth cream web under the nose. No mouth inside, so a carried biscuit has nothing to sit in.
- **Raw lump beside the rigged dog**: the same silhouette; decimating to half lost little.
- Light: my first lab light burnt the coat orange and blew out the floor; fixed (neutral ambient, key
  from the front left). Shadow acne and black mip bleed were both suspects for dark blotches; the texture
  is now padded (`pad_texture.py`: islands grown over the black gaps, 89.9% -> 100% painted) and the
  shadow biased; what remains is the clumps shading themselves, which is in the model.
- Still wrong: at rest the head looks a few degrees to its left from behind (the face is turned a little
  more than the bones say, about 30 against 24 deg); the from-behind views are the least flattering and
  they are the game's main view.

## The answer, and what it means for the owner's credits
**(b) usable with named fixes.** What scripts did on their own: measure, clean, turn, scale, rig, skin,
pad the texture, undo the baked pose, and drive every motion asked for. What needs more:
1. **A mouth** (needs a person): cut the lips, build a mouth inside and a tongue, weight the jaw. A
   modeller's day in Blender. No script can invent a mouth that was never made. (Stopgap in code: hold
   items at the snout with a small jaw drop and let the item cover the gap.)
2. **The sit's haunches** (a person, or accept): a corrective shape keyed to the sit, or a sit that folds
   less. The trot elbow crease is the same problem, smaller.
3. **Eyes are paint** (code may help, NOT tried tonight): no blink, no brows, so "guilty" and "proud"
   must come from ears, head and tail. Eyelid shells drawn in code over the painted eyes are worth one try
   before paying anyone.
4. **The texture is an automatic atlas** (a person, or a paid retopology tool): markings cannot be
   edited and customisation masks are impossible without new UVs and a bake.
5. Not blocking: the generation's pose was not neutral (head and tail turned); undone in code.

### What the same scripts mean for other things made this way
- **Furniture and props**: yes, now. `clean.py` alone (weld, decimate, turn, scale, ground) plus
  `pad_texture.py`; no skeleton. A collision box is still authored separately. Best value per credit.
- **Other dogs (the pack)**: likely, if each is generated standing square, head straight ahead, tail
  straight back, ears clear of the head, legs apart, and ideally the mouth a little open (a model can be
  closed by a jaw, never opened). `inspect.py` says in seconds whether the legs are free. Long skirts of
  fur between the legs, or ears the same colour as the head, break the slicing and the ear finder.
- **People**: harder. Generate in an A-pose with arms clear of the body; expect mitten hands (fused
  fingers), clothes fused to skin, and faces with no mouth or eyelids, so no speech and no blinking. The
  slicing approach finds limbs in an A-pose, but a person needs more bones and a face rig. Bernie and
  Millie, as chunky comic shapes seen from knee height, could pass; close-up faces would not.
- **Spend credits on**: props freely; dogs only in the neutral pose above; for the hero, one generation
  is enough: it is the mouth and the haunches that need a person's day, not another roll.

## Decisions made alone
- Blender 4.0.2 (already on the box with its checksum) instead of fetching the newest stable.
- The sheet's comparison uses the raw 20,000-triangle lump, so it shows the decimation and the rig at once.
- "Wrong bone" is judged only on vertices with a clear geometric label (2,136 of 4,876); joints and blends
  are not judged. The definition is in `rig.py`.
- The texture is padded for the pictures (the brief allowed keep or bake); the original is kept too.
- The worst deformation shown is the sit from behind, over the jaw and the elbow, because it is a pose
  the game needs all the time and the view the game's camera has.
- The floppy ear is found by its dark paint: it works for this dog only.
- The lab scene keeps its own light (neutral, from the front left), not the room's.
