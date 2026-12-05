# 03: Pipelines and costs for animated 3D characters in Biscuit Bandit

Research date: **5 December 2026**. Every price, version and licence below was read on that date from the URL beside it. Prices change; re-read the page before spending anything. Where a page did not say something, or two official pages disagree, this file says so.

Who this is for: the Claude Code builder sessions (Fable plans, Opus builds) and Stephen. The plain-English summary is first, then the detail per route, then the table, then recommendations.

---

## 0. The short version (for Stephen)

- **The dog: Meshy is now a real option, and it is cheap.** Meshy added four-legged rigging on 18 Nov 2026 and now has a quadruped animation library with **10 dog clips and 7 cat clips** (plus fox, wolf, rabbit and others, 127 animal clips in all). Any animal clip plays on any Meshy four-legged rig. In the Meshy web app, rigging and preset animations cost **0 credits** on a paid plan; through the API it is **5 credits per rig and 3 credits per clip**. A full dog set through the API is roughly 50 to 70 credits, a few dollars' worth. Nothing gets spent without your yes.
- **Clips alone will not fix "everything looks still".** A canned "Dog Walk" played at the right speed is the floor, not the ceiling. The things in step 10 (anticipation, lean into turns, skid, ears and tail that lag, hit-stop) are made in code on top of the clips. Godot 4.5+ has built-in tools for exactly that (spring bones for ears and tail, IK for feet, look-at for the head).
- **The small friends (cat, crow, mole, otter): keep them code-built.** They are already one cheap mesh each with blend shapes. Hand-tuned code motion (hops, squash and stretch, head tilts, blinks) will look more alive and more "of a piece" than a generic downloaded clip, and costs nothing per frame in draw calls. The one exception worth a pilot is the cat, because Meshy has cat clips that would share the dog's skeleton.
- **The human neighbours: two good routes.** Either keep them as "body of shapes" and animate them in code (cheap, consistent), or make one with Astra art, turn it into 3D in Meshy, rig it on the Mixamo skeleton, and drive it with free CC0 human clip libraries (Quaternius Universal Animation Library: 120+ clips; KayKit: 133 clips). Pilot one (the old lady) before committing.
- **Filming a real dog:** possible, but only through a research tool (MoCapAnything, MIT licensed, with a free online demo). No commercial app turns a phone video of a dog into game animation today. Every commercial "video to motion" tool I checked (Meshy, Rokoko, DeepMotion, Plask, Move, Uthana) is for people.

---

## 1. Meshy (rigging and animation)

### What it rigs
- **Two body types through the API: biped (humanoid) and quadruped.** `animation_type: "quadruped"` is the switch; any other value returns an error. A quadruped rig costs the same as a biped rig. Source: Meshy Rigging API, https://docs.meshy.ai/en/api/rigging (read 5 Dec 2026).
- The web app lists a **"Quadruped Dog"** type for "a four-legged character", which you must turn to face the left of the screen when placing markers, plus a **Smart Rig (Beta)** for "any other model, such as a creature, robot, or prop". Smart Rig models **cannot use the animation library** and download as GLB only. Source: https://docs.meshy.ai/en/webapp/guides/3d-model/rigging (read 5 Dec 2026).
- No bird rig. A crow would go through Smart Rig (no library clips) or another tool.
- Limits: at most 380,000 triangles (remesh first if bigger); the character must face +Z (glTF forward) for the API; T-pose or A-pose with a gap between limbs and body is recommended. Facial rigs and tail physics are "not in Meshy" (do those in a DCC tool or in the engine). Sources: the two pages above.
- History: quadruped rigging plus walk and run added **18 Nov 2026**; Rigging Check (1 credit, says whether a model can be rigged and why not) added 25 Nov 2026; v2 rigging now pose-checks and refunds failures, **5 Dec 2026**. Source: changelog, https://docs.meshy.ai/api/changelog (read 5 Dec 2026).

### The animation library
- Meshy's library page lists **779 animations: 652 humanoid and 127 quadruped**, across 11 animals: Dog (10), Cat (7), Horse (26), Wolf (16), Fox (6), Rabbit (10), Deer (4), Fawn (9), Leopard (29), Cow (7), Sea Turtle (3). Source: https://www.meshy.ai/animation-library (read 5 Dec 2026).
- **Dog clips (all 10):** Dog Eat; Dog Idle 1, 2, 3, 4; Dog Petted While Sitting; Dog Petted While Standing; Dog Run; Dog Wag Tail; Dog Walk.
- **Cat clips (all 7):** Cat Act Cute; Cat Get Up from Lying on Side; Cat Idle; Cat Run; Cat Sleep; Cat Sniff with Head Down; Cat Walk.
- Useful borrowings for a small dog: Fox Sit, Fox Sniff with Head Down, Fox Stretch, Fox Walk/Run/Idle; Rabbit Lie Down. Source for both lists: https://www.meshy.ai/animation-library/quadruped (read 5 Dec 2026).
- **Any quadruped clip works on any quadruped rig**, "whatever animal its category names", so the cat, fox and rabbit clips will play on the dog. Source: https://docs.meshy.ai/en/api/animation (read 5 Dec 2026).
- **What is missing for Biscuit Bandit:** no sneak, no skid, no jump, no dig, no sit-down transition, no bark, no turn. Sneak can be a slowed walk with the body lowered in code; skid and turns are code; dig and bark would need Text to Motion, which is humanoid-only (see below), or hand keys.
- Per-clip duration, frame count, looping and whether a clip moves the root (root motion) are **not stated** on the clip pages (e.g. https://www.meshy.ai/animation-library/quadruped/dog/dog-run). The builder must check after download.

### Conflicting statements to be aware of
- The web app Animate guide says "four-legged characters come with a walking animation" and that the preset library and Text to Motion are humanoid only (https://docs.meshy.ai/en/webapp/guides/animate). The library page, the API docs and the changelog say quadruped clips exist and apply to quadruped rigs. The API docs and library are newer (18 Nov 2026); treat the guide as out of date, but confirm in the app before relying on it.
- The pricing page says the Free plan has an "animation library of 20" (https://www.meshy.ai/pricing), but the quadruped library page FAQ says all 127 quadruped clips are on every plan including free (https://www.meshy.ai/animation-library/quadruped).
- Licence of free-plan output: the pricing docs say Free plan models are **CC BY 4.0** (commercial use with attribution) (https://docs.meshy.ai/webapp/pricing), but the Dog Run clip page says free-tier output is "for personal and evaluation use" (https://www.meshy.ai/animation-library/quadruped/dog/dog-run). **Use a paid plan for anything that ships** and the conflict does not matter: paid plans are a "private licence, customer-owned" with full commercial use.

### Costs (read 5 Dec 2026)
| Item | Web app | API |
|---|---|---|
| Rigging | 0 credits (all plans) | 5 credits per request |
| Rigging Check | n/a | 1 credit |
| Preset animation | 0 credits; most presets need a paid plan | 3 credits per action, up to 10 actions per request |
| Text to Motion (humanoid only) | costs credits, amount not stated | 10 (prime) or 3 (swift) per request |
| Video to Motion (humanoid only) | n/a | 5 credits per second of video |
| Remesh | n/a | 5 credits |
| Image to 3D (meshy-6/7.5, mesh + 2K texture) | n/a | 30 credits |

Sources: https://docs.meshy.ai/webapp/pricing, https://docs.meshy.ai/api/pricing (both read 5 Dec 2026). Failed tasks refund their credits (Animation API page).

**Plans** (https://www.meshy.ai/pricing, read 5 Dec 2026; no effective date on the page): Free $0, 100 credits/month, no API; **Pro $20/month, 1,000 credits, API and MCP access**; Premium $40, 3,000; Ultra $100, 8,000; Studio $70 plus $10/seat. The API requires Pro or higher (https://docs.meshy.ai/api/pricing). Monthly credits reset at 00:00 UTC on the 1st of the month (https://docs.meshy.ai/webapp/pricing). The page shows a 50%-off first month and says annual plans get 20% off, but the table shows annual equal to monthly; verify before buying.

**Worked example, the dog through the API:** rig 5 + Rigging Check 1 + 10 dog clips 30 + 5 borrowed clips (fox sit, fox sniff, fox stretch, rabbit lie down, cat act cute) 15 = **about 51 credits**. Add a remesh (5) if the model is over budget. On the web app with a paid plan the rig and presets are 0 credits.

### Export and the API
- Rigged output as **GLB and FBX**; the API also returns walk and run clips for the rig (may be empty strings for quadrupeds if Meshy can't make them; the task still succeeds). With `action_ids`, one file holds every clip as a separate animation, in order. Frame rate can be set to 24, 25, 30 or 60 (default 30). Source: https://docs.meshy.ai/en/api/rigging and https://docs.meshy.ai/en/api/animation.
- Humanoid rigs can use a `skeleton_template` of **Mixamo**, UE5 Mannequin or Unity Humanoid (biped only; sending it for a quadruped returns an error). The changelog says v2 Rigging defaults to `mixamo`; the rigging page says the default is `meshyrig`. Set it explicitly.
- `height_meters` for quadrupeds has no default; leave it out and the animal keeps its own size.
- There is an official Meshy-to-Godot bridge plugin: "Send to Godot" drops the rigged character with its selected animation at 30 fps into `res://imported_models` with an AnimationPlayer (https://docs.meshy.ai/en/webapp/plugins/godot/animated-models). It needs the Godot editor running, so it suits Stephen at a desktop more than a codespace.

### Quality people report
- I found **no independent user reports of Meshy's quadruped rig yet**; it is 17 days old. One comparison article (Voyager, 20 Nov 2026) tested a fox and found Meshy's weights held a scarf and a raised leg better than Blender's automatic weights (https://voyager.so/blog/mixamo-alternative). Treat this as one data point.
- Meshy's own limits list says dense or uneven topology can make the mesh clip through itself, and proportions far from standard can deform poorly (rigging guide above). A chunky stylized small dog is close enough to "dog" that this should be fine, but very short legs and a big head are exactly where auto-weights go wrong. Budget one retry.

### Getting a Meshy GLB into Godot 4 (pitfalls and settings)
1. **Unknown bone list.** Meshy does not publish its quadruped skeleton. Before planning ear and tail motion, the builder must list the bones. A GLB is JSON plus binary; a short Python script can read the `nodes` and `skins` arrays without Blender, or a GDScript tool script can print `Skeleton3D.get_bone_name(i)`. If there are no ear or tail bones, ear and tail lag must be done another way (separate meshes parented to the head, or Blender to add bones, section 5).
2. **Scale.** Godot's import dock has **Root Scale** and **Apply Root Scale** (apply it to meshes and animations rather than scaling the root node). Prefer fixing scale here, not by scaling the node: Godot's `SpringBoneSimulator3D` docs warn "A scaled SpringBoneSimulator3D will likely not behave as expected. Make sure that the parent Skeleton3D and its bones are not scaled." Sources: https://raw.githubusercontent.com/godotengine/godot-docs/master/tutorials/assets_pipeline/importing_3d_scenes/import_configuration.rst and https://raw.githubusercontent.com/godotengine/godot/master/doc/classes/SpringBoneSimulator3D.xml (read 5 Dec 2026).
3. **One clip set, many files.** Import the character GLB as a scene, and import clip-only GLBs as an **AnimationLibrary** (Import dock, Import As: Animation Library), then add the library to the character's AnimationPlayer. Godot docs, same import_configuration source. For clips to share a skeleton, the bone names and the skeleton's node path must match; the Retarget section's **Unique Node** option ("Makes Skeleton a unique node ... so animation track paths are unified independent of the scene hierarchy") fixes path mismatches. Source: https://raw.githubusercontent.com/godotengine/godot-docs/master/tutorials/assets_pipeline/retargeting_3d_skeletons.rst.
4. **Looping.** Clips whose names start or end with `loop` or `cycle` import with the loop flag set; otherwise set loop mode in the advanced import dialog or an import script. Source: node_type_customization.rst in the same docs repo.
5. **Frame rate and size.** The import FPS setting bakes curves; "there is usually not much benefit in going above 30 FPS". **Remove Immutable Tracks** and **Trimming** reduce file size, which matters for a web download. Source: import_configuration.rst.
6. **Root motion.** If a clip moves the dog forward, either strip it or use it. Godot's `AnimationMixer.root_motion_track` cancels that track visually ("the animation will appear to stay in place"), and `get_root_motion_position()` gives the delta to move the CharacterBody3D yourself. Source: https://raw.githubusercontent.com/godotengine/godot/master/doc/classes/AnimationMixer.xml. For a player-controlled dog, **in-place clips plus code-driven speed** are simpler and keep the 50 ms tap response.
7. **Foot slide.** Match the walk clip's playback speed to the ground speed (a BlendSpace1D in an AnimationTree, blending Walk to Run by speed). Plan to tune the stride constant by eye.
8. **Triangles.** Meshy's default models are far over a phone budget. Remesh to roughly 4,000 to 8,000 triangles for the dog before rigging (API remesh 5 credits, or ask for a low-poly model at generation, +10 credits). The rest of the cast budget is 60,000 for the view.

---

## 2. Mixamo

- **Free** for anyone with an Adobe ID; no Creative Cloud subscription needed. Not available to Enterprise/Federated IDs or users with a China country code. Characters and animations may be used **royalty-free** in personal, commercial and non-profit projects, including to "create video games". Source: Mixamo FAQ, https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html (read 5 Dec 2026; the page itself says it was last updated 14 Sep 2021).
- **Humanoid only.** The auto-rigger and libraries are "for bipedal humanoids only"; characters should have distinguishable head, body, arm and leg areas and no large extra appendages "such as wings or tails" (same FAQ). No dog, cat or bird.
- Not verified from Adobe today: whether redistributing raw Mixamo files is allowed (the FAQ does not address it; assume no, ship them only inside the game). Mixamo needs Stephen to sign in; a builder session must not.
- **Stylized non-standard humans (big heads, short legs):** Mixamo's auto-rigger is fussy with these. A better path for Biscuit Bandit is to rig the character in **Meshy with `skeleton_template: mixamo`** (section 1), then use Mixamo, Quaternius or KayKit clips on it.
- **Into Godot 4:**
  - Godot 4.3+ imports FBX natively through ufbx; FBX2glTF is no longer needed. The 4.3 post notes improved bone detection for Mixamo naming and recommends "Apply Scalings: FBX Units Scale" for Blender FBX exports (https://godotengine.org/article/introducing-the-improved-ufbx-importer-in-godot-4-3/, 2 Aug 2024).
  - In the advanced import dialog, select the Skeleton3D, create a **BoneMap** with **SkeletonProfileHumanoid**; auto-mapping uses bone-name pattern matching and marks bad mappings in red/magenta. Then: **Overwrite Axis** ("the most important option for sharing animations in Godot 4", but it can wreck rigs whose original bone rests matter); **Fix Silhouette** for A-pose models (not needed for T-pose; feet may need adding to the filter); **Normalize Position Tracks** so different heights don't slide; **Unique Node** for consistent paths; **Remove Tracks: Unmapped Bones / Unimportant Positions** when importing as a shared AnimationLibrary. Source: retargeting_3d_skeletons.rst (link above).
  - For a short old lady and a child sharing one clip library, Normalize Position Tracks matters: it scales hip motion by each skeleton's `motion_scale`.
  - For non-humanoid skeletons you can export a custom **SkeletonProfile** from the editor (Skeleton3D menu) and map to that, but there is no ready-made quadruped profile (same doc). In practice, Meshy dog clips go straight onto the Meshy dog, with no retarget step.

---

## 3. Other auto-rig and AI animation tools

| Tool | Quadrupeds / birds? | Price (read 5 Dec 2026) | Commercial use | Notes |
|---|---|---|---|---|
| **Tripo** | Rig types: biped, quadruped, hexapod, octopod, **avian**, serpentine, aquatic (https://developers.tripo3d.com/en/models/rig) | Plans: Basic $0/300 credits, Professional $15.90/3,000, Advanced $39.90/8,000 (https://tripo3d.ai/pricing). Developer API page quotes ¥1.75 per rig and ¥0.70 per animation (yuan; this appears to be the China API pricing). A rig in Studio costs 20 credits per Voyager's test (https://voyager.so/blog/mixamo-alternative) | Free: CC BY 4.0, public models; paid: private, commercial (pricing page) | Free Rig Check suggests the rig type. Animations have an `animate_in_place` option, good for engines. Quadruped presets exist (`preset:quadruped:walk`) but the page does not list them; no bird presets are listed (https://developers.tripo3d.com/en/models/animation). Can't edit skeleton or weights in Studio. The only route I found with a documented **bird rig**. |
| **Anything World (Animate Anything)** | Yes. Supported: Feline/Canine, Ferret & Co, Bear & Co, Turtle, **Walking Bird, Hopping Bird, Flying Bird** (flying bird rated "Low" for image results). Rodents and fish "coming soon". (https://anything-world.gitbook.io/anything-world/quickstart/generate-anything-quickstart/expected-results-by-category) | **Could not verify.** anything.world/pricing redirects to a new domain under Everything Universe Ltd.; the old home page gives no prices (https://everythinguniver.se/old-home). Docs say usage is per API call with a monthly free allowance (https://anything-world.gitbook.io/anything-world/faq). | Not stated | Wants a single merged mesh, quadruped legs pointing straight down, no touching limbs. Accepts GLB/FBX/OBJ. It is the only commercial tool that claims to rig and animate **otter-like (Ferret & Co) and hopping birds** automatically. Worth one free trial by Stephen for the crow, not a dependency. |
| **AccuRIG 2 / ActorCore** (Reallusion) | Humanoid (19-joint body rig) | Free; export needs a free ActorCore account; 32 free ActorCore motions of 4,500+ (https://www.cgchannel.com/2025/07/rig-and-animate-3d-characters-for-free-with-accurig-2-0/, 17 Jul 2025) | Free for personal and commercial use (Voyager article) | **Windows only.** Not usable from a codespace or phone. |
| **Cascadeur** | Quadruped AutoPosing and Quick Rigging, "Alpha" in 2025.3, improved in 2026.1 and 2026.2 (https://cascadeur.com/blog/view/cascadeur-2025-3-new-inbetweening-quadrupeds) | Free: non-commercial, exports .casc only, 300 frames, 120 joints. Indie $19/mo ($8/mo yearly), revenue under $100k. Pro $49/mo ($33/mo yearly). **Quadruped autoposing is Pro/Teams only.** (https://cascadeur.com/plans) | Indie and up | A desktop keyframe tool with physics help (AutoPhysics). Great quality ceiling for hand-made dog clips, but it needs a human animator at a desktop. Not a Claude Code route. |
| **Rokoko Vision** | Humans (no mention of animals) | Starter free: 30 s/month of video processing; Basic $10-12/mo, Plus $20-28/mo (https://rokoko.com/pricing/, page shows two inconsistent price lists) | Not stated for Vision | FBX out. Could capture Stephen acting the old lady. |
| **DeepMotion** | Human ("a mechanical model of a human") | Free: 60 s/month, **non-commercial**; commercial needs a paid plan (https://deepmotion.com/faq) | Paid only | FBX, BVH, MP4; GLB for custom characters. |
| **Plask** | Not mentioned | Free 15 s/day; Standard $18/mo, Pro $50/mo billed yearly (https://plask.ai/pricing) | Free plan terms not stated | FBX, GLB, BVH. |
| **Move One** (Move.ai) | Credit examples count "1 person"; animals not mentioned | 30 free one-time credits; 1 credit per person-second (Gen 1) (https://docs.move.ai/knowledge/move-one-pricing) | Not stated | iPhone single-camera app. |
| **Uthana** | Humans only ("3D human motion") | Pay as you go, $5 free credit: text-to-motion $0.10/s, video-to-motion $0.06/s, auto-rig $0.15 (https://uthana.com/pricing) | "Paid usage includes commercial use" | New subscriptions stopped Aug 2026. |
| **Meshy Text/Video to Motion** | Biped rigs only (`motion_task_id` requires a biped rig) (https://docs.meshy.ai/en/api/animation) | 3-10 credits per text clip; 5 credits per video second | Paid plans | Good for neighbour-specific clips ("old woman shuffles and shakes her fist"). |

**Which handle quadrupeds at all:** Meshy (dog/cat/fox etc. library), Tripo (quadruped and avian rigs), Anything World (canine/feline/ferret/birds), Cascadeur Pro (hand-animated), Auto-Rig Pro (Blender, section 5). Everything else is humans only.

---

## 4. Free and paid asset packs

| Pack | What's in it | Licence | Fit for Biscuit Bandit |
|---|---|---|---|
| **Quaternius Ultimate Animated Animal Pack** (https://quaternius.com/packs/ultimateanimatedanimals.html; July 2021) | 12 animals, "more than 12 unique animations" each (examples given: Attack, Death, Kicks, Gallops, Walk, Jump). The home page tags list **husky and shiba inu**, fox, wolf, deer, horse, cow, llama/alpaca, bull, donkey (https://quaternius.com/). FBX, OBJ, Blend, glTF. | **CC0** | The best free dog. Exact clip names and triangle counts are **not on the page**; download and inspect. Flat low-poly colours; the page's icons suggest untextured. Clips are "game animal" (attack, death) more than "cosy pet" (no sit, sniff, wag listed). |
| **Quaternius LowPoly Animated Animals** (https://quaternius.itch.io/lowpoly-animated-animals) | 6 animals incl. a **pug**; Death, Idle, Jump, Run, Walk (commenters say not all present for every animal). FBX, OBJ, Blend. | CC0, name your price | Older and simpler. |
| **Quaternius Farm Animal Pack** (https://quaternius.com/packs/farmanimal.html; June 2018) | 7 farm animals, animated; home page tags pug and dog | CC0 | Older. |
| **Quaternius Universal Animation Library 1 and 2** (https://quaternius.com/packs/universalanimationlibrary.html, March 2025; https://quaternius.com/packs/universalanimationlibrary2.html) | 120+ and 130+ **humanoid** clips on a "universal humanoid rig" tested in Godot; versions with and without root motion; FBX, GLB, Blend. Part is free; the full kit is paid (Pro/Source, or Patreon claim credits). Also on the Godot Asset Store (https://store.godotengine.org/asset/quaternius/universal-animation-library/). | **CC0** | **Strong for the neighbours.** UAL2 even has farming and fishing clips. Retarget with SkeletonProfileHumanoid. |
| **Quaternius Universal Base Characters** (https://quaternius.com/packs/universalbasecharacters.html; Aug 2025) | 6 humanoids (Superhero, Regular, Teen; male and female), ~13k triangles each, 20 hairstyles, rig compatible with UAL | CC0 (part free) | No child or elderly body; would need re-proportioning. 13k triangles each is heavy for several neighbours on a phone. |
| **KayKit Character Animations** (https://kaylousberg.itch.io/kaykit-character-animations) | 133 humanoid clips (100+ free), Rig_Medium and Rig_Large, FBX and glTF; Source tier $14.99 with .blend | **CC0** | Chunky toy style that sits well with "body of shapes". No animals. |
| **Kenney Cube Pets** (https://kenney.nl/assets/cube-pets) | 24 files, tags dog and cat, animated (v2.0 "added animals & animations") | **CC0** | Cube style; clashes with a warm painted look. Good for placeholders. |
| **Kenney Animated Characters** (https://kenney.itch.io/kenney-character-assets) | 4 humanoids, 17 clips, FBX and .blend | CC0 | Main download listed as unavailable on 5 Dec 2026; a free sample is offered. |
| **Synty POLYGON Dog Pack** (https://syntystore.com/products/polygon-dog) | **18 dogs** (incl. Shiba, Husky, Labrador, Golden Retriever) and **77 clips**: walk, run, jump, land, bark, beg, cower, **dig, eat, drink, sniff, shake, tail wag, toy shake**, sit/sleep transitions, plus additive head, ear and tail layers | **Paid $99.99** (5 seats). Licence "is not limited by game engine" (https://syntystore.com/pages/one-time-purchase-licence, "as at 9 July 2026") | **The richest dog clip set found.** Downsides: flat low-poly Synty look, FBX/Unity/Unreal packages only (no Godot package), and the licence **forbids uploading Synty files to generative-AI services** (so you cannot feed it to Meshy). Retargeting its clips onto the Meshy dog would need Blender work. |
| **Truebones Zoo** (https://truebones.gumroad.com/l/skZMC) | "Over 75 animals with animations and textures", FBX and BVH | "100% royalty free" (games not named). Gumroad shows $99+; the MoCapAnything README calls it pay-what-you-want | Realistic, not stylized. Species list not shown; dog/crow unverified. |
| **Sketchfab downloads** | Many rigged dogs; each model has its own licence. Example: "Wolf with animations" by 3DHaupt, 2.8k triangles, walk/run/sit/creep/idle, but **CC BY-NC-SA** (non-commercial) with a "NoAI" notice (https://sketchfab.com/3d-models/wolf-with-animations-f3769a474a714ebbbaca0d97f9b0a5a0) | Per model; the Sketchfab store is closed and paid content moved to Fab; free downloads remain "for now" (https://sketchfab.com/blogs/community/sketchfab-update-what-you-need-to-know-now-that-fabs-live/, 22 Oct 2024) | Check every licence. Many good ones are NC and unusable for a sold game. |
| **itch.io dogs** | e.g. "Rigged Low-Poly Dog Model" (ironsamistudio): FBX/OBJ/GLB, one walk clip, rig "decent but not perfect", name your price, licence only "use it freely" (https://ironsamistudio.itch.io/low-poly-dog-model-3k-polys-free-download). Gobkit Free Animal Pack (search result title says CC0) could not be opened. | Varies | Low value; unclear licences. |
| **Poly Pizza** | Hosts Quaternius CC0 models as GLB (e.g. "Animated Animal Pack" bundle) | CC0 for Quaternius items | The page failed to load on 5 Dec 2026; unverified. |

**Birds, otters, moles:** I found **no free stylized animated crow, otter or mole** that would match. Paid crows exist on CGTrader (many listings, e.g. https://www.cgtrader.com/3d-models/animal/bird/low-poly-animated-crow), each with its own licence and style. This supports keeping the friends code-built.

**Style fit overall:** none of the free packs is "warm, painted, English, a bit Dali". Quaternius and KayKit are clean flat-colour toy styles; Synty is flat low-poly; Truebones is realistic. Mixing any of them with the Meshy-painted dog and the primitive-built town is the main risk. A shared toon shader and palette in Godot can pull them closer, but proportions and silhouettes will still differ.

---

## 5. Blender (Rigify, Auto-Rig Pro, and headless bpy in a codespace)

- **Rigify is still bundled with Blender as a core add-on** after the 4.2 extensions change (https://devtalk.blender.org/t/changes-to-add-on-bundling-4-2-onwards/34593). Its metarig samples include **Animals: cat, wolf, horse, bird, shark** (confirmed by the files `rigify/metarigs/Animals/{cat,wolf,horse,bird,shark}.py` in https://github.com/blender/blender-addons, read 5 Dec 2026). The Blender manual page refused automated reading, so I confirmed from source instead.
- Rigify rigs are control rigs with many helper bones; for a game you export only the deform bones. Workable, but fiddly to script.
- **Auto-Rig Pro** (paid): Lite $25, Full $50 (Smart + Remap + FBX export). Rigs dogs and horses "without the Smart feature" (manual bone placement); 3-bone IK legs for quadrupeds; exports FBX/glTF "compliant with Unity, Unreal Engine, Godot"; Remap retargets between rigs; Blender 2.93 to 5.3 (https://superhivemarket.com/products/auto-rig-pro?variant=265). Its Smart auto-detection is humanoid only. Needs a human in the Blender UI; not a headless route.
- **Headless Blender from Python is real and well documented.**
  - Command pattern: `blender -b -P script.py -- args` (the Khronos glTF converter tutorial: https://github.khronos.org/glTF-Tutorials/BlenderGltfConverter/).
  - Blender's own `bpy` module is on PyPI: **bpy 5.3.0** (10 Nov 2026), maintained by BlenderFoundation, **Python 3.13 only**, Linux x86-64 wheel about **428 MB** (https://pypi.org/project/bpy/). A codespace would need Python 3.13. Installing it is a large but standard install; the builder should name it and get Stephen's yes, as the codespace rules require.
  - A worked example of a fully scripted rig: the `autorig_pipeline.py` in a public Hugging Face Space builds a humanoid armature from the mesh's bounding box with `armature_add`, binds with `parent_set(type='ARMATURE_AUTO')` (automatic heat weights), and exports with `export_scene.gltf(export_format='GLB')`, all run as `blender -b --python ...` (https://huggingface.co/spaces/aptol/genshin/blob/main/blender/autorig_pipeline.py).
- **What a Claude Code builder could realistically do headless:**
  1. Import the Meshy dog GLB, apply transforms, fix scale and facing, decimate to a triangle target, re-export. (Reliable.)
  2. **Add ear and tail bones** to an existing Meshy rig and weight just those regions (vertex groups by distance from the bone, or automatic weights on a selection). (Plausible; needs visual checking via rendered previews, which the builder can produce with a headless render to PNG.)
  3. **Bake code-driven motion into named actions** (e.g. a tail-wag or ear-flick sine on bones, keyed per frame), name them with `loop`, and export all actions in one GLB. (Reliable, but Godot can do the same at runtime; see section 8.)
  4. Build a simple rig for a primitive-built character (crow, mole) from scratch: place bones at known positions, bind, export. (Plausible for simple shapes.)
  5. Retarget Synty or Truebones dog clips onto the Meshy dog skeleton. (Hard without eyes on it. Not recommended headless.)
  Automatic weights can fail on non-manifold or messy meshes ("bone heat weighting failed" is a common Blender error; not verified in a source today). Meshy meshes are often messy, so plan for a fallback.

---

## 6. Video of a real dog into animation

- **Commercial tools: none found.** Every phone video-to-motion product checked (Meshy Video to Motion, Rokoko Vision, DeepMotion, Plask, Move One, Uthana) is for people; Meshy's explicitly requires a biped rig (https://docs.meshy.ai/en/api/animation).
- **Research tools that do handle dogs:**
  - **MoCapAnything** (CVPR 2026): monocular video plus a rigged asset in, rotation animation (BVH) out, for "bipeds, quadrupeds, multi-leg creatures" (https://animotionlab.github.io/MoCapAnything/). V2 code and weights are **MIT** licensed; "bring your own rigged FBX character"; there is a free Hugging Face demo (ZeroGPU) and a local demo; needs an NVIDIA GPU and PyTorch for local runs (README and RUN.md at https://github.com/animotionlab26/MocapAnything, read raw 5 Dec 2026). Caveats from its own licence file: its background-removal model (BRIA RMBG-1.4) is "licensed under BRIA's own terms, NOT the MIT licence" (I did not verify BRIA's terms today; check before commercial use), and its animal training data comes from Truebones Zoo. GitHub Codespaces have no GPU, so the realistic path is the free online demo, then hand the BVH to Blender or Godot.
  - **Kirin** (ECCV 2026): animal motion from in-the-wild video, 23 species including dog, code and data released, licence not stated on the page (https://kirin-ani.github.io/).
  - **4D-Animal** (WACV 2026): reconstructs animatable 3D animals from videos (https://openaccess.thecvf.com/content/WACV2026/papers/Zhong_4D-Animal_Freely_Reconstructing_Animatable_3D_Animals_from_Videos_WACV_2026_paper.pdf).
- **Honest assessment:** filming the family dog is a fun experiment and could yield a uniquely "real" sniff or head-tilt, but output from research code is jittery and needs cleanup, retargeting onto the Meshy skeleton is unproven, and the licence chain has a gap. Treat it as a stretch experiment, not the plan. The more reliable use of filming a real dog is **reference**: the builder (or Stephen) times the trot, the skid and the ear bounce from the video and tunes code constants to match.

---

## 7. Comparison table

Cost is the cost to get the cast moving, not the plan subscription. "Credits" are Meshy credits unless stated.

| Route | Money / credits | Skill and effort | Quality ceiling | Style-consistency risk | Dog | Birds | Humans | Licence | Fit for code-built Godot web game on phones |
|---|---|---|---|---|---|---|---|---|---|
| **Code-built procedural (current approach, extended)** | $0 | Medium-high for builder; all in GDScript | High for small stylized creatures; medium for a dog's legs | **Lowest** | Yes, with care | **Best** | Yes (simple) | Own | **Excellent**: fewest draw calls, no download |
| **Meshy rig + library (dog)** | 0 (web app, paid plan) or ~50-70 API credits | Low-medium | Medium-high (mocap-like) | Medium: painted dog vs primitive town | **Yes (10 dog + borrowable clips)** | No (Smart Rig, no library) | Yes (650+ clips, Mixamo skeleton option) | Paid plan: own it | Good, after remesh and import fixes |
| **Meshy + Godot procedural layer** | as above | Medium | **Highest practical** | Medium | **Yes** | n/a | Yes | as above | **Good** |
| **Mixamo** | $0 (Adobe ID) | Low; Stephen must sign in | Medium-high | Medium-high | No | No | **Yes** | Royalty-free in games | Good via BoneMap retarget |
| **Quaternius / KayKit CC0 packs** | $0 (full kits paid, small) | Low | Medium | **High** (toy style) | Husky/Shiba (game-y clips) | No | **Yes (UAL, KayKit)** | **CC0** | Good |
| **Synty Dog Pack** | $99.99 | Medium-high (FBX, retarget in Blender) | High clip coverage | High (Synty look) | **Yes, 77 clips** | No | Separate packs | Paid, no AI upload | Medium |
| **Tripo rig + presets** | Free tier exists; ~20 credits per rig in Studio (third-party figure) | Low-medium | Medium | Medium | Yes | **Avian rig** (presets unlisted) | Yes | Paid plans commercial | Medium |
| **Anything World** | Unknown (could not read pricing) | Low | Unknown | Medium | Canine claimed | **Hopping/walking birds claimed** | Yes | Unknown | Unknown |
| **Cascadeur Pro** | $33-49/month | **High** (human animator at desktop) | **Very high** | Low (you animate your own model) | Yes (Pro) | Manual | Yes | Indie/Pro | Not a builder route |
| **Blender headless (bpy)** | $0, 428 MB install | High; no eyes on it | Medium | Low | Add ear/tail bones, bake | Simple rigs | Simple rigs | Own | Good as a helper |
| **Auto-Rig Pro** | $25-50 | High, desktop | High | Low | Yes (manual placement) | Manual | Yes | Own | Not a builder route |
| **Human video mocap (Rokoko, Meshy V2M, etc.)** | Free tiers to a few $ | Low-medium (Stephen acts) | Medium-high | Low-medium | No | No | **Yes** | Varies; DeepMotion free is non-commercial | Good for neighbours |
| **Real-dog video (MoCapAnything)** | $0 | High; GPU or online demo | Unknown, research-grade | Low | **Experimental** | Experimental | Yes | MIT code; RMBG terms differ | Experiment only |

---

## 8. Recommendations

### First, where code beats assets and where assets beat code
- **Code wins** for anything that must respond to the player (lean, skid, anticipation, look-at, hit-stop), for secondary motion (ears, tail, cloth, bunting), for tiny stylized creatures with few parts, and for keeping one consistent look. It also wins on the phone budget: blend shapes and node transforms cost nothing extra in draw calls.
- **Assets win** for the *gait itself* of a real four-legged animal. A convincing dog trot (which legs move together, how the spine flexes, how the head bobs) is hard to write from scratch and easy to get from a library. They also win for human body language (a shuffle, a shrug, fishing).
- **The best result is both:** library clips for the base gait, code layered on top. Godot gives the builder the layering tools natively: `SpringBoneSimulator3D` "to wiggle hair, cloth, and tails" (bone chains that lag and settle), `LookAtModifier3D` for the head, and since 4.6 `TwoBoneIK3D` and other IK nodes for planting feet. The 4.6 release post lists these as `SkeletonModifier3D` nodes added between 4.4 and 4.6 (https://godotengine.org/article/inverse-kinematics-returns-to-godot-4-6/, 16 Dec 2025; it lists SpringBoneSimulator3D under 4.5). The project is on an unknown 4.x; **these need 4.5 or 4.6+**, so confirm the version first.

### (a) The dog: Meshy rig + library clips + a Godot procedural layer
1. With Stephen's yes, rig the existing Meshy dog as **Quadruped** (web app: 0 credits on a paid plan; API: 5 credits, plus 1 for a Rigging Check first). Remesh to roughly 4k-8k triangles first if needed.
2. Pull clips: Dog Walk, Dog Run, Dog Idle 1-4, Dog Wag Tail, Dog Eat, Dog Petted While Sitting/Standing, and borrow Fox Sit, Fox Sniff with Head Down, Fox Stretch, Rabbit Lie Down, Cat Act Cute. One API request can bundle up to 10 clips into one GLB (3 credits each). **Total roughly 50-70 API credits.**
3. Import the dog as a scene and clips as an AnimationLibrary; set loop flags; use in-place playback (strip root motion via `root_motion_track` if present).
4. Build the "alive" layer in code: AnimationTree with a BlendSpace1D (idle, walk, trot, run by speed); sneak = walk at 0.6 speed with the hips lowered; lean = rotate the body toward turn rate; skid = brief pose override plus dust; anticipation = a 60-100 ms crouch; head look-at toward points of interest; spring-bone ears and tail if the skeleton has those bones (check the bone list first; if not, add them in headless Blender or attach separate ear/tail pieces to head and hip bones with a code spring).
5. **Fallback if Meshy's rig deforms badly:** Quaternius Ultimate Animated Animal Pack husky or shiba (CC0, free) as a gait reference, or Synty Dog Pack ($99.99) if clip coverage matters more than style.
6. Why not code-only for the dog: four-leg gaits are where hand-written procedural animation most often looks mechanical; the library gets the gait right for a few dollars.

### (b) The small animal friends (cat, crow, mole, otter): stay code-built
- They are already ~700-1,100-triangle single meshes with blend shapes and 2 draw calls. Add motion in code: hop arcs with squash and stretch on landing, head darts and tilts (the crow), wing-flap blend shapes, burrow-and-pop (the mole: a mound mesh that heaves before it appears), swim bob and roll (the otter), breathing on idles, blinks on random timers, and reactions to the dog's approach. This is where "nothing is frozen" comes from, and no library offers a stylized mole or otter anyway.
- If one needs more, give it a tiny bone chain built in GDScript (Skeleton3D with 3-6 bones) and drive it with code or a spring; this keeps one mesh, one draw call per material.
- **Optional pilot: the cat.** If the cat is ever remade in Meshy, it can rig as a quadruped and use Meshy's 7 cat clips (Cat Sleep, Cat Act Cute, Cat Sniff are very on-tone) plus the dog clips, all on one shared skeleton.
- **Optional experiment: the crow** through Anything World (hopping bird) or Tripo (avian rig) by Stephen, once, to compare. Not a dependency.

### (c) The human neighbours: code-built now, pilot one asset-driven neighbour
- **Default:** keep the "body of shapes" neighbours and give each a simple node hierarchy (hips, chest, head, two arm pivots, two leg pivots) animated in code: a shuffle for the old lady, a bouncy skip for the child, idle fidgets, a double-take when the lunch goes missing. Cheap, consistent with the town, and the builder can do it alone.
- **Pilot (recommended, about 40-60 Meshy credits):** Stephen makes old-lady concept art in Astra; Meshy Image to 3D (30 credits API) with a low-poly or remesh pass; rig as biped with `skeleton_template: mixamo`; animate with free CC0 human clips (Quaternius UAL 1 and 2, KayKit) retargeted through Godot's BoneMap + SkeletonProfileHumanoid, plus 2-3 Meshy Text to Motion clips for specific acting (10 credits each). If she looks right next to the dog and the town, do the child the same way. If she looks out of place, go back to code-built.
- Mixamo is fine to use (free, royalty-free in games) but Stephen has to sign in to download; the Quaternius and KayKit libraries avoid that and are CC0.

### Spending summary (needs Stephen's yes; nothing has been spent)
- Dog via API: ~50-70 credits. Old-lady pilot: ~40-60 credits. Total well under one month of Meshy Pro (1,000 credits, $20). The web app route can make rigging and presets 0 credits.
- Optional: Synty Dog Pack $99.99 (only if Meshy's dog fails); Cascadeur and Auto-Rig Pro need a human at a desktop and are not recommended for this workflow.

---

## 9. What I could not verify (5 Dec 2026)
- Meshy's **quadruped skeleton bone list** (ear and tail bones?), clip lengths, looping and root motion; no independent user reports of the quadruped rig yet.
- Conflicts on Meshy's own pages: web-app guide (quadrupeds get only a walk) vs library/API (127 quadruped clips); Free plan "20 clips" vs "all 127 free"; Free plan licence CC BY 4.0 vs "personal and evaluation use"; v2 `skeleton_template` default `mixamo` vs `meshyrig`.
- Anything World's current pricing and licence (site redirects to a new company domain).
- Tripo's international credit cost per rig/animation (only a third-party "20 credits per rig" and China-API yuan prices found); Tripo's quadruped and avian preset lists.
- Quaternius Ultimate Animated Animal Pack's exact animal list, clip names and triangle counts (tags only); Poly Pizza and Gobkit pages would not load.
- Whether Mixamo allows raw-file redistribution; BRIA RMBG-1.4 licence terms for MoCapAnything; Truebones Zoo price ($99+ on Gumroad vs "pay-what-you-want" in the README) and species list.
- Godot version in the project, which decides whether SpringBoneSimulator3D (4.5) and the IK nodes (4.6) are available; skinned-mesh cost in the Compatibility renderer on phones (measure it).
