// Il cuore del nodo: catena, contributi, conteggi, stanza del crit, inviti.
// Qui non c'è né rete né disco: li mette chi lo usa. Sul PC è node/server.mjs, nella pagina di prova è nodo-prova.js.
// Così il nodo di prova non è un'imitazione: è lo stesso codice del nodo vero, con un altro deposito.
//
// Il deposito ha sei operazioni, tutte immediate:
//   catena() -> blocchi già scritti · blocco(b) -> ne aggiunge uno
//   leggi(cartella, id) · scrivi(cartella, id, valore) · togli(cartella, id) · elenco(cartella) -> id
import { GENESIS, blockHash, cellId, verifyCell, verify, delMessage, useMessage, sha256hex, b64u, critId, replyId, verifyCrit, verifyReply, reportMessage } from './chain.js';

export const LIMITI = {
  testo: 20000,
  titolo: 200,
  critTitolo: 120,
  critDomanda: 600,
  critImmagine: 190000, // caratteri della foto, già rimpicciolita dal telefono
  critRisposta: 600,
  critPerAutore: 5,
  critRisposte: 40,
  critGiorni: 30,
  critElenco: 40,
  invitoOre: 48,
  invitiAperti: 50,
};

const isStr = (v, max) => typeof v === 'string' && v.length <= max;
const HEX = /^[0-9a-f]{64}$/;
const FOTO = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;
const dayOf = (t) => new Date(t).toISOString().slice(0, 10);
// confronto che non rivela, con il tempo che ci mette, quanti caratteri sono giusti
const uguali = (a, b) => {
  a = String(a);
  b = String(b);
  let d = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1));
  return d === 0;
};
const sale = (n = 16) => b64u(globalThis.crypto.getRandomValues(new Uint8Array(n)));
const si = (stato, corpo) => ({ stato, corpo });
const no = (stato, error) => ({ stato, corpo: { error } });

export function creaNodo({ deposito, chiave = '', admin = '', revisione = false, info = {}, ora = Date.now }) {
  revisione = revisione && !!admin;

  // ---- catena in memoria ---------------------------------------------------
  const chain = [];
  const alive = new Set(); // id dei contributi ancora presenti
  for (const b of [...deposito.catena()]) {
    chain.push(b);
    if (b.type === 'add') alive.add(b.id);
    else alive.delete(b.id);
  }
  const head = () => (chain.length ? { n: chain.at(-1).n, hash: chain.at(-1).hash } : { n: 0, hash: GENESIS });

  let writing = Promise.resolve();
  function appendBlock(fields) {
    // Una scrittura alla volta: l'ordine dei blocchi lo decide il nodo.
    const job = writing.then(async () => {
      const h = head();
      const block = { n: h.n + 1, prev: h.hash, ...fields };
      block.hash = await blockHash(block);
      deposito.blocco(block);
      chain.push(block);
      return block;
    });
    writing = job.catch(() => {});
    return job;
  }

  async function publish(cell, id) {
    deposito.scrivi('cells', id, cell);
    alive.add(id);
    return appendBlock({ type: 'add', id, at: ora() });
  }

  // Il testo, l'autore e il sale spariscono dal deposito. Nella catena resta solo
  // un'impronta che, senza il sale, non permette di riconoscere il contenuto.
  async function remove(id) {
    deposito.togli('cells', id);
    alive.delete(id);
    if (uses[id]) {
      delete uses[id];
      deposito.scrivi('', 'uses', uses);
    }
    return appendBlock({ type: 'del', id, at: ora() });
  }

  // ---- quante volte un contributo è servito ----------------------------------
  // Nel deposito resta solo { id: numero }. Per non contare due volte la stessa persona nello stesso giorno
  // si tiene in memoria un'impronta (non la chiave) che sparisce a mezzanotte o al riavvio.
  const uses = deposito.leggi('', 'uses') || {};
  const USE_SALT = sale();
  const seenUses = new Set();
  let seenDay = '';
  async function countUse(id, reader, day) {
    const today = dayOf(ora());
    if (seenDay !== today) {
      seenUses.clear();
      seenDay = today;
    }
    const mark = await sha256hex(`${USE_SALT}:${reader}:${id}:${day}`);
    if (seenUses.has(mark) || seenUses.size > 200000) return false;
    seenUses.add(mark);
    uses[id] = (uses[id] || 0) + 1;
    deposito.scrivi('', 'uses', uses);
    return true;
  }

  // ---- la stanza del crit ----------------------------------------------------
  // Ogni lavoro è una scheda { post, replies, reports }. Dopo un mese il nodo la butta.
  const scheda = (id) => deposito.leggi('crit', id);
  function sgombera() {
    const limite = ora() - LIMITI.critGiorni * 86400000;
    for (const id of deposito.elenco('crit')) {
      const s = scheda(id);
      if (!s || s.post.createdAt < limite) deposito.togli('crit', id);
    }
  }
  const pubblica = (id, s) => ({ id, author: s.post.author, nick: s.post.nick, title: s.post.title, ask: s.post.ask, createdAt: s.post.createdAt, foto: !!s.post.image, risposte: s.replies.length });

  // ---- chi può entrare -------------------------------------------------------
  function entra(intestazioni = {}) {
    const capo = !!admin && uguali(intestazioni.admin || '', `Bearer ${admin}`);
    return { capo, dentro: !chiave || capo || uguali(intestazioni.chiave || '', chiave) };
  }

  // Risponde a una richiesta. Restituisce { stato, corpo }, oppure null se la strada non è sua.
  async function rispondi({ metodo, percorso, query = {}, intestazioni = {}, corpo = {} }) {
    const route = `${metodo} ${percorso}`;
    const q = (k) => (typeof query.get === 'function' ? query.get(k) : query[k]);

    if (route === 'GET /api/info') {
      return si(200, { name: 'alveare', locked: !!chiave, review: revisione, crit: true, ...info, head: head() });
    }

    // Un invito vale una volta sola e scade: chi lo usa riceve il codice del gruppo. Si entra senza averlo già.
    if (route === 'POST /api/join') {
      if (!isStr(corpo.token, 80) || corpo.token.length < 16) return no(400, 'Invito non valido.');
      const id = await sha256hex(`invito:${corpo.token}`);
      const inv = deposito.leggi('inviti', id);
      if (inv) deposito.togli('inviti', id);
      if (!inv || inv.scade < ora()) return no(410, 'Questo invito è già stato usato o è scaduto. Fattene dare un altro.');
      return si(200, { key: chiave });
    }

    const { capo, dentro } = entra(intestazioni);
    if (!dentro) return no(401, 'Codice invito mancante o sbagliato.');

    if (route === 'GET /api/chain') {
      const from = Math.max(1, Number(q('from') || 1));
      const blocks = chain.slice(from - 1, from - 1 + 200);
      const cells = {};
      for (const b of blocks) {
        if (b.type === 'add' && alive.has(b.id)) {
          const c = deposito.leggi('cells', b.id);
          if (c) cells[b.id] = c;
        }
      }
      return si(200, { blocks, cells, head: head() });
    }

    if (route === 'POST /api/cells') {
      const cell = corpo;
      const ok =
        isStr(cell.author, 100) && isStr(cell.nick, 40) && isStr(cell.title, LIMITI.titolo) && isStr(cell.text, LIMITI.testo) &&
        isStr(cell.source, 300) && Number.isFinite(cell.createdAt) && isStr(cell.sig, 200) && isStr(cell.salt, 64) && cell.salt.length >= 16 &&
        cell.title.trim() && cell.text.trim();
      if (!ok) return no(400, 'Contributo non valido o troppo lungo.');
      if (!(await verifyCell(cell))) return no(400, 'Firma non valida.');
      const clean = { author: cell.author, nick: cell.nick, title: cell.title, text: cell.text, source: cell.source, createdAt: cell.createdAt, salt: cell.salt, sig: cell.sig };
      const id = await cellId(clean);
      if (alive.has(id)) return si(200, { id, status: 'published' });
      if (revisione) {
        deposito.scrivi('pending', id, clean);
        return si(202, { id, status: 'pending' });
      }
      const block = await publish(clean, id);
      return si(201, { id, status: 'published', n: block.n });
    }

    if (route === 'POST /api/delete') {
      const { id, author, at, sig } = corpo;
      if (!isStr(id, 64) || !isStr(author, 100) || !Number.isFinite(at) || !isStr(sig, 200)) return no(400, 'Richiesta non valida.');
      if (!HEX.test(id)) return no(400, 'Richiesta non valida.');
      const cell = alive.has(id) ? deposito.leggi('cells', id) : null;
      if (!cell || cell.author !== author) return no(404, 'Contributo non trovato tra i tuoi.');
      if (Math.abs(ora() - at) > 10 * 60 * 1000) return no(400, 'Richiesta scaduta: controlla l\u2019orologio del dispositivo.');
      if (!(await verify(author, delMessage(id, at), sig))) return no(400, 'Firma non valida.');
      const block = await remove(id);
      return si(200, { id, n: block.n });
    }

    if (route === 'POST /api/use') {
      const { id, reader, day, sig } = corpo;
      if (!isStr(id, 64) || !HEX.test(id) || !isStr(reader, 100) || !isStr(day, 10) || !/^\d{4}-\d{2}-\d{2}$/.test(day) || !isStr(sig, 200)) {
        return no(400, 'Richiesta non valida.');
      }
      // il giorno è quello del telefono: può differire di un fuso, non di più
      const near = [-1, 0, 1].map((d) => dayOf(ora() + d * 86400000));
      if (!near.includes(day)) return no(400, 'Richiesta scaduta: controlla l\u2019orologio del dispositivo.');
      const cell = alive.has(id) ? deposito.leggi('cells', id) : null;
      if (!cell) return no(404, 'Contributo non trovato.');
      if (cell.author === reader) return si(200, { counted: false }); // le proprie fonti non pagano
      if (!(await verify(reader, useMessage(id, day), sig))) return no(400, 'Firma non valida.');
      return si(200, { counted: await countUse(id, reader, day) });
    }

    if (route === 'POST /api/uses') {
      const { ids } = corpo;
      if (!Array.isArray(ids) || ids.length > 200) return no(400, 'Richiesta non valida.');
      const counts = {};
      for (const id of ids) if (typeof id === 'string' && alive.has(id) && uses[id]) counts[id] = uses[id];
      return si(200, { counts });
    }

    // ---- inviti ----
    if (route === 'POST /api/invite') {
      const adesso = ora();
      const aperti = deposito.elenco('inviti').filter((id) => {
        const v = deposito.leggi('inviti', id);
        if (v && v.scade > adesso) return true;
        deposito.togli('inviti', id);
        return false;
      });
      if (aperti.length >= LIMITI.invitiAperti) return no(429, 'Ci sono già troppi inviti in giro: aspetta che scadano.');
      const token = sale(18);
      const scade = adesso + LIMITI.invitoOre * 3600000;
      deposito.scrivi('inviti', await sha256hex(`invito:${token}`), { scade }); // del gettone resta solo l'impronta
      return si(201, { token, scade });
    }

    // ---- stanza del crit ----
    if (route === 'GET /api/crit') {
      sgombera();
      const posts = deposito.elenco('crit').map((id) => [id, scheda(id)]).filter(([, s]) => s).map(([id, s]) => pubblica(id, s));
      posts.sort((a, b) => b.createdAt - a.createdAt);
      return si(200, { posts: posts.slice(0, LIMITI.critElenco) });
    }

    if (route === 'GET /api/crit/post') {
      const id = q('id') || '';
      const s = HEX.test(id) ? scheda(id) : null;
      if (!s) return no(404, 'Questo lavoro non c\u2019è più.');
      return si(200, { id, post: s.post, replies: s.replies });
    }

    if (route === 'POST /api/crit') {
      const p = corpo;
      const ok =
        isStr(p.author, 100) && isStr(p.nick, 40) && isStr(p.title, LIMITI.critTitolo) && isStr(p.ask, LIMITI.critDomanda) &&
        isStr(p.image, LIMITI.critImmagine) && (p.image === '' || FOTO.test(p.image)) && Number.isFinite(p.createdAt) &&
        isStr(p.sig, 200) && isStr(p.salt, 64) && p.salt.length >= 16 && p.title.trim() && p.ask.trim();
      if (!ok) return no(400, 'Lavoro non valido, o foto troppo pesante.');
      if (Math.abs(ora() - p.createdAt) > 24 * 3600000) return no(400, 'Data non valida: controlla l\u2019orologio del dispositivo.');
      if (!(await verifyCrit(p))) return no(400, 'Firma non valida.');
      sgombera();
      const miei = deposito.elenco('crit').filter((id) => scheda(id)?.post.author === p.author);
      if (miei.length >= LIMITI.critPerAutore) return no(429, `Hai già ${LIMITI.critPerAutore} lavori nella stanza: ritirane uno prima di portarne un altro.`);
      const post = { author: p.author, nick: p.nick, title: p.title, ask: p.ask, image: p.image, createdAt: p.createdAt, salt: p.salt, sig: p.sig };
      const id = await critId(post);
      if (!scheda(id)) deposito.scrivi('crit', id, { post, replies: [], reports: [] });
      return si(201, { id });
    }

    if (route === 'POST /api/crit/reply') {
      const r = corpo;
      const ok =
        isStr(r.post, 64) && HEX.test(r.post) && isStr(r.author, 100) && isStr(r.nick, 40) && isStr(r.vedo, LIMITI.critRisposta) &&
        isStr(r.chiedo, LIMITI.critRisposta) && isStr(r.ese, LIMITI.critRisposta) && Number.isFinite(r.createdAt) && isStr(r.sig, 200) &&
        isStr(r.salt, 64) && r.salt.length >= 16;
      if (!ok) return no(400, 'Risposta non valida o troppo lunga.');
      // il protocollo è fisso: almeno due dei tre passi, perché «bello!» non aiuta nessuno
      if ([r.vedo, r.chiedo, r.ese].filter((t) => t.trim().length >= 3).length < 2) return no(400, 'Servono almeno due dei tre passi: cosa vedi, cosa ti chiedi, cosa proveresti.');
      const s = scheda(r.post);
      if (!s) return no(404, 'Questo lavoro non c\u2019è più.');
      if (s.post.author === r.author) return no(400, 'Al tuo lavoro rispondono gli altri.');
      if (s.replies.length >= LIMITI.critRisposte) return no(429, 'Questo lavoro ha già ricevuto molte risposte.');
      if (!(await verifyReply(r))) return no(400, 'Firma non valida.');
      const reply = { post: r.post, author: r.author, nick: r.nick, vedo: r.vedo, chiedo: r.chiedo, ese: r.ese, createdAt: r.createdAt, salt: r.salt, sig: r.sig };
      const id = await replyId(reply);
      if (!s.replies.some((x) => x.id === id)) s.replies.push({ id, ...reply });
      deposito.scrivi('crit', r.post, s);
      return si(201, { id });
    }

    // Ritirare: l'autore toglie il suo lavoro (con tutte le risposte) oppure una sua risposta.
    if (route === 'POST /api/crit/delete') {
      const { id, post, author, at, sig } = corpo;
      if (!isStr(id, 64) || !HEX.test(id) || !isStr(author, 100) || !Number.isFinite(at) || !isStr(sig, 200)) return no(400, 'Richiesta non valida.');
      if (Math.abs(ora() - at) > 10 * 60 * 1000) return no(400, 'Richiesta scaduta: controlla l\u2019orologio del dispositivo.');
      const dove = post && HEX.test(String(post)) ? post : id;
      const s = scheda(dove);
      const sua = s && (dove === id ? s.post.author === author : s.replies.some((r) => r.id === id && r.author === author));
      if (!sua) return no(404, 'Non trovato tra i tuoi.');
      if (!(await verify(author, delMessage(id, at), sig))) return no(400, 'Firma non valida.');
      if (dove === id) deposito.togli('crit', id);
      else {
        s.replies = s.replies.filter((r) => r.id !== id);
        deposito.scrivi('crit', dove, s);
      }
      return si(200, { id });
    }

    // Segnalare: firmato, una volta a persona. Il conto lo vede solo chi amministra il nodo.
    if (route === 'POST /api/crit/report') {
      const { id, reporter, at, sig } = corpo;
      if (!isStr(id, 64) || !HEX.test(id) || !isStr(reporter, 100) || !Number.isFinite(at) || !isStr(sig, 200)) return no(400, 'Richiesta non valida.');
      if (Math.abs(ora() - at) > 10 * 60 * 1000) return no(400, 'Richiesta scaduta: controlla l\u2019orologio del dispositivo.');
      const s = scheda(id);
      if (!s) return no(404, 'Questo lavoro non c\u2019è più.');
      if (!(await verify(reporter, reportMessage(id, at), sig))) return no(400, 'Firma non valida.');
      const chi = await sha256hex(`segnala:${id}:${reporter}`); // non la chiave: solo un segno per non contarla due volte
      if (!s.reports.includes(chi) && s.reports.length < 500) {
        s.reports.push(chi);
        deposito.scrivi('crit', id, s);
      }
      return si(200, { id });
    }

    // ---- amministrazione ----
    if (percorso.startsWith('/api/admin/')) {
      if (!capo) return no(401, 'Serve il token di amministrazione.');
      if (route === 'GET /api/admin/pending') {
        return si(200, { pending: deposito.elenco('pending').map((id) => ({ id, ...deposito.leggi('pending', id) })) });
      }
      if (route === 'GET /api/admin/crit') {
        sgombera();
        const segnalati = deposito.elenco('crit').map((id) => [id, scheda(id)]).filter(([, s]) => s && s.reports.length).map(([id, s]) => ({ ...pubblica(id, s), segnalazioni: s.reports.length }));
        return si(200, { segnalati: segnalati.sort((a, b) => b.segnalazioni - a.segnalazioni) });
      }
      const { id } = corpo;
      if (!isStr(id, 64) || !HEX.test(id)) return no(400, 'Id non valido.');
      if (route === 'POST /api/admin/approve') {
        const cell = deposito.leggi('pending', id);
        if (!cell) return no(404, 'Non è tra i contributi in attesa.');
        const block = await publish(cell, id);
        deposito.togli('pending', id);
        return si(200, { id, n: block.n });
      }
      if (route === 'POST /api/admin/reject') {
        deposito.togli('pending', id);
        return si(200, { id });
      }
      if (route === 'POST /api/admin/remove') {
        if (!alive.has(id)) return no(404, 'Contributo non trovato.');
        const block = await remove(id);
        return si(200, { id, n: block.n });
      }
      if (route === 'POST /api/admin/crit-remove') {
        if (!scheda(id)) return no(404, 'Lavoro non trovato.');
        deposito.togli('crit', id);
        return si(200, { id });
      }
    }

    return null;
  }

  return { rispondi, entra, testa: head, presenti: () => alive.size };
}

// Un deposito che sta tutto in un oggetto: per le prove e per il nodo che gira nel browser.
// «salva» viene chiamata a ogni modifica, con lo stato intero.
export function depositoInMemoria(stato = { catena: [], cose: {} }, salva = () => {}) {
  const k = (cartella, id) => `${cartella}/${id}`;
  return {
    stato,
    catena: () => stato.catena,
    blocco: (b) => (stato.catena.push(b), salva(stato)),
    leggi: (cartella, id) => (k(cartella, id) in stato.cose ? structuredClone(stato.cose[k(cartella, id)]) : null),
    scrivi: (cartella, id, valore) => ((stato.cose[k(cartella, id)] = structuredClone(valore)), salva(stato)),
    togli: (cartella, id) => (delete stato.cose[k(cartella, id)], salva(stato)),
    elenco: (cartella) => Object.keys(stato.cose).filter((x) => x.startsWith(`${cartella}/`)).map((x) => x.slice(cartella.length + 1)),
  };
}
