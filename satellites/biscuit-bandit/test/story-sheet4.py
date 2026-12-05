"""The STORY lane's fourth-pass sheet (story-corner-4.png): the pictures of test/story-sheet4.mjs in a grid of 4, each labelled with
what it shows and the engine's own counters for it (draw calls / triangles), one small PNG (under 1 MB).
Usage: python3 test/story-sheet4.py OUT [SHOTS_DIR]   (needs Pillow; a missing picture leaves its cell empty)"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

out = sys.argv[1]
shots = sys.argv[2] if len(sys.argv) > 2 else "/tmp/biscuit-scratch-story/shots"
nums = {}
pf = os.path.join(shots, "story-sheet4.json")
if os.path.exists(pf):
    nums = json.load(open(pf))
CELLS = [
    ("ball_over", "M4: over the wall, on tiptoe: Oh no!"),
    ("ball_roses", "M4: softly through her roses, the ball"),
    ("ball_give", "M4: at her feet: she cheers, arms up"),
    ("ball_fetch", "M4: fetch, back to her, hand out"),
    ("ball_butt", "M4 turn three: in the water butt"),
    ("face", "Her face close: a hello on her bench"),
    ("bench", "The CAST old lady: a pat on her bench"),
    ("biscuit", "Then a biscuit held up: Sit!"),
    ("knit", "CAST shift 3: knitting on her bench"),
    ("give", "Her glove in the mouth: her hand out"),
    ("nap", "CAST shift 3: the cat curled up asleep"),
    ("sill", "On her sill: the bubble kept inside"),
    ("dig", "Dig x3: bigger holes, clods, wellington"),
    ("drink", "The can x3: bigger, darker wet prints"),
    ("worst", "Worst angle: nose into the pink wall"),
    ("lost", "Her lost glove, hat, trowel brought back"),
    ("wool", "Her slippers, and the wool trail"),
    ("hose", "The hose tugged x3: unrolled"),
]
import calendar, time
def _utc(hhmm):
    return calendar.timegm(time.strptime("2026-12-05 " + hhmm, "%Y-%m-%d %H:%M"))
FIXED_AT = {   # picture name -> (UTC time of the build with the fix, what the older picture still shows)
    "face": (_utc("06:07"), "OLD: bubble under the pill"),
    "ball_give": (_utc("06:07"), "OLD: bubble on the paw meter"),
    "ball_fetch": (_utc("06:07"), "OLD: bubble on the paw meter"),
    "nap": (_utc("06:44"), "OLD: before the curl"),
}
C, W, H, pad, lab = 4, 422, 195, 8, 36
rows = (len(CELLS) + C - 1) // C
sheet = Image.new("RGB", (C * W + (C + 1) * pad, rows * (H + lab) + (rows + 1) * pad), (24, 19, 16))
d = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
    small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
except OSError:
    font = small = ImageFont.load_default()
for i, (name, label) in enumerate(CELLS):
    x = pad + (i % C) * (W + pad)
    y = pad + (i // C) * (H + lab + pad)
    d.text((x + 2, y + 1), label, fill=(245, 232, 210), font=font)
    n = nums.get(name)
    if n:
        d.text((x + 2, y + 18), "%s draw calls, %s triangles" % (n.get("draw_calls"), format(n.get("triangles", 0), ",")),
               fill=(200, 190, 160), font=small)
    p = os.path.join(shots, "s4-%s.png" % name)
    # a picture shot BEFORE the fix its label describes says so (never a label the picture does not show)
    fix = FIXED_AT.get(name)
    if fix and os.path.exists(p) and os.path.getmtime(p) < fix[0]:
        d.text((x + 230, y + 18), fix[1], fill=(240, 120, 100), font=small)
    if os.path.exists(p):
        sheet.paste(Image.open(p).convert("RGB").resize((W, H), Image.LANCZOS), (x, y + lab))
    else:
        d.text((x + 10, y + lab + 80), "(not shot: the browser queue ran out of time)", fill=(200, 120, 100), font=small)
sheet = sheet.convert("P", palette=Image.ADAPTIVE, colors=200)
sheet.save(out, optimize=True)
print(out, sheet.size, os.path.getsize(out), "bytes")
