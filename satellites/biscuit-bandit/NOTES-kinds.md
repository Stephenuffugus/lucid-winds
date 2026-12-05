# NOTES-kinds.md: Biscuit Bandit, the KINDS lane (brief 110, 5 Dec 2026)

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
  owner wants the player's turn to follow the kind.

## Shared changes
- `RESUME.md`: a KINDS block at the top (the brief asks every lane to keep RESUME true).

## Step 1: kinds as data over ONE body (DONE)
`game/kinds/kinds.gd` (`class_name DogKinds`): 18 kinds, every field a multiplier of today's dog. `painted` (the HERO
lane's painted ginger, first, the default) wears `hero/hero_body.gd` when the build has its model, else the ginger of
shapes. 17 kinds of shapes: ginger (today's dog), sausage, whippet, bulldog, poodle, collie, terrier, spaniel, pug,
husky, corgi, spotted, great_shaggy, tiny_fluffy, hound, shepherd, mop. `KindBody.make_dog(id, cheap, for_player)`.
Triangles full / cheap: see rule `kinds_build`.
