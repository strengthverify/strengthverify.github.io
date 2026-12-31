const CACHE='strengthverify-static-2';
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(['/sv-192.png','/sv-512.png','/offline.html']);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('strengthverify-static-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/'))return;
 if(req.mode==='navigate'){
  event.respondWith(fetch(req).catch(()=>caches.match('/offline.html')));
 }else if(['image','font','style','script'].includes(req.destination)&&!url.search){
  event.respondWith((async()=>{
   try{
    const response=await fetch(req);
    if(response.ok&&response.status===200&&!response.redirected&&!/private|no-store/i.test(response.headers.get('Cache-Control')||'')){
     try{await (await caches.open(CACHE)).put(req,response.clone())}catch{}
    }
    return response;
   }catch{return (await caches.match(req))||Response.error()}
  })());
 }
});
