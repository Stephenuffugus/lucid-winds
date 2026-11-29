# new block gallery, slab step-up, door placement, ladder rule, desktop keys, performance numbers
import asyncio,sys,json
import os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots')+os.sep;os.makedirs(S,exist_ok=True)
results={}
def ok(name,cond,info=''):
    results[name]=bool(cond); print(('PASS ' if cond else 'FAIL ')+name,info)
async def main():
    async with async_playwright() as p:
        b=await browser(p); ctx,pg,errs=await newpage(b)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.tap('#mC'); await pg.wait_for_timeout(800)
        # gallery: flat platform, two rows of the new blocks
        await pg.evaluate('''()=>{const d=__dbg,B=d.B;d.P.fly=true;const x0=Math.floor(d.P.x)-6,z0=Math.floor(d.P.z)-6,y=50;
          for(let z=z0-2;z<=z0+6;z++)for(let x=x0-2;x<=x0+14;x++){d.setBlock(x,y-1,z,B.GRASS);for(let k=0;k<4;k++)d.setBlock(x,y+k,z,B.AIR)}
          const L=[B.DOOR,B.DOORO,B.LADDER,B.FENCE,B.CRYSTAL,B.CRYSP,B.HAY,B.MBRICK,B.SANDB,B.CGLASS,B.CARPET,B.SLAB,B.SHELF2,B.MELON,B.CAKE,B.BOOM,B.FARM,B.WHEAT1,B.WHEAT2,B.WHEAT3,B.CARROT1,B.CARROT2,B.CARROT3];
          d.setBlock(x0+2,y,z0+1,B.STONE);d.setBlock(x0+2,y+1,z0+1,B.STONE);
          L.forEach((b,i)=>{const x=x0+(i%12),z=z0+(i<12?0:3);if(b>=B.WHEAT1)d.setBlock(x,y-1,z,B.FARM);
             if(b===B.LADDER){d.setBlock(x,y,z-1,B.STONE);d.setBlock(x,y+1,z-1,B.STONE);d.setBlock(x,y+1,z,b)}
             d.setBlock(x,y,z,b);if(b===B.DOOR||b===B.DOORO)d.setBlock(x,y+1,z,b)});
          d.setBlock(x0+3,y,z0+1,B.FENCE);d.setBlock(x0+3,y,z0+2,B.FENCE);
          d.P.x=x0+5.5;d.P.z=z0+9;d.P.y=y+2.2;d.P.yaw=0;d.P.pitch=-.35;window._g=[x0,y,z0]}''')
        await pg.wait_for_timeout(1500); await pg.screenshot(path=S+'f1_gallery.png')
        await pg.evaluate('()=>{const d=__dbg;d.P.x=_g[0]+5.5;d.P.z=_g[2]+12;d.P.y=_g[1]+6;d.P.yaw=0;d.P.pitch=-.42}')
        await pg.wait_for_timeout(1000); await pg.screenshot(path=S+'f2_gallery_back.png')
        # slab step-up in survival
        await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#mS'); await pg.wait_for_timeout(300)
        st=await pg.evaluate('''()=>{const d=__dbg,B=d.B,[x0,y,z0]=_g;for(let z=z0-2;z<=z0+6;z++)for(let x=x0-2;x<=x0+14;x++)for(let k=0;k<4;k++)d.setBlock(x,y+k,z,B.AIR);
           d.setBlock(x0+5,y,z0+2,B.SLAB);d.setBlock(x0+5,y,z0+1,B.SLAB);d.P.x=x0+5.5;d.P.z=z0+4.5;d.P.y=y;d.P.vy=0;d.P.fallTop=y;d.P.yaw=0;d.P.pitch=0;d.inp.mf=1;return y}''')
        await pg.wait_for_timeout(500)
        mid=await pg.evaluate('()=>[__dbg.P.y,__dbg.P.z]')
        await pg.wait_for_timeout(2500)
        en=await pg.evaluate('()=>{__dbg.inp.mf=0;return [__dbg.P.y,__dbg.P.z]}')
        print('first pass',st,mid,en)
        # track: check that at some point y==st+.5 while over the slab
        tr=await pg.evaluate('''()=>new Promise(res=>{const d=__dbg,[x0,y,z0]=_g;console.log('under',d.getBlock(x0+5,y-1,z0+4),d.hp);d.P.x=x0+5.5;d.P.z=z0+4.5;d.P.y=y;d.P.vy=0;d.P.fallTop=y;d.hp=10;d.P.yaw=0;d.P.pitch=0;d.inp.mf=1;let seen=[];const iv=setInterval(()=>{seen.push(+d.P.y.toFixed(2))},50);setTimeout(()=>{clearInterval(iv);d.inp.mf=0;res(seen)},3000)})''')
        ok('slab_step_up', (st+.5) in tr and max(tr)<st+1.2, tr[::6])
        # door from inventory places 2 tall
        dp=await pg.evaluate('''()=>{const d=__dbg,B=d.B,[x0,y,z0]=_g;d.inv[B.DOOR]=1;d.renderHot();d.setSel(B.DOOR);d.P.x=x0+8.5;d.P.z=z0+4.5;d.P.y=y;d.P.vy=0;
           const tx=x0+8,tz=z0+2;const ex=d.P.x,ey=d.P.y+1.6,ez=d.P.z,dx=tx+.5-ex,dy=y-.02-ey,dz=tz+.5-ez;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz));d.act(true);
           return [d.getBlock(tx,y,tz),d.getBlock(tx,y+1,tz),d.inv[B.DOOR]]}''')
        ok('door_place_two_tall', dp==[37,37,0], dp)
        # ladder needs a wall
        lw=await pg.evaluate('''()=>{const d=__dbg,B=d.B,[x0,y,z0]=_g;d.inv[B.LADDER]=2;d.renderHot();d.setSel(B.LADDER);d.P.x=x0+10.5;d.P.z=z0+4.5;d.P.y=y;
           const tx=x0+10,tz=z0+2;const ex=d.P.x,ey=d.P.y+1.6,ez=d.P.z,dx=tx+.5-ex,dy=y-.02-ey,dz=tz+.5-ez;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz));d.act(true);
           const a=d.getBlock(tx,y,tz);d.setBlock(tx,y,tz-1,B.STONE);d.act(true);return [a,d.getBlock(tx,y,tz),d.inv[B.LADDER]]}''')
        ok('ladder_needs_wall', lw==[0,39,1], lw)
        # performance numbers
        await pg.evaluate('()=>{const d=__dbg;d.spawn();d.P.pitch=-.1}')
        await pg.wait_for_timeout(1500)
        perf=await pg.evaluate('''()=>new Promise(res=>{let n=0;const t0=performance.now();function f(){n++;if(performance.now()-t0<3000)requestAnimationFrame(f);else res(n/3)}requestAnimationFrame(f)})''')
        print('swiftshader fps (software GL, not representative of phones):',perf)
        ok('no_errors_t4', not errs, errs)
        # desktop: no touch
        ctx2=await b.new_context(viewport={'width':1280,'height':800})
        pg2=await ctx2.new_page(); e2=[]
        pg2.on('pageerror', lambda e: e2.append(str(e))); pg2.on('console', lambda m: e2.append(m.text) if m.type=='error' else None)
        await pg2.goto(URL); await pg2.wait_for_timeout(1000)
        await pg2.screenshot(path=S+'f3_desktop_start.png')
        await pg2.click('#mS'); await pg2.wait_for_timeout(500)
        await pg2.keyboard.press('KeyC'); await pg2.wait_for_timeout(300)
        k1=await pg2.evaluate('()=>__dbg.panel')
        await pg2.keyboard.press('Escape'); await pg2.wait_for_timeout(200)
        await pg2.keyboard.press('KeyG'); await pg2.wait_for_timeout(300)
        k2=await pg2.evaluate('()=>__dbg.panel')
        await pg2.screenshot(path=S+'f4_desktop_goals.png')
        await pg2.keyboard.press('Escape'); await pg2.wait_for_timeout(200)
        y0=await pg2.evaluate('()=>[__dbg.P.x,__dbg.P.z]')
        await pg2.keyboard.down('KeyW'); await pg2.wait_for_timeout(800); await pg2.keyboard.up('KeyW')
        y1=await pg2.evaluate('()=>[Math.hypot(__dbg.P.x-%s,__dbg.P.z-%s),__dbg.panel,__dbg.paused]'%tuple(y0))
        ok('desktop_keys', k1=='craft' and k2=='goals' and y1[1] is None and not y1[2] and y1[0]>0.3, (k1,k2,y0,y1))
        ok('desktop_no_errors', not e2, e2)
        print(json.dumps(results))
        await b.close()
asyncio.run(main())
