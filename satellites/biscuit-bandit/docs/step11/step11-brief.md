# Biscuit Bandit: step 11, "friends below and above"

For the box director (the session that wrote STEP10-PLAN.md and queued briefs 113 to 119). Written 5 Dec 2026 about 14:00 UTC by Claude in Duet from Stephen's two Drive docs of 4 Dec ("The dog's first neighbourhood" and "The dog's animal friends and three layers"), your STEP10-PLAN.md and briefs 113 to 119, and the Lucid Winds Quality Bar Claude Doc (https://claude.ai/artifact/N3GJhj921RNPWUeGCrohPd).

This does not replace step 10. Step 9 goes first, then step 10, as briefed. Turn this into your lane briefs for the round after step 10, in your own format, behind step 10's .done. Planning stays with Fable, building with Opus, as Stephen set.

Updated about 22:00 UTC the same day with the animation playbook folded in (docs/animation/ANIMATION-PLAYBOOK.md in this drop), after Stephen said the game "looks still".

It comes with ready work, all in this drop: docs/step11/ (STACK.md, step11-design.md, MESHY-PROMPTS-STEP11.md, ASSET-LIST.md, this brief), and drop-in/game/ (friends/ with the new life/ layer, layers/, look/) with its README, a small test project (drop-in/test/, drop-in/project.godot) and the check tools (drop-in/tools/). The drop-in has now run in real Godot 4.4.1 and 4.7.1 (Compatibility renderer): three small faults were fixed (docs/animation/step11-check/FIXES.md), every contract in the README passed a smoke test, and all scripts are clean with Godot's default warnings treated as errors. It has not run on a phone or inside the game yet.

## Read first: the animation playbook
Stephen's word on step 10 was that everything "looks still". From this round on, every Biscuit Bandit lane reads docs/animation/ANIMATION-PLAYBOOK.md before it starts and passes its section 9 checklist before it calls a lane done. For this round that means:
- The dog moves to one skinned mesh on a Skeleton3D built in code, driven by the life kit (docs/animation/proof-project/kit/, copied into game/life/): springs, gait by distance, look-at, breathing, squash. Her public contract stays the same. If step 10's DOG lane already did this, keep it; if not, it is the first lane of this round.
- The crow, mole and otter use the life layer in drop-in/game/friends/life/ (already wired: each friend adds a `Life` child in `_ready()`). Same 2 draws and triangles each; blend shapes go from 4/3/3 to 7/5/7.
- One shared wind (global shader uniforms, playbook 4.9) moves the grass, bunting, washing, curtains, leaves and smoke, and in this round the brook's surface, the reeds by it and the roots below.
- Read config/features in project.godot first and put the Godot version in line one of every release note.

## Fit with your own plan
Your log says "pick your dog at the start" belongs to step 11 (WORLD takes `KindsDress.open_chooser`, STORY keeps the kind in the save). Keep it; this brief does not replace it. The friends, the layers and the life layer touch none of the same files. If the round is too big for six slots, build the chooser and the crow first, then the mole and below, then the otter and the brook. The city plan is untouched: all of step 11 happens in Home.

The longer plan for quests, puzzles, unlocks and collectibles is in docs/design/QUEST-BIBLE.md (with a blank QUEST-CARD-TEMPLATE.md). Step 11's crow, mole, otter and lost balls are its first cards (home_02 to home_05).

## Why
Step 10 gives Stephen one evening he can live in. Step 11 makes that corner deeper, not wider: the same street with a floor under it and a sky over it, and three animal friends who open them up. His doc names the five best moments; three of them land in this round.

## The one job
Within one evening, without the drawer, a player can:
1. Meet the crow on the old lady's chimney, win it over in four steps, and Bark to call it down: it knocks a lost ball out of the gutter, the ball rattles down the tiles, bounces off the water butt and lands at her paws.
2. Find a fresh molehill on the green, lie nose to nose with the mole, and from then on go below: side-on through the tunnels, up through the jam cellar, and out of the coal hatch into the back lane wearing the iron lid like a hat.
3. Find the otter in the new brook in the lock-up yard, win it with splashes and its mud slide, and swim through the old brick tunnel under the street while the child's face looks down through the drain grate and laughs.
4. Bring the first 8 of 24 lost balls home to the tin bath by her kennel.
The step 10 evening loop still works exactly as before; the friends are things she finds on the way, never a gate in front of it.

## Gate on Stephen's answers
The five questions in his animal friends doc are still unanswered. Build on the designer's recommendations, as step10 did, and say so in line one of every release note: lost balls are what she collects (24, the first 8 now); the crow comes anywhere outdoors, the others only at home; below is seen from the side; there is a brook for the otter; the crow replaces the squirrel. Each one is a single constant or table row in the drop-in (the README says where), so his real answer costs a line. If he answers before the round starts, his answer wins.

## New contracts (step11-design.md has them in full)
- Group `friend`: `kind()`, `can_help_at(p)`, `help(target)`, `friend_step()` (0 to 3), plus the step 10 `hello_kind()`, `on_day_part()`, `save_state()` / `load_state()`.
- DOG's Bark emits `barked(position)`; game/friends/friends.gd sends the nearest friend that can help and asks STORY to show its face (`show_friend_face(kind)`).
- Group `helpable` with `help_kind()`: `fetch`, `unbolt`, `tunnel`, `swim`. Group `lost_ball` with a fixed `ball_id`, also in `remembers`.
- game/layers/layers.gd: `current_layer()` (`below`, `ground`, `above`), signal `layer_changed(layer)`, a 0.4 s soft earth iris going down and up; game/layers/side_cam.gd for the side-on view.
- TOWN's `ground_kind()` gains `earth`, `water`, `slate`, `brick`.
- New folders only (game/friends/, game/layers/, game/look/): no step 9 or 10 lane's files change except the one-line hooks the README lists per lane. Guard every cross-lane call with `has_method` / `has_signal`.

## Graphics
- **Adopt the look test first** (in real Godot it is close in mood to the proof but not a match; see docs/animation/step11-check/FIXES.md part 4 and its comparison sheet). Known differences to tune: the midday sky washes to white (set `fog_sky_affect` to about 0.2), the bunting is pale, the night lamp halos are small, the dog reads darker and more orange, distant brick and cobble shimmer, and the full look costs 68 to 84 draws (the light look 21), not about 40. game/look/ holds the step 10 "one look" as code: a LOOK table with one row per part of the day (sun, sky, fog, lamps, windows, rim, and the grade), a full-screen grade with vignette, lamp pools and contact shadows at one draw call each, a rim glow on her that still reads under the moon, and the nap dream (the street melts in soft drips and her lunch floats by as a sandwich, a teacup and a biscuit). WORLD opens look_test.tscn, presses F6, compares with proofs/look-sheet.png, then adopts or beats it. Every number in LOOK is a pick; tune it on a real phone.
- **The friends read at phone size:** the crow's one white feather, the mole's pink star nose and spade hands, the otter's pale chin and flat tail (proofs/friends-sheet.png). Each 2 draw calls, under 1,200 triangles, with idle life by blend shapes (head tilts, blinks, flaps), never frozen.
- **Below is a little magic trick:** cut like a cake, earth bands, roots, stones, a worm; glow-worms at night, the light under the kitchen door in the cellar. It keeps the street's grade and time of day.
- **One new weird touch, kept small:** the coal-hatch lid stays on her head as a hat until she shakes; the crow's shiny gift on the kitchen step each morning.
- **Budget holds:** the street with the cast and the crow under 150 draws and 60,000 triangles (the squirrel's removal pays for the crow); below under 60 to 70 draws and 20,000 to 25,000 triangles.

## Feel
- The playbook's ten rules hold for every friend: never fully still, nothing on the same beat, eyes lead and tails follow, springs not lerps, reactions beat loops.
- The crow hops, never walks (the life layer's idle hops: crouch with squash, push-off, stretch, landing squash and a tail flick); its head turns in quick held jerks; a bark flicks its wings out and they ring shut. Lengthen that wing flick from about 2 frames to 5 to 8 with a spring: in the check it was easy to miss. On a narrow perch set meta `hop_range` = 0 on the `friend_spot`.
- The tile bounce clicks rise in pitch; the catch of its bottle top gets a short hit-stop (playbook 4.11, `juice.hit_stop`).
- The mole twitches its hill and dips before it pops up with an overshoot. Make it come up out of a dark hole in the hill, not on top of it (a hole decal and an out depth of about -0.04).
- The otter bobs on a slow spring and rolls with overshoot. Its ear and whisker lag cannot be seen at game distance: make the ears bigger or drop the lag. Keep blend-shape head turns under about 30 degrees (the head shortens beyond that).
- Going below: anticipation (she noses the hill for 4 to 6 frames), the iris, and she is already mid-stride when the side view opens. The side view is where her gait reads best: check footfalls there.
- Swimming: she paddles with her head up, ears float, the otter rolls on its back beside her.
- A sulking mole (she dug its hill) is a cross puff of earth and a closed hill for a day, never a fail.

## UI
- A friend's face shows on screen only when Bark would bring it here and it can help.
- Friend steps on the faces and in the world: a black feather in her basket, a ring of daisies round the molehill, a smooth stone on the kennel roof.
- The goal line names the friends only after she has met them; a small ball count by the tin bath, not a HUD counter.

## Sound
Three sounds per friend (crow caw, flap, tile click; mole snuffle, patter, pop; otter chirp, splash, slide), 5 to 10% pitch variation, all names in one const at the top of each friend file. Below gets its own bed (drip, the street muffled overhead, a train through the earth); the drain grate lets the street in as she passes under it.

## Proof before release
- The playbook's section 9 checklist in the release note, each box ticked or its reason given.
- A before and after capture of the same scripted beat with the life layers off and on (the `--still` switch, as drop-in/test/friends_alive.tscn does), plus one 8-frame strip of consecutive frames of a crow hop.
- An 844 by 390 sheet: the crow's ball down the tiles, nose to nose with the mole, the side-on tunnels, the hat out of the coal hatch, the brook tunnel with the face in the grate, the tin bath with 8 balls; each at two parts of the day.
- The budget table for the street with the crow, and for each below view.
- Rule tests: Bark with no friend able to help does nothing odd; going below and coming up never leaves her in the earth; a fresh save, a saved friend step and a dug molehill all survive Continue.
- The Quality Bar's Done checklist, with any open box in the release note with its reason.

## Not in this round
The frog, the puppy, the puppy-plank-crow-train moment, the other 16 balls and the whole street playing at the end (step 12). No Meshy spend (the life layer is code and costs nothing): MESHY-PROMPTS-STEP11.md has the prompts, the costs as read on 5 Dec and a batch 1 that waits on Stephen's yes. No outside assets, no deploy, no push to main; Stephen sends the deploy line.

## What comes later (for your notes)
Meshy can now rig a four-legged dog with a walk (web app "Quadruped Dog" rig, 0 credits as listed on 5 Dec). If Stephen says yes, the rigged dog replaces the code body in its own round, with run and sneak from Meshy's clip library or code; the crow, mole and otter stay code-built until a code shape looks poor.
