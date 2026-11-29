# World Cards: make-your-own mode. Rules, share codes, reload, start over, other worlds untouched, and a room visitor getting the card.
import asyncio,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import mock_firebase
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots','')
os.makedirs(S,exist_ok=True)
res=[]
def ok(n,c,info=''):
    res.append((n,bool(c))); print('PASS' if c else 'FAIL',n,str(info)[:300])
async def jump_height(pg):
    await pg.evaluate('()=>{const d=__dbg;d.P.x=64.5;d.P.z=64.5;d.P.y=d.heights[64*d.W+64]+1.01;d.P.vy=0;window.top0=0}')
    await pg.wait_for_timeout(500)
    y0=await pg.evaluate('()=>__dbg.P.y')
    await pg.evaluate('()=>{__dbg.inp.jump=true;window.mx=0;window.iv=setInterval(()=>{window.mx=Math.max(window.mx,__dbg.P.y)},16)}')
    await pg.wait_for_timeout(400); await pg.evaluate('()=>{__dbg.inp.jump=false}'); await pg.wait_for_timeout(2600)
    return (await pg.evaluate('()=>{clearInterval(window.iv);return window.mx}'))-y0
async def main():
    mock_firebase.start(8771)
    async with async_playwright() as p:
        b=await browser(p)
        ctx,pg,errs=await newpage(b)
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        # a classic world first, with a marker block, to prove cards never touch it
        await pg.tap('#mC'); await pg.wait_for_timeout(800)
        await pg.evaluate('()=>{const d=__dbg;d.setBlock(10,50,10,d.B.PLANK)}'); cseed=await pg.evaluate('()=>__dbg.seed')
        await pg.tap('#menub'); await pg.wait_for_timeout(200)
        await pg.tap('#mCard'); await pg.wait_for_timeout(300)
        t=await pg.evaluate('()=>({title:document.getElementById("ptitle").textContent,rows:document.querySelectorAll("[data-a^=wcyc]").length,game:__dbg.game})')
        ok('card_panel_opens',('World Card' in t['title']) and t['rows']==8 and t['game']=='classic',t)
        await pg.screenshot(path=S+'w1_card_panel.png')
        # flat (default) + survival + moon jumps + always starry + loads + zoomy + sand + race kit
        for i,n in [(1,1),(2,1),(3,2),(4,1),(5,1),(6,1),(7,2)]:
            for _ in range(n): await pg.tap('[data-a="wcyc:%d"]'%i); await pg.wait_for_timeout(60)
        await pg.tap('[data-a="wmake:0"]'); await pg.wait_for_timeout(1500)
        r=await pg.evaluate('()=>{const d=__dbg;return {game:d.game,mode:d.mode,wc:d.wc.join(""),top:d.getBlock(20,30,20),sand:d.B.SAND,g:d.RUL.g,sp:d.RUL.sp,inv:[d.inv[d.B.GSTART],d.inv[d.B.COIN]],an:d.animals.filter(a=>!a.hostile).length,tod:d.tod,paused:document.getElementById("start").style.display}}')
        ok('card_world_made',r['game']=='card' and r['mode']==1 and r['wc']=='11121112',r)
        ok('card_sand_ground',r['top']==r['sand'],r)
        ok('card_race_kit_gift',r['inv']==[1,12],r)
        ok('card_loads_of_critters',r['an']>=24,r['an'])
        await pg.wait_for_timeout(600)
        r2=await pg.evaluate('()=>({tod:__dbg.tod,light:__dbg.light})')
        ok('card_always_starry',abs(r2['tod']-.78)<.01,r2)
        hj=await jump_height(pg)
        ok('card_moon_jump_is_high',hj>2.2,hj)
        await pg.evaluate('()=>{const d=__dbg;d.P.y=45;d.P.fallTop=45;d.P.safe=false;window.hp0=d.hp}'); await pg.wait_for_timeout(3500)
        r=await pg.evaluate('()=>({hp:__dbg.hp,y:__dbg.P.y})')
        ok('card_soft_landing_no_hurt',r['hp']==10 and r['y']<33,r)
        await pg.screenshot(path=S+'w2_card_world.png')
        # share code + reload keeps the card
        await pg.evaluate('()=>{const d=__dbg;d.setBlock(12,31,12,d.B.PLANK)}')
        code=await pg.evaluate('()=>__dbg.encCard(__dbg.wc)+__dbg.encSeed(__dbg.seed)'); sd=await pg.evaluate('()=>__dbg.seed')
        await pg.tap('#menub'); await pg.wait_for_timeout(700); await pg.reload(); await pg.wait_for_timeout(1500)
        r=await pg.evaluate('()=>{const d=__dbg;return {game:d.game,wc:d.wc.join(""),seed:d.seed,blk:d.getBlock(12,31,12),g:d.RUL.g,cur:document.getElementById("mCard").classList.contains("cur")}}')
        ok('card_survives_reload',r['game']=='card' and r['wc']=='11121112' and r['seed']==sd and r['blk']==11 and r['g']==9 and r['cur'],r)
        await pg.tap('#mCard'); await pg.wait_for_timeout(300)
        txt=await pg.evaluate('()=>document.getElementById("pbody").innerText')
        ok('card_share_code_shown',code[:4] in txt and 'Keep playing' in txt,txt[-200:])
        await pg.screenshot(path=S+'w3_card_code.png')
        await pg.tap('[data-a="wback:0"]'); await pg.wait_for_timeout(500)
        ok('card_keep_playing',await pg.evaluate('()=>__dbg.game==="card"&&document.getElementById("start").style.display==="none"&&__dbg.getBlock(12,31,12)===11'))
        # classic is untouched and has normal rules
        await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#mC'); await pg.wait_for_timeout(1200)
        r=await pg.evaluate('()=>{const d=__dbg;return {game:d.game,seed:d.seed,blk:d.getBlock(10,50,10),g:d.RUL.g,sp:d.RUL.sp,j:d.RUL.j,mode:d.mode}}')
        ok('classic_untouched_normal_rules',r['game']=='classic' and r['seed']==cseed and r['blk']==11 and r['g']==24 and r['sp']==1 and r['j']==8 and r['mode']==0,r)
        # a second player types the code: same rules and same land
        ctx2,p2,e2=await newpage(b)
        await p2.goto(URL); await p2.wait_for_timeout(1200); await p2.tap('#mCard'); await p2.wait_for_timeout(300)
        await p2.fill('#cardin','zzzz'); await p2.tap('[data-a="wimp:0"]'); await p2.wait_for_timeout(300)
        ok('bad_code_refused',await p2.evaluate('()=>__dbg.game')=='classic')
        await p2.fill('#cardin',code[:4]+' '+code[4:8]+'-'+code[8:].lower()); await p2.tap('[data-a="wimp:0"]'); await p2.wait_for_timeout(1500)
        r=await p2.evaluate('()=>{const d=__dbg;return {game:d.game,wc:d.wc.join(""),seed:d.seed,top:d.getBlock(20,30,20),blk:d.getBlock(12,31,12)}}')
        ok('code_gives_same_rules_and_land',r['game']=='card' and r['wc']=='11121112' and r['seed']==sd and r['top']==4 and r['blk']==0,r)
        # hills card with springy jumps in creative, only-my-critters
        await p2.evaluate('()=>{try{localStorage.setItem("diggycrit",JSON.stringify(["DCCACCDFCBKNLDFEEB"]))}catch(e){}}')
        await p2.reload(); await p2.wait_for_timeout(1300)
        await p2.evaluate('()=>{__dbg.wcStart([0,0,2,1,3,0,0,0],0)}'); await p2.wait_for_timeout(1800)
        r=await p2.evaluate('()=>{const d=__dbg;const w=d.animals.filter(a=>!a.pet&&!a.hostile&&a.sp.n!=="Villager");return {game:d.game,mode:d.mode,j:d.RUL.j,n:w.length,cust:w.filter(a=>a.sp.custom).length,hills:new Set(Array.from(d.heights)).size}}')
        ok('hills_card_only_my_critters',r['game']=='card' and r['mode']==0 and r['j']==13 and r['hills']>5 and r['cust']>=30,r)
        await p2.screenshot(path=S+'w4_hills_card.png')
        # sky and one-block cards behave like those modes
        await p2.evaluate('()=>{__dbg.wcStart([3,1,0,0,0,0,0,0],0)}'); await p2.wait_for_timeout(1500)
        r=await p2.evaluate('()=>{const d=__dbg;const x=Math.floor(d.P.x),y=Math.floor(d.P.y-.5),z=Math.floor(d.P.z);const b0=d.getBlock(x,y,z);d.setBlock(x,y,z,0);return {b0,x,y,z,ob:d.ob}}'); await p2.wait_for_timeout(900)
        r1=await p2.evaluate('(q)=>({b:__dbg.getBlock(q.x,q.y,q.z),ob:__dbg.ob})',r)
        ok('one_block_card_block_comes_back',r['b0']>0 and r1['b']>0 and r1['ob']>r['ob'],[r,r1])
        ok('no_errors',not errs and not e2,[errs,e2])
        # room: a visitor gets the owner's card rules, then their own rules back
        INIT="window.DIGGY_FIREBASE={databaseURL:'http://127.0.0.1:8771'}"
        cA=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); await cA.add_init_script(INIT)
        cB=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); await cB.add_init_script(INIT)
        _,A,eA=await newpage(b,ctx=cA); _,B,eB=await newpage(b,ctx=cB)
        await A.goto(URL); await B.goto(URL); await A.wait_for_timeout(1300)
        await B.tap('#mC'); await A.evaluate('()=>{__dbg.wcStart([1,0,1,1,2,1,2,0],0)}'); await A.wait_for_timeout(1300)
        await A.tap('#menub'); await A.wait_for_timeout(200); await A.tap('#mF'); await A.wait_for_timeout(300); await A.tap('[data-n=host]'); await A.wait_for_timeout(900)
        rc=await A.evaluate('()=>__dbg.Net.code'); await A.tap('#pclose')
        await B.tap('#menub'); await B.wait_for_timeout(200); await B.tap('#mF'); await B.wait_for_timeout(300); await B.fill('#codein',rc); await B.tap('[data-n=join]'); await B.wait_for_timeout(5000)
        r=await B.evaluate('()=>{const d=__dbg;return {game:d.game,wc:d.wc.join(""),g:d.RUL.g,sp:d.RUL.sp,top:d.getBlock(20,30,20),snow:d.B.SNOWG,on:d.Net.on}}')
        ok('visitor_gets_card_rules',r['on'] and r['game']=='card' and r['wc']=='10112120' and r['g']==9 and r['sp']>1.5 and r['top']==r['snow'],r)
        await B.tap('#menub'); await B.wait_for_timeout(200); await B.tap('#mCard'); await B.wait_for_timeout(300)
        ok('visitor_cannot_swap_cards',await B.evaluate('()=>__dbg.game==="card"&&__dbg.Net.on&&document.getElementById("ptitle").textContent.indexOf("World Card")<0'))
        await B.evaluate('()=>{document.getElementById("start").style.display="none"}')
        await B.tap('#frb'); await B.wait_for_timeout(250); await B.tap('[data-n=room]'); await B.wait_for_timeout(300); await B.tap('[data-n=leave]'); await B.wait_for_timeout(1200)
        r=await B.evaluate('()=>{const d=__dbg;return {game:d.game,g:d.RUL.g,sp:d.RUL.sp,on:d.Net.on}}')
        ok('visitor_gets_own_rules_back',r['game']=='classic' and r['g']==24 and r['sp']==1 and not r['on'],r)
        ok('room_no_errors',not eA and not eB,[eA,eB])
        await b.close()
    bad=[n for n,c in res if not c]
    print(len(res)-len(bad),'of',len(res),'pass',bad)
asyncio.run(main())
