"""The CAST lane's sheet for brief 128 (sheets/cast-evening-2.png): from the PLAYER'S camera at
844 x 390 in the WORLD lane's evening and night (game/cast/cast_show5.tscn, test/cast-shots5.mjs):
the "Tut tut" in six frames from the two-shot and six from the chase lens, OLD beside NEW; the
friends' markers at three distances; step one beside step four at 12 and 7 m; the night street;
the deep tone's faces (test/cast-faces.mjs rows) beside the others. Missing pictures are drawn as
an empty labelled tile (never faked).
Usage: python3 test/cast-sheet-evening2.py SHOTS SHOTS127 OLD_SHEET OUT.png"""
import sys, json, os, importlib.util
from PIL import Image, ImageDraw, ImageFont

def font(sz, mono=False):
    f = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf' if mono else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    return ImageFont.truetype(f, sz) if os.path.exists(f) else ImageFont.load_default()

F, FB, FS, FM = font(15), font(20), font(13), font(12, True)
INK, BG, DIM, RED = (235, 230, 220), (22, 24, 26), (150, 150, 145), (240, 120, 110)
TW, TH = 352, 163          # a frame's tile (844 x 390 scaled 0.417)
GAP = 6
KS = ['05', '23', '36', '60', '72', '84']
K_SAYS = {'05': 'the gasp', '23': 'the finger up, "Tut tut!"', '36': 'bent right down: the ONE wag',
          '60': 'her hand over her grin (his hopeful wag)', '72': 'the laugh: half up, head back', '84': 'a ruffle: "Go on, you."'}

def tile(path, label=''):
    if path and os.path.exists(path):
        im = Image.open(path).convert('RGB')
        if im.size != (TW, TH):
            im = im.resize((TW, TH), Image.LANCZOS)
        return im, True
    im = Image.new('RGB', (TW, TH), (40, 40, 44))
    d = ImageDraw.Draw(im)
    d.text((10, TH // 2 - 8), 'not shot: ' + label, font=FS, fill=RED)
    return im, False

def old_tut(sheet_path, i):
    # the 10:20 sheet (cast-evening.png): tiles 520 x 240 at x 8 / 536 / 1064, rows y 350 and 636
    if not os.path.exists(sheet_path):
        return None
    im = Image.open(sheet_path).convert('RGB')
    x = [8, 536, 1064][i % 3]
    y = [350, 636][i // 3]
    return im.crop((x, y, x + 520, y + 240)).resize((TW, TH), Image.LANCZOS)

def main(shots, shots127, old_sheet, out):
    js = {}
    jf = f'{shots}/cast5-shots.json'
    if os.path.exists(jf):
        js = json.load(open(jf))
    rows = []   # (title, [(image, caption)])
    olds = [(old_tut(old_sheet, i), f'OLD {i + 1}/6') for i in range(6)]
    rows.append(('OLD (10:20 sheet): the "Tut tut" two-shot, 4.0 s: hands on hips, a wagging forearm, the shake, "Go on, you."', olds))
    rows.append(('NEW two-shot, 3.9 s: the BEAT LENS asked of the DOG lane (her head, hands, hips and the dog\'s head fill the frame, 1.9 m -> 1.35 m as she bends; 20 deg toward the dog)',
                 [(tile(f'{shots}/cast5-tt_ask20_{k}.png', f'tt_ask20_{k}')[0], f'{k}: {K_SAYS[k]}') for k in KS]))
    rows.append(('NEW from the CHASE lens behind the dog (the player\'s own camera), the same moments',
                 [(tile(f'{shots}/cast5-tt_chase_{k}.png', f'tt_chase_{k}')[0], f'{k}: {K_SAYS[k]}') for k in KS]))
    rows.append(('OLD from the chase lens (tut_tut_v1); the DOG lane\'s frame_two AS IT STANDS; the beat lens at other swings',
                 [(tile(f'{shots}/cast5-tt_oldchase_30.png', 'tt_oldchase_30')[0], 'OLD chase, k .30'),
                  (tile(f'{shots}/cast5-tt_oldchase_80.png', 'tt_oldchase_80')[0], 'OLD chase, k .80'),
                  (tile(f'{shots}/cast5-tt_two_23.png', 'tt_two_23')[0], 'frame_two as it stands, k .23'),
                  (tile(f'{shots}/cast5-tt_ask_36.png', 'tt_ask_36')[0], 'beat lens at 34 deg, k .36: the back of the dog\'s head'),
                  (tile(f'{shots}/cast5-tt_ask0_84.png', 'tt_ask0_84')[0], 'beat lens at 0 deg, k .84: both in profile')]))
    rows.append(('A friend\'s marker IS that friend: five friends 2, 4 and 6 m ahead (steps 1, 2, 3, 3, 2); step one beside step four at 12 and 7 m',
                 [(tile(f'{shots}/cast5-marks_2.png', 'marks_2')[0], 'markers, 2 m'),
                  (tile(f'{shots}/cast5-marks_4.png', 'marks_4')[0], 'markers, 4 m'),
                  (tile(f'{shots}/cast5-marks_6.png', 'marks_6')[0], 'markers, 6 m'),
                  (tile(f'{shots}/cast5-steps_12.png', 'steps_12')[0], '12 m: best friends hail (pairs: step 1, step 4)'),
                  (tile(f'{shots}/cast5-steps_7.png', 'steps_7')[0], '7 m, trotting in: still waving'),
                  (tile(f'{shots}/cast5-street_nt.png', 'street_nt')[0], 'NIGHT: the postman 10 m, porch lamp (stand-in), night face 1.2')]))
    # 1:1 crops at the screen's own pixels (a 352 x 163 window of the 844 x 390 frame, never enlarged)
    def crop(name, cx, cy):
        f = f'{shots}/cast5-{name}.png'
        if not os.path.exists(f):
            return None
        im = Image.open(f).convert('RGB')
        x0 = max(0, min(844 - TW, cx - TW // 2))
        y0 = max(0, min(390 - TH, cy - TH // 2))
        return im.crop((x0, y0, x0 + TW, y0 + TH))
    rows.append(('AT THE SCREEN\'S OWN PIXELS (1:1 windows of the frames above, not enlarged)',
                 [(crop('tt_ask20_36', 440, 110), 'two-shot, the wag: her face bent to him'),
                  (crop('tt_chase_36', 422, 90), 'chase lens, the wag'),
                  (crop('marks_4', 370, 100), 'markers at 4 m'),
                  (crop('steps_12', 370, 125), '12 m: who hails is step four'),
                  (crop('steps_7', 370, 125), '7 m: step four waves and calls'),
                  (crop('street_nt', 520, 110), 'night: his lit doorway, 10 m')]))
    # the deep tone (cast-faces' own rows: five moods in the sun | the same under the porch)
    face_rows = []
    try:
        spec = importlib.util.spec_from_file_location('csf', os.path.join(os.path.dirname(__file__), 'cast-sheet-faces.py'))
        csf = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(csf)
        # BEFORE: the 08:18 sheet's own row (cast-faces.png, "darkest (test) NEW": lifted to a mid brown)
        before = None
        fs_path = os.path.join(os.path.dirname(old_sheet), 'cast-faces.png')
        if os.path.exists(fs_path):
            fim = Image.open(fs_path).convert('RGB')
            before = [fim.crop((x0, 166, x0 + 96, 262)) for x0 in [150, 250, 350, 450, 550, 666, 766, 866, 966, 1066]]
        face_rows.append(('deep test tone BEFORE (08:18: lifted to a mid brown), midday', before))
        for d, name, label in [(shots127, 'tone0_v2', 'deep tone NEW, midday: sun | porch shade'),
                               (shots127, 'tone0_v2_ev', 'deep tone NEW, evening'),
                               (shots127, 'tone0_v2_nt', 'deep tone NEW, night, BEFORE the night face'),
                               (shots127, 'tone0_v2_ntn145', 'deep tone NEW, night + the NIGHT FACE (fill 1.45)'),
                               (shots127, 'tone3_v2_nt', 'dark test tone, night, before'),
                               (shots127, 'tone3_v2_ntn145', 'dark test tone, night + the night face'),
                               (shots127, 'tone5_v2_nt', 'the old lady, night, before'),
                               (shots127, 'tone5_v2_ntn145', 'the old lady, night + the night face'),
                               (shots127, 'tone4_v2_ntn145', 'the child, night + the night face')]:
            jj = f'{d}/cast4-shots.json'
            if os.path.exists(jj) and os.path.exists(f'{d}/cast4-{name}.png'):
                j4 = json.load(open(jj))
                if name in j4 and j4[name].get('r'):
                    face_rows.append((label, csf.faces_row(d, j4, name)))
                    continue
            face_rows.append((label, None))
    except Exception as e:  # noqa
        face_rows.append((f'face rows failed: {e}', None))
    # the floor, counted per light (cast-faces.py's own measure: brows, the weaker eye, the mouth vs the skin)
    counts = []
    try:
        spec2 = importlib.util.spec_from_file_location('cfm', os.path.join(os.path.dirname(__file__), 'cast-faces.py'))
        cfm = importlib.util.module_from_spec(spec2)
        spec2.loader.exec_module(cfm)
        rr = cfm.measure(shots127, 2)
        groups = {}
        for w in rr:
            sh = w['shot']
            key = 'midday' if sh.endswith('_v2') else sh.split('_v2_')[1]
            groups.setdefault(key, []).append(w)
        names = {'midday': 'midday', 'ev': 'evening', 'nt': 'night as it was', 'ntn100': 'night face 1.0', 'ntn120': 'night face 1.2', 'ntn145': 'night face 1.45'}
        for key in ['midday', 'ev', 'nt', 'ntn100', 'ntn120', 'ntn145']:
            if key not in groups:
                continue
            g = groups[key]
            q = [min(w['brow_q'], w['eye_q'], w['mouth_q']) for w in g]
            under = sum(1 for x in q if x < cfm.FLOOR)
            tones = sorted(set(w['tone'] for w in g))
            counts.append(f"{names[key]:<17} tones {','.join(str(t) for t in tones):<12} {len(g):3d} faces, {under:2d} under the floor {cfm.FLOOR}, worst {min(q):.2f}")
    except Exception as e:  # noqa
        counts.append(f'count failed: {e}')
    FT = 72
    W = 6 * TW + 7 * GAP
    row_h = 22 + TH + 18
    fh = 26 + len(face_rows) * (FT + 6) + 20 + 18 * len(counts)
    H = 40 + len(rows) * row_h + fh + 10
    sheet = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(sheet)
    d.text((GAP, 8), 'THE NEIGHBOURS\' EVENING, AGAIN (CAST, brief 128): the player\'s lens, 844 x 390, the WORLD lane\'s evening and night', font=FB, fill=INK)
    y = 40
    for title, tiles in rows:
        d.text((GAP, y), title, font=F, fill=INK)
        y += 22
        for i, (im, cap) in enumerate(tiles):
            x = GAP + i * (TW + GAP)
            if im is None:
                im, _ = tile(None, cap)
            sheet.paste(im, (x, y))
            d.text((x + 2, y + TH + 2), cap, font=FS, fill=DIM)
        y += TH + 18
    d.text((GAP, y), 'THE DEEP TONE, BACK (cast-faces\' own rows: neutral, happy, cross, surprised, fond in the sun | the same under a porch)', font=F, fill=INK)
    y += 26
    for label, tl in face_rows:
        d.text((GAP, y + FT // 2 - 8), label, font=FS, fill=DIM if tl else RED)
        if tl:
            for i, t in enumerate(tl):
                sheet.paste(t.resize((FT, FT), Image.LANCZOS), (GAP + 430 + i * (FT + 3), y))
        y += FT + 6
    y += 6
    for line in counts:
        d.text((GAP, y), line, font=FM, fill=INK)
        y += 18
    q = sheet.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
    q.save(out, optimize=True)
    print(out, sheet.size, os.path.getsize(out), 'bytes')

if __name__ == '__main__':
    main(*sys.argv[1:5])
