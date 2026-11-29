# world sights: house, tower, crystal cave, night sky, fish, butterflies, landscape
import asyncio,sys
import os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots')+os.sep;os.makedirs(S,exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await browser(p); ctx,pg,errs=await newpage(b)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.tap('#mC'); await pg.wait_for_timeout(1500)
        print(await pg.evaluate('()=>({fish:__dbg.animals.filter(a=>a.sp.n=="Fish").length})'))
        # house front
        await pg.evaluate('''()=>{const d=__dbg,h=d.villages[0].houses[0];d.P.x=h.dx+.5;d.P.z=h.dz-5.5;d.P.y=d.heights[(h.dz-6)*d.W+h.dx]+6;d.P.fly=true;d.P.yaw=Math.PI;d.P.pitch=-.35}''')
        await pg.wait_for_timeout(1200); await pg.screenshot(path=S+'b1_house.png')
        # inside house
        await pg.evaluate('''()=>{const d=__dbg,h=d.villages[0].houses[0];d.P.fly=false;d.P.x=h.dx+.5;d.P.z=h.z+1.5;let y=60;while(d.getBlock(h.dx,y,h.z+1)!==d.B.PLANK&&d.getBlock(h.dx,y,h.z+1)!==d.B.CARPET||y>59)y--;d.P.y=y+1.01;d.P.yaw=Math.PI*0;d.P.pitch=-.2}''')
        await pg.wait_for_timeout(1000); await pg.screenshot(path=S+'b2_inside.png')
        # tower from outside
        await pg.evaluate('''()=>{const d=__dbg,t=d.tower;d.P.fly=true;d.P.x=t.x+2.5;d.P.z=t.z-12;d.P.y=t.y+8;d.P.yaw=Math.PI;d.P.pitch=.05}''')
        await pg.wait_for_timeout(1200); await pg.screenshot(path=S+'b3_tower.png')
        # tower top
        await pg.evaluate('''()=>{const d=__dbg,t=d.tower;d.P.fly=false;d.P.x=t.x+1.5;d.P.z=t.z+2.5;d.P.y=t.top;d.P.vy=0;d.P.yaw=Math.PI*0.75;d.P.pitch=-.5}''')
        await pg.wait_for_timeout(1200); await pg.screenshot(path=S+'b4_towertop.png')
        # crystal cave
        await pg.evaluate('''()=>{const d=__dbg,c=d.caves[0];d.P.fly=true;d.P.x=c.x-4.5;d.P.z=c.z+.5;d.P.y=c.y-1.5;d.P.yaw=Math.PI/2;d.P.pitch=-.15}''')
        await pg.wait_for_timeout(1200); await pg.screenshot(path=S+'b5_cave.png')
        # shaft top
        await pg.evaluate('''()=>{const d=__dbg,c=d.caves.find(c=>c.shaft);d.P.fly=true;d.P.x=c.sx+.5;d.P.z=c.sz-5;d.P.y=c.sy+4;d.P.yaw=Math.PI;d.P.pitch=-.45}''')
        await pg.wait_for_timeout(1000); await pg.screenshot(path=S+'b6_shaft.png')
        # fish
        r=await pg.evaluate('''()=>{const d=__dbg,f=d.animals.find(a=>a.sp.n=="Fish");if(!f)return null;d.P.fly=true;d.P.x=f.x-2;d.P.z=f.z;d.P.y=f.y-.6;d.P.yaw=Math.PI/2;d.P.pitch=0;return [f.x,f.y,f.z]}''')
        print('fish',r)
        await pg.wait_for_timeout(300); await pg.screenshot(path=S+'b7_fish.png')
        # butterflies
        await pg.evaluate('''()=>{const d=__dbg,f=d.animals.find(a=>a.sp.n=="Butterfly");d.P.fly=true;d.P.x=f.x-2.5;d.P.z=f.z;d.P.y=f.y-1.2;d.P.yaw=Math.PI/2;d.P.pitch=0}''')
        await pg.wait_for_timeout(300); await pg.screenshot(path=S+'b8_bfly.png')
        # night sky in survival
        await pg.tap('#menub'); await pg.wait_for_timeout(300); await pg.tap('#mS'); await pg.wait_for_timeout(300)
        await pg.evaluate('''()=>{const d=__dbg;d.spawn();d.setTod(.76);d.P.pitch=.7}''')
        await pg.wait_for_timeout(1200); await pg.screenshot(path=S+'b9_night.png')
        await pg.evaluate('''()=>{const d=__dbg;d.setTod(.25);d.P.pitch=1.3}''')
        await pg.wait_for_timeout(600); await pg.screenshot(path=S+'b10_sun.png')
        await pg.evaluate('''()=>{const d=__dbg;d.setTod(.6);d.P.yaw=-Math.PI/2;d.P.pitch=.15}''')
        await pg.wait_for_timeout(600); await pg.screenshot(path=S+'b11_dusk.png')
        await pg.set_viewport_size({'width':780,'height':390}); await pg.evaluate('()=>{__dbg.setTod(.2);__dbg.P.pitch=-.1}')
        await pg.wait_for_timeout(800); await pg.screenshot(path=S+'b12_land.png')
        print('ERRS',errs)
        await b.close()
asyncio.run(main())
