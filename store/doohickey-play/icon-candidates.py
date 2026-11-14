# Icon candidates from the game's own icon art (satellites/doohickey/icon-maskable-512.png): the drawing (marble on its
# stick, three dominoes, the bell, the floor) cut from its grid paper, scaled up and centred inside the launcher circle.
import os
from PIL import Image, ImageChops, ImageDraw, ImageFilter
HERE=os.path.dirname(os.path.abspath(__file__))
src=Image.open(os.path.join(HERE,'..','..','satellites','doohickey','icon-maskable-512.png')).convert('RGB')
paper=src.getpixel((6,6))
diff=ImageChops.difference(src,Image.new('RGB',src.size,paper)).convert('L').point(lambda v:255 if v>70 else 0)
diff=diff.filter(ImageFilter.MaxFilter(5))
box=diff.getbbox(); art=src.crop(box); m=diff.crop(box)
print('art box',box)
def paper_ground(col):
    # clean grid paper in the icon's own colours (the original paper with the drawing on it cannot be reused)
    c=Image.new('RGB',(512,512),col); d=ImageDraw.Draw(c)
    line=tuple(int(x*0.93) for x in Image.new('RGB',(1,1),col).getpixel((0,0)))
    for k in range(0,512,26): d.line((k,0,k,511),fill=line,width=2); d.line((0,k,511,k),fill=line,width=2)
    return c
def make(name, ground, span):
    c=paper_ground(ground or paper)
    w=int(512*span); h=int(art.height*w/art.width)
    a2=art.resize((w,h),Image.LANCZOS); m2=m.resize((w,h),Image.LANCZOS)
    c.paste(a2,((512-w)//2,(512-h)//2+10),m2); c.save(os.path.join(HERE,'icon-candidates',name+'.png'))
make('a-bigger-paper', None, 0.74)
make('b-bigger-deeper-paper', '#E2CF9E', 0.74)
make('c-biggest-deeper-paper', '#E2CF9E', 0.84)
