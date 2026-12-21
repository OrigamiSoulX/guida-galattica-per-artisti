#!/usr/bin/env node
// Nodo dell'alveare: gira su un PC di casa, un mini PC o un Raspberry Pi.
// Nessuna dipendenza: basta Node.js 20 o più recente.
//
//   node server.mjs
//
// Fa quattro cose:
//   1. serve l'app ai telefoni;
//   2. custodisce la catena dei contributi condivisi e li distribuisce;
//   3. fa le ricerche sul web al posto dei telefoni (SearXNG se c'è, altrimenti Wikipedia);
//   4. passa le domande a un modello più grande che gira su questo PC (Ollama, llama.cpp, LM Studio).
//
//   5. conta quante volte un contributo è servito a qualcuno (per le monete di chi l'ha condiviso).
//
// Non salva domande, ricerche o indirizzi IP. Del punto 5 resta solo un numero per contributo:
// non chi l'ha usato, né per quale domanda.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { timingSafeEqual, createHmac, randomBytes } from 'node:crypto';
import { GENESIS, blockHash, cellId, verifyCell, verify, delMessage, useMessage } from '../chain.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const env = process.env;
const PORT = Number(env.PORT || 8787);
// Di default il nodo ascolta solo su questo computer. Per i telefoni si usa `tailscale serve`
// (consigliato) oppure, in una rete di casa fidata, HOST=0.0.0.0.
const HOST = env.HOST || '127.0.0.1';
const DATA = path.resolve(env.DATA_DIR || path.join(here, 'data'));
const HIVE_KEY = env.HIVE_KEY || ''; // codice invito: se impostato, serve per leggere e scrivere
const ADMIN_TOKEN = env.ADMIN_TOKEN || '';
const REVIEW = env.REVIEW === '1' && !!ADMIN_TOKEN; // i contributi aspettano il sì di un amministratore
const LLM_URL = (env.LLM_URL || '').replace(/\/$/, ''); // es. http://127.0.0.1:11434/v1
const LLM_MODEL = env.LLM_MODEL || '';
const LLM_KEY = env.LLM_KEY || '';
const SEARXNG_URL = (env.SEARXNG_URL || '').replace(/\/$/, '');
const ALLOW_ORIGIN = env.ALLOW_ORIGIN || ''; // es. https://la-tua-app.vercel.app
const APP_DIR = path.resolve(here, '..');

// La pagina può eseguire solo il codice dell'app: niente script esterni o incollati nei contenuti.
const CSP =
  "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data:; " +
  "connect-src 'self' https://huggingface.co https://*.huggingface.co https://*.hf.co https://raw.githubusercontent.com https://it.wikipedia.org; " +
  "worker-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

const MAX_BODY = 256 * 1024;
const MAX_TEXT = 20000;
const MAX_TITLE = 200;

fs.mkdirSync(path.join(DATA, 'cells'), { recursive: true });
fs.mkdirSync(path.join(DATA, 'pending'), { recursive: true });
const CHAIN_FILE = path.join(DATA, 'chain.jsonl');

// ---- catena in memoria -------------------------------------------------
const chain = [];
const alive = new Set(); // id delle celle ancora presenti
if (fs.existsSync(CHAIN_FILE)) {
  for (const line of fs.readFileSync(CHAIN_FILE, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    const b = JSON.parse(line);
    chain.push(b);
    if (b.type === 'add') alive.add(b.id);
    else alive.delete(b.id);
  }
}
const head = () => (chain.length ? { n: chain.at(-1).n, hash: chain.at(-1).hash } : { n: 0, hash: GENESIS });

let writing = Promise.resolve();
function appendBlock(fields) {
  // Una scrittura alla volta: l'ordine dei blocchi lo decide il nodo.
  const job = writing.then(async () => {
    const h = head();
    const block = { n: h.n + 1, prev: h.hash, ...fields };
    block.hash = await blockHash(block);
    fs.appendFileSync(CHAIN_FILE, JSON.stringify(block) + '\n');
    chain.push(block);
    return block;
  });
  writing = job.catch(() => {});
  return job;
}

const cellFile = (id, dir = 'cells') => path.join(DATA, dir, `${id}.json`);
const readCell = (id, dir) => {
  try {
    return JSON.parse(fs.readFileSync(cellFile(id, dir), 'utf8'));
  } catch {
    return null;
  }
};

async function publish(cell, id) {
  fs.writeFileSync(cellFile(id), JSON.stringify(cell));
  alive.add(id);
  return appendBlock({ type: 'add', id, at: Date.now() });
}

// Il testo, l'autore e il sale spariscono dal disco. Nella catena resta solo
// un'impronta che, senza il sale, non permette di riconoscere il contenuto.
async function remove(id) {
  try {
    fs.unlinkSync(cellFile(id));
  } catch {}
  alive.delete(id);
  if (uses[id]) {
    delete uses[id];
    saveUses();
  }
  return appendBlock({ type: 'del', id, at: Date.now() });
}

// ---- quante volte un contributo è servito ------------------------------
// Su disco resta solo { id: numero }. Per non contare due volte la stessa persona nello stesso giorno
// si tiene in memoria un'impronta (non la chiave) che sparisce a mezzanotte o al riavvio.
const USES_FILE = path.join(DATA, 'uses.json');
let uses = {};
try {
  uses = JSON.parse(fs.readFileSync(USES_FILE, 'utf8'));
} catch {}
const saveUses = () => fs.writeFileSync(USES_FILE, JSON.stringify(uses));
const USE_SALT = randomBytes(16);
const seenUses = new Set();
let seenDay = '';
const dayOf = (t) => new Date(t).toISOString().slice(0, 10);
function countUse(id, reader, day) {
  const today = dayOf(Date.now());
  if (seenDay !== today) {
    seenUses.clear();
    seenDay = today;
  }
  const mark = createHmac('sha256', USE_SALT).update(`${reader}:${id}:${day}`).digest('base64');
  if (seenUses.has(mark) || seenUses.size > 200000) return false;
  seenUses.add(mark);
  uses[id] = (uses[id] || 0) + 1;
  saveUses();
  return true;
}

// ---- utilità HTTP ------------------------------------------------------
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.wasm': 'application/wasm',
  '.md': 'text/markdown; charset=utf-8',
};

function send(res, status, body, headers = {}) {
  const data = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    ...headers,
  });
  res.end(data);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const parts = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('troppo grande'), { status: 413 }));
        req.destroy();
      } else parts.push(c);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(parts).toString('utf8') || '{}'));
      } catch {
        reject(Object.assign(new Error('JSON non valido'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

const same = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

// Limite di richieste per indirizzo, tenuto solo in memoria e per un minuto.
const hits = new Map();
setInterval(() => hits.clear(), 60_000).unref();
function tooMany(req, limit) {
  const ip = req.socket.remoteAddress || '?';
  const n = (hits.get(ip) || 0) + 1;
  hits.set(ip, n);
  return n > limit;
}

const isStr = (v, max) => typeof v === 'string' && v.length <= max;

// ---- ricerca sul web ---------------------------------------------------
async function webSearch(q) {
  if (SEARXNG_URL) {
    const u = `${SEARXNG_URL}/search?format=json&language=it&q=${encodeURIComponent(q)}`;
    const r = await fetch(u, { signal: AbortSignal.timeout(12000) });
    if (!r.ok) throw new Error(`SearXNG ha risposto ${r.status}`);
    const j = await r.json();
    return {
      provider: 'searxng',
      results: (j.results || [])
        .filter((x) => x.url && x.content)
        .slice(0, 5)
        .map((x) => ({ title: String(x.title || x.url).slice(0, 200), url: x.url, text: String(x.content).slice(0, 1200) })),
    };
  }
  const u =
    'https://it.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=4&prop=extracts|info' +
    `&exintro=1&explaintext=1&exlimit=4&inprop=url&gsrsearch=${encodeURIComponent(q)}`;
  const r = await fetch(u, { headers: { 'User-Agent': 'alveare-node/0.1' }, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(`Wikipedia ha risposto ${r.status}`);
  const j = await r.json();
  const pages = Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index);
  return {
    provider: 'wikipedia',
    results: pages
      .filter((p) => p.extract)
      .map((p) => ({ title: p.title, url: p.fullurl, text: p.extract.slice(0, 1200) })),
  };
}

// ---- API ---------------------------------------------------------------
async function api(req, res, url) {
  const route = `${req.method} ${url.pathname}`;

  if (route === 'GET /api/info') {
    return send(res, 200, {
      name: 'alveare',
      locked: !!HIVE_KEY,
      review: REVIEW,
      llm: LLM_URL ? LLM_MODEL || 'modello del PC' : '',
      search: SEARXNG_URL ? 'searxng' : 'wikipedia',
      head: head(),
    });
  }

  if (tooMany(req, 240)) return send(res, 429, { error: 'Troppe richieste: riprova tra un minuto.' });

  const isAdmin = ADMIN_TOKEN && same(req.headers.authorization || '', `Bearer ${ADMIN_TOKEN}`);
  if (HIVE_KEY && !isAdmin && !same(req.headers['x-hive-key'] || '', HIVE_KEY)) {
    return send(res, 401, { error: 'Codice invito mancante o sbagliato.' });
  }

  if (route === 'GET /api/chain') {
    const from = Math.max(1, Number(url.searchParams.get('from') || 1));
    const blocks = chain.slice(from - 1, from - 1 + 200);
    const cells = {};
    for (const b of blocks) {
      if (b.type === 'add' && alive.has(b.id)) {
        const c = readCell(b.id);
        if (c) cells[b.id] = c;
      }
    }
    return send(res, 200, { blocks, cells, head: head() });
  }

  if (route === 'POST /api/cells') {
    const cell = await readJson(req);
    const ok =
      isStr(cell.author, 100) && isStr(cell.nick, 40) && isStr(cell.title, MAX_TITLE) && isStr(cell.text, MAX_TEXT) &&
      isStr(cell.source, 300) && Number.isFinite(cell.createdAt) && isStr(cell.sig, 200) && isStr(cell.salt, 64) && cell.salt.length >= 16 &&
      cell.title.trim() && cell.text.trim();
    if (!ok) return send(res, 400, { error: 'Contributo non valido o troppo lungo.' });
    if (!(await verifyCell(cell))) return send(res, 400, { error: 'Firma non valida.' });
    const clean = { author: cell.author, nick: cell.nick, title: cell.title, text: cell.text, source: cell.source, createdAt: cell.createdAt, salt: cell.salt, sig: cell.sig };
    const id = await cellId(clean);
    if (alive.has(id)) return send(res, 200, { id, status: 'published' });
    if (REVIEW) {
      fs.writeFileSync(cellFile(id, 'pending'), JSON.stringify(clean));
      return send(res, 202, { id, status: 'pending' });
    }
    const block = await publish(clean, id);
    return send(res, 201, { id, status: 'published', n: block.n });
  }

  if (route === 'POST /api/delete') {
    const { id, author, at, sig } = await readJson(req);
    if (!isStr(id, 64) || !isStr(author, 100) || !Number.isFinite(at) || !isStr(sig, 200)) return send(res, 400, { error: 'Richiesta non valida.' });
    if (!/^[0-9a-f]{64}$/.test(id)) return send(res, 400, { error: 'Richiesta non valida.' });
    const cell = alive.has(id) ? readCell(id) : null;
    if (!cell || cell.author !== author) return send(res, 404, { error: 'Contributo non trovato tra i tuoi.' });
    if (Math.abs(Date.now() - at) > 10 * 60 * 1000) return send(res, 400, { error: 'Richiesta scaduta: controlla l\u2019orologio del dispositivo.' });
    if (!(await verify(author, delMessage(id, at), sig))) return send(res, 400, { error: 'Firma non valida.' });
    const block = await remove(id);
    return send(res, 200, { id, n: block.n });
  }

  if (route === 'POST /api/use') {
    const { id, reader, day, sig } = await readJson(req);
    if (!isStr(id, 64) || !/^[0-9a-f]{64}$/.test(id) || !isStr(reader, 100) || !isStr(day, 10) || !/^\d{4}-\d{2}-\d{2}$/.test(day) || !isStr(sig, 200)) {
      return send(res, 400, { error: 'Richiesta non valida.' });
    }
    // il giorno è quello del telefono: può differire di un fuso, non di più
    const near = [-1, 0, 1].map((d) => dayOf(Date.now() + d * 86400000));
    if (!near.includes(day)) return send(res, 400, { error: 'Richiesta scaduta: controlla l\u2019orologio del dispositivo.' });
    const cell = alive.has(id) ? readCell(id) : null;
    if (!cell) return send(res, 404, { error: 'Contributo non trovato.' });
    if (cell.author === reader) return send(res, 200, { counted: false }); // le proprie fonti non pagano
    if (!(await verify(reader, useMessage(id, day), sig))) return send(res, 400, { error: 'Firma non valida.' });
    return send(res, 200, { counted: countUse(id, reader, day) });
  }

  if (route === 'POST /api/uses') {
    const { ids } = await readJson(req);
    if (!Array.isArray(ids) || ids.length > 200) return send(res, 400, { error: 'Richiesta non valida.' });
    const counts = {};
    for (const id of ids) if (typeof id === 'string' && alive.has(id) && uses[id]) counts[id] = uses[id];
    return send(res, 200, { counts });
  }

  if (route === 'GET /api/search') {
    const q = (url.searchParams.get('q') || '').slice(0, 300).trim();
    if (!q) return send(res, 400, { error: 'Manca la domanda.' });
    try {
      return send(res, 200, await webSearch(q));
    } catch (e) {
      return send(res, 502, { error: `Ricerca non riuscita: ${e.message}` });
    }
  }

  if (route === 'POST /api/llm') {
    if (!LLM_URL) return send(res, 503, { error: 'Su questo nodo non è configurato nessun modello.' });
    const body = await readJson(req);
    if (!Array.isArray(body.messages) || body.messages.length > 12) return send(res, 400, { error: 'Messaggi non validi.' });
    const upstream = await fetch(`${LLM_URL}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(LLM_KEY ? { Authorization: `Bearer ${LLM_KEY}` } : {}) },
      body: JSON.stringify({
        model: LLM_MODEL || undefined,
        messages: body.messages.map((m) => ({ role: String(m.role), content: String(m.content).slice(0, 24000) })),
        stream: true,
        temperature: Math.min(1, Math.max(0, Number(body.temperature ?? 0.3))),
        max_tokens: Math.min(1024, Math.max(16, Number(body.max_tokens ?? 350))),
      }),
      signal: AbortSignal.timeout(180000),
    }).catch((e) => ({ ok: false, status: 502, text: async () => e.message }));
    if (!upstream.ok) return send(res, 502, { error: `Il modello del PC non risponde (${upstream.status}).` });
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
    try {
      for await (const chunk of upstream.body) res.write(chunk);
    } catch {}
    return res.end();
  }

  // ---- amministrazione ----
  if (url.pathname.startsWith('/api/admin/')) {
    if (!isAdmin) return send(res, 401, { error: 'Serve il token di amministrazione.' });
    if (route === 'GET /api/admin/pending') {
      const list = fs.readdirSync(path.join(DATA, 'pending')).map((f) => ({ id: f.replace('.json', ''), ...readCell(f.replace('.json', ''), 'pending') }));
      return send(res, 200, { pending: list });
    }
    const { id } = await readJson(req);
    if (!isStr(id, 64) || !/^[0-9a-f]{64}$/.test(id)) return send(res, 400, { error: 'Id non valido.' });
    if (route === 'POST /api/admin/approve') {
      const cell = readCell(id, 'pending');
      if (!cell) return send(res, 404, { error: 'Non è tra i contributi in attesa.' });
      const block = await publish(cell, id);
      fs.unlinkSync(cellFile(id, 'pending'));
      return send(res, 200, { id, n: block.n });
    }
    if (route === 'POST /api/admin/reject') {
      try {
        fs.unlinkSync(cellFile(id, 'pending'));
      } catch {}
      return send(res, 200, { id });
    }
    if (route === 'POST /api/admin/remove') {
      if (!alive.has(id)) return send(res, 404, { error: 'Contributo non trovato.' });
      const block = await remove(id);
      return send(res, 200, { id, n: block.n });
    }
  }

  return send(res, 404, { error: 'Non trovato.' });
}

// ---- file dell'app -----------------------------------------------------
function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.resolve(APP_DIR, '.' + rel);
  const inside = file.startsWith(APP_DIR + path.sep);
  const hidden = rel.split('/').some((p) => p.startsWith('.')) || /^\/(node|test)\//.test(rel);
  if (!inside || hidden || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    return send(res, 404, 'Non trovato', { 'Content-Type': 'text/plain; charset=utf-8' });
  }
  res.writeHead(200, {
    'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': CSP,
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
  });
  fs.createReadStream(file).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const origin = req.headers.origin;
  if (origin && ALLOW_ORIGIN && (ALLOW_ORIGIN === '*' || ALLOW_ORIGIN.split(',').includes(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Hive-Key, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Vary', 'Origin');
  }
  if (req.method === 'OPTIONS') return send(res, 204, '');
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Metodo non permesso.' });
    return serveStatic(req, res, url);
  } catch (e) {
    if (!res.headersSent) send(res, e.status || 500, { error: e.status ? e.message : 'Errore del nodo.' });
    else res.end();
    if (!e.status) console.error(e);
  }
});

server.listen(PORT, HOST, () => {
  const h = head();
  console.log(`Alveare: nodo acceso su http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
  console.log(`  catena: ${h.n} blocchi · contributi presenti: ${alive.size}`);
  console.log(`  codice invito: ${HIVE_KEY ? 'sì' : 'no (chiunque raggiunga il nodo può leggere e scrivere)'}`);
  console.log(`  revisione prima di pubblicare: ${REVIEW ? 'sì' : 'no'}`);
  console.log(`  modello del PC: ${LLM_URL ? `${LLM_MODEL || '(predefinito)'} su ${LLM_URL}` : 'nessuno'}`);
  console.log(`  ricerca web: ${SEARXNG_URL ? `SearXNG su ${SEARXNG_URL}` : 'Wikipedia'}`);
});
