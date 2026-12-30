const scope=self.registration.scope;
const prefix=scope+'::ritmo-app-cache-';
const cacheId=prefix+'CACHE_VERSION';
const files=(/* FILES */).map(path=>new URL(path,scope).href);
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheId).then(cache=>cache.addAll(files)));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith(prefix)&&key!==cacheId)await caches.delete(key);
      if(/^ritmo-app-cache-[a-f0-9]+$/.test(key)){
        const legacy=await caches.open(key);
        const entries=await legacy.keys();
        if(entries.some(e=>e.url===files[0])&&entries.every(e=>e.url.startsWith(scope)))await caches.delete(key);
      }
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||!url.href.startsWith(scope))return;
  url.search='';url.hash='';
  const key=url.href===scope?files[0]:url.href;
  if(files.includes(key)){
    event.respondWith(caches.open(cacheId).then(cache=>cache.match(key)).then(hit=>hit||fetch(event.request)));
  }
});
