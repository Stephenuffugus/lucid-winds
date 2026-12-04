# NOTES-sound.md: Biscuit Bandit, the SOUND lane (4 Dec 2026, evening)

## RESUME (keep this true after every step)
- Branch `biscuit-sound-dec04`, worktree `/tmp/lw-biscuit-sound`, port 8963, scratch `/tmp/biscuit-scratch-sound/`.
- Build and check: `BB_SCRATCH=/tmp/biscuit-scratch-sound tools/check.sh 400 res://main.tscn`.
- DONE: 1 the engine (`game/sound/sound.gd`, `synth.gd`; `game/scripts/sfx.gd` is now a thin front, every old name still plays).
- First cut, in the same commit: the dog's sounds (`dog_sound.gd`) and the air (`air.gd`).
- NEXT: 2 the dog checked by test; 3 the cat and the old lady (`cast_sound.gd`); 4 the board; then `test/sound-rules.mjs` and the sheet.
- I have not heard any of these sounds. Nothing here was listened to.

## Asked of the ... lanes
(filled in as the work goes)

## Shared changes
None. (`game/scripts/sfx.gd` was handed to this lane by the DOG lane tonight; every name other files call is kept: `RATE`, `streams`, `players`, `next`, `played`, `play(name, vol_db)`, `_wav`, `_tone`, `_notes`, `_bark`.)
