// La stanza del crit: porti un lavoro in corso con una domanda precisa, gli altri rispondono in tre passi
// (vedo, mi chiedo, e se). Niente voti, niente «mi piace», nessun conteggio in vista: da pari a pari.
// Il barista non giudica i lavori. Le regole del nodo stanno in nucleo.js; qui c'è solo la pagina.
import * as hive from './hive.js';
import { rimpicciolisci } from './foto.js';

const quando = (t) => new Date(t).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' });

// ctx: $ el kv · earn · stato() -> { node, info, identity, nick } · face
export function createCrit({ $, el, kv, earn, stato, face }) {
  let foto = '';
  let nascosti = []; // lavori che hai chiesto di non vedere più: resta sul dispositivo
  let aperto = null;

  const dire = (testo, tipo = '') => {
    $('crit-msg').textContent = testo;
    $('crit-msg').className = `note ${tipo}`.trim();
  };
  const chi = (x, mio) => (mio ? 'tu' : x.nick || 'senza nome');
  const pronto = () => {
    const s = stato();
    if (!s.node.url || !s.info) return 'La stanza sta sul nodo dell\u2019alveare: collegane uno dal quadro comandi.';
    if (!s.identity) return 'Questo browser non sa firmare: puoi guardare, ma non portare lavori né rispondere.';
    return '';
  };

  function vista(quale) {
    $('crit-sala').hidden = quale !== 'sala';
    $('crit-lavoro').hidden = quale !== 'lavoro';
  }

  async function sala() {
    aperto = null;
    vista('sala');
    const ul = $('crit-list');
    ul.textContent = '';
    const s = stato();
    const manca = pronto();
    $('crit-nuovo').hidden = !!manca;
    if (!s.node.url || !s.info) return dire(manca);
    dire(manca);
    try {
      const posts = (await hive.critList(s.node)).filter((p) => !nascosti.includes(p.id));
      if (!posts.length) ul.append(el('li', 'vuoto', 'La stanza è vuota. Porta tu il primo lavoro.'));
      for (const p of posts) {
        const li = el('li');
        const b = el('button', 'voce-testa');
        b.type = 'button';
        const mio = s.identity && p.author === s.identity.pub;
        const info = el('div', 'info');
        // quante risposte ha un lavoro si vede solo sul proprio: non è una gara
        info.append(el('p', 'title', p.title), el('p', 'meta', [chi(p, mio), quando(p.createdAt), mio && `${p.risposte} ${p.risposte === 1 ? 'risposta' : 'risposte'}`].filter(Boolean).join(' · ')));
        b.append(info);
        b.addEventListener('click', () => lavoro(p.id));
        li.append(b);
        ul.append(li);
      }
    } catch (e) {
      dire(e.status === 401 ? 'Per entrare nella stanza serve il codice invito del nodo.' : 'Il nodo non risponde: riprova tra poco.', 'bad');
    }
  }

  async function lavoro(id) {
    const s = stato();
    dire('');
    let l;
    try {
      l = await hive.critGet(s.node, id);
    } catch (e) {
      dire(e.message, 'bad');
      return sala();
    }
    aperto = l;
    const mio = !!s.identity && l.post.author === s.identity.pub;
    $('crit-titolo').textContent = l.post.title;
    $('crit-chi').textContent = `${chi(l.post, mio)} · ${quando(l.post.createdAt)}`;
    $('crit-domanda').textContent = l.post.ask;
    $('crit-foto').hidden = !l.post.image;
    if (l.post.image) $('crit-foto').src = l.post.image;
    const ul = $('crit-risposte');
    ul.textContent = '';
    if (!l.replies.length) ul.append(el('li', 'vuoto', mio ? 'Ancora nessuna risposta.' : 'Nessuno ha ancora risposto: comincia tu.'));
    for (const r of l.replies) {
      const li = el('li', 'risposta');
      const sua = !!s.identity && r.author === s.identity.pub;
      li.append(el('p', 'meta', chi(r, sua)));
      for (const [k, t] of [['Vedo', r.vedo], ['Mi chiedo', r.chiedo], ['E se', r.ese]]) {
        if (!t) continue;
        const p = el('p', 'passo');
        p.append(el('b', '', `${k} `), document.createTextNode(t));
        li.append(p);
      }
      if (sua) {
        const via = el('button', 'mini', 'Ritira');
        via.type = 'button';
        via.addEventListener('click', () => hive.critRemove(s.node, s.identity, r.id, id).then(() => lavoro(id), (e) => dire(e.message, 'bad')));
        li.append(via);
      }
      ul.append(li);
    }
    const posso = !mio && !pronto() && !l.replies.some((r) => s.identity && r.author === s.identity.pub);
    $('crit-rispondi').hidden = !posso;
    $('crit-ritira').hidden = !mio;
    $('crit-segnala').hidden = mio || !s.identity;
    $('crit-nascondi').hidden = mio;
    vista('lavoro');
  }

  function wire() {
    $('crit-foto-file').addEventListener('change', async (e) => {
      foto = '';
      $('crit-anteprima').hidden = true;
      const f = e.target.files[0];
      if (!f) return;
      try {
        foto = await rimpicciolisci(f, { lato: 1024, peso: 180000 });
        $('crit-anteprima').src = foto;
        $('crit-anteprima').hidden = false;
      } catch (err) {
        dire(err.message, 'bad');
      }
    });
    $('crit-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const s = stato();
      const title = $('crit-nome').value.trim();
      const ask = $('crit-chiedi').value.trim();
      if (!title || !ask) return dire('Servono un titolo e una domanda precisa: «che ne pensate?» non aiuta chi risponde.', 'bad');
      try {
        const id = await hive.critPost(s.node, s.identity, { nick: $('crit-anonimo').checked ? '' : s.nick, title, ask, image: foto });
        $('crit-form').reset();
        $('crit-anteprima').hidden = true;
        $('crit-nuovo').open = false;
        foto = '';
        face.pulse('happy', 1200);
        await lavoro(id);
        dire('Il tuo lavoro è nella stanza. Resta un mese, o finché lo ritiri.', 'good');
      } catch (err) {
        dire(err.message, 'bad');
      }
    });
    $('crit-rispondi').addEventListener('submit', async (e) => {
      e.preventDefault();
      const s = stato();
      const campi = { vedo: $('crit-vedo').value.trim(), chiedo: $('crit-chiedo').value.trim(), ese: $('crit-ese').value.trim() };
      if (Object.values(campi).filter((t) => t.length >= 3).length < 2) return dire('Servono almeno due dei tre passi. «Bello» da solo non aiuta nessuno.', 'bad');
      try {
        await hive.critReply(s.node, s.identity, { post: aperto.id, nick: $('crit-anonimo-r').checked ? '' : s.nick, ...campi });
        $('crit-rispondi').reset();
        const n = earn('crit');
        await lavoro(aperto.id);
        dire(n ? 'Risposta lasciata. Grazie da chi la leggerà.' : 'Risposta lasciata.', 'good');
      } catch (err) {
        dire(err.message, 'bad');
      }
    });
    $('crit-indietro').addEventListener('click', sala);
    $('crit-ritira').addEventListener('click', () => {
      const s = stato();
      hive.critRemove(s.node, s.identity, aperto.id).then(() => sala().then(() => dire('Lavoro ritirato, con le sue risposte.', 'good')), (e) => dire(e.message, 'bad'));
    });
    const nascondi = async () => {
      nascosti = [aperto.id, ...nascosti].slice(0, 300);
      await kv.set('critNascosti', nascosti);
      await sala();
    };
    $('crit-nascondi').addEventListener('click', () => nascondi().then(() => dire('Non te lo mostro più.')));
    $('crit-segnala').addEventListener('click', () => {
      const s = stato();
      hive.critReport(s.node, s.identity, aperto.id).then(() => nascondi()).then(() => dire('Segnalato a chi amministra il nodo, e tolto dalla tua vista.'), (e) => dire(e.message, 'bad'));
    });
  }

  return {
    async carica() {
      nascosti = await kv.get('critNascosti', []);
      wire();
    },
    apri: () => {
      $('sheet-crit').showModal();
      return sala();
    },
  };
}
