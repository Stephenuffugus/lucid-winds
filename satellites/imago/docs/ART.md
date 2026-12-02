# IMAGO: art direction (v1, 2 Dec 2026)

**The owner's words, 2 Dec 2026:** "I want a much cleaner detailed 3D unique, weird dreamlike aesthetic and we can use Astra and
meshy and stuff to make assets as we go ... think Salvador Dali."

This replaces section 12 of the handoff ("Look") and section 7 of ENGINEERING.md as the target look. The flat drawing stays as the
rules prototype: it is how a rule is judged before it is made beautiful. Written by the director (Claude Fable).

## 1. The look in one paragraph
A vast, clean, flat plain under a huge sky, seen from one window. Everything on it is smooth, solid and exact, lit by a low sun
that throws long hard shadows. Nothing is sketchy and nothing is cute: strange things are modelled calmly, like facts. Scale is
wrong on purpose (a potato as big as a house, a spoon as big as a tower). Soft things sag and are propped. Things carry other
things inside them. And one form pours into the next without a cut.

## 2. Rules of the picture
- **Staging:** a low, razor horizon; two thirds sky; a few sharp things far away; one large thing near. Never clutter.
- **Light:** one low warm sun from the side; shadows are long, crisp and blue. The second light is the sky. A third is whatever the
  cast carries (the Usher's lantern).
- **Palette:** burnt ochre ground; sky from deep ultramarine through pond teal `#397B78` to a yolk horizon `#E7B943`; bone white and
  pale lilac for visitors; vermilion `#CF593E` only as an accent that marks (a cap, a band, the mark of a Thing); ink `#27242C`
  for the thinnest legs.
- **Surfaces:** polished, a little waxy, with light leaking through thin and pale things. Fine detail lives in the surface (fish
  scales, a potato's eyes, the weave of a mat), not in noise.
- **The motifs are the game's own, not borrowed pictures:** stilt legs (the Usher, every Thing that grows legs); drawers (a
  visitor carries its stack in drawers: one drawer per Thing, and a lay is a drawer opening); crutches (anything heavy or
  melting is propped); eggs (an Egg on the plain, an egg for a moon); the mat that keeps yesterday's time; still water that
  shows what stands beside it; a hand's shadow crossing before yesterday falls. No picture by any painter is copied.
- **The window frames it:** a dark sill in the foreground, the room unlit, so the plain glows.

## 3. Look study 1 (built 2 Dec)
`look/study1.html`: one page, no assets, real-time. The plain at dusk with two Ushers walking in from the haze, the potato
that watches, the fish melting over its crutch into a sprout, a Walker coming home and stretching up to knock, the egg and its
reflection, the ribs, the far spoon, the egg moon, the mat on the sill. A tap drops a potato; every half minute a hand's shadow
crosses and yesterday's potato falls. Private page for the owner: https://claude.ai/artifact/WFiXzSLtfh5jP8BbvRXeQw
Seen only as stills on this box's software renderer (`/home/codespace/lw-drafts/imago/look/study1-still.png`). NOT yet seen on a phone.

## 4. How it is drawn, and why
Every form is a **signed distance field**: a function that says how far a point is from the surface. The picture is made by
marching a ray for each pixel until it touches a form. Three reasons this suits IMAGO better than ordinary meshes:
1. **A becoming is a blend.** Two distance fields mix smoothly, so a Fish can pour into a Plant with no cut, no shared skeleton
   and no hand animation. The handoff's "nothing pops" comes for free, for all 36 becomings and the ten later families.
2. **Soft, clean and exact** is the natural look of these surfaces: no polygons show at any distance.
3. **The mark travels.** A Thing's mark is painted in its own space and rides through the blend.
The cost is the phone's graphics chip: every pixel does real work. The study draws at a lowered sharpness and adjusts itself to
stay smooth. The game renderer (below) must do better than the study.

## 5. From study to game: renderer R1
**Status, 2 Dec evening:** a first R1 is built and wired to night one (`src/view3d/`, NOTES "R1"): the window is 3D, the table is still the flat board. The cell-by-cell marching below is in; cached far pictures and the 3D table are not.

- **Only what a ray can meet.** The plain is a 7 by 8 grid. For each ray the renderer evaluates only the Things in the cells that
  ray crosses, and visitors by their bounds. Far rows are small on screen and may be drawn from cached pictures.
- **One forms library.** Each family and variant is a function `form(p, pose)`; a Thing mid-becoming is `mix(formA, formB, k)` with
  its mark; a fixture is a form; a visitor is a body with one drawer for each Thing inside.
- **The table is the same world, small.** The model on the table is the same scene drawn again from above at toy scale, under the
  lamp. One world, two readings, and both are 3D.
- **A measured floor.** Name one real minimum phone, and hold 30 frames a second there with twelve visitors and 64 Things, by
  lowering sharpness before anything else. If the floor cannot be held, far Things become pictures of themselves.
- The simulation does not change: the renderer reads the same snapshot and events as the flat one.

## 6. Astra and Meshy, as we go
- **Astra** draws the cast: a sheet for each family and visitor (front, side, three quarters, the mark, how it carries its Things,
  how it sags). Her sheets set proportion and character; this file sets light and staging.
- **Meshy** turns a sheet into a model. A model is then **baked into a distance volume** (a small 3D grid of distances and
  colours), which the same renderer marches and, importantly, can **blend with any other volume**: so a bought model can still
  pour into the next form. Until a family has its sheet, its form is written by hand as in study 1.
- Set pieces that never change form (the room, the far monuments) can stay ordinary models.
- Budget: Meshy's monthly credits; a family costs about 15 credits per try from a picture.

## 7. Next looks, in order
1. **Study 2, a becoming in motion:** one Fish becomes a Plant, grows legs, walks to the glass and climbs onto the shelf, close
   up, with its mark visible through every form. This is the game's emotional centre and the proof of section 4.
2. **Study 3, the whole screen:** the window above, the sill, the table model below as a lit toy of the same plain, the shelf.
3. **R1:** the renderer wired to the simulation for night one.

## 8. Open, for the owner
- Does study 1 feel like the game? What is too tame, what is too much?
- The table: a 3D toy of the plain under a lamp (proposed), or something else?
- The minimum phone to hold the frame rate on.
