# NOTES.md: Biscuit Bandit, the ROOM lane, then the DOG lane

## Shared changes (DOG lane, 4 Dec morning)
- `game/web_shell/shell.html`: the `#devtag` CSS only (a dark pill behind "In development", text
  brighter). One rule changed, nothing else in the page.

## The DOG lane (4 Dec 2026, morning): a dog people fall for

**One brain, two bodies.** `game/scripts/dog_mood.gd` (class `DogMood`) holds the feelings and
all the "dumb and cute" timing as numbers. `dog.gd` owns one (`dog.mood`), feeds it what the dog
is doing each physics frame, and sends its output through `body.set_channels(c)` before
`body.animate(...)`. The body of shapes (`dog_body.gd`) only shows the channels.

**The mood call:** `dog.set_mood(name, strength := 1.0, seconds := 0.0)`, names `pleased`,
`excited`, `proud`, `curious`, `guilty`, `sleepy` (`""` or `neutral` clears; an unknown name is
ignored). seconds 0 HOLDS the mood until the next held call; a timed call shows over the held
mood, then gives way to it (decision: so a lane's held mood survives the dog's own quick
reactions). Each mood also gives the dog a voice (`yip`, `huff`, `whine`, `yawn`, in `sfx.gd`).

| mood | tail | ears | eyes, brows |
|---|---|---|---|
| pleased | loose wide wag, a little up | hanging | squeezed happy |
| excited | the helicopter (spin) | lifted | a little wide, brows up |
| proud (the base mood while carrying) | high and stiff, quick small wag | lifted a little | a little happy |
| curious | straight out, still | the ALERT ear (right) up, head tilt | brows raised |
| guilty | tucked | flat back | worried brows, eyes up, wide when caught |
| sleepy (the base mood after 16 still s) | low | drooping | heavy lids |

**What the game already calls:** a food brought home: excited + zoomies. The watcher's "Hey":
guilty, eyes wide. A bark the watcher answers: pleased. The watcher says "Hm" within 8 m: curious,
head tilt (it alternates sides), ears lift. Carrying: proud. Standing still: the idle chain.

**Channels sent every frame** (all of the contract's list): `ear_l ear_r ear_alert ear_flip
tail_height tail_wag tail_rate tail_spin head_tilt look blink eye_wide eye_happy brow pant skid
scrabble scratch lie shake`. **Added (never renamed):** `roll` (0 to 1, the dog tipped onto its
side after the tail chase). `look` is absent when there is nothing to look at.

**Dumb and cute, with the numbers** (all constants in `dog_mood.gd`; none takes control longer
than 0.5 s: the rule tests press the stick and count frames):
- sprint from a stand on a smooth floor (not the rug): paws scrabble 0.35 s at 25% grip;
- a turn more than 60 degrees off at a sprint: the back end swings wide and the dog slides on
  the old line for 0.45 s;
- let go after running: it slides, then sits down too late (0.5 s, drawn only);
- a person talks nearby: head tilt 1.6 s;
- still 6 s: scratches an ear (1.6 s); 10 s: chases its tail (1.5 s, spinning on the spot), falls
  over (1.3 s), its ear flips inside out; 16 s: lies down; 22 s: asleep. Any touch: up at once;
- a food home: zoomies, a tight fast loop for 2.4 s, only while the thumb is off the stick;
- running 1 s or more then stopping: pants (not with food in the mouth);
- the first and then every third hard landing (a hop onto furniture counts), or the tail-chase
  fall: one ear inside out until a head shake (1.5 s still, or 5 s at most).

**Ears on springs** (`dog_body.gd` `_animate_ears`): two segments per ear, driven by the head's
own acceleration in the body's frame: they stream back as the dog speeds up, the outside ear
swings out on a turn, they flap on the trot's bounce, lift when it hears, flatten when scolded.

**Eyes:** look at food in reach, at the person who spoke or caught it, at the way ahead, and at the
camera during the portrait; blink every 2 to 4.5 s; wide when caught; squeezed when pleased.
**The portrait** (`follow_cam.gd`): five still seconds (no thumb, no camera touch, not under the
table, not in the opening frame) and the camera drifts round to the face over about 3 s; the
first touch ends it, and the dog runs off away from the lens so the follow swings in behind.

**The mouth:** carried things hang from `body.mouth`; the loaf crosswise sticks out both sides,
the sausages hang from the LEFT corner (the right corner moved the string off the coat stand's
catch radius in the snag test), the head tips back under the platter, a bark lifts the nose,
drops the jaw wide and jolts the body; panting shows the tongue.

**The body of shapes** is one skinned mesh on a Skeleton3D (28 bones, rigid binding, one
material with vertex colours): **1 draw call (2 with its shadow), 5,948 triangles, 28 bones.** The look
table (candidate A) is at the top of `dog_body.gd`. The bones are a RenderingServer skeleton set every frame
from the pose tree below (a Skeleton3D node drew only the rest pose in the web build: PIPELINE
lesson 10). `?pivots=1` builds the same dog as one mesh per moving part (28 draw calls), a
fallback if a phone ever shows the dog stuck in its rest pose.

**Numbers, measured 09:10** (`test/measure.mjs`, 844 x 390, the whole room scene, shadow pass
included): draw calls **179** (was 249 with the old dog of 26 meshes), triangles 44,630 (was
51,886), objects 201 (was 271). The dog alone: 1 mesh, 1 surface, 1 draw call plus 1 in the
shadow pass, 5,948 triangles. The scene is still over the 150 draw-call budget: the room, the
cook and the screen controls are the rest (not this lane's job this morning; the cook is the
next big one, built of pivots like the old dog).

**The pose tree (for the merge):** the body keeps the old body's node names and places
(`model`, `head`, `jaw`, `ears[2]`, `hips[4]`, `knees[4]`, `tail[5]`, `mouth` under `head`); the
body poses those nodes, anything outside may change them after `animate()` (the SNIFF lane's
`garden_main.gd _pose` does), and the bones copy them in `_process` (priority 100, after
everyone). Checked headless at 08:52: the SNIFF garden scene and the STREET scene, each with
this dog, run 400 frames with no script error. The STREET lane's shadow thinning finds the one
mesh and switches its shadow off as before.

**What I saw in the dog sheet** (`sheets/dog-sheet.png`, first whole at 09:27, parts re-shot
at 09:40 and 09:50 as the box got busy, opened each time; the poses are set by
test hooks: real moods and channels, the same body code the game runs):
1. Reads: from behind at a trot the tail curls up and one ear flies out; curious has the alert
   ear straight up with its pink lining and the head tilted; guilty has the head down, the eyes
   looking up and worried brows; asleep lies flat with the chin down; proud carries the loaf
   across the jaw, sticking out both sides, tail high.
2. Would a seven-year-old want to hug it? Not yet. What stops them: the legs were thin sticks
   with blocky pale socks (now a little thicker, coat coloured, pale paws only); the body is separate lumps (a seam at the neck, a chest ball, a rump
   ball) with no fluff; the nose is a big black ball; the beard tufts read as white blobs.
3. The guilty ears stood up like little horns (the dropped head tipped them up): FIXED (they lie
   back along the neck), re-shot 09:50: they read as pressed back.
4. The alert ear is tall, like a rabbit's. Lowered to 2.35 rad with the tip folded over more
   (re-shot 09:50): better, still tall. Next: a shorter second flap only while alert.
5. Asleep: the hind legs stretched out behind like a frog's. FIXED (tucked under, the tail wraps
   round, re-shot 09:40). The sheet's camera cuts the head off in that picture (framing only).
6. Mid-skid reads only as "turning": the back end's swing is small at this camera.
7. Opening frame (09:20): the dog hides the sausage outline at the bed's east end; the left wall
   is still pale yellow in the sun.

**Gait names:** the body still says `gallop` for the sprint gait (the contract's comment says
`sprint`). Kept: every lane's copy of the rule tests checks `gallop`; a rename would break the
merge. The HERO body may say either; nothing in the brain reads the gait name.

**Test hooks** (debug, `?test=1` or headless only): `mood`, `shot` (a dog-relative camera),
`pose` (channels held over the brain's, pictures only), `move`, `stop`, `say`, `caught`, `hud`.
`test/dogshots.mjs open|sheet` takes the opening frame and the dog sheet.

---

# Part 2 "a dog in a room" (greybox), the ROOM lane

The design team's first question: movement, camera, grab and drop, one watcher, in a
furnished room. Is it fun with nothing to do but be a dog? This is that room. The game was
invented by a child ("the young designer"). Working title, not cleared: `GAME_TITLE` in
`game/scripts/game_info.gd`. The dog has no name on screen (the design's name is not cleared).

## Canon numbers used (from design_v3, 00_CANON and 01/04)

| What | Value used | Where in code | Source |
|---|---|---|---|
| Walk / trot / sprint | 1.6 / 3.6 / 7.0 m/s | `dog.gd` WALK, TROT, SPRINT | C§2.1 |
| Turn rates | stand 360, walk 300, trot 260, sprint 150 deg/s | `dog.gd` TURN_* | C§2.1 |
| Jump | 0.9 m standing, 1.1 m from a sprint | `dog.gd` JUMP_H* | C§2.1 |
| Coyote / buffer | 0.12 / 0.15 s | `dog.gd` | C§2.1 |
| Standing shape | horizontal capsule r 0.22, length 0.80 | `dog.gd` _ready | C§2.2 |
| Withers, nose to tail base | 0.50 m, 0.80 m | `dog_body.gd` | C§2.1 |
| Mouth reach | 0.6 m (0.62 used) and 0.32 m up or down | `dog.gd` REACH | C§2.1 |
| Carry: loaf, sausages (class M) | speed x0.85, jump x0.8, bark muffled to 5 m | `item.gd` setup | C§4.1 |
| Carry: platter | speed x0.5, no jump, bark blocked | `item.gd` | C§4.1 XL numbers, carried not dragged (see decisions) |
| Gap check | crosswise length must fit the gap; end-first section fits | real collision proxies | C§4.1, 01 §2.3 |
| Rotation | two orientations, a snap, offered at the gap | `dog.gd` turn_item | 01 §2.3 |
| Snag | tagged posts only, a short yank, auto release, never drops the prize | `item.gd` CATCH, 0.35 s pin, 0.4 s yank | 01 §2.3 |
| Eye cone | 55 deg half angle, 14 m, 15 deg down | `watcher.gd` | C§6.3 |
| Fill | 50/s at 5 m or nearer to 10/s at 14 m, sprint x1.5, decay 15/s | `watcher.gd` _sight | C§6.3 |
| Taking while seen | instant | `watcher.gd` on_dog_grabbed | C§6.1 |
| Under-table cover | blocks the eye cone | `room.gd` cover_rects, `watcher.gd` | 01 §6.4 |
| Bark | 14 m lure, 2 s cooldown; the watcher turns and looks 3 s | `dog.gd`, `watcher.gd` hear_bark | 01 §3.1, §6.2 DISTRACTED |
| Camera Explore | boom 2.6, pivot 0.55, FOV 70, pitch -8, spring 6 Hz | `follow_cam.gd` MODES | C§11, 04 §2.1 |
| Camera Sprint / Heavy | 3.2/0.6/80/-10/4 Hz, 2.9/0.6/70/-10/5 Hz | same | C§11, 04 §2.1 |
| Tablecloth Cam | boom 1.1, FOV 72, pitch +2, table top within 1.2 m fades to 20% | same | C§11, 04 §2.2 |
| Camera collision | 0.12 m sphere cast, in at once, out over 0.5 s, never under 0.7 m | same | 04 §2.2, C§11 |
| Auto-centre | after 2.5 s idle, always on (Simple) | same | 04 §2.1 |
| Simple Controls | left stick move; A grab/put down; B hop; X bark; Y sit; RT run | `ui.gd`, `input_setup.gd` | C§13.1 |
| Keyboard | WASD move, Shift sprint, Alt walk, E or left click grab, Space jump, Q bark, R sit (Be Cute base pose), T turn item | `input_setup.gd` | 04 §6.2 (T for turn is ours) |

## Decisions made alone (with the reason)

1. **Engine Godot 4.7.2**, the newest stable on the official list (the brief's ruling).
2. **Only the no-threads web template is fetched**, cut out of the 1.28 GB archive by HTTP
   Range; its SHA-256 pin is ours, taken from the officially checked archive (ENGINE.md).
3. **Self-contained editor mode** (`_sc_` file) so nothing lands in the home folder.
4. **The build copies `game/` to scratch** and imports there: the `.godot/` cache never sits in
   the repository. The `*.gd.uid` files Godot writes are committed.
5. **No service worker** in this brief: caching a 40 MB engine while it changes daily would
   serve stale builds on the owner's phone. Add one when the engine is pinned for release.
6. **Icons are one SVG** (`web/icon.svg`): the brief commits no binary asset.
7. **The privacy page names no contact address**: the house rule says add none, and this
   game has no page yet. Add the studio's address when the game gets a public page.
8. **Platter is carried, not dragged.** Canon makes a platter XL (always dragged); the brief
   says "slow, and the food slides if the dog sprints". Used XL speed (x0.5) and no jump,
   carried by the rim. The three buns slide ONLY while sprinting (its bounce and turns); a
   walk or trot, and even a bump into a wall, never spills them. A fallen bun lies where it
   fell and can be carried home on its own (class XS) to fill its outline on the bed.
9. **"Hey" makes the dog put the food down** (a guilty 1.3 s crouch), then the watcher walks
   over, picks it up and puts it back where it was. Canon's forced-drop list does not name
   this; it is the gentlest reading of "takes it back" for a room proof.
10. **The door is a narrow cottage door (0.70 m) left ajar at 62 degrees**, leaving 0.57 m.
    The dog (0.44) and the round platter (0.42) pass; the loaf crosswise (0.62) catches and
    the Turn button appears; end-first it passes. An earlier 0.88 m door at 38 degrees made
    the passage a sharp diagonal that jammed the platter: a test caught it.
11. **The loaf is 0.62 m** (canon's M class says up to 0.55); longer so it can catch on a gap
    the dog fits through. Its class numbers stay M.
12. **Turning the loaf is a button (Turn / T / a shoulder button)**, shown only while carrying
    it, pulsing after it catches. Canon offers auto-turn at marked gaps in Simple Controls;
    left off here because the catch-and-turn IS the joke the brief asks for.
13. **Snags are an authored catch**: a dragged link within 0.25 m of a tagged post (table legs,
    chair legs, the coat stand) pins to it for 0.35 s and yanks the dog 0.4 s, then pops off
    (1.5 s cooldown). A pure physics wrap almost never happened, so the catch radius is wide.
14. **A coat stand** stands on the way from the door to the bed: a snag post for the sausages.
15. **The bed is on the north wall** and the first camera looks north-east from behind the dog,
    so the bed (with three glowing shapes of the foods, rising motes) and the door ajar with
    the kitchen beyond are both in the first frame. "Outlines" are drawn twice: flat outlines
    on the cushion and see-through glowing shapes of each food, because flat lines are
    unreadable from across a room at dog height.
16. **The camera only swings in behind while the dog runs roughly away from it.** Running
    sideways or toward the lens it holds still. Without this, a thumb held to one side
    chases a turning camera round in circles (found by the touch play script).
17. **The door assist** (Simple Controls) eases the dog onto the line through the gap only when
    the dog is already lined up and the thumb points through it.
18. **No omni lights.** The Compatibility renderer draws every object again for each omni
    light that reaches it. One sun (one orthogonal shadow pass) plus ambient. The bed glows by
    its own unshaded shapes and motes.
19. **Static shapes are merged by material** at start (`Mk.merge_meshes`): the room went from
    about 300 mesh instances to 28; the dog and the watcher merge per animated pivot.
20. **Test hooks:** `window.bbQuery(cmd, arg)`; `debug` commands work only on `?test=1` pages or
    headless; `?catchup=N` lets physics take up to N steps per drawn frame (software-drawn test
    browser only; the game's rules stay 60 steps a second).
21. **Words on screen:** "Hey", "Hm", "Aww", button labels, one keyboard line that fades, "Press
    T to turn the loaf" for keyboard players, "All three are home." and "Play again".

## The watcher's routine (fixed, no randomness)

Work at the counter facing it 7 s; "Hm" (0.8 s, the head turns first); turn and look over the
kitchen 3.5 s with a head sweep; walk to the sink; face it 6 s; "Hm"; look 3 s; walk back.
Beside the cook (the stool, the loaf) the dog's head is inside the cone while they chop: take
the loaf while they are at the sink. The table hides the sausages' end from the work spot.

## What I saw wrong in the pictures (opened, 844 x 390 and 390 x 844)

Shots are in `/tmp/biscuit-scratch/shots/` (scratch; re-make with `test/shots.mjs`).

First set (06:30):
1. **Second one:** dog, bed, coat stand, the door ajar with the kitchen beyond all read. But
   the three shapes on the bed are small from the start view; the motes did not show.
   FIXED: the bed's rim now glows gold and pulses, motes are bigger. Still small: a stranger
   reads the goal from the tracker at the top first, the bed second.
2. **Walls washed out to white** where the sun hits the kitchen walls. FIXED: sun 0.9,
   ambient 0.78.
3. **The camera passes very close to the coat stand** (second ten: the pole fills the left
   third). NOT FIXED: thin poles do not push the camera; a fade for near props is the fix
   (04 §2.2 "occluders dither").
4. **In a corner the camera is squeezed by walls** (the sausage swing shot: a wall fills half
   the frame). NOT FIXED: canon's Corner Cam (04 §2.3) is the answer; not built.
5. **The "Hey" shot pointed away from the cook** and the under-table and swing shots overshot
   their spots: set-up mistakes in `test/shots.mjs`, FIXED there.
6. **Upright:** not broken, but the dog is small and half the screen was ceiling; the goal
   tracker overlapped the "In development" line. FIXED: upright the camera looks further
   down and the tracker sits lower.
7. **The loaf in the dog's mouth is hard to see from behind** (a thin pale stick). FIXED
   (darker crust, a little thicker); not yet re-shot at the time of writing.
8. The kitchen at dog height is all chair legs and table legs: the signature image the design
   asks for. The hanging sausages read well from under the table.

Second set (07:04, after the fixes above):
9. **Under the table** (Tablecloth Cam engaged, table top faded): the dog framed by chair and
   table legs, the cook beyond at the counter. The best picture of the day. Wrong: the sausage
   string hanging off the table end cuts across the top of the frame, right through the dog's
   head; and the kitchen floor washed out to near white. Floor FIXED (darker tile); the
   sausages NOT fixed (move their home along the table edge, or fade near props).
10. **"Hey":** the cook points and says "Hey" while the dog stands at the bench with the
    platter and its three buns. Wrong: a yellow "?" sat on top of the word. FIXED (no "?"
    while a word shows), not re-shot.
11. **Sausages mid swing:** the string trails out to the side behind the trotting dog. Reads.
    The camera is low and a dropped loaf glows in the foreground (left from an earlier set-up).
12. **Second one** again: the bed's gold rim is still too thin to see from the start view.
13. **Upright, second ten** (after the tilt): the tracker clears the "In development" line.
    Still: the dog is small and a third of the screen is ceiling. Upright keeps the width's
    70+ degree view, which makes a very tall vertical view. Playable, not good: a closer
    upright camera (or a narrower width view) is the next try.

## Facts to check
None shown to the player.
