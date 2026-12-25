/* Klar offline: alle Dateien liegen nach dem ersten Öffnen auf dem Gerät. Die Kennung setzt bau.mjs aus dem Inhalt. */
const V='7b18a718c984ab',CACHE='klar-'+V,FILES=["index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","font/figtree-latin.woff2","font/figtree-latin-ext.woff2"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await Promise.all(FILES.map(async f=>{
    const r=await fetch(f+'?v='+V,{cache:'reload'});
    if(!r.ok)throw Error(f+' '+r.status);
    if(f==='index.html'&&!(await r.clone().text()).includes('<meta name="klar-build" content="'+V+'">'))throw Error('Stand noch nicht vollständig');
    await c.put(f,r)
  }));
  await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('klar-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim()})()));
self.addEventListener('message',e=>{
  if(e.data==='klar-version')e.ports[0]?.postMessage(V)
});
self.addEventListener('fetch',e=>{const q=e.request;
  if(q.method!=='GET'||!q.url.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{const c=await caches.open(CACHE);
    return await c.match(q.mode==='navigate'?'index.html':q,{ignoreSearch:true})||fetch(q)})())});
