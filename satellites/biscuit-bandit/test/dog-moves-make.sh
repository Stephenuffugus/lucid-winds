#!/usr/bin/env bash
# The dog lane's sheet for brief 79 as amended 5 Dec (dog-moves.png): the four camera faults OLD
# beside NEW, the hello button, each new move at its best moment and at its worst angle, all from
# the player's camera at 844 x 390. Pictures come from (all under /tmp/biscuit-scratch):
#   shots/hello-*.png              test/dog-hello.mjs (the room build)
#   shots/moves-sprint-*.png       test/dog-moves.mjs sprint (the room build)
#   shots/gap-<old|new>-<k>.png    test/dog-gap.mjs (the town build, townweb/)
#   worldweb/shots/sprint-new.png  test/dog-sprint.mjs new (the phone build's street)
#   oldcells/*.png                 cut from the 23:55 4 Dec sheet (dog-moves-2355.png): the staged
#                                  tight place, the crate, the hand back and the six moves; and the
#                                  02:25 5 Dec two-shot (hello-two-shot-0225.png, cut from the 04:02 sheet)
# Usage: GAP_OLD=1 GAP_NEW=1 test/dog-moves-make.sh [OUT.png]
set -euo pipefail
S=/tmp/biscuit-scratch
SH=$S/shots
O=$S/oldcells
OUT="${1:-/home/codespace/lw-drafts/drops-dec04/biscuit/sheets/dog-moves.png}"
GO="${GAP_OLD:-1}"; GN="${GAP_NEW:-1}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
pick() { [ -f "$1" ] && echo "$1" || echo ""; }
PAW="597,123,791,213"
python3 "$HERE/dog-moves-sheet.py" "$OUT" \
  "1 TIGHT OLD (staged): the lens slides onto her back|$O/tight-old.png" \
  "1 TIGHT NEW (staged): rises from a step behind, looks down|$O/tight-new.png" \
  "1 REAL GAP OLD (the lock-up, town build; see NOTES)|$(pick $SH/gap-old-$GO.png)" \
  "1 REAL GAP NEW (the lock-up, town build; see NOTES)|$(pick $SH/gap-new-$GN.png)" \
  "2 ON A CRATE OLD: her head hides the table|$O/perch-old.png" \
  "2 ON A CRATE NEW: over her right shoulder, the table beyond|$O/perch-new.png" \
  "3 SPRINT OLD (the room, 7.1 m/s, 30 % of the height; ears flare)|$(pick $SH/moves-sprint-old.png)" \
  "3 SPRINT NEW (the room, 7.1 m/s, 34 % of the height)|$(pick $SH/moves-sprint-new.png)" \
  "4 HAND BACK OLD (step 7, Her lunch at Night)|$O/handback-old.png" \
  "4 HAND BACK NEW: 0.4 s into the glide, aimed at her|$O/handback-glide.png" \
  "4 HAND BACK NEW: at rest, in the clear part|$O/handback-rest.png" \
  "3 SPRINT NEW in the street (phone build, 34 % of the height)|$(pick $S/worldweb/shots/sprint-new.png)" \
  "HELLO: no one in reach, no paw|$SH/hello-none.png" \
  "HELLO: someone in reach, the paw pops in (pat: a heart)|$SH/hello-paw.png" \
  "HELLO: a real tap on the paw, she turns to them|$SH/hello-said.png" \
  "HELLO: the lens swung to her side, a two-shot (02:25 run)|$O/hello-two-shot-0225.png" \
  "HELLO carrying: the paw says Give|$SH/hello-give-paw.png" \
  "HELLO = GIVE: she sits and offers the sausages up|$SH/hello-give.png" \
  "HELLO worst: lens held in front, they are behind it|$SH/hello-worst-paw.png" \
  "HELLO worst, a play neighbour: she play bows at them|$SH/hello-worst-said.png" \
  "the paw close (pat: a heart)|$SH/hello-paw.png|$PAW" \
  "the paw close (give: a cupped palm with a ball, label Give)|$SH/hello-give-paw.png|$PAW" \
  "HELLO, 5 s later, still: the lens drifts to her face (as before)|$SH/hello-said-side.png" \
  "|" \
  "GIVE (by call): sits and offers it|$O/give.png" \
  "GIVE worst: straight behind her|$O/give-worst.png" \
  "TUG: front low, rump up, heaving|$O/tug.png" \
  "TUG worst: straight behind, a bent rump|$O/tug-worst.png" \
  "TUG: the puppy lets go, she tumbles back|$O/tug-tumble.png" \
  "|" \
  "NOSE: the push at the latch on a gate|$O/nose.png" \
  "NOSE worst: from behind, her head hides the latch|$O/nose-worst.png" \
  "WEAR: the test sheet on her, walking, peeping|$O/wear.png" \
  "WEAR worst: from behind at the door|$O/wear-worst.png" \
  "COME ON: a look back over her shoulder|$O/come-on.png" \
  "COME ON worst: from in front, a stare|$O/come-on-worst.png" \
  "SHAKE: mid shake from three quarters|$O/shake.png" \
  "SHAKE worst: from in front|$O/shake-worst.png"
