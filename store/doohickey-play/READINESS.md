# Doohickey: what stands between it and a Play release (14 Nov 2026)

**How "as the Play app" was meant (corrected 14 Nov).** The shots and the network run were taken in headless Chrome
with an android-app:// referer header on the request. That header never reaches document.referrer (checked on Windup:
it read ""), so the game's own inTWA test did NOT see a Play app in these runs; the page ran as the web copy does.
Nothing visible in this game depends on that test (read), so the shots show what the Play app shows, but the runs
were not a Play app run. The one place it could differ, anything hidden only inside the app, is for the Pixel look.


Checked against satellites/doohickey at add-sproing-jumper 9dff019e2 (worker cache doohickey-shell-20261113b), served
from a local copy, loaded with an android-app:// referer header (see the note below). "Ran" means this kit ran it and looked at the
picture; "read" means taken from the code. Nothing in the game was changed.

The short version: ready apart from the owner's side, with two things worth his eye: the icon is weak at launcher size,
and the game is small held upright (the listing tells people it is best sideways).

## The Play gates (ran once: node scripts/twa_ready.mjs doohickey, 14 Nov)

Nine ok: no Stripe checkout; no portal exit at all; no ad SDK; no analytics; no sign in wall; web manifest; service
worker; own privacy page; manifest bubblewrap ready. One warning, "cold launches offline: check did not run": false,
the check crashed on a missing scratch/shots folder (see store/bandits-box-play/READINESS.md). Run by hand after
creating it: worker active, shell precached, a cold relaunch with the network cut drew DOOHICKEY, its line and PLAY,
SANDBOX, HOW (picture opened); "FAILED" there is the check's fixed list of start controls (0 found), not the game.

## Left before upload

1. His calls below.
2. An upload keystore for com.skywolfstudio.doohickey (twa/twa-manifest.json points at
   /home/codespace/.doohickey-keys/doohickey-upload.jks, not made yet), backed up, its fingerprints in assetlinks.json.
3. bubblewrap build from twa/ (as store/sixfold-play/BUILD.md). Orientation is "default" (the manifest says any).
4. One look on the Pixel, installed, offline: no URL bar; held upright and sideways; Film It (the share sheet with a
   video file, or a download, inside a TWA; not tested here); a shared machine link opening inside the app; the song
   card on a second launch.
5. Console: PLAY-LISTING.md, eight landscape shots, feature graphic, icon, rating and Data safety answers.

## Things to check or fix (most useful first)

1. **Held upright, the board is a thin strip.** Ran: at 412 x 641 the graph paper board fills about a third of the
   screen's height, with the tray and a large empty band under it; the parts are small to drag. Sideways (915 x 412)
   it fills the screen. The listing says "best sideways"; a rotate hint on a first upright launch would help (game
   code, not this kit's).
2. **The icon reads poorly at launcher size** (below).
3. **The privacy page does not name doohickey_launches** (seen in the network run's storage; the first launch song card
   hold added 13 Nov). Nothing leaves the phone; one line makes the page complete.
4. **The bell sits under the STOP button** in The Fan and the Balloon (shot 4, seen): the bell is at the top of the board
   and the STOP button overlaps half of it while a run is on. In The Long Way Round and Skyward the bell is near the top
   too. Small; the bell is the goal, so it should not be covered. Not fixed (game code).
5. **The build screen leaves the right of a sideways phone empty** (shot 1 and 8, seen): before GO the board is drawn
   at a size that leaves a band of empty paper on the right; once a run starts the board fills the width. Cosmetic.
6. **Music.** A first launch holds the song card (read; none appeared in the fresh profile runs). On the offline
   relaunch (a second visit) a "Music" pill sits bottom left on the title screen (seen); not seen over a board.
   The music licence question is the same as Bandit's Box item 6.

## The store pictures (ran; each opened and looked at)

Made by shoot.mjs and shoot-sandbox.mjs. Each level's machine is placed with the game's own
DOOHICKEY_TEST.solution() hook (the level's authored answer, the parts a player drags from the tray), GO is tapped, and
the clock is stepped with DOOHICKEY_TEST.advance (the real physics). A first try dragged the first level's parts from
the tray by hand: they landed where dropped, but flat (angles are set with the dial), and the marble did not reach the
bell, so the authored answer was used. All twenty levels rang their bells for three stars in the shot run. The sandbox
machine in shot 8 and the feature graphic was laid out for the picture with DOOHICKEY_TEST.place (sixteen parts). Roboto
was loaded for the game's system font (this box has none). Faults still visible:
- 1: the board does not fill the width before GO (item 5); the tray shows two spent parts.
- 2, 6: strong; the dominoes are small at thumbnail size.
- 3: three marbles bunch at the bottom right; the bell is under the post.
- 4: the bell half under STOP (item 4); a lot of empty paper.
- 5: the cat is small; the scene is mostly paper.
- 7: the result card covers the left third of the board.
- 8: the tray of ten parts reads; the empty band on the right (item 5).
No debug text, no song card, no Music button over play, no empty state in any of the eight.

## The icon (ran: 48, 96 and 192 px in a launcher circle, on dark and light)

Verdict: it does not read well. The drawing (a marble on its stick top left, three dominoes and the bell bottom right on
a floor line) is spread thin on cream paper; at 48 px it is a few small marks, and on a light home screen the cream
circle melts into the background. In the circle the floor line runs off both sides. Three candidates from the game's own
icon art, in icon-candidates/ (icon-candidates.py: the same drawing cut from its paper, scaled up, on clean grid paper):
- a-bigger-paper.png: the drawing at 74 percent on the original cream. Better at 96; still pale on light.
- b-bigger-deeper-paper.png: the same on a deeper paper (#E2CF9E). Holds on both screens. **The one I would ship.**
- c-biggest-deeper-paper.png: 84 percent; the floor line touches the circle's edge.
None of them fixes the root fault, a sparse drawing with no single subject; a new icon (one marble mid fall onto a
domino, or the bell) is a job for an artist. A new icon must also go into the game's own icon files (the launcher reads
the web manifest), which is game code.

## His calls

1. **Price.** Suggested: $0.99, no ads, no purchases: twenty levels, a sandbox with sharing and Film It, offline. It
   sells best as a short clip (a machine almost working), which suits the studio's video plans. Against: the first
   minute teaches less than Whistlestop's. Free would be the choice only if the paper family (Whistlestop, Doohickey,
   Strata) goes out free as a set.
2. **Audience.** Suggested: all ages including children; nothing is collected, sharing is the phone's own share sheet.
   13 and over is the quicker review.
3. **Name.** "Doohickey: Marble Machines" (title case) or DOOHICKEY.
4. **Screens.** Landscape shots (chosen here) or portrait (the board would be small; not made).
5. **Icon.** Ship today's, or candidate b, or ask an artist.
6. **Support email** and the music licence.
