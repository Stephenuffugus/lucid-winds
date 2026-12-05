# Step 11 drop-in check (Godot 4.4.1 and 4.7.1, Compatibility renderer)

Checked on 2026-12-05 on a copy of `step11/drop-in/game/` (the originals and the
proof-project were not touched). Linux, Mesa llvmpipe (software GL 4.5) under
xvfb, `--rendering-driver opengl3`. No phone or real GPU was tested: the fps
numbers in the frames mean nothing; draw calls and triangles do.

## 1. Errors and warnings found, and the fixes

What ran clean before any fix:

* `--check-only` on all 9 drop-in scripts: no parse errors on 4.4.1 or 4.7.1.
* `--check-only` does not print warnings, so every script was checked again
  with Godot's default-on warnings promoted to errors (`debug/gdscript/warnings/*=2`
  for the warnings that are on by default in a new project). One hit.
* A runtime smoke test of every contract in the drop-in README (dog signals,
  sfx, STORY faces, save/load, help for each friend kind, the earth iris and
  side camera, day parts, gifts): all passed on both versions. Triangles
  matched the README (crow 896, mole 712, otter 1,120, 2 surfaces each), and
  the blend shapes mix correctly in the Compatibility renderer (checked by eye
  in `strips/blend-shapes-4.4.1.png`).

| # | File : line | Seen on | What | Fix | Why |
|---|---|---|---|---|---|
| 1 | `game/look/look_test.gd` : 362-364 | 4.4.1 + 4.7.1 | Warning (default on): local `basis` in static `bake()` shadows `Node3D.basis`. | Renamed to `part_basis` (3 lines). | A project with warnings-as-errors would refuse to load the script. |
| 2 | `game/look/look_test.gd` : 427 | 4.4.1 only | 10x `ERROR: Array is in read-only state. at: clear (core/variant/array.cpp:123)` on quit from the look test (bisected to the `walls` shader uniform set from the `const AO_WALLS` array). | `sm.set_shader_parameter("walls", AO_WALLS.duplicate())`. | 4.4.1 tries to clear the stored const (read-only) array at exit. Harmless, but it is error spam in every 4.4.1 run. |
| 3 | `game/look/look_director.gd` : 131-150, 167 | 4.4.1 only | Quitting while the nap dream plays: `1 shaders of type CanvasShaderGLES3 were never freed`, 2 RIDs leaked, `ObjectDB instances leaked` (the director script, the grade ShaderMaterial and its Shader), `2 resources still in use at exit`. | `dream()` and `skip_dream()` connect the tween's `finished` to `_end_dream` instead of `await`ing it, and a new `_set_dream_time()` method replaces the lambda that captured the material (unused local `mat` removed). | A coroutine suspended on `await` plus the lambda kept the material alive past shutdown. Checked after: no leak on 4.4.1, dream still ends at 9.42 s (0.6 + 8 + 0.8), `skip_dream()` still ends it 0.25 s after the skip, on both versions. |

Test-only files (my stubs) also had default warnings (an unused variable,
an integer division, two unused signals); fixed in the test files, not part
of the drop-in.

Not fixed, on purpose: with every opt-in warning turned on (untyped `for`
variables, `int(Variant)` / `bool(Variant)` casts, discarded return values of
`connect()` / `tween_*()`, 10 "await might be desired" hints, 4 unsafe casts)
the drop-in shows about 220 warnings (look_test 65, friend 54, look_director
29, mole 24, otter 17, friends 12, crow 11, layers 6, side_cam 4). These are
all off in a default project and none is a bug I could find; turning them on
is a style choice for the team.

After the fixes: all 20 scripts (drop-in + life layer + tests) are clean
under default warnings-as-errors on 4.4.1 and 4.7.1; smoke test, look test,
look capture (all parts, light, dream, dream skip) and the friends-alive
scene run with no errors, no warnings and no leaks at exit on both versions.

## 2. The friends' life layer

New code: `patched/game/friends/life/friend_life.gd` (+ spring, squash and
breath from the proof-project kit), and new blend shape rows in each friend's
RIG table. See `patched/README.md` for how a builder adds it. The step 11
brains are unchanged: they still decide what each friend does; the life node
(a child, run after the brain) decides how it moves.

* Crow: idle hops on its own (0.1 s crouch with squash, a push-off, stretch
  in the air, landing squash and a tail flick, 30% double hops, turning to keep
  her in view, never more than 0.32 m from where the brain put it); head turns
  toward the dog in quick held jerks (look-at with a hold, 12% glances away)
  and cocks to the side; a bark flicks both wings out and they ring shut
  (spring); wing settles now and then; fast breathing, quick blinks.
* Mole: before it comes up the hill twitches and it dips (0.2 s), then pops
  with an overshoot and a small landing squash, hands shoving out; stretches as
  it rises; star nose twitches in bursts of 3-6 sniffs at about 8 a second with
  pauses; snout follows the dog; ducks a little at a bark, then sniffs hard.
* Otter: bobs on a slow underdamped spring over a noisy swell, rolls onto its
  back with an overshoot and settles (and back), noses up and down with the
  bob; ears and whiskers lag behind head movement and flick now and then; tail
  sculls; ears flick and it dips at a bark; slow deep breathing, slow blinks.
* Breathing and blinks run at different tempos per friend (crow 1.15
  breaths/s, mole 1.7, otter 0.36; blinks crow 1-3 s apart, otter 2.4-5.5 s,
  the mole has no eyelids to blink).

Costs, measured in the clip scene on 4.4.1 at t = 5 s, all three friends in
view, no on-screen text:

| | draw calls | primitives |
|---|---|---|
| full look, life ON | 39 | 14,262 |
| full look, life OFF | 39 | 14,262 |
| full look, no friends | 21 | 6,078 |
| light look, life ON | 14 | 5,074 |
| light look, life OFF | 14 | 5,074 |
| light look, no friends | 8 | 2,346 |

So the three friends cost 6 draw calls in the colour pass (2 each) and 2,728
triangles (896 + 712 + 1,120), with or without the life layer; with the sun's
shadows on they cost 18 (each surface is drawn again into the shadow map).
Triangles and surfaces are also printed per friend at the end of every run.
Not measured: the GPU cost of the extra blend shapes (Compatibility blends
them every frame the weights change; 7/5/7 shapes instead of 4/3/3) and the
longer bake at `_ready()` (one extra rebake of the parts per new shape).
Both should be small for meshes this size but want a check on a real phone.

A trap worth knowing: on 4.4.1 a 13-character `Label` cost about 23 draw calls
(the caption in the clip: 36 draws without it, 59 with it at t = 1 s). The
"draw calls" in the look test's own on-screen label include its own text.

Bug found and fixed in my own code before handing over (not in the drop-in):
the crow's hop anchor was taken once at `_ready()`, so after the brain moved or
teleported it (to its chimney at evening) the idle hops would have pulled it
back toward the spawn height. It now re-takes its anchor after every brain
move or teleport and keeps hop height at the perch's height.
`test/crow_perch.tscn` checks it headless on both versions: teleported to a
perch 4 m up, 5 hops in 12 s, lowest height 4.000 m, furthest 0.25 m from the
spot; with `hop_range` 0, 8 on-the-spot hops, 0.000 m.

## 3. The clips

`friends-alive.mp4` and `friends-still.mp4`: 10.0 s, 30 fps, 1280x592,
H.264 yuv420p (1.0 MB and 0.9 MB), rendered with movie maker on 4.4.1. The
same seeded script drives both (mole pops up 0.9 s, dog stops at the left
2.1 s, barks 2.8 s, walks on 4.1 s, otter rolls 4.6 s, mole drops under 5.3 s
as she passes, mole peeks 7.0 s, otter rolls back 7.8 s); `friends-still` has
the life layer off, so it shows the step 11 idle alone. The scene is
deterministic: a 4.7.1 render matches 4.4.1 frame for frame by eye
(`strips/friends-441-vs-471-f85.png`), and re-rendering 4.4.1 after the last
code change gave byte-identical frames.

`friends-contact-sheet.png`: 10 frames with times. `friends-on-vs-off.png`:
the same 4 frames with life on and off. `strips/`: consecutive frames of a
crow hop (crouch, air, landing; frames 38-51), the crow at the bark (frames 82-93) (wings out for 2 frames
then shut), the mole pop (earth flies, then the mole), the otter roll (every
4th frame).

What I saw in the frames, life on vs off:

* Clearly better: the crow is never still (hops, head jerks, tail); the mole's
  pop has weight (dip, pop, overshoot) instead of a smooth slide; the otter's
  roll is slower and has follow-through instead of a quick lerp; the bark gets
  a visible reaction from the crow and the mole.
* Still weak:
  * The crow's wing flick at a bark lasts about 2 frames (0.07 s): readable in
    motion but easy to miss; it could hold open a little longer.
  * The otter's ear and whisker lag is too small to see at this camera
    distance. The blend shapes themselves work (`strips/new-blend-shapes-4.4.1.png`,
    columns: look left, look right, tail / ears, whiskers, all; and
    `strips/otter-new-shapes-zoom.png`), but in the game view they read as
    almost nothing; they need bigger ears or a closer camera to matter. Its look-at is mostly hidden by the
    brain turning its whole body toward the dog (step 11 behaviour), which also
    makes it spin round in the pond as she walks past.
  * The mole comes up on top of its hill, not out of a hole in it: there is no
    hole and its "out" depth is 0. A dark hole decal and an out depth of about
    -0.04 would sell it. The test hill is my stand-in, not the game's.
  * Breathing is real but subtle at this size (2-4% scale); blinks are only a
    few pixels at 1280x592.
  * Blend-shape head turns are linear, so a 35-40 degree turn shortens the head
    a little mid-turn, and the ear and whisker offsets do not turn with the head.
    Fine at these sizes; a real skeleton would fix both.
  * The scene (ground, pond, wall, hill) is a test set made of plain shapes and
    noise, lit by the step 11 evening look. It is not a look proposal.

## 4. The look test in Godot vs the Python proof

`look/look-godot-vs-proof.png` puts the proof, 4.4.1 and 4.7.1 side by side
for morning, midday, evening, night, night in the light look, and the nap
dream; single frames are in `look/godot-4.4.1/` and `look/godot-4.7.1/`.

Honest answer: Godot gets the same street, the same mood per part of day and
the same grade, and the dream works the same way, but it does not match the
proof closely. 4.4.1 and 4.7.1 look the same as each other.

* Midday sky is washed nearly white in Godot: the fog also covers the sky
  (`fog_sky_affect` defaults to 1.0). Setting it to 0.2 brings the blue back
  (`look/godot-4.7.1-midday-fog_sky_affect-0.2.png`). Not changed in the
  patched director, as it is a look decision.
* The bunting is there but pale and washed out; in the proof it is bright.
* Lamp halos at night are small and dim next to the proof's big soft glows,
  and the dog's night rim light is weaker.
* The dog reads darker and more saturated orange than the proof's tan.
* Brick and cobble patterns shimmer (moire) in the distance; the proof is
  supersampled and Godot's 2x MSAA does not reach inside a shader pattern.
* The sun's shadows differ (evening: the long wall shadow across the street
  has a different shape).
* Cost: the full look is 68-84 draw calls and 17.8k-25.9k triangles here
  (shadows and the label included), not the README's estimate of about 40 draws
  / 5.4k triangles; only the light look (21 draws, 5,576 triangles) is near
  that. 4.4.1 drew 10 more calls than 4.7.1 at midday and night.
