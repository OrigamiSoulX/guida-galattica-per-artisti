// Il mazzo della bisca: sceglie le carte da ripassare e prepara le domande. Niente pagina, solo regole.
import { OPERE } from './opere.js';

const GIORNO = 86400000;
const ATTESA = [0, 1, 2, 4, 8, 16]; // giorni prima di rivedere una carta, secondo quante volte l'hai azzeccata
export const IMPARATA = 4;

export function mescola(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Prima le carte già viste che è ora di ripassare (le più deboli davanti), poi quelle nuove, poi le altre.
export function pesca(progressi, n = 5, adesso = Date.now(), rnd = Math.random) {
  const peso = (o) => {
    const p = progressi[o.id];
    if (!p) return 10;
    return p.prossima <= adesso ? p.livello : 20 + p.livello;
  };
  const scelte = mescola(OPERE, rnd).sort((a, b) => peso(a) - peso(b)).slice(0, n);
  return mescola(scelte, rnd);
}

// Aggiorna il livello di una carta. Sale al massimo una volta al giorno; se sbagli torna quasi all'inizio.
export function segna(progressi, id, giusta, adesso = Date.now()) {
  const p = progressi[id] || { livello: 0, prossima: 0, salita: 0 };
  const prima = p.livello;
  if (!giusta) Object.assign(p, { livello: Math.min(1, p.livello), prossima: adesso });
  else if (!p.salita || adesso - p.salita >= GIORNO * 0.8) {
    p.livello = Math.min(ATTESA.length - 1, p.livello + 1);
    p.salita = adesso;
    p.prossima = adesso + ATTESA[p.livello] * GIORNO;
  }
  progressi[id] = p;
  return { imparata: prima < IMPARATA && p.livello >= IMPARATA };
}

// Movimenti vicini tra loro: non si mettono mai uno contro l'altro, perché la risposta sarebbe discutibile.
const VICINI = [
  ['Rinascimento', 'Pittura fiamminga'],
  ['Barocco', 'Secolo d\u2019oro olandese'],
  ['Impressionismo', 'Postimpressionismo', 'Neoimpressionismo', 'Realismo', 'Estetismo', 'Arte naïf'],
  ['Astrattismo', 'Suprematismo', 'Neoplasticismo'],
  ['Romanticismo', 'Neoclassicismo', 'Preraffaelliti'],
];
const vicini = (a, b) => VICINI.some((g) => g.includes(a) && g.includes(b));
const SECOLI = ['XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];

function quattro(giusta, altre, rnd) {
  const uniche = [...new Set(altre)].filter((x) => x !== giusta).slice(0, 3);
  return mescola([giusta, ...uniche], rnd);
}

// mazzo 'quadri': vedi l'opera e dici chi l'ha fatta o come si chiama. mazzo 'domande': domande scritte.
export function domanda(o, mazzo, rnd = Math.random) {
  const altre = mescola(OPERE.filter((x) => x.id !== o.id), rnd);
  // le risposte sbagliate vengono prima dallo stesso secolo: così bisogna guardare davvero
  const stesse = [...altre.filter((x) => x.secolo === o.secolo), ...altre.filter((x) => x.secolo !== o.secolo)];
  const di = (campo, da = stesse) => quattro(o[campo], da.map((x) => x[campo]), rnd);
  if (mazzo === 'quadri') {
    return rnd() < 0.65
      ? { tipo: 'autore', testo: 'Chi l\u2019ha dipinta?', giusta: o.autore, scelte: di('autore') }
      : { tipo: 'titolo', testo: 'Come si chiama?', giusta: o.titolo, scelte: di('titolo') };
  }
  const tipi = ['opera'];
  if (!o.dubbio) tipi.push('movimento');
  if (!o.museo.startsWith('Copie')) tipi.push('museo');
  if (o.anno.includes('circa') === false && !/^1[4-9]90/.test(o.anno)) tipi.push('secolo');
  const tipo = tipi[Math.floor(rnd() * tipi.length)];
  const nome = `«${o.titolo}» di ${o.autore}`;
  if (tipo === 'movimento') {
    const lontani = altre.filter((x) => !x.dubbio && !vicini(x.movimento, o.movimento));
    return { tipo, testo: `${nome}: di che movimento parliamo?`, giusta: o.movimento, scelte: di('movimento', lontani) };
  }
  if (tipo === 'museo') return { tipo, testo: `Dove vai per vedere ${nome}?`, giusta: o.museo, scelte: di('museo', altre.filter((x) => !x.museo.startsWith('Copie'))) };
  if (tipo === 'secolo') {
    const scelte = quattro(o.secolo, mescola(SECOLI, rnd), rnd).sort((a, b) => SECOLI.indexOf(a) - SECOLI.indexOf(b));
    return { tipo, testo: `${nome}: di che secolo è?`, giusta: `${o.secolo} secolo`, scelte: scelte.map((s) => `${s} secolo`) };
  }
  return { tipo, testo: `Quale di queste è di ${o.autore}?`, giusta: o.titolo, scelte: quattro(o.titolo, stesse.filter((x) => x.autore !== o.autore).map((x) => x.titolo), rnd) };
}

export { OPERE };
