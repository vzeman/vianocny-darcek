const cache='gift-v2'
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','reader.js','manifest.webmanifest','icon180.png','icon192.png','icon512.png','gift.bin'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{if(e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(cache).then(async c=>await c.match(e.request.mode==='navigate'?'./':e.request)||fetch(e.request)))}
