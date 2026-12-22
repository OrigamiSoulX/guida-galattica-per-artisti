// Collegamento con il nodo dell'alveare: identità, pubblicazione, sincronizzazione e verifica della catena.

import { kv, sources } from './db.js';
import { sanitize } from './search.js';
import { GENESIS, newIdentity, signCell, cellId, sign, delMessage, useMessage, checkBlock, checkCell, signCrit, signReply, critId, verifyCrit, verifyReply, reportMessage } from './chain.js';
import { oggi } from './monete.js';

export const canSign = !!(globalThis.crypto && crypto.subtle && globalThis.isSecureContext !== false);

export async function getIdentity() {
  let id = await kv.get('identity');
  if (!id && canSign) {
    try {
      id = await newIdentity();
      await kv.set('identity', id);
    } catch {
      id = null; // browser senza Ed25519: si può leggere l'alveare ma non pubblicare
    }
  }
  return id || null;
}

export async function getNode() {
  return kv.get('node', { url: '', key: '' });
}

const base = (node) => (node.url || '').replace(/\/$/, '');
const headers = (node, extra = {}) => ({ ...(node.key ? { 'X-Hive-Key': node.key } : {}), ...extra });

// «prova:» è il nodo che gira dentro la pagina (nodo-prova.js): stesso codice del nodo vero, senza rete.
export const PROVA = 'prova:';

export async function nodeFetch(node, path, opts = {}) {
  if (base(node) === PROVA) return (await import('./nodo-prova.js')).chiedi(path, opts);
  const res = await fetch(base(node) + path, {
    ...opts,
    headers: headers(node, opts.headers),
    signal: opts.signal || AbortSignal.timeout(opts.timeout || 15000),
  });
  return res;
}

export async function nodeInfo(node) {
  if (!node.url) return null;
  try {
    const res = await nodeFetch(node, '/api/info', { timeout: 5000 });
    if (!res.ok) return null;
    const info = await res.json();
    return info.name === 'alveare' ? info : null;
  } catch {
    return null;
  }
}

// Se l'app è servita dal nodo stesso, lo usa senza chiedere nulla.
export async function detectLocalNode() {
  const node = await getNode();
  if (node.url) return node;
  const guess = { url: location.origin, key: '' };
  const info = await nodeInfo(guess);
  if (info) {
    await kv.set('node', guess);
    return guess;
  }
  return node;
}

export async function publish(node, identity, src, nick) {
  const cell = await signCell(identity, { nick, title: src.title, text: src.text, source: src.origin || '', createdAt: src.createdAt });
  const res = await nodeFetch(node, '/api/cells', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cell),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Il nodo ha risposto ${res.status}`);
  return { cellId: body.id || (await cellId(cell)), status: body.status };
}

export async function unpublish(node, identity, id) {
  const at = Date.now();
  const sig = await sign(identity.privateKey, delMessage(id, at));
  const res = await nodeFetch(node, '/api/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, author: identity.pub, at, sig }),
  });
  if (!res.ok && res.status !== 404) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Il nodo ha risposto ${res.status}`);
  }
}

// «Questa fonte mi è servita oggi»: una riga firmata per ogni fonte dell'alveare usata in una risposta.
// Il nodo ne tiene solo il conto; la domanda non parte.
export async function reportUse(node, identity, ids) {
  const day = oggi();
  for (const id of ids.slice(0, 6)) {
    const sig = await sign(identity.privateKey, useMessage(id, day));
    await nodeFetch(node, '/api/use', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, reader: identity.pub, day, sig }),
      timeout: 8000,
    });
  }
}

// Quante volte ognuna di queste fonti è servita a qualcuno. Restituisce { id: numero }.
export async function fetchUses(node, ids) {
  const res = await nodeFetch(node, '/api/uses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids: ids.slice(0, 200) }),
    timeout: 8000,
  });
  if (!res.ok) return {};
  const body = await res.json().catch(() => ({}));
  return body.counts && typeof body.counts === 'object' ? body.counts : {};
}

// Scarica i blocchi nuovi, li verifica uno per uno e aggiorna la copia locale.
// Restituisce { added, removed, head, error }.
export async function sync(node, identity) {
  const out = { added: [], removed: [], head: null, error: null, locked: false };
  let head = await kv.get('head', { n: 0, hash: GENESIS, url: base(node) });
  if (head.url !== base(node)) head = { n: 0, hash: GENESIS, url: base(node) }; // nodo cambiato: si riparte da capo
  for (let round = 0; round < 50; round++) {
    const res = await nodeFetch(node, `/api/chain?from=${head.n + 1}`);
    if (res.status === 401) {
      out.locked = true; // serve il codice invito: non è un problema della catena
      break;
    }
    if (!res.ok) break; // nodo in difficoltà: si riprova al prossimo giro
    const { blocks, cells, head: remote } = await res.json();
    if (remote.n < head.n) {
      out.error = 'Il nodo ha una catena più corta della tua copia: qualcosa è stato riscritto.';
      break;
    }
    for (const block of blocks) {
      const bad = await checkBlock(block, head.n, head.hash);
      if (bad) {
        out.error = `Catena non valida al blocco ${block.n}: ${bad}.`;
        break;
      }
      const localId = `hive:${block.id}`;
      if (block.type === 'add') {
        const cell = cells[block.id];
        if (cell) {
          const badCell = await checkCell(cell, block);
          if (badCell) {
            out.error = `Contributo non valido al blocco ${block.n}: ${badCell}.`;
            break;
          }
          if (identity && cell.author === identity.pub) {
            out.added.push({ mine: true, cellId: block.id, n: block.n });
          } else {
            const src = {
              id: localId,
              scope: 'hive',
              title: sanitize(cell.title),
              text: sanitize(cell.text),
              origin: sanitize(cell.source),
              nick: sanitize(cell.nick),
              author: cell.author,
              createdAt: cell.createdAt,
              block: block.n,
            };
            await sources.put(src);
            out.added.push(src);
          }
        }
      } else {
        await sources.del(localId);
        out.removed.push({ id: localId, cellId: block.id });
      }
      head = { n: block.n, hash: block.hash, url: base(node) };
    }
    await kv.set('head', head);
    if (out.error || head.n >= remote.n || !blocks.length) break;
  }
  out.head = head;
  return out;
}

// ---- la stanza del crit e gli inviti -----------------------------------------
// Una chiamata al nodo che risponde con JSON; se va male, l'errore porta le parole del nodo.
async function chiama(node, path, corpo) {
  const res = await nodeFetch(node, path, corpo === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error || `Il nodo ha risposto ${res.status}`), { status: res.status });
  return body;
}

const pulito = (p) => ({ ...p, nick: sanitize(p.nick), title: sanitize(p.title), ask: sanitize(p.ask) });

export const critList = async (node) => (await chiama(node, '/api/crit')).posts.map(pulito);

// Il lavoro intero, con la foto e le risposte. Firme e impronta si controllano qui, sul dispositivo.
export async function critGet(node, id) {
  const { post, replies } = await chiama(node, `/api/crit/post?id=${id}`);
  if ((await critId(post)) !== id || !(await verifyCrit(post))) throw new Error('Questo lavoro non corrisponde alla sua firma.');
  const buone = [];
  for (const r of replies) if (r.post === id && (await verifyReply(r))) buone.push({ ...r, nick: sanitize(r.nick), vedo: sanitize(r.vedo), chiedo: sanitize(r.chiedo), ese: sanitize(r.ese) });
  const foto = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(post.image) ? post.image : '';
  return { id, post: { ...pulito(post), image: foto }, replies: buone };
}

export const critPost = async (node, identity, campi) => (await chiama(node, '/api/crit', await signCrit(identity, campi))).id;
export const critReply = async (node, identity, campi) => (await chiama(node, '/api/crit/reply', await signReply(identity, campi))).id;

// Ritira un proprio lavoro, oppure (con «post») una propria risposta a quel lavoro.
export async function critRemove(node, identity, id, post = '') {
  const at = Date.now();
  return chiama(node, '/api/crit/delete', { id, post, author: identity.pub, at, sig: await sign(identity.privateKey, delMessage(id, at)) });
}

export async function critReport(node, identity, id) {
  const at = Date.now();
  return chiama(node, '/api/crit/report', { id, reporter: identity.pub, at, sig: await sign(identity.privateKey, reportMessage(id, at)) });
}

// Un invito a uso singolo: chi è dentro lo chiede al nodo, chi lo riceve lo scambia con il codice del gruppo.
export const invite = (node) => chiama(node, '/api/invite', {});
export const join = (url, token) => chiama({ url, key: '' }, '/api/join', { token });

export const shortKey = (pub) => (pub ? pub.slice(0, 6) : '');
