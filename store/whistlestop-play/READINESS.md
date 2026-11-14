# Whistlestop: what stands between it and a Play release (14 Nov 2026)

**How "as the Play app" was meant (corrected 14 Nov).** The shots and the network run were taken in headless Chrome
with an android-app:// referer header on the request. That header never reaches document.referrer (checked on Windup:
it read ""), so the game's own inTWA test did NOT see a Play app in these runs; the page ran as the web copy does.
Nothing visible in this game depends on that test (read), so the shots show what the Play app shows, but the runs
were not a Play app run. The one place it could differ, anything hidden only inside the app, is for the Pixel look.


Checked against satellites/whistlestop at add-sproing-jumper 9dff019e2 (worker cache whistlestop-shell-20261113b),
served from a local copy, loaded with an android-app:// referer header (see the note below). "Ran" means this kit ran it and looked
at the picture; "read" means taken from the code. Nothing in the game was changed.

The short version: ready, apart from the owner's side (keystore, Console). The privacy page that the Play queue said was
missing now exists (13 Nov). Two small copy faults and one missing line on the privacy page are worth fixing first.

## The Play gates (ran once: node scripts/twa_ready.mjs whistlestop, 14 Nov)

Nine ok: no Stripe checkout; no portal exit at all; no ad SDK; no analytics; no sign in wall; web manifest; service
worker; own privacy page; manifest bubblewrap ready. One warning, "cold launches offline: check did not run", which is
not true: the check crashed because scratch/shots/ does not exist in a fresh checkout (see store/bandits-box-play/
READINESS.md). Run by hand after creating the folder: worker active, shell precached (7 files), a cold relaunch with the
network cut drew the title, the tag line and the BUILD, PUZZLES and HOW buttons (picture opened); the check then prints
"FAILED" only because its count of start controls uses a fixed list of selectors written for other games (0 found).
Offline works.

## Left before upload

1. His calls below.
2. An upload keystore for com.skywolfstudio.whistlestop (twa/twa-manifest.json points at
   /home/codespace/.whistlestop-keys/whistlestop-upload.jks, not made yet), backed up, its fingerprints in
   lucidwinds.com/.well-known/assetlinks.json.
3. bubblewrap build from twa/ (as store/sixfold-play/BUILD.md).
4. One look on the Pixel, installed, offline: no URL bar, the Trains button's engine emoji, the song card on a second
   launch, a shared rug link opening inside the app.
5. Console: PLAY-LISTING.md, the eight shots, feature graphic, icon, rating and Data safety answers.

## Things to check or fix (most useful first)

1. **The train tray says "Drag an engine onto the track", but the game wants a tap.** Read and ran: the engine buttons
   only listen for a click, then the hint says "Now tap the track." (renderEngines, index.html 4662). A drag from the
   tray does nothing (this kit's first try dragged and placed no train). Smallest fix: the tray's line reads "Tap an
   engine, then tap the track."
2. **The privacy page does not name one local storage key**, whistlestop_launches (the first launch song card hold, added
   13 Nov). Seen in the network run's storage. Nothing leaves the phone, so the Data safety answer stands; one line on
   privacy.html makes it complete.
3. **The title screen on a short phone**: at 412 x 641 and at 412 x 915 the WHISTLESTOP title and the tag line sit on the
   oval of track, and the rail runs through the tag line (seen). At 800 x 600 (the offline picture) the menu sits inside
   the oval and it looks right. Not a blocker; the title is not in the store shots.
4. **The icon files have white corners.** Read and seen: icon-512.png (and the doohickey one) bake a rounded square onto
   white grid paper. Fine as a launcher icon (the mask cuts the corners) but the Play listing wants a full square, so
   play-icon-512.png here is that icon over the game's own full bleed maskable icon (flatten_icon.py, radius 112;
   corner checked at 2x, no fringe).
5. **The Trains button is an emoji** (U+1F684, a high speed train). This box has no colour emoji font; the shots load
   Noto Color Emoji for that button only, which is what Android draws. Check on the Pixel.
6. **Music.** A first launch holds the song card (read, and no card appeared in the fresh profile runs). On a second
   launch a "Music" pill shows in the bottom left of the title screen only (seen); it was not seen over a board or the
   puzzle list in any run. The licence question for a paid app is the same as Bandit's Box item 6.

## The store pictures (ran; each opened and looked at)

Made by shoot.mjs: taps the switches where the player sees them and pulls the whistle; between flips it steps the
clock with the game's own WHISTLESTOP_TEST.advance (the real simulation, the method of the game's tools/shots.mjs), so a
puzzle's own answer lands at its own times. The rug in shot 8 was laid with the game's buildOps hook (the same snap code
a dragged piece runs through); the two trains were placed by tapping an engine and then the track, and the whistle was
pulled by tapping TOOT. Faults still visible:
- 1 The First Switch: the board is small in the frame, a lot of rug around it; the hint card is small text.
- 2 Round and Round: clear and the most readable at thumbnail size.
- 3 The Timed Loop: Blue sits at the crossing behind the station roofs; busy at thumbnail size.
- 4 The Figure Eight: the trains are small.
- 5 Four Stations: a tall thin line of track; the four train labels carry it.
- 6 Result card: covers most of the board (that is how the card sits); only the bottom stations show behind it.
- 7 Puzzle list: nine of the twelve rows show, all with three stars after the shot run cleared ten.
- 8 Build: clear; the piece tray and the TOOT button read well.
No debug text, no song card, no Music button, no emoji box, no empty state in any of the eight. Roboto was loaded for the
game's system font so the text matches a Pixel (this box draws DejaVu otherwise).
Feature graphic: The Figure Eight board at a 584 x 500 view on the game's own floor colour, the title at the left. The
plank lines of the floor stop where the board capture starts (a faint seam at x 440). Not shot: Swap, The Passing Loop,
The Long Way; my replay of Two Loops bumped (a timing fault of the replay, not checked further; not a claim about the
game) and The Shunt was not played.

## The icon (ran: 48, 96 and 192 px in a launcher circle, on dark and light)

Verdict: it reads. A red toy engine on cream at every size; at 48 px the engine is small but unmistakable on both
backgrounds. No candidates made.

## His calls

1. **Price.** Suggested: $0.99, no ads, no purchases. Reasons: it is a finished puzzle game with a clear promise (twelve
   puzzles and a builder), it plays offline, and it matches the studio's Play titles (TUMBLE, Shutterbug). Against it:
   twelve puzzles is a short game for the money in some players' eyes; a free listing would carry the paper family
   (Whistlestop, Doohickey, Strata) as a set. If he prefers free, nothing else in the copy changes but one line.
2. **Audience.** Suggested: all ages including children; it collects nothing and the only outward thing is a link the
   player copies by hand. The Families review is slower; 13 and over is the quick route.
3. **Name.** "Whistlestop: Train Set Puzzle" in title case, or "WHISTLESTOP: Toy Train Puzzles" in the page's capitals.
4. **Fix item 1** (one line of copy) before the shots go stale? The shots do not show the tray's line, so they hold
   either way.
5. **Support email** and the music licence.
