# NOTES-story.md: the STORY lane (the old lady's corner, the mission "Her lunch")

**Early report (17:05 UTC 4 Dec, replaced at the end):** the corner (`res://story/corner.tscn`) and the
whole mission play end to end with a driven dog in headless rule tests, all three turns, friendship kept
in `user://story.json`; 16/16 story rules (`node test/story-rules.mjs`). Not yet looked at in a browser.

Branch `biscuit-story-dec04`, worktree `/tmp/lw-biscuit-story`, scratch `/tmp/biscuit-scratch-story/`
(`BB_SCRATCH`), port 8961 (`BB_PORT`), start scene `res://story/corner.tscn` (`BB_SCENE`).

## Asked of the dog lane
1. A quiet walk flag `dog.quiet` (true while the stick is pushed part way). Read in ONE place:
   `game/story/dog_verbs.gd quiet()`. Tonight: ground speed at or under 2.0 m/s.
2. A soft bark `dog.bark_soft` (true for the bark just given). Tonight: a bark given sitting or standing still.
3. Paws up on a table edge: `dog.paws_up(at: Vector3) -> bool`. Tonight the dog stands on the box under
   the window (or on her chair) to reach the plate; her table is solid to the dog up to 1.32 m.
4. A still, friendly greeting pose: `dog.greet(seconds)`. Tonight: `happy_t` and the mood "pleased".

## Shared changes
None. Every file of this lane is in `game/story/`, `test/story-*.mjs` and this file.

## For the WORLD lane (the 20:45 take)
To put the corner in the phone build: one line in `world_main.gd` PLACES,
`{"id": "corner", "name": "Her corner", "scene": "res://story/corner.tscn", "painted": true}`.
The corner re-registers its bridge commands when it re-enters the tree; its save is `user://story.json`.
Bridge: `story` (state), `story_reset` (clear what is kept), `story_next` (the mission comes round now),
`debug` (test pages only: `?test=1`), `p` (a tiny pose).

## The place: the old lady's corner (`game/story/corner_world.gd`, every number a constant there)
About 20 by 26 m of play inside a closed ring, x east, z south. Her cottage (x -6..2, z -9..-4): ONE
real room (x -1.75..1.75, z -8.75..-4.25) with her table by the open side window, her chair facing the
window, the big plate with her lunch, a box under the window inside (the dog's way down from the sill),
a dresser of plates, the range with a kettle, her knitting basket, a rag rug, a clock, a shelf of jars,
and a back door with a big cat flap. A front window shows her eating from the pavement. Front garden: a
low wall with an open gate, a flagstone path to her front step (mat, slippers, milk bottle), her pots
with the watering can by the step, the cat's saucer, her basket, a bench, a bird bath, beds of flowers,
a gnome by the hedge, her ball of wool on the lawn. The side passage (x 2..4): the water butt under the
window, a drainpipe, a bucket, a hose, an ivy arch at its mouth. The back garden: coal bunker, a shed, a
bin, the washing post. The cat's wall (x 4..4.3, 1.25 m, too high for a dog) with its sunny spot near
the front and a dog-sized hole at the back into the dog's own yard next door (kennel, bowl, ball, a
chewed slipper, a tree): HOME. The street: pavement, a lamp, a postbox, the road closed at both ends with
planters (a play street, as in the town), the houses opposite (doors, mats, a milk crate, a bike, bins,
a herb trough, the fish parcel on a doorstep). Beyond: roofs on every side, trees, a spire, hills.
The dog never stands on her table (solid to the dog up to 1.32 m; the camera and her eyes pass).

## The mission "Her lunch" (data: `StoryData.MISSIONS["her_lunch"]`)
Steps: friend (make friends with the cat) -> lead (lead it to her step; she comes out) -> take (in and
take the lunch while she fusses) -> away (take it home and eat it). Being seen ("Tut tut") goes back to
lead. A step moves on when ANY of its "until" facts is true, so a friend cat skips the first step.
Done: a stamp, the count goes up and is saved, "Done for today" on the panel; it comes round again after
`wait` seconds (60 tonight), the ONE line in `StoryMission.due()` that "tomorrow" replaces.

### How each repeat changes (the turn is picked by how often it has been done)
| Done before | Turn | The way in | She is a little wiser | She is a little fonder |
|---|---|---|---|---|
| 0 | window | the open side window: butt, sill, the box inside | fusses over the cat 24 s | |
| 1 | flap | the window is down to a crack; the cat flap in the back door is open | 21 s at the door | (a friend pats instead of shooing, from any turn) |
| 2 and on | small_plate | the cat flap, as above | 21 s | a small plate on her step with a sausage for the dog, milk in the cat's saucer. Eating that is the kind way to finish (she says "There you are"); taking the big plate anyway still finishes, costs a heart of hers, and she says "Oh, you" instead of laughing |

## Friendship (0 stranger, 1 knows you, 2 friend, 3 best friend; kept in `user://story.json`)
| Resident | Raised by (once a day each) | Lowered by (never under 1) | What each level changes, that a player can see |
|---|---|---|---|
| the cat | coming near slowly (1), sitting near it and waiting (2: it comes down, rubs along the dog, "Purr"), bringing it a fish (3) | | 0: runs from a run within 5 m, a dog walking right up, or a bark within 9 m. 1: only a run within 3.2 m or a bark. 2: comes down to a bark or a sitting dog within 5 m and follows. 3: comes down as soon as the dog is near; waits 6 s longer on her step (her window is 6 s longer) |
| the old lady | sitting for a pat by her (at her door, or on her sill when a friend), bringing back her ball of wool to her basket ("Thank you, dear") | caught ("Tut tut"), the big plate on the small plate's day | 0: "Shoo, shoo" from her chair, the dog is hopped back out. 1: "Off you get, you". 2: "Hello, you" and a pat; the dog may stay on the sill (the plate still stays with her). 3: as 2, and she waves and says "Hello, you" from her chair when she sees the dog in her garden |
The panel shows each resident met with a face and three hearts; a heart that has just filled pulses.

## How to add a mission (about fifty lines, without touching "Her lunch")
1. In `story_data.gd` MISSIONS add an entry: title, wait, turns (at least one, `after: 0`), steps.
2. Each step: `id`, `say` (a few words for the panel, `say_turn` per turn), `until` (fact names),
   optional `back_if` + `back_to`, optional `enter` (names of `do_<name>()` calls).
3. `fail_if` + `fail_to` for "the try is over"; `on_done` names a `do_` call.
4. In the place's script add the facts it names to `fact()` and the `do_<name>()` calls.
5. Make a `StoryMission.new(id, place, save_file)` and call `tick()` every frame (as `story_main.gd`).
## How to add a resident
1. In `story_data.gd` RESIDENTS add: who (a role, never a name), rests, raise {act: {min|add}},
   lower {act: {sub}}, levels (four lines of what each level changes).
2. Its script asks `story.level(id)` and acts on it; tells `story.raise(id, act)` / `story.lower(id, act)`.
3. `story.meet(id)` when the dog first comes near: it appears on the panel (add a face in `story_ui._face`).
