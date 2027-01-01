// Page and matchup data: the site first, so new data shows up right away. If the whole answer isn't here in 2.5 s
// (weak signal, no signal, a server error) the saved copy opens, and a late answer is still saved for next time.
// Fonts and icons: the saved copy first. Changed a font or an icon? Raise the number in V.
const V='cornerman-5',F=['./','index.html','champs.json','manifest.webmanifest','icon-192.png','icon-512.png','fonts/bc600.woff2','fonts/bc700.woff2','fonts/b500.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cornerman-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('.apk'))return;
  const saved=caches.open(V).then(c=>c.match(u.pathname));
  const live=async()=>{const r=await fetch(e.request,{cache:'no-cache'});if(!r.ok)throw r;const n=new Response(await r.arrayBuffer(),{headers:{'content-type':r.headers.get('content-type')||''}});
    await(await caches.open(V)).put(u.pathname,n.clone());return n};
  e.respondWith((async()=>{const old=await saved;if(old&&/\.(woff2|png)$/.test(u.pathname))return old;
    const now=live();e.waitUntil(now.catch(()=>{}));if(!old)return now.catch(x=>x instanceof Response?x:Promise.reject(x));
    return Promise.race([now.catch(()=>old),new Promise(r=>setTimeout(r,2500,old))])})())});
