// Ricerca sul web. È spenta finché non la accendi.
// Con un nodo collegato la ricerca la fa il nodo: il sito di ricerca vede il nodo, non il telefono.
// Senza nodo la domanda va direttamente a Wikipedia.

import { nodeFetch } from './hive.js';

const WIKI =
  'https://it.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=4' +
  '&prop=extracts|info&exintro=1&explaintext=1&exlimit=4&inprop=url&gsrsearch=';

export async function searchWeb(query, node, nodeOk) {
  if (nodeOk) {
    const res = await nodeFetch(node, `/api/search?q=${encodeURIComponent(query)}`, { timeout: 15000 });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || 'Ricerca non riuscita.');
    return body.results || [];
  }
  const res = await fetch(WIKI + encodeURIComponent(query), { signal: AbortSignal.timeout(12000), referrerPolicy: 'no-referrer' });
  if (!res.ok) throw new Error('Wikipedia non risponde.');
  const j = await res.json();
  return Object.values(j.query?.pages || {})
    .sort((a, b) => a.index - b.index)
    .filter((p) => p.extract)
    .map((p) => ({ title: p.title, url: p.fullurl, text: p.extract.slice(0, 1200) }));
}

export const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'web';
  }
};
