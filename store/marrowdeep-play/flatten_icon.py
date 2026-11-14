# The listing icon: icon-512.png has its rounding baked in, with white grid paper in the corners. Play wants a full
# square; put the game's own maskable icon (full bleed, the same paper) under it and keep icon-512 inside its rounding.
import sys
from PIL import Image, ImageDraw
icon, mask_icon, out, r = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
a=Image.open(icon).convert('RGB'); base=Image.open(mask_icon).convert('RGB').resize(a.size)
m=Image.new('L',a.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,a.width-1,a.height-1),radius=r,fill=255)
base.paste(a,(0,0),m); base.save(out)
