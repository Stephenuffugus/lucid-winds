"""The STORY lane's step 10 sheet (story-evening.png): the pictures of test/story-evening.mjs in a grid of 4, each labelled with
what it shows and the engine's own counters for it (draw calls / triangles), one small PNG (under 1 MB).
Usage: python3 test/story-evening.py OUT [SHOTS_DIR]   (needs Pillow; a missing picture leaves its cell empty)"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

out = sys.argv[1]
shots = sys.argv[2] if len(sys.argv) > 2 else "/tmp/biscuit-scratch-story/shots"
nums = {}
pf = os.path.join(shots, "story-evening.json")
if os.path.exists(pf):
    nums = json.load(open(pf))
CELLS = [
    ("e01", "1. Second one: her basket, the lens behind"),
    ("e02", "2. Second five: the goal line says where"),
    ("e03", "3. Out to Home: the street at evening"),
    ("e04", "4. Hello, postman (line: page 2 s old)"),
    ("e05", "5. Win the cat: sit quietly by its wall"),
    ("e06", "6. Her side passage: the way in"),
    ("e07", "7. In her room (its own camera): taken"),
    ("e08", "8a. Seen with them: Tut tut"),
    ("e09", "8b. Or away unseen: Got away! Yum!"),
    ("e10", "9. Back to the basket: the paw is a nap"),
    ("e11", "10. The nap ... the dream: tonight's friends"),
    ("e12", "10. The dream (any touch ends it)"),
    ("e13", "11. The day moved on: night"),
    ("e14", "Worst angle: nose to the house, by the basket"),
]
import calendar, time
def _utc(hhmm):
    return calendar.timegm(time.strptime("2026-12-05 " + hhmm, "%Y-%m-%d %H:%M"))
FIXED_AT = {   # picture name -> (UTC time of the build with the fix, what the older picture still shows)
    "e03": (_utc("10:06"), "OLD: over, 60,307"),
    "e04": (_utc("09:00"), "OLD: at the pillar box"),
    # (e04 new: the page was 2 s old, the line still on the wake step: a set-up artifact, not the game's)
    "e10": (_utc("10:06"), "OLD: over, 60,352"),
    "e11": (_utc("09:23"), "(the dream had begun)"),
    "e12": (_utc("09:36"), "OLD: 95 draws of 2D"),
    "e13": (_utc("09:36"), "OLD: the dream still up"),
    "e14": (_utc("09:36"), "OLD: the dream still up"),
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
    p = os.path.join(shots, "ev-%s.png" % name)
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
