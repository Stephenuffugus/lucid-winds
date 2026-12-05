# 05 — The Astra route: turning AI-made 2D art into animated assets for Biscuit Bandit

Research for the Biscuit Bandit animation playbook. Written 5 Dec 2026. Every web page cited below was read on 5 Dec 2026 unless a different date is given. "Unverified" means I could not confirm it from a primary source.

---

## The short answer (plain English, for Stephen)

Yes, "Astra makes the art, a builder puts it together" is a good route, but not in the way it first sounds. Astra is very good at four jobs and bad at one.

- **Good:** painting the *look* (style frames that every builder can match), painting *textures* that wrap the shapes the game already has (fur, brick, cobbles, chalk), painting *flat things that really are flat* in the world (bunting, washing, posters, leaves, smoke puffs, dust and splash), and painting *front/side/back turnarounds* that a 3D tool such as Meshy turns into a model.
- **Bad:** drawing the same dog in 16 different poses so that it plays as a smooth animation. It still swaps left and right legs, drifts in proportion and wobbles in colour from frame to frame. Animation should come from *code moving parts* (or from rigged 3D), not from Astra drawing every frame.

The quickest, cheapest lift for "everything looks still" is: Astra paints textures and colour ramps for the code-built characters and world, Astra paints the flat world dressing that sways and drifts, and the builder makes all of it move in code. The hero dog stays 3D, because the camera sits behind her and a flat dog seen from behind falls apart.

---

## 1. Consistency first: getting Astra to draw the same character every time

### What Astra is today

- ChatGPT's image tool is now **Images 2.6** (4 Nov 2026, all plans): faster, makes short GIF loops (OpenAI's examples are a 6-frame 3 × 2 sheet), and aims to keep "characters, products and brand details" consistent through edits ([OpenAI, Introducing Images 2.6](https://openai.com/ja-JP/index/introducing-images-2-6/), dated 4 Nov 2026).
- ChatGPT can now **keep saved reference images** "of yourself, pets, and characters ready to reuse" ([TestingCatalog, 5 Nov 2026](https://testingcatalog.com/openai-launches-images-2-6-with-gifs-and-image-reference)). This is the single most useful feature for Biscuit Bandit: save the approved dog sheet once and attach it to every request.
- In the API the models are **GPT-Image-2.6 Flare** (fast) and **GPT-Image-2.6 Sunburst** (detail, precise edits); both support transparent backgrounds via `background: "transparent"` with PNG or WebP output; custom sizes must be multiples of 16 with aspect ratios from 1:3 to 3:1 ([OpenAI image prompting guide](https://developers.openai.com/api/docs/guides/image-prompting)).

### What OpenAI's own guide says helps consistency

The [GPT Image 2.6 guide](https://developers.openai.com/api/docs/guides/image-prompting) and the [gpt-image-1.5 cookbook](https://developers.openai.com/cookbook/examples/multimodal/image-gen-1.5-prompting_guide) say: number each input image and give it a job ("subject, style, clothing, or background"); change one thing per edit and "repeat the details to preserve"; list what must not change; "A drawn checkerboard is not transparency"; and "Favor simplicity over detail so it reads clearly at small and large sizes".

### What it still does badly (and the work-around for each)

Reports from people making game sprites with these models (OpenAI developer forum thread ["Developing sprite sheets with gpt-image-2"](https://community.openai.com/t/developing-sprite-sheets-with-gpt-image-2/1379831), posts 26–27 Apr 2026; anecdotal):

| Problem | What happens | Work-around |
|---|---|---|
| **Left/right swaps** | Reads "left" as screen-left; swaps legs ("the hardest problem"); vision checks miss it. | Draw **one** side view and mirror it in code. Say "the leg nearest the viewer". Use parts sheets so the builder places legs. |
| **Whole sheets in one pass** | Missing frames, repeated poses. | One frame per request, or a small grid (3 × 2) for one idea; another user found a 6 × 4 grid stayed consistent but small faces got blotchy. |
| **Detail ignored in favour of overall look** | The model keeps the vibe and drops the specific pose instruction. | Re-roll 2–3 times rather than arguing with it ("rerunning is faster than asking for fixes"). |
| **Proportion drift** | Head grows, legs shorten across a set. | Always attach the master sheet; state proportions as numbers ("head is one third of body length"); add a ground line and ask for "same scale, feet on the same baseline". |
| **Long chats forget** | Reference and task state lost in long projects ([forum thread](https://community.openai.com/t/image-generation-loses-reference-and-task-state-in-long-multi-image-projects/1403820), title only read). | **Fresh chat per sheet**, master reference attached. |
| **Transparency in ChatGPT** | Mixed reports: real alpha or a painted checkerboard ([forum, to 21 Jul 2026](https://community.openai.com/t/having-trouble-getting-transparent-backgrounds-in-chatgpt-images/1380143/102)). | Ask for **solid magenta (#FF00FF)**; the builder keys it out and erodes alpha 1–2 px to kill the fringe. |
| **Paws/hands** | Extra toes (general known weakness; not measured in these sources). | Design it out: "rounded mitten paws, no toes, no claws". |

A September 2026 write-up claims GPT Image 2.5 can make a full 4 × 4 sheet (idle, walk, attack) from one reference in one pass, but even its author says every sheet still needs checking for frame count, transparency, cell edges, foot baseline, pivot, limb continuity and the loop join ([Indie Hackers, 11 Sep 2026](https://www.indiehackers.com/post/gpt-image-2-5-a-full-sprite-sheet-from-one-reference-110562d19f)). Treat any "one-shot sprite sheet" claim as "a good first draft".

### The house rules for every Astra request

1. **One master image.** Make the dog turnaround first (template A), save it as a ChatGPT reference image, and attach it to every later request as "Image 1: the character. Match exactly."
2. **One fixed palette** in every prompt (below). Hex codes pull colours close, not exact; the builder can snap them afterwards.
3. **Flat, shadowless light** for anything the engine will light. Painted shadows fight the game's lights (Meshy also strips baked lighting by default, `remove_lighting: true`, [Meshy API](https://docs.meshy.ai/api/multi-image-to-3d.md)).
4. **Orthographic view, solid magenta background, no text, wide gaps between pieces**, so the builder can cut pieces apart automatically.

**The Biscuit Bandit palette (proposal; Stephen should adjust).** Warm brick #B5523B, soot brick #7A3A2E, cream plaster #F2E3C6, biscuit tan #C98A4B, lamplight amber #F5B04A, chalk white #F4EFE6, slate-blue night #2E3A59, moss #6E8B4E, cobble grey #8C8478, ink outline #2B2220. Dog coat colours go in the `[COAT]` slot below.

### Ready-to-use prompt templates

Replace anything in `[BRACKETS]`. Paste the palette line where it says `[PALETTE]`.

**A. Dog character turnaround (the master sheet)**
```
Character model sheet of a small scruffy dog called Biscuit, the hero of a cozy, slightly surreal storybook game set in an English brick-and-cobble neighbourhood. [COAT: e.g. wiry tan coat with a cream chest and one dark ear]. Big expressive eyes, short legs, long floppy ears, a bushy tail that curls up. Proportions: the head is one third of the body length, legs are short and chunky, paws are simple rounded mittens with no toes or claws.
Show exactly three views side by side, same scale, all standing on one shared ground line: 1) front view facing the viewer, 2) side view facing to the right of the image, 3) back view facing away. Neutral standing pose, mouth closed, tail relaxed.
Flat orthographic view, no perspective. Flat even lighting, no cast shadows, no highlights, no rim light. Clean shapes with a soft painted texture and a thin dark brown outline. Warm, readable at small size on a phone.
Colours: [PALETTE].
Solid flat magenta (#FF00FF) background. No text, no labels, no grid, no ground shadow. Wide gaps between the three views.
```

**B. Turnaround for an animal friend (cat, crow, mole, otter):** start with "Image 1 is the hero dog from this game; match its art style, outline weight, painted texture, palette and level of detail exactly, but do NOT draw the dog." Then use template A from "Character model sheet of..." with the friend's description and proportions (e.g. "a round, sleepy black-and-white cat like a retired gentleman, tiny knitted scarf, head 40% of height, mitten paws") in place of the dog's.

**C. Parts sheet for cutout rigging**
```
Image 1 is the character. Match it exactly: same design, colours, outline and painted texture.
Draw the character's side view (facing right) taken apart into separate pieces, like a paper puppet kit, laid out on a grid with wide empty gaps so no pieces touch or overlap:
- head (no ears), with eyes open and mouth closed
- the same head with eyes closed (for blinking)
- the same head with mouth open in a happy pant
- near ear, far ear
- body/torso (no legs, no tail)
- near front leg, far front leg, near back leg, far back leg (each leg is one piece from the shoulder or hip down to the paw)
- tail
Each piece has extra rounded overlap at the joint end (the top of each leg, the base of the tail, the root of each ear) so it can tuck behind the body when rotated. Far-side pieces are slightly darker than near-side pieces.
All pieces at exactly the same scale as they would be on the assembled character. Flat orthographic view, flat even lighting, no cast shadows. Solid magenta (#FF00FF) background, no text, no labels, no outlines around the grid.
Colours: [PALETTE].
```

**D. Hand-painted fur texture (to wrap a 3D shape)**
```
Seamless tileable texture, square, of hand-painted stylised dog fur in [COAT colour], painted with soft directional brush strokes flowing in one direction (top to bottom), gentle variation in tone, a few lighter tufts, like a cozy painted storybook game texture. Flat even lighting, no shading from any light direction, no shadows, no highlights, no gradient across the image. The left edge must continue into the right edge and the top into the bottom with no visible seam. Fill the whole square, no border, no object, no text.
Colours: [PALETTE].
```

**E. World material sheet (brick, cobbles, plaster, chalk)**
```
Four seamless tileable hand-painted textures in a 2 by 2 grid, each square the same size, for a cozy painted storybook game set in an old English street:
top-left: warm red brick wall in a running bond, soft chunky brush strokes, slightly irregular bricks, cream mortar;
top-right: rounded cobblestones, worn and friendly, mossy gaps;
bottom-left: cream plaster with faint cracks and patches;
bottom-right: dark slate paving with faint chalk scribbles.
Each tile is flat, front-on, evenly lit, with no shadows from any light direction and no vignette. Every tile repeats seamlessly on all four edges. Thin straight gaps between the four tiles, no text.
Colours: [PALETTE].
```

**F. Colour ramp and matcap sheet (for the builder's shaders)**
```
A single wide horizontal strip divided into six equal rectangles, each a smooth left-to-right gradient for cel shading a warm storybook game at night:
1) dog fur: deep shadow [darker COAT] to lit [COAT] to warm lamplit highlight #F5B04A
2) brick: #7A3A2E to #B5523B to #E08A5E
3) plaster: #8E7F72 to #F2E3C6 to #FFF4DC
4) foliage: #2F4A2C to #6E8B4E to #B7C97A
5) night sky: #1C2340 to #2E3A59 to #5C6A96
6) skin/old lady: [shadow] to [mid] to [highlight]
Below the strip, six painted spheres on a plain mid-grey background, each sphere lit like soft painted clay from the upper left with a warm amber key light and a cool blue fill from the right, one sphere per material above, no outlines, no text.
```
(The builder crops the strip into 1-pixel-tall ramp textures and the spheres into matcap textures. See section 5.)

**G. Sprite pose sheet (small loops and one-off moments only)**
```
Image 1 is the character. Match its design, proportions, palette and outline exactly. Keep the head the same size in every frame.
Six frames in a 3 by 2 grid, equal-sized cells, the character the same size in every cell and standing on the same baseline, side view facing right, showing one short looping action: [ACTION, e.g. "tail wag while sitting: tail swings from low-left to high-right and back"]. Only the [tail] moves; everything else is identical in every frame.
Flat orthographic view, flat even lighting, no shadows. Solid magenta (#FF00FF) background, no text, no numbers, no cell borders.
```
Use this for small, contained loops (a wag, a sniff, the crow's head bob, a lamp flame) where only one part moves. Do not use it for walk or run cycles.

**H. World style frame (the "this is what it should look like" picture)**
```
A single wide game screenshot-style painting, 16:9 landscape held on a phone, of a cozy English neighbourhood corner at dusk turning to night: red brick terraced houses, cobbled lane, a chalk hopscotch on the pavement, bunting and washing strung between windows, a glowing iron street lamp, chimney smoke, a distant train on a bridge. In the foreground, Image 1's small dog trots toward a doorstep where an old lady's packed lunch sits on a chair. Third-person camera slightly above and behind the dog.
Style: warm, soft painted storybook look built from simple chunky shapes, slightly surreal (a lamp post leans a little too far, a chimney curls like a question mark, a nod to Dalí), clear silhouettes, big readable shapes, not cluttered. Warm amber lamplight against slate-blue shadows.
Colours: [PALETTE]. No text, no UI.
```

**I. Flat world-dressing sheet (things that are really flat)**
```
A sprite sheet of separate flat game props for a cozy English street, each piece flat-on to the viewer and laid out with wide gaps on a solid magenta (#FF00FF) background: a string of six triangular bunting flags in different warm colours; a washing line with a shirt, a sock, a tea towel and a pair of long johns; three autumn leaves; four soft cartoon smoke puffs of increasing size; three small dust puffs; three water splash shapes; a lace curtain; a chalk drawing of a dog. Hand-painted, flat even lighting, no shadows, thin dark brown outline. Colours: [PALETTE]. No text.
```

---

## 2. Image to 3D: turning Astra turnarounds into models

Each takes one or more images and returns a textured mesh. Whether it animates well depends on topology, hence the quad and rigging columns. I found no independent quality test for stylised animals in these sources.

| Tool | Current model (date) | Multi-view input | Topology and size control | Rigging after | Cost (as listed) |
|---|---|---|---|---|---|
| **Meshy** | Meshy 7.1 (workspace 10 Sep 2026, API 18 Sep 2026) ([Cinevva timeline, updated 21 Nov 2026](https://app.cinevva.com/guides/ai-3d-model-generation-timeline-2026)) | 1–4 images; with 7.1 the **first image must be the front view** ([Meshy multi-image API](https://docs.meshy.ai/api/multi-image-to-3d.md)) | `topology: triangle` or `quad`; `target_polycount` 100–300,000 (default 30,000); `pose_mode` a-pose/t-pose; `image_enhancement: false` keeps the input look; `remove_lighting` default on | Auto-rig 5 credits, animation 3 credits per action (API price list); quadruped rigging and matching animations added to the API 18 Nov 2026 | Image-to-3D textured: 30 credits (7.1), 15 credits (6-lite); remesh 5 credits ([Meshy API pricing](https://docs.meshy.ai/en/api/pricing)). Pro plan $20/mo for 1,000 credits per a reseller comparison ([3D AI Studio, checked 1 Nov 2026](https://www.3daistudio.com/3d-generator-ai-comparison-alternatives-guide/ai-3d-generator-pricing-compared)). Free-tier output is CC BY 4.0 (attribution required) per the same page. |
| **Tripo** | P2.0 (21 Sep 2026), "native quad" meshes | Multi-view on paid plans | Triangles 500–50,000; quads 500–25,000; up to four variants with different face counts per run ([Digital Production, 29 Sep 2026](https://digitalproduction.com/2026/09/29/tripo-p2-0-put-quad-mesh-generation-to-the-test/)) | Claims quads go straight to rigging; reviewer calls this "a large promise" and warns GLB export may triangulate (use FBX to keep quads) | Pro $20/mo billed yearly, 3,000 credits; free-plan models are public and non-commercial ([3D AI Studio](https://www.3daistudio.com/3d-generator-ai-comparison-alternatives-guide/ai-3d-generator-pricing-compared)) |
| **Rodin (Hyper3D)** | Gen-2.5 (26 May 2026); prompt-editable rigging (3 Nov 2026) ([Cinevva](https://app.cinevva.com/guides/ai-3d-model-generation-timeline-2026)) | Up to 5 input images (Gen-2) | Quad (default) presets: 50k / 18k / 8k / 4k faces; custom 1,000–200,000; "Raw" triangle mode ([Runware Rodin Gen-2 guide](https://runware.ai/docs/models/hyper3d-rodin-gen-2/guides/topology-and-polygon-budget)) | Rigging feature in their app | Creator $30/mo; API needs the $120/mo Business plan (per [3D AI Studio](https://www.3daistudio.com/3d-generator-ai-comparison-alternatives-guide/ai-3d-generator-pricing-compared); unverified against Hyper3D's own page) |
| **Hunyuan3D (Tencent)** | Cloud API (HY-3D 3.1 replaced legacy endpoints in Oct 2026; open-weights status of 3.x unclear) | Yes (cloud) | Not checked | Not checked | ~$15 per 1,000 credits, ~25 credits per textured model ([3D AI Studio](https://www.3daistudio.com/3d-generator-ai-comparison-alternatives-guide/ai-3d-generator-pricing-compared)). The open Hunyuan3D-2 licence **excludes the EU, UK and South Korea** and needs Tencent's permission above 1M monthly users ([licence](https://huggingface.co/tencent/Hunyuan3D-2/blob/main/LICENSE)). For an English-set game likely to have UK players, avoid the open-weights route. |
| **TRELLIS.2 (Microsoft)** | 4B model, MIT licence | Single image (Pixal3D, a TRELLIS.2-based MIT model from Tencent ARC, adds multi-view) | Very dense output (export example decimates to 1,000,000 faces); may have small holes ([model card](https://huggingface.co/microsoft/TRELLIS.2-4B/blob/main/README.md)) | None | Free but needs a 24 GB+ NVIDIA GPU on Linux; not practical from a phone or a Codespace |

**What this means for Biscuit Bandit**

- Against the 60,000-triangle view budget, aim for a **hero dog at 3,000–6,000 triangles** and friends at **1,500–3,000**, set at generation time (there is no Blender to decimate later). Use **quad topology** for anything rigged.
- **Feed the turnaround (template A) as multi-view input**: front first for Meshy 7.1. Turn `image_enhancement` off so Meshy keeps Astra's painted look instead of "improving" it.
- Ask for 1K–2K textures; 4K/8K wastes download and memory on a phone.
- **All Meshy credit spending needs Stephen's yes** (project rule). A full hero pass (multi-image textured 30 + remesh 5 + rig 5 + say 8 clips × 3 = 24) is roughly 64 credits at API prices; the web app may price rigging differently (CONTEXT.md notes 0 credits for rigging there on 5 Dec).

---

## 3. The 2D cutout route: tools and what a builder can do in code

A "cutout" character is a paper puppet: separate painted pieces (head, ears, body, legs, tail) pinned at joints and rotated. Done well it looks like *Cult of the Lamb* or *Don't Starve*; done cheaply it looks like a paper doll. The art comes from template C.

### Off-the-shelf tools

- **Spine** (Esoteric): Essential $69 (no meshes or IK), Professional $379; Enterprise above $500k/yr revenue ([purchase page](https://esotericsoftware.com/spine-purchase)). Official spine-godot runtime as a GDExtension or custom engine build; **SpineSprite3D** draws a skeleton as real geometry in 3D but is *experimental* ([spine-godot docs](https://eu.esotericsoftware.com/spine-godot.md)). Web exports have had problems: missing no-threads templates on Godot 4.3 (Sep 2024) and "Can't open GDExtension dynamic library" on 4.4.1 (Jul 2025, unresolved) ([forum 26807](https://ko.esotericsoftware.com/forum/d/26807-godot-43-spine-runtime-web-export-error/19), [forum 28855](https://de.esotericsoftware.com/forum/d/28855-can-not-export-web-build-without-errors-with-godot-and-spine2d)); multiply/screen blend modes don't render right in Godot ([forum 29223](https://de.esotericsoftware.com/forum/d/29223-is-the-spine-godot-runtime-good-enough-for-making-games)). Best editor, but it needs a desktop, a licence and a GDExtension in a web build. **Not now.**
- **Rive**: no official Godot runtime found; the community `godot-rive` GDExtension is alpha, prebuilt for macOS only, web unticked on its roadmap ([GitHub](https://github.com/kibble-cabal/godot-rive)). **Not viable.**
- **DragonBones**: community GDExtension labelled Godot 4.2, last updated 8 Apr 2025, MIT ([Asset Library](https://godotengine.org/asset-library/asset/2851)). **Stale.**
- **Live2D**: unofficial GDCubism for Godot 4.3+, web not among its platforms ([docs v0.9](https://mizunagikb.github.io/gd_cubism/gd_cubism/0.9/en/index.html)); built for front-facing portraits anyway. **Not viable for web.**
- **Godot's own Skeleton2D / Bone2D / Polygon2D**: free, built in, no extension, exports to web, and everything can be created from GDScript. **Recommended.**

### How Godot's built-in cutout rig works

From the official tutorial ([Godot 2D skeletons, 4.3 source](https://docs.godotengine.org/de/4.3/_sources/tutorials/animation/2d_skeletons.rst.txt); the page exists unchanged in name through the current stable docs):

1. Each body part is a `Polygon2D` using the shared texture, outlined in the UV editor ("Drawing a polygon directly is not advised").
2. A `Skeleton2D` holds a chain of `Bone2D` nodes (hip → legs, spine → neck → head → jaw, tail).
3. Set the rest pose; redo it after any change to the bone list.
4. Point each polygon at the skeleton, "Sync Bones to Polygon", paint weights (white = full influence).
5. For bending (a tail that curves, a body that squashes), add **internal vertices** and weight them too.
6. Animate the bones, not the polygons.

**Rigid cutout** (each piece just rotates) needs none of the weight painting: a plain hierarchy of `Node2D`/`Sprite2D` is enough. **Mesh deformation** (a tail that bends smoothly, a belly that squashes) needs the Polygon2D + weights route.

### What a Claude Code builder can do in code alone

Everything above can be done without opening the editor UI, which suits Stephen's phone-first workflow:

1. **Auto-cut the parts sheet.** An editor script loads the Astra PNG, keys out the magenta (any pixel within a tolerance of #FF00FF becomes transparent, then erode alpha by 1–2 px to kill the pink fringe), finds each separate island of opaque pixels (flood fill on the alpha), and writes a JSON of rectangles plus an atlas. Godot's `Image` class has what's needed (`get_pixel`, `set_pixel`, `get_used_rect`).
2. **A tiny rig file.** A JSON per character (written by the builder, tweaked by eye): for each piece, its region, parent, pivot point (the joint), draw order, and rest angle. Pivots cannot be trusted to Astra; the builder sets them by inspecting the piece (top-centre of a leg, root of the tail, base of the ear).
3. **Build the rig in GDScript.** Instantiate a `Node2D` per piece with a `Sprite2D` child offset so the pivot sits at the node's origin. For smooth bends, build `Polygon2D` pieces in code: set `polygon`, `uv`, `skeleton`, and call `add_bone(path, weights)` with per-vertex weights.
4. **Drive it procedurally** instead of keyframing. This is where life comes from, and it is the same toolbox as the 3D side:
   - walk/trot: legs rotate on a sine of a shared phase; near and far legs half a cycle apart; body bobs at twice the leg frequency;
   - ears and tail: a damped spring per joint chasing the body's velocity, so they lag and bounce (exactly what step 10 asks for);
   - blinks: swap the head texture to the eyes-closed piece for 0.1 s every 2–6 s at random;
   - anticipation and squash: scale the body 0.9 × 1.1 for two frames before a jump.

A sketch of the spring that makes ears and tails feel alive (works the same in 2D or 3D):

```gdscript
class_name LagSpring
extends RefCounted

var angle: float = 0.0
var velocity: float = 0.0
var stiffness: float = 120.0
var damping: float = 10.0

func step(target: float, delta: float) -> float:
	var force: float = (target - angle) * stiffness - velocity * damping
	velocity += force * delta
	angle += velocity * delta
	return angle
```

The ear's target angle is its rest angle plus a term from the body's acceleration (lean back when speeding up, flop forward on a skid).

### The catch for Biscuit Bandit

A side-view puppet is flat. The camera is behind the dog with look-ahead, so the hero is seen mostly from behind and three-quarters. *Don't Starve*-style games solve this by drawing separate front, back and side puppets and switching between them by facing (a commonly described technique; I could not read Klei's own forum page to confirm the details). That triples the art and the rigging for every character and still pops when it switches. For the hero dog in a chase camera, cutout is the wrong tool. It is the right tool for:

- **dialogue portraits** (the old lady, the cat, the crow talking in a UI panel: head tilt, blink, mouth flap, ear twitch), where it reads as charming and costs almost nothing;
- **characters seen from a mostly fixed side**, e.g. the old lady glimpsed in her window, a neighbour leaning on a gate;
- **the title screen and story cards.**

---

## 4. Using 2D art inside the 3D world

### The options

| Approach | How | Cost on WebGL2 | When to use |
|---|---|---|---|
| **Sprite3D / AnimatedSprite3D** | Built-in node: `billboard`, `shaded` (lets scene lights affect it), `alpha_cut` modes (Disabled = blended with sorting artefacts; Discard = hard edges, no sorting problems; Opaque prepass = smooth and sorted but slower; Hash), `pixel_size`, `double_sided` ([SpriteBase3D class reference](https://docs.godotengine.org/en/stable/_sources/classes/class_spritebase3d.rst.txt)) | One mesh instance each: at least one draw call, plus extra passes for shadows or the opaque prepass | A handful of flat props (posters, a chalk drawing, a cut-out moon) |
| **Quad + StandardMaterial3D with a normal map** | A `QuadMesh` with albedo + normal texture, transparency Alpha Depth Pre-Pass so it can cast shadows, billboard on; animate by swapping textures per frame ([Elior Nadir's Godot write-up](https://eliornadir.github.io/gamedev/GodotSprite3DNormal); undated). Textures used this way must not be lossy-compressed in that tool's approach | Same as above | Flat things that must take lamplight properly |
| **MultiMesh of quads with one atlas** | One `MultiMeshInstance3D` draws hundreds of quads from one atlas; a vertex shader sways them and offsets the UV to flip frames | **One draw call for the whole set** | Bunting, leaves, washing, grass tufts, distant birds. This is the *Song of Conquest* trick: atlases per faction and shader-driven 8-frame strips so tens of thousands of billboards stay cheap ([80.lv, 6 Sep 2019](https://80.lv/articles/mixing-2d-billboards-and-3d-environments-in-a-game/)) |
| **A 2D rig rendered into a SubViewport, shown on a quad** | `SubViewport` → `ViewportTexture` on a quad | An extra full render pass per viewport every frame; fine for one portrait, expensive for a cast on a phone | One dialogue portrait in the 3D scene at most |
| **Cutout pieces as one skinned 3D card mesh** | The builder generates one `ArrayMesh` of textured quads (one per part, all from one atlas), with bone indices and weights, driven by a `Skeleton3D` | **One draw call** for the whole puppet | Any cutout character that has to live in 3D. This is the same idea as Spine's SpineSprite3D (real planar geometry, no SubViewport) but with no extension, and it fits the team's existing habit of building ArrayMeshes in code |
| **Particles with a flipbook atlas** | Astra smoke/dust/splash sheet (template I) as a flipbook texture | One draw call per emitter | Paw dust, puddle splash, chimney smoke |

**How the well-known games do it.** *Cult of the Lamb* uses a mostly fixed camera with important things "at the top/back of the screen" and custom lighting for its 2.5D setup ([Unity blog, 28 Oct 2022](https://unity.com/en/blog/games/recipe-behind-smash-hit-cult-of-the-lamb)); *Paper Mario* and *Don't Starve* also use fixed or limited camera angles (general knowledge, not re-verified). Their flat characters are always seen from roughly one side. Biscuit Bandit's camera follows behind the dog, so the hero stays 3D and 2D is kept for things that can face the camera honestly.

### Making flat art take the scene's light

- **Normal maps from painted art.** **Laigter** generates normal, specular, parallax and occlusion maps from sprites; free / name your price, GPL-3 code (the licence covers the tool, not your maps), latest listed 1.11.0 ([itch.io](https://azagaya.itch.io/laigter)). **SpriteIlluminator** (CodeAndWeb) adds normal-map painting brushes; the free licence cannot export normal maps, a paid single-user licence can ([licence comparison](https://www.codeandweb.com/spriteilluminator/licenses-comparison); price not shown on that page). Both are desktop apps, so this is a Stephen-at-a-computer or builder-in-a-desktop step. A builder could also make a cheap normal map in code from the alpha (distance-from-edge "pillow" normal), which is often enough for bunting and leaves under a street lamp.
- **Cheaper still:** leave flat dressing unshaded and tint it with one shader uniform for time of day. With painted art, a warm tint near lamps and a blue tint elsewhere goes a long way.

### Draw-call arithmetic for the 150 budget

Each mesh instance is at least one draw call (more with shadows or an opaque prepass): 40 Sprite3D leaves cost 40+, the same leaves in one MultiMesh cost 1; a 12-piece Sprite3D puppet costs 12+, a skinned card mesh costs 1. Rule: **one atlas per family of flat things, one MultiMesh per family, sway and frame-flip in the vertex shader, shadows off for dressing.**

---

## 5. Painted textures on the code-built 3D shapes (the fastest lift)

Plain flat colours are a big part of why the game reads as "still": nothing on the surface has texture or direction. Astra can fix that without changing the pipeline.

1. **Painted tiling textures** (templates D and E) on brick walls, cobbles, plaster and roofs. Primitive meshes have UVs; for ArrayMeshes without UVs use **triplanar mapping** (StandardMaterial3D's UV1 Triplanar, or a few shader lines): projected from three directions, no UVs, no seams. Triplanar fur gives the dog and friends a consistent painted surface.
2. **Colour ramps (toon shading).** A spatial shader with a `light()` function that looks up a 1-pixel-tall gradient texture (cut from template F's strip) turns the scene's real lights into 2–3 painted bands of colour. The street lamp still really lights the dog, but it looks painted. A tiny shader; the Compatibility renderer supports custom spatial shaders.
3. **Matcaps.** A matcap is a painted picture of a lit sphere (template F's spheres). The shader looks up the colour by the surface's facing relative to the camera: view-space normal x and y mapped to texture coordinates ([example Godot shader, MIT, published 19 Sep 2024](https://godotshaders.com/shader/view-matcap-based-fake-vertex-lighting/)). Very cheap, and makes simple shapes look sculpted. But it ignores scene lights, so use it for props in fixed light (swap a dusk matcap for a night one over the evening), not for the lamp-lit dog.
4. **Painted noise for life.** A noise texture scrolled slowly in world space and multiplied into fur or foliage colour reads as "breathing"; pair it with vertex sway for foliage, washing and bunting.
5. **Rim light and outline.** An inverted-hull outline plus a warm rim term in the ramp shader gives the storybook look; the outline costs one extra draw call per character.

Practical limits for the web build: keep painted textures at 512–1024 px, put each character's textures in one atlas so it stays at 1–2 draw calls, and check the project's VRAM compression settings for mobile browsers (from memory, Godot needs the ETC2/ASTC import option enabled for mobile web; the builder should confirm in the export docs for the project's Godot version).

---

## 6. AI video and sprite tools for animation: what works, honestly

### Image-to-video for sprite sheets

The idea: character image in, short clip out, frames extracted and packed into a sprite sheet.

- **It works well for effects** (smoke, sparkles, splashes, magic puffs) that have no fixed shape to keep. Atlas Cloud's method: Seedance 2.5 with first and last frames on pure black, FFmpeg to an 8 × 8 sheet of 64 frames, played in **Godot 4.7** with additive blending (no background removal needed); reusing the first frame as the last gives a near-seamless loop. Effects "have no fixed proportions to protect" ([Atlas Cloud, 13 Nov 2026](https://www.atlascloud.ai/blog/tips/video-to-sprite-sheet); vendor article).
- **It is unreliable for character loops.** A vendor's loop test (~30 clips per model, score out of 4) put Kling 3.0 with end-frame anchoring at 3–4, Seedance 2.0 at 4 about half the time, Wan 2.7 and Grok Imagine at 2–3 (palette drift, sliding backgrounds); 2 or less "will visibly snap" ([Sorceress, 9 Jun 2026](https://sorceress.games/blog/pick-an-ai-animation-image-generator-frame-loop-test); vendor article, self-reported). Even a good clip is a fixed side or front view, which does not suit a chase camera.
- **Background removal** on character frames leaves fringes, and soft fur edges go semi-transparent.
- **Licences matter.** Kling's user policy (updated 21 Apr 2026) says you may not use Output "for commercial purposes without Kling's written permission" and requires Kling branding on output; it also grants Kling a broad licence to your inputs and outputs ([Kling user policy](https://kling.ai/docs/user-policy)). A separate paid-service policy may differ, which I did not read. **Do not ship Kling output in a commercial game without checking the paid terms in writing.** OpenAI's terms (effective 1 Jan 2026) assign the user ownership of Output, with the note that output "may not be unique" ([OpenAI terms of use](https://www.openai.com/policies/terms-of-use/)). I did not check Sora, Runway, Veo or Pika terms today.
- ChatGPT Images 2.6 now makes short **GIF loops** itself (built from a 6-frame grid in OpenAI's examples). Good for previewing an idea or for social posts; frames still need the section 1 checks before they go in the game.

### Tools built for game sprites

| Tool | What it does | Price / terms (as listed) | Fit |
|---|---|---|---|
| **Ludo.ai Sprite Generator** | Animate a sprite, edit a sheet, generate new views, transfer motion; downloads sheets for engines | Indie $15/mo annual (4,800 credits/yr), Pro $35/mo annual; animating costs 1.5–20 credits ([Ludo pricing](https://ludo.ai/pricing)); non-exclusive commercial licence across plans, unpaid accounts watermarked ([Cinevva comparison, checked 8 Nov 2026](https://app.cinevva.com/guides/ai-pixel-art-generators)) | Worth a one-month trial for 2D effects and portraits; not for the 3D hero |
| **Scenario** | Train a custom style model on your own art, then generate in that style | Starter $15/mo, Pro $45/mo with custom training ([Cinevva](https://app.cinevva.com/guides/ai-pixel-art-generators)) | Useful later if Astra's style drifts and Stephen wants a locked house style |

PixelLab and Retro Diffusion are pixel-art tools (same Cinevva page), the wrong style for a painted game.

**Steam disclosure.** Since January 2026, Steam's form asks developers to disclose generative AI in content players see (in game and on the store page), with separate boxes for pre-generated and live-generated content, and a store-page statement; tools used only behind the scenes are not covered ([GamingOnLinux, 17–18 Jan 2026](https://gamingonlinux.com/2026/01/valve-tweak-steam-ai-disclosure-form-for-developers-to-clarify-its-for-content-consumed-by-players)). Astra textures and Meshy models that ship in the game count as pre-generated AI content. This is a disclosure, not a ban, but it is worth knowing before choosing the route for a game that might go to Steam.

---

## 7. Recommendation

### Is "Astra makes the art, a builder assembles and animates it" right for Biscuit Bandit?

**Yes, with a clear split: Astra makes still pictures; code makes all the movement.** Astra should never be asked to draw animation frames for characters. It should be asked for the things it is good at, and the builder turns those into motion with springs, sways, sine waves, shader tricks and (for the hero) a rigged 3D model.

### Exactly how, in order of payoff

1. **Style frame first (template H).** Stephen makes 3–5 versions until one feels right, then saves it into the repo as `art/style/target.png`. Every builder session compares its screenshots against it. Cost: Stephen's time only. This alone stops the drift between builds.
2. **Palette and ramps (template F).** The builder cuts ramps and matcaps out of the sheet and writes one toon `light()` shader plus one matcap shader. Apply the ramp shader to everything lit by lamps and the matcap to small props. *Biggest visual change per hour of work.*
3. **Painted materials (templates D, E).** Brick, cobbles, plaster, chalk slate, and fur on the dog and the friends via triplanar projection. No mesh changes.
4. **Flat world dressing (template I) that moves.** The builder keys out the magenta, packs one atlas, and puts bunting, washing, leaves and curtains on MultiMeshes with vertex-shader sway (wind phase by world position, so it ripples down the street). Smoke, dust and splashes become flipbook particles. This directly delivers step 10's "nothing on screen is frozen", at a handful of draw calls.
5. **Effects by video, optional.** Smoke or a magic puff via image-to-video on black, packed into a flipbook (Atlas Cloud method), only with a tool whose terms allow commercial use.
6. **The hero dog stays 3D.** Use the Astra turnaround (template A, front first) as multi-view input to Meshy 7.1 with quad topology and a 3,000–6,000 target polycount, image enhancement off, then auto-rig as a quadruped. Meshy clips give the base trot and run; the builder layers the life on top in code: lean into turns, skid, anticipation, and spring-driven ears and tail as extra bones driven by `LagSpring`. **Every Meshy credit needs Stephen's yes.** If he would rather not spend, the existing code-built dog gets the same procedural layer plus the painted fur and ramp shader.
7. **Friends: keep the ArrayMesh approach, add paint.** The crow, mole and otter already have blend shapes and 2 draw calls each; painted triplanar fur and a ramp shader will lift them more than replacing them would. Optionally generate friends from template B turnarounds through Meshy later, for hero moments.
8. **Cutout puppets for dialogue (template C).** The builder auto-cuts the parts sheet, writes a rig JSON, builds the puppet in GDScript, and drives blink, head tilt, mouth flap and ear twitch procedurally. Shown in a UI panel during conversations, or as a one-draw-call skinned card mesh if a puppet must stand in the 3D world.

### What the builder writes (checklist for the playbook)

`tools/key_and_slice.gd` (magenta key, alpha erosion, island detection, atlas + JSON); `shaders/toon_ramp.gdshader`, `shaders/matcap.gdshader`, `shaders/sway_atlas.gdshader`; `LagSpring` on every ear, tail, curtain and line end with one shared wind phase; a `CutoutRig` builder (2D puppet or 3D skinned card mesh) from JSON. Textures 512–1024 px, one atlas per family, shadows off for dressing, under 150 draw calls and 60,000 triangles.

### Where it fails

- **Frame-by-frame character animation from Astra or from video models**: left/right leg swaps, drift and loop snaps make it unreliable, and it locks the character to one viewing angle. Do not build the dog's movement this way.
- **2D puppets for the hero** in a camera that follows from behind: they look like paper from most angles. Keep 2D for things that face the camera.
- **ChatGPT transparency** is inconsistent; plan on magenta keying with a small fringe clean-up every time.
- **Consistency over long chats**: start a fresh chat per sheet with the saved reference attached.
- **GDExtension-based 2D animation runtimes on the web** (Spine, Rive, Live2D, DragonBones): web export is either unsupported or has a history of problems; Godot's built-in nodes avoid that risk entirely.
- **Licences**: Kling's general policy restricts commercial use; Tripo's free plan is non-commercial; Meshy's free tier needs attribution; the open Hunyuan3D licence excludes the UK. Use paid plans with clear commercial terms for anything that ships, and expect to tick Steam's AI disclosure box.
- **Matcaps ignore scene lights**, so lamp-lit moments need the ramp shader instead.

---

## Sources

Every source is linked inline where it is used; all were read on 5 Dec 2026. Vendor articles (Atlas Cloud, Sorceress, 3D AI Studio, Ludo comparisons) are marked as such where cited.

**Could not read or confirm:** Klei's forum page on Don't Starve's technique (blocked to fetchers); Hyper3D's own pricing page; Tripo's own pricing page (fetch failed); Sora, Runway, Veo and Pika licence terms; Kling's separate paid-service terms; current SpriteIlluminator price; whether ChatGPT (not the API) reliably outputs true alpha PNGs as of December 2026.
