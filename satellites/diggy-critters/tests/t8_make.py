# make your own: the ✨ hub, Critter Maker, Paint a Block, the race kit, and all three shared in a friends room
import asyncio,sys,json,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import mock_firebase
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots')+os.sep;os.makedirs(S,exist_ok=True)
results={}
def ok(name,cond,info=''):
    results[name]=bool(cond); print(('PASS ' if cond else 'FAIL ')+name,str(info)[:600])
HELP='''()=>{const d=__dbg;
  window.aim=(x,y,z)=>{const dx=x-d.P.x,dy=y-(d.P.y+1.6),dz=z-d.P.z;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz))};
  window.stand=(x,y,z)=>{d.P.x=x+.5;d.P.y=y;d.P.z=z+.5;d.P.vy=0;d.P.fallTop=y};
  window.toastTxt=()=>document.getElementById('toast').textContent;
}'''
async def menu(pg,btn):
    if await pg.evaluate('()=>!!__dbg.panel'): await pg.tap('#pclose'); await pg.wait_for_timeout(200)
    if await pg.evaluate('()=>document.getElementById("start").style.display==="none"'): await pg.tap('#menub'); await pg.wait_for_timeout(250)
    await pg.tap(btn); await pg.wait_for_timeout(900)
async def main():
    srv=mock_firebase.start(8766)
    async with async_playwright() as p:
        b=await browser(p); ctx,pg,errs=await newpage(b)
        await pg.goto(URL); await pg.wait_for_timeout(1300)
        await pg.tap('#mFlat'); await pg.wait_for_timeout(1300); await pg.evaluate(HELP)
        # ---------- hub ----------
        await pg.tap('#makeb'); await pg.wait_for_timeout(350)
        r=await pg.evaluate('()=>({k:__dbg.panel,n:document.querySelectorAll("#pbody button").length,t:document.getElementById("pbody").innerText})')
        ok('hub_opens',r['k']=='make' and r['n']==3 and 'Critter Maker' in r['t'] and 'Paint a Block' in r['t'] and 'Race Kit' in r['t'],r)
        await pg.screenshot(path=S+'k0_hub.png')
        # ---------- Critter Maker ----------
        await pg.tap('[data-a="omaker:0"]'); await pg.wait_for_timeout(900)
        r=await pg.evaluate('''()=>{const c=document.getElementById('prev'),x=c.getContext('2d').getImageData(0,0,220,220).data;const seen=new Set();for(let i=0;i<x.length;i+=40)seen.add(x[i]+','+x[i+1]+','+x[i+2]);
          return {k:__dbg.panel,cols:seen.size,q:__dbg.MKR.q.slice(),name:__dbg.MKR.sp.n,btn:document.querySelectorAll('#pbody [data-a^=mkcyc]').length,sw:document.querySelectorAll('#pbody [data-a^=mkset]').length}}''')
        ok('maker_opens_with_live_preview',r['k']=='maker' and r['cols']>=4 and len(r['q'])==18 and r['btn']==15 and r['sw']==48,r)
        await pg.screenshot(path=S+'k1_maker.png')
        q0=r['q']
        await pg.tap('[data-a="mkcyc:0"]'); await pg.wait_for_timeout(200); await pg.tap('[data-a="mkset:'+str(10*32+((q0[10]+3)%16))+'"]'); await pg.wait_for_timeout(200)
        r=await pg.evaluate('()=>__dbg.MKR.q.slice()')
        ok('maker_change_body_and_colour',r[0]==(q0[0]+1)%6 and r[10]==(q0[10]+3)%16 and r[1:10]==q0[1:10],[q0,r])
        await pg.tap('[data-a="mkrand:0"]'); await pg.wait_for_timeout(250)
        r2=await pg.evaluate('()=>__dbg.MKR.q.slice()'); ok('maker_surprise_me',r2!=r,r2)
        # a known critter by code: tall, big, wings, crown-less, glowing eyes
        want=[2,2,2,1,1,3,3,1,3,3,8,2,12,1,0,3,7,3]
        code=await pg.evaluate('(q)=>__dbg.encCrit(q)',want)
        rt=await pg.evaluate('(c)=>__dbg.decCrit(c)',code); ok('critter_code_round_trip',rt==want and len(code)==18,[code,rt])
        bad=await pg.evaluate('()=>[__dbg.decCrit("AAAA"),__dbg.decCrit("999999999999999999"),__dbg.decCrit(12),__dbg.spFromCode("!!!!!!!!!!!!!!!!!!")]'); ok('bad_codes_rejected',bad==[None,None,None,None],bad)
        await pg.fill('#critin',code[:6].lower()+'-'+code[6:12]+' '+code[12:]); await pg.tap('[data-a="mkimp:0"]'); await pg.wait_for_timeout(300)
        r=await pg.evaluate('()=>({q:__dbg.MKR.q.slice(),n:__dbg.MKR.sp.n,t:toastTxt(),share:document.querySelector(".sel").textContent})')
        ok('import_code_typed_by_hand',r['q']==want and r['n']=='Sparkle Fluff' and 'Sparkle Fluff' in r['t'] and r['share'].replace('-','')==code,r)
        await pg.fill('#critin','NOPE'); await pg.tap('[data-a="mkimp:0"]'); await pg.wait_for_timeout(200)
        t=await pg.evaluate('()=>toastTxt()'); ok('import_bad_code_message','does not look right' in t,t)
        await pg.wait_for_timeout(600); await pg.screenshot(path=S+'k2_maker_sparkle.png')
        await pg.tap('[data-a="mksave:0"]'); await pg.wait_for_timeout(300)
        r=await pg.evaluate('()=>({c:__dbg.crits.slice(),ls:localStorage.getItem("diggycrit"),rows:document.querySelectorAll("[data-a^=mkload]").length})')
        ok('save_to_my_critters',r['c']==[code] and code in r['ls'] and r['rows']==1,r)
        await pg.evaluate('()=>{stand(64,31,64);__dbg.P.yaw=0;__dbg.P.pitch=-.2}')
        await pg.tap('[data-a="hatch:0"]'); await pg.wait_for_timeout(1500)
        r=await pg.evaluate('''()=>{const d=__dbg,a=d.animals.find(a=>a.sp.custom);return {panel:d.panel,found:!!a,pet:a&&a.pet,name:a&&a.sp.n,dist:a&&Math.hypot(a.x-d.P.x,a.z-d.P.z),y:a&&a.y,goal:d.goals.hatch,pets:d.pets.length}}''')
        ok('hatch_makes_a_pet',r['panel'] is None and r['found'] and r['pet'] and r['name']=='Sparkle Fluff' and r['dist']<4 and abs(r['y']-31)<1.2 and r['goal']==1,r)
        await pg.evaluate('()=>{const d=__dbg,a=d.animals.find(a=>a.sp.custom);a.moving=false;a.timer=9;a.follow=0;d.P.x=a.x+1.2;d.P.z=a.z+2.6;d.P.y=a.y;aim(a.x,a.y+.9,a.z);d.setSel(0)}')
        await pg.wait_for_timeout(700); await pg.screenshot(path=S+'k3_hatched.png')
        t=await pg.evaluate('()=>{__dbg.act(false);return [toastTxt(),__dbg.panel]}'); ok('tap_custom_critter_talks','Sparkle Fluff' in t[0] and 'Meep' in t[0],t)
        # ---------- pets: the pet panel, riding, staying, jobs ----------
        await pg.wait_for_timeout(300); await pg.screenshot(path=S+'k3b_pet_panel.png')
        r=await pg.evaluate('()=>({k:__dbg.panel,t:document.getElementById("pbody").innerText,n:document.querySelectorAll("#pbody [data-a^=tjob]").length})')
        ok('tapping_your_pet_opens_pet_panel',r['k']=='pet' and 'Ride Sparkle Fluff' in r['t'] and r['n']==4 and 'glides' in r['t'],r)
        await pg.tap('[data-a="tride:0"]'); await pg.wait_for_timeout(500)
        r=await pg.evaluate('()=>{const d=__dbg;return {ride:!!d.P.ride,off:getComputedStyle(document.getElementById("offb")).display,lift:d.P.lift,rs:d.P.rs,rg:d.P.rg,goal:d.goals.ride,same:Math.hypot(d.P.ride.x-d.P.x,d.P.ride.z-d.P.z)}}')
        ok('ride_mounts',r['ride'] and r['off']=='block' and r['lift']>.3 and r['rg']==1 and r['goal']==1 and r['same']<.5,r)
        await pg.evaluate('()=>{const d=__dbg;stand(64,31,64);d.P.yaw=0;d.P.pitch=-.4;window.m0=[d.ptime,d.P.z];d.inp.mf=1}'); await pg.wait_for_timeout(1500)
        r=await pg.evaluate('()=>{const d=__dbg;d.inp.mf=0;const v=(m0[1]-d.P.z)/(d.ptime-m0[0]);return {v,rs:d.P.rs,pet:[d.P.ride.x-d.P.x,d.P.ride.z-d.P.z,d.P.ride.moving]}}')
        ok('riding_is_faster_than_walking',abs(r['v']-r['rs'])<.8 and r['rs']>5,r)
        await pg.screenshot(path=S+'k3c_riding.png')
        await pg.evaluate('()=>{const d=__dbg;d.P.y=44;d.P.vy=0;d.P.fallTop=44}'); await pg.wait_for_timeout(1200)
        r=await pg.evaluate('()=>[__dbg.P.vy,__dbg.P.y]'); ok('winged_mount_glides',-2.4<=r[0]<=-1.5 and r[1]>36,r)
        await pg.wait_for_timeout(300); await pg.tap('#offb'); await pg.wait_for_timeout(300)
        r=await pg.evaluate('()=>[!!__dbg.P.ride,__dbg.P.lift,getComputedStyle(document.getElementById("offb")).display]'); ok('hop_off_button',r==[False,0,'none'],r)
        await pg.evaluate('()=>{const d=__dbg;stand(64,31,64);const a=d.pets[0];a.x=65.5;a.z=64.5;a.y=31;window.PP=a}'); await pg.wait_for_timeout(300)
        await pg.evaluate('()=>{const d=__dbg;aim(PP.x,PP.y+.9,PP.z);d.act(false)}'); await pg.wait_for_timeout(300); await pg.tap('[data-a="tstay:0"]'); await pg.wait_for_timeout(200); await pg.tap('#pclose')
        await pg.evaluate('()=>{stand(80,31,64)}'); await pg.wait_for_timeout(2500)
        r=await pg.evaluate('()=>[PP.stay,Math.hypot(PP.x-__dbg.P.x,PP.z-__dbg.P.z)]'); ok('pet_stays_when_told',r[0] and r[1]>10,r)
        # treasure sniffer: hide a gem two blocks down a little way off
        r=await pg.evaluate('''()=>{const d=__dbg,B=d.B;PP.stay=false;PP.job=2;PP.jt=0;PP.tg=null;PP.x=80.5;PP.z=66.5;PP.y=31;for(let x=74;x<=86;x++)for(let z=58;z<=70;z++)for(let y=22;y<30;y++)if(d.getBlock(x,y,z)!==B.STONE&&d.getBlock(x,y,z)!==B.DIRT)d.setBlock(x,y,z,B.STONE);
          d.setBlock(84,28,61,B.GEM);return 1}''')
        await pg.wait_for_timeout(9000)
        r=await pg.evaluate('()=>({tg:PP.tg&&[PP.tg.x,PP.tg.y,PP.tg.z],d:Math.hypot(PP.x-84.5,PP.z-61.5),t:toastTxt()})')
        ok('treasure_sniffer_finds_hidden_gem',r['tg']==[84,28,61] and r['d']<1.6 and 'smells sparkle gems down below' in r['t'],r)
        await pg.evaluate('()=>{stand(82,31,62);aim(84.5,31.6,61.5)}'); await pg.wait_for_timeout(700); await pg.screenshot(path=S+'k3d_sniffer.png')
        await pg.evaluate('()=>{PP.job=0;PP.tg=null;stand(64,31,64);PP.x=65.5;PP.z=65.5;PP.y=31;PP.job=3;PP.stay=true;__dbg.saveNow()}')
        # every option of every part draws without errors (hatch a zoo and let it render)
        r=await pg.evaluate('''()=>{const d=__dbg;let n=0;for(let f=0;f<18;f++){const R=f>=10&&f<=12?16:[6,3,4,3,4,6,5,7,5,5,0,0,0,5,8,16,16,4][f];for(let v=0;v<R;v++){const q=[0,1,2,1,1,0,0,0,0,0,3,6,10,0,0,0,0,0];q[f]=v;const a=d.hatch(d.encCrit(q),50+(n%14)*2,31.2,50+Math.floor(n/14)*2,false);if(a)n++}}return n}''')
        await pg.evaluate('()=>{stand(63,36,82);aim(63,31,60);__dbg.P.fly=true}'); await pg.wait_for_timeout(2500); await pg.screenshot(path=S+'k4_zoo.png')
        ok('all_parts_draw',r==145 and not errs,[r,errs])
        await pg.evaluate('()=>{__dbg.P.fly=false;stand(64,31,64);__dbg.saveNow()}')
        # reload: pet and saved critters are still there, and saved critters turn up wild in a new world
        await pg.reload(); await pg.wait_for_timeout(1500); await pg.evaluate(HELP)
        r=await pg.evaluate('()=>{const d=__dbg;return {g:d.game,pets:d.pets.map(a=>[a.sp.n,!!a.sp.custom,a.job,a.stay]),crits:d.crits.length}}')
        ok('custom_pet_survives_reload',r['g']=='flat' and ['Sparkle Fluff',True,3,True] in r['pets'] and r['crits']==1,r)
        wild=await pg.evaluate('()=>{const d=__dbg;let n=0;for(let i=0;i<6;i++){d.newWorld();n+=d.animals.filter(a=>a.sp.custom&&!a.pet).length}return n}')
        ok('saved_critters_live_wild',wild>=3,wild)
        await pg.tap('#mFlat'); await pg.wait_for_timeout(800)
        # ---------- Paint a Block ----------
        await pg.tap('#makeb'); await pg.wait_for_timeout(250); await pg.tap('[data-a="opaint:0"]'); await pg.wait_for_timeout(400)
        url0=await pg.evaluate('()=>__dbg.atlasURL.length+":"+__dbg.atlasURL.slice(-60)')
        await pg.tap('[data-a="pcol:7"]'); await pg.wait_for_timeout(150)
        box=await pg.evaluate('()=>{const r=document.getElementById("pcv").getBoundingClientRect();return [r.left,r.top,r.width,r.height]}')
        cx=lambda i:box[0]+box[2]*(i+.5)/16; cy=lambda j:box[1]+box[3]*(j+.5)/16
        await pg.mouse.move(cx(2),cy(3)); await pg.mouse.down(); await pg.mouse.move(cx(8),cy(3),steps=4); await pg.mouse.move(cx(13),cy(9),steps=4); await pg.mouse.up(); await pg.wait_for_timeout(300)
        r=await pg.evaluate('()=>{const d=__dbg,px=d.cblk[0];let n=0;for(const v of px)if(v===7)n++;return {n,row:[...px.slice(48,64)],url:d.atlasURL.length+":"+d.atlasURL.slice(-60),ls:!!localStorage.getItem("diggyblk"),hot:d.hotList.includes(d.B.CB0)}}')
        ok('paint_draw_stroke',12<=r['n']<=22 and r['row'][2:9]==[7]*7 and r['url']!=url0 and r['ls'] and r['hot'],r)
        await pg.tap('[data-a="pcol:2"]'); await pg.wait_for_timeout(120); await pg.tap('[data-a="ptool:1"]'); await pg.wait_for_timeout(120)
        box=await pg.evaluate('()=>{const r=document.getElementById("pcv").getBoundingClientRect();return [r.left,r.top,r.width,r.height]}')
        await pg.mouse.click(cx(1),cy(14)); await pg.wait_for_timeout(300)
        r2=await pg.evaluate('()=>{const px=__dbg.cblk[0];let a=0,b=0;for(const v of px){if(v===2)a++;if(v===7)b++}return [a,b]}')
        ok('paint_fill_tool',r2[0]==16 and r2[1]==r['n'],r2)  # the blank block is a checker of 4x4 squares, so one square fills
        await pg.screenshot(path=S+'k5_paint.png')
        await pg.tap('[data-a="pundo:0"]'); await pg.wait_for_timeout(250)
        r3=await pg.evaluate('()=>{const px=__dbg.cblk[0];let a=0;for(const v of px)if(v===2)a++;return a}'); ok('paint_undo',r3==0,r3)
        await pg.tap('[data-a="pslot:3"]'); await pg.wait_for_timeout(150); await pg.tap('[data-a="prand:0"]'); await pg.wait_for_timeout(250)
        r=await pg.evaluate('()=>({s:__dbg.PNT.slot,has:!!__dbg.cblk[3],kinds:new Set(__dbg.cblk[3]).size})'); ok('paint_pattern_other_slot',r['s']==3 and r['has'] and r['kinds']>=2,r)
        await pg.tap('[data-a="pslot:0"]'); await pg.wait_for_timeout(150); await pg.tap('[data-a="puse:0"]'); await pg.wait_for_timeout(300)
        r=await pg.evaluate('''()=>{const d=__dbg,B=d.B;const sel=d.sel;stand(64,31,64);for(let i=0;i<5;i++){aim(64.5+i,31,61.5);d.act(true)}
          let n=0;for(let x=60;x<72;x++)for(let y=31;y<34;y++)for(let z=58;z<64;z++)if(d.getBlock(x,y,z)===B.CB0)n++;return {sel,cb:B.CB0,n,goal:d.goals.paint,panel:d.panel}}''')
        ok('build_with_painted_block',r['sel']==r['cb'] and r['n']>=3 and r['goal']==1 and r['panel'] is None,r)
        await pg.evaluate('()=>{stand(64,31,65.5);aim(66,31.5,61.5)}'); await pg.wait_for_timeout(900); await pg.screenshot(path=S+'k6_painted_blocks.png')
        # ---------- race kit ----------
        await pg.tap('#makeb'); await pg.wait_for_timeout(250); await pg.tap('[data-a="orace:0"]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path=S+'k7_racekit.png')
        gs=await pg.evaluate('()=>__dbg.B.GSTART'); await pg.tap('[data-a="pick:%d"]'%gs); await pg.wait_for_timeout(250)
        r=await pg.evaluate('()=>[__dbg.sel,__dbg.B.GSTART,__dbg.panel]'); ok('race_kit_pick_puts_block_in_hand',r[0]==r[1] and r[2] is None,r)
        await pg.evaluate('''()=>{const d=__dbg,B=d.B,z=90;for(let x=38;x<=62;x++){d.setBlock(x,30,z,B.SBRICK);for(let y=31;y<40;y++)d.setBlock(x,y,z,0)}
          d.setBlock(40,30,z,B.GSTART);d.setBlock(43,31,z,B.COIN);d.setBlock(44,31,z,B.COIN);d.setBlock(45,32,z,B.COIN);d.setBlock(47,30,z,B.GCHECK);d.setBlock(50,30,z,B.OOPS);d.setBlock(53,30,z,B.BOUNCY);d.setBlock(58,30,z,B.GFIN);
          d.setSel(0);stand(40,31,z);d.P.yaw=Math.PI/2;d.P.pitch=-.15}''')
        await pg.wait_for_timeout(700)
        r=await pg.evaluate('()=>({arm:__dbg.run.arm,on:__dbg.run.on,coins:__dbg.coins.size,t:toastTxt(),hud:document.getElementById("stats").innerText})')
        ok('race_arms_on_start_block',r['arm'] and not r['on'] and r['coins']==3 and 'Ready' in r['t'] and '🏁' in r['hud'],r)
        await pg.screenshot(path=S+'k8_race_start.png')
        await pg.evaluate('()=>{__dbg.inp.mf=1}'); await pg.wait_for_timeout(900)
        r=await pg.evaluate('()=>({arm:__dbg.run.arm,on:__dbg.run.on,x:__dbg.P.x})'); ok('race_clock_starts_when_you_step_off',r['on'] and not r['arm'] and r['x']>41.1,r)
        await pg.wait_for_timeout(900)
        r=await pg.evaluate('()=>{__dbg.inp.mf=0;return {n:__dbg.run.n,x:__dbg.P.x,t:__dbg.run.t,coin:__dbg.gst.coin}}'); ok('coins_collected_by_walking',r['n']>=2 and r['x']>44 and r['t']>.5,r)
        await pg.evaluate('()=>{stand(47,31,90)}'); await pg.wait_for_timeout(500)
        r=await pg.evaluate('()=>({cp:__dbg.run.cp,t:toastTxt()})'); ok('checkpoint_saves_spot',r['cp'] and abs(r['cp'][0]-47.5)<.01 and 'Checkpoint' in r['t'],r)
        await pg.evaluate('()=>stand(50,31,90)'); await pg.wait_for_timeout(500)
        r=await pg.evaluate('()=>({x:__dbg.P.x,on:__dbg.run.on,t:toastTxt()})'); ok('oops_block_returns_to_checkpoint',abs(r['x']-47.5)<.3 and r['on'] and 'Oops' in r['t'],r)
        await pg.evaluate('()=>stand(53,31,90)'); await pg.wait_for_timeout(450)
        y=await pg.evaluate('()=>__dbg.P.y'); await pg.wait_for_timeout(900); y2=await pg.evaluate('()=>[__dbg.P.y,__dbg.hp]')
        ok('bouncy_pad_launches',y>32.2,[y,y2])
        await pg.evaluate('()=>{__dbg.P.y=-11}'); await pg.wait_for_timeout(500)
        r=await pg.evaluate('()=>[__dbg.P.x,__dbg.P.y,__dbg.run.on]'); ok('falling_out_in_a_race_returns_to_checkpoint',abs(r[0]-47.5)<.3 and r[1]>30 and r[2],r)
        await pg.evaluate('()=>stand(58,31,90)'); await pg.wait_for_timeout(600)
        r=await pg.evaluate('()=>({on:__dbg.run.on,rb:__dbg.gst.rb,t:toastTxt(),goal:__dbg.goals.race})'); ok('finish_stops_clock_and_saves_best',not r['on'] and r['rb']>0 and r['goal']==1,r)
        await pg.wait_for_timeout(300); t=await pg.evaluate('()=>toastTxt()'); ok('finish_toast','Finished' in t or 'Goal done' in t,t)
        await pg.screenshot(path=S+'k9_race_finish.png')
        # run it again: coins come back; flying stops a race
        await pg.evaluate('()=>stand(40,31,90)'); await pg.wait_for_timeout(500)
        r=await pg.evaluate('()=>[__dbg.run.arm,__dbg.run.got.size,__dbg.run.n]'); ok('race_can_restart_and_coins_return',r==[True,0,0],r)
        await pg.tap('#fly'); await pg.wait_for_timeout(300)
        r=await pg.evaluate('()=>[__dbg.run.arm,__dbg.run.on,__dbg.P.fly,toastTxt()]'); ok('flying_stops_the_race',r[0]==False and r[1]==False and r[2]==True and 'Race stopped' in r[3],r)
        await pg.tap('#fly'); await pg.wait_for_timeout(200)
        # survival: painted blocks and the race kit are craftable
        await menu(pg,'#mS'); await pg.evaluate(HELP)
        r=await pg.evaluate('''()=>{const d=__dbg,B=d.B;d.inv[B.STONE]=4;d.inv[B.PLANK]=6;d.inv[B.LEAF]=3;d.gems=5;
          const iCB=d.RECIPES.findIndex(r=>r.o===B.CB0),iUn=d.RECIPES.findIndex(r=>r.o===B.CB0+1),iS=d.RECIPES.findIndex(r=>r.o===B.GSTART),iC=d.RECIPES.findIndex(r=>r.o===B.COIN);
          const res=[d.canCraft(d.RECIPES[iCB]),d.canCraft(d.RECIPES[iUn]),d.craft(iCB),d.craft(iS),d.craft(iC)];
          return {res,cb:d.inv[B.CB0],st:d.inv[B.GSTART],coin:d.inv[B.COIN],gems:d.gems,hot:[d.hotList.includes(B.CB0),d.hotList.includes(B.CB0+1)]}}''')
        ok('survival_crafts_my_blocks_and_race_kit',r['res']==[True,False,True,True,True] and r['cb']==4 and r['st']==1 and r['coin']==4 and r['gems']==3 and r['hot']==[True,False],r)
        # pet jobs in survival: crop helper and Gloop guard
        r=await pg.evaluate('''(c)=>{const d=__dbg,B=d.B;const x=Math.floor(d.P.x),z=Math.floor(d.P.z),y=Math.floor(d.P.y);
          for(let dz=-6;dz<=6;dz++)for(let dx=-6;dx<=6;dx++){d.setBlock(x+dx,y-1,z+dz,B.GRASS);for(let k=0;k<5;k++)d.setBlock(x+dx,y+k,z+dz,0)}
          d.setBlock(x+3,y-1,z+2,B.FARM);d.setBlock(x+3,y,z+2,B.WHEAT3);d.setBlock(x+4,y-1,z+2,B.FARM);d.setBlock(x+4,y,z+2,B.CARROT3);
          d.P.x=x+.5;d.P.z=z+.5;d.P.y=y;window.PP=d.hatch(c,x+1.5,y+.2,z+1.5,true);PP.job=3;window.base=[x,y,z];window.w0=d.items[-5]||0;window.c0=d.items[-3]||0;return 1}''',code)
        await pg.wait_for_timeout(11000)
        r=await pg.evaluate('()=>{const d=__dbg,B=d.B,[x,y,z]=base;return {a:d.getBlock(x+3,y,z+2),b:d.getBlock(x+4,y,z+2),w:(d.items[-5]||0)-w0,c:(d.items[-3]||0)-c0,B:[B.WHEAT1,B.CARROT1],crop:Object.keys(d.crops).length}}')
        ok('crop_helper_picks_and_replants',r['a']==r['B'][0] and r['b']==r['B'][1] and r['w']==2 and r['c']==2 and r['crop']>=2,r)
        await pg.evaluate('()=>__dbg.setTod(.75)'); await pg.wait_for_timeout(400)   # let night fall first (Gloops vanish in daylight)
        r=await pg.evaluate('''()=>{const d=__dbg,[x,y,z]=base;PP.job=1;PP.tg=null;PP.jt=0;const g=d.mk(d.GLOOP,x+5.5,y,z-3.5);g.hostile=true;g.hp=3;d.animals.push(g);window.G0=d.gems;window.GG=g;return 1}''')
        await pg.wait_for_timeout(9000)
        r=await pg.evaluate('()=>({gone:!__dbg.animals.includes(GG),gems:__dbg.gems-G0,t:toastTxt(),hp:__dbg.hp})')
        ok('gloop_guard_pops_gloops',r['gone'] and r['gems']>=1,r)
        await pg.evaluate('()=>{__dbg.setTod(.1);PP.pet=false}')
        await pg.tap('#craftb'); await pg.wait_for_timeout(300); await pg.screenshot(path=S+'k10_craft_panel.png')
        ov=await pg.evaluate('()=>[...document.querySelectorAll("#pbody .rec")].filter(b=>b.scrollHeight>b.clientHeight+1).length'); ok('craft_cards_do_not_overflow',ov==0,ov)
        await pg.tap('#pclose')
        # HUD: numbers on the left never slide under the buttons on the right
        r=await pg.evaluate('()=>{const a=document.getElementById("stats").getBoundingClientRect(),b=document.getElementById("tops").getBoundingClientRect();return [a.right,b.left,[...document.querySelectorAll("#tops .tb")].filter(e=>getComputedStyle(e).display!=="none").length]}')
        ok('hud_no_overlap_portrait',r[0]<=r[1]+1,r)
        ok('solo_no_errors',not errs,errs)
        await ctx.close()

        # ---------- everything you make, shared in a friends room (two separate devices' storage, mock Firebase) ----------
        INIT="window.DIGGY_FIREBASE={databaseURL:'http://127.0.0.1:8766'}"
        cA=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); await cA.add_init_script(INIT)
        cB=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); await cB.add_init_script(INIT)
        _,A,errsA=await newpage(b,ctx=cA); _,B,errsB=await newpage(b,ctx=cB)
        await A.goto(URL); await B.goto(URL); await A.wait_for_timeout(1500)
        await A.tap('#mFlat'); await B.tap('#mC'); await A.wait_for_timeout(1200); await A.evaluate(HELP); await B.evaluate(HELP)
        codeA=await A.evaluate('()=>__dbg.encCrit([3,2,2,0,2,2,3,5,2,1,9,12,10,3,5,4,4,1])'); codeB=await B.evaluate('()=>__dbg.encCrit([1,0,3,1,0,1,2,2,3,0,5,2,14,2,3,13,13,0])')
        await A.evaluate('''(c)=>{const d=__dbg,B=d.B;d.PNT.slot=2;d.PNT.col=9;for(let i=0;i<16;i++){d.paintPx(i,i);d.paintPx(15-i,i)}d.makeAct('pcol',9);dispatchEvent(new Event('pointerup'));
          for(let x=60;x<=63;x++)d.setBlock(x,31,60,B.CB0+2);d.setBlock(66,30,66,B.GSTART);d.setBlock(69,30,66,B.GFIN);d.setBlock(67,31,66,B.COIN);
          stand(64,31,64);window.pet=d.hatch(c,65.5,31.2,62.5,true);d.saveNow()}''',codeA)
        await B.evaluate('()=>{const d=__dbg;d.PNT.slot=2;d.PNT.col=4;for(let i=0;i<16;i++)d.paintPx(i,5);dispatchEvent(new Event("pointerup"))}')
        mineB=await B.evaluate('()=>[...__dbg.cblk[2]].join("")'); hostBlk=await A.evaluate('()=>[...__dbg.cblk[2]].join("")')
        await A.tap('#menub'); await A.wait_for_timeout(200); await A.tap('#mF'); await A.wait_for_timeout(300); await A.tap('[data-n=host]'); await A.wait_for_timeout(900)
        code=await A.evaluate('()=>__dbg.Net.code'); await A.tap('#pclose')
        await B.tap('#menub'); await B.wait_for_timeout(200); await B.tap('#mF'); await B.wait_for_timeout(300); await B.fill('#codein',code); await B.tap('[data-n=join]'); await B.wait_for_timeout(5000); await B.evaluate(HELP)
        r=await B.evaluate('()=>{const d=__dbg;return {guest:d.netGuest,game:d.game,blk:d.cblk[2]?[...d.cblk[2]].join(""):null,placed:d.getBlock(61,31,60),cb:d.B.CB0+2,other:d.cblk[0]}}')
        ok('visitor_sees_owner_painted_blocks',r['guest'] and r['game']=='flat' and r['blk']==hostBlk and r['blk']!=mineB and r['placed']==r['cb'] and r['other'] is None,{k:(v if k!='blk' else len(v or '')) for k,v in r.items()})
        await B.evaluate('()=>{stand(64,31,65);aim(62,31.5,60.5)}'); await B.wait_for_timeout(2200)
        r=await B.evaluate('(c)=>{const d=__dbg;const a=d.animals.find(a=>a.sp.custom);return {n:d.animals.filter(a=>a.sp.custom).length,code:a&&a.sp.code,name:a&&a.sp.n,pup:a&&a.puppet,pet:a&&a.pet,cs:d.Net.cs}}',codeA)
        ok('visitor_sees_owner_custom_critter',r['n']>=1 and r['code']==codeA and r['pup'] and r['pet'],r)
        await B.screenshot(path=S+'k11_room_visitor_view.png')
        # visitor paint is locked; visitor hatches their own critter into the owner's world
        await B.tap('#makeb'); await B.wait_for_timeout(250); await B.tap('[data-a="opaint:0"]'); await B.wait_for_timeout(300)
        t=await B.evaluate('()=>document.getElementById("pbody").innerText'); ok('visitor_cannot_repaint_owner_blocks','Only the room owner' in t and await B.evaluate('()=>!document.getElementById("pcv")'),t[:80])
        await B.tap('#pclose'); await B.evaluate('(c)=>{__dbg.MKR.q=__dbg.decCrit(c);__dbg.makeAct("hatch",0)}',codeB); await A.wait_for_timeout(1800)
        r=await A.evaluate('(c)=>{const d=__dbg;const a=d.animals.find(a=>a.sp.code===c);return {found:!!a,pet:a&&a.pet,near:a&&Math.hypot(a.x-64.5,a.z-65.5)<5,t:toastTxt()}}',codeB)
        ok('visitor_hatch_appears_for_owner',r['found'] and not r['pet'] and r['near'] and 'hatched' in r['t'],r)
        await B.wait_for_timeout(1200); r=await B.evaluate('(c)=>__dbg.animals.some(a=>a.sp.code===c&&a.puppet)',codeB); ok('visitor_sees_their_hatched_critter',r,r)
        # owner repaints while the room is open; visitor's copy follows
        await A.evaluate('()=>{const d=__dbg;d.PNT.slot=2;d.PNT.col=1;for(let i=0;i<16;i++)d.paintPx(8,i);dispatchEvent(new Event("pointerup"))}'); await B.wait_for_timeout(1200)
        hb=await A.evaluate('()=>[...__dbg.cblk[2]].join("")'); vb=await B.evaluate('()=>[...__dbg.cblk[2]].join("")'); ok('repaint_reaches_visitor_live',hb==vb and hb!=hostBlk,[len(hb),len(vb)])
        # a visitor finishes the owner's race: owner is told
        await B.evaluate('()=>stand(66,31,66)'); await B.wait_for_timeout(500); await B.evaluate('()=>stand(67,31,66)'); await B.wait_for_timeout(500); await B.evaluate('()=>stand(69,31,66)'); await A.wait_for_timeout(1400)
        r=await A.evaluate('()=>toastTxt()'); rb=await B.evaluate('()=>[__dbg.run.on,__dbg.run.n,toastTxt()]'); ok('race_finish_is_announced_to_friends','finished in' in r and '🪙' in r and rb[0]==False and rb[1]==1,[r,rb])
        # leaving gives the visitor their own painted blocks back, untouched
        await B.evaluate('()=>__dbg.netLeave()'); await B.wait_for_timeout(1200)
        r=await B.evaluate('()=>{const d=__dbg;return {guest:d.netGuest,blk:[...d.cblk[2]].join(""),ls:JSON.parse(localStorage.getItem("diggyblk"))[2],enc:d.encBlk(d.cblk[2])}}')
        ok('visitor_own_blocks_restored',not r['guest'] and r['blk']==mineB and r['ls']==r['enc'],[len(r['blk'])])
        ok('room_no_errors',not errsA and not errsB,errsA+errsB)
        print(json.dumps(results)); await b.close()
asyncio.run(main())
