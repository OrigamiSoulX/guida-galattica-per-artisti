// La catena dell'alveare: contributi firmati e blocchi incatenati con impronte SHA-256.
// Stesso codice sul telefono (browser) e sul nodo (Node.js): usa solo WebCrypto.
//
// - Una "cella" è un contributo: { author, nick, title, text, source, createdAt, salt, sig }.
//   L'id della cella è l'impronta del suo contenuto più un "sale" casuale:
//   nessuno può cambiarla di nascosto.
// - Un "blocco" registra un fatto: aggiunta ('add') o rimozione ('del') di una cella.
//   Ogni blocco contiene l'impronta del blocco precedente: se qualcuno ne altera uno,
//   tutti i dispositivi se ne accorgono.
// - Nella catena non c'è nessun dato personale: né testo, né nome, né chiave dell'autore.
//   Contenuto, autore e sale stanno fuori dalla catena e si cancellano davvero.
//   Dopo la cancellazione l'impronta rimasta non permette di riconoscere il testo
//   (senza il sale non si può ricalcolare) e la catena resta verificabile.

const subtle = globalThis.crypto.subtle;
const enc = new TextEncoder();

export const GENESIS = '0'.repeat(64);

export function b64u(bytes) {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function unb64u(str) {
  const s = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

export async function sha256hex(text) {
  const buf = await subtle.digest('SHA-256', enc.encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Forma canonica: un array di valori in ordine fisso. Uguale su ogni dispositivo.
const CELL_KEYS = ['author', 'nick', 'title', 'text', 'source', 'createdAt', 'salt'];
const BLOCK_KEYS = ['n', 'prev', 'type', 'id', 'at'];
const canon = (obj, keys) => JSON.stringify(keys.map((k) => (obj[k] === undefined ? null : obj[k])));

export const cellPayload = (cell) => canon(cell, CELL_KEYS);
export const cellId = (cell) => sha256hex(cellPayload(cell));
export const delMessage = (id, at) => `del:${id}:${at}`;
// «questa fonte mi è servita oggi»: firmata da chi legge, così il nodo la conta una volta sola
export const useMessage = (id, day) => `alveare-use:${id}:${day}`;
export const blockHash = (block) => sha256hex(canon(block, BLOCK_KEYS));

export async function newIdentity() {
  const pair = await subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
  const pub = b64u(await subtle.exportKey('raw', pair.publicKey));
  return { privateKey: pair.privateKey, publicKey: pair.publicKey, pub };
}

const importPub = (pub) => subtle.importKey('raw', unb64u(pub), { name: 'Ed25519' }, false, ['verify']);

export async function sign(privateKey, text) {
  return b64u(await subtle.sign({ name: 'Ed25519' }, privateKey, enc.encode(text)));
}

export async function verify(pub, text, sig) {
  try {
    return await subtle.verify({ name: 'Ed25519' }, await importPub(pub), unb64u(sig), enc.encode(text));
  } catch {
    return false;
  }
}

export async function signCell(identity, fields) {
  const cell = {
    author: identity.pub,
    nick: fields.nick || '',
    title: fields.title,
    text: fields.text,
    source: fields.source || '',
    createdAt: fields.createdAt || Date.now(),
    salt: b64u(globalThis.crypto.getRandomValues(new Uint8Array(16))),
  };
  cell.sig = await sign(identity.privateKey, cellPayload(cell));
  return cell;
}

export const verifyCell = (cell) => verify(cell.author, cellPayload(cell), cell.sig || '');

// Controlla un blocco rispetto al precedente. Restituisce null se è valido, altrimenti il motivo.
export async function checkBlock(block, prevN, prevHash) {
  if (block.n !== prevN + 1) return 'numero di blocco fuori sequenza';
  if (block.prev !== prevHash) return 'il blocco non si aggancia al precedente';
  if ((await blockHash(block)) !== block.hash) return 'impronta del blocco non valida';
  if (block.type !== 'add' && block.type !== 'del') return 'tipo di blocco sconosciuto';
  return null;
}

// Controlla che una cella corrisponda al suo blocco di aggiunta.
export async function checkCell(cell, block) {
  if ((await cellId(cell)) !== block.id) return 'il contenuto non corrisponde alla sua impronta';
  if (!(await verifyCell(cell))) return 'firma del contributo non valida';
  return null;
}

// ---- la stanza del crit --------------------------------------------------
// Un lavoro in corso portato al gruppo, e le risposte degli altri: firmati come i contributi, ma fuori dalla catena.
// Sono conversazione, non memoria: il nodo li cancella da solo dopo un mese.
const CRIT_KEYS = ['author', 'nick', 'title', 'ask', 'image', 'createdAt', 'salt'];
const REPLY_KEYS = ['post', 'author', 'nick', 'vedo', 'chiedo', 'ese', 'createdAt', 'salt'];
export const critPayload = (p) => 'alveare-crit:' + canon(p, CRIT_KEYS);
export const replyPayload = (r) => 'alveare-risposta:' + canon(r, REPLY_KEYS);
export const critId = (p) => sha256hex(critPayload(p));
export const replyId = (r) => sha256hex(replyPayload(r));
export const reportMessage = (id, at) => `alveare-segnala:${id}:${at}`;
const sale = () => b64u(globalThis.crypto.getRandomValues(new Uint8Array(16)));

export async function signCrit(identity, f) {
  const p = { author: identity.pub, nick: f.nick || '', title: f.title, ask: f.ask, image: f.image || '', createdAt: f.createdAt || Date.now(), salt: sale() };
  p.sig = await sign(identity.privateKey, critPayload(p));
  return p;
}
export async function signReply(identity, f) {
  const r = { post: f.post, author: identity.pub, nick: f.nick || '', vedo: f.vedo || '', chiedo: f.chiedo || '', ese: f.ese || '', createdAt: f.createdAt || Date.now(), salt: sale() };
  r.sig = await sign(identity.privateKey, replyPayload(r));
  return r;
}
export const verifyCrit = (p) => verify(p.author, critPayload(p), p.sig || '');
export const verifyReply = (r) => verify(r.author, replyPayload(r), r.sig || '');
