const cacheName='evergrove-p10a'
const files=['game','renderer','simulation','realms','borders','warfare','geography','people','economy','crown','tactics','research','powers','studio','release','fleet','ui']
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','./ui.css?v=p10a',...files.map(f=>'./'+f+'.js?v=p10a')])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('evergrove-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(fetch(e.request).catch(()=>caches.match(e.request.mode==='navigate'?'./':e.request)))
})
