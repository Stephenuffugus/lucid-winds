import asyncio, json, os, pathlib
from playwright.async_api import async_playwright
# the game file next to this folder; override with DIGGY_URL
URL=os.environ.get('DIGGY_URL') or pathlib.Path(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','index.html')).resolve().as_uri()
CHROME=os.environ.get('CHROME','/usr/bin/google-chrome')
ARGS=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
async def browser(p):
    # use system Chrome if present, else Playwright's bundled Chromium (python -m playwright install chromium)
    if os.path.exists(CHROME):
        return await p.chromium.launch(executable_path=CHROME, args=ARGS)
    return await p.chromium.launch(args=ARGS)
async def newpage(b, w=390, h=780, ctx=None):
    if ctx is None:
        ctx = await b.new_context(viewport={'width':w,'height':h}, has_touch=True, is_mobile=True)
    pg = await ctx.new_page()
    errs=[]
    pg.on('pageerror', lambda e: errs.append('PAGEERROR '+str(e)))
    pg.on('console', lambda m: errs.append('CONSOLE '+m.text) if m.type=='error' else (print('LOG',m.text) if m.type=='log' else None))
    return ctx, pg, errs
