// App de padres · guarda la app para abrirla sin señal y muestra los avisos de la escuela.
const CACHE = "padresbj-v16";
const R = "https://script.google.com/macros/s/AKfycbwDGBmWCdzYogeOI-ttxiiLtVhzwp2Ai3QhEnfcRMPlM148eR_qckwbvQuTY00Uukk/exec";
const ARCHIVOS = ["./", "index.html", "manifest.webmanifest", "icono-192.png", "icono-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf("padresbj-v") === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.endsWith("version.txt")) return;
  // primero internet (para recibir siempre la versión nueva) y, sin señal, lo guardado
  e.respondWith(fetch(e.request).then(r => { if (r && r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
});
async function yo() { try { const r = await caches.open("padresbj-yo").then(c => c.match("__yo")); return r ? await r.json() : null; } catch (e) { return null; } }
self.addEventListener("push", e => {
  e.waitUntil((async () => {
    let titulo = "Aviso de la escuela", cuerpo = "Toca para leerlo.", tag = "aviso", n = 0;
    const me = await yo();
    if (me && me.tel) {
      try {
        const r = await fetch(R + "?accion=pUltimo&tel=" + encodeURIComponent(me.tel) + "&ap=" + encodeURIComponent(me.ap) + "&t=" + Date.now()).then(x => x.json());
        if (r && r.ultimo) { titulo = (r.ultimo.titulo || "Aviso de la escuela") + (r.ultimo.de ? " · " + r.ultimo.de : ""); cuerpo = String(r.ultimo.texto || "").slice(0, 220); tag = r.ultimo.id || tag; n = r.n || 1; }
        else if (r && r.ok) { titulo = "Avisos activados ✓"; cuerpo = "Aquí te llegarán los avisos de la escuela."; tag = "listo"; }
      } catch (err) {}
    }
    try { if (n && self.navigator.setAppBadge) self.navigator.setAppBadge(n); } catch (err) {}
    const cs = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    cs.forEach(c => c.postMessage({ nuevo: true }));
    await self.registration.showNotification(titulo, { body: cuerpo, tag, renotify: true, icon: "icono-192.png", badge: "icono-192.png", data: { url: "./?m=" + encodeURIComponent(tag) } });
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if ("focus" in c) { c.postMessage({ nuevo: true }); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
