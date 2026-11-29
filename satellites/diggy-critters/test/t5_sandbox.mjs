// run the game inside a sandboxed iframe (allow-scripts only: localStorage throws) and make sure it still plays (port of tests/t5_sandbox.py)
import { browser, newpage, S, GAME_DIR, eq, suite } from './common.mjs';
import { readFileSync } from 'fs';
const { ok, end } = suite('t5_sandbox');
const HTML = readFileSync(GAME_DIR + '/index.html', 'utf8');
const b = await browser(); const [ctx, pg, errs] = await newpage(b);
await pg.set_content('<html><body style="margin:0"><iframe id="f" sandbox="allow-scripts" style="border:0;width:390px;height:780px"></iframe></body></html>');
await pg.evaluate('(h)=>{document.getElementById("f").srcdoc=h}', HTML);
await pg.wait_for_timeout(1500);
const fr = pg.frames.filter(f => f !== pg)[0];
await fr.tap('#mS'); await pg.wait_for_timeout(1000);
const r = await fr.evaluate('()=>{const d=__dbg;d.inv[d.B.WOOD]=1;d.craft(0);d.saveNow();return [d.mode,d.inv[d.B.PLANK],d.paused]}');
await fr.tap('#goalb'); await pg.wait_for_timeout(300);
const pn = await fr.evaluate('()=>__dbg.panel');
await pg.screenshot({ path: S + 'g1_sandbox.png' });
ok('sandbox_iframe', eq(r, [1, 4, false]) && pn === 'goals' && !errs.length, [r, pn, errs]);
end(); await b.close();
