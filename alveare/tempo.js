// La linea del tempo del Prof. Latta: cinque opere da mettere in ordine, dalla più antica alla più recente.
// Non chiede nomi o date a memoria: allena a riconoscere l'epoca da come è fatta un'opera.
// Prima le regole (senza pagina, così si possono provare), poi il tavolo.

import { OPERE, mescola } from './quiz.js';

export const QUANTE = 5;
const DISTANZA = 12; // anni minimi tra due opere: con meno, un «circa» potrebbe rendere falso l'ordine giusto

const PAROLE = { 'metà del Quattrocento': 1450 };
// L'anno da cui parte un'opera, come numero: «1490-1505 circa» vale 1490.
export function annoDi(o) {
  const m = /\d{4}/.exec(o.anno);
  return m ? Number(m[0]) : PAROLE[o.anno] || 0;
}

// Sceglie le opere: tutte lontane tra loro, preferendo quelle che non sono uscite nell'ultima mano.
export function pescaTempo(evita = [], rnd = Math.random) {
  const fuori = new Set(evita);
  const tutte = mescola(OPERE.filter((o) => annoDi(o)), rnd).sort((a, b) => fuori.has(a.id) - fuori.has(b.id));
  const mano = [];
  for (const o of tutte) {
    if (mano.length < QUANTE && mano.every((x) => Math.abs(annoDi(x) - annoDi(o)) >= DISTANZA)) mano.push(o);
  }
  // mai già in ordine: sarebbe un regalo
  while (mano.every((o, i) => !i || annoDi(mano[i - 1]) < annoDi(o))) mano.push(mano.shift());
  return mano;
}

export const inOrdine = (mano) => [...mano].sort((a, b) => annoDi(a) - annoDi(b));

// Per ogni posto dice se l'opera è quella giusta.
export function controlla(fila) {
  const giusta = inOrdine(fila);
  return fila.map((o, i) => o.id === giusta[i].id);
}

const uno = (list) => list[Math.floor(Math.random() * list.length)];
const CIAO = [
  'BZZ. Prof. Latta, ex audioguida. Cinque opere, un nastro del tempo: toccale dalla più antica alla più recente.',
  'Benvenuto, viaggiatore. Il tempo qui è rotto: rimettimi in fila queste cinque opere, dalla più vecchia.',
  'Mi hanno licenziato perché correggevo i visitatori. Ora tocca a te: dalla più antica alla più recente.',
];
const FINE = (n) =>
  n === QUANTE ? 'Sequenza perfetta. Emozione simulata: orgoglio.'
    : n >= 3 ? `${n} al posto giusto. Sopra la media di questa stazione. Sotto, l\u2019ordine vero.`
      : `${n === 1 ? 'Una' : n || 'Nessuna'} al posto giusto. Non è grave: sotto c\u2019è l\u2019ordine vero, toccale e te le spiego.`;

// Il tavolo. earn(tipo, opzioni) -> monete entrate.
export function createTempo({ $, el, earn, say }) {
  let mano = [];
  let fila = [];
  let finito = false;

  // Un'opera come tessera: si tocca, non ha scritte finché non si scopre l'anno.
  function tessera(o, azione, anno = '') {
    const b = el('button', 'tile');
    b.type = 'button';
    b.setAttribute('aria-label', `${o.titolo}, ${o.autore}${anno ? `, ${anno}` : ''}`);
    const i = el('img');
    i.src = `assets/opere/${o.id}.webp`;
    i.alt = '';
    b.append(i);
    if (anno) b.append(el('span', 'year', anno));
    b.addEventListener('click', () => azione(o));
    return b;
  }

  const spiega = (o) => say(`${o.titolo}, ${o.autore}, ${o.anno}. ${o.movimento}. ${o.occhio}`);

  function draw() {
    const su = $('tempo-fila');
    const giu = $('tempo-mano');
    su.textContent = '';
    giu.textContent = '';
    const esito = finito ? controlla(fila) : [];
    for (let i = 0; i < QUANTE; i++) {
      if (!fila[i]) {
        su.append(el('span', 'slot'));
        continue;
      }
      const t = tessera(fila[i], finito ? spiega : togli, finito ? String(annoDi(fila[i])) : '');
      if (finito) t.classList.add(esito[i] ? 'ok' : 'no');
      su.append(t);
    }
    if (finito && esito.some((x) => !x)) for (const o of inOrdine(fila)) giu.append(tessera(o, spiega, String(annoDi(o))));
    if (!finito) for (const o of mano) giu.append(fila.includes(o) ? el('span', 'slot gone') : tessera(o, metti));
    const pronto = finito || fila.length === QUANTE;
    $('buzz').disabled = !pronto;
    $('buzz').setAttribute('aria-label', finito ? 'Altre cinque opere' : 'Conferma l\u2019ordine');
  }

  function metti(o) {
    fila.push(o);
    draw();
    say(fila.length === QUANTE ? 'Fila completa. Premi il pulsante rosso, oppure tocca un\u2019opera per toglierla.' : `«${o.titolo}», ${o.autore}. ${fila.length === 1 ? 'E dopo?' : 'Poi?'}`);
  }

  function togli(o) {
    fila = fila.filter((x) => x !== o);
    draw();
  }

  function nuova() {
    mano = pescaTempo(mano.map((o) => o.id));
    fila = [];
    finito = false;
    draw();
  }

  function press() {
    if (finito) {
      nuova();
      return say('Altre cinque. Dalla più antica alla più recente.');
    }
    if (fila.length < QUANTE) return;
    finito = true;
    const n = controlla(fila).filter(Boolean).length;
    if (n) earn('tempo', { volte: n, nota: `${n} su ${QUANTE}` });
    if (n === QUANTE) earn('mano', { nota: 'Linea del tempo' });
    draw();
    say(FINE(n));
    if (navigator.vibrate) navigator.vibrate(n === QUANTE ? 8 : [20, 40, 20]);
  }

  $('buzz').addEventListener('click', press);
  return {
    open() {
      nuova();
      say(uno(CIAO));
    },
  };
}
