// Part 6 + the request log: served over http (port 8946), the game (1) makes no request outside its own folder during a full play script,
// opening Friends and starting a room included, and (2) reloads with the network cut off once the service worker has it.
import { browser, newpage, suite, eq, GAME_DIR } from './common.mjs';
import { resolve } from 'path';
import { spawn } from 'child_process';
const { ok, end } = suite('offline_requests');
const PORT = 8946, BASE = 'http://127.0.0.1:' + PORT + '/satellites/diggy-critters/';
const srv = spawn('python3', ['-I', '-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', process.env.DIGGY_ROOT || resolve(GAME_DIR, '../..')], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 1200));
try {
  const b = await browser(); const [ctx, pg, errs] = await newpage(b, 390, 844);
  const reqs = []; pg.p.on('request', r => reqs.push([r.resourceType(), r.url().slice(0, 120)]));
  const ws = []; const cdp = await pg.p.createCDPSession(); await cdp.send('Network.enable'); cdp.on('Network.webSocketCreated', e => ws.push(e.url)); cdp.on('Network.eventSourceMessageReceived', e => ws.push('es'));
  await pg.goto(BASE); await pg.wait_for_timeout(1500);
  // a full play script: every way to play, the Make hub, a pet, a ride, a Boom, the Friends panel and a room
  for (const m of ['#mS', '#mSky', '#mOne', '#mFlat', '#mHunt', '#mC', '#mP']) { await pg.tap('#menub'); await pg.wait_for_timeout(200); if (m === '#mS') await pg.tap('#pclose').catch(() => {}); await pg.tap(m); await pg.wait_for_timeout(900) }
  await pg.tap('#makeb'); await pg.wait_for_timeout(300); await pg.tap('[data-a="omaker:0"]'); await pg.wait_for_timeout(600); await pg.tap('[data-a="hatch:0"]'); await pg.wait_for_timeout(800);
  await pg.evaluate('()=>{const d=__dbg;const a=d.pets[0];if(a){d.mount(a);d.dismount()}d.setSel(0)}');
  await pg.tap('#makeb'); await pg.wait_for_timeout(300); await pg.tap('[data-a="opaint:0"]'); await pg.wait_for_timeout(300); await pg.tap('[data-a="prand:0"]'); await pg.wait_for_timeout(300); await pg.tap('#pclose');
  await pg.evaluate('()=>{const d=__dbg,B=d.B,x=Math.floor(d.P.x),y=Math.floor(d.P.y),z=Math.floor(d.P.z)-3;d.setBlock(x,y,z,B.BOOM);const ex=d.P.x,ey=d.P.y+1.6,ez=d.P.z,dx=x+.5-ex,dy=y+.5-ey,dz=z+.5-ez;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz));d.act(false)}');
  await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#mCard'); await pg.wait_for_timeout(300); await pg.tap('#pclose');
  await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#mF'); await pg.wait_for_timeout(400);
  const note = await pg.evaluate('()=>document.getElementById("pbody").innerText');
  await pg.tap('[data-n=host]'); await pg.wait_for_timeout(1200);
  const room = await pg.evaluate('()=>({on:__dbg.Net.on,kind:__dbg.Net.tr&&__dbg.Net.tr.kind,fire:!!window.DIGGY_FIREBASE})');
  await pg.evaluate('()=>__dbg.netLeave()'); await pg.wait_for_timeout(500);
  const own = BASE.replace(/\/$/, ''), outside = reqs.filter(([t, u]) => !u.startsWith(own) && !u.startsWith('data:'));
  const kinds = [...new Set(reqs.filter(([t, u]) => !u.startsWith('data:')).map(([t, u]) => t + ' ' + u.replace(own, '.').replace(/\?.*/, '')))];
  console.log('REQUESTS (excluding data: URLs)', JSON.stringify(kinds));
  ok('no_request_leaves_the_game_folder', outside.length === 0 && ws.length === 0, { outside, ws });
  ok('no_fetch_xhr_or_eventsource', !reqs.some(([t]) => t === 'fetch' || t === 'xhr' || t === 'eventsource' || t === 'websocket'), reqs.filter(([t]) => t === 'fetch' || t === 'xhr').slice(0, 5));
  ok('friends_note_honest_and_room_is_local_only', note.includes('not switched on') && room.on && room.kind === 'local' && !room.fire, [note.slice(0, 120), room]);
  // offline: the service worker took the shell; cut the network and reload
  const swOk = await pg.evaluate('()=>navigator.serviceWorker.ready.then(r=>!!r.active).catch(()=>false)');
  await pg.wait_for_timeout(1500); await pg.reload(); await pg.wait_for_timeout(1500);
  const ctl = await pg.evaluate('()=>!!navigator.serviceWorker.controller');
  await pg.p.setOfflineMode(true); await pg.reload(); await pg.wait_for_timeout(2000);
  const off = await pg.evaluate('()=>({dbg:typeof __dbg,title:document.title,start:document.getElementById("start").style.display})').catch(e => ({ err: String(e) }));
  await pg.tap('#mC').catch(() => {}); await pg.wait_for_timeout(800);
  const played = await pg.evaluate('()=>typeof __dbg!=="undefined"&&__dbg.paused===false').catch(() => false);
  ok('offline_reload_works', swOk && ctl && off.dbg === 'object' && off.title === 'Diggy Critters' && played, { swOk, ctl, off, played });
  const priv = await pg.evaluate(async () => { const r = await caches.keys(); return r });
  ok('caches_named_diggy_critters', priv.length > 0 && priv.every(k => k.startsWith('diggy-critters')), priv);
  ok('no_errors', !errs.filter(e => !/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(e)).length, errs);
  end(); await b.close();
} finally { srv.kill() }
