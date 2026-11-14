# WINDUP, Google Play listing copy (14 Nov 2026, written against satellites/windup at play-queue-next5 0ce9441e2)

The kit is true only once play-queue-next5 is live (its strip margin, first hint and Play app strip changes are in the
shots). Studio voice: no dashes, no exclamation points, no hype words, "Sky Wolf Studio" singular, nothing about how the
art or the sound was made. Character counts measured by script.

## App name (30 max)

`Windup: Music Box Maker` (23). Title case; the page writes WINDUP (his call). Fallback `Windup`.

## Short description (80 max)

```
Punch a tune into a paper strip, crank the music box, give the song away.
```
(73 characters, measured.)

Three to test against it:
```
Make a tune for a little music box, crank it, and send it to someone.
```
(69)
```
A paper strip music box. Seven old tunes, or punch your own. No ads.
```
(68)

## Full description (4000 max)

```
A small wooden music box with a paper strip in it. Turn the crank and the strip rolls past a brass comb; every hole in the paper plucks a note.

It opens with Twinkle Twinkle on the strip and one line: turn the crank. Turn it fast or slow and the tune follows your hand.

Then tap PUNCH and the strip opens out as a sheet of paper with fifteen notes up the side, two octaves of the white keys and one more. Tap the paper to punch a hole. PLAY runs it, CLEAR starts over, and DICE writes a new tune for you to change. When it sounds right, put it back in the box and crank it.

Seven old tunes come in the box: Twinkle Twinkle, Happy Birthday, A Lullaby, Ode to Joy, Frere Jacques, Jingle Bells and Amazing Grace. Everything you punch goes on the shelf beside them.

Give a tune away: name it, write a line for them, pick a wrapping (Birthday, Snowfall or Night Sky) and share the link. On their phone it arrives as a parcel with a ribbon to pull. You can also keep a tune as a recording or as a picture of the strip.

Settings: sound, motion, swing, and chord hints that show which notes sit well together.

Plays offline once it has loaded. Every sound is made on the phone.

No ads. No purchases. No account. Your tunes stay on your phone unless you send one.

From Sky Wolf Studio.
```
(1285 characters, measured.)

## Release notes (en-US, 500 max)

```
First release of Windup: a paper strip music box. Crank seven old tunes, punch your own, and give them away as a link.
```

## Category and tags

Music (a music toy, not a rhythm game); second choice Games, Casual. Tags, nearest names the Console offers: Music,
Creative, Relaxing, Single player, Offline.

## Screenshots and feature graphic

Eight phone shots, 1080 x 1920, real captures at a 412 x 641 phone view, device scale 2.62136, the Play app state (see
READINESS.md), headline in Roboto. Made by `shoot.mjs` then `node tools/store-kit/compose.mjs store/windup-play/kit.json`.
1. "Turn the crank": the box mid tune, Twinkle Twinkle on the strip, the crank turned by real drags, the hint "Now
   punch your own."
2. "Punch your own tune": the punch sheet with Twinkle Twinkle on it and the grip margin labelled.
3. "Or roll the dice": a tune DICE wrote, "21 more notes" along the strip.
4. "Crank what you punched": that tune back in the box, cranked.
5. "Seven tunes in the box": the shelf, the seven starters and the diced tune.
6. "Give it away": the gift form, "For Nan", a line, Snowfall chosen.
7. "It arrives wrapped": the parcel a friend sees when the link opens, "From Sam", the ribbon to pull.
8. "Wind up an old tune": Jingle Bells from the shelf, cranked.
`feature-graphic-1024x500.png`: the box at a 560 x 500 view, cranked, buttons hidden; WINDUP and the game's own menu
line. `play-icon-512.png`: the game's icon, corners filled from its own maskable icon.

## Content rating questionnaire (IARC), answered from the code

- Category: Game (or Music app if asked). Violence, fear, sexual content, language, drugs, alcohol, tobacco, gambling:
  none. DICE is a tune writer, not chance for anything of value.
- Users can interact: a player can type a tune name, a line and their own name into a gift, and share it as a link
  through the phone's share sheet or the clipboard, only when they tap SHARE THE LINK. The game sends nothing itself.
  Answer "no" to user interaction (no chat, no accounts); if asked about sharing, the player shares their own tune and
  note outside the app.
- Location, personal information: no. Purchases: none. Expected: PEGI 3 / ESRB Everyone (an expectation).

## Data safety form, answered from what the code sends

Ran (a cold start at 412 x 915 on the play-queue-next5 export, no cache, a tap, six seconds, every request listed): the
page, its manifest, its icon, /music-unlocks.js and /music-catalog.js, nothing else; the music player, if opened, streams from lucidwinds.com
and archive.org. No other host appears in the page (searched). A gift link carries the strip, its name, the line and
the "punched by" name in the link itself; the game does not send it, the player does. AUDIO records the box's own sound
on the phone (MediaRecorder, webm), no microphone. On the phone: lw_windup_v1 (the shelf, settings), windup_launches
(holds the song card on a first launch), sws_game_unlocks, sws_music_progress.
- Collect or share any required user data types: No.
- Privacy policy URL: `https://lucidwinds.com/satellites/windup/privacy.html` (on play-queue-next5; it names
  windup_launches).
- Support email: `[support email]`.

## Where each claim comes from

- fifteen notes, white keys, two octaves and one: CONFIG.ROWS 15, ROW_MIDI (C4 to C6).
- seven tunes: STARTERS (twinkle, birthday, lullaby, joy, brother, jingle, grace), and the shelf seen in the run; the
  code's own note: each is older than any copyright (Happy Birthday is the 1893 Good Morning to All melody, held public
  domain in the US since 2016; his call below).
- three wrappings, the gift fields: the Give it away screen (seen). Swing and chord hints: the menu (seen).
- offline: _offline_check.mjs on play-queue-next5, 14 Nov: a cold relaunch with the network cut drew the box,
  "Twinkle Twinkle" and PUNCH.
