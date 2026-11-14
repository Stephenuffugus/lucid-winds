# Strata: what stands between it and a Play release (14 Nov 2026)

**How "as the Play app" was meant (corrected 14 Nov).** The shots and the network run were taken in headless Chrome
with an android-app:// referer header on the request. That header never reaches document.referrer (checked on Windup:
it read ""), so the game's own inTWA test did NOT see a Play app in these runs; the page ran as the web copy does.
Nothing visible in this game depends on that test (read), so the shots show what the Play app shows, but the runs
were not a Play app run. The one place it could differ, anything hidden only inside the app, is for the Pixel look.


Checked against satellites/strata as committed on store-kits-nov14 (the same files as add-sproing-jumper 18e4cfccd,
live 13 Nov with its privacy page), served from a local copy, loaded with an android-app:// referer header (see the note below).
"Ran" means this kit ran it and looked at the picture; "read" means taken from the code. Nothing in the game was changed.

The short version: the Play gates are green and nothing about the player is sent. One thing should be fixed before the
store page leans on the game's own hook: "every fossil is the only one" is not true across players today (item 1).

## The Play gates (ran once: node scripts/twa_ready.mjs strata, 14 Nov)

Nine ok: no Stripe checkout; no portal exit at all; no ad SDK; no analytics; no sign in wall; web manifest; service
worker; own privacy page; manifest bubblewrap ready. One warning, "cold launches offline: check did not run". Run by
hand: worker active (strata-shell-20261113b, 7 precached), a cold relaunch with the network cut drew STRATA, its line,
DIG, MUSEUM and HOW (picture opened); the script then says FAILED only because its count of start controls is a fixed
list of selectors from other games (0 found), and twa_ready turns that into the server hint. Offline works.

## Left before upload

1. His calls below, and item 1.
2. An upload keystore for com.skywolfstudio.strata (twa/twa-manifest.json points at
   /home/codespace/.strata-keys/strata-upload.jks, not made yet), backed up, fingerprints in assetlinks.json.
3. bubblewrap build from twa/ (as store/sixfold-play/BUILD.md).
4. One look on the Pixel, installed, offline: the four tool icons (below), the song card on a second launch, a specimen
   link opening as a crate inside the app, MAKE A PLATE through the share sheet.
5. Console: PLAY-LISTING.md, the eight shots, feature graphic, icon, rating and Data safety answers.

## Things to fix or check (most useful first)

1. **"Every fossil is the only one" is true within one museum, not across players.** Read and counted. A site's seed is
   seedFromString('site' + museum size + ':' + frames since load) (newSite, index.html 2955; A NEW SITE uses the frame
   count too). The frame count at a first dig is small: tapping DIG one to sixty seconds after opening gives 3,541
   possible first skeletons (counted with the game's own hash in node), so among about 70 new players the odds are
   even that two share a first animal, and a player who taps DIG at the same moment as another gets the same one. The
   title screen and the web manifest both make the claim; the name card says "A SPECIES NOBODY HAS SEEN". Smallest
   fix, outside the deterministic SIM code (which must stay seeded): when DIG or A NEW SITE draws a seed, mix in 32
   random bits from crypto.getRandomValues (the seed is then stored with the specimen, so a specimen still rebuilds
   from its seed and links still work). With 32 bit seeds the chance two players ever share an animal is then
   negligible for any player count this game will see. Until then the listing says only that the game builds each
   skeleton from a number drawn when you dig (PLAY-LISTING.md, "The hook, checked").
2. **The tool icons are emoji** (brush U+1F9F9 broom, chisel U+1F528 hammer, pick U+26CF, scan U+1F50D). This box has no
   colour emoji font and drew empty boxes; the shots load Noto Color Emoji for those four spans only, which is what
   Android draws. **A check on a real phone is still owed.** Note the brush is drawn as a broom on every phone.
3. **The privacy page does not name strata_launches** (seen in the network run's storage; the first launch song card
   hold of 13 Nov). Nothing leaves the phone; one line completes the page.
4. **The museum hall shows two plinths at a time on a phone** and opens scrolled to the first specimen (seen: after five
   digs the hall opened on the same first two every time). A player with a full hall has to scroll to see the newest
   one they just hung. Smallest fix: open the hall scrolled to the newest plinth.
5. **The placard says "Found by a field hand"** when the player has typed no name in the who field (seen); fine, but it
   reads as a placeholder.

## How the shots were made (real states, never drawn)

shoot.mjs and shoot-hall.mjs, a 412 x 641 phone view at device scale 2.62136, fresh profile, Roboto loaded for the game's
system font and Noto Color Emoji for the four tool icons. The first dig was opened with the DIG button. Sites were then
chosen with the game's own STRATA_TEST.site(seed, depth) hook, which calls the same generator DIG calls, so the shots
show five different animals at four depths. The rock was cleared with real pointer strokes over a bone (the method of
the game's tools/shots.mjs) and with STRATA_TEST.clean and liftAll, which run the game's own brush stroke along each
bone and lift the bones the rules allow. Everything after that was reached by tapping the game's own buttons: MOUNT IT,
ALL (place every bone), NAME IT, typing a dedication, KEEP IT, a plinth. Seeds used: 4242, 90210, 31337, 777 and 5150.
The feature graphic is the hall from the same run, loaded from the game's own save (museum-save.json).

Faults still visible, per shot:
- 1 half out: the skeleton is mostly spine and ribs at this stage, so it reads as a long shape until shot 2.
- 2 cleared: a dark halo of cleared rock round the bones (that is how cleared rock draws).
- 3 lifted: the skeleton's outline in the rock, MOUNT IT at the bottom; four bones left in the rock.
- 4 bench: the frame drawn faint (by design, waiting for bones); the tray's small counts.
- 5 mounted: the animal is cut at the top and right edge of the frame at this phone size.
- 6 name card: covers the top half of the mounted animal.
- 7 hall: two of five plinths show; the third is cut at the right edge.
- 8 placard: the sheet covers the hall.
No debug text, no song card, no Music button over play, no empty state.

## The icon (ran: 48, 96 and 192 px in a launcher circle, on dark and light)

Verdict: it reads. A cream fossil skull with teeth on striped rock; at 48 px the skull and teeth are clear on both
backgrounds. The circle crops the skull's snout a little at the left. No candidates made. play-icon-512.png is the
game's icon-512.png with its corners filled from its own full bleed maskable icon (flatten_icon.py).

## His calls

1. **Item 1 before listing?** Suggested: yes, it is a few lines in newSite and the A NEW SITE button, and it makes the
   game's best store line ("every fossil is the only one") true; then put that line back in the short description.
2. **Price.** Suggested: $0.99, no ads, no purchases. It is the most store friendly idea of the paper family (a museum
   that is yours), with no level count to run out. Against: the first minute is slow scraping; the shots carry it.
3. **Audience.** Suggested: all ages including children. The only typed text is a dedication and placard name that
   stays on the phone unless the player shares a fossil; nothing is collected.
4. **Name.** "Strata: Fossil Dig" in title case, or STRATA.
5. **Support email** and the music licence (as for the other Play titles).
