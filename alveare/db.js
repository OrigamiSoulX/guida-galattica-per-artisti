// Archivio sul dispositivo (IndexedDB). Niente di quello che è qui esce dal telefono
// a meno che tu non lo condivida.

const NAME = 'alveare';
const VERSION = 1;
let dbPromise;

// Dove IndexedDB non c'è o non risponde (navigazione privata, pagina incorniciata) l'app funziona lo stesso:
// tiene tutto in memoria finché resta aperta.
let memoria = null;
const finto = (m) => ({
  get: (k) => ({ result: m.get(k) }),
  getAll: () => ({ result: [...m.values()] }),
  put: (v, k) => (m.set(k === undefined ? v.id : k, v), {}),
  delete: (k) => (m.delete(k), {}),
});

function open() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const tardi = setTimeout(() => reject(new Error('archivio muto')), 4000);
      const req = indexedDB.open(NAME, VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        db.createObjectStore('kv');
        db.createObjectStore('sources', { keyPath: 'id' });
      };
      req.onsuccess = () => (clearTimeout(tardi), resolve(req.result));
      req.onerror = () => (clearTimeout(tardi), reject(req.error));
    });
  }
  return dbPromise;
}

async function run(store, mode, fn) {
  if (!memoria) {
    try {
      const db = await open();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(store, mode);
        const req = fn(tx.objectStore(store));
        tx.oncomplete = () => resolve(req && req.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } catch (e) {
      if (dbPromise && (await dbPromise.then(() => true, () => false))) throw e; // l'archivio c'è: l'errore è vero
      memoria = { kv: new Map(), sources: new Map() };
    }
  }
  return fn(finto(memoria[store])).result;
}

export const kv = {
  get: (key, fallback) => run('kv', 'readonly', (s) => s.get(key)).then((v) => (v === undefined ? fallback : v)),
  set: (key, value) => run('kv', 'readwrite', (s) => s.put(value, key)),
  del: (key) => run('kv', 'readwrite', (s) => s.delete(key)),
};

export const sources = {
  all: () => run('sources', 'readonly', (s) => s.getAll()),
  get: (id) => run('sources', 'readonly', (s) => s.get(id)),
  put: (src) => run('sources', 'readwrite', (s) => s.put(src)),
  del: (id) => run('sources', 'readwrite', (s) => s.delete(id)),
};

export async function wipe() {
  if (memoria) return void (memoria = { kv: new Map(), sources: new Map() });
  const db = await open();
  db.close();
  dbPromise = null;
  await new Promise((resolve, reject) => {
    const req = indexedDB.deleteDatabase(NAME);
    req.onsuccess = resolve;
    req.onerror = () => reject(req.error);
    req.onblocked = resolve;
  });
}

// Falso quando l'archivio è solo in memoria: chiudendo la pagina si perde tutto.
export const persistente = () => !memoria;
