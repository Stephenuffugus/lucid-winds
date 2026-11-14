# WARDIAN, Google Play listing copy (14 Nov 2026, written against satellites/wardian as committed on store-kits-nov14, the same files as add-sproing-jumper 18e4cfccd)

Studio voice: no dashes, no exclamation points, no hype words, "Sky Wolf Studio" singular, nothing about how the art or
the sound was made. Character counts measured by script.

## The promise, checked: "nothing in it can die"

True in the code (read). The simulation never removes a plant, a creature or a journal entry: there is no
plants.splice, agents.splice or journal.splice anywhere (the game's own lint asserts it), and the game's own sim.js
runs thirty simulated days under four misting habits (never, daily, weekly, every two days) and fails the build if any
species count, plant count, creature count, moss or journal ever goes down. A plant left dry for 480 ticks (80 hours)
goes dormant, drawn curled and faded, and wakes after 6 wet ticks; dormant is the worst that happens. The only things
a player can take out are props they placed themselves. So the line stands as written.

## App name (30 max)

`Wardian: A Jar That Grows` (25 characters). Title case; the page writes WARDIAN (his call). Fallback `Wardian`.

## Short description (80 max)

```
A little jar of moss and bugs that grows while you are away. Nothing in it dies.
```
(80 characters, measured.)

Three to test against it:
```
A sealed jar of moss, ferns and small bugs that grows on your time.
```
(67)
```
Mist the glass, watch ferns uncurl, find bugs at night. A jar that keeps time.
```
(78)
```
A quiet terrarium in a jar. Day and night follow yours. Nothing in it can die.
```
(78)

## Full description (4000 max)

```
A sealed glass jar with a little soil, two ferns and some moss in it. It keeps your time: morning in the jar is morning outside your window, and night falls when yours does.

Swipe down on the glass to mist it. Tap the glass to say hello. Then put the phone down. The jar grows while you are away, ten minutes at a time, and when you come back it shows you what happened.

Moss creeps across the soil. Fern fronds uncurl. Small things arrive on their own: springtails, a pillbug, a snail, a moth, and beetles that glow after dark. Rare plants turn up when the conditions are right.

Every species the jar meets earns spores. Spend them in the pouch on seeds and plant what you like where you like: cushion moss, button ferns, a glass vine, a ghost mushroom, a dew sprout. A week of nights turns up a warm stone, and a pillbug leaves a shell; both can go in the jar. You can also move the jar to a desk lamp or a cold room.

Nothing in the jar can die, get sick or leave. Forget to mist it for a fortnight and the ferns curl up and sleep. One mist wakes them.

The journal keeps a page for every plant and creature you have met, written in pencil. Photo draws a picture of your jar with the date and the hour on it, to keep or send.

If you like, the jar can listen to your sky: allow your location once and it asks a free weather service for the weather near you, so rain outside runs down the glass, and a frost or a bright summer noon can bring a rare plant. Your location is rounded to about a kilometre, sent only for that, and never stored.

Settings: sound, motion, tilt, northern or southern seasons.

Plays offline once it has loaded. Every sound is made on the phone.

No ads. No purchases. No account.

From Sky Wolf Studio.
```
(1735 characters, measured.)

## Release notes (en-US, 500 max)

```
First release of Wardian: a sealed jar of moss, ferns and small bugs that grows on your own time.
```

## Category and tags

Games, Simulation (an idle living jar); second choice Casual. Tags, nearest names the Console offers: Simulation, Idle,
Relaxing, Single player, Offline.

## Screenshots and feature graphic

Eight phone shots, 1080 x 1920: real captures at a 412 x 641 phone view, device scale 2.62136, loaded with an android-app:// referer header (READINESS.md, the note on how),
headline in Noto Serif (what Android draws for the game's ui-serif). Made by `shoot.mjs` then
`node tools/store-kit/compose.mjs store/wardian-play/kit.json`. Ages are in simulated ten minute ticks; see READINESS.md
for why the day chip in the corner reads lower than the jar's real age.
1. "A sprout in a jar": a new jar, the first morning (chip "Day 1, morning").
2. "Ferns uncurl": the same jar after one week of ticks, the two ferns open.
3. "Plant what you like": three weeks of ticks, after the player bought and planted a glass vine, a ghost mushroom, a dew
   sprout and moss from the pouch.
4. "Come back to more": four weeks of ticks, morning.
5. "Evening, as yours is": the same jar at 19:00, warm light, a beetle glowing.
6. "Night in the jar": 23:00, the jar blue, a glow beetle by the glass.
7. "Spores buy seeds": the pouch, seeds bought, the stone and the shell in the jar (a toast covers the last row).
8. "A journal of arrivals": the journal's pencil pages.
`feature-graphic-1024x500.png`: a jar grown four weeks of ticks, at 19:00, WARDIAN set in Noto Serif in the lid's gold.
`play-icon-512.png`: the game's own icon (the jar), corners filled from its own full bleed maskable icon.

## Content rating questionnaire (IARC), answered from the code

- Category: Game. Violence, fear, sexual content, language, drugs, alcohol, tobacco, gambling: none. Bugs are small and
  calm; nothing eats anything and nothing dies.
- Users can interact: no. Photo makes a picture through the share sheet when tapped; COPY MY JAR copies the jar as text
  when tapped. Nothing is uploaded.
- **Shares location: optional.** If the player turns on "let the jar listen to your sky", the phone's location is read,
  rounded to about a kilometre and sent to api.open-meteo.com for the weather. Answer the location question
  accordingly ("the app can access location with the user's permission"; not shared with other users).
- Digital purchases: none. Expected: PEGI 3 / ESRB Everyone / IARC 3+ (an expectation).

## Data safety form, answered from what the code sends

Verified by watching a cold start loaded with an android-app:// referer header (the game's inTWA test does not see it, so this is the web copy's traffic; read: nothing in it changes inside the app except what READINESS.md names) (412 x 915, no cache, tap, six seconds, 14 Nov): the page, its
manifest, its 192 icon, /music-unlocks.js and /music-catalog.js, all lucidwinds.com. Read: the only other host in the
code is api.open-meteo.com, called only when the weather setting is on, with the rounded position, at most about once an
hour (the privacy page says the same). The music player, if opened, streams from lucidwinds.com and archive.org.
On the phone: lw_wardian_v1 (the jar, the pouch, settings, the last weather word and temperature, never the location),
wardian_launches (holds the song card on a first launch), sws_game_unlocks, sws_music_progress.

Field by field (conservative; his call below):
- Does the app collect or share any of the required user data types: **Yes**, because of the optional weather setting.
- Location, Approximate location: collected (it leaves the phone), optional (off until the player turns it on),
  purpose App functionality, processed ephemerally (not stored, by the app or, as far as the app controls, anywhere).
  Shared: it goes to Open Meteo, a third party, to answer the request. Google's guidance treats transfer to a service
  acting on the developer's behalf as not sharing; Open Meteo is a free public service, not a contracted processor, so
  the cautious answer is "shared: yes, approximate location, app functionality". Precise location: no (rounded first).
- Everything else: none. Encrypted in transit: yes (HTTPS). Deletion: nothing is stored to delete; turning the setting
  off clears the saved weather word.
- Privacy policy URL: `https://lucidwinds.com/satellites/wardian/privacy.html` (exists; covers the weather request,
  Photo, the music; does not name wardian_launches).
- Support email: `[support email]`.

## Where each claim comes from

- the starting jar: newJar() (two ferns, moss); the creatures: FAUNA_ORDER (springtail, pillbug, glowbeetle, snail,
  moth), all seen arriving in the shot run with no placing; plants: FLORA_ORDER (moss, fern, vine, mushroom, dewsprout,
  and the rares frostfern, sunburst, mooncap; a mooncap and a frost fern arrived on their own in the runs).
- seeds and prices: CONFIG.SEED_COST (moss 5, fern 12, vine 15, mushroom 15, dewsprout 10); the stone after seven
  nights and the shell after a pillbug: foundThings() and CONFIG.STONE_NIGHTS 7; places: BACKDROPS (windowsill, desk
  lamp, cold room).
- ten minute ticks: CONFIG.TICK_MIN 10; catch up while away: runCatchUp (capped at CONFIG.CATCHUP_CAP_DAYS 14).
- dormancy: CONFIG.DORMANT_AFTER_DRY_TICKS 480, WAKE_TICKS 6. Nothing dies: the sim.js suite "nothing dies" and the lint.
- settings: the Settings sheet (SOUND, MOTION, TILT, LET THE JAR LISTEN TO YOUR SKY, NORTHERN SEASONS, COPY MY JAR).
- offline: scripts/_offline_check.mjs, 14 Nov: a cold relaunch with the network cut drew the jar and its hint (picture opened).
