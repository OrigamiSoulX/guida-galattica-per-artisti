// Tiene in memoria l'app, così si apre anche senza rete.
// Non mette mai in memoria le chiamate al nodo (/api/) né le ricerche sul web.
const CACHE = 'alveare-app-v21';
// L'elenco è controllato da una prova (test/unit.mjs): deve combaciare con i file che ci sono davvero.
const CORE = ['./', 'index.html', 'styles.css', 'scena.css', 'app.js', 'db.js', 'search.js', 'style.js', 'cinema.js', 'giro.js', 'mondo.js', 'curios.js', 'hive.js', 'chain.js', 'llm.js', 'web.js', 'llm-worker.js', 'monete.js', 'quiz.js', 'opere.js', 'bisca.js', 'tempo.js', 'guida.js', 'cane.js', 'scintilla.js', 'tutela.js', 'verifica.js', 'scarica.js', 'nucleo.js', 'nodo-prova.js', 'bandi.js', 'diario.js', 'esercizi.js', 'negozio.js', 'foto.js', 'attrezzi.js', 'crit.js', 'suono.js', 'figure3d.js', 'scena3d.css', 'icon.svg', 'manifest.webmanifest', 'assets/cielo.webp', 'assets/figure/barista.json', 'assets/figure/barista.webp', 'assets/figure/briciola-dorme.json', 'assets/figure/briciola-dorme.webp', 'assets/figure/briciola.json', 'assets/figure/briciola.webp', 'assets/figure/cartello-banco.json', 'assets/figure/cartello-banco.webp', 'assets/figure/cartello-tavoli.json', 'assets/figure/cartello-tavoli.webp', 'assets/figure/cassa.json', 'assets/figure/cassa.webp', 'assets/figure/delfino.json', 'assets/figure/delfino.webp', 'assets/figure/gatto.json', 'assets/figure/gatto.webp', 'assets/figure/globo.json', 'assets/figure/globo.webp', 'assets/figure/guida.json', 'assets/figure/guida.webp', 'assets/figure/latta.json', 'assets/figure/latta.webp', 'assets/figure/petunie.json', 'assets/figure/petunie.webp', 'assets/figure/robottino.json', 'assets/figure/robottino.webp', 'assets/figure/sgabello-blu.webp', 'assets/figure/sgabello-bruno.webp', 'assets/figure/sgabello-rosso.webp', 'assets/figure/sgabello-verde.webp', 'assets/figure/sgabello.json', 'assets/figure/tavolino.json', 'assets/figure/tavolino.webp', 'assets/figure/tavolo-bisca.json', 'assets/figure/tavolo-bisca.webp', 'assets/figure/tazza.json', 'assets/figure/tazza.webp', 'assets/figure/valigie.json', 'assets/figure/valigie.webp', 'assets/figure/zio-tris.json', 'assets/figure/zio-tris.webp', 'assets/fonts/space-mono-400.woff2', 'assets/fonts/space-mono-700.woff2', 'assets/moneta.svg', 'assets/pallina.svg', 'assets/pov.webp', 'assets/pov-idle.webp', 'assets/pov-listen.webp', 'assets/pov-think.webp', 'assets/pov-happy.webp', 'assets/pov-unsure.webp', 'assets/pov-care.webp'];
const SPRITE = ['a-cima-x', 'a-cima-y', 'a-costola-0', 'a-costola-1', 'a-fascia-x', 'a-fascia-y', 'a-freccia', 'a-muro-dx', 'a-muro-dx2', 'a-muro-sx', 'a-muro-sx2', 'a-pavimento', 'a-testa-x', 'a-testa-y', 'ampolla', 'ampolla-davanti', 'ampolla-dietro', 'ampolla-schiena', 'b-cane', 'b-cane-dorme', 'b-cane-schiena', 'b-cima-x', 'b-cima-y', 'b-costola-0', 'b-costola-1', 'b-fascia-x', 'b-fascia-y', 'b-freccia', 'b-globo', 'b-lampada', 'b-leggio-x', 'b-leggio-y', 'b-leggio-z', 'b-losco', 'b-losco-lato', 'b-losco-schiena', 'b-muro-dx', 'b-muro-dx2', 'b-muro-sx', 'b-muro-sx2', 'b-pavimento', 'b-robot', 'b-robot-lato', 'b-robot-schiena', 'b-sgabello1', 'b-sgabello2', 'b-tavolo', 'b-testa-x', 'b-testa-y', 'bancone-x', 'bancone-y', 'bancone-z', 'barista-care', 'barista-happy', 'barista-idle', 'barista-listen', 'barista-schiena', 'barista-think', 'barista-unsure', 'braccio-b', 'braccio1', 'braccio2', 'cane-nuota1', 'cane-nuota2', 'cassa', 'cassa-schiena', 'cavi-a', 'cavi-b', 'cupola', 'distributore-x', 'distributore-y', 'distributore-z', 'gabbia', 'gatto', 'guida', 'insegna', 'lampada1', 'lampada2', 'libreria-x', 'libreria-y', 'libreria-z', 'luce-bacheca', 'luce-calendario', 'luce-fogli', 'luce-nido', 'luce-tabellone', 'mancia', 'navetta', 'pannello-x', 'pannello-y', 'pannello-z', 'pianeta', 'scaffale-x', 'scaffale-y', 'scaffale-z', 'sgabello1', 'sgabello2', 'sgabello3', 'sgabello4', 'tappeto', 'tavolino', 'tazza', 'tubi', 'valigie', 'vaso'];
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
