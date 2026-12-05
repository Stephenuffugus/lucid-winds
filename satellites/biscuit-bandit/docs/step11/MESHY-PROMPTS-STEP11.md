# Biscuit Bandit step 11: Meshy prompts, costs and import notes

Written 5 Dec 2026 by Claude, from Meshy's own docs, price pages and changelog read that day (sources under each section), and from step11-design.md and STACK.md.

**Line one:** nothing has been generated, bought or spent. Every credit figure below is an **estimate** from the pages as read on 5 Dec 2026; Meshy's generate panel shows the real cost before you press Generate, and that number wins. Any spend, and any plan purchase, waits on Stephen's yes.

**Heads-up for the director:** the earlier plan (MESHY-PLAN-DEC.md, quoted in STACK.md and the step 10 brief) prices batch 1 at "6 credits, 21 at most" for a rigged dog with walk and run. At today's prices a textured model alone is 15 credits or more, so that figure no longer fits. Section 3 says what 6 credits can still buy.

---

## 1. What Meshy can and can't do for this game (read 5 Dec 2026)

### Making models
- **Text to 3D and Image to 3D** both exist, in the web app and the API. The newest model is Meshy 7.5 ("latest" since 4 Dec 2026). For game assets the useful one is **Smart Topology (Meshy T2.5)**. It builds a clean **triangle** mesh at the face count you set, **100 to 30,000 faces** (default 15,000). It has no quad output. Meshy T2 does 100 to 15,000. T1 was retired on 30 Nov 2026.
- **Preview vs refine.** The old two-stage flow is "preview" (an untextured mesh) then "refine" (paint it). It is deprecated and stops working on **15 Mar 2027**. The one-call request costs the same as preview plus refine. The web app works the same way: generate the mesh first, then texture it from the toolbar.
- **Polycount and remesh.** Remesh costs **0 credits in the web app**. It offers fixed presets (3K, 10K, 30K, 100K) or Custom (100 to 300,000), and Adaptive (Low to Ultra). On the **Free plan only the 10K preset** is offered. Meshy's own page advises under ~10,000 faces for mobile games, and under 5,000 for casual games, where some detail is lost.
- **Topology.** Triangle keeps more detail per face and suits game engines. Quad (from Remesh, or Meshy 7.1 with remesh on) is easier to edit by hand. Use **triangle**.
- **Low-poly add-on.** Meshy 7.5 can add a separate low-poly model for +10 credits. It has UVs and a normal map but **no colour texture**; it has to be retextured. Not worth it here; Smart Topology is the cheaper path.
- **Textures.** Base colour at 2K by default (4K and 8K cost more), plus optional PBR maps (metallic, roughness, normal). **There is no art-style switch now.** The style goes in the prompt words, for example "stylized" or "cartoon" for cleaner shapes. A negative prompt is mentioned in the web app FAQ ("no background elements"). The v2 API pages don't document `negative_prompt`, `art_style` or a working `symmetry_mode` (the Image to 3D API says symmetry is deprecated and no longer changes the output).
- **Pose.** A-pose or T-pose can be chosen for characters you plan to rig. That is a humanoid setting, and in the web app it needs a paid plan (Free gets a few tries). For the animals, describe the stance in the prompt.
- **Formats.** GLB, FBX, OBJ, USDZ, STL and 3MF; Remesh adds .blend. **GLB is the one for Godot.**

### Rigging and animation
**Can Meshy rig and animate a four-legged dog today? Yes.**
- **Web app.** The rigging page offers three body types: **Humanoid**, **Quadruped Dog** and **Smart Rig (Beta)**. It says "a four-legged character [comes] with a walking animation". The model **does not need textures** to be rigged there. Download is FBX or GLB. The web app price list shows **Rigging 0 credits** and **Animate 0 credits per clip** ("clips beyond the free set need a paid plan").
- **API (since 18 Nov 2026).** `animation_type: "quadruped"` rigs a four-legged animal and returns **both a walking and a running clip**. Each clip comes as a skinned GLB, a skinned FBX and an armature GLB. If a clip can't be made, its URL comes back empty and the task still succeeds. A rig costs **5 credits** and a quadruped costs the same as a biped. A **Rigging Check** (1 credit, added 25 Nov) says beforehand whether a model can be rigged. From 5 Dec a model that can't be rigged fails during the task and is refunded. Other API rules:
  - the API wants a **textured** model
  - the face must point toward +Z
  - at most 380,000 triangles
  - GLB input only
  - the API needs a Pro plan or higher
- **Animation library.** Clips are typed by rig. A quadruped rig takes **only quadruped clips**, grouped by animal. The public library page lists 127 quadruped clips: dog 10, cat 7, horse 26, wolf 16, fox 6, rabbit 10, deer 4, fawn 9, leopard 29, cow 7, sea turtle 3. Only "Dog Eat" was named on the page I read. The full list is a free call (`GET /openapi/v1/animations/library`), or the library page in the web app. API price: 3 credits per action, up to 10 per request. Text to Motion and Video to Motion are **biped only**.
- **Not offered.**
  - custom skeletons
  - facial bones
  - tail physics (the rigging page says to rig those by hand in a DCC tool such as Blender)
  - Smart Rig (Beta) models can't use the animation library and download as GLB only

**The two Meshy pages disagree on the run clip.** The web app guide says a quadruped gets a walk. The API changelog and reference say walk **and** run. Plan for walk-only, and treat a run as a bonus.

### The realistic route for this game
1. **The dog (worth it).** Use the Meshy mesh, then Meshy's Quadruped Dog rig, which gives a walk clip (and a run clip through the API).
   - If no usable run comes back, try a library run on the same rig. A dog run if there is one; wolf and fox clips are the same rig type.
   - If those look wrong, open the rigged GLB in Blender, keep Meshy's skeleton, and key a run loop and a sneak loop by hand (a few hours' work). Then re-export GLB.
   - Ears and tail stay **code-driven secondary motion** as today. Meshy won't give tail physics, and the step 10 feel (lag, bounce, lean into turns, skid) is already code.
2. **The crow.** It is neither biped nor quadruped, so the only option is Smart Rig (Beta): no clips, GLB only. Best route:
   - a Meshy body with folded wings
   - in Blender, cut the wings off at the shoulder as their own meshes on the same material
   - keep today's code that hinges the wing plates and hops it
3. **The mole and the otter.** They might pass a Quadruped Dog rig, the otter more likely than the mole, whose legs barely show. Their step 11 moves (twitch, pop, hump, swim and roll) are simple, so **keep code motion**: squash and stretch, a bend in the shader, the tail as a separate piece.
4. **Keeping code-driven legs on the dog** remains the zero-cost fallback. Swap in the Meshy body only if its walk and run look better than today's legs on the proof sheet.

### Limits that matter
- **Free plan:**
  - 100 credits a month
  - only **10 Meshy 6 Lite model downloads a month**; the pricing page lists no other downloads on Free, so a Smart Topology model may not be downloadable there (check before spending)
  - Pose is limited
  - one task at a time and no free retries
  - outputs are **CC BY 4.0**, so a sold game would need an attribution line
- **Paid plans:**
  - private licence
  - unlimited downloads
  - free retries per task (Pro: 4)
  - API access
- **API files expire** after 3 days on Pro, so download them at once.
- **Retirements:** meshy-7 retires as a generation model on 31 Dec 2026. The `lowpoly` model type is retired.

### Where the docs disagree (and how this doc handles it)
| Item | Page A | Page B | Used here |
|---|---|---|---|
| Smart Topology, untextured | 5 (API price list; help centre "Model stage T2.5") | 15 per generation (web app price list) | 5 low / 15 high |
| Smart Topology, textured | 15 (API price list; help centre "with texture") | 15 + 10 texture add-on = 25 (web app price list, if the add-on applies) | 15 low / 25 high |
| Quadruped clips from rigging | walk only (web app rigging guide) | walk and run (API rigging, changelog 18 Nov) | plan walk-only |
| Texture needed to rig | no (web app rigging guide) | yes, "untextured meshes" not suitable (API rigging) | web app for untextured |

### Sources (all read 5 Dec 2026)
- API pricing: https://docs.meshy.ai/api/pricing
- Web app pricing and credits: https://docs.meshy.ai/webapp/pricing
- Help centre, credit cost per task: https://help.meshy.ai/en/articles/10000507-how-many-credits-does-each-generation-task-cost
- Plans page: https://meshy.ai/pricing
- Text to 3D API: https://docs.meshy.ai/api/text-to-3d
- Image to 3D API: https://docs.meshy.ai/api/image-to-3d
- Web app Text to 3D: https://docs.meshy.ai/en/webapp/text-to-3d
- Web app Remesh: https://docs.meshy.ai/en/webapp/guides/3d-model/remesh
- Remesh API: https://docs.meshy.ai/api/remesh
- Web app Rigging: https://docs.meshy.ai/en/webapp/guides/3d-model/rigging
- Rigging API: https://docs.meshy.ai/api/rigging
- Animation API: https://docs.meshy.ai/api/animation
- Animation library reference: https://docs.meshy.ai/api/animation-library
- Animation library (public page, clip counts): https://www.meshy.ai/animation-library
- Web app Animate: https://docs.meshy.ai/en/webapp/guides/animate
- API changelog: https://docs.meshy.ai/api/changelog

---

## 2. Ready-to-paste prompts

### Settings for every item (web app, Text to 3D)
- **Model:** Smart Topology, **Meshy T2.5**, topology **Triangle**.
- **Target polycount:** the number given per item, if the panel shows a target. If it doesn't, generate and then **Remesh** (0 credits) with Custom set to that number. On Free only 10K is offered; then decimate in Blender instead (a Blender touch-up).
- **Texture:** characters on, at 2K (the smallest offered; shrunk on import, see section 4). **PBR off.** Props marked "untextured" stay untextured and are coloured in Godot.
- **Pose:** off for every animal (A-pose and T-pose are for humanoids). The stance is in the prompt.
- **Symmetry:** "Auto" if the panel shows it, **Off for the crow** (its white feather is on one wing only). The API says symmetry is deprecated, so the prompt words carry it.
- **Art style:** in the words. Every prompt ends with the shared style line below.
- **Number of generations:** 1. Use a paid plan's free retries for re-rolls; never batch-generate.
- **Negative prompt:** paste it if the panel has the box. If not, leave it out; don't append "no ..." to the main prompt.
- **Before pressing Generate:** read the cost on the panel. If it is above the "high" figure in section 3, stop.

**Shared style line** (already inside each prompt): *stylized storybook game asset, hand-painted look, soft chalky colours, simple chunky readable shapes, even flat lighting with no baked shadows or highlights.*

**Shared negative prompt** (add the item's own words after it): `photorealistic, realistic fur strands, glossy plastic, baked shadows, harsh specular highlights, text, logo, watermark, ground plane, base, pedestal, background objects, multiple objects, floating fragments, extra limbs`

### 2.1 The dog (hero), 4,000 triangles
```
A small scruffy terrier-type mixed-breed family dog, not any specific breed. Compact body, short sturdy legs, wiry shaggy coat in warm biscuit and oatmeal browns with a lighter cream chest and muzzle, one darker brown patch over one ear, bushy eyebrows and a little scruffy beard, black button nose, bright dark eyes, soft folded ears, short upright tail. Standing square on all four legs, legs straight and slightly apart, a clear gap between the legs and under the belly, head level looking straight ahead, mouth closed, tail straight out behind. Stylized storybook game asset, hand-painted look, soft chalky colours, simple chunky readable shapes, even flat lighting with no baked shadows or highlights.
```
- **Negative (add to shared):** `sitting, lying down, running, jumping, open mouth, tongue out, dangling collar tags, clothes, legs fused together, tail curled over back`
- **Settings:** T2.5, triangle, **4,000**, texture on, PBR off, pose off, symmetry Auto. The ear patch is in the texture, so a symmetric mesh is fine.
- **Then:** Rig, choose **Quadruped Dog**. Download the **GLB** with the walk clip, and the run clip if offered. Before spending anything on clips, look in the library for dog clips (idle, sit, lie, shake, dig, bark).
- **If matching the first painted dog matters more,** change only the colour words to match it. Or use Image to 3D with a front-three-quarter render of that dog on a plain background as the reference (same price band).
- **API version** (for the box later; needs Pro):
  - Text to 3D, one call: `{"prompt": "<above>", "ai_model": "meshy-t2.5", "target_polycount": 4000, "should_texture": true, "texture_model": "meshy-7", "enable_pbr": false, "target_formats": ["glb"]}`
  - Then rigging: `{"input_task_id": "<id>", "animation_type": "quadruped"}`
  - Run the 1-credit Rigging Check first.

### 2.2 The crow, 1,200 triangles
```
A small jackdaw-sized crow standing on the ground. Plump teardrop body, glossy blue-black feathers, a short stout black wedge beak, round dark bead eyes with a bright white glint, a fan-shaped tail. Wings folded neatly along the body; on its left wing one single pure white feather stands out clearly against the black. Short dark legs, feet flat on the ground, standing upright, head turned straight forward. Stylized storybook game asset, hand-painted look, soft chalky colours, simple chunky readable shapes, even flat lighting with no baked shadows or highlights.
```
- **Negative (add to shared):** `wings spread, flying, perch, branch, open beak, ragged feathers, many white feathers, white patches`
- **Settings:** T2.5, triangle, **1,200**, texture on, PBR off, pose off, **symmetry Off**.
- **Then:** no Meshy rig (Smart Rig gives no clips). In Blender, split each wing at the shoulder into its own mesh on the same material. Code keeps the hop, the head tilt and the wing flick.

### 2.3 The mole, 1,000 triangles
```
A plump little velvet mole. Rounded squashed body covered in short soft charcoal-grey velvet fur, no visible eyes, a bright pink star-shaped nose with small fleshy points, two big pink spade-shaped front hands turned outwards with broad blunt claws, tiny pink back feet, a short thin pink tail. Low to the ground on all fours, head forward, front hands spread out to the sides with a clear gap from the body. Stylized storybook game asset, hand-painted look, soft chalky colours, simple chunky readable shapes, even flat lighting with no baked shadows or highlights.
```
- **Negative (add to shared):** `eyes, long legs, standing upright, mouse, rat, shrew, long whiskers, dirt mound`
- **Settings:** T2.5, triangle, **1,000**, texture on, PBR off, pose off, symmetry Auto.
- **Then:** no rig. Code moves it as today (squash, nose twitch, pop).

### 2.4 The otter, 1,500 triangles
```
A sleek river otter. Long smooth body in warm chocolate brown, a pale cream chin and throat, small round ears, round dark bead eyes, a broad rounded muzzle with a dark nose, short webbed feet, and a long thick tail that becomes flat and wide toward the tip. Standing on all four legs with the body long and level, head forward, tail straight out behind, a clear gap under the belly. Stylized storybook game asset, hand-painted look, soft chalky colours, simple chunky readable shapes, even flat lighting with no baked shadows or highlights.
```
- **Negative (add to shared):** `long whiskers, swimming, lying on back, wet spiky fur, fish, water, rocks`
- **Settings:** T2.5, triangle, **1,500**, texture on, PBR off, pose off, symmetry Auto.
- **Whiskers:** they stay code lines, as in the design. Meshy whiskers become spiky geometry.
- **Then:** keep code motion (hump, roll, swim). Try a Quadruped Dog rig only if code swimming looks poor (0 credits in the web app).

### 2.5 The tin bath, 400 triangles (untextured)
```
An old galvanised tin bath tub, oval, with a rolled rim and a folded metal handle at each end, gently dented, empty with a clear open hollow inside, plain smooth inner surface. Stylized storybook game asset, hand-painted look, soft chalky colours, simple chunky readable shapes, even flat lighting with no baked shadows or highlights.
```
- **Negative (add to shared):** `water inside, lid, legs, clawfoot bathtub, taps, toys inside`
- **Settings:** T2.5, triangle, **400**, **texture off** (coloured in Godot: dull zinc grey, a rust tint at the seams by vertex colour or shader). Pose off, symmetry Auto.

### 2.6 The lost ball set, 8 balls in one sheet, 1,200 triangles total
```
Eight different old lost toy balls set out in two neat rows of four on a flat plain board, well spaced so no two touch: a faded green tennis ball, a red leather cricket ball with a raised white seam, a black and white patched football, a small striped beach ball, a blue rubber bouncy ball, a chewed yellow squeaky ball, a scuffed orange basketball, a brown rugby ball. Stylized storybook game asset, hand-painted look, soft chalky colours, simple chunky readable shapes, even flat lighting with no baked shadows or highlights.
```
- **Negative (add to shared):** `balls touching, balls stacked, net, bag, box, extra balls`
- **Settings:** T2.5, triangle, **1,200** for the sheet (about 150 each), texture on, PBR off, symmetry Off.
- **Then:** in Blender, delete the board and separate the 8 balls into 8 meshes on **one shared material** (a Blender touch-up).
- **Warning from Meshy's own tips:** "describe one subject per prompt to prevent floating fragments". A sheet of 8 may fuse or drop balls.
- **Cheaper and safer, and recommended:** build the 7 round balls in code as one low sphere (~80 triangles) drawn as a MultiMesh. Paint them by a ball shader (stripes, seams, patches) for 0 credits, or from a 4 by 2 painted atlas. Only the rugby ball needs a mesh of its own, and a code ellipsoid covers that too.

### 2.7 The coal hatch lid, 250 triangles (untextured)
```
A round cast-iron coal hole cover lid, about thirty centimetres across, slightly domed, a thick rim, a raised pattern of concentric rings and small round studs around a centre boss, worn smooth, plain flat underside. Stylized storybook game asset, hand-painted look, soft chalky colours, simple chunky readable shapes, even flat lighting with no baked shadows or highlights.
```
- **Negative (add to shared):** `lettering, writing, manhole frame, pavement, square cover, grate holes`
- **Settings:** T2.5, triangle, **250**, **texture off** (dark iron grey, rust brown at the rim in Godot), symmetry Auto.
- **Two uses:** the same mesh lies in the back lane and sits on the dog's head as the hat. A plain underside keeps the hat clean.

### 2.8 The water butt, 500 triangles (untextured)
```
An old garden water butt made from a squat wooden barrel with two dark iron hoops, a round painted green wooden lid, a small brass tap near the bottom, standing on two stacked bricks. Stylized storybook game asset, hand-painted look, soft chalky colours, simple chunky readable shapes, even flat lighting with no baked shadows or highlights.
```
- **Negative (add to shared):** `drainpipe, hose, plastic, water spilling, plants, wall`
- **Settings:** T2.5, triangle, **500**, texture off (wood, iron and green by surface or vertex colour in Godot). If the plank and hoop detail matters, generate it with texture on instead (+10).
- **The downpipe** stays code, so it lines up with the house wall.

### 2.9 The jam jar shelf, 900 triangles
```
A short rustic wooden cellar shelf, two plain planks on simple iron brackets, holding a neat row of ten homemade jam jars, jars filled to the top with deep red, purple and orange jam, gingham cloth tops tied with string, small blank paper labels. Stylized storybook game asset, hand-painted look, soft chalky colours, simple chunky readable shapes, even flat lighting with no baked shadows or highlights.
```
- **Negative (add to shared):** `empty jars, see-through glass, writing on labels, broken glass, fallen jar, wall, cobwebs`
- **Settings:** T2.5, triangle, **900**, texture on (the jam colours are the point), PBR off, symmetry Off.
- **The fallen jar** on the floor is code: a cylinder plus a jam puddle decal, so it can be knocked or rolled. Glass stays opaque, because Meshy textures have no transparency.

### Triangle sum: the street with everything present
Worst case: every item in one street view. The dog, crow, mole at its hill, otter on the bank, tin bath, all 8 balls, the coal hatch, the water butt, and the jam shelf counted even though it lives below.

| Item | Target triangles |
|---|---|
| Dog | 4,000 |
| Crow | 1,200 |
| Mole | 1,000 |
| Otter | 1,500 |
| Tin bath | 400 |
| 8 balls (sheet) | 1,200 |
| Coal hatch lid | 250 |
| Water butt | 500 |
| Jam jar shelf | 900 |
| **All Meshy items** | **10,950** |
| Rest of the street (set, people, cat, lamps, brook in the yard, molehills, daisies) | **at most 49,050** |
| **Total** | **60,000** |

The step 10 budget table (brief 108) is on the box, not here, so the lane must check that the rest of the street fits in 49,050. If it doesn't:
- the squirrel's removal pays first (the design's own rule)
- then the balls go to code spheres (1,200 down to about 640)
- then the dog drops to 3,000

Below views are far under budget with these sizes (see ASSET-LIST.md).

---

## 3. Credits (all estimates, read 5 Dec 2026)
"Low" uses the API price list and the help-centre article. "High" uses the web app price list, reading its +10 texture add-on as applying to Smart Topology. **The panel's own number is the true one.**

| Item | Route | Low | High |
|---|---|---|---|
| Dog | T2.5 textured | 15 | 25 |
| Dog rig + walk | web app Quadruped Dog | 0 | 0 |
| Dog rig + walk + run | API (Pro) | 5 (+1 Rigging Check) | 6 |
| Extra dog clips | web app free set / API | 0 / 3 per clip | 0 / 3 per clip |
| Crow | T2.5 textured | 15 | 25 |
| Mole | T2.5 textured | 15 | 25 |
| Otter | T2.5 textured | 15 | 25 |
| Tin bath | T2.5 untextured | 5 | 15 |
| 8 balls, Meshy sheet | T2.5 textured | 15 | 25 |
| 8 balls, code + shader (recommended) | none | 0 | 0 |
| Coal hatch lid | T2.5 untextured | 5 | 15 |
| Water butt | T2.5 untextured | 5 | 15 |
| Jam jar shelf | T2.5 textured | 15 | 25 |
| Remesh to the target counts | web app | 0 | 0 |
| **Whole batch (balls in code, rig in web app)** | | **90** | **170** |
| Whole batch with the Meshy ball sheet | | 105 | 195 |

Re-rolls: Free has no free retries. Pro gives 4 free retries per task, so on Pro the re-rolls are free. On Free, add one paid re-roll for the dog and the crow (+30 to +50).

### Batch 1 at 6 credits or less: possible only in a narrow form, said plainly
- **A rigged, textured dog cannot be had for 6 credits.** The texture alone is 10, and a textured Smart Topology model is 15 or more.
- **What fits:**
  - **(a) 0 credits.** Rig the **existing painted dog** (already in Stephen's Meshy account) in the web app as **Quadruped Dog**. It comes with a walk, and Rigging costs 0 on the web app list. This works only if that dog stands square with clear gaps between its legs; otherwise the rig fails.
  - **(b) 5 credits, only if the panel shows 5.** The dog as an **untextured** T2.5 mesh at 4,000 triangles from prompt 2.1, then the web app rig and walk at 0. It comes in grey, so it is coloured in Godot: one material, the coat patches by a code gradient or by vertex paint in Blender. It looks closer to today's shape-built cast than to the painted dog.
- **Recommended batch 1: (a) then (b), at 5 credits at most.** If the panel shows 15 for (b), batch 1 is (a) alone, at 0 credits.
- **On the Free plan,** (b) may not be downloadable (Free lists only Meshy 6 Lite downloads), so check before generating.
- **Expected output:** a walk only from the web app. Run and sneak come from a library clip or Blender, or stay code (section 4).

### What to buy next (each needs Stephen's yes)
1. **Batch 2: the crow and the otter,** textured, 30 to 50 credits. These are the two the stack notes say look poor as shapes, in flight and swimming.
2. **Batch 3: the textured dog** if (b) looks too plain (15 to 25), then the mole, the jam shelf and the three untextured props (45 to 95).
3. **Plan.**
   - Free gives 100 credits a month, enough for batch 2 on the low reading. But it allows only 10 Meshy 6 Lite downloads a month, has no free retries, and its CC BY licence needs a credit line in the game.
   - **A Pro month** is listed at $20, with the first month shown at $10. It gives 1,000 credits, a private licence, unlimited downloads, 4 free retries per task, and API access for the build box. That covers every batch here with room to spare.
   - This is Stephen's money and his call. Nothing here buys it.

---

## 4. Import notes for Godot 4 web (Compatibility renderer, WebGL2)
These come from general Godot 4 practice, not from a page read today. Check each on the box against the real Godot version.

- **Format.** GLB only, uncompressed (no Draco or meshopt compression). Keep raw Meshy files in /tmp/biscuit-art/raw/. Commit only the processed GLB and textures into a folder no lane owns, suggested `game/art/step11/`.
- **Decimation targets.** Set the counts in Meshy (Smart Topology target, or Remesh at 0 credits), not in Godot.

  | Item | Triangles |
  |---|---|
  | Dog | 4,000 |
  | Crow | 1,200 |
  | Mole | 1,000 |
  | Otter | 1,500 |
  | Tin bath | 400 |
  | Balls | 150 each (or code, 80) |
  | Coal hatch lid | 250 |
  | Water butt | 500 |
  | Jam jar shelf | 900 |

  If an import comes in over target, decimate in Blender (Decimate modifier, Collapse) before export. Godot's auto-LOD on import can stay on, but **count the budget at LOD 0**; don't rely on LOD in Compatibility until it is measured.
- **Texture size.** Meshy gives 2K at the smallest.
  - Dog: **1024**, the only 1024 in the set (she fills the bottom of the screen)
  - Crow, mole, otter, jam shelf and the ball atlas: **512**
  - Untextured props: none
  - How: extract the textures from the GLB in the import dialog and set the texture importer's size limit, or shrink in Blender before export.
  - For phones, turn on the ETC2/ASTC VRAM import in Project Settings (Rendering > Textures > VRAM Compression). Without it, mobile browsers fall back to uncompressed textures. That costs download size, so compare against Lossy (WebP) on the box.
- **One material per character, one draw each.**
  - Each GLB should hold one mesh with one surface and one material, which is one draw call. The crow drops from 2 draws as code to 1, because its white feather is in the texture.
  - Use the game's own look shaders (game/look/ grade and lamp) with the Meshy base colour as the albedo. PBR stays off: roughness 1, metallic 0, no normal map, so the lamplit night reads the same on everything.
  - Shadows: each shadow-casting mesh draws again in the shadow pass. Turn cast shadows off on the small props and balls; keep them on the dog and the friends only if the frame budget holds.
  - Balls in code: one MultiMesh, one draw for all 7 round ones. As the Meshy sheet: up to 8 draws sharing one material, though usually only 1 or 2 are in view.
- **Facing and scale.** Meshy faces +Z and Godot's forward is -Z. Rotate 180 degrees on the root node of an inherited scene, never in the mesh. Scale on the root node to the step 10 dog's size. Collision stays simple code shapes; never use a trimesh from a Meshy mesh.
- **Clips: Meshy's walk and run mapped to the game's trot, run and sneak.**
  - Import the walk and run as looping clips (loop mode linear), root motion off, 30 fps. Speed comes from the DOG lane's code as today.
  - Drive them through one AnimationTree with a **BlendSpace1D on ground speed**: idle at 0, sneak, trot, run. Use the DOG lane's existing speed constants as the blend points.
  - **Trot** is the **walk** clip, with its speed scaled so the feet don't slide. The scale is ground speed divided by the clip's stride speed; measure the stride once in Blender from the paw bone's travel per loop.
  - **Run** is the **run** clip (API). If none came back, use a library dog, wolf or fox run on the same quadruped rig, or a Blender-keyed run of about 0.45 s.
  - **Sneak** is the **walk** clip at about 0.55 speed, plus a code crouch: lower the hips and chest bones about 15%, head and ears down. Use bone pose overrides in code, so no new clip is needed. Keep the step 10 Sneak toggle as the switch.
  - **Stays code, as now:** anticipation on start, lean into turns (root roll), skid on hard stops, ear and tail lag and bounce, paw dust, the sheepish Sit for "Tut tut" (unless a library dog sit fits), lying nose to nose with the mole, wearing the hat (the lid parented to the head bone, or the head node in the code dog), and the otter-bank slide.
  - **Gate:** swap the Meshy dog in only if its trot and run look better than today's code legs on the 844 by 390 proof sheet. Otherwise keep the code legs and log why.
