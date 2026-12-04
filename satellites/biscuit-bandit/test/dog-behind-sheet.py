"""The evening dog sheet (dog-behind.png): rows of labelled tiles, old beside new.
Usage: python3 test/dog-behind-sheet.py OUT SHOTS_DIR   (needs Pillow; reads the files the
dog-behind.mjs and dog-verbs.mjs runs wrote; a missing file is a grey tile saying so)."""
import sys, os
from PIL import Image, ImageDraw, ImageFont

out, shots = sys.argv[1], sys.argv[2]
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
    big = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
except OSError:
    font = big = ImageFont.load_default()

def p(name):
    return os.path.join(shots, name)

# (heading, tile w, tile h, [(file, label), ...])
rows = []
for place in ("street", "garden"):
    for tag in ("old", "new"):
        rows.append((f"{place}, the chase camera at 844 x 390, {tag.upper()} dog" if tag == "old" else "", 344, 159,
                     [(p(f"behind-{tag}-{place}-{w}.png"), f"{tag} {place}: {w}" + (", ended at the gate" if place == "garden" and w == "sprint" else "")) for w in ("rest", "trot", "sprint")]))
rows.append(("front, profile, three quarters, guilty, carrying: OLD (top) and NEW (below)", 172, 172,
             [(p(f"verbs-old-{n}.png"), f"old {n}") for n in ("front", "profile", "three-quarters", "guilty", "carry-front", "carry-behind")]))
rows.append(("", 172, 172,
             [(p(f"verbs-new-{n}.png"), f"new {n}") for n in ("front", "profile", "three-quarters", "guilty", "carry-front", "carry-behind")]))
rows.append(("the new verbs, and the worst angle on purpose", 129, 129,
             [(p(f"verbs-new-{n}.png"), n.replace("-", " ")) for n in ("quiet-walk", "on-crate", "on-sill", "in-the-window", "hello", "play-bow", "paws-up", "worst-low-behind")]))

pad, lab = 4, 17
W = max(len(r[3]) * (r[1] + pad) + pad for r in rows)
H = sum((r[2] + lab + pad) + (20 if r[0] else 0) for r in rows) + pad
sheet = Image.new("RGB", (W, H), (27, 22, 18))
d = ImageDraw.Draw(sheet)
y = pad
for head, tw, th, tiles in rows:
    if head:
        d.text((pad + 2, y + 1), head, fill=(246, 217, 160), font=big)
        y += 20
    for k, (f, label) in enumerate(tiles):
        x = pad + k * (tw + pad)
        d.text((x + 2, y + 1), label, fill=(239, 227, 207), font=font)
        if os.path.exists(f):
            im = Image.open(f).convert("RGB")
            if tw > th * 1.5:
                im = im.resize((tw, th), Image.LANCZOS)
            else:
                s = min(im.size)
                im = im.crop(((im.size[0] - s) // 2, (im.size[1] - s) // 2, (im.size[0] + s) // 2, (im.size[1] + s) // 2)).resize((tw, th), Image.LANCZOS)
            sheet.paste(im, (x, y + lab))
        else:
            d.rectangle((x, y + lab, x + tw, y + lab + th), fill=(60, 55, 50))
            d.text((x + 6, y + lab + th // 2), "not shot", fill=(200, 190, 170), font=font)
    y += th + lab + pad
sheet = sheet.convert("P", palette=Image.ADAPTIVE, colors=200)
sheet.save(out, optimize=True)
print(out, sheet.size, os.path.getsize(out), "bytes")
