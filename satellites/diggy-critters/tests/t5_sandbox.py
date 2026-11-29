# run the game inside a sandboxed iframe (allow-scripts only: localStorage throws) and make sure it still plays
import asyncio,sys,json,pathlib
import os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots')+os.sep;os.makedirs(S,exist_ok=True)
HTML=pathlib.Path(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','index.html')).read_text()
async def main():
    async with async_playwright() as p:
        b=await browser(p); ctx,pg,errs=await newpage(b)
        await pg.set_content('<html><body style="margin:0"><iframe id="f" sandbox="allow-scripts" style="border:0;width:390px;height:780px"></iframe></body></html>')
        await pg.evaluate('(h)=>{document.getElementById("f").srcdoc=h}', HTML)
        await pg.wait_for_timeout(1500)
        fr=[f for f in pg.frames if f!=pg.main_frame][0]
        await fr.tap('#mS'); await pg.wait_for_timeout(1000)
        r=await fr.evaluate('()=>{const d=__dbg;d.inv[d.B.WOOD]=1;d.craft(0);d.saveNow();return [d.mode,d.inv[d.B.PLANK],d.paused]}')
        await fr.tap('#goalb'); await pg.wait_for_timeout(300)
        pn=await fr.evaluate('()=>__dbg.panel')
        await pg.screenshot(path=S+'g1_sandbox.png')
        ok = r==[1,4,False] and pn=='goals' and not errs
        print('PASS' if ok else 'FAIL','sandbox_iframe',r,pn,errs)
        await b.close()
asyncio.run(main())
