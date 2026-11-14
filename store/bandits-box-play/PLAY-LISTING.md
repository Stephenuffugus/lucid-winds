# BANDIT'S BOX, Google Play listing copy (14 Nov 2026, written against satellites/bandits-box at add-sproing-jumper 9dff019e2, worker cache banditsbox-shell-v6)

Every number below was counted in that build (the list at the end says where). Studio voice: no dashes, no exclamation
points, no hype words, "Sky Wolf Studio" singular, nothing about how the art or the sound was made. Paste each block as
it is: one line per paragraph, a blank line between paragraphs. Character counts were measured by script.

An older draft lives in satellites/bandits-box/PLAY-LISTING.md (Aug). This file replaces its copy: the old one said
"180+ free browser games at lucidwinds.com", a number this kit did not count and a pointer to the free web copy from a
paid listing, and "works with the screen off the internet".

## App name (30 max)

`Bandit's Box: Fidget Toys` (25 characters).
Why: "Bandit's Box" alone says nothing to a stranger; "fidget toys" is what people type. The launcher shows the manifest's
short name, "Bandit's Box". Fallback: `Bandit's Box` (12).

## Short description (80 max)

```
24 quiet fidget toys. No ads, nothing to unlock, works with no signal.
```
(70 characters, measured.)

Three to test against it (Store listing experiments, one at a time):

```
A box of 24 fidget toys you touch and that answer. No ads, no account, offline.
```
(79)
```
A calm, dark box of fidget toys. Nothing timed, nothing to win, no ads.
```
(71)
```
Pop it, slime, gears, a spinner and a raccoon to tug. 24 toys, all open.
```
(72)

## Full description (4000 max)

```
A quiet box of 24 fidget toys for hands that need something to do.

Tap once and the first toy is already out: a raccoon called Bandit. Pull his ears and tail, rub his head, yank the ring on his collar. Then open the shelf and pick any toy you like. Nothing is locked.

What is in the box: a pop it you can clear a whole row of with one drag, bubble wrap, slime to stretch, a fidget spinner you flick and grab, gears that all turn together, knobs and sliders, a sheet of sequins that flips colour under your finger, an edamame pod with beans to push out, a strip to rip, a chocolate bar to peel and snap, a wall of switches, a squeeze ball, a balloon to blow up, a rain stick, a coin to flick, a sand tray to draw grooves in, a swinging cradle of steel balls, a spring, a soap bar to carve, a box of tissues, a board of textures to rub, a set of zips, velcro, beads and snaps, and a sock puppet who yaps or sings as you work his mouth.

Every touch answers with a sound and a ripple, and the sound follows how fast and how hard you move, so a slow drag and a quick one feel different. Several toys take both thumbs at once.

Nothing is timed, there is no score and nothing to win. A tally is there only if you switch it on, and it just counts.

Settings: loudness, softer highs, quiet mode (ripples and buzz, no sound), calm motion, a little vibration on every tap, how light a touch counts, and four looks to pick from. It plays either way up.

Every toy works offline, with no signal at all.

No ads. No purchases. No account. Your settings stay on your phone.

From Sky Wolf Studio.
```
(1586 characters, measured.)

If the price or the "No purchases" line changes, replace that one line and nothing else.

## Release notes (en-US, 500 max)

```
First release of Bandit's Box: 24 quiet fidget toys, all open from the start, no ads, and every one works offline.
```

## Category and tags

Entertainment (the older draft's choice, kept: it is a toy box, not a game with goals, and Games, Casual is where the ad
funded pop it clones crowd). Second choice: Games, Casual. Tags, up to five from the Console's own list, nearest names it
offers: Casual, Relaxing, Offline, Single player, Stylized. Only the Console shows which names exist.

## Screenshots and feature graphic

Eight phone shots, 1080 x 1920, each a real capture of the real app at a 412 x 641 phone view at device scale 2.62136
(1080 x 1680), loaded with an android-app:// referer header (the arcade button shows only when the page is framed or opened from the portal, so it is absent either way), with one headline in
the band above, set in Nunito (the first web font in the game's own font stack). Made by `shoot.mjs` then
`node tools/store-kit/compose.mjs store/bandits-box-play/kit.json`. In selling order:
1. `play-shot-1.png` "Pull his ears and tail": Bandit with his collar ring pulled down on its string.
2. `play-shot-2.png` "Pop a row in one drag": the pop it with four rows and a corner popped by drags.
3. `play-shot-3.png` "Flick the spinner": the spinner mid spin, blurred by its own motion blur.
4. `play-shot-4.png` "Draw in the sand": two raked waves and a finger drawn spiral in the sand tray.
5. `play-shot-5.png` "Sweep the sequins": the sequin sheet with a dark band of flipped sequins across it.
6. `play-shot-6.png` "Push out the beans": the edamame pod with its first bean pushed up, showing its face.
7. `play-shot-7.png` "Turn one, they all go": the five gears after a turn.
8. `play-shot-8.png` "24 toys, all open": the toy shelf (18 of the 24 cards show; the rest are a scroll below).
`feature-graphic-1024x500.png`: Bandit captured from the running page, eight of the shelf's own toy icons, the name in
Nunito Black. Made by `node store/bandits-box-play/feature.mjs <served url>`.
`play-icon-512.png`: the game's own play-icon-512.png (opaque). See READINESS.md, "The icon", and icon-candidates/.

## Content rating questionnaire (IARC), answered from the code

- Category: not a game in the scoring sense; answer as Game (Play asks the IARC game questionnaire for Entertainment
  apps with interactive content too) or "Entertainment" if offered.
- Violence: none. The raccoon's ears, tail and collar ring can be pulled; he springs back, no pain, no injury. Answer no.
- Fear, sexual content, nudity, crude humour, language: none. There is no text a player can type except an optional
  "tally word" shown only to that player on their own phone.
- Drugs, alcohol, tobacco: none.
- Gambling: none. The coin toy is a coin you flick and let settle; nothing is won or staked. No loot boxes.
- Users can interact or exchange content: no. No chat, no multiplayer, no sharing.
- Shares location or personal information: no.
- Digital purchases: none in the app.
- Expected result: PEGI 3 / ESRB Everyone / IARC 3+ (an expectation; IARC issues the rating).

## Data safety form, answered from what the code sends

Verified by watching every request of a cold start loaded with an android-app:// referer header (the game's inTWA test does not see it, so this is the web copy's traffic; read: nothing in it changes inside the app except what READINESS.md names) (412 x 915, no cache, tap, six seconds, 14 Nov):
the page, its manifest, its 192 icon, /music-unlocks.js and /music-catalog.js, all from lucidwinds.com, plain file
requests with nothing about the player in them. The single fetch() in the page loops over an empty sound sample list
(every row commented out; read), so all sound is made in code. No analytics, ads, crash reporting, fonts from Google,
sign in, payments or permissions (scripts/twa_ready.mjs gates, run 14 Nov). If a player opens the studio's music
player, it loads /music-player.js and /music-tracks.js from lucidwinds.com and streams songs from lucidwinds.com or,
for 45 older public domain recordings (music-tracks.js, counted), from archive.org; those are file requests too.
On the phone (local storage, seen in the run): bandit-set (settings), banditsbox_launches (a launch count used to hold the
music card on a first launch), sws_game_unlocks, sws_music_progress, sws_music_pending_reveal (the music's unlock count).

Field by field:
- Does the app collect or share any of the required user data types: No.
- Encrypted in transit / deletion requests: not asked once the answer is No (every request is HTTPS; Start fresh in
  Settings deletes bandit-set; clearing the app's storage deletes the rest).
- Privacy policy URL: `https://lucidwinds.com/satellites/bandits-box/privacy.html` (exists, dated 13 November 2026,
  names lucidwinds.com and archive.org for the music). It does not name the banditsbox_launches key (see READINESS.md).
- Support email: `[support email]`.

## Where each number comes from

- 24 toys: `id="toy-..."` sections in index.html (24) and the TOYS array (24 entries); the offline check counted 24.
- the toys named in the description: the TOYS labels and each toy's aria-label in index.html (soap carving, tissue box,
  textures, latches "a zipper, velcro, beads and snaps", sock puppet "drag up and down to work his mouth", bubble wrap,
  knobs "knobs, switches, a slider and buttons", slime, gears, sand tray, Newton's cradle, spring, and the rest).
- four looks: the Look row in Settings (night, paper, faded, bold). The other settings named: their labels in Settings
  (Loudness, Softer highs, Quiet mode, Calm motion, Buzz, Grip, Keep a tally).
- offline: scripts/_offline_check.mjs bandits-box, 14 Nov: a cold relaunch with the network cut drew 24 toys, no errors.
- plays either way up: manifest orientation "any", and a 915 x 412 landscape run drew the toy and the shelf strip.
