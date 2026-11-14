# Inkswing: what stands between it and a Play release (14 Nov 2026)

**Shots and checks came from play-queue-next5 at 0ce9441e29e17cf37a63ab3864e717dadb4bbb52**, exported with git archive into /tmp/kits-serve (the game
plus the studio's music scripts from the same commit) and served from there. True only once that branch is live.
Nothing in the game was changed.

## The Play gates (ran from the export, 14 Nov)

As for Windup (store/windup-play/READINESS.md): one void run from the wrong folder; the run from the export showed eight
ok, the manifest gate red only for the helper script missing from the export (on its own: "ready for bubblewrap
init"), and the false offline warning. Offline by hand: a cold relaunch with the network cut drew the sheet, "The
Single", HIDE RIG and "Grab the brass bob. Throw it." Green.

## Release blocker

1. **THE FOLIO is always empty.** Ran and read. KEEP saves each drawing into SAVE.folio (up to 48, CONFIG.FOLIO_MAX),
   and keeping is what opens new rigs, but nothing ever fills the folio screen: #folioList is declared (index.html 269)
   and never written to anywhere in the page (searched). With four drawings kept, the menu's THE FOLIO showed its title
   and BACK and nothing else. A player who keeps a drawing has no way to see it again. Smallest fix: a renderFolio()
   on showScreen('Folio') that lists SAVE.folio as small redrawn thumbnails (the sim can redraw any kept sheet from its
   throws, the same way a shared link does), each opening the sheet. The listing copy does not promise a folio until then.

The folio fix is being made on play-queue-next5 after commit 0ce9441e2; the kit's shots must be retaken from the fixed
build before upload if the folio is to be shown.

## Left before upload

1. Item 1, then play-queue-next5 deployed. 2. His calls. 3. A keystore for com.skywolfstudio.inkswing
(/home/codespace/.inkswing-keys/inkswing-upload.jks, not made), fingerprints in assetlinks.json. 4. bubblewrap build
(orientation default). 5. Pixel look: a throw under a real thumb, tilt, a shared link drawing itself, the poster export.
6. Console entries.

## Things to know

2. **KEEP does not start a new sheet**; the next throw lays over the kept drawing until TEAR OFF (which asks SURE). Seen:
   a first pass of this kit layered three kept drawings into one. That may be the design (layering is a feature), but
   a stranger expects KEEP to file the drawing away. Smallest fix: after KEEP, offer "A new sheet" in the toast.
3. **A throw along a straight line draws a straight line** (seen once: a drag that ended on the bob's own line made a
   single diagonal stroke). True physics; the first hint could say "throw it sideways".
4. **"The rig is put away" toast** shows in the rig hidden shots (3, 4, 6, 7). It fades; it is in the pictures.
5. The game's text is in the phone's system font; this box has none, so Roboto was loaded for the shots.

## The store pictures

shoot.mjs: a fresh profile; each throw is a real mouse drag from the bob; the swing's clock is run forward with the
game's INKSWING_TEST.advance (the real pendulum, as its tools/shots.mjs does); FINISH, HIDE RIG, KEEP, TEAR OFF and
SURE, the ink rail, the rig chip and The Crossed Pair (twice, as the game asks) were tapped. The Crossed Pair was
opened by keeping three drawings, not by a hook. Faults: 1 is an empty sheet (true to the first second); 2 and 5 have
the arm across the drawing; the toast in 3, 4, 6, 7; 8 is a settings screen. No debug text, no song card, no Music
button over play.

## The icon (ran: 48, 96, 192)

Verdict: it reads. A brass pendulum over an indigo figure on cream; at 48 the figure is a small blue knot under a gold
line, clear on both backgrounds. play-icon-512.png fills the icon's white corners from its own maskable icon.

## His calls

1. Item 1 before listing (required, in my view).
2. Price: suggested free or $0.99; it is a toy more than a game (the queue said the same). With the folio working,
   $0.99 is fair; free is the easier first listing.
3. Audience: all ages. 4. Name: "Inkswing: Pendulum Drawing" or INKSWING. 5. Support email and the music licence.
