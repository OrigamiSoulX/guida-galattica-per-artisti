// Tiene in memoria l'app, così si apre anche senza rete.
// Non mette mai in memoria le chiamate al nodo (/api/) né le ricerche sul web.
const CACHE = 'alveare-app-v12';
// L'elenco è controllato da una prova (test/unit.mjs): deve combaciare con i file che ci sono davvero.
const CORE = ['./', 'index.html', 'styles.css', 'scena.css', 'app.js', 'db.js', 'search.js', 'style.js', 'cinema.js', 'curios.js', 'hive.js', 'chain.js', 'llm.js', 'web.js', 'llm-worker.js', 'monete.js', 'quiz.js', 'opere.js', 'bisca.js', 'tempo.js', 'guida.js', 'cane.js', 'scintilla.js', 'icon.svg', 'manifest.webmanifest', 'assets/cielo.webp', 'assets/moneta.svg', 'assets/pallina.svg', 'assets/pov.webp', 'assets/pov-idle.webp', 'assets/pov-listen.webp', 'assets/pov-think.webp', 'assets/pov-happy.webp', 'assets/pov-unsure.webp', 'assets/pov-care.webp'];
const SPRITE = ['a-freccia', 'ampolla', 'b-cane', 'b-cane-dorme', 'b-freccia', 'b-globo', 'b-lampada', 'b-leggio', 'b-losco', 'b-robot', 'b-sgabello1', 'b-sgabello2', 'b-stanza', 'b-tavolo', 'banco', 'barista-care', 'barista-happy', 'barista-idle', 'barista-listen', 'barista-think', 'barista-unsure', 'cane-nuota1', 'cane-nuota2', 'cassa', 'gatto', 'guida', 'insegna', 'lampada1', 'lampada2', 'mancia', 'navetta', 'pianeta', 'stanza', 'tappeto', 'tavolino', 'tazza'];
const BISCA = ['dorso.svg', 'latta.webp', 'tris.webp'];
const OPERE = ['Q1025704', 'Q1044742', 'Q1065493', 'Q1091086', 'Q1150997', 'Q1167907', 'Q1170315', 'Q1212937', 'Q1219263', 'Q1239950', 'Q12418', 'Q1245354', 'Q1368055', 'Q1452762', 'Q167605', 'Q185372', 'Q1978815', 'Q208758', 'Q212616', 'Q219831', 'Q220859', 'Q2293953', 'Q2317837', 'Q252485', 'Q257580', 'Q2629559', 'Q2632688', 'Q2915406', 'Q29530', 'Q2990634', 'Q311243', 'Q3172226', 'Q318947', 'Q321303', 'Q328079', 'Q328523', 'Q354396', 'Q3607521', 'Q3630745', 'Q40432', 'Q45585', 'Q464782', 'Q476458', 'Q500985', 'Q587514', 'Q5966403', 'Q636537', 'Q687182', 'Q698487', 'Q737062', 'Q890678'];
const SHELL = [...CORE, ...SPRITE.map((n) => `assets/sprite/${n}.webp`), ...BISCA.map((n) => `assets/bisca/${n}`), ...OPERE.map((n) => `assets/opere/${n}.webp`)];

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
