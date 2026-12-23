// Bar 3000 (rete Alveare) — interfaccia. Tutto il testo che arriva da fonti, alveare o web viene scritto
// nella pagina come testo semplice (mai come HTML), così un contenuto ostile non può eseguire nulla.

import { kv, sources, wipe } from './db.js';
import { Index, chunkText, sanitize, disinnesca } from './search.js';
import { learnStyle, styleInstruction, describeStyle, detectMood } from './style.js';
import { createCinema } from './cinema.js';
import { nextCurio } from './curios.js';
import * as hive from './hive.js';
import * as llm from './llm.js';
import { searchWeb, hostOf } from './web.js';
import { REGOLE, nuovaBorsa, guadagna, minuto, attinte, impronta } from './monete.js';
import { createDen } from './bisca.js';
import { createDog } from './cane.js';
import { APERTURA, VOCI } from './guida.js';
import * as scintilla from './scintilla.js';
import { pericolo, risposta } from './tutela.js';
import { scarica } from './scarica.js';
import { createAttrezzi } from './attrezzi.js';
import { createCrit } from './crit.js';
import { createSuono } from './suono.js';
import { SCAFFALE } from './negozio.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};

const MAX_FILE = 2 * 1024 * 1024;
const MIN_COIN_TEXT = 200; // una fonte vale monete solo se dentro c'è qualcosa da leggere
const DEFAULTS = { nick: '', engine: 'auto', model: 'gemma-4-E2B-it', adapt: true, slang: true, still: false, receipts: true, suoni: true, tre: true };
// Su iPhone e iPad il browser chiude le pagine che usano molta memoria: i modelli grandi non partono.
// La copia di prova (strumenti/artefatto.mjs) gira dove non c'è un nodo né la rete: usa un nodo di prova nel browser.
const PROVA = !!document.querySelector('meta[name="alveare:prova"]');
const IS_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const state = {
  settings: { ...DEFAULTS },
  scopes: { mine: true, hive: true, web: false },
  list: [],
  index: new Index(),
  node: { url: '', key: '' },
  info: null,
  identity: null,
  head: null,
  chainError: '',
  locked: false,
  myMessages: [],
  profile: null,
  thread: [],
  busy: false,
  deviceCached: false,
  borsa: nuovaBorsa(), // le monete
  carte: {}, // quanto conosci ogni opera delle flash card
  spark: null, // seduta della modalità idee, quando è aperta
};

const face = createCinema($('face'));
const suono = createSuono(); // musica e rumori: partono al primo tocco, si spengono dalle impostazioni
const dog = createDog($('face'));

// ---- indice ------------------------------------------------------------
function indexSource(src) {
  state.index.removeSource(src.id);
  chunkText(src.text).forEach((text, i) => {
    state.index.add({ id: `${src.id}#${i}`, sourceId: src.id, scope: src.scope, title: src.title, origin: src.origin || '', nick: src.nick || '', author: src.author || '', text });
  });
}

async function loadSources() {
  state.list = await sources.all();
  state.index = new Index();
  state.list.forEach(indexSource);
  // libri sulla libreria = fonti tue; bottiglie dietro il banco = fonti dell'alveare
  face.setCounts({ mine: state.list.filter((s) => s.scope === 'mine').length, hive: state.list.filter((s) => s.scope === 'hive').length });
}

// ---- stato in alto -----------------------------------------------------
async function engineKind() {
  const want = state.settings.engine;
  const nodeLlm = !!(state.info && state.info.llm) && navigator.onLine !== false;
  if (want === 'none') return 'none';
  if (want === 'node') return nodeLlm ? 'node' : state.deviceCached ? 'device' : 'none';
  if (want === 'device') return state.deviceCached || llm.deviceReady() ? 'device' : 'none';
  return nodeLlm ? 'node' : state.deviceCached || llm.deviceReady() ? 'device' : 'none';
}

async function renderStatus() {
  const kind = await engineKind();
  const model = llm.MODELS.find((m) => m.id === state.settings.model);
  const who = kind === 'node' ? `PC di casa · ${state.info.llm}` : kind === 'device' ? `Sul telefono · ${model ? model.name : ''}` : 'Solo frasi dalle fonti';
  const mine = state.list.filter((s) => s.scope === 'mine').length;
  const hiveN = state.list.length - mine;
  const parts = [who];
  if (navigator.onLine === false) parts.push('offline');
  if (state.chainError) parts.push('catena non valida');
  else if (state.info && state.locked) parts.push('alveare: serve il codice invito');
  else if (state.info && state.head) parts.push(`alveare: blocco ${state.head.n} ✓`);
  parts.push(`${mine} ${mine === 1 ? 'libro' : 'libri'} · ${hiveN} ${hiveN === 1 ? 'bottiglia' : 'bottiglie'}`);
  $('status').textContent = parts.join(' · ');
  const hiveChip = document.querySelector('[data-scope="hive"]');
  hiveChip.disabled = !state.list.some((s) => s.scope === 'hive');
}

// ---- conversazione -----------------------------------------------------
function renderAnswer(node, text, passages, dubbi = []) {
  node.textContent = '';
  // le frasi che non stanno nelle fonti restano leggibili ma sbiadite
  const dubbia = dubbi.find((d) => d && text.includes(d));
  if (dubbia) {
    const i = text.indexOf(dubbia);
    const resto = dubbi.filter((d) => d !== dubbia);
    for (const [pezzo, classe] of [[text.slice(0, i), ''], [dubbia, 'dubbio'], [text.slice(i + dubbia.length), '']]) {
      if (!pezzo) continue;
      const span = el('span', classe);
      renderAnswer(span, pezzo, passages, classe ? [] : resto);
      node.append(span);
    }
    return;
  }
  const parts = text.split(/(\[\d{1,2}\])/g);
  for (const part of parts) {
    const m = /^\[(\d{1,2})\]$/.exec(part);
    const p = m && passages[Number(m[1]) - 1];
    if (p) {
      const b = el('button', 'ref', m[1]);
      b.type = 'button';
      b.setAttribute('aria-label', `Fonte ${m[1]}: ${p.title}`);
      b.addEventListener('click', () => openCite(p, m[1]));
      node.append(b);
    } else if (part) {
      // **così** diventa grassetto, creato come elemento: mai come HTML
      for (const bit of part.split(/(\*\*[^*\n]+\*\*)/g)) {
        if (/^\*\*[^*]+\*\*$/.test(bit)) node.append(el('b', '', bit.slice(2, -2)));
        else if (bit) node.append(document.createTextNode(bit));
      }
    }
  }
}

function renderCites(box, text, passages) {
  box.textContent = '';
  const cited = new Set([...text.matchAll(/\[(\d{1,2})\]/g)].map((m) => Number(m[1])));
  passages.forEach((p, i) => {
    if (cited.size && !cited.has(i + 1)) return;
    const b = el('button', 'cite');
    b.type = 'button';
    b.append(el('b', '', String(i + 1)), el('span', '', p.title), el('small', '', p.label));
    b.addEventListener('click', () => openCite(p, i + 1));
    box.append(b);
  });
}

function openCite(p, n) {
  $('cite-title').textContent = `${n}. ${p.title}`;
  $('cite-meta').textContent = [p.label, p.origin].filter(Boolean).join(' · ');
  $('cite-text').textContent = p.text;
  const link = $('cite-link');
  if (p.url && /^https?:\/\//.test(p.url)) {
    link.href = p.url;
    link.hidden = false;
  } else link.hidden = true;
  $('sheet-cite').showModal();
}

function addTurn(turn) {
  const box = el('article', 'turn');
  box.append(el('p', 'q', turn.q));
  const a = el('p', 'a');
  const cites = el('div', 'cites');
  box.append(a);
  if (turn.tag) box.append(el('span', 'tag', turn.tag));
  box.append(cites);
  renderAnswer(a, turn.a, turn.passages, turn.dubbi);
  renderCites(cites, turn.a, turn.passages);
  $('thread').append(box);
  return { box, a, cites };
}

function renderThread() {
  const t = $('thread');
  t.textContent = '';
  if (!state.thread.length) {
    const empty = el('div', 'empty');
    empty.append(el('p', '', 'Chiedi. Rispondo da quello che so e ti dico da chi l\u2019ho saputo. Sono un\u2019intelligenza artificiale: non sono creativo, rimescolo quello che conosco. Se ti serve un\u2019idea, ti do un metodo per trovarla tu.'));
    t.append(empty);
    return;
  }
  state.thread.forEach(addTurn);
  t.scrollTop = t.scrollHeight;
}

const labelOf = (d) => (d.scope === 'mine' ? 'tua' : `alveare · ${d.nick || hive.shortKey(d.author)}`);

async function ask(question) {
  if (state.busy) return;
  // Prima di tutto la vita: niente modello, niente cronologia, niente nodo.
  const grave = pericolo(question);
  if (grave) return soccorso(grave);
  // La modalità idee non passa dal modello: è un metodo a domande, e le idee le mette la persona.
  if (state.spark) return sparkTurn(question);
  if (scintilla.chiedeSeCreativo(question)) return sayPlain(question, `${scintilla.ONESTO}\n\nSe vuoi provare, scrivi «mi serve un\u2019idea».`, 'unsure');
  if (scintilla.chiedeSePersona(question)) return sayPlain(question, scintilla.PERSONA);
  if (scintilla.vuoleIdee(question)) return startSpark(question);
  state.busy = true;
  $('send').disabled = true;

  state.myMessages.push(question);
  state.myMessages = state.myMessages.slice(-200);
  await kv.set('myMessages', state.myMessages);
  state.profile = learnStyle(state.myMessages);

  const mood = detectMood(question);
  talk(true); // ci sediamo al banco: il barista viene in primo piano
  face.set(mood === 'stress' ? 'care' : 'think');

  if (!state.thread.length) $('thread').textContent = '';
  const turn = { q: question, a: '', passages: [], tag: '', t: Date.now() };
  const view = addTurn(turn);
  view.a.classList.add('waiting');
  view.a.textContent = 'Cerco…';
  $('thread').scrollTop = $('thread').scrollHeight;

  const scopes = new Set(['mine', 'hive'].filter((s) => state.scopes[s]));
  // Il filo del discorso: solo le battute dell'ultima mezz'ora.
  const storia = state.thread.filter((t) => t.a && !t.fissa && Date.now() - t.t < 30 * 60000).slice(-2);
  const passages = state.index.search(llm.domandaIntera(question, storia), scopes, 4).map(({ doc }) => ({
    title: doc.title,
    text: doc.text,
    label: labelOf(doc),
    origin: doc.origin,
    cellId: doc.scope === 'hive' ? doc.sourceId.replace(/^hive:/, '') : '',
    from: doc.scope === 'hive' ? doc.nick || hive.shortKey(doc.author) : '',
  }));

  const notes = [];
  if (state.scopes.web) {
    if (navigator.onLine === false) notes.push('Web non disponibile: sei offline');
    else {
      view.a.textContent = `Cerco sul web: «${question.slice(0, 80)}»…`;
      try {
        const found = await searchWeb(question, state.node, !!state.info);
        for (const r of found.slice(0, 3)) {
          passages.push({ title: sanitize(r.title).slice(0, 200), text: sanitize(r.text).slice(0, 1200), label: hostOf(r.url), origin: r.url, url: r.url });
        }
      } catch (e) {
        notes.push('Web non raggiungibile');
      }
    }
  }
  turn.passages = passages;

  if (passages.some((p) => disinnesca(p.text).tolto)) notes.push('In una fonte c\u2019erano ordini per me: li ho saltati');

  let kind = await engineKind();
  const styleOn = state.settings.adapt;
  const style = styleOn ? styleInstruction(state.profile, { slang: state.settings.slang, examples: kind === 'device' }) : '';
  const onText = (text) => {
    view.a.classList.remove('waiting');
    renderAnswer(view.a, text, passages);
    $('thread').scrollTop = $('thread').scrollHeight;
  };

  try {
    if (kind === 'device' && !llm.deviceReady()) {
      view.a.textContent = 'Accendo il modello…';
      await llm.loadDevice(state.settings.model);
    }
    if (kind !== 'none') view.a.textContent = 'Penso…';
    const r = await llm.answer({ engineKind: kind, node: state.node, question, passages, style, mood, history: storia, onText });
    if (!r.text) throw new Error('risposta vuota');
    turn.a = r.text;
    turn.dubbi = r.dubbi;
    if (r.perso) notes.push('Il modello è uscito dalle fonti: ti mostro le loro frasi');
    else if (r.dubbi.length) notes.push('Sbiadito: nelle fonti non lo trovo');
  } catch (e) {
    notes.push(kind === 'node' ? 'Il PC di casa non risponde: ti mostro le frasi delle fonti' : 'Il modello non è partito: ti mostro le frasi delle fonti');
    kind = 'none';
    turn.a = llm.extractive({ question, passages, mood });
    onText(turn.a);
  }

  if (kind !== 'none' && !passages.length) notes.push('Senza fonti: verifica');
  turn.tag = notes.join(' · ');
  view.a.classList.remove('waiting');
  renderAnswer(view.a, turn.a, passages, turn.dubbi);
  renderCites(view.cites, turn.a, passages);
  if (turn.tag) view.box.insertBefore(el('span', 'tag', turn.tag), view.cites);

  state.thread.push(turn);
  state.thread = state.thread.slice(-30);
  await kv.set('thread', state.thread);

  earn('domanda');
  thank(turn.a, passages);

  if (mood === 'stress') face.pulse('care', 3500);
  else if (!passages.length) face.pulse('unsure', 2600);
  else face.pulse('happy', mood === 'joy' ? 2600 : 1500);

  state.busy = false;
  $('send').disabled = false;
  renderStyle();
  $('thread').scrollTop = $('thread').scrollHeight;
}

// Qualcuno sta male o è in pericolo: parole fisse e numeri da chiamare. Non resta traccia da nessuna parte.
function soccorso(tipo) {
  talk(true);
  face.set('care');
  if (!state.thread.length) $('thread').textContent = '';
  const { testo, numeri } = risposta(tipo);
  const box = el('article', 'turn soccorso');
  box.append(el('p', 'a', testo));
  const lista = el('div', 'numeri');
  for (const n of numeri) {
    const a = el('a', 'numero');
    a.href = `tel:${n.tel}`;
    a.append(el('b', '', n.mostra || n.tel), el('span', '', `${n.nome} · ${n.quando}`));
    lista.append(a);
  }
  box.append(lista, el('p', 'piano', 'Quello che hai scritto non l\u2019ho salvato e non è uscito da qui. Se era per un lavoro, chiedimelo con altre parole.'));
  $('thread').append(box);
  $('thread').scrollTop = $('thread').scrollHeight;
}

// Una risposta che non viene dalle fonti: la dice il barista così com'è.
async function sayPlain(q, a, pose = 'happy') {
  talk(true);
  if (!state.thread.length) $('thread').textContent = '';
  const turn = { q, a, passages: [], tag: '', t: Date.now(), fissa: true };
  addTurn(turn);
  state.thread.push(turn);
  state.thread = state.thread.slice(-30);
  await kv.set('thread', state.thread);
  face.pulse(pose, 2200);
  $('thread').scrollTop = $('thread').scrollHeight;
}

// ---- modalità idee -----------------------------------------------------
// Il barista non inventa: propone un metodo e fa domande. Si apre dal globo o chiedendo un'idea.
function startSpark(question = '') {
  state.spark = scintilla.nuovaSeduta();
  $('q').placeholder = 'Rispondi';
  if (question && question.trim().split(/\s+/).length > 6) return sparkTurn(question, `${scintilla.ONESTO}\n\n`);
  return sayPlain(question || 'Mi serve un\u2019idea', `${scintilla.ONESTO}\n\nA cosa stai lavorando? Bastano due righe.`, 'listen');
}

function sparkTurn(text, prima = '') {
  const out = scintilla.rispondi(state.spark, text);
  if (out.chiusa) {
    state.spark = null;
    $('q').placeholder = 'Chiedi';
  }
  if (out.finita) earn('idea', { nota: 'Metodo creativo' });
  return sayPlain(text, prima + out.testo, out.finita ? 'happy' : 'think');
}

// ---- monete ------------------------------------------------------------
function renderCoins() {
  $('coins').textContent = String(state.borsa.monete);
}

// Fa vedere che sono entrate monete: il numero sale, esce un «+N» e la cassa sul banco sobbalza.
function showGain(n) {
  kv.set('borsa', state.borsa);
  renderCoins();
  const hud = $('hud');
  $('coin-pop').textContent = `+${n}`;
  hud.classList.remove('gain');
  void hud.offsetWidth; // fa ripartire l'animazione
  hud.classList.add('gain');
  suono.fai('moneta');
  const till = document.querySelector('.s-cassa');
  till.classList.remove('incasso');
  void till.offsetWidth;
  till.classList.add('incasso');
}

function earn(tipo, opts) {
  const n = guadagna(state.borsa, tipo, opts);
  if (n) showGain(n);
  return n;
}

// La Guida sul banco: le voci spiegano a cosa serve ogni cosa del bar.
function renderGuide() {
  const text = $('guide-text');
  const index = $('guide-index');
  const go = $('guide-go');
  text.textContent = APERTURA;
  index.textContent = '';
  go.hidden = true;
  for (const [name, body, act] of VOCI) {
    const li = el('li');
    const b = el('button', 'entry', name);
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      for (const x of index.querySelectorAll('.entry')) x.setAttribute('aria-pressed', String(x === b));
      text.textContent = body;
      // dalla voce si può andare dritti alla cosa: serve a chi non riesce a toccarla nella scena
      go.hidden = !act;
      go.dataset.act = act || '';
      go.textContent = `Apri: ${name.toLowerCase()}`;
      text.scrollIntoView({ block: 'nearest' });
    });
    li.append(b);
    index.append(li);
  }
}

// Il menù: la parte dei punti. Davanti quello che si incassa (con i puntini, come sui menù veri), dietro quello che si prende.
function riga(nome, prezzo, sotto = '') {
  const li = el('li');
  const su = el('p', 'piatto');
  su.append(el('span', 'nome', nome), el('span', 'puntini'), el('span', 'prezzo', prezzo));
  li.append(su);
  if (sotto) li.append(el('p', 'sotto', sotto));
  return li;
}
function renderMenu() {
  $('menu-coins').textContent = String(state.borsa.monete);
  $('menu').classList.remove('girato');
  const rules = $('till-rules');
  rules.textContent = '';
  for (const [tipo, r] of Object.entries(REGOLE)) {
    const fatte = state.borsa.conti[tipo] || 0;
    rules.append(riga(r.testo, `+${r.quanto}`, r.tetto ? `oggi ${Math.min(fatte, r.tetto)} su ${r.tetto}` : ''));
  }
  const spende = $('menu-spende');
  spende.textContent = '';
  for (const c of SCAFFALE) spende.append(riga(c.nome, String(c.costo), c.testo));
}

// Se una fonte dell'alveare è servita, lo si dice al nodo: chi l'ha condivisa prende monete.
// Parte solo un «questa fonte mi è servita oggi», firmato: non la domanda.
function thank(answer, passages) {
  if (!state.settings.receipts || !state.info || !state.identity) return;
  const cited = new Set([...answer.matchAll(/\[(\d{1,2})\]/g)].map((m) => Number(m[1])));
  const ids = [...new Set(passages.filter((p, i) => p.cellId && (!cited.size || cited.has(i + 1))).map((p) => p.cellId))];
  if (ids.length) hive.reportUse(state.node, state.identity, ids).catch(() => {});
}

// ---- fonti -------------------------------------------------------------
function sourceMeta(s) {
  if (s.scope === 'hive') return `alveare · ${s.nick || hive.shortKey(s.author)}${s.block ? ` · blocco ${s.block}` : ''}`;
  if (s.shared === 'pending') return 'tua · in attesa di approvazione';
  if (s.cellId) return `tua · condivisa${s.block ? ` · blocco ${s.block}` : ''}`;
  return 'solo tua';
}

function renderSources() {
  const ul = $('source-list');
  ul.textContent = '';
  const sorted = [...state.list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  for (const s of sorted) {
    const li = el('li');
    const info = el('div', 'info');
    info.append(el('p', 'title', s.title), el('p', 'meta', sourceMeta(s)));
    li.append(info);
    if (s.scope === 'mine') {
      const share = el('button', 'secondary', s.cellId ? 'Ritira' : 'Condividi');
      share.type = 'button';
      share.addEventListener('click', () => (s.cellId ? unshare(s) : share_(s)).then(refreshSources));
      const del = el('button', 'danger', 'Elimina');
      del.type = 'button';
      del.addEventListener('click', () => removeSource(s).then(refreshSources));
      li.append(share, del);
    }
    ul.append(li);
  }
}

async function refreshSources() {
  await loadSources();
  renderSources();
  renderStatus();
}

function srcMsg(text, kind) {
  const m = $('src-msg');
  m.textContent = text;
  m.className = `note ${kind || ''}`;
}

async function share_(s) {
  if (!state.info) return srcMsg('Collega prima un nodo dell\u2019alveare, nella scheda Tu.', 'bad');
  if (!state.identity) return srcMsg('Per condividere serve una connessione sicura (https) e un browser recente.', 'bad');
  try {
    const out = await hive.publish(state.node, state.identity, s, state.settings.nick);
    s.cellId = out.cellId;
    s.shared = out.status;
    await sources.put(s);
    srcMsg(out.status === 'pending' ? 'Inviata: un amministratore la controlla prima di pubblicarla.' : 'Condivisa con l\u2019alveare.', 'good');
    if (s.text.length >= MIN_COIN_TEXT) earn('condivisa', { ref: impronta(s.text), nota: s.title });
    await doSync();
  } catch (e) {
    srcMsg(`Non condivisa: ${e.message}`, 'bad');
  }
}

async function unshare(s) {
  try {
    if (state.info && state.identity) await hive.unpublish(state.node, state.identity, s.cellId);
    delete s.cellId;
    delete s.shared;
    delete s.block;
    await sources.put(s);
    srcMsg('Ritirata. Gli altri dispositivi la tolgono alla prossima sincronizzazione.', 'good');
    await doSync();
  } catch (e) {
    srcMsg(`Non ritirata: ${e.message}`, 'bad');
  }
}

async function removeSource(s) {
  if (s.cellId) await unshare(s);
  await sources.del(s.id);
}

async function readFile(file) {
  if (file.size > MAX_FILE) throw new Error('Il file supera 2 MB.');
  const text = await file.text();
  if (text.includes('\u0000')) throw new Error('Non sembra un file di testo.');
  return sanitize(text);
}

async function onAddSource(ev) {
  ev.preventDefault();
  let text = sanitize($('src-text').value).trim();
  const file = $('src-file').files[0];
  try {
    if (file) text = (text ? text + '\n\n' : '') + (await readFile(file)).trim();
  } catch (e) {
    return srcMsg(e.message, 'bad');
  }
  const title = $('src-title').value.trim() || (file ? file.name.replace(/\.[^.]+$/, '') : '');
  if (!title || !text) return srcMsg('Servono un titolo e un testo.', 'bad');
  const wantShare = $('src-share').checked;
  if (wantShare && text.length > 20000) return srcMsg('Per l\u2019alveare il limite è 20.000 caratteri a fonte: dividi il testo.', 'bad');
  const src = {
    id: `mine:${crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(16).slice(2)}`,
    scope: 'mine',
    title: sanitize(title).slice(0, 200),
    text,
    origin: sanitize($('src-origin').value).trim().slice(0, 300),
    createdAt: Date.now(),
  };
  await sources.put(src);
  srcMsg('Aggiunta. Resta solo su questo dispositivo.', 'good');
  if (text.length >= MIN_COIN_TEXT) earn('fonte', { ref: impronta(text), nota: src.title });
  if (wantShare) await share_(src);
  ev.target.reset();
  $('share-note').hidden = true;
  await refreshSources();
  face.pulse('happy', 1200);
  if (!state.thread.length) renderThread();
}

// ---- alveare -----------------------------------------------------------
async function doSync() {
  if (!state.node.url) return;
  state.info = await hive.nodeInfo(state.node);
  if (!state.info) return renderStatus();
  try {
    const out = await hive.sync(state.node, state.identity);
    state.head = out.head;
    state.chainError = out.error || '';
    state.locked = out.locked;
    for (const a of out.added) {
      if (!a.mine) continue;
      const mine = state.list.find((s) => s.cellId === a.cellId) || (await sources.all()).find((s) => s.cellId === a.cellId);
      if (mine) {
        mine.block = a.n;
        mine.shared = 'published';
        await sources.put(mine);
      }
    }
    if (out.added.length || out.removed.length) await loadSources();
    // quante volte le tue fonti condivise sono servite a qualcuno: ogni volta nuova sono monete
    const mie = state.list.filter((s) => s.scope === 'mine' && s.cellId);
    if (mie.length && state.identity) {
      const counts = await hive.fetchUses(state.node, mie.map((s) => s.cellId));
      const n = attinte(state.borsa, counts, Object.fromEntries(mie.map((s) => [s.cellId, s.title])));
      if (n) showGain(n);
    }
  } catch (e) {
    // nodo non raggiungibile: si continua con la copia locale
  }
  renderStatus();
  renderChain();
  if ($('sheet-sources').open) renderSources();
}

function renderChain() {
  const m = $('chain-msg');
  if (state.chainError) {
    m.textContent = state.chainError;
    m.className = 'note bad';
  } else if (state.head && state.head.n) {
    m.textContent = `Catena dell'alveare: ${state.head.n} blocchi verificati su questo dispositivo · impronta ${state.head.hash.slice(0, 12)}…`;
    m.className = 'note';
  } else m.textContent = '';
}

async function saveNode() {
  const url = $('node-url').value.trim().replace(/\/$/, '');
  const msg = $('node-msg');
  if (url && !/^https?:\/\//.test(url)) {
    msg.textContent = 'L\u2019indirizzo deve iniziare con https://';
    msg.className = 'note bad';
    return;
  }
  const node = { url, key: $('node-key').value };
  msg.textContent = 'Provo…';
  msg.className = 'note';
  const info = url ? await hive.nodeInfo(node) : null;
  if (url && !info) {
    msg.textContent = 'Nessun nodo risponde a questo indirizzo.';
    msg.className = 'note bad';
    return;
  }
  state.node = node;
  state.info = info;
  await kv.set('node', node);
  msg.textContent = url ? 'Collegato.' : 'Nodo scollegato.';
  msg.className = 'note good';
  await doSync();
  if (state.chainError) {
    msg.textContent = state.chainError;
    msg.className = 'note bad';
  } else if (state.locked) {
    msg.textContent = 'Il nodo risponde, ma il codice invito manca o è sbagliato.';
    msg.className = 'note bad';
  }
  renderEngine();
}

// ---- impostazioni ------------------------------------------------------
async function saveSettings() {
  await kv.set('settings', state.settings);
  renderStatus();
}

function renderStyle() {
  $('style-msg').textContent = describeStyle(state.profile);
}

async function renderEngine() {
  $('node-llm').textContent = state.info && state.info.llm ? `· ${state.info.llm}` : '· non collegato';
  for (const r of document.querySelectorAll('input[name="engine"]')) r.checked = r.value === state.settings.engine;
  const gpu = await llm.gpuSupport();
  const sel = $('model');
  sel.textContent = '';
  for (const m of llm.MODELS) {
    const o = el('option', '', `${m.name} — ${m.note}`);
    o.value = m.id;
    o.selected = m.id === state.settings.model;
    sel.append(o);
  }
  const msg = $('model-msg');
  const btn = $('model-get');
  if (!gpu.ok || PROVA) {
    btn.disabled = true;
    sel.disabled = true;
    msg.textContent = PROVA
      ? 'In questa pagina di prova il modello non si può scaricare: il barista risponde con le frasi delle fonti. Nell\u2019app vera gira sul telefono o sul PC di casa.'
      : 'Questo browser non ha WebGPU: il modello sul telefono non può girare qui. Usa il PC di casa o le frasi dalle fonti.';
    return;
  }
  state.deviceCached = await llm.isDownloaded(state.settings.model);
  btn.textContent = state.deviceCached ? 'Rimuovi dal telefono' : 'Scarica';
  btn.disabled = false;
  msg.className = 'note';
  if (IS_IOS && state.settings.model !== 'Qwen3.5-0.8B' && !state.deviceCached) {
    btn.disabled = true;
    msg.textContent = 'Su iPhone e iPad il browser non regge questo modello. Usa il PC di casa. Il modello leggero ci sta, ma sbaglia spesso: meglio le frasi dalle fonti.';
  } else if (IS_IOS && !state.deviceCached) {
    msg.textContent = 'Su iPhone e iPad il browser potrebbe chiudersi anche con il modello leggero. La strada sicura è il PC di casa.';
  } else {
    msg.textContent = state.deviceCached ? 'Scaricato: funziona anche offline.' : 'Si scarica una volta sola. Meglio in Wi-Fi.';
  }
  renderStatus();
}

async function onModelButton() {
  const btn = $('model-get');
  const bar = $('model-bar');
  const msg = $('model-msg');
  btn.disabled = true;
  try {
    if (state.deviceCached) {
      await llm.removeDevice(state.settings.model);
      state.deviceCached = false;
    } else {
      bar.hidden = false;
      await llm.loadDevice(state.settings.model, (p) => {
        bar.value = p;
        msg.textContent = `Scarico… ${Math.round(p * 100)}%`;
      });
      state.deviceCached = true;
    }
  } catch (e) {
    msg.textContent = `Non riuscito: ${e.message}`;
    msg.className = 'note bad';
  }
  bar.hidden = true;
  btn.disabled = false;
  await renderEngine();
}

async function exportData() {
  const data = {
    esportato: new Date().toISOString(),
    impostazioni: state.settings,
    fonti: state.list.filter((s) => s.scope === 'mine'),
    conversazione: state.thread,
    stile: state.profile,
    monete: state.borsa,
    carte: state.carte,
    ...attrezzi.dati(),
    chiavePubblica: state.identity ? state.identity.pub : null,
  };
  await scarica('bar3000-i-miei-dati.json', JSON.stringify(data, null, 2));
}

// Cancellare tutto chiede due tocchi: il primo arma il pulsante, il secondo cancella.
let wipeArmed = 0;
async function wipeAll() {
  const b = $('wipe');
  if (!wipeArmed) {
    b.textContent = 'Tocca ancora per cancellare';
    $('wipe-msg').hidden = false;
    wipeArmed = setTimeout(() => {
      wipeArmed = 0;
      b.textContent = 'Cancella tutto';
      $('wipe-msg').hidden = true;
    }, 6000);
    return;
  }
  clearTimeout(wipeArmed);
  await wipe();
  if (globalThis.caches) for (const k of await caches.keys()) if (k.startsWith('alveare-')) await caches.delete(k);
  location.reload();
}

// ---- viste -----------------------------------------------------------------
// Al banco (primo piano del barista, con l'ultima risposta accanto) oppure nel bar (vista dall'alto).
const app = document.querySelector('.app');
// Dove sta sullo schermo un oggetto, in percentuale di chi lo contiene: da lì parte lo zoom.
function dove(nome, dentro) {
  const spot = document.querySelector(`.spot-${nome}`);
  const s = spot ? spot.getBoundingClientRect() : { width: 0 };
  if (!s.width) return ''; // l'oggetto da qui non si vede: niente zoom
  const r = dentro.getBoundingClientRect();
  const x = ((s.x + s.width / 2 - r.x) / r.width) * 100, y = ((s.y + s.height / 2 - r.y) / r.height) * 100;
  return `${x.toFixed(1)}% ${y.toFixed(1)}%`;
}
function talk(on) {
  if (on) $('face').style.transformOrigin = dove('barista', $('face')) || '50% 50%';
  app.classList.toggle('talking', on);
  suono.luogo(on ? 'banco' : 'bar');
  if (!on) {
    $('thread').scrollTop = $('thread').scrollHeight;
    if (state.spark) {
      state.spark = null; // alzarsi dal banco chiude il metodo
      $('q').placeholder = 'Chiedi';
    }
  }
}

// I tavoli del retro: ci si siede e la scena passa in primo piano.
const den = createDen({
  $,
  el,
  earn,
  progressi: state.carte,
  save: () => kv.set('carte', state.carte),
  onClose: () => (app.classList.remove('at-den'), suono.luogo('bar')),
  suono,
});
// Gli attrezzi di tutti i giorni (bandi, diario, esercizi a tempo, distributore) e la stanza del crit.
const attrezzi = createAttrezzi({
  $,
  el,
  kv,
  earn,
  borsa: () => state.borsa,
  speso: () => {
    kv.set('borsa', state.borsa);
    renderCoins();
    suono.fai('spesa');
  },
  dog,
  face,
  suono,
  fermo: () => state.settings.still,
});
const crit = createCrit({ $, el, kv, earn, face, stato: () => ({ node: state.node, info: state.info, identity: state.identity, nick: state.settings.nick }) });

function sit(chi) {
  $('face').style.transformOrigin = dove(chi === 'robot' ? 'quiz' : 'den', $('face')) || '50% 50%';
  den.open(chi);
  app.classList.add('at-den');
  suono.luogo('bisca');
  if (chi === 'robot') suono.fai('robot');
}

// Se resti fermo per un po', gli oggetti che si toccano si illuminano: così si capisce cosa si può toccare.
let hintTimer = 0;
let idleTimer = 0;
function hint() {
  $('face').classList.add('hints');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => $('face').classList.remove('hints'), 3600);
}
function restartIdle(first) {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    const busy = app.classList.contains('talking') || app.classList.contains('at-den') || document.querySelector('dialog[open]') || !$('curio').hidden;
    if (!busy && !document.hidden) hint();
    restartIdle(false);
  }, first ? 7000 : 24000);
}

// Il delfino: una curiosità sull'arte a ogni tocco.
let lastCurio = -1;
function curio() {
  const c = nextCurio(lastCurio);
  lastCurio = c.index;
  const box = $('curio');
  $('curio-when').textContent = c.when;
  $('curio-text').textContent = c.text;
  // il fumetto sta sopra al delfino
  const [x, y] = dove('dolphin', document.querySelector('.photo')).split('% ').map(parseFloat);
  box.style.left = x ? `${Math.max(9, Math.min(28, x - 12))}%` : '';
  box.style.bottom = x ? `${Math.min(70, 100 - y + 8)}%` : '';
  box.hidden = false;
  box.classList.remove('pop');
  void box.offsetWidth; // fa ripartire l'animazione
  box.classList.add('pop');
  if (navigator.vibrate) navigator.vibrate(8);
  suono.fai('delfino');
  earn('curiosita');
}

// Zoom della scena verso un oggetto mentre la sua scheda è aperta: l'oggetto sale nella parte che la scheda lascia libera.
function zoomTo(name) {
  const stage = $('face');
  const qui = dove(name, stage.querySelector('.photo'));
  // aperto dalla Guida mentre si guarda l'altro lato: la sala si gira verso il suo oggetto
  if (!qui) return void face.turn(face.side === 'a' ? 'b' : 'a');
  const [x, y] = qui.split('% ').map(parseFloat);
  stage.style.setProperty('--qui', qui);
  stage.style.setProperty('--sale', `${((50 - x) * 0.7).toFixed(1)}%, ${(27 - y).toFixed(1)}%`);
  stage.dataset.zoom = 'qui';
}

// ---- cronologia e archivio ----------------------------------------------
// Lo scontrino: la cronologia come la stamperebbe la cassa. Ogni riga è una domanda; toccarla la rifà.
// In fondo gli ultimi incassi e il totale delle monete, come su uno scontrino vero.
function renderHistory() {
  const ol = $('history-list');
  ol.textContent = '';
  $('scontrino-data').textContent = new Date().toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' });
  $('scontrino-n').textContent = String(state.thread.length);
  $('till-coins').textContent = String(state.borsa.monete);
  if (!state.thread.length) ol.append(el('li', 'vuoto', 'Ancora nessuna domanda: il rotolo è nuovo.'));
  [...state.thread].reverse().forEach((t, i) => {
    const li = el('li');
    const b = el('button', 'riga');
    b.type = 'button';
    b.setAttribute('aria-label', `Rifai la domanda: ${t.q}`);
    const ora = t.t ? new Date(t.t).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : '';
    b.append(el('span', 'num', String(state.thread.length - i).padStart(2, '0')), el('span', 'title', t.q), el('span', 'ora', ora));
    b.addEventListener('click', () => {
      $('sheet-history').close();
      ask(t.q);
    });
    li.append(b);
    ol.append(li);
  });
  const log = $('till-log');
  log.textContent = '';
  if (!state.borsa.diario.length) log.append(el('li', 'vuoto', 'Ancora niente in cassa.'));
  for (const d of state.borsa.diario.slice(0, 8)) {
    const li = el('li', 'riga');
    const nome = REGOLE[d.tipo] ? REGOLE[d.tipo].testo : d.tipo === 'spesa' ? 'Al distributore' : d.tipo;
    li.append(el('span', 'title', d.nota ? `${nome}: ${d.nota}` : nome), el('span', 'ora', d.n > 0 ? `+${d.n}` : String(d.n)));
    log.append(li);
  }
  $('history-clear').textContent = 'Tira qui per strappare';
  $('scontrino').classList.remove('strappato');
  strappoArmato = false;
}

// Strappare lo scontrino butta la cronologia. Tirando la linguetta si strappa subito; con un tocco servono due tocchi.
let strappoArmato = false;
function strappa() {
  suono.fai('strappo');
  $('scontrino').classList.add('strappato');
  setTimeout(async () => {
    state.thread = [];
    await kv.set('thread', []);
    renderThread();
    $('sheet-history').close();
  }, 430);
}

function downloadArchive() {
  const data = {
    scaricato: new Date().toISOString(),
    mie: state.list.filter((s) => s.scope === 'mine').map(({ title, text, origin, createdAt }) => ({ title, text, origin, createdAt })),
    alveare: state.list.filter((s) => s.scope === 'hive').map(({ title, text, origin, nick, createdAt }) => ({ title, text, origin, da: nick, createdAt })),
  };
  scarica('alveare-archivio.json', JSON.stringify(data, null, 2)).then((ok) => ok && face.pulse('happy', 1200));
}

// Gli oggetti del bar: ogni oggetto apre una funzione.
const ACTIONS = {
  sources: () => (zoomTo('books'), openSheet('sheet-sources')),
  menu: () => (zoomTo('board'), openSheet('sheet-menu')),
  you: () => (zoomTo('panel'), openSheet('sheet-you')),
  hive: () => {
    zoomTo('neon');
    openSheet('sheet-you');
    $('node-url').scrollIntoView({ block: 'center' });
  },
  till: () => (zoomTo('till'), suono.fai('stampa'), openSheet('sheet-history')),
  guide: () => (zoomTo('guide'), openSheet('sheet-guide')),
  curio,
  talk: () => {
    talk(true);
    $('q').focus();
  },
  'turn-a': () => ($('curio').hidden = true, suono.fai('gira_sala'), face.turn('a')),
  'turn-b': () => ($('curio').hidden = true, suono.fai('gira_sala'), face.turn('b')),
  den: () => sit('losco'),
  quiz: () => sit('robot'),
  spark: () => startSpark(),
  dog: () => (suono.fai('cane'), dog.tocca()),
  coffee: () => apri('coffee', attrezzi.apri.caffe),
  diary: () => apri('diary', attrezzi.apri.diario),
  bandi: () => apri('bandi', attrezzi.apri.bandi),
  shop: () => apri('shop', attrezzi.apri.shop),
  crit: () => apri('crit', crit.apri),
};
function apri(oggetto, scheda) {
  zoomTo(oggetto);
  face.wake();
  suono.fai('apri');
  scheda();
}

// ---- schede ------------------------------------------------------------
function openSheet(id) {
  face.wake();
  suono.fai('apri');
  if (id === 'sheet-sources') renderSources();
  if (id === 'sheet-history') renderHistory();
  if (id === 'sheet-menu') renderMenu();
  if (id === 'sheet-guide') renderGuide();
  if (id === 'sheet-you') {
    $('nick').value = state.settings.nick;
    $('adapt').checked = state.settings.adapt;
    $('slang').checked = state.settings.slang;
    $('slang').disabled = !state.settings.adapt;
    $('still').checked = state.settings.still;
    $('suoni').checked = state.settings.suoni;
    $('tre').checked = state.settings.tre;
    $('receipts').checked = state.settings.receipts;
    const prova = state.node.url === hive.PROVA;
    $('node-url').value = prova ? '' : state.node.url;
    $('node-key').value = state.node.key;
    if (prova) $('node-msg').textContent = 'Stai usando il nodo di prova: gira in questa pagina, i compagni sono finti e niente esce da qui.';
    $('invita').hidden = prova || !state.info || state.locked;
    $('invito-box').hidden = $('invito-copia').hidden = true;
    $('invito-msg').textContent = '';
    renderStyle();
    renderChain();
    renderEngine();
  }
  $(id).showModal();
}

function wire() {
  for (const spot of document.querySelectorAll('.spot[data-act]')) {
    spot.addEventListener('click', (e) => {
      e.stopPropagation();
      ACTIONS[spot.dataset.act]();
    });
  }
  // Un tocco sul vuoto chiude la curiosità del delfino, oppure illumina gli oggetti.
  $('face').addEventListener('click', () => {
    face.wake();
    if (!$('curio').hidden) $('curio').hidden = true;
    else hint();
  });
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => restartIdle(true), { passive: true });
  $('archive-download').addEventListener('click', downloadArchive);
  $('till-download').addEventListener('click', downloadArchive);
  // la linguetta in fondo allo scontrino: tirata giù lo strappa; toccata, chiede un secondo tocco
  const lingua = $('history-clear');
  let presa = null;
  lingua.addEventListener('pointerdown', (e) => {
    presa = e.clientY;
    try { lingua.setPointerCapture(e.pointerId); } catch {}
  });
  lingua.addEventListener('pointermove', (e) => {
    if (presa === null) return;
    const giu = Math.max(0, e.clientY - presa);
    $('scontrino').style.setProperty('--tira', `${Math.min(70, giu)}px`);
    if (giu > 64) {
      presa = null;
      $('scontrino').style.removeProperty('--tira');
      strappa();
    }
  });
  const molla = () => {
    presa = null;
    $('scontrino').style.removeProperty('--tira');
  };
  lingua.addEventListener('pointerup', molla);
  lingua.addEventListener('pointercancel', molla);
  lingua.addEventListener('click', () => {
    if ($('scontrino').classList.contains('strappato')) return;
    if (strappoArmato) return strappa();
    strappoArmato = true;
    lingua.textContent = 'Ancora una volta e lo strappi';
  });
  // il menù si gira dall'orecchia in basso, oppure strisciando di lato
  const menu = $('menu');
  const gira = () => (menu.classList.toggle('girato'), suono.fai('carta'));
  $('menu-gira').addEventListener('click', gira);
  $('menu-rigira').addEventListener('click', gira);
  let da = null;
  menu.addEventListener('pointerdown', (e) => (da = e.clientX));
  menu.addEventListener('pointerup', (e) => {
    if (da !== null && Math.abs(e.clientX - da) > 60) gira();
    da = null;
  });
  for (const d of document.querySelectorAll('dialog')) {
    d.addEventListener('click', (e) => {
      if (e.target === d || e.target.closest('[data-close]')) d.close();
    });
    d.addEventListener('close', () => (delete $('face').dataset.zoom, suono.fai('chiudi')));
  }
  $('talk-close').addEventListener('click', () => talk(false));

  for (const chip of document.querySelectorAll('.chip')) {
    chip.addEventListener('click', () => {
      const s = chip.dataset.scope;
      state.scopes[s] = !state.scopes[s];
      chip.setAttribute('aria-pressed', String(state.scopes[s]));
      kv.set('scopes', state.scopes);
    });
  }

  const q = $('q');
  const grow = () => {
    q.style.height = 'auto';
    q.style.height = `${Math.min(q.scrollHeight, 140)}px`;
  };
  q.addEventListener('input', () => {
    grow();
    face.wake();
    if (state.busy) return;
    if (!q.value.trim()) face.set('idle');
    else face.set(detectMood(q.value) === 'stress' ? 'care' : 'listen');
  });
  q.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      $('composer').requestSubmit();
    }
  });
  $('composer').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = q.value.trim();
    if (!text || state.busy) return;
    q.value = '';
    grow();
    ask(text);
  });

  $('add-source').addEventListener('submit', onAddSource);
  $('src-share').addEventListener('change', (e) => ($('share-note').hidden = !e.target.checked));

  $('nick').addEventListener('change', (e) => {
    state.settings.nick = e.target.value.trim().slice(0, 40);
    saveSettings();
  });
  for (const r of document.querySelectorAll('input[name="engine"]')) {
    r.addEventListener('change', () => {
      state.settings.engine = r.value;
      saveSettings();
    });
  }
  $('model').addEventListener('change', (e) => {
    state.settings.model = e.target.value;
    saveSettings().then(renderEngine);
  });
  $('guide-go').addEventListener('click', () => {
    const act = $('guide-go').dataset.act;
    $('sheet-guide').close();
    if (ACTIONS[act]) ACTIONS[act]();
  });
  $('model-get').addEventListener('click', onModelButton);
  $('node-save').addEventListener('click', saveNode);
  // Un invito vale una volta sola e scade dopo due giorni: chi lo apre entra senza conoscere il codice del gruppo.
  $('invita').addEventListener('click', async () => {
    const msg = $('invito-msg');
    try {
      const { token } = await hive.invite(state.node);
      $('invito-link').value = `${state.node.url}/#invito-${token}`;
      $('invito-box').hidden = $('invito-copia').hidden = false;
      msg.textContent = 'Mandalo a una persona sola: chi lo apre per primo entra nell\u2019alveare.';
      msg.className = 'note';
    } catch (e) {
      msg.textContent = e.message;
      msg.className = 'note bad';
    }
  });
  $('invito-copia').addEventListener('click', async () => {
    const campo = $('invito-link');
    try {
      await navigator.clipboard.writeText(campo.value);
      $('invito-msg').textContent = 'Copiato.';
    } catch {
      campo.focus();
      campo.select(); // dove non si può copiare da soli, il link resta selezionato
      $('invito-msg').textContent = 'Tieni premuto sul link per copiarlo.';
    }
  });
  $('adapt').addEventListener('change', (e) => {
    state.settings.adapt = e.target.checked;
    $('slang').disabled = !e.target.checked;
    saveSettings();
  });
  $('slang').addEventListener('change', (e) => {
    state.settings.slang = e.target.checked;
    saveSettings();
  });
  $('still').addEventListener('change', (e) => {
    state.settings.still = e.target.checked;
    face.still(state.settings.still);
    dog.still(state.settings.still);
    saveSettings();
  });
  $('tre').addEventListener('change', (e) => {
    state.settings.tre = e.target.checked;
    saveSettings().then(() => location.reload()); // la sala si rimonta da capo
  });
  $('suoni').addEventListener('change', (e) => {
    state.settings.suoni = e.target.checked;
    suono.accendi(state.settings.suoni);
    saveSettings();
  });
  $('receipts').addEventListener('change', (e) => {
    state.settings.receipts = e.target.checked;
    saveSettings();
  });
  $('style-reset').addEventListener('click', async () => {
    state.myMessages = [];
    state.profile = learnStyle([]);
    await kv.set('myMessages', []);
    renderStyle();
  });
  $('export').addEventListener('click', exportData);
  $('wipe').addEventListener('click', wipeAll);

  addEventListener('online', () => doSync());
  addEventListener('offline', () => renderStatus());
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) doSync();
  });
  setInterval(() => !document.hidden && doSync(), 90000);
  // le frecce della tastiera girano la stanza, quando non c'è altro aperto
  addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (app.classList.contains('talking') || app.classList.contains('at-den') || document.querySelector('dialog[open]')) return;
    $('curio').hidden = true;
    face.passo(e.key === 'ArrowRight' ? 1 : -1);
  });
  // ogni minuto passato al bar conta: ogni quarto d'ora arriva una moneta
  setInterval(() => {
    if (document.hidden) return;
    const n = minuto(state.borsa);
    if (n) showGain(n);
    else kv.set('borsa', state.borsa);
  }, 60000);
}

// ---- errori ------------------------------------------------------------
// Se qualcosa si rompe, lo si dice. Niente viene spedito fuori dal telefono.
let complained = false;
// Un avviso nel fumetto del bar: per i guasti, e per dare il benvenuto a chi arriva con un invito.
function avviso(titolo, testo, posa = 'unsure') {
  $('curio-when').textContent = titolo;
  $('curio-text').textContent = testo;
  $('curio').style.left = $('curio').style.bottom = '';
  $('curio').hidden = false;
  face.pulse(posa, 4000);
}
function oops(what) {
  console.error('Bar 3000:', what);
  if (complained) return;
  complained = true;
  avviso('Guasto al bar', 'Qualcosa è andato storto. Ricarica la pagina: le tue fonti restano sul telefono.');
}
addEventListener('error', (e) => oops(e.message || e.error));
addEventListener('unhandledrejection', (e) => oops(e.reason));

// ---- avvio -------------------------------------------------------------
async function start() {
  wire();
  state.settings = { ...DEFAULTS, ...(await kv.get('settings', {})) };
  state.scopes = { ...state.scopes, ...(await kv.get('scopes', {})) };
  face.still(state.settings.still);
  if (state.settings.still) dog.still(true);
  suono.accendi(state.settings.suoni);
  for (const chip of document.querySelectorAll('.chip')) chip.setAttribute('aria-pressed', String(!!state.scopes[chip.dataset.scope]));
  state.myMessages = await kv.get('myMessages', []);
  state.profile = learnStyle(state.myMessages);
  state.thread = await kv.get('thread', []);
  state.head = await kv.get('head', null);
  state.borsa = { ...nuovaBorsa(), ...(await kv.get('borsa', {})) };
  Object.assign(state.carte, await kv.get('carte', {}));
  renderCoins();
  // i personaggi in 3D arrivano appena pronti; «?piatto» o l'interruttore nelle impostazioni tengono i disegni
  if (state.settings.tre && !new URLSearchParams(location.search).has('piatto')) face.tre();
  await loadSources();
  renderThread();
  renderStatus();

  restartIdle(true);

  await attrezzi.carica();
  await crit.carica();

  state.identity = await hive.getIdentity();
  // Chi arriva con un link di invito lo scambia subito con il codice del gruppo: il link poi non vale più.
  const invito = /^#invito-([A-Za-z0-9_-]{16,80})$/.exec(location.hash);
  if (invito) {
    history.replaceState(null, '', location.pathname + location.search);
    try {
      const { key } = await hive.join(location.origin, invito[1]);
      await kv.set('node', { url: location.origin, key });
      avviso('Benvenuto nell\u2019alveare', 'L\u2019invito è valido: sei dentro. Quel link ora non funziona più per nessun altro.', 'happy');
    } catch (e) {
      avviso('Invito non valido', e.message);
    }
  }
  const salvato = await hive.getNode();
  state.node = salvato.url ? salvato : PROVA ? { url: hive.PROVA, key: '' } : await hive.detectLocalNode();
  await doSync();

  const gpu = await llm.gpuSupport();
  if (gpu.ok && !PROVA && state.settings.engine !== 'none') {
    state.deviceCached = await llm.isDownloaded(state.settings.model);
    renderStatus();
  }

  if ('serviceWorker' in navigator && globalThis.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
}

start();
