// Archivio sul dispositivo (IndexedDB). Niente di quello che è qui esce dal telefono
// a meno che tu non lo condivida.

const NAME = 'alveare';
const VERSION = 1;
let dbPromise;

function open() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(NAME, VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        db.createObjectStore('kv');
        db.createObjectStore('sources', { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

async function run(store, mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const req = fn(tx.objectStore(store));
    tx.oncomplete = () => resolve(req && req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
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
