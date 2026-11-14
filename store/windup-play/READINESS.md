# Windup: what stands between it and a Play release (14 Nov 2026)

**Shots and checks came from play-queue-next5 at 0ce9441e29e17cf37a63ab3864e717dadb4bbb52**, exported with git archive into /tmp/kits-serve (the four
games plus music-unlocks.js, music-catalog.js, music-player.js, music-tracks.js and favicon.ico from the same commit)
and served from there. This kit is true only once that branch is live. Nothing in the game was changed.

## The Play gates (ran: node scripts/twa_ready.mjs windup, from the play-queue-next5 export, 14 Nov)

First, an honest note on the runs. A first attempt ran from the wrong folder (a failed extract left the shell in
/workspaces/lucid-winds), so it judged the old copy there and reported "no privacy page"; that run is void. The run
from the export reported eight ok (no Stripe, no portal exit, no ads, no analytics, no sign in wall, manifest, service
worker, own privacy page), "manifest is bubblewrap ready" red only because the export lacked the helper script
scripts/_twa_manifest_check.mjs (run on its own after adding it: "ready for bubblewrap init"), and the usual false
offline warning. The offline check run by hand: worker active, a cold relaunch with the network cut drew the box,
"Twinkle Twinkle" and PUNCH; its FAILED is the fixed census list (0 known start controls). In short: green.

## Left before upload

1. play-queue-next5 deployed. 2. His calls. 3. A keystore for com.skywolfstudio.windup (twa/twa-manifest.json points at
/home/codespace/.windup-keys/windup-upload.jks), fingerprints in assetlinks.json. 4. bubblewrap build. 5. One look on the
Pixel: the crank under a thumb, AUDIO export, a gift link opening inside the app, the printable strip button absent.
6. Console entries from PLAY-LISTING.md.

## Things to know or fix

1. **How "the Play app" was played, and a correction for the earlier kits.** A puppeteer referer header never reaches
   document.referrer for an android-app:// address (checked: document.referrer read "" with the header set). So the
   earlier kits' "played as the Play app" meant only that the server saw that header; the page's own inTWA tests did not
   fire. Here the game's own session marker (sessionStorage windup_twa = 1, which its inTWA test reads) was set before
   load, and the printable strip button and its beta line were then gone (checked). In the earlier five games no
   visible element depends on inTWA, so their shots stand.
2. **A diced tune keeps the old tune's name.** Seen: after DICE and DONE the name chip still said "Twinkle Twinkle" and the
   shelf shows two "Twinkle Twinkle" cards (63 holes and 42). Smallest fix: DICE names the strip ("A new tune" or a
   rolled name) or blanks it.
3. **The shelf cards sit two on the first row and one per row after** at 412 wide (seen, shot 5). Cosmetic.
4. **Pull the ribbon:** a drag across the parcel did not open it in headless Chrome (seen); the opening needs a check on
   the Pixel. The shot shows the wrapped parcel, which is real.
5. **Happy Birthday** is in the box. The code's note says every starter is older than any copyright; the melody is the
   1893 "Good Morning to All", and a US court held the song's copyright claim invalid in 2016. His call whether to keep it.
6. The crank's touch ring (a faint circle round the hub while turning) shows in shots 1, 4 and 8. That is the game.

## The store pictures

shoot.mjs: a fresh profile; the crank turned with real circular drags round its hub; PUNCH, DICE, DONE, the menu, THE
SHELF and a shelf card, GIVE IT AWAY, typing, a wrapping, all tapped. The parcel is a real link made by the game's own
packGift (what SHARE THE LINK sends) opened in a second fresh profile. Roboto loaded for the system font (this box has
none). Faults: 1 and 4 alike; the strip's holes are small dots at thumbnail size; 2 and 3 are mostly paper; 7 is a
parcel with no box in sight. No debug text, no song card, no Music button over play.

## The icon (ran: 48, 96, 192 in a launcher circle)

Verdict: it reads as a shape (a cream strip with holes running into a small brass box with a crank) at 96 and 192; at 48
it is a cream bar on brown and does not say "music box". Weak, not failing. No candidates made in this round (time).

## His calls

1. Price: suggested /bin/bash.99 (a finished toy with a gift loop; the link is the reason to buy it, since a friend can open a
   gift on the web for free). Free would spread gifts further.
2. Audience: all ages; the only typed text goes out inside a link the player sends.
3. Name: "Windup: Music Box Maker" or WINDUP.
4. Happy Birthday (item 5). 5. The diced tune's name (item 2). 6. Support email and the music licence.
