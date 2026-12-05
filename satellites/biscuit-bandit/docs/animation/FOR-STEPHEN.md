# Making Biscuit Bandit feel alive: the short version

**Why it looks still.** It's not the models. Three things are missing: nothing ever rests the way a living thing rests (breathing, blinking, an ear flick), every part moves on the same beat, and nothing reacts to forces or to her (no skid, no lean, no neighbour glancing up). Think of it like a band where every player hits on the same beat and then stops dead. The life is in the parts arriving at different times and ringing out.

**The fix is code, and it's cheap.** One small piece of maths, a spring with three dials (speed, bounce, how eagerly it starts), used on every part of her with different settings. Tail and ears loose and late, body firm, eyes first. Plus one shared wind that moves the grass, washing and bunting together, birds that lift when she skids, and neighbours who notice her.

**I proved it in real Godot.** A code-built dog and an old lady in a little yard, 13 seconds: she notices "Biscuit!", crouches, trots, gallops, skids with dust, sparrows burst off the washing line, she sits, the lady says "Tut tut!" and the dog tilts her head. The same scene with the life switched off is beside it. It averages 14 draw calls and 18,000 triangles, a small slice of your budget, and runs on Godot 4.4 and 4.7. I also ran the crow, mole and otter code from step 11 for the first time: three small bugs fixed, and they now hop, sniff, pop up and roll.

**What I recommend.**
- **Dog, friends, neighbours:** keep building them in code, with this life layer on top. No new spending.
- **Astra:** use it for still pictures only: a style frame for the builders to match, colour palettes, painted textures for fur, brick and cobbles, and flat things like bunting and smoke puffs. Not for animation frames: it swaps legs and drifts between images.
- **Meshy:** it can now rig a dog and has 10 dog animations. It's worth trying later for her base walk and run, with the same life layer on top. That would only happen with your yes.

**What the builders get.** A playbook with rules, recipes and code, and a checklist every step must pass. That checklist includes a before/after video, so you can see the difference each time.

**Not yet checked:** speed on a real phone. Everything here was measured on a desktop.
