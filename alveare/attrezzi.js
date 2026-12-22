// Le schede degli attrezzi di tutti i giorni: tabellone delle partenze (bandi), diario, il tempo di un caffè
// (esercizi a tempo) e distributore. Le regole stanno in bandi.js, diario.js, esercizi.js e negozio.js:
// qui c'è solo la pagina. Tutto resta sul dispositivo.
import * as B from './bandi.js';
import * as D from './diario.js';
import { DURATE, proponi, orologio } from './esercizi.js';
import { SCAFFALE, compra, RESPIRO, GIRI } from './negozio.js';
import { OPERE } from './opere.js';
import { rimpicciolisci } from './foto.js';
import { scarica } from './scarica.js';

const data = (g) => new Date(`${g}T12:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });

// ctx: $ el kv · earn(tipo, opzioni) · borsa() · speso() dopo una spesa · dog (Briciola) · face (la scena) · fermo() = animazioni ferme · suono
export function createAttrezzi({ $, el, kv, earn, borsa, speso, dog, face, fermo, suono = { fai() {} } }) {
  const dire = (id, testo, tipo = '') => {
    $(id).textContent = testo;
    $(id).className = `note ${tipo}`.trim();
  };

  // ---- tabellone delle partenze ---------------------------------------------
  let bandi = [];
  let aperto = '';
  const salvaBandi = () => kv.set('bandi', bandi);

  function rigaBando(b) {
    const li = el('li', 'bando');
    const q = B.quando(b);
    const s = B.semaforo(b);
    const p = B.pronto(b);
    li.dataset.stato = q.stato;
    const testa = el('button', 'bando-testa');
    testa.type = 'button';
    testa.setAttribute('aria-expanded', String(aperto === b.id));
    const luce = el('span', `semaforo ${s.colore}`);
    luce.setAttribute('role', 'img');
    luce.setAttribute('aria-label', `Semaforo ${s.colore}`);
    const info = el('div', 'info');
    info.append(el('p', 'title', b.titolo), el('p', 'meta', [q.testo, data(b.scadenza), b.ente, `pronto ${p.fatte} su ${p.tutte}`].filter(Boolean).join(' · ')));
    testa.append(luce, info);
    testa.addEventListener('click', () => {
      aperto = aperto === b.id ? '' : b.id;
      renderBandi();
    });
    li.append(testa);
    if (aperto !== b.id) return li;

    const dentro = el('div', 'bando-dentro');
    dentro.append(el('h3', '', 'Da preparare'));
    const cose = el('ul', 'checks');
    b.cose.forEach((c, i) => {
      const riga = el('li');
      const lab = el('label', 'switch');
      const box = el('input');
      box.type = 'checkbox';
      box.checked = c.fatto;
      box.addEventListener('change', () => {
        c.fatto = box.checked;
        salvaBandi().then(renderBandi);
      });
      lab.append(box, el('span', '', c.nome));
      const via = el('button', 'mini', '✕');
      via.type = 'button';
      via.setAttribute('aria-label', `Togli «${c.nome}»`);
      via.addEventListener('click', () => {
        b.cose.splice(i, 1);
        salvaBandi().then(renderBandi);
      });
      riga.append(lab, via);
      cose.append(riga);
    });
    const piu = el('form', 'inline');
    const campo = el('input');
    campo.type = 'text';
    campo.maxLength = 80;
    campo.placeholder = 'Un\u2019altra cosa che chiede';
    campo.setAttribute('aria-label', 'Un\u2019altra cosa da preparare');
    const ok = el('button', 'secondary', 'Aggiungi');
    ok.type = 'submit';
    piu.append(campo, ok);
    piu.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = campo.value.trim();
      if (!nome || b.cose.length >= 20) return;
      b.cose.push({ nome, fatto: false });
      salvaBandi().then(renderBandi);
    });
    dentro.append(cose, piu);

    dentro.append(el('h3', '', 'Da guardare'));
    dentro.append(el('p', 'note', s.motivi.length ? 'Sono fattori di rischio che hai segnato tu, non un giudizio sul bando. Decidi tu.' : 'Non hai segnato fattori di rischio. Se non hai ancora letto tutto il bando, il verde non vuol dire niente.'));
    if (s.motivi.length) {
      const ul = el('ul', 'plain');
      for (const m of s.motivi) ul.append(el('li', '', m));
      dentro.append(ul);
    }
    const riga = el('div', 'row');
    if (b.link) {
      const a = el('a', 'link', 'Apri il bando');
      a.href = b.link;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      riga.append(a);
    }
    const togli = el('button', 'danger', 'Togli dal tabellone');
    togli.type = 'button';
    togli.addEventListener('click', () => {
      bandi = bandi.filter((x) => x.id !== b.id);
      aperto = '';
      salvaBandi().then(renderBandi);
    });
    riga.append(togli);
    dentro.append(riga);
    li.append(dentro);
    return li;
  }

  function renderBandi() {
    const ul = $('bandi-list');
    ul.textContent = '';
    if (!bandi.length) ul.append(el('li', 'vuoto', 'Nessuna partenza in tabellone. Aggiungi il primo bando qui sotto.'));
    for (const b of B.ordina(bandi)) ul.append(rigaBando(b));
    $('bandi-ics').hidden = !bandi.some((b) => B.giorni(b.scadenza) >= 0);
  }

  function wireBandi() {
    const box = $('bando-rischi');
    for (const [k, testo] of B.RISCHI) {
      const lab = el('label', 'switch');
      const c = el('input');
      c.type = 'checkbox';
      c.id = `rischio-${k}`;
      c.dataset.rischio = k;
      lab.append(c, el('span', '', testo));
      box.append(lab);
    }
    $('bando-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const rischi = Object.fromEntries([...box.querySelectorAll('input')].map((c) => [c.dataset.rischio, c.checked]));
      const out = B.nuovo({ titolo: $('bando-titolo').value, ente: $('bando-ente').value, scadenza: $('bando-scadenza').value, quota: $('bando-quota').value, link: $('bando-link').value, rischi });
      if (out.errore) return dire('bando-msg', out.errore, 'bad');
      if (bandi.length >= 200) return dire('bando-msg', 'Il tabellone è pieno: togli una partenza vecchia.', 'bad');
      bandi.push(out.bando);
      await salvaBandi();
      $('bando-form').reset();
      $('bando-box').open = false;
      dire('bando-msg', '');
      aperto = out.bando.id;
      renderBandi();
      face.pulse('happy', 1200);
    });
    $('bandi-ics').addEventListener('click', () => scarica('scadenze-bandi.ics', B.ics(bandi), 'text/calendar'));
  }

  // ---- diario di processo -----------------------------------------------------
  let voci = [];
  let foto = ''; // la foto scelta per la pagina che stai scrivendo
  let daEsercizio = '';
  const giornoOggi = () => B.giornoDi();

  function renderDomande() {
    const box = $('diario-domande');
    box.textContent = '';
    D.domandeDi(giornoOggi()).forEach((q, i) => {
      const lab = el('label', 'field');
      const campo = el('input');
      campo.type = 'text';
      campo.maxLength = 600;
      campo.id = `diario-r${i}`;
      lab.append(el('span', '', q), campo);
      box.append(lab);
    });
  }

  async function apriPagina(v, li) {
    const gia = li.querySelector('.pagina');
    if (gia) return gia.remove();
    const p = el('div', 'pagina');
    if (v.foto) {
      const u = await kv.get(`foto:${v.id}`, '');
      if (u) {
        const img = el('img');
        img.alt = 'La foto di quel giorno';
        img.src = u;
        p.append(img);
      }
    }
    if (v.esercizio) p.append(el('p', 'note', `Esercizio: ${v.esercizio}`));
    if (v.nota) p.append(el('p', 'testo', v.nota));
    for (const [q, a] of v.risposte) p.append(el('p', 'note', q), el('p', 'testo', a));
    const via = el('button', 'danger', 'Strappa la pagina');
    via.type = 'button';
    via.addEventListener('click', async () => {
      voci = voci.filter((x) => x.id !== v.id);
      await kv.set('diario', voci);
      await kv.del(`foto:${v.id}`);
      renderDiario();
    });
    p.append(via);
    li.append(p);
  }

  function renderDiario() {
    const c = D.conto(voci);
    $('diario-conto').textContent = c.pagine ? `${c.pagine} ${c.pagine === 1 ? 'pagina' : 'pagine'} in ${c.giorni} ${c.giorni === 1 ? 'giorno' : 'giorni'}.` : 'Il diario è vuoto. La prima pagina è la più difficile.';
    $('diario-scarica').hidden = !c.pagine;
    const ul = $('diario-list');
    ul.textContent = '';
    for (const v of [...voci].sort((a, b) => b.quando - a.quando)) {
      const li = el('li', 'voce');
      const b = el('button', 'voce-testa');
      b.type = 'button';
      const info = el('div', 'info');
      info.append(el('p', 'title', D.dataDi(v.quando)), el('p', 'meta', [v.foto && 'foto', v.esercizio, v.nota || (v.risposte[0] || [])[1]].filter(Boolean).join(' · ')));
      b.append(info);
      b.addEventListener('click', () => apriPagina(v, li));
      li.append(b);
      ul.append(li);
    }
  }

  function wireDiario() {
    $('diario-foto').addEventListener('change', async (e) => {
      const f = e.target.files[0];
      foto = '';
      $('diario-anteprima').hidden = true;
      if (!f) return;
      try {
        foto = await rimpicciolisci(f, { lato: 1280, peso: 420000 });
        $('diario-anteprima').src = foto;
        $('diario-anteprima').hidden = false;
        dire('diario-msg', '');
      } catch (err) {
        dire('diario-msg', err.message, 'bad');
      }
    });
    $('diario-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const risposte = D.domandeDi(giornoOggi()).map((q, i) => [q, $(`diario-r${i}`).value]);
      const out = D.nuovaVoce({ nota: $('diario-nota').value, risposte, foto: !!foto, esercizio: daEsercizio });
      if (out.errore) return dire('diario-msg', out.errore, 'bad');
      if (foto) await kv.set(`foto:${out.voce.id}`, foto);
      voci.push(out.voce);
      await kv.set('diario', voci);
      $('diario-form').reset();
      $('diario-anteprima').hidden = true;
      foto = '';
      daEsercizio = '';
      $('diario-da').hidden = true;
      const n = earn('diario');
      dire('diario-msg', n ? 'Pagina scritta.' : 'Pagina scritta. Le monete del diario arrivano una volta al giorno.', 'good');
      renderDiario();
    });
    $('diario-scarica').addEventListener('click', async () => {
      const immagini = {};
      for (const v of voci) if (v.foto) immagini[v.id] = await kv.get(`foto:${v.id}`, '');
      scarica('diario-di-processo.html', D.pagina(voci, immagini), 'text/html');
    });
  }

  // ---- il tempo di un caffè ---------------------------------------------------
  let minuti = 10;
  let esercizio = null;
  let recenti = [];
  let fine = 0; // quando suona il tempo (0 = fermo)
  let tic = 0;

  function mostraEsercizio() {
    esercizio = proponi(minuti, recenti);
    $('ex-nome').textContent = esercizio.nome;
    $('ex-cosa').textContent = esercizio.cosa;
    $('ex-serve').textContent = `Serve: ${esercizio.serve}. Allena: ${esercizio.allena.toLowerCase()}.`;
    const img = $('ex-opera');
    img.hidden = !esercizio.opera;
    if (esercizio.opera) {
      const o = OPERE[Math.floor(Math.random() * OPERE.length)];
      img.src = `assets/opere/${o.id}.webp`;
      img.alt = `${o.titolo}, ${o.autore}`;
      $('ex-serve').textContent += ` L\u2019opera: ${o.titolo}, ${o.autore}.`;
    }
    $('ex-clock').textContent = orologio(minuti * 60);
    $('ex-diario').hidden = true;
    dire('ex-msg', '');
  }

  function ferma(finito) {
    clearInterval(tic);
    fine = 0;
    $('ex-go').textContent = 'Parti';
    $('ex-altro').disabled = false;
    for (const c of document.querySelectorAll('#ex-durate .chip')) c.disabled = false;
    $('sheet-caffe').classList.remove('in-corso');
    if (!finito) return void ($('ex-clock').textContent = orologio(minuti * 60));
    $('ex-clock').textContent = '00:00';
    if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
    suono.fai('tempo');
    recenti = [esercizio.id, ...recenti.filter((x) => x !== esercizio.id)].slice(0, 8);
    kv.set('esercizi', recenti);
    const n = earn('esercizio', { nota: esercizio.nome });
    dire('ex-msg', n ? 'Tempo. Posa la matita.' : 'Tempo. Posa la matita. Per oggi le monete degli esercizi sono finite, ma il disegno resta.', 'good');
    $('ex-diario').hidden = false;
    face.pulse('happy', 1500);
  }

  function batti() {
    const resta = (fine - Date.now()) / 1000;
    if (resta <= 0) return ferma(true);
    $('ex-clock').textContent = orologio(resta);
  }

  function wireCaffe() {
    const box = $('ex-durate');
    for (const m of DURATE) {
      const c = el('button', 'chip', `${m} minuti`);
      c.type = 'button';
      c.dataset.min = String(m);
      c.setAttribute('aria-pressed', String(m === minuti));
      c.addEventListener('click', () => {
        minuti = m;
        for (const x of box.children) x.setAttribute('aria-pressed', String(x === c));
        mostraEsercizio();
      });
      box.append(c);
    }
    $('ex-altro').addEventListener('click', () => {
      recenti = [esercizio.id, ...recenti].slice(0, 8); // quello scartato non torna subito
      mostraEsercizio();
    });
    $('ex-go').addEventListener('click', () => {
      if (fine) return ferma(false);
      // per le prove automatiche il tempo si può accorciare: ?caffe=secondi
      const prova = Number(new URLSearchParams(location.search).get('caffe'));
      fine = Date.now() + (prova > 0 && prova < 60 ? prova : minuti * 60) * 1000;
      $('ex-go').textContent = 'Ferma';
      $('ex-altro').disabled = true;
      for (const c of box.children) c.disabled = true;
      $('ex-diario').hidden = true;
      $('sheet-caffe').classList.add('in-corso');
      dire('ex-msg', '');
      clearInterval(tic);
      tic = setInterval(batti, 250);
      batti();
    });
    $('ex-diario').addEventListener('click', () => {
      daEsercizio = esercizio.nome;
      $('sheet-caffe').close();
      apri.diario();
    });
    $('sheet-caffe').addEventListener('close', () => fine && ferma(false));
  }

  // ---- distributore -----------------------------------------------------------
  let album = [];
  let respiro = 0;

  function renderShop() {
    $('shop-coins').textContent = String(borsa().monete);
    const ul = $('shop-list');
    ul.textContent = '';
    for (const c of SCAFFALE) {
      const li = el('li');
      const info = el('div', 'info');
      info.append(el('p', 'title', c.nome), el('p', 'meta', c.testo));
      const b = el('button', 'secondary', `${c.costo} ${c.costo === 1 ? 'moneta' : 'monete'}`);
      b.type = 'button';
      b.dataset.cosa = c.id;
      b.disabled = borsa().monete < c.costo;
      b.addEventListener('click', () => prendi(c.id));
      li.append(info, b);
      ul.append(li);
    }
    $('album-conto').textContent = `${album.length} su ${OPERE.length}. Tocca una cartolina per sapere cos\u2019è.`;
    const g = $('album');
    g.textContent = '';
    for (const o of OPERE) {
      const mia = album.includes(o.id);
      const b = el('button', mia ? 'cartolina' : 'cartolina vuota');
      b.type = 'button';
      b.disabled = !mia;
      b.setAttribute('aria-label', mia ? `${o.titolo}, ${o.autore}` : 'Cartolina che non hai ancora');
      if (mia) {
        const img = el('img');
        img.src = `assets/opere/${o.id}.webp`;
        img.alt = '';
        img.loading = 'lazy';
        b.append(img);
        b.addEventListener('click', () => ($('album-card').textContent = `${o.titolo} · ${o.autore} · ${o.anno}${o.museo ? ` · ${o.museo}` : ''}`));
      }
      g.append(b);
    }
  }

  function respira() {
    const box = $('respiro');
    box.hidden = false;
    clearTimeout(respiro);
    const passi = [];
    for (let g = 0; g < GIRI; g++) for (const p of RESPIRO) passi.push(p);
    let i = 0;
    const avanti = () => {
      if (i >= passi.length) {
        box.hidden = true;
        box.removeAttribute('data-passo');
        return dire('shop-msg', 'Fatto. La lattina era vuota, come promesso.', 'good');
      }
      const [testo, secondi] = passi[i];
      box.dataset.passo = String(i % RESPIRO.length);
      $('respiro-testo').textContent = `${testo} · ${secondi}`;
      i += 1;
      respiro = setTimeout(avanti, (fermo() ? 1 : secondi) * (new URLSearchParams(location.search).has('caffe') ? 30 : 1000));
    };
    avanti();
  }

  async function prendi(id) {
    const out = compra(borsa(), id, { album, opere: OPERE.map((o) => o.id), dog: dog.stato });
    if (!out.ok) return dire('shop-msg', out.errore, 'bad');
    speso();
    if (out.cartolina) {
      album.push(out.cartolina);
      await kv.set('album', album);
      const o = OPERE.find((x) => x.id === out.cartolina);
      dire('shop-msg', `È uscita: ${o.titolo}, ${o.autore}.`, 'good');
    } else if (id === 'biscotto') {
      dog.festa();
      dire('shop-msg', dog.stato === 'dorme' ? 'Briciola lo mangia senza aprire gli occhi.' : 'Briciola fa festa. Guardalo, vicino ai tavoli.', 'good');
    } else {
      dire('shop-msg', '');
      respira();
    }
    renderShop();
  }

  const apri = {
    bandi: () => (renderBandi(), $('sheet-bandi').showModal()),
    diario: () => {
      renderDomande();
      renderDiario();
      $('diario-da').hidden = !daEsercizio;
      $('diario-da').textContent = daEsercizio ? `Dall\u2019esercizio «${daEsercizio}».` : '';
      dire('diario-msg', '');
      $('sheet-diario').showModal();
    },
    caffe: () => (mostraEsercizio(), $('sheet-caffe').showModal()),
    shop: () => {
      dire('shop-msg', '');
      $('album-card').textContent = '';
      $('respiro').hidden = true;
      renderShop();
      $('sheet-shop').showModal();
    },
  };

  return {
    apri,
    async carica() {
      bandi = await kv.get('bandi', []);
      voci = await kv.get('diario', []);
      recenti = await kv.get('esercizi', []);
      album = await kv.get('album', []);
      wireBandi();
      wireDiario();
      wireCaffe();
      $('sheet-shop').addEventListener('close', () => clearTimeout(respiro));
    },
    // quello che esce con «Esporta i miei dati» (le foto del diario restano fuori: pesano troppo)
    dati: () => ({ bandi, diario: voci, cartoline: album }),
    prossima: () => B.ordina(bandi).find((b) => B.giorni(b.scadenza) >= 0) || null,
  };
}
