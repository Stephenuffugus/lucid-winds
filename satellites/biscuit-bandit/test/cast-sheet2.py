"""The CAST lane's second contact sheet (sheets/cast-2.png): the browser shots of
test/cast-shots2.mjs (the game's light, the player's camera) in two columns, each
labelled with its view's draw calls and triangles, a strip of faces from the quick
look (NOT the game's light: labelled so), and the costs. Saved under 1 MB.
Usage: python3 test/cast-sheet2.py SHOTS_DIR FACES_PNG OUT.png"""
import sys, json, os
from PIL import Image, ImageDraw, ImageFont

shots, faces, out = sys.argv[1], sys.argv[2], sys.argv[3]
info = json.load(open(os.path.join(shots, 'cast2-shots.json')))
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
except OSError:
    font = big = ImageFont.load_default()
LABEL = {
    'idle_a': "six people idling, from the player's camera (t)",
    'idle_b': 'the same six, one second later (t + 1 s): who moved?',
    'level_0': 'friendship 0, a stranger: all five at 6 m',
    'level_1': 'friendship 1, knows her: all five at 6 m',
    'level_2': 'friendship 2, a friend: all five at 6 m',
    'level_3': 'friendship 3, a best friend: all five at 6 m',
    'bend': 'down to her level (she stopped close): crouch, the old bend + a pat, the child kneels',
    'puppy': "the puppy's five: bounce, play bow, tumble, tug (a rope), bound",
    'wall': 'a wall top: the squirrel holds a bottle top, the crow tilts its head, a crow flies down; the scruffy dog bows',
    'baker': 'the baker: dusts her hands on her apron (the puff), a loaf on her arm, a door behind',
    'door': 'the five beside a 2 m door and the dog, for scale',
    'extras': 'eight extras on a street (ONE draw for all), two stop at a shop window',
    'worst': 'worst on purpose: above and behind, the crouch and the bend from the top',
    'cap': "the book's cap near her: four people, three animals (real shadows) + eight extras",
}
order = ['idle_a', 'idle_b', 'level_0', 'level_1', 'level_2', 'level_3', 'bend', 'puppy', 'wall', 'baker', 'door', 'extras', 'worst', 'cap']
TW, TH = 600, int(600 * 390 / 844)
tiles = []
for k in order:
    f = os.path.join(shots, f'cast2-{k}.png')
    if not os.path.exists(f) or k not in info:
        continue
    im = Image.open(f).convert('RGB').resize((TW, TH), Image.LANCZOS)
    d = info[k]
    lab = LABEL.get(k, k) + f"  [{d.get('draw_calls')} draws, {round(d.get('triangles', 0) / 1000, 1)}k tris]"
    tiles.append((lab, im))
# the faces strip
fim = Image.open(faces).convert('RGB')
cols = 4
tw0, th0 = fim.size[0] // cols, (fim.size[1]) // 3
face_tiles = []
for i in range(9):
    x, y = (i % cols) * tw0, (i // cols) * th0
    t = fim.crop((x + 4, y + 22, x + tw0 - 4, y + 22 + 300))
    face_tiles.append(t.resize((130, 160), Image.LANCZOS))
cost = [
    "COSTS (triangles; each figure is 1 draw + 1 shadow draw of the same triangles with a real shadow, or + 1 blob draw of 12)",
    "people: old lady 2,872 | postman 2,862 | child 2,868 | gardener 2,542 | baker 2,896 | anyone plain 2,426 | an extra 682-884",
    "animals: cat 2,826 | puppy 1,568 | dog next door 1,824 (was 8,103) | crow 1,076 | squirrel 1,166",
    "eight extras: ONE draw, 6,422 tris, + ONE MultiMesh draw of blob shadows (96 tris); real shadows instead: + 1 draw of 6,422",
]
if 'cap' in info:
    c = info['cap']
    cost.append(f"the book's cap near her (4 people + 3 animals, real shadows) + 8 extras + the dog + ground + sky: {c['draw_calls']} draw calls, {c['triangles']:,} triangles (shadow pass counted)")
W = TW * 2 + 12
rows = (len(tiles) + 1) // 2
H = 34 + rows * (TH + 24) + 210 + 22 * len(cost) + 30
sheet = Image.new('RGB', (W, H), (24, 20, 16))
dr = ImageDraw.Draw(sheet)
dr.text((8, 8), "BISCUIT BANDIT (working title), the CAST lane, 5 Dec: web build, SwiftShader, 844 x 390, the town's midday light, the chase camera", fill=(255, 236, 190), font=big)
y = 34
for i, (lab, im) in enumerate(tiles):
    x = (i % 2) * (TW + 12)
    yy = y + (i // 2) * (TH + 24)
    dr.text((x + 4, yy + 2), lab[:96], fill=(240, 230, 210), font=font)
    sheet.paste(im, (x, yy + 20))
y += rows * (TH + 24) + 4
dr.text((8, y), "faces at 2 m (the QUICK LOOK, not the game's light): the five, then a wide smile, an O, a flat line, a frown", fill=(240, 230, 210), font=font)
for i, t in enumerate(face_tiles):
    sheet.paste(t, (8 + i * 134, y + 20))
y += 190
for i, s in enumerate(cost):
    dr.text((8, y + i * 22), s, fill=(255, 236, 190) if i == 0 else (235, 225, 205), font=font)
sheet = sheet.convert('P', palette=Image.ADAPTIVE, colors=200)
sheet.save(out, optimize=True)
print(out, sheet.size, os.path.getsize(out), 'bytes')
