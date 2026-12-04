# RESUME.md (keep the top block true)

**State, 4 Dec 2026:** Part 1 (pipeline proof) DONE, committed. Part 2 (dog in a room) next.
Branch `biscuit-dec04`, worktree `/tmp/lw-biscuit`. Read `PIPELINE.md` first: it is the page you work from.

## Start here (a fresh box)
```
satellites/biscuit-bandit/tools/get-godot.sh      # engine + web template into /tmp/godot (2 s on this box)
satellites/biscuit-bandit/tools/build-web.sh      # export to /tmp/biscuit-scratch/web (about 25 s)
satellites/biscuit-bandit/tools/serve.sh start    # http://127.0.0.1:8955/  (OUTSIDE the browser lock)
flock /tmp/batch-browser.lock timeout 230 node satellites/biscuit-bandit/test/proof.mjs
satellites/biscuit-bandit/tools/serve.sh stop
```
