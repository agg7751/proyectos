// Guarda la app en el celular para abrirla sin señal.
const CACHE = "padres-v15";
const ARCHIVOS = ["./", "index.html", "manifest.webmanifest", "icono-192.png", "icono-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf("padres-") === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const guardado = await c.match(e.request, {ignoreSearch: true});
    const red = fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => guardado);
    return guardado || red;
  }));
});

// Avisos de la escuela: llega la señal, se consulta el aviso más reciente y se muestra.
const URL_ESCUELA = "https://script.google.com/macros/s/AKfycbxQrrsP0s6hmqFbs_ynphvpX7mfQjOEqRjAOg7cpJ0OGpv2ViuRFnwUHU4BXaIqnYZChw/exec";
self.addEventListener("push", e => {
  e.waitUntil((async () => {
    let titulo = "Sec. Nocturna No. 1", texto = "Tiene un aviso nuevo de la escuela. Toque para verlo.", tag = "sn1", curps = "";
    try {
      const y = await (await (await caches.open("padres-yo")).match("yo")).json();
      const j = await (await fetch(URL_ESCUELA + "?accion=padreUltimo&curps=" + encodeURIComponent(y.curps) + "&t=" + Date.now())).json();
      curps = y.curps;
      if (j.ultimo) { titulo = j.ultimo.titulo || titulo; texto = j.ultimo.texto || texto; tag = String(j.ultimo.id || tag); }
    } catch {}
    const cs = await clients.matchAll({type: "window", includeUncontrolled: true}); cs.forEach(c => c.postMessage("actualizar"));
    return self.registration.showNotification(titulo, {body: texto, tag, renotify: true, icon: "icono-192.png", badge: "icono-192.png", data: {url: "./", id: tag, curps}});
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const d = e.notification.data || {};
  const visto = (d.id && d.curps && d.id !== "sn1" && d.id !== "listo") ? fetch(URL_ESCUELA + "?accion=padreVisto&curps=" + encodeURIComponent(d.curps) + "&n=" + encodeURIComponent(d.id) + "&t=" + Date.now()).catch(() => {}) : null;
  if (visto) e.waitUntil(visto);
  e.waitUntil(clients.matchAll({type: "window", includeUncontrolled: true}).then(cs => {
    const c = cs.find(x => new URL(x.url).pathname.indexOf("/padres/") >= 0) || cs[0];
    return c ? c.focus().then(w => (w || c).postMessage("actualizar")) : clients.openWindow("./");
  }));
});
