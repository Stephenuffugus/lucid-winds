# Bandit's Box: what stands between it and a Play release (14 Nov 2026)

**How "as the Play app" was meant (corrected 14 Nov).** The shots and the network run were taken in headless Chrome
with an android-app:// referer header on the request. That header never reaches document.referrer (checked on Windup:
it read ""), so the game's own inTWA test did NOT see a Play app in these runs; the page ran as the web copy does.
Nothing visible in this game depends on that test (read), so the shots show what the Play app shows, but the runs
were not a Play app run. The one place it could differ, anything hidden only inside the app, is for the Pixel look.


Checked against satellites/bandits-box at add-sproing-jumper 9dff019e2 (worker cache banditsbox-shell-v6), served from
a local copy. "Ran" means this kit ran something and looked at the picture; "read" means taken from the code. The page
was loaded with an android-app:// referer header (see the note below: the game's inTWA test does not see it). Nothing in the game was changed.

The short version: the app is ready; the kit is ready except for the icon, which reads poorly at launcher size on a dark
home screen. Nothing is sent about the player. Everything that is left is on the owner's side (keystore, Console).

## The Play gates (ran once: node scripts/twa_ready.mjs bandits-box, 14 Nov)

Nine ok: no Stripe checkout; portal exit disabled inside a TWA (inTWA guard present); no ad SDK; no analytics; no sign
in wall; web manifest; service worker; own privacy page; manifest bubblewrap ready. One warning: "cold launches offline:
check did not run, is the server on 8777 up?". The server was up. The real cause (ran scripts/_offline_check.mjs by
hand to see it): the check writes its picture to scratch/shots/, a git ignored folder that does not exist in a fresh
checkout, so it crashed, and twa_ready turns any crash into that warning. After creating the folder the offline check
passed: worker active, a cold relaunch with the network cut drew the title, 24 toys and 42 drawings, no page errors.
Two script faults worth one line each in scripts/: create scratch/shots before writing, and print the real error
instead of the server hint. Also: the offline check is hardwired to port 8777 (this kit ran a server there for the
gate run only, then closed it).

## Left before upload (in order)

1. The owner's calls below (price, audience, icon).
2. An upload keystore for com.skywolfstudio.banditsbox (twa/twa-manifest.json points at
   /home/codespace/.banditsbox-keys/banditsbox-upload.jks, which does not exist yet), backed up off this box, and its
   SHA-256 (and Play App Signing's) added to lucidwinds.com/.well-known/assetlinks.json. Without it the app opens with a
   URL bar.
3. bubblewrap build from twa/ (the same steps as store/sixfold-play/BUILD.md); check the generated AndroidManifest asks
   for no permission beyond what bubblewrap adds by default (the app uses vibration only).
4. One look on the Pixel, installed, in airplane mode: no URL bar, no arcade button, every toy answers; and three things
   this box could not prove (below): the full screen icon, the song card on a second launch, rotation.
5. Console: paste PLAY-LISTING.md, upload the eight shots, the feature graphic and the icon, the rating and Data safety
   answers, the privacy URL, the support email.

## Things to check or fix (most useful first)

1. **The icon is weak at launcher size on a dark home screen.** Ran (icon check below). Not a blocker; it is what earns
   the tap.
2. **The full screen button's glyph may draw as an empty box.** Seen. The top bar's middle button is U+26F6 (index.html
   line 622). This box has no font with that character and drew a hollow rectangle; Noto Sans Symbols has it, and
   Android ships a subset of that font, so on a phone it is probably fine. The shots were taken with Noto Sans Symbols
   loaded for the three top bar buttons only, to show what a phone shows. Check on the Pixel; if it is a box there,
   swap the glyph for a small inline SVG.
3. **The privacy page does not list one local storage key.** Read and seen: banditsbox_launches (a launch count that
   holds the song card on a first launch, added in the 13 Nov "manners" change) is stored but not named on
   privacy.html, which lists bandit-set and the sws_music keys. It never leaves the phone, so the Data safety answer
   does not change; one line on the privacy page makes it complete.
4. **The song card.** Read: a first launch holds the studio's song card until a quiet moment after a minute of real
   touching, and the Music button sits only on the shelf and the splash. In this kit's runs (fresh profiles) no card
   appeared on any shot. A second launch was not played; check it on the Pixel.
5. **The shelf shows 18 of 24 cards at once** on a 412 x 641 view (shot 8); the rest are one scroll down. The headline
   says "24 toys, all open", which is true of the app; the shot cannot show all 24.
6. **Music licence in a paid app.** The music player streams the studio's songs from lucidwinds.com and 45 public
   domain recordings from archive.org. The owner confirms his songs may play inside a paid app (the same question as
   Dewball's item 6).

## The store pictures (ran; every picture was opened and looked at)

Raws in raw/, made by shoot.mjs (it drives the real toys with a mouse: drags across the pop it, rakes and draws in the
sand, sweeps the sequins, pulls the ring, flicks the spinner). Faults still visible, per shot:
- 1 Bandit, ring pulled: the tail is cut by the left edge; the ring's touch ripple sits faintly round the ring.
- 2 Pop it: clear. The popped rows read as darker dimples, which is how the toy draws them.
- 3 Spinner: blurred by the toy's own motion blur, which is the point but softens it at thumbnail size.
- 4 Sand: clear; the size buttons (finger, rake, smooth it over) under the tray.
- 5 Sequins: clear; the pattern is three swept bands, not a picture.
- 6 Edamame: the strongest small image; the pod is centred with empty dark space above and below.
- 7 Gears: the gears are still in the capture (motion does not show in a still).
- 8 Shelf: 18 of 24 cards (item 5).
The toy strip (checked 14 Nov after a review of the kit sheet): no label overlaps another inside any shot. The strip
is a sideways scroller that centres the open toy, so on a 412 wide phone a label is cut at each screen edge, which is
how any scroller shows there is more; on the kit's contact sheet the cut ends of two neighbouring shots met and read as
one word ("wrap|in stick"). Not a defect. For the store, shoot.mjs now scrolls the strip, as a thumb would, to the
position that keeps the open toy's label whole with the least cut at the edges: six shots have no cut label at all;
in shot 4 (sand, at the end of the strip) only the empty rim of a pill shows at the left edge, no letters.
Every shot has the top bar (name, shelf, full screen, settings) and the toy strip at the bottom; no debug text, no song
card, no Music button, no empty state. No emoji anywhere in the app, so nothing was stripped.
Shots not chosen (in /tmp/kits-shots/bandits-box/ on this box): the cradle (the pulled ball swings out of the frame at
this width, a small layout fact worth knowing), bubble wrap (only one strip popped read weakly), slime (a plain blob in a
still), chocolate, balloon, puppet, latches.

## The icon (ran: play-icon-512.png scaled to 48, 96 and 192 px in a launcher circle, on a dark and a light screen)

Verdict: it reads at 96 and 192; at 48 on a dark home screen it does not. The face is grey on near black (the older
draft measured 4.05:1) and fills about 60 percent of the circle, so at 48 px it is a dim smudge. On a light screen it
reads as a small dark disc with a face. Three candidates made from the game's own icon art (the same face, cut from its
square, enlarged to 80 to 86 percent, on a colour from the game's own palette), in icon-candidates/ (icon-candidates.py):
- a-mint.png: the face on --soap #9FD6C0. Reads at 48 on both backgrounds. **The one I would ship.**
- b-butter.png: the face on --butter #EFD9A0. Reads well; warmer, closer to a teddy bear.
- c-dark-bigger.png: the current dark ground, face enlarged. Better than today, still dim at 48 on dark.
A new icon also has to go into the game's icon-512.png, icon-192.png and icon-maskable-512.png (the launcher icon
comes from the web manifest, not from the listing), which is game code and not this kit's to change.

## His calls

1. **Price.** Suggested: free. Reasons: the fidget category on Play is almost all free apps with ads, and a $0.99 toy box
   from a new account with no ratings will sell close to nothing (Pixel Petri: 7 buyers); free with "no ads, no
   account, offline" is a rare and true position, and it is a door to the studio's paid titles from the same developer
   page. Against it: a free app can never become paid, and it earns nothing itself. If he wants every Play title paid
   for consistency, $0.99 with the same copy works.
2. **Audience.** Suggested: all ages including children. It collects nothing, has no ads, no links out and no way to
   talk to anyone, and the privacy page already says it is designed to be safe for children. The Families review is
   stricter and slower; pick 13 and over only if a fast first review matters more.
3. **Name.** "Bandit's Box: Fidget Toys" on the listing, "Bandit's Box" on the launcher. Keep the apostrophe.
4. **Category.** Entertainment (suggested) or Games, Casual.
5. **Icon.** Ship today's, or a-mint (suggested; needs the game's own icon files changed to match).
6. **Support email** for the listing and the music licence (item 6 above).
