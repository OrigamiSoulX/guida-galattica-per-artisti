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
//   5. conta quante volte un contributo è servito a qualcuno (per le monete di chi l'ha condiviso);
//   6. tiene la stanza del crit (lavori in corso e risposte, che butta dopo un mese) e gli inviti a uso singolo.
//
// La logica dei punti 2, 5 e 6 sta in ../nucleo.js, uguale per il nodo di prova che gira nel browser:
// qui ci sono il disco, la rete e i limiti di frequenza.
//
// Non salva domande, ricerche o indirizzi IP. Del punto 5 resta solo un numero per contributo:
// non chi l'ha usato, né per quale domanda.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { creaNodo } from '../nucleo.js';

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

// ---- il deposito: file nella cartella dei dati -----------------------------
// chain.jsonl (un blocco per riga), cells/ pending/ crit/ inviti/ (un file per cosa), uses.json (un numero per contributo).
for (const d of ['cells', 'pending', 'crit', 'inviti']) fs.mkdirSync(path.join(DATA, d), { recursive: true });
const CHAIN_FILE = path.join(DATA, 'chain.jsonl');
const file = (cartella, id) => path.join(DATA, cartella, `${id}.json`);
const deposito = {
  catena: () => (fs.existsSync(CHAIN_FILE) ? fs.readFileSync(CHAIN_FILE, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l)) : []),
  blocco: (b) => fs.appendFileSync(CHAIN_FILE, JSON.stringify(b) + '\n'),
  leggi: (cartella, id) => {
    try {
      return JSON.parse(fs.readFileSync(file(cartella, id), 'utf8'));
    } catch {
      return null;
    }
  },
  scrivi: (cartella, id, valore) => fs.writeFileSync(file(cartella, id), JSON.stringify(valore)),
  togli: (cartella, id) => {
    try {
      fs.unlinkSync(file(cartella, id));
    } catch {}
  },
  elenco: (cartella) => fs.readdirSync(path.join(DATA, cartella)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)),
};

const nodo = creaNodo({
  deposito,
  chiave: HIVE_KEY,
  admin: ADMIN_TOKEN,
  revisione: REVIEW,
  info: { llm: LLM_URL ? LLM_MODEL || 'modello del PC' : '', search: SEARXNG_URL ? 'searxng' : 'wikipedia' },
});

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

// Limite di richieste per indirizzo, tenuto solo in memoria e per un minuto.
const hits = new Map();
setInterval(() => hits.clear(), 60_000).unref();
function tooMany(req, limit, cosa = '') {
  const ip = cosa + (req.socket.remoteAddress || '?');
  const n = (hits.get(ip) || 0) + 1;
  hits.set(ip, n);
  return n > limit;
}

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
  const intestazioni = { chiave: req.headers['x-hive-key'] || '', admin: req.headers.authorization || '' };
  const libera = route === 'GET /api/info' || route === 'POST /api/join'; // si chiedono senza codice

  if (route !== 'GET /api/info' && tooMany(req, 240)) return send(res, 429, { error: 'Troppe richieste: riprova tra un minuto.' });
  if (route === 'POST /api/join' && tooMany(req, 12, 'invito:')) return send(res, 429, { error: 'Troppi tentativi: riprova tra un minuto.' });
  if (!libera && !nodo.entra(intestazioni).dentro) return send(res, 401, { error: 'Codice invito mancante o sbagliato.' });

  // catena, contributi, conteggi, crit, inviti e amministrazione: risponde il cuore del nodo
  if (route !== 'GET /api/search' && route !== 'POST /api/llm') {
    const corpo = req.method === 'POST' ? await readJson(req) : {};
    const out = await nodo.rispondi({ metodo: req.method, percorso: url.pathname, query: url.searchParams, intestazioni, corpo });
    return out ? send(res, out.stato, out.corpo) : send(res, 404, { error: 'Non trovato.' });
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
    const richiesta = {
      model: LLM_MODEL || undefined,
      messages: body.messages.map((m) => ({ role: String(m.role), content: String(m.content).slice(0, 24000) })),
      stream: true,
      temperature: Math.min(1, Math.max(0, Number(body.temperature ?? 0.3))),
      max_tokens: Math.min(1024, Math.max(16, Number(body.max_tokens ?? 350))),
    };
    const chiama = (extra) => fetch(`${LLM_URL}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(LLM_KEY ? { Authorization: `Bearer ${LLM_KEY}` } : {}) },
      body: JSON.stringify({ ...richiesta, ...extra }),
      signal: AbortSignal.timeout(180000),
    }).catch((e) => ({ ok: false, status: 502, text: async () => e.message }));
    // Qwen, Gemma e altri di default «pensano» a lungo: finirebbero lo spazio prima di rispondere.
    // Il primo campo è di llama.cpp, il secondo di Ollama. Se un programma non li accetta, si riprova senza.
    let upstream = await chiama({ chat_template_kwargs: { enable_thinking: false }, reasoning_effort: 'none' });
    if (upstream.status === 400 || upstream.status === 422) upstream = await chiama({});
    if (!upstream.ok) return send(res, 502, { error: `Il modello del PC non risponde (${upstream.status}).` });
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
    try {
      for await (const chunk of upstream.body) res.write(chunk);
    } catch {}
    return res.end();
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
  const h = nodo.testa();
  console.log(`Alveare: nodo acceso su http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
  console.log(`  catena: ${h.n} blocchi · contributi presenti: ${nodo.presenti()}`);
  console.log(`  codice invito: ${HIVE_KEY ? 'sì' : 'no (chiunque raggiunga il nodo può leggere e scrivere)'}`);
  console.log(`  revisione prima di pubblicare: ${REVIEW ? 'sì' : 'no'}`);
  console.log(`  modello del PC: ${LLM_URL ? `${LLM_MODEL || '(predefinito)'} su ${LLM_URL}` : 'nessuno'}`);
  console.log(`  ricerca web: ${SEARXNG_URL ? `SearXNG su ${SEARXNG_URL}` : 'Wikipedia'}`);
});
