# Step 9: draw her forward direction as an arrow on the facing pictures (WORLD lane).
# Reads $SHOTS/s9-facts.jsonl (lines written by test/world-step9.mjs: tag, when, screen.mid, screen.nose, vp)
# and writes s9-face-<tag>-<t01|side|push>-arrow.png beside each picture: a yellow arrow from her middle
# toward her nose (0.9 m ahead of her), with "forward . lens = d" written by it.
# Usage: python3 test/world-arrows.py /tmp/biscuit-scratch-world/shots
import json, math, sys, os
from PIL import Image, ImageDraw, ImageFont

shots = sys.argv[1]
WHEN = {"second one": "t01", "side": "side", "pushed": "push"}
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
except OSError:
    font = ImageFont.load_default()
done = 0
seen = set()
for line in open(os.path.join(shots, "s9-facts.jsonl")):
    f = json.loads(line)
    w = WHEN.get(f.get("when"))
    # the first fact for a picture is the one taken with it (later runs write "second one" facts for the same place)
    if (f.get("tag"), w) in seen:
        continue
    seen.add((f.get("tag"), w))
    scr = f.get("screen") or {}
    if not w or not scr.get("mid") or not scr.get("nose"):
        continue
    src = os.path.join(shots, "s9-face-%s-%s.png" % (f["tag"], w))
    if not os.path.exists(src):
        continue
    im = Image.open(src).convert("RGB")
    vp = scr.get("vp") or [im.width, im.height]
    sx, sy = im.width / vp[0], im.height / vp[1]
    a = (scr["mid"][0] * sx, scr["mid"][1] * sy)
    b = (scr["nose"][0] * sx, scr["nose"][1] * sy)
    d = ImageDraw.Draw(im)
    for wdt, col in ((7, (20, 20, 20)), (4, (255, 220, 40))):
        d.line([a, b], fill=col, width=wdt)
        # the head of the arrow
        ang = math.atan2(b[1] - a[1], b[0] - a[0])
        for s in (0.5, -0.5):
            c = (b[0] - 18 * math.cos(ang + s), b[1] - 18 * math.sin(ang + s))
            d.line([b, c], fill=col, width=wdt)
    txt = "her forward . lens = %s" % f.get("dot")
    d.text((10, im.height - 26), txt, fill=(255, 220, 40), font=font, stroke_width=2, stroke_fill=(20, 20, 20))
    im.save(src.replace(".png", "-arrow.png"))
    done += 1
print("arrows drawn:", done)
