# creative mode, fly, hotbar scroll, minimap, settings, save/reload, new world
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
        ok('creative_mode', await pg.evaluate('()=>__dbg.mode')==0)
        ok('craft_hidden_creative', not await pg.is_visible('#craftb'))
        # creative villager just chats
        v=await pg.evaluate('''()=>{const d=__dbg,v=d.animals.find(a=>a.sp.n==="Villager");for(const g of d.GOALS)d.goals[g.id]=d.goals[g.id]||0;d.goals.snow=1;d.goals.pet=1;d.P.fly=false;d.P.x=v.x;d.P.z=v.z-2.5;d.P.y=v.y;d.P.vy=0;v.moving=false;v.timer=5;
            const ex=d.P.x,ey=d.P.y+1.6,ez=d.P.z,ty=v.y+v.sp.leg+v.sp.bh*.5,dx=v.x-ex,dy=ty-ey,dz=v.z-ez;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz));d.act(false);return [d.panel,document.getElementById('toast').textContent]}''')
        ok('creative_villager_chats', v[0] is None and v[1].startswith('🧑'), v)
        # creative fly via real taps
        # start above the treetops so a leafy canopy over the spawn spot can't block the climb
        await pg.evaluate('()=>{const d=__dbg;d.spawn();d.P.y=56;d.P.vy=0;d.P.fallTop=56}')
        await pg.tap('#fly'); await pg.wait_for_timeout(200)
        y0=await pg.evaluate('()=>{__dbg.inp.jump=true;return __dbg.P.y}')
        await pg.wait_for_timeout(3000)
        y1=await pg.evaluate('()=>{__dbg.inp.jump=false;return [__dbg.P.y,__dbg.P.fly]}')
        ok('creative_fly_up', y1[1] and y1[0]>y0+2.5, (y0,y1))
        await pg.screenshot(path=S+'e1_fly.png')
        await pg.tap('#fly'); await pg.wait_for_timeout(200)
        ok('fly_off', not await pg.evaluate('()=>__dbg.P.fly'))
        # creative digging is one tap, even stone
        c=await pg.evaluate('''()=>{const d=__dbg;d.P.fly=true;d.P.y+=0;d.setSel(0);const x=Math.floor(d.P.x),y=Math.floor(d.P.y),z=Math.floor(d.P.z)-2;d.setBlock(x,y,z,d.B.STONE);
            const ex=d.P.x,ey=d.P.y+1.6,ez=d.P.z,dx=x+.5-ex,dy=y+.5-ey,dz=z+.5-ez;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz));d.act(false);return d.getBlock(x,y,z)}''')
        ok('creative_one_tap_dig', c==0, c)
        # hotbar scrolling
        hs=await pg.evaluate('''()=>{const h=document.getElementById('hot');h.scrollLeft=400;const a=h.scrollLeft;__dbg.renderHot();return [h.scrollWidth>h.clientWidth,a,h.scrollLeft,__dbg.hotList.length]}''')
        ok('hotbar_scrolls', hs[0] and hs[1]>0 and abs(hs[2]-hs[1])<2, hs)
        # select a block by real tap on a hotbar slot then place it
        await pg.tap('#hot button:nth-child(9)'); await pg.wait_for_timeout(150)
        sel=await pg.evaluate('()=>__dbg.sel')
        ok('hotbar_tap_selects', sel>0, sel)
        # minimap toggle
        await pg.tap('#map'); await pg.wait_for_timeout(400)
        big=await pg.evaluate('()=>document.getElementById("map").classList.contains("big")')
        await pg.screenshot(path=S+'e2_bigmap.png')
        await pg.tap('#map'); await pg.wait_for_timeout(200)
        ok('minimap_toggle', big)
        # settings via menu
        await pg.tap('#menub'); await pg.wait_for_timeout(300)
        await pg.screenshot(path=S+'e3_menu.png')
        s0=await pg.evaluate('()=>JSON.stringify(__dbg.sets)')
        await pg.tap('#sensb'); await pg.tap('#sndb'); await pg.tap('#musb'); await pg.wait_for_timeout(200)
        s1=await pg.evaluate('()=>JSON.stringify(__dbg.sets)')
        t1=await pg.evaluate('()=>[sensb.textContent,sndb.textContent,musb.textContent]')
        ok('settings_toggle', s0!=s1, (s0,s1,t1))
        await pg.tap('#sndb'); await pg.wait_for_timeout(100)  # sound back on, music stays on
        # look sensitivity actually applies: synthetic drag
        yawd=await pg.evaluate('''()=>{const d=__dbg;const cv=document.getElementById('cv');return 0}''')
        await pg.tap('#mC'); await pg.wait_for_timeout(1500)
        drag=await pg.evaluate('''()=>{const d=__dbg,cv=document.getElementById('cv');const y0=d.P.yaw;const T=(x)=>new Touch({identifier:3,target:cv,clientX:x,clientY:300});
            let t=T(300);cv.dispatchEvent(new TouchEvent('touchstart',{changedTouches:[t],touches:[t],cancelable:true}));
            t=T(400);cv.dispatchEvent(new TouchEvent('touchmove',{changedTouches:[t],touches:[t],cancelable:true}));
            cv.dispatchEvent(new TouchEvent('touchend',{changedTouches:[t],touches:[],cancelable:true}));return d.P.yaw-y0}''')
        ok('sensitivity_applies', abs(drag-100*.0065*1.35)<1e-6, drag)
        # ---- save + reload: set up state
        st=await pg.evaluate('''()=>{const d=__dbg;d.setMode(1);d.P.fly=false;const x=d.villages[1].x+6,z=d.villages[1].z+6;d.P.x=x+.5;d.P.z=z+.5;d.P.y=d.topSolid(x,z)+1.01;d.P.vy=0;d.P.fallTop=d.P.y;d.P.yaw=1.234;d.P.pitch=-.3;
            d.inv[d.B.PLANK]=7;d.items[-6]=5;d.gems=33;d.tier=2;
            const a=d.animals.find(a=>a.sp.n==="Sheep"||a.sp.n==="Bunny"||a.sp.n==="Fox");a.x=d.P.x+1;a.z=d.P.z;a.y=d.P.y;d.items[-8]=1;d.feed(a,-8);
            const gx=Math.floor(d.P.x),gz=Math.floor(d.P.z)-2,gy=d.topSolid(gx,gz);d.setBlock(gx,gy,gz,d.B.FARM);d.setBlock(gx,gy+1,gz,d.B.CARROT1);d.crops[(gy+1)*d.D*d.W+gz*d.W+gx]=d.ptime;
            d.saveNow();return {gems:d.gems,x:d.P.x,y:d.P.y,z:d.P.z,yaw:d.P.yaw,pets:d.pets.length,goals:Object.keys(d.goals).length,seed:d.seed,crop:[gx,gy+1,gz],sp:a.sp.n}}''')
        await pg.wait_for_timeout(500)
        print('before reload', await pg.evaluate('()=>[__dbg.P.x,__dbg.P.y,__dbg.P.z,__dbg.hp,JSON.parse(localStorage.getItem("diggy3")).P]'))
        await pg.reload(); await pg.wait_for_timeout(1500)
        print('saved after reload', await pg.evaluate('()=>JSON.parse(localStorage.getItem("diggy3")).P'))
        r=await pg.evaluate('''()=>{const d=__dbg;return {x:d.P.x,y:d.P.y,z:d.P.z,yaw:d.P.yaw,pets:d.pets.length,petsp:d.pets.map(a=>a.sp.n),goals:Object.keys(d.goals).length,seed:d.seed,mode:d.mode,plank:d.inv[d.B.PLANK],seeds:d.items[-6],gems:d.gems,tier:d.tier,
            crop:d.getBlock(%d,%d,%d),crops:Object.keys(d.crops).length,sets:d.sets}}'''%tuple(st['crop']))
        print(st); print(r)
        ok('reload_position', abs(r['x']-st['x'])<.01 and abs(r['y']-st['y'])<.05 and abs(r['z']-st['z'])<.01 and abs(r['yaw']-st['yaw'])<.01)
        ok('reload_inventory', r['plank']==7 and r['seeds']==5 and r['gems']-st['gems']==5*(r['goals']-st['goals']) and r['tier']==2 and r['mode']==1)
        ok('reload_pets', r['pets']==st['pets'] and st['sp'] in r['petsp'])
        ok('reload_goals', r['goals']>=st['goals'] and r['goals']>=1 and r['seed']==st['seed'])
        ok('reload_crops', r['crop']==57 and r['crops']>=1)
        ok('reload_settings', r['sets']['mus']==1 and r['sets']['sens']==3)
        await pg.tap('#mS'); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=S+'e4_after_reload.png')
        # crop keeps growing after reload
        g=await pg.evaluate('()=>{__dbg.addTime(85);return __dbg.getBlock(%d,%d,%d)}'%tuple(st['crop']))
        ok('crop_grows_after_reload', g==59, g)
        # ---- new world via real taps (needs two taps)
        await pg.tap('#menub'); await pg.wait_for_timeout(200)
        await pg.tap('#newb'); await pg.wait_for_timeout(150); await pg.tap('#newb'); await pg.wait_for_timeout(600)
        nw=await pg.evaluate('()=>{const d=__dbg;return {seed:d.seed,goals:Object.keys(d.goals).length,pets:d.pets.length,gems:d.gems,tier:d.tier,diffs:d.diffN,crops:Object.keys(d.crops).length}}')
        ok('new_world', nw['seed']!=st['seed'] and nw['goals']==0 and nw['pets']==0 and nw['gems']==0 and nw['tier']==0 and nw['crops']==0, nw)
        await pg.tap('#mC'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=S+'e5_newworld.png')
        await pg.reload(); await pg.wait_for_timeout(1200)
        ok('new_world_persists', await pg.evaluate('()=>__dbg.seed')==nw['seed'])
        # landscape layout check: nothing overlaps badly
        await pg.set_viewport_size({'width':780,'height':390}); await pg.tap('#mC'); await pg.wait_for_timeout(800)
        lay=await pg.evaluate('''()=>{const r=id=>document.getElementById(id).getBoundingClientRect();const m=r('map'),t=r('tops'),f=r('fly'),j=r('jump');
            const ov=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;return [ov(m,t),ov(m,f),ov(m,j)]}''')
        ok('landscape_no_overlap', lay==[False,False,False], lay)
        await pg.screenshot(path=S+'e6_land_creative.png')
        await pg.set_viewport_size({'width':390,'height':780}); await pg.wait_for_timeout(300)
        lay=await pg.evaluate('''()=>{const r=id=>document.getElementById(id).getBoundingClientRect();const m=r('map'),t=r('tops'),f=r('fly'),j=r('jump'),s=r('stats');
            const ov=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;return [ov(m,t),ov(m,f),ov(m,j),ov(s,t)]}''')
        ok('portrait_no_overlap', lay==[False,False,False,False], lay)
        ok('no_errors', not errs, errs)
        print(json.dumps(results))
        await b.close()
asyncio.run(main())
