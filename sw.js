// Service worker: guarda la app para que abra sin conexión.
// Cambia la versión cuando publiques cambios en index.html.
const C = 'calistenia-v1';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);

  if (u.origin === location.origin) {
    // La página: primero la red (para recibir actualizaciones), si no hay conexión, la copia guardada.
    if (r.mode === 'navigate') {
      e.respondWith(
        fetch(r).then(res => {
          const cp = res.clone();
          caches.open(C).then(c => c.put('./index.html', cp));
          return res;
        }).catch(() => caches.match('./index.html'))
      );
      return;
    }
    e.respondWith(caches.match(r).then(m => m || fetch(r)));
    return;
  }

  // Tipografías de Google: se guardan la primera vez.
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(
      caches.open(C).then(c => c.match(r).then(m => m || fetch(r).then(res => { c.put(r, res.clone()); return res; })))
    );
  }
});
