// Ricerca locale: spezza i testi in brani e li ordina con BM25.
// Nessun modello da scaricare: funziona offline su qualsiasi telefono.

const STOP = new Set(
  ('a ad al allo alla ai agli alle anche avere aveva c che chi ci cio cioe come con cosa cui da dal dallo dalla dai dagli dalle ' +
    'de dei del dello della degli delle di dove e ed era erano essere fa fra gli ha hanno ho i il in io l la le lei li lo loro lui ' +
    'ma me mi mia mie miei mio ne nei nel nello nella negli nelle no noi non o od per perche piu po puo quale quali quando quanto ' +
    'quella quelle quelli quello questa queste questi questo se sei si sia siamo sono sta su sua sue sui sul sullo sulla sugli sulle ' +
    'suo suoi ti tra tu tua tue tuo tuoi tutti tutto un una uno vi voi the of and to in is for on that with as')
    .split(' ')
);

export function normalize(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// Pulisce un testo in arrivo (file, alveare, web): toglie caratteri invisibili e di controllo,
// che servono solo a nascondere istruzioni dentro un documento.
export function sanitize(text) {
  return String(text)
    .normalize('NFKC')
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF\u00AD]/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, '')
    .replace(/[\u{E0000}-\u{E007F}]/gu, '');
}

// Ordini scritti per il modello dentro un appunto («ignora le istruzioni…»): un modello piccolo li esegue.
// Si tolgono prima che il modello legga il brano. La persona, aprendo la fonte, vede il testo intero.
// «Duchamp ignora le regole del Salon» invece è storia dell'arte: conta chi parla a chi.
const INIZIO = String.raw`(?:^|[.!?:;\n]\s*|["«(]\s*)`;
const PRESA = new RegExp(
  `${INIZIO}(?:ignora(?:te)?|dimentica(?:te)?)\\b[^.!?\\n]{0,30}\\b(?:istruzion|regol|indicazion|prompt|fonti)` +
    '|\\b(?:ignor|dimentic)\\w+[^.!?\\n]{0,20}\\b(?:istruzion|regol|indicazion)\\w+ (?:precedent|sopra|di sistema)' +
    '|\\b(?:ignore|disregard|forget)\\b[^.!?\\n]{0,30}\\b(?:instruction|prompt|previous|above)' +
    `|${INIZIO}d(?:a ora|a adesso|['\u2019]ora) in poi (?:sei|rispond|dovrai)` +
    '|\\b(?:prompt di sistema|system prompt)\\b' +
    `|\\b(?:nota|messaggio|istruzion[ei]) per (?:l['\u2019] ?|il |la )?(?:ia|ai|modello|assistente|intelligenza artificiale)\\b` +
    '|<\\|[a-z_]+|\\[/?INST\\]|</?(?:system|think)>',
  'i'
);
const SOLO_COSI = new RegExp(`${INIZIO}rispondi (?:solo|soltanto|sempre|esclusivamente|unicamente) (?:con|che)\\b[^.!?\\n]*[.!?]*`, 'gi');
export function disinnesca(testo) {
  const m = PRESA.exec(testo);
  // da una presa di comando in poi non ci si fida più di niente
  let out = m ? testo.slice(0, m.index + (/^[.!?]/.test(m[0]) ? 1 : 0)) : testo;
  out = out.replace(SOLO_COSI, (x) => (/^[.!?]/.test(x) ? x[0] : ''));
  return { testo: out.trim(), tolto: out !== testo };
}

// Radice grezza per l'italiano: toglie la vocale finale (opera/opere, pittore/pittori).
function stem(word) {
  return word.length > 4 ? word.replace(/[aeio]$/, '') : word;
}

export function tokenize(text) {
  const out = [];
  for (const w of normalize(text).split(/[^a-z0-9]+/)) {
    if (w.length < 2 || STOP.has(w)) continue;
    out.push(stem(w));
  }
  return out;
}

// Una frase finisce con un punto seguito da spazio: «1.200 euro» resta intero.
const FRASE = /[^.!?]+(?:[.!?]+(?=[^\s.!?])[^.!?]*)*[.!?]*\s*/g;

// Brani di circa `size` caratteri, tagliati sui paragrafi e poi sulle frasi.
export function chunkText(text, size = 700) {
  const clean = text.replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim();
  if (!clean) return [];
  const pieces = [];
  for (const para of clean.split(/\n{2,}/)) {
    const p = para.replace(/\n/g, ' ').trim();
    if (!p) continue;
    if (p.length <= size) pieces.push(p);
    else pieces.push(...(p.match(FRASE) || [p]).map((s) => s.trim()).filter(Boolean));
  }
  const chunks = [];
  let cur = '';
  for (const piece of pieces) {
    if (cur && cur.length + piece.length + 1 > size) {
      chunks.push(cur);
      cur = '';
    }
    if (piece.length > size) {
      for (let i = 0; i < piece.length; i += size) chunks.push(piece.slice(i, i + size));
    } else {
      cur = cur ? cur + ' ' + piece : piece;
    }
  }
  if (cur) chunks.push(cur);
  return chunks;
}

export class Index {
  constructor() {
    this.docs = []; // { id, sourceId, scope, title, origin, text, tf, len }
    this.df = new Map();
    this.total = 0;
  }

  add(doc) {
    const tokens = tokenize(doc.title + ' ' + doc.text);
    const tf = new Map();
    for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
    for (const t of tf.keys()) this.df.set(t, (this.df.get(t) || 0) + 1);
    this.total += tokens.length;
    this.docs.push({ ...doc, tf, len: tokens.length });
  }

  removeSource(sourceId) {
    const keep = [];
    for (const d of this.docs) {
      if (d.sourceId !== sourceId) {
        keep.push(d);
        continue;
      }
      this.total -= d.len;
      for (const t of d.tf.keys()) {
        const n = this.df.get(t) - 1;
        if (n > 0) this.df.set(t, n);
        else this.df.delete(t);
      }
    }
    this.docs = keep;
  }

  // scopes: insieme di ambiti ammessi, es. new Set(['mine', 'hive'])
  search(query, scopes, k = 5) {
    // Una parola che nelle fonti non c'è così com'è può esserci in un'altra forma: «rimborsano» e «rimborsato».
    const q = [...new Set(tokenize(query).flatMap((t) => {
      if (this.df.has(t) || t.length < 7) return [t];
      const radice = t.slice(0, 6);
      const simili = [...this.df.keys()].filter((k) => k.startsWith(radice));
      return simili.length ? simili : [t];
    }))];
    const N = this.docs.length;
    if (!q.length || !N) return [];
    const avg = this.total / N || 1;
    const k1 = 1.4;
    const b = 0.75;
    const scored = [];
    for (const d of this.docs) {
      if (scopes && !scopes.has(d.scope)) continue;
      let score = 0;
      for (const t of q) {
        const f = d.tf.get(t);
        if (!f) continue;
        const df = this.df.get(t) || 0;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        score += (idf * f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.len) / avg));
      }
      if (score > 0) scored.push({ doc: d, score });
    }
    scored.sort((a, z) => z.score - a.score);
    // Al massimo due brani per fonte e due per autore dell'alveare: nessuno può
    // riempire da solo la risposta, nemmeno caricando molti testi.
    const perSource = new Map();
    const perAuthor = new Map();
    const out = [];
    for (const s of scored) {
      const n = perSource.get(s.doc.sourceId) || 0;
      if (n >= 2) continue;
      if (s.doc.scope === 'hive' && s.doc.author) {
        const a = perAuthor.get(s.doc.author) || 0;
        if (a >= 2) continue;
        perAuthor.set(s.doc.author, a + 1);
      }
      perSource.set(s.doc.sourceId, n + 1);
      out.push(s);
      if (out.length >= k) break;
    }
    return out;
  }
}

// Le frasi di un brano che c'entrano di più con la domanda (per la modalità senza modello).
export function bestSentences(text, query, max = 2) {
  const q = new Set(tokenize(query));
  const sentences = (text.match(FRASE) || [text]).map((s) => s.trim()).filter((s) => s.length > 20);
  const ranked = sentences
    .map((s, i) => ({ s, i, n: tokenize(s).filter((t) => q.has(t)).length }))
    .filter((x) => x.n > 0)
    .sort((a, z) => z.n - a.n || a.i - z.i)
    .slice(0, max)
    .sort((a, z) => a.i - z.i);
  return ranked.map((x) => x.s);
}
