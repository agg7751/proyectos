const C="inglesencasa-v31";
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","manifest.webmanifest","icono3-192.png","icono3-512.png","apple-icono3.png","icono3-mask.png"])).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.split("-v")[0]===C.split("-v")[0]).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;if(/\.mp4(\?|$)/.test(e.request.url))return;if(e.request.url.indexOf("/mec-voz/")>=0){e.respondWith(audioResp(e.request));return}e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html"))))});

async function audioResp(r){const c=await caches.open(C);let res=await c.match(r.url);
  if(!res){try{const f=await fetch(r.url);if(f.ok&&f.status===200){await c.put(r.url,f.clone())}res=f}catch(e){return new Response("",{status:504})}}
  const range=r.headers.get("range");if(!range||res.status!==200)return res;
  const buf=await res.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(range)||[],n=buf.byteLength;let s=m[1]?+m[1]:0,en=m[2]?Math.min(+m[2],n-1):n-1;
  return new Response(buf.slice(s,en+1),{status:206,headers:{"Content-Type":"audio/mpeg","Content-Range":"bytes "+s+"-"+en+"/"+n,"Content-Length":String(en-s+1),"Accept-Ranges":"bytes"}})}
