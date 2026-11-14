# STRATA, Google Play listing copy (14 Nov 2026, written against satellites/strata at store-kits-nov14 c223346e7, the same files as add-sproing-jumper 18e4cfccd; worker cache as served)

Every claim below was checked in that build (the list at the end says where). Studio voice: no dashes, no exclamation
points, no hype words, "Sky Wolf Studio" singular, nothing about how the art or the sound was made.

## The hook, checked: "every fossil is the only one"

The game's title screen says "Every fossil is the only one." and the manifest says "Every skeleton is generated once."
What is true (read, and counted by script): a skeleton, its name and its history are rebuilt from one 32 bit number,
the seed (index.html, "A SPECIMEN IS ITS SEED"). DIG draws that seed as a hash of the text "site", the number of
specimens already in your museum, and the count of animation frames since the page loaded (newSite, index.html 2955;
A NEW SITE uses the same frame count). Nothing random from outside the game goes in. So a player's museum never repeats
itself, but two players who tap DIG on the same frame with the same museum size dig the same animal, and the frame
count at a first dig is small: tapping DIG between one and sixty seconds after the game opens gives 3,541 possible
first skeletons, so among about 70 new players the odds are even that two dug the same first one (birthday arithmetic,
the script is in READINESS.md). The listing therefore does NOT say "one of a kind" or "the only one". It says the game
builds each skeleton from a number drawn when you dig, which is true. The fix that makes the hook true is in
READINESS.md item 1; once it ships, the line "No two players dig the same animal" can go back in.

## App name (30 max)

`Strata: Fossil Dig` (18 characters). Why: "Strata" alone says rock, not fossils; "fossil dig" is what people search
for. Title case; the page writes STRATA (his call). Longer option: `STRATA: Dig Up a Fossil` (23).

## Short description (80 max)

```
Brush a cliff face until a skeleton comes out, then hang it in your own museum.
```
(79 characters, measured.)

Three to test against it:
```
Dig a fossil out of the rock, mount it, name it, and hang it in your museum.
```
(76)
```
A fossil dig for one finger. Mount the bones, name the beast, fill a museum.
```
(76)
```
Brush, chisel, lift every bone. Each skeleton is built by the game when you dig.
```
(80)

## Full description (4000 max)

```
A cliff face, a brush, and something under the rock.

Tap DIG and you are at the face. Brush the dust away and a bone shows through. The chisel is quicker, but rest it on a bone and the bone cracks. The pick cracks anything it touches. Once a site you can scan the rock to see where the bones lie. Trace a freed bone along its length to lift it out.

Carry what you lifted to the bench and set each bone on the frame. Whatever stayed in the rock is filled in bronze, the way a real museum fills a gap. Then the skeleton gets its name: a made up genus and species, the rock it came out of and its era, its size from a mouse to a bus, what it ate, a line of its history, and its condition, from Pristine down. Name it for somebody and the species carries their name.

Hang it in your museum. Tap a plinth to read its placard, make a plate to keep or send, or send the specimen to somebody as a link. It arrives on their phone as a crate.

The game builds each skeleton from a number drawn when you dig: a body plan (two legs, four legs, flippers or wings), a size, a skull, the ornament on its back, the length of its neck and tail, and every bone in it. Dig more and older rock opens up, four depths from a shallow cut to the oldest rock.

Settings: sound and motion. A journal keeps count of your sites and bones, the deepest rock you reached and the first of each kind of animal you found.

Plays offline once it has loaded. Every sound is made on the phone.

No ads. No purchases. No account. Your museum stays on your phone.

From Sky Wolf Studio.
```
(1551 characters, measured.)

## Release notes (en-US, 500 max)

```
First release of Strata: dig skeletons out of a cliff, mount them, name them, and fill a museum of your own.
```

## Category and tags

Games, Casual (a calm dig and collect game; Puzzle is the second choice, Educational is wrong: the animals are invented).
Tags, nearest names the Console offers: Casual, Relaxing, Collecting, Single player, Offline.

## Screenshots and feature graphic

Eight phone shots, 1080 x 1920: real captures at a 412 x 641 phone view, device scale 2.62136, loaded with an android-app:// referer header (READINESS.md, the note on how),
headline in Roboto. Made by `shoot.mjs`, `shoot-hall.mjs`, then `node tools/store-kit/compose.mjs store/strata-play/kit.json`.
1. "Brush the bones out": The Longdrift (a deep cut), a long necked skeleton about half out of the rock.
2. "A skeleton in the rock": The Loamgate (a shallow cut), the whole skeleton cleared, nothing lifted yet.
3. "Lift every bone out": The Deepgrain (the oldest rock), 55 of 59 bones lifted, MOUNT IT.
4. "Set each bone in place": the bench, the empty frame and the tray of bones by kind.
5. "Every bone in its place": the frame mounted, 59 of 59 set, one bone in bronze.
6. "Name it for somebody": the name card, Halotheroatus ultimus, "Rosa" typed for the dedication.
7. "Hang it in your museum": the hall, two of five specimens on their plinths with placards.
8. "Read its placard": Halotheroatus rosi (named for Rosa), its history and its buttons.
`feature-graphic-1024x500.png`: the museum hall with three of the five specimens, STRATA as the title screen sets it.
`play-icon-512.png`: the game's own icon (a fossil skull on striped rock), its corners filled from its own full bleed
maskable icon.

## Content rating questionnaire (IARC), answered from the code

- Category: Game. Violence: none; the skeletons are fossils, nothing is alive or hurt. Fear: none (cream line drawn
  bones on a calm museum wall). Sexual content, language, drugs, alcohol, tobacco, gambling: none.
- Users can interact: no chat, no accounts. A player can type a name for the dedication and the placard; it stays on
  the phone unless the player shares a specimen link (to the clipboard) or a plate (a picture, through the share sheet).
  Answer "no" to user interaction; if asked about sharing, the player shares their own fossil outside the app.
- Location, personal information: no. Digital purchases: none.
- Expected: PEGI 3 / ESRB Everyone / IARC 3+ (an expectation).

## Data safety form, answered from what the code sends

Verified by watching a cold start loaded with an android-app:// referer header (the game's inTWA test does not see it, so this is the web copy's traffic; read: nothing in it changes inside the app except what READINESS.md names) (412 x 915, no cache, tap, six seconds, 14 Nov): the page,
its manifest, its 192 icon, /music-unlocks.js and /music-catalog.js, all lucidwinds.com, plain file requests. No
analytics, ads, sign in, payments or permissions (twa_ready gates). The music player, if opened, streams from
lucidwinds.com and archive.org. On the phone: lw_strata_v1 (the museum, the journal, settings, the placard name),
strata_launches (holds the song card on a first launch), sws_game_unlocks, sws_music_progress.
- Collect or share any required user data types: No. (A typed name leaves the phone only inside a link or picture the
  player chooses to share through their own apps; the game sends nothing.)
- Privacy policy URL: `https://lucidwinds.com/satellites/strata/privacy.html` (exists; it covers the museum, the link,
  the plate and the music, but not strata_launches).
- Support email: `[support email]` (the privacy page carries the studio's address).

## Where each claim comes from

- tools, chisel cracks, pick cracks anything, trace to lift: the How screen's text; one scan a site: CONFIG.SCAN_PER_SITE 1.
- bronze for bones left in the rock: the MOUNT comment; seen in shot 5 (one bronze bone).
- name parts: identity() (genus from three word banks, epithet or the dedication, era and epoch, history), dietOf(),
  SIZES (mouse, dog, horse, bus), conditionWord() (Pristine, Sound, and lower).
- body plans, skulls, ornaments: PLANS (biped, quadruped, flippers, wings), SKULLS (4), ORNAMENTS (none, plates, spines,
  frill, sail); neck and tail length are parameters of the species grammar.
- four depths and when they open: depthFor() and CONFIG.DEEP_UNLOCK_A/B/C (2, 5 and 9 specimens).
- crate on a friend's phone: specimenLink() and the import (the game's tools/shots.mjs shoots it).
- journal: the Journal screen (sites, bones, deepest rock, firsts by body plan).
- offline: scripts/_offline_check.mjs, 14 Nov: worker active, a cold relaunch with the network cut drew the title,
  DIG, MUSEUM and HOW (picture opened).
