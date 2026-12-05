// The KINDS lane's browser pictures (the "Dogs" green or the chooser), one run each, under two minutes.
// Serve the build first (OUTSIDE the lock): BB_SCRATCH=/tmp/biscuit-scratch-kinds BB_PORT=8965 tools/serve.sh start
// Usage: BB_PORT=8965 BB_SCRATCH=/tmp/biscuit-scratch-kinds flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/kinds-shots.mjs green|choose|player [w x h] [kind]
// (the build's start scene is res://kinds/boot.tscn: ?kscene=, ?kind=, ?catchup=)
import { launch, open, q, frames } from './harness.mjs';
import fs from 'fs';
const what = process.argv[2] || 'green';
const [W, H] = (process.argv[3] || '844x390').split('x').map(Number);
const KIND = process.argv[4] || '';
const QUERY = { walls: 'kscene=choose&kclear=1', green3: 'kscene=dogs&catchup=12', hall: 'kscene=choose&kclear=1', hallup: 'kscene=choose&kclear=1', six: 'kscene=dogs&catchup=12', green: 'kscene=dogs&catchup=1' + (KIND ? '&kind=' + KIND : ''), choose: 'kscene=choose&kclear=1', player: 'kscene=dogs&catchup=12&kind=' + (KIND || 'tiny_fluffy') }[what];
const OUT = (process.env.BB_SCRATCH || '/tmp/biscuit-scratch-kinds') + '/shots';
fs.mkdirSync(OUT, { recursive: true });
const t0 = Date.now();
const browser = await launch();
const log = {};
try {
  const { page, logs, firstFrameMs } = await open(browser, { width: W, height: H, touch: true }, QUERY);
  await page.waitForFunction('window.bbQuery && window.bbQuery("state", null) && window.bbQuery("state", null).place', { timeout: 60000, polling: 500 });
  log.first_frame_ms = Math.round(firstFrameMs);
  const shot = async (name) => { await page.screenshot({ path: `${OUT}/${what}-${name}.png` }); console.log('shot', name, ((Date.now() - t0) / 1000).toFixed(0) + ' s'); };
  if (what === 'green') {
    await frames(page, 3);
    await shot('first');
    log.perf_first = await q(page, 'perf');
    // the busiest views: looking along the ring with several patches ahead
    for (const a of [20, 200]) {
      await q(page, 'dogs_at', { a, off: 0 });
      await frames(page, 3);
      log['perf_' + a] = await q(page, 'perf');
      await shot('view' + a);
    }
    // greetings: a bold one (a play bow and a run), a tiny one (yaps, hides), an old one (thumps its tail)
    const st = await q(page, 'state');
    const kinds = st.town.map(t => t.kind);
    for (const k of ['spotted', 'tiny_fluffy', 'great_shaggy']) {
      const i = kinds.indexOf(k);
      const n = kinds.length;
      const deg = (360 * (i + 0.5) / n) - 9;
      await q(page, 'dogs_at', { a: deg, off: (i % 2 === 0 ? 1 : -1) * 0.8 });
      await frames(page, 4);
      log['hello_' + k] = await q(page, 'dogs_hello');
      await frames(page, k === 'spotted' ? 14 : 18);
      await shot('hello-' + k);
      log['after_' + k] = (await q(page, 'state')).town.find(t => t.kind === k);
      if (Date.now() - t0 > 140000) break;
    }
  } else if (what === 'six') {
    // the cost of six cheap dogs of six kinds in one view with her (the same view, without them, first)
    await q(page, 'dogs_at', { a: 100, off: 0 });
    await q(page, 'dogs_view', 'none');
    await frames(page, 3);
    log.perf_none = await q(page, 'perf');
    await shot('none');
    log.view_six = await q(page, 'dogs_view', 'six');
    await frames(page, 3);
    log.perf_six = await q(page, 'perf');
    await shot('six');
    log.cost_of_six = { draw_calls: log.perf_six.draw_calls - log.perf_none.draw_calls, triangles: log.perf_six.primitives - log.perf_none.primitives };
    // every kind from behind at 8 m, in the game's light (the row is put on the open side of the ring)
    await q(page, 'dogs_at', { a: 90, off: -4.0 });
    log.view_behind = await q(page, 'dogs_view', 'behind');
    await frames(page, 3);
    log.perf_behind = await q(page, 'perf');
    await shot('behind8m');
    // the old one's hello: it lies and thumps its tail (greeted by name, beside her)
    await q(page, 'dogs_view', 'all');
    const st2 = await q(page, 'state');
    const ks = st2.town.map(t => t.kind);
    const gi = ks.indexOf('great_shaggy');
    await q(page, 'dogs_at', { a: (360 * (gi + 0.5) / ks.length) - 9, off: (gi % 2 === 0 ? 1 : -1) * 0.8 });
    await frames(page, 4);
    log.hello_old = await q(page, 'dogs_hello', 'great_shaggy');
    await frames(page, 18);
    await shot('hello-old');
    log.after_old = (await q(page, 'state')).town.find(t => t.kind === 'great_shaggy');
  } else if (what === 'hall' || what === 'hallup') {
    // brief 133: the chooser's cost with three dogs in view, pictures, and the outline measure
    const go = async (k) => {
      const st = await q(page, 'state');
      await q(page, 'choose_step', st.kinds.indexOf(k) - st.index);
      await frames(page, 7);
    };
    await frames(page, 7);
    log.perf = { painted: await q(page, 'perf') };
    await shot('painted');
    const want = what === 'hall' ? ['sausage', 'poodle', 'pug', 'tiny_fluffy'] : ['great_shaggy', 'pug'];
    for (const k of want) {
      await go(k);
      log.perf[k] = await q(page, 'perf');
      await shot(k);
    }
    if (what === 'hall' && process.env.KINDS_OUTLINE !== '0') {
      const only = (process.env.KINDS_OUTLINE_ONLY || '').split(',').filter(Boolean);
      await q(page, 'outline_start', only);
      let r = null;
      while (Date.now() - t0 < 175000) {
        await new Promise(res => setTimeout(res, 1500));
        r = await q(page, 'outline_result');
        if (r && r.running === false) break;
      }
      log.outline = r;
    }
    log.state = await q(page, 'state');
  } else if (what === 'walls') {
    // brief 133: every kind against each of the three walls (no pictures)
    await frames(page, 4);
    await q(page, 'outline_start', { walls: true, only: (process.env.KINDS_OUTLINE_ONLY || '').split(',').filter(Boolean) });
    let r = null;
    while (Date.now() - t0 < 185000) {
      await new Promise(res => setTimeout(res, 2000));
      r = await q(page, 'outline_result');
      if (r && r.running === false) break;
    }
    log.walls = r;
  } else if (what === 'green3') {
    // brief 133: the green at second one (catchup 12: 12 physics steps a drawn frame), the tiny one's hello,
    // the worst angle on purpose (the old great shaggy lying down, greeted)
    await frames(page, 3);
    // the first frames on this box take seconds each: the welcome again (the same code), then two frames
    if (process.env.KINDS_REWELCOME === '1') { log.rewelcome = await q(page, 'dogs_welcome'); await frames(page, Number(process.env.KINDS_REWELCOME_FRAMES || 2)); } else { await frames(page, 2); }
    log.perf_first = await q(page, 'perf');
    log.state_first = await q(page, 'state');
    await shot('first');
    const st = await q(page, 'state');
    const kinds = st.town.map(t => t.kind);
    for (const [k, nm] of [['tiny_fluffy', 'hello-tiny'], ['great_shaggy', 'worst']]) {
      const i = kinds.indexOf(k);
      const n = kinds.length;
      await q(page, 'dogs_at', { a: (360 * (i + 0.5) / n) - 9, off: (i % 2 === 0 ? 1 : -1) * 0.8 });
      await frames(page, 4);
      log['hello_' + k] = await q(page, 'dogs_hello', k);
      await frames(page, k === 'tiny_fluffy' ? 10 : 16);
      log['perf_' + nm] = await q(page, 'perf');
      await shot(nm);
      log['after_' + k] = (await q(page, 'state')).town.find(t => t.kind === k);
      if (Date.now() - t0 > 150000) break;
    }
  } else if (what === 'player') {
    await q(page, 'dogs_at', { a: 30, off: 0 });
    await frames(page, 4);
    await shot('chase-' + (KIND || 'tiny_fluffy'));
    log.state = await q(page, 'state');
    log.perf = await q(page, 'perf');
    log.dog_screen = await q(page, 'dog_screen');
  } else {
    await frames(page, 6);
    await shot('first');
    log.perf = await q(page, 'perf');
    log.state = await q(page, 'state');
    for (const [n, name] of [[2, 'sausage'], [7, 'pug'], [4, 'great']]) {
      await q(page, 'choose_step', n);
      await frames(page, 6);
      await shot('step-' + name);
    }
    log.state_end = await q(page, 'state');
  }
  log.errors = logs.filter(l => /error/i.test(l)).slice(0, 10);
} catch (e) {
  log.fail = String(e).slice(0, 500);
} finally {
  await browser.close();
}
fs.writeFileSync(`${OUT}/${what}-log.json`, JSON.stringify(log, null, 1));
console.log(JSON.stringify(log).slice(0, 1500));
