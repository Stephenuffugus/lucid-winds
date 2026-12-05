# The DOG lane's brief 140 sheet: three frames of test/dog-gate.mjs side by side with a label each.
# python3 test/dog-gate-sheet.py SHOTS_DIR OUT.png
import sys, json, os
from PIL import Image, ImageDraw
shots, out = sys.argv[1], sys.argv[2]
meta = json.load(open(os.path.join(shots, 'gate.json'))) if os.path.exists(os.path.join(shots, 'gate.json')) else {}
labels = ['1 sliding along her low wall (stick held at her door)', '2 at the gate post, turning in', '3 through the gate']
ims = []
for k in range(1, 4):
    p = os.path.join(shots, 'gate-%d.png' % k)
    im = Image.open(p).convert('RGB') if os.path.exists(p) else Image.new('RGB', (844, 390), (40, 40, 40))
    im = im.resize((562, 260))
    ims.append(im)
W, H = 562 * 3 + 20, 260 + 36
sheet = Image.new('RGB', (W, H), (18, 20, 16))
d = ImageDraw.Draw(sheet)
for i, im in enumerate(ims):
    sheet.paste(im, (5 + i * 567, 32))
    sh = [s for s in meta.get('shots', []) if s.get('k') == i + 1]
    extra = ('  t %.1f s' % sh[0]['t']) if sh else '  NOT SHOT'
    d.text((8 + i * 567, 10), labels[i] + extra, fill=(232, 220, 200))
sheet.save(out, optimize=True)
print(out, os.path.getsize(out))
