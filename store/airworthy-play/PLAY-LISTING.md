# AIRWORTHY, Google Play listing copy (14 Nov 2026, written against satellites/airworthy at play-queue-next5 0ce9441e2)

True only once play-queue-next5 is live. Studio voice as the other kits. Character counts measured by script.

## App name (30 max)

`Airworthy: Paper Plane Lab` (26). Title case; the page writes AIRWORTHY (his call). Fallback `Airworthy`.

## Short description (80 max)

```
Fold a paper plane, pull back, let go. Trim it and see how far it flies.
```
(72 characters, measured.)

To test against it:
```
Fold it, throw it, trim it. A paper plane game where every crease counts.
```
(73)

## Full description (4000 max)

```
A paper aeroplane and a school gym. Pull back from the plane, let go, and watch it fly the length of the hall, stall, catch itself and land.

Every flight is measured and named: how far it went, how long it stayed up, how many times it stalled, and what kind of flyer it was. There are six kinds, from The Dart to The Brick, and each comes with a line on what to change. Bend the elevators a hair with TRIM and throw it again.

Then fold your own. The workshop takes you through six creases (the nose, how many folds, the wing width, winglets, the V, and anything on the nose) and every choice changes how the plane flies. Tape on a paperclip, googly eyes, a penny or a fidget spinner if you have earned them. Planes you fold go in your hangar to fly again or share as a link.

Try a plane in the wind tunnel to see its lift and drag before you throw it. Fly in four places: the gym, the backyard with its fan and its warm air over the grill, a canyon, and a stadium. Eleven challenges set the throw and ask for a plane that can do it, with bronze, silver and gold for each.

Settings: sound, motion, and steady hands.

Plays offline once it has loaded. Every sound is made on the phone.

No ads. No purchases. No account.

From Sky Wolf Studio.
```
(1246 characters, measured.)

## Release notes (en-US, 500 max)

```
First release of Airworthy: fold a paper plane, throw it in four places and chase eleven challenges.
```

## Category and tags

Games, Simulation (a flight toy with real folds), second choice Casual. Tags: Simulation, Casual, Physics, Single
player, Offline.

## Screenshots and feature graphic

Eight phone shots, 1080 x 1920, real captures at 412 x 641, device scale 2.62136, headline in Roboto. Made by
`shoot.mjs` then `node tools/store-kit/compose.mjs store/airworthy-play/kit.json`.
1. "Pull back, let go": the gym, the pull line at 34 degrees, the plane on the sling.
2. "Fly the length of the hall": 1 s into that throw, the dotted path, the plane rising after a stall.
3. "Every flight gets a name": the result card, The Tumbler, 11.5 m in 4.3 s, 2 stalls.
4. "Fly it down a canyon": the Canyon mid flight among its updrafts.
5. "Or across a stadium": the Stadium mid flight.
6. "Fold your own plane": the workshop, crease 1 of 6, "How does the nose go?".
7. "Test it in the wind tunnel": the tunnel with lift, drag and its numbers.
8. "Challenges with medals": the challenge list, bronze, silver and gold marks.
`feature-graphic-1024x500.png`: the Canyon mid flight, AIRWORTHY and the title screen's line ("Every crease counts.")
with "Fold it, throw it, trim it." `play-icon-512.png`: the game's icon (a paper plane and its dotted path), corners
filled from its own maskable icon.

## Content rating questionnaire (IARC)

- Game. Violence, fear, sexual content, language, drugs, alcohol, tobacco, gambling: none. Medals are earned by flying.
- Users can interact: no. A folded plane can be shared as a link through the phone's share sheet when tapped.
- Location: no. Purchases: none. Expected PEGI 3 / ESRB Everyone (an expectation).

## Data safety form

Read: no host but lucidwinds.com in the page (searched); the studio's music scripts as in the other kits. On the phone:
lw_airworthy_v1 (hangar, medals, settings), airworthy_launches, sws_game_unlocks, sws_music_progress.
- Collect or share any required user data types: No.
- Privacy policy URL: `https://lucidwinds.com/satellites/airworthy/privacy.html` (on play-queue-next5; names
  airworthy_launches). Support email: `[support email]`.

## Where each claim comes from

- six creases: FOLDS (nose, noseFolds, wing, fins, the V, the nose load); "crease 1 of 6" seen.
- six kinds of flight: the classes (Tumbler, Porpoise, Floater, Dart, Cruiser, Brick).
- doodads: DOODADS (Paperclip, Googly eyes, Rubber band, Penny, Finger puppet, Chip clip, Bouncy ball, Fidget
  spinner), some locked until earned (seen: bronze, silver, gold marks on the trim screen).
- four places: COURSES (gym, yard, canyon, stadium); eleven challenges: CHALLENGES ids (gym 3, yard 3, canyon 2,
  stadium 3); medals bronze, silver, gold on each (seen).
- offline: _offline_check.mjs on the export: a cold relaunch with the network cut drew the title and its buttons.
