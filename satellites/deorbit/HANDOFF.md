# DEORBIT, handoff for the codespace

Stephen's brother's idea, 29 Dec 2026. Built in one chat session on branch `deorbit-dec29`.
Status: playable v0.1, stamp 20261229d. Step 2 (thumb, frame cost, framing) and step 3 (modelled art) are built and not yet tried on a real phone: see `PLAY.md` and `LOOK.md`. Next is step 4, the music.

**The idea, in Stephen's words:** "a Tetris game where the playing board is a planet like a sphere and you have to connect the pieces just like in Tetris in order to remove them. But then you send blocks to your opponent's planet ... the more the mass increases of your opponent's planet and it causes new blocks to fall down on their planet faster and one of the planet reaches the critical mass. It goes out of orbit and crashes into a star and that's how you lose."

## Run it
Any static server on this folder. No build step, no dependencies beyond `lib/`.
- `node test/sim.mjs` board geometry gates, then bot v bot balance (about 20 s)
- `PW=<path to playwright> node test/shots.mjs /tmp/shots` plays the real page in Chrome, photographs every screen, checks touch. Add `touch`, `phone`, `two`, `wide`, `land`, `giant` or `art` for one part. Look at the pictures.

| File | What it owns |
|---|---|
| `engine.js` | All rules, bots, tuning (`TUNE`, `RIVALS`, `PIECES`). No DOM, seeded, runs in node |
| `world.js` | three.js drawing. Reads engine state and events, never writes to it |
| `tools/pieces.py` | Every modelled piece, built by script in Blender and packed into `art/pieces.bin` |
| `game.js` | Input, HUD, synth sound, match flow, saves (`localStorage deorbit.v1`) |

## Rules as built
- **Board:** a cube of 6 faces of N x N cells blown up into a ball. Every straight line of cells closes into a band of 4N cells round the world, in three directions, with no poles. N = 3, 4 or 5 (Moonlet, World, Giant).
- **Clear:** fill a whole band on one layer. It goes, everything loose falls home, and that can chain (a quake).
- **Weight:** a land block is 1, a meteor block 2, a crushed block 2 for keeps until you clear. Weight over critical mass is the percent on screen.
- **More weight, faster pieces.** At 100 percent the planet falls into the star.
- **Attack:** 1, 2, 3, 4 bands throw 4, 9, 15, 22 meteors, plus 3 per chain step. They circle for about 4 s. A clear shoots down waiting meteors first and throws only what is left over.
- **Presses are kept.** Turn, Hold and Drop pressed while a piece lands or a band bursts are used on the next piece (`keep` and `spend` in `engine.js`); a kept Drop waits `TUNE.seen` so the piece is seen first. A drag in that time lines the world up.
- **The outline is a promise.** It is built from the very cells the rules will fill, shows through hills, and turns red with a cross when the piece would be crushed.
- **No stalemates:** after 100 s the star swells and critical mass shrinks.
- Meteor blocks count toward bands, so being hit hard is also how you come back.

## Balance, bots only
World: 129 to 187 s average match by pairing. Moonlet 73 to 101 s. Giant 168 to 216 s. Each rival beats the one below it in 19 to 23 of 24 World matches.

## Next, in order
1. **Stephen and his brother play it.** Drag direction, fall speed and Pip's pace are guesses until then.
2. **Online duel.** The engine is ready: each phone runs its own planet from a shared seed and sends only `{lock, clear, send, load}` events; `receive(n)` is the whole attack interface. Use the studio's existing party or rt service.
3. A real music track in place of the synth pulse. 4. More rivals.

## The art
- 21 land toppers (seven lands, three each), two meteor toppers, one flying meteor, four landmarks. All in `art/pieces.bin`, one draw per world.
- To change one: edit its function in `tools/pieces.py`, then `blender -b -P tools/pieces.py -- art/pieces.bin pip=<moss house .glb from the private vault>,1300`, look at it with `blender -b -P tools/table.py -- art/pieces.bin out.png`, and raise the stamp. Without `pip=` the script makes its own simpler house.
- Limits: a land under 200 triangles, base on 0, inside 0.6 by 0.6, never over the edge of its block.
- If the file does not load, `props()` in `world.js` draws the old simple pieces. Keep it.
- Blocks themselves stay generated: every cell of the ball is a different shape.

## Wiring
- Dev gate, embed protocol, music unlocks, PWA and exit button are in. `sw.js` and its `?v=` bump together.
- Card, not added to the portal yet: `{nm:"Deorbit", ds:"Build a round world, close bands around it, and throw the rubble at your rival until they fall into the star.", cat:"action", url:"/satellites/deorbit/?v=20261229d", ic:"🪐", thumb:"/portal-assets/thumbs/deorbit.jpg?v=20261229d", beta:true, fresh:true}`
- Earn moments posted to the parent, not priced: `first_band` once ever, `beat_pip`, `beat_cinder`, `beat_boreal`, `beat_umbra` once each, `storm_best` on a new solo record.

## Watch
- **Never say Tetris** in the name, card, store text or tags. That company enforces its name and look hard. The round board, own piece set (nine, two of them three cells) and own colors were chosen partly for that. Not legal advice; get it checked before a paid release.
- At the 8 corners of the cube three cells meet, so a piece can pinch and lose a cell. Intended.
- Tested in headless desktop Chrome with emulated touch only. Frame rate on a real phone is unmeasured: open the page with `?fps=1` on the phone, and `?fps=1&worst=tall` (or `giant`, `meteors`, `two`) for the heaviest moments. `?sounds=1` plays every sound in turn. `Pace` in `world.js` lowers quality in small steps, never raises it inside a match.
- `p.rev` in `engine.js` must go up whenever a block comes or goes: the renderer only rebuilds a planet when it changed.
- Every drag number is in `FEEL` at the top of `game.js`; what each promises, with its measurements, is in `PLAY.md`.
