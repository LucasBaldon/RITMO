const scope=self.registration.scope;
const prefix=scope+'::ritmo-app-cache-';
const cacheId=prefix+'316e54ec3d33d607';
const files=(["index.html", "app.webmanifest", "192.png", "512.png"]).map(path=>new URL(path,scope).href);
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
self.addEventListener('message',event=>{
  if(event.data==='ATIVAR')event.waitUntil(self.skipWaiting());
});
async function pagina(request,key){
  const cache=await caches.open(cacheId);
  try{
    const resposta=await fetch(request,{cache:'no-cache'});
    if(resposta.ok && !resposta.redirected && resposta.headers.get('content-type')?.includes('text/html'))return resposta;
  }catch{}
  return (await cache.match(key))||Response.error();
}
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||!url.href.startsWith(scope))return;
  url.search='';url.hash='';
  const key=(url.href===scope||url.href===scope+'RITMO_8.1.html')?files[0]:url.href;
  if(key===files[0]){event.respondWith(pagina(event.request,key));return}
  if(/^media\/[a-f0-9]{24}\.(mp4|webm)$/.test(key.slice(scope.length))){event.respondWith(clipe(event.request,key));return}
  if(files.includes(key)){
    event.respondWith(caches.open(cacheId).then(cache=>cache.match(key)).then(hit=>hit||fetch(event.request)));
  }
});

// O navegador pode solicitar apenas parte do vídeo. Guarde só respostas completas
// e recorte o intervalo no cache para permitir navegar no vídeo sem nova rede.
async function clipe(request,key){
  const cache=await caches.open(cacheId);
  let resposta=await cache.match(key);
  if(!resposta){
    resposta=await fetch(key);
    if(resposta.status!==200||!resposta.headers.get('content-type')?.startsWith('video/'))return resposta;
    try{await cache.put(key,resposta.clone())}catch{/* A sessão continua sem cache se faltar espaço. */}
  }
  const faixa=request.headers.get('range');
  if(!faixa)return resposta;
  const match=/^bytes=(\d*)-(\d*)$/i.exec(faixa);
  if(!match||!(match[1]||match[2]))return resposta;
  const corpo=await resposta.arrayBuffer(),n=corpo.byteLength;
  const inicio=match[1]?Number(match[1]):Math.max(0,n-Number(match[2]));
  const fim=match[1]&&match[2]?Math.min(n-1,Number(match[2])):n-1;
  if(inicio>=n||inicio>fim)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
  return new Response(corpo.slice(inicio,fim+1),{status:206,headers:{
    'Content-Range':'bytes '+inicio+'-'+fim+'/'+n,
    'Accept-Ranges':'bytes','Content-Type':resposta.headers.get('content-type'),
    'Content-Length':String(fim-inicio+1)
  }});
}
