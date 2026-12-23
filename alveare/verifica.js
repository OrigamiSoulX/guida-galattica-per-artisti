// Controlla la risposta del modello contro le fonti, senza un altro modello.
// Un modello piccolo a volte inventa: qui si guarda, frase per frase, se le parole e i numeri
// stanno davvero nei brani. Quello che non ci sta viene mostrato sbiadito, non nascosto.
import { tokenize } from './search.js';

const RAD = (t) => (t.length > 6 ? t.slice(0, 6) : t); // «illumina» e «illuminano» sono la stessa parola
// Verbi e legami che stanno in qualunque frase: non dicono da dove viene.
const VUOTE = new Set(tokenize('devi deve devono bisogna serve servono puoi puo possono fare fai fatto viene vengono poiche quindi pero invece mentre ogni molto sempre solo proprio stesso stessa ottenere usare usa usato secondo fonte fonti cosi ancora altri altre altro').map(RAD));
const parole = (s) => tokenize(s.replace(/\[\d+\]/g, ' ')).filter((t) => !/^\d/.test(t)).map(RAD).filter((t) => !VUOTE.has(t));
const numeri = (s) => (s.replace(/\[\d+\]/g, ' ').match(/\d+(?:[.,:]\d+)*/g) || []).map((n) => n.replace(/(\d)\.(?=\d{3}\b)/g, '$1').replace(/[,.:]0+$/, ''));
// Chi ammette di non sapere non va controllato: è quello che vogliamo.
const AMMETTE = /\bsono un['’]intelligenza artificiale|\bnon (posso|conosco|lo so|so\b|lo trovo|trovo|c['’]è|ci sono|viene (detto|specificat|indicat)|è (specificat|scritt|indicat|precisat)|(lo )?(dice|dicono|specifica|specificano|indica|indicano|precisa|parla|parlano)|ho (fonti|informazioni|dati|notizie))/i;

export const frasi = (t) => t.match(/[^.!?\n]+(?:[.!?](?=\S)[^.!?\n]*)*[.!?]*(?:\s*\[\d{1,2}\])*[.!?]*\s*|\n+/g) || [];

export function controlla(testo, brani, domanda = '', spiega = false) {
  if (!brani.length) return { testo, dubbi: [], tutte: false };
  const fonti = brani.map((p) => ({ parole: new Set(parole(`${p.title} ${p.text}`)), numeri: new Set(numeri(`${p.title} ${p.text}`)) }));
  const chieste = new Set(parole(domanda));
  const numeriChiesti = new Set(numeri(domanda));
  const quanto = (ps, ns, f) => {
    if (ns.some((n) => !f.numeri.has(n) && !numeriChiesti.has(n))) return 0;
    return ps.length ? ps.filter((p) => f.parole.has(p)).length / ps.length : 1;
  };
  const dubbi = [];
  const spie = []; // solo per tarare le soglie
  let controllate = 0;
  const dette = new Set(); // i modelli piccoli a volte si incantano e ripetono la stessa frase
  const fuori = frasi(testo).map((frase) => {
    const chiave = tokenize(frase.replace(/\[\d+\]/g, ' ')).join(' ');
    if (chiave.length > 20) {
      if (dette.has(chiave)) return '';
      dette.add(chiave);
    }
    // riferimenti a fonti che non esistono: via
    let s = frase.replace(/\s*\[(\d{1,2})\]/g, (m, n) => (+n >= 1 && +n <= brani.length ? m : ''));
    // le parole riprese dalla domanda non provano niente
    const ps = parole(s).filter((p) => !chieste.has(p));
    const ns = numeri(s);
    if (/\?\s*$/.test(s) || AMMETTE.test(s) || (ps.length < 2 && !ns.length)) return s;
    controllate++;
    const voti = fonti.map((f) => quanto(ps, ns, f));
    const citate = [...s.matchAll(/\[(\d{1,2})\]/g)].map((m) => +m[1] - 1);
    const migliore = voti.indexOf(Math.max(...voti));
    if (citate.length) {
      const insieme = { parole: new Set(citate.flatMap((i) => [...fonti[i].parole])), numeri: new Set(citate.flatMap((i) => [...fonti[i].numeri])) };
      const v = quanto(ps, ns, insieme);
      spie.push(`${v.toFixed(2)} / ${voti[migliore].toFixed(2)} ${s.trim()}`);
      // ha citato il brano sbagliato, ma la frase sta in un altro: si corregge il numero
      if (v < 0.35 && voti[migliore] >= 0.5) s = s.replace(/(\s*\[\d{1,2}\])+/, ` [${migliore + 1}]`);
      else if (v < (ns.length ? 0.3 : 0.5)) dubbi.push(s.trim());
    } else if (voti[migliore] >= 0.6) {
      s = s.replace(/([.!]*)(\s*)$/, ` [${migliore + 1}]$1$2`); // la fonte c'è, mancava solo il numero
    } else if (voti[migliore] < (ns.length ? 0.3 : 0.5)) dubbi.push(s.trim());
    return s;
  });
  return { testo: fuori.join('').trim(), dubbi, tutte: controllate > 0 && dubbi.length === controllate, ...(spiega ? { voti: spie } : {}) };
}
