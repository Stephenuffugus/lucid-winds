# Wardian: what stands between it and a Play release (14 Nov 2026)

**How "as the Play app" was meant (corrected 14 Nov).** The shots and the network run were taken in headless Chrome
with an android-app:// referer header on the request. That header never reaches document.referrer (checked on Windup:
it read ""), so the game's own inTWA test did NOT see a Play app in these runs; the page ran as the web copy does.
Nothing visible in this game depends on that test (read), so the shots show what the Play app shows, but the runs
were not a Play app run. The one place it could differ, anything hidden only inside the app, is for the Pixel look.


Checked against satellites/wardian as committed on store-kits-nov14 (the same files as add-sproing-jumper 18e4cfccd, live
13 Nov with its privacy page), served from a local copy, loaded with an android-app:// referer header (see the note below). "Ran" means this kit ran it and looked
at the picture; "read" means taken from the code. Nothing in the game was changed.

The short version: the gates are green and the "nothing can die" promise is true in the code. The Data safety form is
the one place this kit differs from the other four: the optional weather setting sends a rounded location to a third
party, so the honest answer there is Yes. The store shots are quiet and similar to each other, which suits the game but
sells it weakly; and the day counter in the corner of each shot does not match the jar's simulated age (item 2).

## The Play gates (ran once: node scripts/twa_ready.mjs wardian, 14 Nov)

Nine ok: no Stripe checkout; no portal exit at all; no ad SDK; no analytics; no sign in wall; web manifest; service
worker; own privacy page; manifest bubblewrap ready (orientation portrait). One warning, "cold launches offline: check
did not run". Run by hand: worker active (wardian-shell-20261113b, 7 precached), a cold relaunch with the network cut
drew the jar, "Day 1, afternoon" and the hint (picture opened); "FAILED" there is the check's fixed list of start
controls (0 found). Offline works. Note the gates do not look at third party hosts: api.open-meteo.com is in the code.

## Left before upload

1. His calls below (the Data safety answer above all).
2. An upload keystore for com.skywolfstudio.wardian (twa/twa-manifest.json points at
   /home/codespace/.wardian-keys/wardian-upload.jks, not made yet), backed up, fingerprints in assetlinks.json.
3. bubblewrap build from twa/. twa-manifest.json turns on bubblewrap's locationDelegation feature, which is what lets
   the page's geolocation call work inside the app; the generated AndroidManifest then asks for location (coarse is
   enough; check it does not add fine location). Without the feature the sky setting would simply fail and the jar runs
   on the clock, which the game already handles.
4. One look on the Pixel, installed: the weather setting asks for location and a rainy day shows rain on the glass; Photo
   through the share sheet; the song card on a second launch; tilt.
5. Console: PLAY-LISTING.md, eight shots, feature graphic, icon, rating and Data safety answers.

## Things to know or fix

1. **Data safety: Yes, approximate location, optional.** Read (index.html 3123 to 3170; the privacy page agrees). The
   other four kits answer No; this one cannot. PLAY-LISTING.md gives the field by field answer. If he would rather answer
   No everywhere, the smallest fix is to hide "LET THE JAR LISTEN TO YOUR SKY" when the page runs as the Play app
   (window.SWS_IN_TWA or the referrer test the other games use); the jar then runs on the clock, as it does for anyone
   who declines.
2. **The day chip in the shots reads lower than the jar's age.** Ran. The shots age the jar with the game's own
   WARDIAN_TEST.advance (real simulation ticks) and set the hour with setHour, which moves the clock offset back to
   today; the chip counts days on the clock, so a jar four simulated weeks old says "Day 7". On a phone the chip and the
   jar agree (both follow the real clock). The headlines avoid day numbers for that reason; the chip is visible in the
   shots. If he wants the chip to match, the shots need a run where the browser's clock itself is moved forward, which
   this kit did not do.
3. **Catch up is capped at 14 days** (CONFIG.CATCHUP_CAP_DAYS, read): a jar left a month shows the last two weeks of
   growth. The listing says "grows while you are away" and does not promise more.
4. **The first hint stays up** ("Swipe down to mist. Tap the glass to say hello."): seen in every jar shot, at every age,
   including after a mist in this run. The queue (13 Nov) worried it showed only for a moment; here it never left.
   It is on all six jar shots and the feature graphic. Smallest fix: drop it after the first mist and the first tap.
5. **The privacy page does not name wardian_launches** (seen in storage; the first launch song card hold). One line.
6. **Fonts:** the game asks for ui-serif; this box drew its own serif, a Pixel draws Noto Serif. Headlines and the
   feature graphic are set in Noto Serif. The in game text in the shots is this box's serif.

## How the shots were made (real states)

shoot.mjs, a 412 x 641 phone view at device scale 2.62136, a fresh profile. The jar is aged with the game's own
WARDIAN_TEST.advance(n, 'twoDay'): n real ten minute ticks of the simulation, misting every two days (the habit the
game's own sim.js tests), and the hour with setHour. Nothing was placed with the place() hook: every creature and the
rare plants arrived through the simulation (springtails, pillbug, snail, moth, two glow beetles, a mooncap; a frost fern
in the feature graphic run). The pouch was used with real taps (PLANT for vine, mushroom, dew sprout, moss; TAKE for the
stone and the shell), and the seeds were planted by tapping a seed chip and then the soil. Shot ages in ticks: 1 none,
2 one week, 3 three weeks, 4 to 6 four weeks. A mist was done with a real swipe down the glass; its picture showed no
visible mist (a toast about spores covered the moment) and was not used.

Faults per shot: 1 the jar is nearly empty (true to day one); 2 to 4 look alike at thumbnail size, the change is the
plants on the left; 5 and 6 are dark, the glow beetle is a small point of light; 7 a toast ("A small spiral shell is in
the jar") covers the last pouch row; 8 the journal's bottom card is cut. The hint line (item 4) shows on 1 to 6.
Feature graphic: the jar at evening on the right, the name and the game's own line on the left; the hint line shows in
the jar and the left panel's colour does not quite match the room behind the jar (a seam at x 504).

## The icon (ran: 48, 96 and 192 px in a launcher circle, on dark and light)

Verdict: it reads. A gold lidded jar of green moss on a dark ground; at 48 px on a dark home screen it is the dimmest of
the five kits, but the gold lid and the green still say "jar of moss". No candidates made. play-icon-512.png is the
game's icon-512.png (white corners) over its own full bleed maskable icon (flatten_icon.py).

## His calls

1. **Data safety and the weather setting** (item 1): keep it in the Play app and answer Yes, approximate location,
   optional, or hide it in the app and answer No. Suggested: hide it in the app for the first release; the simplest
   review, and the jar is whole without it.
2. **Price.** Suggested: free. A slow idle jar is hard to sell at a price on day one (the queue said the same); free and
   quiet, with no ads, it can earn ratings for the studio's page. Against: no income from it.
3. **Audience.** Suggested: all ages including children only if the weather setting is hidden in the app; with it, 13 and
   over, since a children's listing that asks for location draws a stricter review.
4. **Name.** "Wardian: A Jar That Grows", or WARDIAN.
5. **Item 4** (the hint that never leaves) before the shots are final? The shots would be cleaner after it.
6. **Support email** and the music licence.
