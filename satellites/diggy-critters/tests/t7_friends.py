# play with friends: rooms over the three transports (local tabs, mock Claude room, mock Firebase REST)
import asyncio,sys,json,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import mock_firebase
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots')+os.sep;os.makedirs(S,exist_ok=True)
results={}
def ok(name,cond,info=''):
    results[name]=bool(cond); print(('PASS ' if cond else 'FAIL ')+name,str(info)[:700])
# a stand-in for the Claude artifact "room" capability, following its documented contract (4 KiB limits, presence merge, sameTab echo)
FAKE_CLAUDE='''(()=>{
  const stats={emits:0,maxEmit:0,maxPres:0,rejected:0};window.__fake=stats;
  const bytes=o=>new TextEncoder().encode(JSON.stringify(o)).length;
  function mkRoom(name){
    const bc=new BroadcastChannel('fakeclaude-'+name),peer=Math.random().toString(36).slice(2,18),peers=new Map(),tl={},pl=[];let mine={},open=true;
    const P=(id,pr,same)=>Object.freeze({peer:id,by:null,isMe:same,sameTab:same,kind:'viewer',guest:false,presence:pr,updatedAt:Date.now()});
    peers.set(peer,P(peer,Object.freeze({}),true));
    const fire=(j,u,l)=>{const snap=Object.freeze([...peers.values()]);for(const f of pl.slice())f({peers:snap,joined:j,updated:u,left:l})};
    bc.onmessage=e=>{const m=e.data;if(!open||!m)return;
      if(m.k==='emit'){for(const f of (tl[m.topic]||[]).slice())f({topic:m.topic,data:m.data,peer:m.peer,by:null,isMe:false,sameTab:false,kind:'viewer',guest:false})}
      else if(m.k==='pres'||m.k==='join'){const had=peers.has(m.peer),p=P(m.peer,Object.freeze(m.presence),false);peers.set(m.peer,p);fire(had?[]:[p],had?[p]:[],[]);if(m.k==='join')bc.postMessage({k:'pres',peer,presence:mine})}
      else if(m.k==='left'){const p=peers.get(m.peer);if(p){peers.delete(m.peer);fire([],[],[p])}}};
    bc.postMessage({k:'join',peer,presence:mine});
    return{name,connected:()=>open,onConnection(f){Promise.resolve().then(()=>f(true));return()=>{}},
      emit(topic,data){if(!/^[a-z][a-z0-9_.-]{0,47}$/.test(topic)||bytes(data)>4096){stats.rejected++;return Promise.reject({code:'invalid_argument',message:'limit'})}
        stats.emits++;stats.maxEmit=Math.max(stats.maxEmit,bytes(data));bc.postMessage({k:'emit',topic,data,peer});
        Promise.resolve().then(()=>{for(const f of (tl[topic]||[]).slice())f({topic,data,peer,by:null,isMe:true,sameTab:true,kind:'viewer',guest:false})});return Promise.resolve()},
      on(topic,f){(tl[topic]=tl[topic]||[]).push(f);return()=>{tl[topic]=tl[topic].filter(g=>g!==f)}},
      presence(patch){const n=Object.assign({},mine);for(const k in patch){if(patch[k]===null)delete n[k];else n[k]=patch[k]}
        if(bytes(n)>4096){stats.rejected++;return Promise.reject({code:'invalid_argument',message:'limit'})}
        stats.maxPres=Math.max(stats.maxPres,bytes(n));mine=n;const p=P(peer,Object.freeze(Object.assign({},n)),true);peers.set(peer,p);bc.postMessage({k:'pres',peer,presence:n});fire([],[p],[]);return Promise.resolve()},
      peers:()=>Object.freeze([...peers.values()]),
      onPeers(f){pl.push(f);Promise.resolve().then(()=>f({peers:Object.freeze([...peers.values()]),joined:[...peers.values()],updated:[],left:[]}));return()=>{const i=pl.indexOf(f);if(i>=0)pl.splice(i,1)}},
      leave(){if(open){open=false;bc.postMessage({k:'left',peer});bc.close()}return Promise.resolve()}};
  }
  const rooms={},lobby={join:n=>/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(n)?Promise.resolve(rooms[n]||(rooms[n]=mkRoom(n))):Promise.reject({code:'invalid_argument'})};
  window.claude={use:n=>new Promise(r=>setTimeout(()=>r(n==='room'?lobby:null),30))};
})()'''
async def open_friends(pg):
    if await pg.evaluate('()=>!!__dbg.panel'): await pg.tap('#pclose'); await pg.wait_for_timeout(200)
    if await pg.evaluate('()=>document.getElementById("start").style.display==="none"'): await pg.tap('#menub'); await pg.wait_for_timeout(250)
    await pg.tap('#mF'); await pg.wait_for_timeout(350)
async def host(pg):
    await open_friends(pg); await pg.tap('[data-n=host]'); await pg.wait_for_timeout(700)
    return await pg.evaluate('()=>__dbg.Net.code')
async def join(pg,code,wait=5000):
    await open_friends(pg); await pg.fill('#codein',code); await pg.tap('[data-n=join]'); await pg.wait_for_timeout(wait)
async def pair(A,B,tag,fresh=True):
    """host on A, join on B, then the checks that must hold on every transport"""
    await A.evaluate('''()=>{const d=__dbg,B=d.B;d.setMode(0);const x=Math.floor(d.P.x),z=Math.floor(d.P.z),y=Math.floor(d.P.y);window.base=[x,y,z];
      for(let i=0;i<40;i++)d.setBlock(x+3+(i%8),y+8+Math.floor(i/8),z+3,B.RED);d.saveNow()}''')
    if fresh: await B.evaluate('()=>__dbg.newWorld()'); await B.wait_for_timeout(300)
    seeds=[await A.evaluate('()=>__dbg.seed'),await B.evaluate('()=>__dbg.seed')]
    code=await host(A)
    a=await A.evaluate('()=>{const n=__dbg.Net;return {on:n.on,host:n.host,code:n.code,kind:n.tr&&n.tr.kind,frb:getComputedStyle(document.getElementById("frb")).display,panel:document.getElementById("pbody").innerText}}')
    ok(tag+'host_opens_room',a['on'] and a['host'] and len(code)==5 and code.isalpha() and a['frb']!='none' and code in a['panel'],a)
    await A.screenshot(path=S+'n_'+tag+'host_panel.png')
    await A.tap('#pclose'); await A.wait_for_timeout(300)
    await join(B,code.lower())
    b=await B.evaluate('()=>{const d=__dbg,n=d.Net;return {on:n.on,guest:d.netGuest,game:d.game,seed:d.seed,mode:d.mode,pl:n.pl.size,paused:d.paused,start:document.getElementById("start").style.display,err:n.err,busy:n.busy}}')
    ok(tag+'guest_joins',b['on'] and b['guest'] and b['game']=='classic' and b['seed']==seeds[0] and b['seed']!=seeds[1] and b['mode']==0 and not b['paused'] and b['start']=='none',b)
    w=await A.evaluate('()=>{const d=__dbg,[x,y,z]=base;const o=[];for(let i=0;i<40;i++)o.push(d.getBlock(x+3+(i%8),y+8+Math.floor(i/8),z+3));return [base,o.join("")]}')
    wb=await B.evaluate('([x,y,z])=>{const d=__dbg;const o=[];for(let i=0;i<40;i++)o.push(d.getBlock(x+3+(i%8),y+8+Math.floor(i/8),z+3));return [o.join(""),d.diffN]}',w[0])
    ok(tag+'guest_gets_world_edits',w[1]==wb[0] and '15' in w[1] and wb[1]>=40,[w[1][:20],wb])
    await A.wait_for_timeout(800)
    pa=await A.evaluate('()=>{const d=__dbg;return {n:d.Net.pl.size,them:[...d.Net.pl.values()].map(p=>[+p.tx.toFixed(1),+p.ty.toFixed(1),+p.tz.toFixed(1),p.host,d.nickName(p.nick)]),me:[d.P.x,d.P.y,d.P.z]}}')
    pb=await B.evaluate('()=>{const d=__dbg;return {n:d.Net.pl.size,them:[...d.Net.pl.values()].map(p=>[+p.tx.toFixed(1),+p.ty.toFixed(1),+p.tz.toFixed(1),p.host,d.nickName(p.nick)]),me:[d.P.x,d.P.y,d.P.z]}}')
    near=lambda t,m:abs(t[0]-m[0])<.3 and abs(t[1]-m[1])<.6 and abs(t[2]-m[2])<.3
    ok(tag+'players_see_each_other',pa['n']==1 and pb['n']==1 and near(pa['them'][0],pb['me']) and near(pb['them'][0],pa['me']) and pb['them'][0][3] and not pa['them'][0][3],[pa,pb])
    # A moves, B sees the move
    await A.evaluate('()=>{const d=__dbg;d.P.fly=true;d.P.x+=2;d.P.y+=3}'); await B.wait_for_timeout(900)
    pb2=await B.evaluate('()=>[...__dbg.Net.pl.values()].map(p=>[p.tx,p.ty,p.tz])'); pa2=await A.evaluate('()=>[__dbg.P.x,__dbg.P.y,__dbg.P.z]')
    ok(tag+'movement_syncs',near(pb2[0],pa2),[pb2,pa2])
    # block edits both ways, and a Boom Block
    await A.evaluate('()=>{const d=__dbg,[x,y,z]=base;d.setBlock(x+1,y+12,z,d.B.CRYSTAL);d.setBlock(x+2,y+12,z,d.B.LAMP)}')
    await B.evaluate('([x,y,z])=>{const d=__dbg;d.setBlock(x-1,y+12,z,d.B.CRYSP)}',w[0]); await A.wait_for_timeout(1100)
    ea=await A.evaluate('()=>{const d=__dbg,[x,y,z]=base;return [d.getBlock(x+1,y+12,z),d.getBlock(x+2,y+12,z),d.getBlock(x-1,y+12,z)]}')
    eb=await B.evaluate('([x,y,z])=>{const d=__dbg;return [d.getBlock(x+1,y+12,z),d.getBlock(x+2,y+12,z),d.getBlock(x-1,y+12,z)]}',w[0])
    ok(tag+'edits_sync_both_ways',ea==eb and 0 not in ea,[ea,eb])
    await B.evaluate('''([x,y,z])=>{const d=__dbg,B=d.B;d.P.fly=true;d.setBlock(x+5,y+9,z+2,B.BOOM);d.P.x=x+5.5;d.P.y=y+9.2;d.P.z=z-.5;d.P.yaw=Math.PI;d.P.pitch=-.35;d.setSel(0)}''',w[0])
    await B.wait_for_timeout(250); await B.evaluate('()=>__dbg.act(false)'); await A.wait_for_timeout(1200)
    ba=await A.evaluate('()=>{const d=__dbg,[x,y,z]=base;let n=0;for(let i=0;i<40;i++)if(d.getBlock(x+3+(i%8),y+8+Math.floor(i/8),z+3)===15)n++;return [n,d.getBlock(x+5,y+9,z+2)]}')
    bb=await B.evaluate('([x,y,z])=>{const d=__dbg;let n=0;for(let i=0;i<40;i++)if(d.getBlock(x+3+(i%8),y+8+Math.floor(i/8),z+3)===15)n++;return [n,d.getBlock(x+5,y+9,z+2)]}',w[0])
    ok(tag+'boom_syncs',ba==bb and ba[0]<40 and ba[1]==0,[ba,bb])
    # emote
    await B.tap('#frb'); await B.wait_for_timeout(300); await B.screenshot(path=S+'n_'+tag+'emotes.png'); await B.tap('[data-e="0"]'); await A.wait_for_timeout(700)
    t=await A.evaluate('()=>({toast:document.getElementById("toast").textContent,tags:[...document.querySelectorAll(".tag")].map(e=>e.textContent),em:[...__dbg.Net.pl.values()][0].em})')
    ok(tag+'emote_arrives',('Hi!' in t['toast']) and t['em']==0,t)
    # animals: the visitor sees the owner's animals as puppets
    await A.evaluate('()=>{const d=__dbg;const a=d.animals.find(a=>!a.hostile&&!a.sp.swim&&!a.sp.flyer);window.an=a;d.P.x=a.x+2;d.P.z=a.z+2;d.P.y=a.y+3}')
    await B.evaluate('()=>{}'); await A.wait_for_timeout(300)
    apos=await A.evaluate('()=>[an.id,an.sp.n,an.x,an.y,an.z]')
    await B.evaluate('([id,n,x,y,z])=>{const d=__dbg;d.P.x=x+1.5;d.P.z=z-2;d.P.y=y+3}',apos); await B.wait_for_timeout(1800)
    an=await B.evaluate('([id])=>{const d=__dbg;const a=d.animals.find(q=>q.id===id);return {n:d.animals.length,pup:d.animals.every(a=>a.puppet),a:a&&[a.sp.n,a.x,a.y,a.z]}}',apos)
    apos2=await A.evaluate('()=>[an.id,an.sp.n,an.x,an.y,an.z]')
    ok(tag+'animals_are_shared',an['n']>=1 and an['pup'] and an['a'] and an['a'][0]==apos2[1] and abs(an['a'][1]-apos2[2])<2.5 and abs(an['a'][3]-apos2[4])<2.5,[an,apos2])
    # the two views side by side
    await A.evaluate('()=>{const d=__dbg,[x,y,z]=base;d.P.fly=true;d.P.x=x+.5;d.P.y=y+9;d.P.z=z+.5;d.P.yaw=0;d.P.pitch=-.1}')
    await B.evaluate('([x,y,z])=>{const d=__dbg;d.P.fly=true;d.P.x=x+.5;d.P.y=y+9;d.P.z=z-4.5;d.P.yaw=Math.PI;d.P.pitch=-.05}',w[0]); await A.wait_for_timeout(1300)
    await A.screenshot(path=S+'n_'+tag+'A_sees_B.png'); await B.screenshot(path=S+'n_'+tag+'B_sees_A.png')
    tg=await A.evaluate('()=>[...document.querySelectorAll(".tag")].filter(e=>e.style.display!=="none").map(e=>e.textContent)')
    ok(tag+'name_tag_shown',len(tg)==1 and len(tg[0])>3,tg)
    return code,w[0],seeds

async def main():
    srv=mock_firebase.start(8765)
    async with async_playwright() as p:
        b=await browser(p)
        # ---------- 1. local transport: two tabs of one browser ----------
        ctx,A,errsA=await newpage(b); _,B,errsB=await newpage(b,ctx=ctx)
        await A.goto(URL); await B.goto(URL); await A.wait_for_timeout(1400)
        note=await A.evaluate('()=>{document.getElementById("mF").click();return new Promise(r=>setTimeout(()=>r(document.getElementById("pbody").innerText),300))}')
        ok('local_note_is_honest','not switched on' in note and 'two tabs' in note,note[-220:])
        await A.screenshot(path=S+'n_friends_panel.png'); await A.tap('#pclose'); await A.tap('#menub'); await A.wait_for_timeout(200)
        code,base,seeds=await pair(A,B,'local_')
        # bad codes and wrong rooms
        _,C,errsC=await newpage(b,ctx=ctx); await C.goto(URL); await C.wait_for_timeout(1200)
        await open_friends(C); await C.fill('#codein','AB'); await C.tap('[data-n=join]'); await C.wait_for_timeout(300)
        e=await C.evaluate('()=>__dbg.Net.err'); ok('short_code_rejected','5 letters' in e,e)
        await C.fill('#codein','QQQQQ'); await C.tap('[data-n=join]'); await C.wait_for_timeout(13500)
        e=await C.evaluate('()=>({err:__dbg.Net.err,on:__dbg.Net.on,j:__dbg.Net.joining,g:__dbg.netGuest})'); ok('unknown_room_times_out','No room found' in e['err'] and not e['on'] and not e['j'] and not e['g'],e)
        await C.close()
        # guest leaves by the button, comes back to their own world
        await B.tap('#frb'); await B.wait_for_timeout(250); await B.tap('[data-n=room]'); await B.wait_for_timeout(300); await B.screenshot(path=S+'n_room_panel_guest.png')
        await B.tap('[data-n=leave]'); await B.wait_for_timeout(1200)
        r=await B.evaluate('()=>{const d=__dbg;return {on:d.Net.on,guest:d.netGuest,seed:d.seed,game:d.game,an:d.animals.length,pup:d.animals.some(a=>a.puppet)}}')
        ok('guest_leaves_room',not r['on'] and not r['guest'] and r['an']>10 and not r['pup'],r)  # (these two tabs share one storage, so 'own world' is checked in part 3)
        await A.wait_for_timeout(600); r=await A.evaluate('()=>({n:__dbg.Net.pl.size,on:__dbg.Net.on,t:document.getElementById("toast").textContent})'); ok('host_sees_guest_leave',r['n']==0 and r['on'] and 'left' in r['t'],r)
        # host switching worlds is blocked while the room is open; host closes room
        await A.tap('#menub'); await A.wait_for_timeout(200); await A.tap('#mSky'); await A.wait_for_timeout(500)
        r=await A.evaluate('()=>__dbg.game'); ok('host_cannot_switch_world_in_room',r=='classic',r)
        await join(B,code); r=await B.evaluate('()=>__dbg.netGuest'); ok('guest_can_rejoin',r,r)
        await A.evaluate('()=>__dbg.netLeave()'); await B.wait_for_timeout(1500)
        r=await B.evaluate('()=>{const d=__dbg;return {guest:d.netGuest,on:d.Net.on,seed:d.seed,t:document.getElementById("toast").textContent}}')
        ok('room_closing_sends_guests_home',not r['guest'] and not r['on'] and 'own world' in r['t'],r)
        ok('local_no_errors',not errsA and not errsB,errsA+errsB)
        await ctx.close()

        # ---------- 2. Claude room capability (mocked to its documented contract) ----------
        ctx=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); await ctx.add_init_script(FAKE_CLAUDE)
        _,A,errsA=await newpage(b,ctx=ctx); _,B,errsB=await newpage(b,ctx=ctx)
        await A.goto(URL); await B.goto(URL); await A.wait_for_timeout(1500)
        await A.evaluate('()=>{const d=__dbg,B=d.B;d.setMode(0);for(let i=0;i<3000;i++)d.setBlock(20+(i%50),50+Math.floor(i/2500),20+Math.floor(i/50)%50,B.LAMP)}')
        note=await A.evaluate('()=>{document.getElementById("mF").click();return new Promise(r=>setTimeout(()=>r(document.getElementById("pbody").innerText),300))}')
        ok('claude_note_online','Online rooms are ready' in note,note[-80:]); await A.tap('#pclose'); await A.tap('#menub'); await A.wait_for_timeout(200)
        code,base,seeds=await pair(A,B,'claude_')
        k=await A.evaluate('()=>__dbg.Net.tr.kind'); f=await A.evaluate('()=>__fake'); fb=await B.evaluate('()=>__fake')
        ok('claude_transport_used',k=='claude',k)
        ok('claude_within_4KiB',f['rejected']==0 and fb['rejected']==0 and 2000<f['maxEmit']<=4096 and f['maxPres']<=4096 and f['emits']>=8,[f,fb])
        big=await B.evaluate('()=>{const d=__dbg;let n=0;for(let i=0;i<3000;i++)if(d.getBlock(20+(i%50),50+Math.floor(i/2500),20+Math.floor(i/50)%50)===d.B.LAMP)n++;return n}')
        ok('claude_big_world_arrives',big==3000,big)
        ok('claude_no_errors',not errsA and not errsB,errsA+errsB)
        await ctx.close()

        # ---------- 3. Firebase REST transport (against the mock server), two separate browsers' worth of storage ----------
        INIT="window.DIGGY_FIREBASE={databaseURL:'http://127.0.0.1:8765'}"
        cA=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); await cA.add_init_script(INIT)
        cB=await b.new_context(viewport={'width':780,'height':390},has_touch=True,is_mobile=True); await cB.add_init_script(INIT)
        _,A,errsA=await newpage(b,ctx=cA); _,B,errsB=await newpage(b,ctx=cB)
        await A.goto(URL); await B.goto(URL); await A.wait_for_timeout(1500)
        # the visitor has things of their own that must survive the visit
        await B.evaluate('()=>{const d=__dbg;d.newWorld();d.gems=77;d.setBlock(5,60,5,d.B.GOLD);d.saveNow()}')
        mine=await B.evaluate('()=>localStorage.getItem("diggy3")')
        code,base,seeds=await pair(A,B,'fire_',fresh=False)
        k=await A.evaluate('()=>__dbg.Net.tr.kind'); ok('fire_transport_used',k=='fire',k)
        tree=mock_firebase.DBI.tree.get('diggy',{}).get(code,{})
        ok('fire_database_layout',set(tree.keys())<= {'m','s'} and any(k.endswith('_p') for k in tree.get('s',{})) and any(k.endswith('_h') for k in tree.get('s',{})),[list(tree.keys()),list(tree.get('s',{}).keys())])
        await B.wait_for_timeout(1200)
        after=await B.evaluate('()=>localStorage.getItem("diggy3")')
        strip=lambda t:{k:v for k,v in json.loads(t).items() if k not in('at','P','ptime')}
        ok('visitor_save_untouched',strip(mine)==strip(after) and json.loads(after)['gems']==77 and len(json.loads(after)['diffs'])==1,[len(mine),len(after)])
        gb=await B.evaluate('()=>[__dbg.gems,__dbg.getBlock(5,60,5)]'); ok('visitor_starts_fresh_in_room',gb[0]<20 and gb[1]==0,gb)
        # the owner's world keeps what the visitor built, after the room closes and the page reloads
        await B.evaluate('([x,y,z])=>{__dbg.setBlock(x,y+14,z,__dbg.B.GEM)}',base); await A.wait_for_timeout(1500)
        await A.screenshot(path=S+'n_fire_landscape_guest.png') if False else None
        await B.screenshot(path=S+'n_fire_landscape_guest.png')
        # a third and more players: room is capped at 6
        await A.evaluate('()=>{const n=__dbg.Net;for(let i=0;i<4;i++)n.pl.set("fake"+i,{x:0,y:0,z:0,tx:0,ty:0,tz:0,yaw:0,tyaw:0,nick:[i,i],em:-1,emT:0,ph:0,last:performance.now()+60000})}')
        cC=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True); await cC.add_init_script(INIT)
        _,C,errsC=await newpage(b,ctx=cC); await C.goto(URL); await C.wait_for_timeout(1200); await join(C,code,3000)
        e=await C.evaluate('()=>({err:__dbg.Net.err,on:__dbg.Net.on})'); ok('room_full_at_six','full' in e['err'] and not e['on'],e); await cC.close()
        await A.evaluate('()=>{for(let i=0;i<4;i++)__dbg.Net.pl.delete("fake"+i)}')
        # owner's tab vanishes without saying goodbye: the visitor goes home by themselves
        await A.evaluate('()=>__dbg.saveNow()'); sa=await A.evaluate('([x,y,z])=>{const o=JSON.parse(localStorage.getItem("diggy3"));return o.diffs[(( (y+14)*__dbg.D+z)*__dbg.W+x)]}',base)
        ok('owner_world_keeps_visitor_blocks',sa==9,sa)
        await A.evaluate('()=>{const t=__dbg.Net.tr;t.send=()=>{};t.state=()=>{};t.close=()=>{}}'); await B.wait_for_timeout(11500)
        r=await B.evaluate('()=>{const d=__dbg;return {guest:d.netGuest,on:d.Net.on,gems:d.gems,blk:d.getBlock(5,60,5),t:document.getElementById("toast").textContent}}')
        ok('owner_vanishes_visitor_goes_home',not r['guest'] and not r['on'] and r['gems']==77 and r['blk']==8 and 'owner left' in r['t'],r)
        ok('fire_no_errors',not errsB and not errsA,errsB+errsA)
        await cA.close()
        await cB.close()
        print(json.dumps(results)); await b.close()
asyncio.run(main())
