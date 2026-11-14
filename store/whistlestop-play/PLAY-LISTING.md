# WHISTLESTOP, Google Play listing copy (14 Nov 2026, written against satellites/whistlestop at add-sproing-jumper 9dff019e2, worker cache whistlestop-shell-20261113b)

Every number below was counted in that build (the list at the end says where). Studio voice: no dashes, no exclamation
points, no hype words, "Sky Wolf Studio" singular, nothing about how the art or the sound was made. Paste each block as
it is. Character counts were measured by script.

## App name (30 max)

`Whistlestop: Train Set Puzzle` (29 characters).
Why: the name alone does not say "trains" to a stranger; "train set puzzle" is the game in three words. The page and
the launcher write it WHISTLESTOP; Play's guidance discourages capitals in a title unless they are the brand, so the
listing uses title case (his call, below). The capital form at 30: `WHISTLESTOP: Toy Train Puzzles`.
Fallback: `Whistlestop` (11).

## Short description (80 max)

```
Flip the switches, pull the whistle, and get every little toy train home.
```
(73 characters, measured.)

Three to test against it:
```
A wooden train set puzzle. Work the switches so every train reaches its station.
```
(80)
```
Build a wooden railway, then run it. Twelve switch puzzles, offline, no ads.
```
(76)
```
Twelve train set puzzles and a rug to build your own railway on. No ads.
```
(72)

## Full description (4000 max)

```
A wooden train set on a sunny rug. Each little train has a station of its own. Flip the switches, pull the whistle, and get every train home without two of them meeting nose to nose.

The first puzzle teaches itself in one line: tap the switch, then pull the whistle. A red engine rolls off, takes the switch the way you set it, and stops at the red station. From there the puzzles add a crossing, a passing loop, three trains on one lever, a timed loop, a figure eight, four trains to four stations, and two loops worked by a single lever.

Twelve puzzles in all. Get every train home for a star. Do it within par, the number of switch flips the puzzle needs, for two. Do it without stopping a train for three. Tap a train to change its speed. Flip a switch while the trains are running to send the next one the other way. If two trains bump, tap reset and think again.

Then build your own. Drag pieces onto the rug and their ends snap together: straights, half straights, curves both ways, switches both ways and a crossing. Put up to four engines on the track, red, blue, green and gold, with up to six cars each, and pull the whistle. Three rugs keep what you build. Share a rug as a link and it builds itself piece by piece on a friend's phone.

Settings: sound, motion, and whether trains bump or pass through each other.

Plays offline once it has loaded. Every sound is made on the phone.

No ads. No purchases. No account. Your rugs and stars stay on your phone.

From Sky Wolf Studio.
```
(1496 characters, measured.)

If the price changes, replace the "No ads. No purchases. No account." line and nothing else.

## Release notes (en-US, 500 max)

```
First release of Whistlestop: twelve wooden train set puzzles and three rugs to build your own railway on.
```

## Category and tags

Games, Puzzle. Tags, up to five from the Console's own list, nearest names it offers: Puzzle, Logic, Casual, Single
player, Offline. Only the Console shows which names exist.

## Screenshots and feature graphic

Eight phone shots, 1080 x 1920: a real capture of the real game at a 412 x 641 phone view, device scale 2.62136
(1080 x 1680), loaded with an android-app:// referer header (READINESS.md, the note on how), with one headline in the band above in Roboto (what a phone draws for the game's
system font). Made by `shoot.mjs` then `node tools/store-kit/compose.mjs store/whistlestop-play/kit.json`.
1. `play-shot-1.png` "Flip the switch, then toot": The First Switch, Red on its way through the switch, the hint
   "Tap the switch, then pull the whistle."
2. `play-shot-2.png` "Get every train home": Round and Round, Red on the big loop.
3. `play-shot-3.png` "One waits, one crosses": The Timed Loop, Red on the loop, Blue at the crossing.
4. `play-shot-4.png` "Work the figure eight": The Figure Eight, both trains on the eight.
5. `play-shot-5.png` "Four trains, four stations": Four Stations, Gold, Green, Blue and Red on the line.
6. `play-shot-6.png` "Earn three stars a puzzle": the result card after Three Trains, three stars, par 3.
7. `play-shot-7.png` "Twelve puzzles to clear": the puzzle list with stars on the first ten (nine show).
8. `play-shot-8.png` "Build your own railway": a rug with an oval of track, Red and Blue running, the piece tray.
`feature-graphic-1024x500.png`: The Figure Eight at a 1024 x 500 view, part way through its own answer, buttons hidden,
the name set the way the title screen sets it. `feature.mjs`.
`play-icon-512.png`: the game's own icon-512.png with its white corners filled from the game's own full bleed
icon-maskable-512.png (`flatten_icon.py`).

## Content rating questionnaire (IARC), answered from the code

- Category: Game. Violence: none; trains that meet stop with a small bump and the puzzle says "They met"; no crash
  effects, nobody on board. Fear, sexual content, language, drugs, alcohol, tobacco, gambling: none.
- Users can interact or exchange content: no chat, no accounts. Share This Rug copies a link with the track layout to
  the clipboard when the player taps it; the game sends it nowhere. Answer "no" to user interaction; if the form asks
  about sharing user generated content, the honest answer is that a player can copy a link of their own layout and
  paste it wherever they choose, outside the app.
- Location, personal information: no. Digital purchases: none.
- Expected: PEGI 3 / ESRB Everyone / IARC 3+ (an expectation; IARC issues it).

## Data safety form, answered from what the code sends

Verified by watching every request of a cold start loaded with an android-app:// referer header (the game's inTWA test does not see it, so this is the web copy's traffic; read: nothing in it changes inside the app except what READINESS.md names) (412 x 915, no cache, tap, six seconds,
14 Nov): the page, its manifest, its 192 icon, /music-unlocks.js and /music-catalog.js, all lucidwinds.com, plain file
requests. No analytics, ads, sign in, payments or permissions (twa_ready gates). The music player, if opened, streams
from lucidwinds.com and archive.org (as for Bandit's Box). On the phone: lw_whistlestop_v1 (stars, rugs, settings),
whistlestop_launches (a launch count that holds the song card on a first launch), sws_game_unlocks, sws_music_progress.
- Collect or share any required user data types: No.
- Privacy policy URL: `https://lucidwinds.com/satellites/whistlestop/privacy.html` (exists, dated 13 November 2026;
  it names lucidwinds.com and archive.org, the clipboard link and the storage keys, but not whistlestop_launches).
- Support email: `[support email]`.

## Where each number comes from

- twelve puzzles: `WHISTLESTOP_TEST.puzzleCount()` returned 12 in the shot run; PUZZLES in index.html.
- the puzzles named: their names in PUZZLES (The First Switch, The Crossing, The Passing Loop, Three Trains, Round and
  Round, Swap, The Timed Loop, The Figure Eight, Four Stations, The Long Way, Two Loops, The Shunt).
- stars: starsFor() in index.html (won 1, flips within par 2, and no train stopped 3).
- seven pieces: PIECE_ORDER (straight, half, curveL, curveR, yL, yR, cross). Four engines: COLOURS. Six cars, four
  trains: CONFIG.CARS_MAX 6, TRAINS_MAX 4. Three rugs: the rug list (three cards, seen).
- offline: scripts/_offline_check.mjs, 14 Nov: the worker cached the shell and a cold relaunch with the network cut drew
  the title and menu (its toy census reads 0, a fault of the check, see READINESS.md).
