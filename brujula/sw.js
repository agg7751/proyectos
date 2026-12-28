const C='brujula-1',B=['./','index.html','manifest.webmanifest','icono-192.png','icono-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(B)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('brujula-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('estado.json'))return;
if(/app-\d+(-\d)?\.dat$/.test(u.pathname)){e.respondWith(caches.open(C).then(async c=>{const h=await c.match(u.pathname);if(h)return h;const r=await fetch(e.request);if(r.ok){const k=r.clone();e.waitUntil((async()=>{for(const q of await c.keys())if(/app-\d+(-\d)?\.dat$/.test(q.url))await c.delete(q);await c.put(u.pathname,k)})())}return r}));return}
e.respondWith(fetch(e.request).then(r=>{if(r.ok&&!u.search){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
