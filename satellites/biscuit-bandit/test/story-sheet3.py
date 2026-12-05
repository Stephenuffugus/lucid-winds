"""The STORY lane's third-pass sheet: the pictures of test/story-sheet3.mjs in a grid of 4, each labelled with
what it shows and the engine's own counters for it (draw calls / triangles), one small PNG (under 1 MB).
Usage: python3 test/story-sheet3.py OUT [SHOTS_DIR]   (needs Pillow; a missing picture leaves its cell empty)"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

out = sys.argv[1]
shots = sys.argv[2] if len(sys.argv) > 2 else "/tmp/biscuit-scratch-story/shots"
nums = {}
pf = os.path.join(shots, "story-sheet3.json")
if os.path.exists(pf):
    nums = json.load(open(pf))
CELLS = [
    ("sausage", "Her lunch, from behind: the sausages"),
    ("bench", "Hello on her bench: a pat"),
    ("biscuit", "Then a biscuit held up: Sit!"),
    ("give", "Her glove in the mouth: her hand out, Give"),
    ("invite", "The cat's play invite, her front quarter"),
    ("lean", "She sits: the cat leans on her"),
    ("nap", "Keeps sitting: the cat asleep (reads: sat)"),
    ("count", "Hide and seek, start: she counts"),
    ("sniff", "Best moment: the sniff view's ribbon"),
    ("found", "Found: nose to nose 1.6 s, two-shot"),
    ("end", "End: three finds, it rubs, two-shot"),
    ("high", "Turn two: up high, the kennel roof"),
    ("dig", "Dig x3: boot, carrot, worm; holes"),
    ("drink", "The can x3: tip, roll, spray; prints"),
    ("bell", "The gate bell x3 from the street"),
    ("bath", "Bath x3, birds x2, line x2: sock, feathers"),
    ("sill", "On her sill: her face at the table"),
    ("face", "Her face, close (NOT the player's camera)"),
    ("worst", "Worst angle: nose into the pink wall"),
]
import calendar, time
def _utc(hhmm):
    return calendar.timegm(time.strptime("2026-12-05 " + hhmm, "%Y-%m-%d %H:%M"))
FIXED_AT = {   # picture name -> (UTC time of the fix, what the old picture still shows)
    "invite": (_utc("03:03"), "OLD: hidden behind her"),
    "nap": (_utc("03:03"), "OLD: still sat up"),
    "found": (_utc("04:32"), "OLD: cat hidden by her head"),
    "end": (_utc("04:32"), "OLD: cat hidden behind her"),
    "bell": (_utc("03:17"), "OLD: before the cut"),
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
    p = os.path.join(shots, "s3-%s.png" % name)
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
