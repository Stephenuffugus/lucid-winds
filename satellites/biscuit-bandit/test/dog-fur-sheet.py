"""The second evening dog sheet (dog-fur.png): every picture OLD above NEW.
Usage: python3 test/dog-fur-sheet.py OUT SHOTS_DIR [OLD_PHONE_TAG NEW_PHONE_TAG OLD_ROOM_TAG NEW_ROOM_TAG]
Reads what dog-behind.mjs (the phone build, street and garden, from the player's camera) and
dog-verbs.mjs views (the room) wrote; a missing file is a grey tile saying so. Needs Pillow."""
import sys, os
from PIL import Image, ImageDraw, ImageFont

out, shots = sys.argv[1], sys.argv[2]
op, np_, orm, nrm = (sys.argv[3:7] + ["new", "fur", "was", "fur"][len(sys.argv[3:7]):])[:4]
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
    big = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
except OSError:
    font = big = ImageFont.load_default()

def p(name):
    return os.path.join(shots, name)

rows = []
for place in ("street", "garden"):
    rows.append((f"{place}, from behind, the player's chase camera at 844 x 390: OLD (top) and NEW (below)", 344, 159,
                 [(p(f"behind-{op}-{place}-{w}.png"), f"OLD {place}: {w}") for w in ("rest", "trot", "sprint")]))
    rows.append(("", 344, 159, [(p(f"behind-{np_}-{place}-{w}.png"), f"NEW {place}: {w}") for w in ("rest", "trot", "sprint")]))
views = [("worst-low-behind", "low, close behind (worst)"), ("profile", "the side"), ("three-quarters-behind", "3/4 from behind"),
         ("carry-behind", "carrying, from behind"), ("sit", "sitting"), ("paws-up-behind", "paws up")]
rows.append(("close: OLD (top) and NEW (below), the room", 176, 176, [(p(f"verbs-{orm}-{n}.png"), f"OLD {l}") for n, l in views]))
rows.append(("", 176, 176, [(p(f"verbs-{nrm}-{n}.png"), f"NEW {l}") for n, l in views]))
rows.append(("the front (must be as sweet as before), and the guilty face: OLD beside NEW", 264, 264,
             [(p(f"verbs-{orm}-front.png"), "OLD front"), (p(f"verbs-{nrm}-front.png"), "NEW front"),
              (p(f"verbs-{orm}-guilty.png"), "OLD guilty"), (p(f"verbs-{nrm}-guilty.png"), "NEW guilty")]))

pad, lab = 4, 17
W = max(len(r[3]) * (r[1] + pad) + pad for r in rows)
H = sum((22 if r[0] else 0) + r[2] + lab + pad for r in rows) + pad
sheet = Image.new("RGB", (W, H), (27, 22, 18))
dr = ImageDraw.Draw(sheet)
y = pad
for head, tw, th, tiles in rows:
    if head:
        dr.text((pad + 2, y + 2), head, fill=(240, 200, 120), font=big)
        y += 22
    x = pad
    for f, label in tiles:
        dr.text((x + 2, y), label, fill=(239, 227, 207), font=font)
        if os.path.exists(f):
            im = Image.open(f).convert("RGB")
            im.thumbnail((tw, th), Image.LANCZOS)
            sheet.paste(im, (x + (tw - im.size[0]) // 2, y + lab + (th - im.size[1]) // 2))
        else:
            dr.rectangle((x, y + lab, x + tw, y + lab + th), fill=(70, 70, 70))
            dr.text((x + 6, y + lab + th // 2), "missing: " + os.path.basename(f), fill=(230, 230, 230), font=font)
        x += tw + pad
    y += lab + th + pad
sheet = sheet.convert("P", palette=Image.ADAPTIVE, colors=240)
sheet.save(out, optimize=True)
print(out, sheet.size, os.path.getsize(out), "bytes")
