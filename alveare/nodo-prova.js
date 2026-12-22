// Il nodo di prova: gira dentro la pagina, per provare l'alveare e la stanza del crit dove un nodo vero non c'è.
// È lo stesso cuore del nodo vero (nucleo.js); cambia solo il deposito, che qui è l'archivio del browser.
// Niente esce dal dispositivo: i «compagni» che trovi dentro sono finti e lo dicono.
import { kv } from './db.js';
import { creaNodo, depositoInMemoria } from './nucleo.js';
import { newIdentity, signCell, signCrit, signReply } from './chain.js';

// Quello che c'è nel nodo di prova la prima volta: tre appunti e due lavori in corso, firmati da compagni inventati.
export const SEME = {
  appunti: [
    ['Mira (finta)', 'Velatura a olio: appunti di laboratorio', 'La velatura è uno strato di colore trasparente steso su uno strato già asciutto. Si diluisce con un medium (olio e poca essenza), non con solo solvente, altrimenti lo strato resta magro e opaco. Regola del grasso su magro: ogni strato ha un po\u2019 più olio di quello sotto, così asciugando non si screpola. Una velatura cambia il tono sotto senza coprirlo: un blu trasparente su un giallo asciutto dà un verde più profondo di quello mescolato sulla tavolozza.', 'Appunti del corso di pittura'],
    ['Teo (finto)', 'Terzi e sezione aurea: cosa uso davvero', 'La regola dei terzi divide l\u2019immagine in tre fasce uguali, in orizzontale e in verticale: i quattro incroci sono punti dove l\u2019occhio si ferma volentieri. La sezione aurea è un rapporto di circa 1 a 1,618: divide un lato in due parti disuguali e cade un po\u2019 più vicino al centro rispetto al terzo. In pratica sono due griglie simili: servono a non mettere tutto al centro senza un motivo. Prima di scegliere faccio tre miniature di composizione, due minuti l\u2019una.', 'Appunti del corso di progettazione'],
    ['Sam (finto)', 'Uno statement in cinque frasi', 'Uno: cosa faccio, con parole concrete (materiali, formato). Due: da dove parte il lavoro (un\u2019osservazione, un luogo, una domanda). Tre: come lo faccio, in una frase. Quattro: cosa vorrei che succedesse a chi guarda. Cinque: su cosa sto lavorando adesso. Niente «indagare» o «esplorare» se non dico che cosa. Poi lo leggo ad alta voce: dove inciampo, la frase è troppo lunga.', 'Appunti dal laboratorio di scrittura'],
  ],
  lavori: [
    { chi: 1, titolo: 'Manifesto per la mostra di fine anno, bozza 2', domanda: 'Il titolo si legge abbastanza o si perde nello sfondo?', disegno: 'manifesto', risposte: [[0, 'Vedo tre fasce: un cielo scuro, una forma chiara al centro, il titolo in basso.', 'Mi chiedo se il titolo debba stare proprio sul bordo.', 'E se salisse dentro la forma chiara, più grande?']] },
    { chi: 0, titolo: 'Natura morta, primo strato', domanda: 'Le ombre sono troppo fredde rispetto alla luce?', disegno: 'natura', risposte: [] },
  ],
};

// Due schizzi fatti di poche forme, disegnati al momento: così non servono immagini in più.
function schizzo(quale) {
  try {
    const c = document.createElement('canvas');
    c.width = 480;
    c.height = 600;
    const x = c.getContext('2d');
    const forma = (colore, f) => ((x.fillStyle = colore), x.beginPath(), f(), x.fill());
    if (quale === 'manifesto') {
      forma('#1d2440', () => x.rect(0, 0, 480, 600));
      forma('#e9dcc0', () => x.ellipse(240, 250, 150, 170, 0, 0, 7));
      forma('#d9573f', () => x.ellipse(290, 210, 60, 60, 0, 0, 7));
      forma('#1d2440', () => x.rect(150, 300, 180, 16));
      x.fillStyle = '#e9dcc0';
      x.font = 'bold 46px sans-serif';
      x.fillText('FINE ANNO', 104, 560);
    } else {
      forma('#6f7a6a', () => x.rect(0, 0, 480, 600));
      forma('#3f4a52', () => x.rect(0, 390, 480, 210));
      forma('#2c3a52', () => x.ellipse(250, 430, 150, 28, 0, 0, 7));
      forma('#c9813a', () => x.ellipse(190, 350, 78, 80, 0, 0, 7));
      forma('#e3c46a', () => x.ellipse(300, 370, 56, 58, 0, 0, 7));
      forma('#8fa37a', () => x.rect(330, 190, 60, 220));
    }
    const u = c.toDataURL('image/webp', 0.7);
    return /^data:image\/(webp|png);base64,/.test(u) && u.length < 180000 ? u : '';
  } catch {
    return ''; // senza pagina (nelle prove) o senza disegno: il lavoro resta, senza foto
  }
}

// Riempie un nodo appena nato. «ora» serve alle prove per fissare le date.
export async function semina(nodo, ora = Date.now()) {
  const chi = [];
  for (const [nick] of SEME.appunti) chi.push({ nick, id: await newIdentity() });
  const manda = (percorso, corpo) => nodo.rispondi({ metodo: 'POST', percorso, corpo });
  let t = ora - 5 * 86400000;
  for (const [i, [nick, title, text, source]] of SEME.appunti.entries()) {
    await manda('/api/cells', await signCell(chi[i].id, { nick, title, text, source, createdAt: (t += 3600000) }));
  }
  t = ora - 20 * 3600000;
  for (const l of SEME.lavori) {
    const out = await manda('/api/crit', await signCrit(chi[l.chi].id, { nick: chi[l.chi].nick, title: l.titolo, ask: l.domanda, image: schizzo(l.disegno), createdAt: (t += 3600000) }));
    for (const [da, vedo, chiedo, ese] of l.risposte) {
      await manda('/api/crit/reply', await signReply(chi[da].id, { post: out.corpo.id, nick: chi[da].nick, vedo, chiedo, ese, createdAt: t + 1800000 }));
    }
  }
}

let pronto;
async function accendi() {
  const stato = (await kv.get('nodoProva', null)) || { catena: [], cose: {} };
  let tra = 0;
  const salva = () => {
    clearTimeout(tra);
    tra = setTimeout(() => kv.set('nodoProva', stato).catch(() => {}), 120);
  };
  const nodo = creaNodo({ deposito: depositoInMemoria(stato, salva), info: { llm: '', search: '', prova: true } });
  if (!stato.seminato) {
    try {
      await semina(nodo);
    } catch {
      // browser senza firme Ed25519: il nodo di prova resta vuoto, e l'app lo dice quando provi a pubblicare
    }
    stato.seminato = true;
    salva();
  }
  return nodo;
}

// La stessa richiesta che l'app farebbe in rete, servita dalla pagina.
export async function chiedi(percorso, opts = {}) {
  const nodo = await (pronto || (pronto = accendi()));
  const url = new URL(percorso, 'http://prova');
  let corpo = {};
  try {
    corpo = opts.body ? JSON.parse(opts.body) : {};
  } catch {}
  const out = (await nodo.rispondi({ metodo: opts.method || 'GET', percorso: url.pathname, query: url.searchParams, corpo })) || { stato: 404, corpo: { error: 'Non trovato.' } };
  return new Response(JSON.stringify(out.corpo), { status: out.stato, headers: { 'Content-Type': 'application/json' } });
}
