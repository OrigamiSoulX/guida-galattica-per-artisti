// Le monete del Bar 3000. Si guadagnano facendo cose, non si comprano e non valgono soldi.
// Si spendono solo al distributore (negozio.js), per piccole cose che non danno nessun vantaggio.
// Il conto sta solo su questo dispositivo. Qui ci sono le regole, senza niente della pagina: così si possono provare.

// quanto: monete per volta · tetto: volte al giorno · una: 'giorno' o 'sempre', la stessa cosa paga una volta sola
export const REGOLE = {
  presenza: { quanto: 1, tetto: 20, testo: 'Ogni quarto d\u2019ora al bar' },
  domanda: { quanto: 1, tetto: 10, testo: 'Una domanda al barista' },
  curiosita: { quanto: 1, tetto: 5, testo: 'Una curiosità dal delfino' },
  carta: { quanto: 2, una: 'giorno', testo: 'Un\u2019opera riconosciuta' },
  tempo: { quanto: 1, tetto: 25, testo: 'Un\u2019opera al posto giusto nel tempo' },
  mano: { quanto: 5, tetto: 5, testo: 'Una mano perfetta a uno dei tavoli' },
  imparata: { quanto: 5, una: 'sempre', testo: 'Un\u2019opera imparata' },
  idea: { quanto: 3, tetto: 3, testo: 'Un metodo creativo finito' },
  fonte: { quanto: 5, tetto: 5, una: 'sempre', testo: 'Una conoscenza caricata' },
  condivisa: { quanto: 10, tetto: 5, una: 'sempre', testo: 'Una conoscenza condivisa' },
  attinta: { quanto: 3, testo: 'Qualcuno attinge da te' },
  diario: { quanto: 2, tetto: 1, testo: 'Una pagina di diario' },
  esercizio: { quanto: 2, tetto: 2, testo: 'Un esercizio a tempo finito' },
  crit: { quanto: 3, tetto: 3, testo: 'Una risposta al lavoro di qualcuno' },
};

export const MINUTI = 15;
export const oggi = (t = Date.now()) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const nuovaBorsa = () => ({ monete: 0, giorno: '', conti: {}, oggi: {}, sempre: {}, usi: {}, minuti: 0, diario: [] });

// Aggiunge le monete se la regola lo permette. Restituisce quante ne sono entrate (0 = tetto raggiunto o già pagata).
export function guadagna(borsa, tipo, { ref = '', nota = '', volte = 1, adesso = Date.now() } = {}) {
  const r = REGOLE[tipo];
  if (!r || volte < 1) return 0;
  const g = oggi(adesso);
  if (borsa.giorno !== g) Object.assign(borsa, { giorno: g, conti: {}, oggi: {} });
  const fatte = borsa.conti[tipo] || 0;
  if (r.tetto && fatte >= r.tetto) return 0;
  if (r.tetto) volte = Math.min(volte, r.tetto - fatte);
  const chiave = `${tipo}:${ref}`;
  if (r.una === 'giorno' && borsa.oggi[chiave]) return 0;
  if (r.una === 'sempre' && borsa.sempre[chiave]) return 0;
  if (r.una === 'giorno') borsa.oggi[chiave] = 1;
  if (r.una === 'sempre') borsa.sempre[chiave] = 1;
  const n = r.quanto * volte;
  borsa.conti[tipo] = fatte + volte;
  borsa.monete += n;
  borsa.diario = [{ quando: adesso, tipo, nota: nota.slice(0, 120), n }, ...borsa.diario].slice(0, 40);
  return n;
}

// Toglie monete, se ci sono. Restituisce true se la spesa è andata.
export function spendi(borsa, n, nota = '', adesso = Date.now()) {
  if (!Number.isInteger(n) || n < 1 || borsa.monete < n) return false;
  borsa.monete -= n;
  borsa.diario = [{ quando: adesso, tipo: 'spesa', nota: nota.slice(0, 120), n: -n }, ...borsa.diario].slice(0, 40);
  return true;
}

// Un minuto passato al bar, con l'app davanti. Ogni quarto d'ora arriva una moneta.
export function minuto(borsa, adesso = Date.now()) {
  borsa.minuti += 1;
  if (borsa.minuti < MINUTI) return 0;
  borsa.minuti = 0;
  return guadagna(borsa, 'presenza', { adesso });
}

// Il nodo dice quante volte ogni tuo contributo è servito a qualcuno: si pagano solo le volte nuove.
export function attinte(borsa, conteggi, titoli = {}, adesso = Date.now()) {
  let tot = 0;
  for (const [id, n] of Object.entries(conteggi)) {
    const prima = borsa.usi[id] || 0;
    if (!Number.isInteger(n) || n <= prima) continue;
    tot += guadagna(borsa, 'attinta', { volte: n - prima, nota: titoli[id] || '', adesso });
    borsa.usi[id] = n;
  }
  return tot;
}

// Impronta corta di un testo: la stessa fonte caricata due volte paga una volta sola.
export function impronta(testo) {
  let h = 2166136261;
  for (const c of testo.toLowerCase().replace(/\s+/g, ' ').trim()) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return (h >>> 0).toString(36);
}
