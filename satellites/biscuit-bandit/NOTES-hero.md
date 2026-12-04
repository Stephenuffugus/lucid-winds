# NOTES-hero.md: can scripts turn the generated dog into the game dog? (HERO lane, 4 Dec 2026)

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
  are labelled, the rest are joints and blends and are not judged. After automatic weights 39 labelled
  vertices were on the wrong part: 24 flank/chest on a leg top (arm 10+10, thigh 2+2), 15 floppy-ear on
  the head (the ear is fused to the cheek, so heat flows into the head). The first placement of the head
  joint also put 23 skull vertices on the neck; moving the joint behind the ear roots fixed those.
  All 39 re-weighted by distance to the right part's bones: 0 wrong after.
