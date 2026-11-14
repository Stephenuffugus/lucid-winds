# Airworthy: what stands between it and a Play release (14 Nov 2026)

**Shots and checks came from play-queue-next5 at 0ce9441e29e17cf37a63ab3864e717dadb4bbb52**, the same /tmp/kits-serve export as Windup and Inkswing.
True only once that branch is live. Nothing in the game was changed. The game has no inTWA test; the referer header
used in the runs changes nothing it draws.

## The Play gates

As for Windup (store/windup-play/READINESS.md): eight ok, the manifest gate red only for the helper script missing from
the export (alone: "ready for bubblewrap init"), the false offline warning. Offline by hand: a cold relaunch with the
network cut drew AIRWORTHY, "Every crease counts." and the menu. Green.

## Left before upload

1. play-queue-next5 deployed. 2. His calls. 3. A keystore for com.skywolfstudio.airworthy
(/home/codespace/.airworthy-keys/airworthy-upload.jks, not made), fingerprints in assetlinks.json. 4. bubblewrap build.
5. Pixel look: a pull under a real thumb, pinch zoom, a shared plane link. 6. Console entries.

## Things to fix (none blocks a release)

1. **The challenges screen says "Six of them"** (index.html 506) above a list of eleven (CHALLENGES: gym 3, backyard 3,
   canyon 2, stadium 3). Smallest fix: "Eleven of them", or drop the number.
2. **The last result card follows you to a new place.** Seen: after a throw in the gym, choosing Backyard and TO THE GYM
   opened the Backyard with the gym's "The Tumbler, 11.5 m" card over it (raw a-yard.png on this box). Smallest fix:
   clear the result card when the field opens.
3. **The starting plane is a Tumbler.** Every throw in this run (four places, pulls from 20 to 34 degrees) came out a
   Tumbler at 10 to 14 m with two stalls; the shots show that honestly. A first flight that stalls teaches TRIM, which is
   the design, but a better default fold would make the first throw feel better.
4. The game's system font: this box has none; Roboto was loaded for the shots.

## The store pictures

shoot.mjs: a fresh profile; each throw a real mouse pull on the field and release, the flight in real time; TO THE GYM,
the course chips, TRIM, THROW AGAIN, THE WORKSHOP, NEXT, THE WIND TUNNEL, FLY IT, THE CHALLENGES and THE HANGAR tapped.
Faults: the plane is small at thumbnail size in 2, 4 and 5; 3's card covers the hall; 6 is a fold step, not a plane;
the hangar was empty (nothing folded to the end in this run) and is not shown. No debug text, no song card, no Music
button over play.

## The icon (ran: 48, 96, 192)

Verdict: it reads. A paper plane with its dotted path on cream; at 48 on a light home screen the cream circle is pale,
the plane is clear. play-icon-512.png fills the icon's white corners from its own maskable icon.

## His calls

1. Price: suggested $0.99 (four places, eleven challenges, a workshop, a tunnel: the most content of this group).
2. Audience: all ages. 3. Name: "Airworthy: Paper Plane Lab" or AIRWORTHY. 4. Item 3 (the default fold).
5. Support email and the music licence.
