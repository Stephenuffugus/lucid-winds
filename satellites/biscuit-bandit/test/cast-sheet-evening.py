"""The CAST lane's evening sheet (step 10, brief 116): the browser pictures of
game/cast/cast_show5.tscn (test/cast-shots5.mjs), from the player's chase lens at 844 x 390
in the WORLD lane's evening (and night) light, with a caption and the page's own counts
under each; the costs table at the end. Usage: python3 test/cast-sheet-evening.py SHOTS OUT.png"""
import sys, json, os
from PIL import Image, ImageDraw, ImageFont

def font(sz, mono=False):
    f = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf' if mono else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    return ImageFont.truetype(f, sz) if os.path.exists(f) else ImageFont.load_default()

F, FB, FM = font(14), font(19), font(12, True)
INK, BG, DIM = (235, 230, 220), (24, 26, 28), (160, 160, 150)
W, H = 520, 240
CAP = {
    'street_ev': 'EVENING, the player\'s view: out of her gate toward the old lady\'s front',
    'hello_ev': 'a hello: the child comes down to her; the marker over her head',
    'friends': 'each friend at step ONE (left of each pair) and step FOUR (right)',
    'tut_1': '"Tut tut" 1/6 (0.2 s): hands to her hips', 'tut_2': '2/6 (1.0 s): the finger wags, "Tut tut!"',
    'tut_3': '3/6 (1.4 s): wagging, leaning in', 'tut_4': '4/6 (2.3 s): the shake of the head',
    'tut_5': '5/6 (3.2 s): she cannot keep it up: "Go on, you."', 'tut_6': '6/6 (3.7 s): the half smile, the kind shoo',
    'tut_chase': '"Tut tut" from the chase camera (1.2 s)',
    'plate': 'the empty plate: "Well I never!" (through her window)',
    'street_nt': 'NIGHT, the same view: the postman on his step, the rest indoors',
    'worst': 'WORST on purpose: low in the road, into the evening sun',
}
ORDER = ['street_ev', 'hello_ev', 'friends', 'tut_1', 'tut_2', 'tut_3', 'tut_4', 'tut_5', 'tut_6', 'tut_chase', 'plate', 'street_nt', 'worst']

def main(shots, out):
    js = json.load(open(f'{shots}/cast5-shots.json'))
    have = [n for n in ORDER if os.path.exists(f'{shots}/cast5-{n}.png') and n in js]
    cols = 3
    rows = (len(have) + cols - 1) // cols
    th = 24
    sheet_h = 40 + rows * (H + th + 22) + 150
    sheet = Image.new('RGB', (cols * (W + 8) + 8, sheet_h), BG)
    d = ImageDraw.Draw(sheet)
    d.text((8, 8), 'THE NEIGHBOURS\' EVENING (CAST, step 10): the player\'s chase lens, 844 x 390, the WORLD lane\'s evening and night', font=FB, fill=INK)
    for i, n in enumerate(have):
        x = 8 + (i % cols) * (W + 8)
        y = 40 + (i // cols) * (H + th + 22)
        im = Image.open(f'{shots}/cast5-{n}.png').convert('RGB').resize((W, H), Image.LANCZOS)
        sheet.paste(im, (x, y + th))
        d.text((x, y + 4), CAP.get(n, n), font=F, fill=INK)
        e = js[n]
        d.text((x, y + th + H + 3), f"{e.get('draw_calls')} draw calls, {e.get('triangles')} triangles; cast {e.get('cast_tris')} tris in {e.get('cast_figures')} figures",
               font=FM, fill=DIM)
    y = 40 + rows * (H + th + 22) + 6
    lines = ['COSTS (the page\'s own counts, the whole view: HOME as laid, no town reactions, the cast present)']
    for n in ['street_ev', 'street_nt', 'tut_3', 'tut_chase', 'friends', 'worst']:
        if n in js:
            e = js[n]
            lines.append(f"  {n:<10} {e.get('draw_calls')} draw calls  {e.get('triangles')} triangles   (cast {e.get('cast_tris')} triangles, {e.get('cast_figures')} figures + the markers' 1 draw)")
    for i, l in enumerate(lines):
        d.text((8, y + 18 * i), l, font=FM, fill=INK if i else DIM)
    sheet = sheet.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    sheet.save(out, optimize=True)
    print(out, sheet.size, os.path.getsize(out), 'bytes', len(have), 'shots')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
