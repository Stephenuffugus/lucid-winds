Paste this into the Biscuit Bandit box director (or any builder session) before the next step:

---

Before every Biscuit Bandit step from now on, read the animation playbook and follow it:
biscuit-bandit/animation/ANIMATION-PLAYBOOK.md (in the Duet project files; Stephen will copy the animation/ folder into the repo as docs/animation/ if it is not there yet).

What it changes:
1. The dog moves to one skinned mesh on a Skeleton3D built in code, driven by the life kit (springs, gait, look-at, breathing, squash). Copy proof-project/kit/ into game/life/. The dog's public contract stays the same.
2. The crow, mole and otter get the life layer in step11-check/patched/game/friends/life/, and the three step 11 fixes in step11-check/FIXES.md go in with them.
3. One shared wind (global shader uniforms) drives grass, bunting, washing, curtains, leaves and smoke.
4. Every step passes the playbook's section 9 checklist, with a before/after capture (life off vs on) and an 844x390 contact sheet in the release note.
5. Read config/features in project.godot first and put the Godot version in line one of the release note.

Planning stays with Fable, building with Opus. No Meshy spend, no outside assets, no deploy and no push to main without Stephen's own message.
