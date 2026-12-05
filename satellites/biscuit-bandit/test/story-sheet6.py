"""The STORY lane's sheet for brief 139 (story-evening-3.png): the pictures of test/story-evening3.mjs (ev3-<name>.png,
NEW) beside the old ones of story-evening-2 (ev2-<name>.png kept in OLD_DIR), each labelled with its beat and the
engine's own counters (draw calls / triangles; OVER past 58,000 or 150). Usage:
  python3 test/story-sheet6.py OUT [SHOTS_DIR] [OLD_DIR]   (Pillow; a missing picture is a labelled empty cell)"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

out = sys.argv[1]
shots = sys.argv[2] if len(sys.argv) > 2 else "/tmp/biscuit-scratch-story/shots"
old = sys.argv[3] if len(sys.argv) > 3 else "/tmp/biscuit-scratch-story/old2"
nums = {}
for d0, f in [(shots, "story-evening3.json"), (old, "story-evening2.json")]:
    pf = os.path.join(d0, f)
    if os.path.exists(pf):
        for k, v in json.load(open(pf)).items():
            nums[("ev3-" if f.endswith("3.json") else "ev2-") + k] = v
OLD = lambda n: os.path.join(old, "ev2-%s.png" % n)
NEW = lambda n: os.path.join(shots, "ev3-%s.png" % n)
CELLS = [
    (OLD("h05"), "ev2-h05", "OLD cat beat (sheet 2): green lumps"),
    (NEW("c1"), "ev3-c1", "NEW cat 1: the walk up"),
    (NEW("c2"), "ev3-c2", "NEW cat 2: the sit (cat step not set!)"),
    (NEW("c3"), "ev3-c3", "NEW cat 3: the wait"),
    (NEW("c4"), "ev3-c4", "NEW cat 4: its answer (down to her)"),
    (OLD("h03"), "ev2-h03", "OLD out of her gate (sheet 2): the posts"),
    (NEW("g1"), "ev3-g1", "NEW her gate's first second (fence faded)"),
    (NEW("m1"), "ev3-m1", "ONE MEAL 1: on her plate"),
    (NEW("m2"), "ev3-m2", "ONE MEAL 2: in her mouth"),
    (NEW("m3"), "ev3-m3", "ONE MEAL 3: gone from the plate"),
    (OLD("h08"), "ev2-h08", "OLD Tut tut (sheet 2): her face above"),
    (NEW("t1"), "ev3-t1", "NEW Tut tut: lens declined (page at 1 fps)"),
    (NEW("a1"), "ev3-a1", "Away unseen: home in her yard"),
    (NEW("l1"), "ev3-l1", "Her eyelids closing"),
    (NEW("k1"), "ev3-k1", "Clumsy bot: where it stuck"),
    (NEW("w1"), "ev3-w1", "Worst angle: pressed into her rose"),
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
for i, (p, key, label) in enumerate(CELLS):
    x = pad + (i % C) * (W + pad)
    y = pad + (i // C) * (H + lab + pad)
    d.text((x + 2, y + 1), label, fill=(245, 232, 210), font=font)
    n = nums.get(key)
    if n:
        over = (n.get("draw_calls") or 0) > 150 or (n.get("triangles") or 0) > 58000
        d.text((x + 2, y + 18), "%s draw calls, %s triangles%s" % (n.get("draw_calls"), format(n.get("triangles", 0) or 0, ","),
               "  OVER" if over else ""), fill=(240, 120, 100) if over else (200, 190, 160), font=small)
    if os.path.exists(p):
        sheet.paste(Image.open(p).convert("RGB").resize((W, H), Image.LANCZOS), (x, y + lab))
    else:
        d.rectangle((x, y + lab, x + W, y + lab + H), outline=(90, 70, 60))
        d.text((x + 10, y + lab + 80), "(not shot)", fill=(200, 120, 100), font=small)
sheet = sheet.convert("P", palette=Image.ADAPTIVE, colors=200)
sheet.save(out, optimize=True)
print(out, sheet.size, os.path.getsize(out), "bytes")
