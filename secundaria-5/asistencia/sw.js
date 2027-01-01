// Guarda la app en el celular para abrirla sin señal. Al haber señal, baja la versión nueva para la siguiente vez.
const CACHE = "asis-secundaria-5-v135";
const ARCHIVOS = ["./", "index.html", "manifest.webmanifest", "icono-192.png", "icono-512.png", "apple-touch-icon.png", "/asistencia/pda_f6.json", "/asistencia/examenes.dat", "/asistencia/planeacion.dat", "/asistencia/planeacion3.dat", "/asistencia/Hoja_de_respuestas.pdf", "/asistencia/lib/h2c.js", "/asistencia/dosif.dat"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('asis-secundaria-5-') === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // Drive y WhatsApp van directo a internet
  e.respondWith(caches.open(CACHE).then(async c => {
    const inf = u.pathname.indexOf("/inf/") >= 0, ci = inf ? await caches.open("sn1-inf") : c;   // infografías: se quedan guardadas aunque cambie la versión
    const guardado = await ci.match(e.request, {ignoreSearch: true});
    const red = fetch(e.request).then(r => { if (r && r.ok) ci.put(e.request, r.clone()); return r; }).catch(() => guardado);
    return guardado || red;
  }));
});

// Aviso de fin de clase para el maestro (llega del sistema al terminar cada módulo)
self.addEventListener("push", e => {
  e.waitUntil((async () => {
    let titulo = "⏰ Terminó tu hora", texto = "Revisa tu siguiente clase en la app.";
    try {
      const C = await (await (await caches.open("asis-hor-secundaria-5")).match("hor")).json();
      const n = new Date(), d = n.getDay(), t = n.getHours() * 60 + n.getMinutes(), mm = h => { const x = String(h).split(":"); return +x[0] * 60 + +x[1]; };
      const hoy = C.filter(c => c.d === d).sort((a, b) => mm(a.i) - mm(b.i)), fin = hoy.filter(c => mm(c.f) <= t + 1).pop();
      const sig = hoy.find(c => mm(c.i) >= (fin ? mm(fin.f) : t));
      if (fin) titulo = "⏰ Terminó tu hora: " + fin.g + " · " + fin.mat;
      texto = sig ? "Sigue: " + sig.g + " · " + sig.mat + " (" + sig.i + ")" : "Ya no tienes más clases hoy.";
    } catch {}
    return self.registration.showNotification(titulo, {body: texto, tag: "hora", renotify: true, icon: "icono-192.png", badge: "icono-192.png", vibrate: [200, 100, 200]});
  })());
});
self.addEventListener("notificationclick", e => { e.notification.close(); e.waitUntil(clients.matchAll({type: "window", includeUncontrolled: true}).then(cs => cs.length ? cs[0].focus() : clients.openWindow("./"))); });
