const cacheId='ritmo-app-cache-b80584f925ec';const files=['./index.html','./app.webmanifest','./192.png','./512.png'].map(x=>new URL(x,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheId).then(c=>c.addAll(files))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ritmo-app-cache-')&&k!==cacheId).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET')return;
 if(u.href===self.registration.scope)u.href=files[0];
 if(files.includes(u.href))e.respondWith(caches.open(cacheId).then(c=>c.match(u.href)).then(r=>r||fetch(e.request)));
});
