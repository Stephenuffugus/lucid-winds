# survival features: crafting, tool tiers, shop, goals, farming, taming, boom, doors, ladders, water exit, gloops, hold-to-dig
import asyncio,sys,json
import os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots')+os.sep;os.makedirs(S,exist_ok=True)
HELP='''window.aim=(x,y,z,ty)=>{const d=__dbg,ex=d.P.x,ey=d.P.y+1.6,ez=d.P.z,dx=x+.5-ex,dy=(ty===undefined?y+.5:ty)-ey,dz=z+.5-ez;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz))};
window.aimP=(x,y,z)=>{const d=__dbg,ex=d.P.x,ey=d.P.y+1.6,ez=d.P.z,dx=x-ex,dy=y-ey,dz=z-ez;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz))};
window.arena=()=>{const d=__dbg,B=d.B,x0=Math.floor(d.P.x)-3,z0=Math.floor(d.P.z)-3,y=Math.floor(d.P.y);
  for(let z=z0-4;z<=z0+10;z++)for(let x=x0-4;x<=x0+10;x++){d.setBlock(x,y-1,z,B.GRASS);for(let yy=y;yy<y+6;yy++)d.setBlock(x,yy,z,B.AIR)}
  d.P.x=x0+3.5;d.P.z=z0+3.5;d.P.y=y;d.P.vy=0;return [x0,y,z0]};'''
results={}
def ok(name,cond,info=''):
    results[name]=bool(cond); print(('PASS ' if cond else 'FAIL ')+name,info)
async def ev(pg,js): return await pg.evaluate(js)
async def unpanel(pg): await pg.evaluate('()=>{if(__dbg.panel)__dbg.closePanel();const d=__dbg;for(const a of d.pets){a.x=d.P.x;a.z=d.P.z+2.5;a.y=d.P.y+.5;a.vy=0}}')
async def main():
    async with async_playwright() as p:
        b=await browser(p); ctx,pg,errs=await newpage(b)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.tap('#mS'); await pg.wait_for_timeout(800)
        await ev(pg,'()=>{'+HELP+'}')
        A=await ev(pg,'()=>{__dbg.setTod(.1);return arena()}'); await pg.wait_for_timeout(500)
        # ---- crafting via real taps
        await ev(pg,'()=>{__dbg.inv[__dbg.B.WOOD]=3;__dbg.renderHot()}')
        await pg.tap('#craftb'); await pg.wait_for_timeout(400)
        await pg.screenshot(path=S+'d1_craft.png')
        before=await ev(pg,'()=>[__dbg.inv[__dbg.B.WOOD],__dbg.inv[__dbg.B.PLANK]||0]')
        # tap the Planks recipe button (data-c=0)
        await pg.tap('#pbody button[data-c="0"]'); await pg.wait_for_timeout(300)
        after=await ev(pg,'()=>[__dbg.inv[__dbg.B.WOOD],__dbg.inv[__dbg.B.PLANK]||0]')
        ok('craft_planks', before==[3,0] and after==[2,4], (before,after))
        # tool tier: wood pickaxe needs 5 planks: craft planks again to have 8
        await pg.tap('#pbody button[data-c="0"]'); await pg.wait_for_timeout(200)
        n0=await ev(pg,'()=>[__dbg.tier,__dbg.needHits(__dbg.B.STONE),__dbg.needHits(__dbg.B.GEM)]')
        await pg.tap('#pbody button[data-c="1"]'); await pg.wait_for_timeout(300)
        n1=await ev(pg,'()=>[__dbg.tier,__dbg.needHits(__dbg.B.STONE),__dbg.needHits(__dbg.B.GEM),__dbg.inv[__dbg.B.PLANK],__dbg.goals.craft]')
        ok('craft_tool_tier', n0==[0,4,5] and n1[:3]==[1,3,4] and n1[3]==3 and n1[4]==1, (n0,n1))
        await pg.screenshot(path=S+'d2_craft_after.png')
        await pg.tap('#pclose'); await pg.wait_for_timeout(200)
        ok('panel_closed_unpaused', not await ev(pg,'()=>__dbg.paused'))
        # real dig counts with tier: place stone in front and count taps
        async def digcount(tier):
            return await ev(pg,'''()=>{const d=__dbg;d.tier=%d;d.setSel(0);const x=Math.floor(d.P.x),y=Math.floor(d.P.y),z=Math.floor(d.P.z)-2;d.setBlock(x,y,z,d.B.STONE);
              let n=0;while(d.getBlock(x,y,z)===d.B.STONE&&n<20){aim(x,y,z);d.act(false);n++}return n}'''%tier)
        c=[await digcount(t) for t in (0,1,2,3,4)]
        ok('dig_hits_by_tier', c==[4,3,2,1,1], c)
        await ev(pg,'()=>{__dbg.tier=1}')
        # ---- shop: bring a villager in front, real act() tap on it
        await ev(pg,'''()=>{const d=__dbg,v=d.animals.find(a=>a.sp.n==="Villager");v.x=d.P.x;v.z=d.P.z-2.5;v.y=d.P.y;v.vy=0;v.moving=false;v.timer=5;aimP(v.x,v.y+v.sp.leg+v.sp.bh*.5,v.z);d.gems=20;d.act(false)}''')
        await pg.wait_for_timeout(300)
        ok('shop_opens', await ev(pg,'()=>__dbg.panel')=='shop')
        await pg.screenshot(path=S+'d3_shop.png')
        g0=await ev(pg,'()=>[__dbg.gems,__dbg.items[-8]||0]')
        await pg.tap('#pbody button[data-b="3"]'); await pg.wait_for_timeout(300)
        g1=await ev(pg,'()=>[__dbg.gems,__dbg.items[-8]||0]')
        ok('shop_buy_cookie', g1[0]==g0[0]-3 and g1[1]==g0[1]+2, (g0,g1))
        await pg.tap('#pclose'); await pg.wait_for_timeout(200)
        # creative villager chats instead
        # ---- goals panel via tap
        await pg.tap('#goalb'); await pg.wait_for_timeout(300)
        ok('goals_panel', await ev(pg,'()=>__dbg.panel')=='goals')
        await pg.screenshot(path=S+'d4_goals.png')
        await pg.tap('#pclose'); await pg.wait_for_timeout(200)
        # ---- farming
        r=await ev(pg,'''()=>{const d=__dbg,B=d.B;d.items[-6]=3;d.setSel(-6);const x=Math.floor(d.P.x),y=Math.floor(d.P.y)-1,z=Math.floor(d.P.z)-2;
            d.setBlock(x,y+1,z,B.AIR);aim(x,y,z,y+1);d.act(true);return [d.getBlock(x,y,z),d.getBlock(x,y+1,z),Object.keys(d.crops).length,d.items[-6],x,y+1,z]}''')
        ok('plant_seed', r[0]==53 and r[1]==54 and r[2]>=1 and r[3]==2, r)
        cx,cy,cz=r[4],r[5],r[6]
        await pg.wait_for_timeout(300)
        s1=await ev(pg,'()=>{__dbg.addTime(41);return __dbg.getBlock(%d,%d,%d)}'%(cx,cy,cz))
        s2=await ev(pg,'()=>{__dbg.addTime(41);return __dbg.getBlock(%d,%d,%d)}'%(cx,cy,cz))
        ok('crop_growth_stages', s1==55 and s2==56, (s1,s2))
        # also a carrot to look at
        await ev(pg,'''()=>{const d=__dbg,B=d.B;d.items[-7]=2;d.setSel(-7);const x=Math.floor(d.P.x)+1,y=Math.floor(d.P.y)-1,z=Math.floor(d.P.z)-2;d.setBlock(x,y+1,z,B.AIR);aim(x,y,z,y+1);d.act(true);d.addTime(90);
            const x2=x-2;d.setBlock(x2,y+1,z,B.AIR);aim(x2,y,z,y+1);d.act(true);d.addTime(45);d.setSel(0);d.P.pitch=-.5;d.P.yaw=0}''')
        await pg.wait_for_timeout(700); await pg.screenshot(path=S+'d5_crops.png')
        h=await ev(pg,'''()=>{const d=__dbg;d.setSel(0);const w0=d.items[-5]||0;aim(%d,%d,%d);d.act(false);return [d.getBlock(%d,%d,%d),(d.items[-5]||0)-w0,d.goals.harvest]}'''%(cx,cy,cz,cx,cy,cz))
        ok('harvest', h[0]==0 and h[1]==2 and h[2]==1, h)
        # bread craft
        br=await ev(pg,'()=>{const d=__dbg;d.items[-5]=3;const i=d.RECIPES.findIndex(r=>r.o===-2);const b0=d.items[-2]||0;d.craft(i);return [(d.items[-2]||0)-b0,d.items[-5]]}')
        ok('craft_bread', br==[1,0], br)
        hp=await ev(pg,'()=>{const d=__dbg;for(const a of d.animals)if(a.sp.n==="Villager"&&Math.hypot(a.x-d.P.x,a.z-d.P.z)<8){a.x=d.villages[0].x+.5;a.z=d.villages[0].z+3.5;a.y=d.topSolid(Math.floor(a.x),Math.floor(a.z))+1}d.hp=5;d.setSel(-2);d.P.pitch=1.45;d.act(true);return d.hp}')
        ok('eat_bread_heals', hp==9, hp)
        await unpanel(pg)
        # ---- taming + follow
        t=await ev(pg,'''()=>{const d=__dbg;const a=d.animals.find(a=>a.sp.n==="Pig"||a.sp.n==="Sheep"||a.sp.n==="Cow");a.x=d.P.x;a.z=d.P.z-2.2;a.y=d.P.y;a.vy=0;a.moving=false;
            d.items[-8]=2;d.setSel(-8);aimP(a.x,a.y+a.sp.leg+a.sp.bh*.5,a.z);d.act(true);window._pet=a;return [a.pet===true,d.items[-8],d.goals.tame,a.sp.n]}''')
        ok('tame', t[0] and t[1]==1 and t[2]==1, t)
        await ev(pg,'()=>{const d=__dbg;d.setSel(0);d.P.pitch=-.25}')
        await pg.wait_for_timeout(600); await pg.screenshot(path=S+'d6_pet.png')
        d0=await ev(pg,'''()=>{const d=__dbg,a=_pet;a.x=d.P.x+6;a.z=d.P.z;a.y=d.P.y;a.vy=0;return Math.hypot(a.x-d.P.x,a.z-d.P.z)}''')
        await pg.wait_for_timeout(4000)
        d1=await ev(pg,'()=>{const d=__dbg,a=_pet;return Math.hypot(a.x-d.P.x,a.z-d.P.z)}')
        ok('pet_follows', d1<4.5, (d0,d1))
        d2=await ev(pg,'''()=>{const d=__dbg;d.P.x=d.P.x>64?d.P.x-40:d.P.x+40;d.P.y=d.topSolid(Math.floor(d.P.x),Math.floor(d.P.z))+1.01;d.P.vy=0;return 0}''')
        await pg.wait_for_timeout(1500)
        d3=await ev(pg,'()=>{const d=__dbg,a=_pet;return Math.hypot(a.x-d.P.x,a.z-d.P.z)}')
        ok('pet_teleports', d3<6, d3)
        await unpanel(pg)
        # ---- boom block
        await ev(pg,'()=>{arena()}'); await pg.wait_for_timeout(300)
        bm=await ev(pg,'''()=>{const d=__dbg,B=d.B,x=Math.floor(d.P.x),y=Math.floor(d.P.y),z=Math.floor(d.P.z)-3;
            for(let dx=-1;dx<=1;dx++)for(let dy=0;dy<=1;dy++)d.setBlock(x+dx,y+dy,z-1,B.STONE);d.setBlock(x,y,z,B.BOOM);d.setSel(0);aim(x,y,z);const s0=d.inv[B.STONE]||0;d.act(false);
            return [d.getBlock(x,y,z),d.getBlock(x,y,z-1),d.getBlock(x+1,y+1,z-1),d.goals.boom,(d.inv[B.STONE]||0)-s0,d.parts]}''')
        ok('boom', bm[0]==0 and bm[1]==0 and bm[2]==0 and bm[3]==1 and bm[4]>=5 and bm[5]>20, bm)
        await pg.wait_for_timeout(120); await pg.screenshot(path=S+'d7_boom.png')
        await unpanel(pg)
        # ---- door toggle (house door)
        dr=await ev(pg,'''()=>{const d=__dbg;let h=null,y=0;for(const v of d.villages)for(const hh of v.houses){let yy=60;while(d.getBlock(hh.dx,yy,hh.z)!==d.B.DOORO&&yy>1)yy--;if(yy>1&&!h&&Math.hypot(hh.dx-d.P.x,hh.z-d.P.z)>14){h=hh;y=yy}}
            d.P.x=h.dx+.5;d.P.z=h.z-2.5;d.P.y=y-1+1.01-1+1;d.P.vy=0;aim(h.dx,y-1,h.z);d.setSel(0);const a=d.getBlock(h.dx,y,h.z);d.act(false);const b=d.getBlock(h.dx,y,h.z),b2=d.getBlock(h.dx,y-1,h.z);d.act(false);return [a,b,b2,d.getBlock(h.dx,y,h.z)]}''')
        ok('door_toggle', dr==[38,37,37,38], dr)
        await unpanel(pg)
        # ---- ladder climb in tower
        await ev(pg,'''()=>{const d=__dbg,t=d.tower;d.P.x=t.x+2.5;d.P.z=t.z+3.5;d.P.y=t.y+1.01;d.P.vy=0;d.P.yaw=0;d.P.pitch=0;d.P.yaw=Math.PI;d.inp.mf=1}''')
        await pg.wait_for_timeout(7000)
        ld=await ev(pg,'()=>{const d=__dbg;d.inp.mf=0;return [d.P.y,d.tower.top,d.tower.y]}')
        ok('ladder_climb', ld[0]>=ld[1]-1.2, ld)
        # step off sideways onto the top floor
        await ev(pg,'()=>{__dbg.inp.mx=1;__dbg.inp.mf=1}'); await pg.wait_for_timeout(1500)
        tp=await ev(pg,'()=>{const d=__dbg;d.inp.mx=0;d.inp.mf=0;return [d.P.y,d.goals.tower,d.hp,d.tower.top]}')
        ok('tower_top_goal', tp[1]==1 and abs(tp[0]-tp[3])<.05, tp)
        await ev(pg,'()=>{__dbg.P.pitch=-.3}'); await pg.wait_for_timeout(400); await pg.screenshot(path=S+'d11_on_tower.png')
        # slide down the ladder safely (no damage)
        await ev(pg,'''()=>{const d=__dbg,t=d.tower;d.hp=10;d.P.x=t.x+2.5;d.P.z=t.z+3.5;d.P.y=t.top-1;d.P.vy=0;d.inp.mf=-1}''')
        await pg.wait_for_timeout(7000)
        dn=await ev(pg,'()=>{const d=__dbg;d.inp.mf=0;return [d.P.y,d.hp,d.tower.y]}')
        ok('ladder_down_safe', dn[0]<dn[2]+2 and dn[1]==10, dn)
        await unpanel(pg)
        # ---- water exit (built pool: water surface 1.12 below the bank top, same as the real shoreline)
        r=await ev(pg,'''()=>{const d=__dbg,B=d.B,[x0,y,z0]=arena();
            for(let z=z0-1;z<=z0+3;z++)for(let x=x0-1;x<=x0+6;x++){d.setBlock(x,y,z,B.GRASS);d.setBlock(x,y-1,z,B.DIRT)}
            for(let z=z0;z<=z0+2;z++)for(let x=x0;x<=x0+2;x++){d.setBlock(x,y,z,B.AIR);for(let k=1;k<=3;k++)d.setBlock(x,y-k,z,B.WATER);d.setBlock(x,y-4,z,B.STONE)}
            d.P.x=x0+1.5;d.P.z=z0+1.5;d.P.y=y-2.5;d.P.vy=0;d.P.yaw=Math.PI/2;d.P.pitch=0;d.inp.mf=1;return [x0,y,z0]}''')
        await pg.wait_for_timeout(3000)
        r2=await ev(pg,'()=>{const d=__dbg;d.inp.mf=0;return [d.P.x,d.P.y,d.P.z]}')
        ok('water_exit', r2[1]>=r[1]-.05 and r2[0]>r[0]+3.2, (r,r2))
        await unpanel(pg)
        # ---- gloops at night, survival only
        await ev(pg,'()=>{const d=__dbg;d.spawn();d.setTod(.72)}')
        await pg.wait_for_timeout(9000)
        gl=await ev(pg,'()=>__dbg.animals.filter(a=>a.hostile).length')
        await pg.screenshot(path=S+'d8_night_gloop.png')
        await ev(pg,'()=>{__dbg.setTod(.2)}'); await pg.wait_for_timeout(600)
        gl2=await ev(pg,'()=>__dbg.animals.filter(a=>a.hostile).length')
        ok('gloops_night_only', gl>0 and gl2==0, (gl,gl2))
        await unpanel(pg)
        # ---- sleep in bed at night
        sl=await ev(pg,'''()=>{const d=__dbg;arena();d.setTod(.75);const x=Math.floor(d.P.x),y=Math.floor(d.P.y),z=Math.floor(d.P.z)-2;d.setBlock(x,y,z,d.B.BEDB);d.setSel(0);aim(x,y,z);return 1}''')
        await pg.wait_for_timeout(200)
        sl=await ev(pg,'''()=>{const d=__dbg;for(const a of d.pets){a.x=d.P.x;a.z=d.P.z+2.5}const x=Math.floor(d.P.x),y=Math.floor(d.P.y),z=Math.floor(d.P.z)-2;aim(x,y,z);d.act(false);return [d.tod,d.goals.sleep]}''')
        ok('sleep', sl[0]<.1 and sl[1]==1, sl)
        await unpanel(pg)
        # ---- cake + melon
        cm=await ev(pg,'''()=>{const d=__dbg,B=d.B;arena();const x=Math.floor(d.P.x),y=Math.floor(d.P.y),z=Math.floor(d.P.z)-2;d.setBlock(x,y,z,B.CAKE);d.hp=4;d.setSel(0);aim(x,y,z);d.act(false);
           const r1=[d.getBlock(x,y,z),d.hp];d.setBlock(x,y,z,B.MELON);const m0=d.items[-4]||0;d.tier=0;for(let i=0;i<3&&d.getBlock(x,y,z)===B.MELON;i++){aim(x,y,z);d.act(false,i>0)}return r1.concat([d.getBlock(x,y,z),(d.items[-4]||0)-m0])}''')
        ok('cake_and_melon', cm==[0,8,0,3], cm)
        await unpanel(pg)
        # ---- hold-to-dig with synthetic touch on the canvas
        hd=await ev(pg,'''()=>new Promise(res=>{const d=__dbg;arena();for(const a of d.pets){a.x=d.P.x;a.z=d.P.z+2.5;a.y=d.P.y+.2;a.timer=9;a.moving=false}d.tier=0;const x=Math.floor(d.P.x),y=Math.floor(d.P.y),z=Math.floor(d.P.z)-2;d.setBlock(x,y,z,d.B.DIRT);d.setBlock(x,y+1,z,d.B.DIRT);d.setSel(0);aim(x,y,z);
            const cv=document.getElementById('cv');const mkT=()=>new Touch({identifier:7,target:cv,clientX:300,clientY:300});
            const t=mkT();cv.dispatchEvent(new TouchEvent('touchstart',{changedTouches:[t],touches:[t],cancelable:true,bubbles:true}));
            setTimeout(()=>{const t2=mkT();cv.dispatchEvent(new TouchEvent('touchend',{changedTouches:[t2],touches:[],cancelable:true,bubbles:true}));res([d.getBlock(x,y,z),d.gst.dug])},1500)})''')
        ok('hold_to_dig', hd[0]==0, hd)
        # quick tap places? tap with pickaxe should dig 1 hit (dirt needs 2 at tier0)
        # ---- eat apple from hotbar double tap
        await ev(pg,'()=>{const d=__dbg;d.items[-1]=2;d.hp=6;d.setSel(0);d.renderHot()}')
        await pg.tap('#hot button:nth-child(2)'); await pg.wait_for_timeout(150)
        await pg.tap('#hot button:nth-child(2)'); await pg.wait_for_timeout(150)
        ap=await ev(pg,'()=>[__dbg.hp,__dbg.items[-1]]')
        ok('apple_double_tap_eats', ap==[9,1], ap)
        # landscape craft panel
        await pg.set_viewport_size({'width':780,'height':390}); await pg.wait_for_timeout(300)
        await pg.tap('#craftb'); await pg.wait_for_timeout(400); await pg.screenshot(path=S+'d9_craft_land.png')
        await pg.tap('#pclose'); await pg.wait_for_timeout(200)
        await pg.screenshot(path=S+'d10_land_play.png')
        ok('no_errors', not errs, errs)
        print(json.dumps(results))
        await b.close()
asyncio.run(main())
