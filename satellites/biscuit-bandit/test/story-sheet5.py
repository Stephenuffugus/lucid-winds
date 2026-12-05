"""The STORY lane's step 10 sheet on HOME (story-evening-2.png, brief 131): the pictures of test/story-evening2.mjs
(ev2-<name>.png) in a grid of 4, each labelled with its beat and the engine's own counters (draw calls / triangles),
one small PNG (under 1 MB). Usage: python3 test/story-sheet5.py OUT [SHOTS_DIR]   (needs Pillow; a missing picture
is drawn as a labelled empty cell, never left out)"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

out = sys.argv[1]
shots = sys.argv[2] if len(sys.argv) > 2 else "/tmp/biscuit-scratch-story/shots"
nums = {}
pf = os.path.join(shots, "story-evening2.json")
if os.path.exists(pf):
    nums = json.load(open(pf))
CELLS = [
    ("h00", "0. The title over HOME at evening"),
    ("h01", "1. Second one: Play, in her basket"),
    ("h02", "2. Second five: at the kitchen door"),
    ("h03", "3. Out to Home: the play street"),
    ("h04", "4. A first hello: the child (two-shot)"),
    ("h05", "5. Win the cat: sit by its wall"),
    ("h06", "6. The way in: crate, butt, sill"),
    ("h07", "7. Take the meal: the paw at her plate"),
    ("h08", "7a. Seen: Tut tut (her two-shot)"),
    ("h09", "7b. Or away unseen: Got away!"),
    ("h10", "8. Back to the basket: the paw is nap"),
    ("h11", "9. The nap: the lids closing"),
    ("h12", "9. The dream (any touch ends it)"),
    ("h13", "10. The day moved on: night, her door"),
    ("h14", "10. Night in the play street"),
    ("h15", "Worst angle: the viaduct, looking out"),
    ("h16", "Worst angle: her kitchen's far corner"),
]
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
        over = (n.get("draw_calls") or 0) >= 150 or (n.get("triangles") or 0) >= 60000
        d.text((x + 2, y + 18), "%s draw calls, %s triangles%s" % (n.get("draw_calls"), format(n.get("triangles", 0), ","),
               "  OVER" if over else ""), fill=(240, 120, 100) if over else (200, 190, 160), font=small)
    p = os.path.join(shots, "ev2-%s.png" % name)
    if os.path.exists(p):
        sheet.paste(Image.open(p).convert("RGB").resize((W, H), Image.LANCZOS), (x, y + lab))
    else:
        d.rectangle((x, y + lab, x + W, y + lab + H), outline=(90, 70, 60))
        d.text((x + 10, y + lab + 80), "(not shot)", fill=(200, 120, 100), font=small)
sheet = sheet.convert("P", palette=Image.ADAPTIVE, colors=200)
sheet.save(out, optimize=True)
print(out, sheet.size, os.path.getsize(out), "bytes")
