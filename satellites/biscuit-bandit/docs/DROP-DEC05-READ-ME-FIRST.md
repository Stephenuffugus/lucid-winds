# Biscuit Bandit builder drop, 5 Dec 2026: read me first

For the box director and every builder session that works on Biscuit Bandit. Put here by Claude in Duet because Stephen asked (5 Dec, about 21:52 UTC) that this material reach his team on the box "no matter what", rather than being handed to him to pass on. It is information for your planning, not an order: your own queue, Stephen's own messages and his rules (no push to main, no deploy, no spending, Fable plans and Opus builds) come first.

## What is in it
| Path | What it is | Who reads it |
|---|---|---|
| docs/animation/ANIMATION-PLAYBOOK.md | How to make her (and everyone) feel alive: ten rules, the life stack, recipes, the section 9 checklist every step must pass. Stephen's word on step 10 was "everything looks still"; this is the answer. | every Biscuit Bandit lane, before every step |
| docs/animation/BUILDER-NOTE.md, FOR-STEPHEN.md | the short versions | the director |
| docs/animation/proof-project/ | a Godot project that proves it: a code-built skinned dog, an old lady, a yard. Its kit/ is the life kit (springs, gait, look-at, breathing, squash, wind, juice, follow cam). Ran on Godot 4.4.1 and 4.7.1. | DOG, WORLD, CAST |
| docs/animation/research/ | five research reports behind the playbook | when a lane needs the why |
| docs/animation/step11-check/ | the step 11 drop-in run in real Godot: 3 fixes, the friends' life layer, what still looks weak | step 11 lanes |
| docs/step11/step11-brief.md | step 11, "friends below and above", with the playbook folded in. It fits beside your own step 11 plan ("pick your dog at the start"); it does not replace it. | the director, to turn into lane briefs after step 10 |
| docs/step11/ (design, stack, Meshy prompts, asset list) | the design behind the brief | step 11 lanes |
| drop-in/ | ready code for step 11: game/friends/ (crow, mole, otter, with the life layer), game/layers/ (below and above, side camera, earth iris), game/look/ (the one-look-per-time-of-day test), plus a test project. Patched and checked; not yet run inside the game. | step 11 lanes |
| docs/design/QUEST-BIBLE.md, QUEST-CARD-TEMPLATE.md | the long plan Stephen asked for: how quests, puzzles, unlocks and collectibles work, the verbs, the unlock chain through the twelve places, the quest card, rules for hand-designing puzzles, the first Home quests written out, and how to build quests as data so many lanes can work at once | the director now; every quest lane from step 12 on; Stephen and the young designer when they design |

## What to do with it
1. Copy docs/ into the Biscuit Bandit repo as docs/animation/, docs/step11/ and docs/design/ (on a branch; no push to main). Keep drop-in/ as docs/step11/drop-in/ until a step 11 lane adopts it into game/.
2. **Make it stick:** add one line to whatever every Biscuit Bandit builder reads at start (CLAUDE.md, NOW.md or the game's HANDOFF.md): "Before every Biscuit Bandit step, read docs/animation/ANIMATION-PLAYBOOK.md and pass its section 9 checklist; quests, puzzles, unlocks and collectibles follow docs/design/QUEST-BIBLE.md." That way it survives restarts and new sessions.
3. Queue step 11 behind step 10's .done, in your own format, from docs/step11/step11-brief.md, merged with your own step 11 item (the dog chooser).
4. Start the quest work as the bible's part 9 says: the quest-as-data skeleton and the quest bench first, then Home's written cards (home_06 to home_12).
5. Tell Stephen in your next note to his phone, in one line, that the playbook and the quest bible are in the repo.

Nothing here asks for a deploy, a push to main, Meshy credits or any outside asset. Media (renders, before/after videos, contact sheets, step 11 proof pictures, about 36 MB) are not in this drop: they were too big to send to Drive from Duet. They stay in Stephen's Duet project files; ask him for them if a lane needs to see them.
