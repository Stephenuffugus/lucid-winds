# usage: python3 sheet.py out.png "title" tagA[,tagB] name1 name2 ...   (one column per tag per view; at most 1600 px wide)
import sys
from PIL import Image, ImageDraw, ImageFont
out, title, tags, names = sys.argv[1], sys.argv[2], sys.argv[3].split(','), sys.argv[4:]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16); FT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
cells = [(n, t) for n in names for t in tags]
cols = min(len(cells), 6 if len(tags) == 2 else 5); tw = (1600 - 8 * (cols + 1)) // cols
rows = [cells[i:i + cols] for i in range(0, len(cells), cols)]
th = round(844 * tw / 390); LH = 24
H = 44 + len(rows) * (th + LH + 8)
img = Image.new('RGB', (1600, H), (34, 30, 44)); d = ImageDraw.Draw(img); d.text((10, 10), title, fill=(255, 230, 150), font=FT)
y = 44
for r in rows:
    x = 8
    for n, t in r:
        try: im = Image.open('/tmp/diggy-look/shots/%s/%s.png' % (t, n)).convert('RGB').resize((tw, th), Image.LANCZOS); img.paste(im, (x, y + LH))
        except Exception as e: d.text((x, y + LH + 20), 'missing', fill=(255, 80, 80), font=F)
        d.text((x + 2, y + 3), (n + ' ' + t)[:30], fill=(255, 255, 255), font=F); x += tw + 8
    y += th + LH + 8
img.save(out); print(out, img.size)
