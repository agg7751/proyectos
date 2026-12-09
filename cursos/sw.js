// Una sola instalación guarda los 6 cursos: con internet baja lo más nuevo; sin internet usa lo guardado.
const CACHE = "cursos-sn1-v1";
const CURSOS = ["convivir1", "convivir2", "convivir3", "aprende1", "aprende2", "aprende3"];
const ARCHIVOS = ["./", "index.html", "manifest.webmanifest", "icono-192.png", "icono-512.png", "apple-touch-icon.png"]
  .concat(...CURSOS.map(c => [c + "/", c + "/index.html", c + "/manifest.webmanifest", c + "/icono-192.png", c + "/icono-512.png"]));
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf("cursos-sn1-") === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("message", e => { if (e.data === "listos?") caches.open(CACHE).then(c => Promise.all(CURSOS.map(x => c.match(x + "/")))).then(r => e.source.postMessage({listos: r.filter(Boolean).length})); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(x => x || fetch(e.request).then(r => { c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (u.origin !== location.origin || u.pathname.indexOf("/cursos/") !== 0) return;
  const clave = e.request.mode === "navigate" ? new Request(u.pathname.replace(/index\.html$/, "")) : e.request;
  e.respondWith(fetch(e.request, {cache: "no-store"}).then(r => {
    if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(clave, cp)); }
    return r;
  }).catch(() => caches.open(CACHE).then(c => c.match(clave, {ignoreSearch: true}).then(x => x || c.match(e.request, {ignoreSearch: true})))));
});
