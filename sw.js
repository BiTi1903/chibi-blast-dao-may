const base=new URL(self.registration.scope).pathname;
// The game needs an internet connection for all player and room state.
// Only reusable public images and fonts are cached. Code always comes from the server.
const prefix='anh3-art-'+base+'-', cacheName=prefix+'5';
const offline='./app/offline.html';
const warm=[offline,'./app/anh3-180.png','./app/anh3-192.png','./art/coast.webp','./art/bold.woff2','./art/nunito.woff2','./art/titan.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(warm)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(base)||u.pathname.startsWith(base+'api/'))return;
 if(req.mode==='navigate'&&['/','/index.html','/doc.html'].includes(u.pathname.slice(base.length-1))){
  event.respondWith(fetch(req).catch(async()=>{
   const page=await caches.match(offline);
   // The hosting service may redirect pretty URLs.
   // Return a clean response so a top-level navigation can use it.
   return new Response(page?await page.text():'3 Anh Em · Hãy kết nối mạng và tải lại trang.',{
    headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}
   })
  }));return
 }
 if(u.search||!/^\/(art|app)\/[a-z0-9-]+\.(png|woff2|webp)$/i.test(u.pathname.slice(base.length-1)))return;
 const update=caches.open(cacheName).then(async cache=>{
  const res=await fetch(req);
  if(res.ok&&res.type==='basic'&&!res.redirected&&/^(image|font|application\/octet-stream)/.test(res.headers.get('Content-Type')||'')){
   await cache.put(req,res.clone()).catch(()=>{})
  }
  return res
 });
 event.waitUntil(update.then(()=>{},()=>{}));
 event.respondWith(caches.match(req).then(hit=>hit||update))
});
