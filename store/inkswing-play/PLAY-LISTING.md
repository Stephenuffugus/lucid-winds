# INKSWING, Google Play listing copy (14 Nov 2026, written against satellites/inkswing at play-queue-next5 0ce9441e2)

True only once play-queue-next5 is live. Studio voice as the other kits. Character counts measured by script.
**Do not submit until READINESS.md item 1 (the empty folio) is fixed**; the copy below does not mention the folio.

## App name (30 max)

`Inkswing: Pendulum Drawing` (26). Title case; the page writes INKSWING (his call). Fallback `Inkswing`.

## Short description (80 max)

```
Throw a brass pendulum and it draws in ink. Keep the drawings it makes.
```
(71 characters, measured.)

Two to test against it:
```
A pendulum that draws. Throw it, pick an ink, and watch a figure appear.
```
(72)
```
Swing a pendulum over paper and keep the ink figures it draws. No ads.
```
(70)

## Full description (4000 max)

```
A brass pendulum hangs over a sheet of cream paper. Grab the bob, throw it, and let go. As it swings and slowly settles, its pen draws a figure in ink: an ellipse that winds down into a spiral, a knot, a weave.

Throw again on the same sheet and the new line lays over the old one. Pick an ink from the rail on the side (iron gall, sepia, oxblood, verdigris or indigo) or mix one of your own, and choose a fine, medium or broad nib. Hide the rig to see the drawing on its own. FINISH stops the swing; UNDO takes back the last throw; TEAR OFF starts a clean sheet.

Keep your drawings and more pendulums open up: The Crossed Pair after three, The Gimbal after six, The Double Link after twelve and The Twin after twenty. On the rig screen the two lengths are set like notes, and the game names the interval between them, so you can draw a fifth or an octave.

Every day there is a ratio of the day to try. Make a poster of a drawing (ink on cream, pale lines on felt, or the drawing alone), or send a drawing to a friend as a link and it draws itself again on their phone.

Settings: the pendulum's hum, motion, and tilt, which lets you tip the phone to nudge the swing.

Plays offline once it has loaded. Every sound is made on the phone.

No ads. No purchases. No account.

From Sky Wolf Studio.
```
(1297 characters, measured.)

## Release notes (en-US, 500 max)

```
First release of Inkswing: throw a pendulum, keep the ink drawing it makes, and open new pendulums as you keep more.
```

## Category and tags

Art and Design (a drawing toy), or Games, Casual. Tags, nearest the Console offers: Creative, Relaxing, Art,
Single player, Offline.

## Screenshots and feature graphic

Eight phone shots, 1080 x 1920, real captures at 412 x 641, device scale 2.62136, headline in Roboto. Made by
`shoot.mjs` then `node tools/store-kit/compose.mjs store/inkswing-play/kit.json`.
1. "Grab the bob, throw it": a new sheet, the first hint low under the inks (the play-queue-next5 fix).
2. "Watch it draw": two throws in indigo on The Single, the bob mid swing.
3. "Keep the drawing": an iron gall figure, finished, rig hidden.
4. "Throw again to layer": the two throw indigo drawing, finished, rig hidden.
5. "Pair two pendulums": The Crossed Pair (opened by keeping three drawings), verdigris, mid swing.
6. "Two axes, one figure": that drawing finished, rig hidden.
7. "Five inks, or mix one": a sepia Crossed Pair drawing, the ink rail with the mixer at its foot.
8. "Tune them like notes": the rig screen, C4 and G4, the locked rigs saying how many drawings open them.
`feature-graphic-1024x500.png`: two of this kit's finished drawings cut from shots 4 and 6, INKSWING and the game's
own menu line. `play-icon-512.png`: the game's icon (the pendulum over a figure), corners filled from its maskable icon.

## Content rating questionnaire (IARC)

- Game. Violence, fear, sexual content, language, drugs, alcohol, tobacco, gambling: none.
- Users can interact: no. SHARE puts a link to the drawing in the phone's share sheet or clipboard when tapped; the
  game sends nothing. Location: no. Purchases: none. Expected PEGI 3 / ESRB Everyone (an expectation).

## Data safety form

Ran (a cold start at 412 x 915 on the play-queue-next5 export, no cache, a tap, six seconds, every request listed): the
page, its manifest, its icon, /music-unlocks.js and /music-catalog.js, nothing else; no other host in the page
(searched). Tilt reads the phone's orientation on the phone only. On the phone: lw_inkswing_v1, inkswing_launches,
sws_game_unlocks, sws_music_progress.
- Collect or share any required user data types: No.
- Privacy policy URL: `https://lucidwinds.com/satellites/inkswing/privacy.html` (on play-queue-next5; names
  inkswing_launches). Support email: `[support email]`.

## Where each claim comes from

- inks: INKS (Iron gall, Sepia, Oxblood, Verdigris, Indigo) and the mixer chip; nibs: FINE, MEDIUM, BROAD.
- rigs and when they open: RIGS unlockAt (single 0, crossed 3, gimbal 6, double 12, twin 20), seen on the rig screen.
- posters: the three poster cards (Plate, Dark, Bare). Daily: TODAY'S RATIO and dailySeedFor().
- offline: _offline_check.mjs on the export: a cold relaunch with the network cut drew the sheet and the first hint.
