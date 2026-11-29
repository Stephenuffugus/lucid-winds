# game modes: mode picker, Sky Island, One Block, Flat Builder, Treasure Hunt, Peaceful, separate save slots
import asyncio,sys,json,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots')+os.sep;os.makedirs(S,exist_ok=True)
results={}
def ok(name,cond,info=''):
    results[name]=bool(cond); print(('PASS ' if cond else 'FAIL ')+name,info)
HELP='''()=>{const d=__dbg;
  window.aim=(x,y,z)=>{const dx=x-d.P.x,dy=y-(d.P.y+1.6),dz=z-d.P.z;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz))};
  window.stand=(x,y,z)=>{d.P.x=x+.5;d.P.y=y;d.P.z=z+.5;d.P.vy=0;d.P.fallTop=y};
  window.digAt=(x,y,z,n)=>{for(let i=0;i<(n||12);i++){if(d.getBlock(x,y,z)===0)break;aim(x+.5,y+.5,z+.5);d.act(false)}return d.getBlock(x,y,z)};
}'''
async def menu(pg,btn):
    await pg.tap('#menub'); await pg.wait_for_timeout(250); await pg.tap(btn); await pg.wait_for_timeout(900)
async def main():
    async with async_playwright() as p:
        b=await browser(p); ctx,pg,errs=await newpage(b)
        await pg.goto(URL); await pg.wait_for_timeout(1300)
        await pg.screenshot(path=S+'m0_start.png')
        n=await pg.evaluate("()=>[...document.querySelectorAll('#modes .mode')].map(b=>{const r=b.getBoundingClientRect();return [b.id,Math.round(r.width),Math.round(r.height)]})")
        ok('mode_buttons',len(n)==9 and all(w>120 and h>=44 for _,w,h in n),n)
        # ---------- Sky Island ----------
        await pg.tap('#mSky'); await pg.wait_for_timeout(1500); await pg.evaluate(HELP)
        r=await pg.evaluate('()=>{const d=__dbg;return {g:d.game,mode:d.mode,voidW:d.voidW,y:d.P.y,ground:d.P.ground,isl:d.skyIsl.length,home:d.home,an:d.animals.map(a=>a.sp.n),below:d.getBlock(64,-3,64),cur:document.querySelector(".mode.cur").id}}')
        ok('sky_enter',r['g']=='sky' and r['mode']==1 and r['voidW'] and abs(r['y']-31)<.2 and r['ground'] and r['isl']==4 and r['below']==0 and r['cur']=='mSky',r)
        ok('sky_has_trader','Villager' in r['an'] and len(r['an'])<=8,r['an'])
        await pg.screenshot(path=S+'m1_sky.png')
        await pg.evaluate('()=>{const d=__dbg;d.P.fly=false;stand(64,31,64);d.P.yaw+=1.57}'); await pg.wait_for_timeout(700); await pg.screenshot(path=S+'m1b_sky_turn.png')
        r=await pg.evaluate('''()=>{const d=__dbg,B=d.B;stand(65,31,64);const left=digAt(66,31,65,10);return {left,seeds:d.items[-6],dirt:d.inv[B.DIRT],bed:d.inv[B.BEDB],kit:d.goals.kit}}''')
        ok('sky_starter_kit',r['left']==0 and r['seeds']==6 and r['dirt']==12 and r['bed']==1 and r['kit']==1,r)
        r=await pg.evaluate('''()=>{const d=__dbg,B=d.B;stand(66,31,63);let tot0=0;for(const k in d.inv)tot0+=d.inv[k];const g0=d.gems;
          for(let i=0;i<120;i++){aim(67.5,30.5,62.5);d.act(false)}
          let tot=0;for(const k in d.inv)tot+=d.inv[k];return {still:d.getBlock(67,30,62)===B.SPRING,got:tot-tot0,gems:d.gems-g0,spring:d.gst.spring,stone:d.inv[B.STONE],goal:d.goals.spring}}''')
        ok('sky_stone_spring',r['still'] and r['spring']==40 and r['got']+0>=25 and r['stone']>5 and r['goal']==1,r)
        await pg.wait_for_timeout(500); await pg.evaluate('()=>{__dbg.P.y=-11}'); await pg.wait_for_timeout(900)
        r=await pg.evaluate('()=>{const d=__dbg;return {y:d.P.y,x:d.P.x,t:document.getElementById("toast").textContent,stone:d.inv[d.B.STONE]}}')
        ok('sky_fall_returns_home',abs(r['y']-31)<.3 and abs(r['x']-64.5)<.1 and 'floated back' in r['t'] and r['stone']>5,r)
        r=await pg.evaluate('''()=>{const d=__dbg;for(let y=29;y>=24;y--)d.setBlock(64,y,64,0);d.setBlock(64,30,64,0);d.P.y=-11;return 1}'''); await pg.wait_for_timeout(1500)
        r=await pg.evaluate('()=>{const d=__dbg;return {y:d.P.y,ground:d.P.ground,under:d.getBlock(64,30,64)}}')
        ok('sky_home_regrows',r['ground'] and abs(r['y']-31)<.3 and r['under']==1,r)
        r=await pg.evaluate('()=>{const d=__dbg,s=d.skyIsl[0];stand(s.x,s.y+1,s.z);return s}'); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=S+'m2_sky_trader.png')
        r2=await pg.evaluate('()=>{const d=__dbg;return {goal:d.goals.trader,y:d.P.y,ground:d.P.ground}}')
        ok('sky_reach_trader_goal',r2['goal']==1 and r2['ground'],[r,r2])
        await pg.wait_for_timeout(5000)
        r=await pg.evaluate('()=>{const d=__dbg;return d.animals.map(a=>[a.sp.n,+a.y.toFixed(1)])}')
        ok('sky_animals_stay_on_islands',len(r)>=2 and all(y>20 for _,y in r),r)
        await pg.evaluate('()=>{const d=__dbg,s=d.skyIsl[1];stand(s.x-1,s.y+6,s.z-3);d.P.fly=false;aim(s.x+.5,s.y+1,s.z+.5)}'); await pg.wait_for_timeout(1200); await pg.screenshot(path=S+'m3_sky_crystal.png')
        await pg.evaluate('()=>{stand(66,31,66);__dbg.saveNow()}')
        # ---------- One Block ----------
        await menu(pg,'#mOne'); await pg.evaluate(HELP)
        r=await pg.evaluate('()=>{const d=__dbg;return {g:d.game,y:d.P.y,ground:d.P.ground,ob:d.ob,blk:d.getBlock(...d.OB),an:d.animals.length,mode:d.mode}}')
        ok('one_enter',r['g']=='one' and abs(r['y']-31)<.2 and r['ground'] and r['ob']==0 and r['blk']==1 and r['an']==0 and r['mode']==1,r)
        await pg.screenshot(path=S+'m4_one.png')
        r=await pg.evaluate('''()=>{const d=__dbg,B=d.B,[x,y,z]=d.OB;d.P.pitch=-1.55;let air=0;const seen={};
          for(let i=0;i<400&&d.ob<45;i++){d.act(false);const b=d.getBlock(x,y,z);if(b===0)air++;seen[b]=1}
          let tot=0;for(const k in d.inv)tot+=d.inv[k];return {ob:d.ob,air,kinds:Object.keys(seen).length,tot,phase:d.obPhase(),py:d.P.y,goal:d.goals.ob10,ph2:d.goals.ph2,stats:document.getElementById("stats").textContent}}''')
        ok('one_block_regrows',r['ob']==45 and r['air']==0 and r['kinds']>=4 and r['tot']>=25 and r['phase']==1 and abs(r['py']-31)<.3 and r['goal']==1 and r['ph2']==1,r)
        await pg.wait_for_timeout(700)
        r=await pg.evaluate('()=>document.getElementById("stats").textContent'); ok('one_hud_phase','Forest' in r,r)
        # bridge helper: with a block picked, tapping the block under your feet lays one out in front
        r=await pg.evaluate('''()=>{const d=__dbg,[x,y,z]=d.OB;const b=+Object.keys(d.inv).find(k=>d.inv[k]>=3&&k!=String(d.B.LEAF));d.setSel(b);const n0=d.inv[b];
          d.P.yaw=0;d.P.pitch=-1.55;d.act(true);const north=d.getBlock(x,y,z-1);
          stand(x,y+1,z-1);d.P.yaw=0;d.P.pitch=-1.55;d.act(true);const north2=d.getBlock(x,y,z-2);
          stand(x,y+1,z);d.P.yaw=Math.PI/2;d.act(true);const east=d.getBlock(x+1,y,z);d.setSel(0);
          return {b,north,north2,east,used:n0-d.inv[b],py:d.P.y}}''')
        ok('bridge_helper',r['north']==r['b'] and r['north2']==r['b'] and r['east']==r['b'] and r['used']==3,r)
        # build a platform, then creatures (and the trader) can pop out beside the block
        r=await pg.evaluate('''()=>{const d=__dbg,B=d.B,[x,y,z]=d.OB;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(dx||dz)d.setBlock(x+dx,y,z+dz,B.PLANK);
          d.P.pitch=-1.55;for(let i=0;i<300&&d.ob<75;i++)d.act(false);
          return {ob:d.ob,an:d.animals.map(a=>[a.sp.n,Math.floor(a.x),Math.floor(a.z)]),obv:d.gst.obv}}''')
        await pg.wait_for_timeout(2500)
        r2=await pg.evaluate('()=>__dbg.animals.map(a=>[a.sp.n,+a.y.toFixed(1)])')
        ok('one_creatures_pop_beside',r['obv']==1 and any(n=='Villager' for n,_,_ in r['an']) and all(not(x==64 and z==64) for _,x,z in r['an']) and all(y>25 for _,y in r2),[r,r2])
        await pg.evaluate('()=>{__dbg.P.pitch=-.5;__dbg.P.yaw=2.4}'); await pg.wait_for_timeout(600); await pg.screenshot(path=S+'m5_one_platform.png')
        r=await pg.evaluate('''()=>{const d=__dbg,[x,y,z]=d.OB;const o=d.ob;d.setBlock(x,y,z,0);return o}'''); await pg.wait_for_timeout(700)
        r2=await pg.evaluate('()=>{const d=__dbg;return [d.ob,d.getBlock(...d.OB)]}'); ok('one_block_never_missing',r2[1]!=0 and r2[0]==r+1,[r,r2])
        await pg.evaluate('()=>__dbg.saveNow()')
        # ---------- Flat Builder ----------
        await menu(pg,'#mFlat'); await pg.evaluate(HELP)
        r=await pg.evaluate('()=>{const d=__dbg;return {g:d.game,mode:d.mode,y:d.P.y,h:d.heights[64*d.W+10],top:d.getBlock(10,30,10),an:d.animals.length,fly:getComputedStyle(document.getElementById("fly")).display}}')
        ok('flat_enter',r['g']=='flat' and r['mode']==0 and abs(r['y']-31)<.2 and r['h']==30 and r['top']==1 and 6<=r['an']<=24 and r['fly']=='block',r)
        await pg.screenshot(path=S+'m6_flat.png')
        r=await pg.evaluate('''()=>{const d=__dbg,B=d.B;d.setSel(B.SBRICK);let n=0;for(let i=0;i<60;i++){const x=70+(i%10),z=60+Math.floor(i/10);aim(x+.5,31,z+.5);stand(x-2,31,z);aim(x+.5,31,z+.5);d.act(true);if(d.getBlock(x,31,z)===B.SBRICK)n++}
          return {n,placed:d.gst.placed,goal:d.goals.placed}}''')
        ok('flat_place_goal',r['n']>=20 and r['placed']>=50 and r['goal']==1,r)
        r=await pg.evaluate('()=>{const d=__dbg,B=d.B;for(let y=31;y<=52;y++)d.setBlock(40,y,40,B.STONE);stand(40,53,40);return 1}'); await pg.wait_for_timeout(1200)
        r=await pg.evaluate('()=>__dbg.goals.high'); ok('flat_high_goal',r==1,r)
        await pg.evaluate('()=>{stand(66,31,70);aim(74,32,62);__dbg.saveNow()}'); await pg.wait_for_timeout(500); await pg.screenshot(path=S+'m7_flat_built.png')
        # ---------- Treasure Hunt ----------
        await menu(pg,'#mHunt'); await pg.evaluate(HELP)
        r=await pg.evaluate('()=>{const d=__dbg,B=d.B;return {g:d.game,mode:d.mode,tier:d.tier,n:d.huntSpots.length,all:d.huntSpots.every(s=>d.getBlock(s.x,s.y,s.z)===B.GCHEST),spots:d.huntSpots.map(s=>[s.x,s.y,s.z]),peace:d.GAMES.hunt.peace}}')
        ok('hunt_enter',r['g']=='hunt' and r['mode']==1 and r['tier']==4 and r['n']==10 and r['all'],r)
        far=min((abs(a[0]-c[0])+abs(a[2]-c[2])) for i,a in enumerate(r['spots']) for c in r['spots'][i+1:])
        ok('hunt_spots_spread',far>=13,far)
        await pg.wait_for_timeout(1600)
        st=await pg.evaluate('()=>document.getElementById("stats").innerText'); ok('hunt_hud','0/10' in st and '0:0' in st,st)
        await pg.screenshot(path=S+'m8_hunt.png')
        # walk to one that is out in the open and look at it
        await pg.evaluate('''()=>{const d=__dbg,s=d.huntSpots[d.huntSpots.length-1];stand(s.x-3,s.y+1.2,s.z);aim(s.x+.5,s.y+.5,s.z+.5)}'''); await pg.wait_for_timeout(900)
        st=await pg.evaluate('()=>document.getElementById("stats").innerText'); ok('hunt_hot_when_close','Burning' in st or 'Hot' in st,st)
        await pg.screenshot(path=S+'m9_hunt_chest.png')
        r=await pg.evaluate('''()=>{const d=__dbg,B=d.B;const g0=d.gems;const sp=d.huntSpots;
          for(let i=sp.length-1;i>=1;i--){const s=sp[i];stand(s.x,s.y+1.01,s.z);for(let k=0;k<4&&d.getBlock(s.x,s.y,s.z)!==0;k++){d.P.pitch=-1.55;d.setBlock(s.x,s.y+1,s.z,0);d.setBlock(s.x,s.y+2,s.z,0);d.act(false)}}
          return {found:d.huntCount(),gems:d.gems-g0,fin:d.hunt.fin,h5:d.goals.h5,inv:d.inv[B.GCHEST]||0}}''')
        ok('hunt_find_nine',r['found']==9 and r['gems']>=90 and r['fin']==0 and r['h5']==1 and r['inv']==0,r)
        await pg.wait_for_timeout(1200)
        r=await pg.evaluate('''()=>{const d=__dbg,s=d.huntSpots[0];stand(s.x,s.y+1.01,s.z);d.setBlock(s.x,s.y+1,s.z,0);d.setBlock(s.x,s.y+2,s.z,0);d.P.pitch=-1.55;for(let k=0;k<4&&d.getBlock(s.x,s.y,s.z)!==0;k++)d.act(false);
          return {found:d.huntCount(),fin:d.hunt.fin,t:d.hunt.t,best:d.sets.best,h10:d.goals.h10,fast:d.goals.fast}}''')
        ok('hunt_finish',r['found']==10 and r['fin']==1 and r['best']>=1 and r['h10']==1 and r['fast']==1,r)
        await pg.wait_for_timeout(4200)
        t=await pg.evaluate('()=>[document.getElementById("toast").textContent,document.getElementById("stats").innerText]'); ok('hunt_finish_toast','ALL the treasure' in t[0] and '🏆' in t[1],t)
        t1=await pg.evaluate('()=>__dbg.hunt.t'); await pg.wait_for_timeout(1200); t2=await pg.evaluate('()=>__dbg.hunt.t'); ok('hunt_timer_stops',t1==t2,[t1,t2])
        await pg.tap('#menub'); await pg.wait_for_timeout(300)
        t=await pg.evaluate('()=>document.getElementById("mHunt").textContent'); ok('hunt_best_on_menu','Best time' in t,t)
        await pg.screenshot(path=S+'m10_menu_hunt.png')
        # ---------- Peaceful (classic world) ----------
        await pg.tap('#mP'); await pg.wait_for_timeout(1500)
        r=await pg.evaluate('()=>{const d=__dbg;d.setTod(.72);return {g:d.game,mode:d.mode,peace:d.peace,cur:document.querySelector(".mode.cur").id,v:d.villages.length}}')
        ok('peaceful_enter',r['g']=='classic' and r['mode']==1 and r['peace']==1 and r['cur']=='mP' and r['v']>=1,r)
        await pg.wait_for_timeout(13000)
        r=await pg.evaluate('()=>{const d=__dbg;return {light:d.light,host:d.animals.filter(a=>a.hostile).length}}'); ok('peaceful_no_gloops',r['light']<.7 and r['host']==0,r)
        await pg.screenshot(path=S+'m11_peaceful_night.png')
        await menu(pg,'#mS')
        r=await pg.evaluate('()=>{const d=__dbg;d.setTod(.72);return [d.peace,d.mode]}'); await pg.wait_for_timeout(8000)
        h=await pg.evaluate('()=>__dbg.animals.filter(a=>a.hostile).length'); ok('survival_still_has_gloops',r==[0,1] and h>=1,[r,h])
        # ---------- separate save slots + reload ----------
        await pg.evaluate('()=>{__dbg.setTod(.1);__dbg.saveNow()}')
        keys=await pg.evaluate('()=>Object.keys(localStorage).sort()')
        ok('save_slots',all(k in keys for k in ['diggy3','diggy3_sky','diggy3_one','diggy3_flat','diggy3_hunt','diggycur']),keys)
        seeds=await pg.evaluate('()=>["diggy3","diggy3_sky","diggy3_one","diggy3_flat","diggy3_hunt"].map(k=>{const o=JSON.parse(localStorage.getItem(k));return [o.game,o.seed,o.mode,Object.keys(o.diffs).length]})')
        ok('slots_hold_own_worlds',[s[0] for s in seeds]==['classic','sky','one','flat','hunt'] and len(set(s[1] for s in seeds))==5,seeds)
        await menu(pg,'#mSky')
        r=await pg.evaluate('()=>{const d=__dbg,B=d.B;return {g:d.game,x:d.P.x,z:d.P.z,stone:d.inv[B.STONE],kit:d.goals.kit,spring:d.gst.spring,trader:d.goals.trader}}')
        ok('sky_state_kept_after_switching',r['g']=='sky' and abs(r['x']-66.5)<.1 and abs(r['z']-66.5)<.1 and r['stone']>5 and r['kit']==1 and r['spring']==40 and r['trader']==1,r)
        await pg.reload(); await pg.wait_for_timeout(1500)
        r=await pg.evaluate('()=>{const d=__dbg;return {g:d.game,x:d.P.x,voidW:d.voidW,cur:document.querySelector(".mode.cur").id,nb:document.getElementById("newb").textContent}}')
        ok('reload_returns_to_last_game',r['g']=='sky' and abs(r['x']-66.5)<.1 and r['voidW'] and r['cur']=='mSky' and 'Sky Island' in r['nb'],r)
        await pg.tap('#mOne'); await pg.wait_for_timeout(1200)
        r=await pg.evaluate('()=>{const d=__dbg;return {ob:d.ob,blk:d.getBlock(...d.OB),vill:d.animals.filter(a=>a.sp.n==="Villager").length,plank:d.getBlock(65,30,64)}}')
        ok('one_block_state_after_reload',r['ob']>=76 and r['blk']!=0 and r['vill']==1 and r['plank']==11,r)
        # start over only resets the game you are in
        await pg.tap('#menub'); await pg.wait_for_timeout(250); await pg.tap('#newb'); await pg.wait_for_timeout(200); await pg.tap('#newb'); await pg.wait_for_timeout(900)
        r=await pg.evaluate('()=>{const d=__dbg;const sky=JSON.parse(localStorage.getItem("diggy3_sky"));return {g:d.game,ob:d.ob,blk:d.getBlock(...d.OB),plank:d.getBlock(65,30,64),skykit:sky.goals.kit,an:d.animals.length}}')
        ok('start_over_resets_only_this_game',r['g']=='one' and r['ob']==0 and r['blk']==1 and r['plank']==0 and r['skykit']==1 and r['an']==0,r)
        # landscape picker
        await pg.set_viewport_size({'width':780,'height':390}); await pg.wait_for_timeout(500); await pg.screenshot(path=S+'m12_menu_landscape.png')
        ok('no_errors',not errs,errs)
        print(json.dumps(results)); await b.close()
asyncio.run(main())
