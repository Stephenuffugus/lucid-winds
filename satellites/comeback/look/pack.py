# Shrinks the baked paint (look/paint.py with ROOM=1, then look/charcoal.py) to what a phone loads: room/art/*.webp. Usage: python3 look/pack.py <ground folder> <strokes folder>
import sys, os
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
G, S, out = sys.argv[1], sys.argv[2], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'room', 'art')
def put(src, name, size, q, **k):
    im = Image.open(src); m = k.pop('mode', None); im = im.convert(m) if m else im
    if im.size != size: im = im.resize(size, k.pop('how', Image.LANCZOS))
    k.pop('how', None); im.save(os.path.join(out, name), quality=q, method=6, **k); print(name, size, os.path.getsize(os.path.join(out, name)) // 1024, 'KB')
put(f'{G}/table-c.png', 'ground-c.webp', (1024, 2368), 84)
put(f'{G}/table-n.png', 'ground-n.webp', (1024, 2368), 82)
put(f'{G}/table-t.png', 'ground-t.webp', (512, 1184), 100, lossless=True, how=Image.NEAREST)
put(f'{G}/table-d.png', 'ground-d.webp', (768, 1776), 70)
put(f'{G}/world-c.png', 'world-c.webp', (2048, 2048), 80)
put(f'{G}/world-n.png', 'world-n.webp', (1024, 1024), 80)
put(f'{G}/world-t.png', 'world-t.webp', (512, 512), 100, lossless=True, how=Image.NEAREST)
put(f'{G}/world-d.png', 'world-d.webp', (1536, 1536), 66)
put(f'{G}/lock-c.png', 'lock-c.webp', (1024, 1280), 82)
put(f'{G}/lock-n.png', 'lock-n.webp', (1024, 1280), 80)
put(f'{S}/strokes-c.png', 'strokes-c.webp', (2048, 1024), 86, exact=True)
put(f'{S}/strokes-n.png', 'strokes-n.webp', (2048, 1024), 84)
