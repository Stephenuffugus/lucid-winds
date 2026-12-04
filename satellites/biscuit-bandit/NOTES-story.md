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
