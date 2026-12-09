// Sin conexión: con internet baja la versión más nueva; sin internet usa la guardada.
const CACHE = "leo-v10";
const ARCHIVOS = ["./", "index.html", "manifest.webmanifest", "icono-192.png", "icono-512.png", "apple-touch-icon.png", "Leo-y-escribo-Metodo-Doble-Via.pdf"].concat("abcdefghijklmnopqrstuvwxyz".split("").map(c => "lsm/" + c + ".png"));
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf("leo-") === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(x => x || fetch(e.request).then(r => { c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (u.origin !== location.origin || u.pathname.indexOf("/leo/") !== 0) return;
  const nav = e.request.mode === "navigate";
  // En iPhone (Safari) una página que llega con redirección se queda en blanco: se entrega limpia.
  const limpia = r => (r && r.redirected) ? r.blob().then(b => new Response(b, {status: r.status, statusText: r.statusText, headers: r.headers})) : r;
  e.respondWith((nav ? fetch(u.origin + u.pathname, {cache: "no-store", credentials: "same-origin"}) : fetch(e.request, {cache: "no-store"})).then(limpia).then(r => {
    if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(nav ? "./" : e.request, cp)); }
    return r;
  }).catch(() => caches.open(CACHE).then(c => c.match(e.request, {ignoreSearch: true}).then(x => x || c.match("./")))));
});
