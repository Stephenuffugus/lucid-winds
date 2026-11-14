# Three icon candidates from the game's own icon art (satellites/bandits-box/play-icon-512.png): the raccoon face cut
# from its dark square, scaled up, set on a colour from the game's own palette (index.html :root).
from PIL import Image, ImageChops
import os
HERE=os.path.dirname(os.path.abspath(__file__))
src=Image.open(os.path.join(HERE,'..','..','satellites','bandits-box','play-icon-512.png')).convert('RGB')
bg=Image.new('RGB',src.size,src.getpixel((4,4)))
diff=ImageChops.difference(src,bg).convert('L').point(lambda v:255 if v>18 else 0)
from PIL import ImageDraw
ImageDraw.floodfill(diff,(2,2),128)   # the background reached from the corner; the dark bandit mask inside the face stays
diff=diff.point(lambda v:0 if v==128 else 255)
box=diff.getbbox(); face=src.crop(box); mask=diff.crop(box)
print('face box',box)
for name,col,fill in [('a-mint','#9FD6C0',0.80),('b-butter','#EFD9A0',0.80),('c-dark-bigger','#1B1822',0.86)]:
    c=Image.new('RGB',(512,512),col)
    w=int(512*fill); h=int(face.height*w/face.width)
    if h>512*fill: h=int(512*fill); w=int(face.width*h/face.height)
    f=face.resize((w,h),Image.LANCZOS); m=mask.resize((w,h),Image.LANCZOS)
    c.paste(f,((512-w)//2,(512-h)//2+8),m)
    c.save(os.path.join(HERE,'icon-candidates',name+'.png'))
