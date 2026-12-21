// Tiene in memoria l'app, così si apre anche senza rete.
// Non mette mai in memoria le chiamate al nodo (/api/) né le ricerche sul web.
const CACHE = 'alveare-app-v8';
const SHELL = ['./', 'index.html', 'styles.css', 'app.js', 'db.js', 'search.js', 'style.js', 'cinema.js', 'curios.js', 'assets/bar.webp', 'assets/pov.webp', 'assets/pov-idle.webp', 'assets/pov-listen.webp', 'assets/pov-think.webp', 'assets/pov-happy.webp', 'assets/pov-unsure.webp', 'assets/pov-care.webp', 'assets/barista-listen.webp', 'assets/barista-think.webp', 'assets/barista-happy.webp', 'assets/barista-unsure.webp', 'assets/barista-care.webp', 'hive.js', 'chain.js', 'llm.js', 'web.js', 'llm-worker.js', 'icon.svg', 'manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('alveare-app-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return;
  // Prima la rete (per avere gli aggiornamenti), poi la copia salvata se sei offline.
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html')))
  );
});
