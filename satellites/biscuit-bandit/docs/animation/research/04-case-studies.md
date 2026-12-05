# 04 · Case studies: how loved animal and cozy games make things feel alive

*Research for the Biscuit Bandit animation playbook. Written 5 Dec 2026. Every source below was read on 5 Dec 2026 unless marked otherwise. Where a source did not say something, this file says so rather than filling the gap from memory.*

## The short version (read this if nothing else)

1. **Almost nobody admired here got "alive" from realism or from a big animation library.** Little Kitty, Big City ran on a "very minimalistic" rig with only four facial expressions. Rain World draws a paper doll over about ten points joined by distances. Overgrowth used "very few key frames" plus code. Lil Gator Game hangs hand-made wobble bones on a small set of clips. The life comes from **layers of cheap code on top of a few good poses**.
2. **The layer that players notice most is reaction, not locomotion.** Reviews single out the head-shake when Kitty bumps into something, the boy who runs away when the goose honks, the cat knocking a paint can off a ledge, the kid who tumbles when you sprint in DogWalk. Cause and effect reads as life.
3. **The details that recur, game after game, are the same short list:** ears move first, the head lags or leads the body, the body leans into turns, loose parts (ears, tail, hat) swing on springs, a pause before an action ("the villager stops and looks first"), and the world answers back (NPCs flinch, birds lift, things fall).
4. **The closest real precedent for Biscuit Bandit is DogWalk** (Blender Studio, 2025): a short, free, cozy dog game **made in Godot**, with a dog animated "on 2s, 3s, or even 4s" (held poses, stop-motion feel), a small set of looping clips, and procedural layers on extra bones. It hit "Very Positive" on Steam within two days.
5. **2D art in a 3D world is a real, proven option** (Paper Mario, Don't Starve, TOEM, Cult of the Lamb, Octopath, Spiritfarer's successor). For a Godot **web** build, the safest route is Godot's own nodes, not Spine or Rive, because third-party animation runtimes on the web need GDExtension, which needs a special export setting and cross-origin headers. Details in Part 3.
6. **What we cannot copy:** Red Dead Redemption 2's horses and The Last of Us Part II's dogs (real animals in motion capture, motion matching, "thousands of smaller animations"). Stop comparing against those.

---

## Part 1 · Case studies

Each entry gives: technique, the details that make it feel alive, team and time (only where a source says), and **what we can copy cheaply in code** for Biscuit Bandit (Godot 4, Compatibility renderer, web, phones, dog built from primitives or one Meshy mesh).

### 1. Little Kitty, Big City (Double Dagger Studio, 2024)

**Technique:** hand-keyed clips on a tiny rig, blended by code, plus "dynamic real-time bone movement". The animator, Micah Breitweiser, writes that the rig had only a mesh, a skeleton and foot IK ("very minimalistic"), and the face used on/off blend shapes limited to happiness, sadness, surprise and anger. Creator Matt T. Wood built the animation states and blending. Wood says they chose a hybrid of hand keys and real-time bone motion because cats move in smooth curves that were hard to make work dynamically in every situation.
Sources: Breitweiser, "Deep Dive: How the animation of Little Kitty, Big City rejects realism to achieve authenticity", Game Developer, 30 May 2024, https://gamedeveloper.com/art/deep-dive-how-little-kitty-big-city-rejects-realism-to-achieve-authenticity ; "How Little Kitty, Big City was designed to steal hearts (and fish)", Game Developer, 20 Jun 2024, https://gamedeveloper.com/design/how-little-kitty-big-city-was-designed-to-steal-hearts-and-fish

**Details that make it feel alive:**
- **One line of action, "from nose to tail".** Poses use smooth, undulating curves so the whole body reads as one rhythm, even in clumsy moments.
- **Ears move first** when the cat looks somewhere ("They do!").
- **Limited emotions on purpose.** Four face states created "the unspoken rule that Kitty doesn't do complex emotions". The result is "a pantomime of what a human expects a cat to be thinking rather than realism."
- **Deliberate breaks in the curve:** a jagged line for the "frazzled moment" of a fall; ears fold back when running; the cat squeezes through low gaps.

**Team and time:** two full-time people plus "a handful of part-time developers and contributors" (Engadget, 21 Aug 2023, https://www.engadget.com/the-cozy-cat-game-that-escaped-from-valve-180052174.html). Studio founded 2019, game out 9 May 2024.

**What we can copy cheaply:**
- An **ear-lead rule**: when the dog's look target changes, rotate the ears toward it 80 to 120 ms before the head turns. One tween per ear.
- **Four face states only** (happy, sad, surprised, cross), as blend shapes or swapped eye/brow meshes, switched instantly with a tiny overshoot. Matches what step 11 already does for the crow, mole and otter.
- **A spine curve, not stiff parts.** If the dog is built from primitives, chain head → neck → chest → hips → tail so each follows the one before it with a short delay (see the "follow-through chain" in Part 4). That single trick produces "nose to tail" fluidity.
- **A bump reaction**: when the dog runs into something, play a 0.4 s head shake. Reviewers loved exactly this (Part 5).

### 2. Stray (BlueTwelve Studio, 2022)

**Technique:** hand keyframes, not motion capture. One dedicated cat animator, Miko, "fluent with keyframe animations", working from a large library of online cat videos; iteration between the animator and the cat programmer (Rémi) was "crucial". The team spent "years on just the basic movements of the cat". Unreal Engine.
Sources: Wireframe, "Exploring un-fur-miliar territory in Stray" (pre-release, July 2022), https://wireframe.raspberrypi.com/articles/exploring-un-fur-miliar-territory-in-stray ; Epic, "28 people and two cats: inside the making of Stray" (undated on page), https://www.unrealengine.com/en-US/developer-interviews/28-people-and-two-cats-inside-the-making-of-stray

**Details that make it feel alive:**
- **Small cat verbs everywhere:** scratch a rug or tree, knock cups and paint cans off ledges, meow on a button, nap, nuzzle (PC Gamer review, Jon Bailes, 18 Jul 2022, https://www.pcgamer.com/stray-review/ ; Sportskeeda list, undated, https://www.sportskeeda.com/esports/5-cat-idiosyncrasies-stray-absolutely-nails-cyberpunk-world).
- **Ears flick and rotate, stretch routines** (named by PC Gamer).
- **Purring through the controller's speaker** while the cat sleeps (Wireframe). Sound and haptics sell the animation.
- **Efficient, not failure-prone movement.** The team dropped Mario-style platforming because "missing jumps and having constant close calls was not attractive to us" (Epic). Movement is meant to feel competent and cat-like rather than skill-tested.

**Team and time:** about 25 to 28 people at peak (Wireframe; Epic). Multi-year.

**What we can copy cheaply:**
- **A bark button that always does something** (Stray's meow is beloved). A bark should make nearby birds lift, a neighbour turn, the cat's tail puff. One verb, many listeners.
- **Knock-over props**: a few light props (a cup, a plant pot, a chalk tin) with a scripted wobble-and-fall when the dog brushes them. No physics engine needed: a tween with a little bounce and a sound.
- **A sit-and-scratch idle** after 6 to 10 s of no input, and a sleep idle after longer, with a slow breathing scale on the chest.
- **Contextual, forgiving moves** (hop onto a wall, through a gap) rather than precise platforming. This also suits "never a fail screen".

### 3. Untitled Goose Game (House House, 2019)

**Technique:** Unity, with all modelling and animation in Blender; Kalonica (Kalonika Quigley) credited with art and animation help. The goose's verbs were honk, run, move the neck, flap, and the team wanted the controls to feel "performative".
Sources: "Road to the IGF: House House's Untitled Goose Game", Game Developer, 17 Feb 2020, https://www.gamedeveloper.com/game-platforms/road-to-the-igf-house-house-s-i-untitled-goose-game-i- ; interview translated at https://tech-in-japan.github.io/articles/470792/index.html (c. Sept 2019). Neither source describes procedural versus hand-keyed animation, so that is **unverified** here.

**Details that make it feel alive:**
- **Performative controls.** Honk and flap are buttons with no gameplay cost; you press them because they are fun to watch.
- **The world reacts.** A birdwatcher reviewing it found "the waddling, honking, and flapping all seemed properly goose-like", but the best moments were "when the non-player characters noticed me, feared me, and even applauded me", and the boy who runs away when honked at (Ryan F. Mandelbaum, Gizmodo, 25 Sep 2019, https://gizmodo.com/a-birdwatchers-review-of-untitled-goose-game-1838402227).
- **Flat colour, simple shapes.** A world built from plain forms still reads as charming when its people react well.

**Team and time:** core team of four, plus sound, music and art/animation contributors (Game Developer, above).

**What we can copy cheaply:** this is the closest tonal match to "pinch the old lady's lunch". Copy the **reaction ladder**: neighbour notices (head turn, 0.2 s), suspects (eyes narrow, hands on hips), reacts (startled jump, shout bubble), recovers (shrug, back to routine). Each rung is a short tween on a primitive-built person. Also: make **bark, wag and a "sneak crouch" free, always-available performance verbs.**

### 4. The Last Guardian (genDESIGN / SIE Japan Studio, 2016)

**Technique:** Trico was **hand-keyed, not motion-captured**, blending cat (climbing, high places) and tiger (scale) reference. **Procedural animation calculated in real time** handled foot placement on slopes, looking over its shoulder and catching a thrown barrel. Pre-made animation was kept where procedural fell short: lead animator Masanobu Tanaka says procedural struggles with natural gaze and powerful poses, and director Fumito Ueda notes a simple pre-made swimming motion moved players more than some procedural work. Ueda's framing: the world is "pantomime", believability comes from how things react, "aided by sound effects".
Source: genDESIGN interview, 30 Jul 2018, https://gendesign.co.jp/qa_01/interview04en.html

**Details that make it feel alive:** Trico checking on the boy during the bridge sequence; Trico getting its head stuck in a narrow space; looking over its shoulder; a wind system that moves feathers and plants.

**Team and time:** "a small number of elite staff" at genDESIGN plus Japan Studio; a very long project (source gives no number).

**What we can copy cheaply:** the **division of labour** is the lesson. Hand-made (or Meshy/AI-made) clips for big expressive poses; code for gaze, foot placement and catching things. For Biscuit Bandit: let code aim the head and ears at whatever matters (the lunch, a friend, a sound), and have the dog **check back on the player's friends** (a glance at the cat when it speaks). A dog that "gets stuck" comically (head in a bin) is pure Trico charm and costs one clip or one tween.

### 5. Overgrowth (Wolfire Games, 2017)

**Technique:** procedural animation with very few keyframes. David Rosen's GDC 2014 Animation Bootcamp talk "An Indie Approach to Procedural Animation" teaches "simple procedural techniques" for "interactive, fluid animation" with "very few key frames", using Overgrowth, Receiver and Black Shades as examples (https://gdcvault.com/play/1020049/Animation-Bootcamp-An-Indie-Approach). A 2008 dev update says the game "will not feature conventional animation of characters, you'll see coded animations instead" (ModDB, 29 Nov 2008, https://www.moddb.com/games/overgrowth/news/procedural-animation-and-terrain). The hero is a rabbit.

**What the talk is widely known for (from my knowledge of the free GDC video, not re-verified today):** a run cycle built from a handful of poses blended by speed, with the pose timing driven by distance travelled so feet do not slide; springs smoothing every transition; physics-driven secondary motion. Treat that sentence as unverified until a builder watches the talk.

**What we can copy cheaply:** **drive the gait cycle by distance, not by time.** `phase += speed * delta / stride_length`. Then trot, run and sneak are the same few poses at different stride lengths and heights, and the paws never skate. Smooth every state change with a critically damped spring rather than an instant switch. This is the single most important locomotion trick for a primitive-built dog.

### 6. Rain World (Videocult, 2017)

**Technique:** fully procedural. Joar Jakobsson: "a bunch of points in space and I connect them at certain distances". About ten connected points make one creature's skeleton, and a "paper doll" of body parts is drawn over the points. Every creature works this way, so they are soft and bend into any space.
Sources: "Crafting the complex, chaotic ecosystem of Rain World", Game Developer, 28 Mar 2017, https://gamedeveloper.com/design/crafting-the-complex-chaotic-ecosystem-of-i-rain-world-i- ; GDC 2016 Animation Bootcamp talk by Jakobsson and James Therrien, summarised at https://gamedeveloper.com/art/video-animating-i-rain-world-i-and-its-many-squishy-stretchy-creatures

**Details that make it feel alive:** bodies that squash, stretch and drape over ledges; creatures with their own needs (food, territory, shelter before the rain) so they move with purpose, not on loops.

**Team and time:** began around 2011; a 2014 Kickstarter raised $63,255 and grew the scope.

**What we can copy cheaply:** **the dog's tail and the crow's neck as a point chain.** Three to five points, each pulled toward the one before it at a fixed distance (a "distance constraint", ten lines of GDScript), with primitive segments drawn between them. A tail that drags, curls and whips with zero clips. Same for washing lines and bunting (Part 2). Also borrow "creatures with needs": the crow wants crumbs, the mole wants quiet, so their idles point at something.

### 7. Wobbledogs (Animal Uprising / Tom Astle, 2022)

**Technique:** dogs are physically simulated, not driven by baked clips ("procedural 3D motion"). Astle chose it because, as a programmer on a limited budget, he could get more life from physics than from baked animation. Movement is nondeterministic, so the AI reacts moment to moment instead of planning routes.
Source: "Behind the AI and physics of Wobbledogs", Game Developer, 4 Mar 2021, https://gamedeveloper.com/design/behind-the-ai-and-physics-of-i-wobbledogs-i-procedurally-goofy-wobbledogs

**Team and time:** essentially one programmer; about five years to Early Access (Jan 2021). Astle calls the physics setup "a nightmare" and says he will probably never make another fully physics-driven game.

**What we can copy cheaply:** **the warning.** Full physics locomotion is charming but costs years and is unpredictable, and Godot physics on a phone browser at 4x CPU throttle is a risk. Take the *look* (wobble) without the *method*: fake wobble with springs on the visual parts while the real movement stays a simple kinematic body.

### 8. Lil Gator Game (MegaWobble, 2022)

**Technique:** Unity Blend Trees switch clips by movement speed and surface angle; walking and climbing share one tree for smooth transitions. **Procedural layers on top:** the head lags behind the body's facing, and the body leans in sharp turns. A custom **Wobble Bone** system gives physics motion to the hat and loose parts; a "Wobble Brain" updates bones parent to child. The character has a big head and arms on a small body so small motions look big, no hands (easy to fake holding), and head weight is considered so large head moves wobble. Ragdoll on a button.
Source: "The exaggerated animations and tottering wobble bones of Lil Gator Game", Game Developer, 9 Nov 2022, https://gamedeveloper.com/design/the-exaggerated-animations-and-tottering-wobble-bones-of-lil-gator-game

**Team and time:** small (the article names Scott Slucher); proportions took "a few months of iteration".

**What we can copy cheaply:** this is **the most copyable recipe in this file**, and it matches step 10's asks almost line for line:
- head lags the body's turn (a slerp toward the body's facing with a lower rate than the body);
- body rolls into turns (roll angle = turn rate × speed × a small constant, smoothed);
- wobble springs on ears, tail, collar tag and any hat;
- exaggerated proportions (bigger head and paws) so tiny motions read on a 390-pixel-tall phone screen;
- a "flop" button or idle (dog rolls over) as the ragdoll equivalent, done as a canned tween.

### 9. DogWalk (Blender Studio, 2025) · the Godot precedent

**Technique:** made in **Godot**, assets and animation in Blender, exported as glTF. Characters animate "on 2s, 3s, or even 4s" so poses hold for several frames (a stop-motion feel). Animations are grouped as LOOP (walk, run, idle), ACTN (one-off actions), CINE and SYNC (paired actions, both characters start together). Keyframed and procedural animation are mixed by **adding extra bones**: for the bark, "separate bones were used to respect the unique poses of each state", so the bark overrides only the bones it needs instead of snapping the dog to neutral. Production logs mention "a full animation tree and procedural animations" and a leash with its own collision algorithm.
Sources: "Animations for DogWalk", Blender Studio, 3 Apr 2025, https://studio.blender.org/blog/animations-for-dogwalk/ ; project page and production logs, https://studio.blender.org/projects/project-dogwalk and https://studio.blender.org/projects/project-dogwalk/production-logs/?page=2

**Reception:** released on Steam 11 Jul 2025, free with an optional $4.99 supporter pack; 300+ "Very Positive" reviews in two days; players called it a "therapeutic escape", about 20 minutes long, about 300 MB (Notebookcheck, 13 Jul 2025, https://www.notebookcheck.net/New-cozy-free-to-play-game-tops-Steam-charts-with-over-300-Very-Positive-reviews-just-two-days-after-launch.1057272.0.html).

**Team and time:** a small Blender Studio crew (director Julien Kaspar, animation lead Rik Schutte, pipeline TD Simon Thommes, others); the exact size and length are not stated.

**What we can copy cheaply:**
- **Animate on twos or threes on purpose.** Step a pose every 2 to 3 rendered frames (or quantise a tween's time to 1/12 s) for the dog's body, while the camera and world stay smooth at 60 fps. Held poses look hand-made and hide stiffness; this is a style choice, not a bug, and it is nearly free.
- **Layered overrides**: the bark (or the steal) drives only head, jaw, ears and tail; legs keep trotting underneath. In Godot this is an AnimationTree "Add2" or "Blend2" with a filter, or, for a primitive-built dog, simply separate tweens on separate nodes.
- **A small, named clip set** (LOOP / ACTN / SYNC). Biscuit Bandit needs perhaps: idle, sniff, trot, run, sneak, skid, sit, bark, grab, celebrate. That is ten.
- If Stephen approves Meshy animation credits, these exact categories are what to request; everything else should be code.

### 10. Cult of the Lamb (Massive Monster, 2022) and Don't Starve (Klei, 2013) · 2D cut-out characters

**Cult of the Lamb technique:** 2.5D in Unity: 2D characters and sprites arranged in a 3D scene with a fairly fixed, top-down-ish camera; custom lighting for the 2.5D setup that the team said "really elevated the game massively"; village life keeps simulating off-screen via ScriptableObjects (Unity blog, 28 Oct 2022, https://unity.com/blog/games/recipe-behind-smash-hit-cult-of-the-lamb). The Lamb is a skeletal rig with about **300 animations**; art director James Pearmain says he would redo the rig if he could, "I can't redo 300 animations at this stage" (Inverse, 19 Aug 2022, https://www.inverse.com/gaming/cult-of-the-lamb-concept-art-interview-massive-monster/amp). No source read today names Spine as the tool; that is **unverified**.

**Don't Starve technique:** characters authored in Adobe Flash as "builds": sets of body-part symbols, each with several drawn "views". Wilson has about a dozen parts with a similar number of views each. Custom scripts bake the Flash timelines to PNGs plus XML of each part's 2D transform and current view; Python atlases and compresses them; the game draws the right part, view and transform at run time. A Klei programmer says the technology is "probably the least important aspect" of the look. (Secondary: a Chinese translation of a Klei developer's Game Dev Stack Exchange answer, https://www.cnblogs.com/gentlecoding/archive/2013/03/08/3589401.html ; the original Stack Exchange page was blocked to this browser. Development Dec 2011 to Apr 2013, Flash-made art: Game Developer, 10 Feb 2014, https://www.gamedeveloper.com/design/road-to-the-igf-klei-entertainment-s-i-don-t-starve-i- .) Klei's GDC 2017 talk "Doing 2D game animation the Klei way" covers symbol-based animation, costume and colour swaps, and reuse (https://gamedeveloper.com/art/video-doing-2d-game-animation-the-klei-way , 2 Jun 2017).

**What we can copy cheaply:** the **"build + views" idea** is exactly how AI-generated art could be used (Part 3): Stephen draws each body part once per view (side, three-quarter front, three-quarter back), the builder rigs the parts, and code chooses the view from the camera angle. Also: **lighting the flat art** is what made Cult of the Lamb look rich; plan a shader that tints sprites by the lamp light and time of day.

### 11. TOEM (Something We Made, 2021) · pop-up book

**Technique:** hand-drawn black-and-white art; **organic shapes are flat 2D cards that face the camera "with their best side", angular structures are 3D models**, giving a pop-up book feel. The artist avoided 3D modelling because he's "not great at" it. NPCs react to photos you hand them based on what is tagged in the image.
Source: Q&A with artist Lucas Gullbo, Game Developer, 9 Jun 2021, https://gamedeveloper.com/design/q-a-designing-the-photogenic-vignettes-and-camera-play-in-snap-happy-adventure-i-toem-i-

**What we can copy cheaply:** the **split rule**. Brick houses, walls, lamp posts and cobbles stay as Godot primitives (angular = 3D); people, animals, trees, bushes, smoke and laundry can be painted cards (organic = 2D). This is the cleanest way to bring Astra art in without replacing the whole world.

### 12. Tunic (Andrew Shouldice, 2022) · solo tech-art tricks

**Technique:** Unity, orthographic isometric camera; many effects are **scrolling textures on simple meshes** (a donut-shaped ring for a radial glow, a cone for rising energy, tubes with scrolling gradients for light trails, then bloom "to hide imperfections"); precomputed lighting instead of many point lights; animations made in Blender then refined in Unity with curves. Shouldice worked "flying solo" from 2015.
Source: "Smoke, mirrors, and scrolling textures", Unity blog, 26 May 2022, https://blog.unity.com/games/smoke-mirrors-and-scrolling-textures-behind-the-scenes-of-tunic

**What we can copy cheaply:** **scrolling-texture effects are almost free** in draw calls and triangles: chimney smoke as a cone or card with scrolling noise, lamp glow as a ring with a pulsing alpha, a "scent trail" from the lunch as a ribbon with a scrolling gradient. Bake or fake lighting rather than adding real lights (the Compatibility renderer is light-limited anyway).

### 13. Animal Crossing: New Horizons (Nintendo, 2020) · villagers with routines

**Technique (from Nintendo's CEDEC 2020 presentation, reported by Siliconera, https://www.siliconera.com/nintendo-on-how-animal-crossing-new-horizons-lovable-villagers-were-created/ , undated on page):** about 400 villagers across 35 species share one expression system; villagers start their own actions (eat, yoga, sweep, fish), chosen by personality (music-lovers sing more, readers read more), and change clothes to match the activity. **When a villager notices something (a bug, new furniture), they pause to look and ponder before interacting**; the developers added this pause so the behaviour would not seem robotic.

**What we can copy cheaply:** the **notice → pause → act** beat for every neighbour and animal friend. A 0.5 to 1.0 s look-and-think before a reaction is the cheapest "intelligence" there is. Give each neighbour a personality-weighted list of idle activities (the old lady knits, dozes, checks her lunch; the postman whistles, checks letters) and pick from it on a timer.

### 14. Alba: A Wildlife Adventure (ustwo games, 2020)

**Technique:** animator Joan Borguñó focused on the island's wildlife (birds of prey, squirrels, wild cats); the creatures were "initially stiff and mechanical" until her work and a "strike team" of programmers, designers and animators gave them more life. The creative director said density mattered more than size so the island felt lively without clutter.
Source: Film Stories / Wireframe interview, 2 Mar 2021, https://filmstories.co.uk/features/how-we-made-alba-a-wildlife-adventure/ . Roughly 2018 to Dec 2020, "comparatively small" team.

**What we can copy cheaply:** reassurance that **"stiff and mechanical" is a normal stage**, fixed by a focused pass with code and animation together. And density: a small corner packed with small moving things beats a big empty map.

### Short notes on the others

- **A Short Hike (Adam Robinson-Yu, 2019):** made mostly solo; 3D rendered at a deliberately low resolution, flat cohesive shading, no anti-aliasing, a soft outline; player-adjustable pixel size (PlayStation Blog, 5 Aug 2021, https://blog.playstation.com/2021/08/05/crafting-a-tiny-open-world-a-look-behind-the-scenes-at-the-creation-of-a-short-hike/). Copyable idea: **rendering low-res hides stiff animation and cheap geometry**, and in Godot it is a SubViewport at reduced size. GDC 2020 postmortem: https://gdcvault.com/play/1026613/Independent-Games-Summit-Crafting-A .
- **Webbed (Sbug Games, 2021):** GameMaker; "bigger creature animation was done using Spine 2D" (Game Developer, 4 Mar 2022, https://gamedeveloper.com/design/swinging-skateboarding-adorable-spider-webbed). Two people.
- **Sable (Shedworks, 2021):** outlines that fade with distance so objects don't "just pop in", per-biome fog that frames the day-night cycle (Game Developer, 25 Mar 2022, https://www.gamedeveloper.com/marketing/how-shedworks-refined-the-art-of-sable-in-pursuit-of-readability). The low-frame-rate character look often attributed to Sable was **not confirmed** by any source read today.
- **Spiritfarer and At Fate's End (Thunder Lotus):** hand-drawn art; for the newer game the team placed 2D art on a 3D camera "like a pop-up book" because depth in a 2D camera "was basically guesswork"; character cycles are loops plus transition clips (turn, slow-to-stop, stop) (Creative Bloq, 21 May 2026, https://www.creativebloq.com/3d/video-game-design/how-at-fates-end-uses-3d-camera-tricks-to-make-its-2d-art-feel-alive).
- **Octopath Traveler's HD-2D (Acquire / Square Enix, 2018):** 2D pixel sprites over 3D environments; a point light added with effects so characters cast shadows onto the world; six programmers at peak (Epic, 25 Oct 2019, https://www.unrealengine.com/en-US/spotlights/octopath-traveler-s-hd-2d-art-style-and-story-make-for-a-jrpg-dream-come-true).
- **Paper Mario (Intelligent Systems):** "paper-thin 2D backgrounds and characters" made of 3D polygons, using "the capabilities of 3D to emphasise a 2D appearance" (Iwata Asks: Paper Mario Sticker Star, https://www.nintendo.com/en-gb/Iwata-Asks/Iwata-Asks-Paper-Mario-Sticker-Star/Paper-Mario-Sticker-Star/2-Going-All-Out-With-Stickers-/2-Going-All-Out-With-Stickers--690537.html , 2012). The famous "card flips when Mario turns" is common knowledge but not stated in that source.
- **Kirby and the Forgotten Land (HAL, 2022):** the developer interview is about feel and readability, not squash-and-stretch: a "fuzzy landing" that counts Kirby as landed if jump is pressed near the ground, attacks that "connect, even if it is going to narrowly miss", and fluorescent tape on surfaces to show height differences (https://www.nintendo.com/sg/interview/arzg/02.html). Lesson: **forgiving input reads as good animation.** No source read today documents Kirby's squash-and-stretch method; treat claims about it as unverified.
- **Hades (Supergiant):** the source found today covers modelling characters from 2D portraits in ZBrush/Maya/Substance with hand-painted line art (Game Developer, 21 Oct 2020, https://gamedeveloper.com/art/learn-how-supergiant-brought-i-hades-i-hand-painted-characters-to-life), not hit-stop. Hit-stop advice belongs in the "juice" research file.
- **Ooblets (Glumberland):** devlog 5 (17 Feb 2017, https://ooblets.com/2017/02/devlog-5-a-pretty-good-one-i-think/) added emotes, talking mouths for NPCs and battle reactions for ooblets; little technical detail.
- **Cat Quest:** no useful primary source found today; skipped.

### What we cannot copy (and should stop comparing against)

- **Red Dead Redemption 2's horses:** 19 breeds in four groups, four gaits, "thousands of smaller animations" assembled in game, terrain-aware adjustments, reference filmed of real horses in Scotland (GDC 2021 talk by Tobias Kleanthous, reported by PC Gamer, 23 Jul 2021, https://www.pcgamer.com/the-mind-boggling-work-that-went-into-red-dead-2s-incredibly-lifelike-horses).
- **The Last of Us Part II's dogs:** four real dogs (Winnie, Moxie, Kippy, Stetson) were motion captured (Push Square, 10 Jul 2020, https://www.pushsquare.com/news/2020/07/meet_the_adorable_mocapped_dogs_of_the_last_of_us_2), and the game used motion matching, the subject of its own GDC talk (https://gdcvault.com/play/1027118/Motion-Matching-in-The-Last).
- These need studios, mocap stages and gigabytes of clips. Biscuit Bandit's lane is Little Kitty / Lil Gator / DogWalk: few clips, big personality, code layers.

---

## Part 2 · World idle life: how cozy games keep the world from looking still

Stephen's complaint ("everything looks still") is mostly about the **world**, not only the dog. These are the techniques the sources show, and how each maps to step 10's list. All are cheap in draw calls if done in shaders or by moving existing nodes.

**1. One global wind, everything reads it.** Ghost of Tsushima's wind is deliberately simple ("no real modeling of fluid dynamics"): one wind vector whose strength varies across the map with time-varying Perlin noise; grass and foliage show gusts from that noise; particles add higher-frequency curl; small invisible "vorticles" add local swirls and gusts; footfalls disturb grass locally (Game Developer, 23 Jul 2021, https://gamedeveloper.com/design/using-vorticles-to-simulate-wind-in-i-ghost-of-tsushima-i-). Trico's wind system likewise moves "feathers, plants, and other objects" (genDESIGN, above).
*Copy:* one autoload `Wind` with `direction`, `strength = base + noise(time)`, and a shader global (`RenderingServer.global_shader_parameter_set`) so every bunting flag, leaf card, washing line, curtain and grass tuft sways **in step with the same gust**. Synchrony is what makes it read as weather rather than random jiggle. Gusts every 6 to 15 s, a lull after.

**2. Vertex sway in shaders, not bones.** Grass, leaves, bunting and curtains bend by offsetting vertices in the vertex shader, weighted by height (top moves, base stays). Ghost of Tsushima animated about 83,000 blades this way (secondary summary, https://hashnode.com/posts/what-we-can-learn-from-grass-in-ghost-of-tsushima-renders/69e130b2ffbb787634eb9ef4 ; GDC talk https://gdcvault.com/play/1027214/contactUs). Costs nothing in draw calls; works in the Compatibility renderer.

**3. Chains for anything that hangs.** Bunting, washing, the dog's lead, a hanging sign: Rain World's points-and-distances idea (Case 6). A rope of 6 to 10 points, gravity, a wind push, a distance constraint, drawn as stretched primitives or a single ribbon mesh updated each frame.

**4. Routines with a pause.** Animal Crossing's villagers choose activities by personality and **pause to look before interacting** (Case 13). Cult of the Lamb keeps village life simulating even off-screen (Case 10). *Copy:* a tiny schedule per neighbour (morning: sweep step; noon: lunch on the bench; dusk: light the lamp), and a "glance at the dog" every so often.

**5. Wildlife that responds.** Step 10 already asks for birds lifting off when the train passes. The Goose and Trico both show that responses beat loops. *Copy:* a flock of 5 to 8 sparrows, each a two-part mesh with a flap blend shape; on a trigger (train, bark, sprint nearby), each lifts with a random 0 to 0.3 s delay, circles, and lands back somewhere else after 4 to 8 s. Stagger is everything.

**6. Light that breathes.** Lamp flicker (a slow 0.5 Hz noise on emission plus rare quick dips), a window that lights up when a neighbour comes home, chimney smoke as a scrolling-texture card (Tunic's trick, Case 12). Sable uses fog and fading outlines to avoid pop-in and frame time of day (above). Cult of the Lamb's lighting pass "elevated the game massively" (Case 10).

**7. Water.** For the otter: a scrolling normal or UV distortion on a flat plane, plus expanding ring cards (scaled quads with fading alpha) where anything touches it. Two draw calls.

**8. Density over size.** Alba's director: density mattered more than island size (Case 14). A corner with a cat washing on a wall, two sparrows, flapping laundry, a smoking chimney and a flickering lamp will feel more alive than a whole street of still houses.

**9. Held poses can be a style.** DogWalk animates on 2s to 4s (Case 9); A Short Hike renders low-res (Short notes). Both make "a few poses" look intended.

**The rule of thumb:** at any moment on screen there should be **at least three things moving at different speeds** (fast: a flag or bird; medium: smoke or washing; slow: clouds, light, a neighbour's routine), plus the dog's own breathing.

---

## Part 3 · The 2D-art-in-3D option (for Astra-made art)

Stephen can make 2D art with ChatGPT image generation ("Astra"). Several admired games put 2D art into a 3D world. This section is about what that would take in Godot for a **web** export on phones.

### What the games show

| Game | How 2D sits in 3D | Source |
|---|---|---|
| Paper Mario | "paper-thin 2D" characters and backgrounds made of 3D polygons | Iwata Asks, above |
| Don't Starve | Flash-authored body-part "builds" with several "views", reassembled at run time | Klei dev answer (secondary), above |
| Cult of the Lamb | 2D skeletal characters (about 300 clips for the Lamb) in a Unity 3D scene with custom lighting | Unity blog; Inverse, above |
| TOEM | organic things are camera-facing 2D cards, angular things are 3D | Game Developer, above |
| Octopath (HD-2D) | pixel sprites over 3D sets; effect lights cast shadows from sprites | Epic, above |
| At Fate's End | hand-drawn layers placed in depth with a 3D camera, "like a pop-up book" | Creative Bloq, above |

### Four ways to animate painted art, ranked for Biscuit Bandit

**A. Cut-out parts as 3D cards, animated by code (recommended first test).**
Each body part (head, ear, ear, body, tail, four legs, maybe jaw) is its own `Sprite3D` or textured `QuadMesh`, parented in a tree like the primitive dog is now, and moved by the same GDScript layers (gait by distance, springs on ears and tail, head lag, lean). This is Don't Starve's "build" idea done in 3D. It reuses every procedural technique in this file, needs no new tool, and works on the web.
- Cost: one draw call per part unless batched. Godot's 3D renderer does not reliably batch separate sprites; **measure** with the in-game monitor. A 9-part dog is about 9 draw calls, inside the 150 budget, but a crowd of card people adds up.
- Draw each part with **hidden overlap painted in** (the shoulder under the front leg, the neck under the head), or joints will show gaps. This is the classic cut-out requirement and the main thing to tell Astra.
- Draw 2 to 3 **views** (side, three-quarter front, three-quarter back) per part, Klei-style, and swap by camera angle. Since the camera sits behind the dog, the back and three-quarter-back views matter most.

**B. Godot's own 2D skeleton (Skeleton2D + Bone2D + Polygon2D) rendered into a SubViewport, shown on one card in 3D.**
Godot has native cut-out tools: bones, polygons with UV and weight painting so a single painted image can bend at joints (docs: https://docs.godotengine.org/en/stable/tutorials/animation/2d_skeletons.html and cutout animation tutorial https://docs.godotengine.org/en/4.3/tutorials/animation/cutout_animation.html ; the fetch tool could not read the page body today, so specifics are not quoted here). The 2D rig is drawn in a `SubViewport` and the 3D world shows it on one quad.
- Pros: soft bending (mesh deformation) without any plug-in; one 3D draw call.
- Cons: each SubViewport is an extra render pass; several on a phone at 4x throttle may cost more than it saves. Test one before committing. Lighting from the 3D lamps would need to be faked on the card.

**C. Spine (Esoteric Software).**
The industry standard for 2D skeletal animation (used by Webbed; Cult of the Lamb's tool is unverified). Prices on 5 Dec 2026: Essential $69 (no meshes), Professional $379 (all features); a licence is required to use the runtimes in a game (https://esotericsoftware.com/spine-purchase). spine-godot offers a GDExtension (drop into the project) or a custom engine module; there is an **experimental `SpineSprite3D`** that "renders a Spine skeleton as native planar geometry in a Godot 3D world"; "cross-character batching is not currently provided" (https://eu.esotericsoftware.com/spine-godot.md).
- **Web caveat:** Godot's web export loads GDExtensions only with **Extension Support** enabled, the extension compiled for the web, and **cross-origin isolation headers** (COOP/COEP) on the server, the same requirement as threads; since Godot 4.3 the default web export is single-threaded and needs no headers (https://docs.godotengine.org/fr/4.5/_sources/tutorials/export/exporting_for_web.rst.txt). Users have reported Spine web builds failing to load the extension (Esoteric forum, c. Jul 2025, https://it.esotericsoftware.com/forum/d/28855-can-not-export-web-build-without-errors-with-godot-and-spine2d). Firebase Hosting can set custom headers, but this is extra fragility. **Not recommended unless a test build proves it on Stephen's hosting and phone.** Also costs money, which needs Stephen's yes.

**D. Rive.** The community Godot integration (godot-rive) is labelled alpha, targets Godot 4.1+, and lists web support as untested (https://github.com/kibble-cabal/godot-rive). **Not recommended.**

**E. Frame-by-frame.** Each pose a separate painted image (an `AnimatedSprite3D`). Best for small, rare moments (a surprised face, a puff of dust, smoke). For locomotion it is the most art-hungry option, and AI image tools struggle to keep the same character identical across frames, which shows as flicker. Use sparingly. DragonBones, the old free alternative to Spine, was not researched today; treat it as unmaintained until checked.

### How it mixes with the 3D world

- **The TOEM split** is the safest look: keep houses, walls, cobbles, lamps and props as Godot primitives; make characters and organic things (trees, bushes, smoke, washing) painted cards.
- **Billboard mode:** for the dog seen from behind, a Y-axis billboard (rotates to face the camera only around the vertical axis) keeps cards upright and avoids the "spinning cutout" look. Parts should *not* all billboard independently, or the rig falls apart; billboard the root and let parts move in its local plane.
- **Light the cards.** Use an unshaded-plus-tint shader that multiplies the art by a light colour sampled from the nearest lamp and the time of day (Cult of the Lamb's lesson), and add a soft blob shadow under each character (Octopath's lesson that shadows ground sprites in 3D).
- **Thickness illusion:** Paper Mario leans into flatness; if we don't want that, add a thin darker edge or a slight offset duplicate behind each card.
- **Style match is the real risk.** Painted characters next to flat-shaded primitive houses can look pasted on. Either paint the houses' textures in the same Astra style, or keep the characters simple and graphic to match the primitives. Decide with one test scene before making a full cast.

### What it would take (rough order of work)

1. Astra: one character (the dog) as separate parts on transparent backgrounds, side and three-quarter-back views, overlaps painted in, same palette as the world.
2. Builder: Option A rig in GDScript reusing the procedural layers; one evening of tuning.
3. Phone test at 844×390 against the primitive dog, side by side; measure draw calls.
4. Only if it clearly wins: neighbours and friends, then props.

---

## Part 4 · The shared toolkit (what to tell the builders)

These are the techniques that appear across the case studies, written as code-level patterns for a primitive-built or single-mesh dog. Each is cheap: no new assets, no extra draw calls.

1. **Gait by distance, not time** (Overgrowth). `phase += horizontal_speed * delta / stride`. Trot, run and sneak share poses; only stride length, bounce height and body height change. Paws never skate.
2. **Follow-through chain** (Little Kitty's "nose to tail", Rain World's points). Each body segment rotates toward its parent's rotation with a delay: `seg.rotation = seg.rotation.lerp(parent_target, 1.0 - exp(-k * delta))`, with smaller `k` toward the tail.
3. **Springs on loose parts** (Lil Gator's wobble bones). A damped spring per ear, tail segment, collar tag: `vel += (target - pos) * stiffness * delta; vel *= exp(-damping * delta); pos += vel * delta`. Feed body acceleration into the target so stops make ears flop forward and starts make them lag. If the Meshy dog gets a skeleton, Godot 4.4+ has `SpringBoneSimulator3D` for bone-chain jiggle (GameFromScratch, 10 Mar 2025, https://gamefromscratch.com/godot-4-4-gets-jiggle-physics/ ; Godot 4.4 release notes, https://godotengine.org/releases/4.4 , mention it), and `LookAtModifier3D` for head aiming (same release notes); Godot 4.6 brings back 3D IK nodes such as `TwoBoneIK3D` (Godot blog, 16 Dec 2025, https://godotengine.org/article/inverse-kinematics-returns-to-godot-4-6/).
4. **Head lag and lean** (Lil Gator). Head turns slower than the body; body rolls into turns proportional to turn rate × speed.
5. **Ears lead the look** (Little Kitty). Ears rotate toward a new interest just before the head.
6. **Notice → pause → act** (Animal Crossing). Every reaction, for the dog and for neighbours, starts with a short look.
7. **Layered overrides** (DogWalk, Trico). Big gestures (bark, grab, celebrate) drive only the upper body; legs keep their cycle underneath.
8. **Held poses as a style** (DogWalk on 2s to 4s). Optionally quantise the dog's pose updates to 12 or 15 per second while the camera and world stay at 60.
9. **Few face states** (Little Kitty's four). Instant switch with a small overshoot.
10. **Performance verbs** (Goose's honk, Stray's meow, Lil Gator's ragdoll). Bark, wag, flop: free, always available, and the world listens.
11. **Forgiving input** (Kirby's fuzzy landing, Stray's efficient movement). Snap to intended targets; a "nearly" counts. Forgiveness feels like good animation.
12. **Sound sells it** (Trico: "aided by sound effects"; Stray's purr). Every procedural event (footfall at phase 0 and 0.5, skid, ear flap, bark) should fire a sound hook, which Stephen as a musician will want to own.

---

## Part 5 · What the players notice

From reviews and player summaries of these games, the details players single out as charming are overwhelmingly **reactions and small verbs**, not walk cycles:

- **Little Kitty, Big City** (PC Gamer, Maddi Chilton, 9 May 2024, https://www.pcgamer.com/games/action/little-kitty-big-city-review): "the way they squeeze under gaps in walls", "their scrambles in local trash cans", "the way they shake their head indignantly when they run too fast into something", and catching birds as "an incredibly fun slow-motion animation that I never got tired of watching". Even the clumsiness is loved: "I don't climb walls so much as desperately cling to them."
- **Stray** (PC Gamer, Jon Bailes, 18 Jul 2022, https://www.pcgamer.com/stray-review/): "it's instantly evident how much observational work has gone into her animation", "the way ears flick and rotate, the stretch routines", using a tree as a scratching post, knocking over cups, "can you resist pawing a paint can off a ledge?". Game Developer's Chris Kerr (26 Jul 2022, https://www.gamedeveloper.com/game-platforms/op-ed-stray-and-the-breezy-appeal-of-less-is-more-game-design) calls the animation and audio "damn-near perfect" and credits the cat's reactions: springing onto pool tables, nudging paint cans off shelves, yelping after falls.
- **Untitled Goose Game** (Gizmodo, 25 Sep 2019, above): waddle, honk and flap felt "properly goose-like", but the peak was NPCs who "noticed me, feared me, and even applauded me", and the boy who flees a honk.
- **Lil Gator Game** (Steam review summary, VaporLens, read 5 Dec 2026, https://vaporlens.app/app/1586800/lil_gator_game): fluid climbing and gliding, "fun physics", and the dedicated **ragdoll button** that "often gets laughs". (This is an automated summary of Steam reviews; treat as indicative.)
- **DogWalk** (Notebookcheck, 13 Jul 2025, above): players mention that sprinting too fast makes the child behind you tumble: a physical consequence of the dog's energy.
- **The Last Guardian** (genDESIGN, above, from the developers' side): Trico checking on the boy and getting its head stuck are the moments the team itself points to.

**The pattern:** players remember **(1) a reaction to something they did, (2) a small creature habit they recognise from real life, (3) a bit of clumsiness that makes the hero lovable.** None of these needs motion capture. For Biscuit Bandit, the first three things worth building after basic locomotion are probably: the bump-and-head-shake, the bark that makes the world respond, and a comic "got stuck" or tumble moment, plus the old lady's reaction ladder for the lunch heist.

---

## Source list (all read 5 Dec 2026)

- Little Kitty animation deep dive, 30 May 2024: https://gamedeveloper.com/art/deep-dive-how-little-kitty-big-city-rejects-realism-to-achieve-authenticity
- Little Kitty design interview, 20 Jun 2024: https://gamedeveloper.com/design/how-little-kitty-big-city-was-designed-to-steal-hearts-and-fish
- Little Kitty creature reel note, 24 Apr 2024: https://80.lv/articles/take-a-closer-look-at-creature-animations-in-little-kitty-big-city
- Engadget on Double Dagger, 21 Aug 2023: https://www.engadget.com/the-cozy-cat-game-that-escaped-from-valve-180052174.html
- PC Gamer Little Kitty review, 9 May 2024: https://www.pcgamer.com/games/action/little-kitty-big-city-review
- Stray (Wireframe), Jul 2022: https://wireframe.raspberrypi.com/articles/exploring-un-fur-miliar-territory-in-stray
- Stray (Epic): https://www.unrealengine.com/en-US/developer-interviews/28-people-and-two-cats-inside-the-making-of-stray
- Stray review, PC Gamer, 18 Jul 2022: https://www.pcgamer.com/stray-review/
- Stray op-ed, Game Developer, 26 Jul 2022: https://www.gamedeveloper.com/game-platforms/op-ed-stray-and-the-breezy-appeal-of-less-is-more-game-design
- Stray idiosyncrasies list: https://www.sportskeeda.com/esports/5-cat-idiosyncrasies-stray-absolutely-nails-cyberpunk-world
- Goose, Road to the IGF, 17 Feb 2020: https://www.gamedeveloper.com/game-platforms/road-to-the-igf-house-house-s-i-untitled-goose-game-i-
- Goose interview translation, c. Sep 2019: https://tech-in-japan.github.io/articles/470792/index.html
- Goose birdwatcher review, 25 Sep 2019: https://gizmodo.com/a-birdwatchers-review-of-untitled-goose-game-1838402227
- The Last Guardian interview, 30 Jul 2018: https://gendesign.co.jp/qa_01/interview04en.html
- Overgrowth GDC 2014: https://gdcvault.com/play/1020049/Animation-Bootcamp-An-Indie-Approach
- Overgrowth dev update, 29 Nov 2008: https://www.moddb.com/games/overgrowth/news/procedural-animation-and-terrain
- Rain World ecosystem, 28 Mar 2017: https://gamedeveloper.com/design/crafting-the-complex-chaotic-ecosystem-of-i-rain-world-i-
- Rain World GDC 2016 summary: https://gamedeveloper.com/art/video-animating-i-rain-world-i-and-its-many-squishy-stretchy-creatures
- Wobbledogs, 4 Mar 2021: https://gamedeveloper.com/design/behind-the-ai-and-physics-of-i-wobbledogs-i-procedurally-goofy-wobbledogs
- Lil Gator Game, 9 Nov 2022: https://gamedeveloper.com/design/the-exaggerated-animations-and-tottering-wobble-bones-of-lil-gator-game
- Lil Gator review (VGC), 14 Dec 2022: https://www.videogameschronicle.com/review/lil-gator-game/
- Lil Gator Steam summary: https://vaporlens.app/app/1586800/lil_gator_game
- DogWalk animations, 3 Apr 2025: https://studio.blender.org/blog/animations-for-dogwalk/
- DogWalk project and logs: https://studio.blender.org/projects/project-dogwalk ; https://studio.blender.org/projects/project-dogwalk/production-logs/?page=2
- DogWalk launch coverage, 13 Jul 2025: https://www.notebookcheck.net/New-cozy-free-to-play-game-tops-Steam-charts-with-over-300-Very-Positive-reviews-just-two-days-after-launch.1057272.0.html
- Cult of the Lamb (Unity), 28 Oct 2022: https://unity.com/blog/games/recipe-behind-smash-hit-cult-of-the-lamb
- Cult of the Lamb (Inverse), 19 Aug 2022: https://www.inverse.com/gaming/cult-of-the-lamb-concept-art-interview-massive-monster/amp
- Don't Starve, Road to the IGF, 10 Feb 2014: https://www.gamedeveloper.com/design/road-to-the-igf-klei-entertainment-s-i-don-t-starve-i-
- Klei animation pipeline (translation of a Klei dev's answer): https://www.cnblogs.com/gentlecoding/archive/2013/03/08/3589401.html
- Klei GDC 2017 talk summary, 2 Jun 2017: https://gamedeveloper.com/art/video-doing-2d-game-animation-the-klei-way
- TOEM Q&A, 9 Jun 2021: https://gamedeveloper.com/design/q-a-designing-the-photogenic-vignettes-and-camera-play-in-snap-happy-adventure-i-toem-i-
- Tunic tech art, 26 May 2022: https://blog.unity.com/games/smoke-mirrors-and-scrolling-textures-behind-the-scenes-of-tunic
- Animal Crossing CEDEC 2020 report: https://www.siliconera.com/nintendo-on-how-animal-crossing-new-horizons-lovable-villagers-were-created/
- Alba, 2 Mar 2021: https://filmstories.co.uk/features/how-we-made-alba-a-wildlife-adventure/
- A Short Hike, 5 Aug 2021: https://blog.playstation.com/2021/08/05/crafting-a-tiny-open-world-a-look-behind-the-scenes-at-the-creation-of-a-short-hike/
- Webbed, 4 Mar 2022: https://gamedeveloper.com/design/swinging-skateboarding-adorable-spider-webbed
- Sable, 25 Mar 2022: https://www.gamedeveloper.com/marketing/how-shedworks-refined-the-art-of-sable-in-pursuit-of-readability
- At Fate's End, 21 May 2026: https://www.creativebloq.com/3d/video-game-design/how-at-fates-end-uses-3d-camera-tricks-to-make-its-2d-art-feel-alive
- Octopath HD-2D, 25 Oct 2019: https://www.unrealengine.com/en-US/spotlights/octopath-traveler-s-hd-2d-art-style-and-story-make-for-a-jrpg-dream-come-true
- Iwata Asks Paper Mario Sticker Star: https://www.nintendo.com/en-gb/Iwata-Asks/Iwata-Asks-Paper-Mario-Sticker-Star/Paper-Mario-Sticker-Star/2-Going-All-Out-With-Stickers-/2-Going-All-Out-With-Stickers--690537.html
- Kirby Ask the Developer: https://www.nintendo.com/sg/interview/arzg/02.html
- Hades character art, 21 Oct 2020: https://gamedeveloper.com/art/learn-how-supergiant-brought-i-hades-i-hand-painted-characters-to-life
- Ooblets devlog 5, 17 Feb 2017: https://ooblets.com/2017/02/devlog-5-a-pretty-good-one-i-think/
- RDR2 horses, 23 Jul 2021: https://www.pcgamer.com/the-mind-boggling-work-that-went-into-red-dead-2s-incredibly-lifelike-horses
- TLOU2 dogs, 10 Jul 2020: https://www.pushsquare.com/news/2020/07/meet_the_adorable_mocapped_dogs_of_the_last_of_us_2
- TLOU2 motion matching talk: https://gdcvault.com/play/1027118/Motion-Matching-in-The-Last
- Ghost of Tsushima wind, 23 Jul 2021: https://gamedeveloper.com/design/using-vorticles-to-simulate-wind-in-i-ghost-of-tsushima-i-
- Ghost of Tsushima grass talk: https://gdcvault.com/play/1027214/contactUs ; secondary summary: https://hashnode.com/posts/what-we-can-learn-from-grass-in-ghost-of-tsushima-renders/69e130b2ffbb787634eb9ef4
- Blightbound 2D toolchain, 11 Mar 2021: https://www.gamedeveloper.com/programming/finding-a-suitable-toolchain-for-animating-blightbound-s-2d-characters
- Spine pricing: https://esotericsoftware.com/spine-purchase
- spine-godot docs: https://eu.esotericsoftware.com/spine-godot.md
- Spine web export forum thread, c. Jul 2025: https://it.esotericsoftware.com/forum/d/28855-can-not-export-web-build-without-errors-with-godot-and-spine2d
- godot-rive: https://github.com/kibble-cabal/godot-rive
- Godot web export (GDExtension, threads, headers): https://docs.godotengine.org/fr/4.5/_sources/tutorials/export/exporting_for_web.rst.txt
- Godot 2D skeletons / cutout docs: https://docs.godotengine.org/en/stable/tutorials/animation/2d_skeletons.html ; https://docs.godotengine.org/en/4.3/tutorials/animation/cutout_animation.html
- Godot 4.4 release notes: https://godotengine.org/releases/4.4
- Godot 4.4 jiggle physics, 10 Mar 2025: https://gamefromscratch.com/godot-4-4-gets-jiggle-physics/
- Godot 4.6 IK, 16 Dec 2025: https://godotengine.org/article/inverse-kinematics-returns-to-godot-4-6/

### Unverified or not found today
- Whether Untitled Goose Game's goose uses procedural animation (no source said).
- Exact Overgrowth techniques beyond the talk abstract (from memory of the talk; re-watch before relying on).
- Cult of the Lamb's animation tool (Spine is often said; not confirmed today).
- Sable's low-frame-rate character animation; Kirby's squash-and-stretch method; Paper Mario's card-flip turn (common knowledge, not in sources read).
- Godot's 2D skeleton page body could not be read by the fetch tool; consult it directly.
- Godot 3D sprite batching in the Compatibility renderer: measure, don't assume.
- One source on SpringBoneSimulator3D says Godot 4.5; the 4.4 release notes and GameFromScratch say 4.4. Either way it is in Godot 4.7.
