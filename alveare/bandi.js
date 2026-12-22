// Il tabellone delle partenze: le scadenze dei tuoi bandi, con quello che c'è da preparare e un semaforo.
// Il semaforo conta fattori di rischio che spunti tu leggendo il bando: non è un verdetto, e non dice mai «truffa».
// Qui ci sono solo le regole, senza niente della pagina. Tutto resta sul dispositivo.

// quello che di solito un bando chiede: ogni voce si può togliere o aggiungere
export const COSE = ['Portfolio', 'Testo sul progetto', 'Curriculum', 'Immagini nel formato richiesto', 'Modulo di iscrizione'];

// [chiave, cosa spunti, quanto pesa]
export const RISCHI = [
  ['diritti', 'Chiede i diritti sulle opere, anche a chi non vince', 3],
  ['ente', 'Non c\u2019è un ente riconoscibile né un contatto', 2],
  ['giuria', 'Non dice chi giudica', 1],
  ['premio', 'Non dice con chiarezza cosa si vince', 1],
  ['spese', 'Trasporto, assicurazione o allestimento sono a carico tuo', 1],
];
export const QUOTA_ALTA = 30; // euro: sopra, la quota pesa doppio

const pulisci = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const GIORNO = /^\d{4}-\d{2}-\d{2}$/;
const mezzanotte = (g) => {
  const [a, m, d] = g.split('-').map(Number);
  return Date.UTC(a, m - 1, d);
};
export const giornoDi = (t = Date.now()) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Prepara un bando dai campi della scheda. Restituisce { bando } oppure { errore }.
export function nuovo(campi, adesso = Date.now()) {
  const titolo = pulisci(campi.titolo, 140);
  const scadenza = String(campi.scadenza || '');
  if (!titolo) return { errore: 'Manca il titolo del bando.' };
  if (!GIORNO.test(scadenza) || Number.isNaN(mezzanotte(scadenza))) return { errore: 'Manca la data di scadenza.' };
  const quota = Math.max(0, Math.min(100000, Math.round(Number(campi.quota) || 0)));
  const link = pulisci(campi.link, 400);
  if (link && !/^https?:\/\/\S+$/i.test(link)) return { errore: 'Il link deve iniziare con https://' };
  const rischi = {};
  for (const [k] of RISCHI) if (campi.rischi && campi.rischi[k]) rischi[k] = true;
  return {
    bando: {
      id: `b${adesso.toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`,
      titolo,
      ente: pulisci(campi.ente, 140),
      scadenza,
      quota,
      link,
      rischi,
      cose: COSE.map((nome) => ({ nome, fatto: false })),
      creato: adesso,
    },
  };
}

// Giorni che mancano alla scadenza: 0 = oggi, negativo = già partito.
export const giorni = (scadenza, adesso = Date.now()) => Math.round((mezzanotte(scadenza) - mezzanotte(giornoDi(adesso))) / 86400000);

export function quando(b, adesso = Date.now()) {
  const g = giorni(b.scadenza, adesso);
  if (g < 0) return { g, stato: 'partito', testo: 'partito' };
  if (g === 0) return { g, stato: 'ora', testo: 'scade oggi' };
  if (g === 1) return { g, stato: 'ora', testo: 'scade domani' };
  return { g, stato: g <= 7 ? 'presto' : 'orario', testo: `tra ${g} giorni` };
}

// Il semaforo: somma i fattori di rischio. Dice anche perché, così la scelta resta a te.
export function semaforo(b) {
  const motivi = [];
  let punti = 0;
  if (b.quota > 0) {
    punti += b.quota > QUOTA_ALTA ? 2 : 1;
    motivi.push(b.quota > QUOTA_ALTA ? `Quota alta: ${b.quota} euro` : `Quota di ${b.quota} euro`);
  }
  for (const [k, testo, peso] of RISCHI) {
    if (b.rischi && b.rischi[k]) {
      punti += peso;
      motivi.push(testo);
    }
  }
  return { colore: punti >= 4 ? 'rosso' : punti >= 2 ? 'giallo' : 'verde', punti, motivi };
}

export const pronto = (b) => ({ fatte: b.cose.filter((c) => c.fatto).length, tutte: b.cose.length });

// Prima quelli che devono ancora partire, dal più vicino; in fondo quelli già partiti, dal più recente.
export function ordina(lista, adesso = Date.now()) {
  const g = (b) => giorni(b.scadenza, adesso);
  return [...lista].sort((a, b) => (g(a) < 0) - (g(b) < 0) || (g(a) < 0 ? g(b) - g(a) : g(a) - g(b)) || a.titolo.localeCompare(b.titolo));
}

// Le scadenze come file di calendario (.ics): un giorno intero per bando, con un promemoria una settimana prima.
const ics1 = (t) => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const piega = (riga) => riga.match(/.{1,70}/gu).join('\r\n ');
export function ics(lista, adesso = Date.now()) {
  const giorno = (g, piu = 0) => new Date(mezzanotte(g) + piu * 86400000).toISOString().slice(0, 10).replace(/-/g, '');
  const ora = new Date(adesso).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const righe = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bar 3000//Tabellone delle partenze//IT', 'CALSCALE:GREGORIAN'];
  for (const b of ordina(lista, adesso)) {
    if (giorni(b.scadenza, adesso) < 0) continue;
    const s = semaforo(b);
    const p = pronto(b);
    const note = [b.ente && `Ente: ${b.ente}`, b.quota ? `Quota: ${b.quota} euro` : 'Senza quota', `Pronto: ${p.fatte} su ${p.tutte}`, s.motivi.length && `Da guardare: ${s.motivi.join('; ')}`, b.link].filter(Boolean).join('\n');
    righe.push('BEGIN:VEVENT', `UID:${b.id}@bar3000`, `DTSTAMP:${ora}`, `DTSTART;VALUE=DATE:${giorno(b.scadenza)}`, `DTEND;VALUE=DATE:${giorno(b.scadenza, 1)}`, `SUMMARY:${ics1(`Scadenza: ${b.titolo}`)}`, `DESCRIPTION:${ics1(note)}`);
    righe.push('BEGIN:VALARM', 'TRIGGER:-P7D', 'ACTION:DISPLAY', `DESCRIPTION:${ics1(`Tra una settimana scade: ${b.titolo}`)}`, 'END:VALARM', 'END:VEVENT');
  }
  righe.push('END:VCALENDAR');
  return righe.map(piega).join('\r\n') + '\r\n';
}
