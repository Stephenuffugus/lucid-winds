# Second eyes: JPEG files of the kinds phones and their browsers make, for files.js.
#   python3 test/second-eyes/make-files.py /tmp/job280/files      (needs Pillow; writes into that folder)
import sys, os, struct, random
from PIL import Image, ImageDraw
out = sys.argv[1]
random.seed(280)
def drawing(mode='RGB'):
    im = Image.new('RGB', (750, 1050), (246, 243, 236))
    d = ImageDraw.Draw(im)
    for k in range(60):
        x, y = random.randrange(700), random.randrange(1000)
        d.ellipse([x, y, x + random.randrange(20, 160), y + random.randrange(20, 160)], outline=(random.randrange(256), random.randrange(120), random.randrange(200)), width=random.randrange(2, 9))
    return im.convert(mode) if mode != 'RGB' else im
def save(name, im, **kw):
    p = os.path.join(out, name); im.save(p, 'JPEG', **kw); return p
def app(marker, payload): return b'\xff' + bytes([marker]) + struct.pack('>H', len(payload) + 2) + payload
def insert(path, seg, name):
    b = open(path, 'rb').read(); p = os.path.join(out, name); open(p, 'wb').write(b[:2] + seg + b[2:]); return p
base = drawing()
save('a-baseline-420-q85.jpg', base, quality=85)
save('b-progressive-q85.jpg', base, quality=85, progressive=True)
save('c-444-q90.jpg', base, quality=90, subsampling=0)
save('d-grey-q85.jpg', drawing('L'), quality=85)
save('e-optimized-q80.jpg', base, quality=80, optimize=True)
try: save('f-restart-markers.jpg', base, quality=85, restart_marker_blocks=4)
except Exception as e: print('no restart markers in this Pillow:', e)
save('g-icc-profile.jpg', base, quality=85, icc_profile=b'\x00' * 3000 + b'Display P3 (made up)')
# camera notes with a place in them, and a small picture inside the notes (it has its own start and end marks)
small = os.path.join(out, 'tmp-small.jpg'); drawing().resize((160, 224)).save(small, 'JPEG', quality=70)
exif = b'Exif\x00\x00' + b'GPS 51.5007 N, 0.1246 W, home ' + open(small, 'rb').read()
insert(os.path.join(out, 'a-baseline-420-q85.jpg'), app(0xE1, exif), 'h-exif-gps-and-thumbnail.jpg')
# a second picture after the end (what some phones do with "multi-picture" files), and a note in the middle
b = open(os.path.join(out, 'a-baseline-420-q85.jpg'), 'rb').read()
open(os.path.join(out, 'i-second-picture-after-end.jpg'), 'wb').write(b + open(small, 'rb').read() + b'<script>alert(1)</script>')
insert(os.path.join(out, 'a-baseline-420-q85.jpg'), app(0xFE, b'call me on 555 0100'), 'j-comment.jpg')
# CMYK: a printer's file; the server should refuse it plainly
save('k-cmyk.jpg', base.convert('CMYK'), quality=85)
os.remove(small)
for f in sorted(os.listdir(out)): print(f, os.path.getsize(os.path.join(out, f)))
