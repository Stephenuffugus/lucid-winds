# DOOHICKEY, Google Play listing copy (14 Nov 2026, written against satellites/doohickey at add-sproing-jumper 9dff019e2, worker cache doohickey-shell-20261113b)

Every number below was counted in that build (the list at the end says where). Studio voice: no dashes, no exclamation
points, no hype words, "Sky Wolf Studio" singular, nothing about how the art or the sound was made. Character counts
were measured by script.

## App name (30 max)

`Doohickey: Marble Machines` (26 characters).
Why: "Doohickey" says nothing about the game to a stranger; "marble machines" is what it is and what people search for
(chain reaction, Rube Goldberg). Title case for the listing; the page writes DOOHICKEY (his call). Fallback:
`Doohickey` (9).

## Short description (80 max)

```
Build a silly marble machine, press GO, and watch it ring the bell. Or almost.
```
(78 characters, measured.)

Three to test against it:
```
Drag ramps, dominoes, fans and balloons onto the board. Press GO. Ring the bell.
```
(80)
```
A chain reaction puzzle on graph paper. Twenty levels and a sandbox, no ads.
```
(76)
```
Twenty marble machine puzzles and a sandbox. Offline, no ads.
```
(61)

## Full description (4000 max)

```
Build something needlessly complicated. Watch it almost work.

Each level gives you a board, a bell and a few parts in a tray. Drag the parts onto the board, turn them with the dial, press GO, and watch a marble set the whole silly thing off. If the bell rings, you win. If it does not, tap to stop, nudge a plank, and go again.

The first level has three planks and a marble. From there the tray fills up: a row of dominoes, a seesaw, a fan that blows, a balloon that floats, a bucket on a post, a spring pad that bounces, a switch that turns every fan the other way when something rests on it, and a cat who sleeps until something comes near or a bell goes off, then bats at it.

Twenty levels, from The Bell on the Shelf to The Long Way Round. Ring the bell for a star. Use no more parts than the level's par for two. Ring it and touch every gold star on the board for three.

Then open the sandbox and build whatever you like with every part. Three sandbox slots keep your machines. Share a machine as a link and it builds itself on a friend's phone, or tap Film It to record your machine running, with its sounds, as a short video to keep or send.

Settings: sound, motion, and snap to the grid.

Plays offline once it has loaded. Every sound is made on the phone. Plays either way up, and best sideways, where the board is bigger.

No ads. No purchases. No account. Your machines and stars stay on your phone.

From Sky Wolf Studio.
```
(1439 characters, measured.)

If the price changes, replace the "No ads. No purchases. No account." line and nothing else.

## Release notes (en-US, 500 max)

```
First release of Doohickey: twenty marble machine levels and a sandbox with every part.
```

## Category and tags

Games, Puzzle. Tags, up to five from the Console's own list, nearest names it offers: Puzzle, Physics, Casual, Single
player, Offline.

## Screenshots and feature graphic

Eight LANDSCAPE shots, 1920 x 1080. Landscape because the board is a wide sheet of graph paper: held upright it is a
strip across the middle of the screen, about a third of its height (seen at 412 x 641), and the game itself plays
either way. Each is a real capture of the game at a 915 x 412 phone held sideways, device scale 2.1 (1922 x 865),
loaded with an android-app:// referer header (READINESS.md, the note on how), in a dark frame with one headline in Roboto. Made by `shoot.mjs` and `shoot-sandbox.mjs`,
then `node store/doohickey-play/compose-land.mjs store/doohickey-play/kit.json`.
1. `play-shot-1.png` "Drag the parts onto the board": The Bell on the Shelf with its three planks and marble placed,
   the empty tray and GO.
2. `play-shot-2.png` "Knock down a row of dominoes": A Row of Dominoes, the marble into the row, dominoes falling.
3. `play-shot-3.png` "Drop the marble, ring the bell": The Bucket on the Post, marbles falling past the bucket.
4. `play-shot-4.png` "A fan, a balloon, a bell": The Fan and the Balloon, the fan blowing the balloon up.
5. `play-shot-5.png` "Mind the sleeping cat": The Cat on the Shelf, the marble rolling toward the sleeping cat.
6. `play-shot-6.png` "Twenty levels to solve": All Together, planks, a seesaw and dominoes mid run.
7. `play-shot-7.png` "Three stars for a tidy machine": the result card after the first level, three stars, 4 parts,
   par 4, with Share and Film It.
8. `play-shot-8.png` "A sandbox with every part": a sandbox table with sixteen parts and the full tray of ten parts.
`feature-graphic-1024x500.png`: that sandbox machine running (dominoes falling), the name as the title screen sets it
and the title screen's own line. `feature.mjs`.
`play-icon-512.png`: the game's own icon-512.png with its white corners filled from its own full bleed maskable icon
(`flatten_icon.py`). Candidates in icon-candidates/ (READINESS.md, "The icon").

## Content rating questionnaire (IARC), answered from the code

- Category: Game. Violence: none. The cat is a sleeping cat who wakes and bats at whatever comes near; nothing is hurt.
  Fear, sexual content, language, drugs, alcohol, tobacco, gambling: none.
- Users can interact: no chat, no accounts. Share makes a link of the machine's parts and opens the phone's share sheet
  or copies it, when tapped; Film It records the board and the game's own sound to a video and hands it to the share
  sheet or saves it. Nothing is uploaded by the game. Answer "no" to user interaction; if asked about sharing, the player
  can send their own machine or video through the phone's share sheet, outside the app.
- Location, personal information: no. Digital purchases: none.
- Expected: PEGI 3 / ESRB Everyone / IARC 3+ (an expectation; IARC issues it).

## Data safety form, answered from what the code sends

Verified by watching every request of a cold start loaded with an android-app:// referer header (the game's inTWA test does not see it, so this is the web copy's traffic; read: nothing in it changes inside the app except what READINESS.md names) (412 x 915, no cache, tap, six seconds,
14 Nov): the page, its manifest, its 192 icon, /music-unlocks.js and /music-catalog.js, all lucidwinds.com, plain file
requests. No analytics, ads, sign in, payments or permissions (twa_ready gates). Film It records the canvas and the game's
own audio (read: captureStream and MediaRecorder; no camera, no microphone) and uses the share sheet or a download.
The music player, if opened, streams from lucidwinds.com and archive.org. On the phone: lw_doohickey_v1 (stars,
sandbox machines, settings), doohickey_launches (holds the song card on a first launch), sws_game_unlocks,
sws_music_progress.
- Collect or share any required user data types: No.
- Privacy policy URL: `https://lucidwinds.com/satellites/doohickey/privacy.html` (exists, dated 13 November 2026; it
  names lucidwinds.com, archive.org, Share and Film It and the storage keys, but not doohickey_launches).
- Support email: `[support email]`.

## Where each number comes from

- twenty levels: `DOOHICKEY_TEST.levelCount()` returned 20 in the shot run, and every one of the twenty was played to
  three stars from its own authored answer in that run; names in LEVELS (The Bell on the Shelf to The Long Way Round).
- the first level's three planks and a marble: its tray in LEVELS ({ marble: 1, plank: 3 }).
- the parts named: PARTS labels (Marble, Plank, Domino, Seesaw, Fan, Balloon, Bucket, Spring pad, Switch, The cat; the
  Bell is fixed, never in a tray); the switch and the cat behaviour from their comments in index.html.
- stars: starsFor() (rings the bell 1, parts within par 2, every bonus star touched 3).
- three sandbox slots, every part in the sandbox: SANDBOX_LEVEL and renderSlots() (Table 1 to 3, seen).
- settings: the menu (SOUND ON, MOTION ON, SNAP TO THE GRID, seen in the page text).
- offline: scripts/_offline_check.mjs, 14 Nov: a cold relaunch with the network cut drew the title and the PLAY,
  SANDBOX and HOW buttons (picture opened).
