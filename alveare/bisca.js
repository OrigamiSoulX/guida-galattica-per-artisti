// I tavoli del retro: la bisca delle flash card (Zio Tris). La linea del tempo del Prof. Latta sta in tempo.js.
// Non si gioca a soldi: si vince solo sapere. Le monete le decide monete.js, il mazzo quiz.js.

import { pesca, segna, domanda, OPERE, IMPARATA } from './quiz.js';
import { createTempo } from './tempo.js';

const uno = (list) => list[Math.floor(Math.random() * list.length)];

// Chi tiene il tavolo: che mazzo usa e come parla (il carattere di ognuno sta in arte/PERSONAGGI.md).
// Zio Tris sussurra e ti chiama «nipote».
const BANCHI = {
  losco: {
    img: 'assets/bisca/tris.webp',
    ciao: ['Psst, nipote. Da Zio Tris non si gioca a soldi: si gioca a chi ne sa di più. Tocca il mazzo.', 'Siediti, nipote. Cinque carte, cinque opere. Nessuno ti ha visto entrare.', 'Carte pulite, parola di Zio Tris. Le opere sono vere, il resto non chiedere.'],
    giusta: ['Occhio fino, nipote.', 'Questa la sapevi. Non mi piace.', 'Giusta. Tieni, e non dire chi te le ha date.', 'Il terzo occhio conferma. Parla piano però.'],
    sbagliata: ['No. Guardala bene: te la rimetto nel mazzo.', 'Sbagliata. Capita, la rivedi presto.', 'Macché. Gira la carta e impara, offre la casa.'],
    piena: 'Cinque su cinque. Se torni domani dico che non ti conosco.',
    fine: (n) => `${n} su 5. ${n >= 3 ? 'Non male, per uno di passaggio.' : 'Il mazzo oggi ti ha guardato storto.'} Un\u2019altra mano?`,
    vuoto: 'Oggi le hai già viste tutte: le carte ripagano domani. Ma ripassare è gratis.',
  },
};

// earn(tipo, opzioni) -> monete entrate · progressi: oggetto che resta salvato · save(): lo salva
export function createDen({ $, el, earn, progressi, save, onClose }) {
  const box = $('den');
  const banco = BANCHI.losco;
  let mano = [];
  let i = 0;
  let giuste = 0;
  let q = null;
  let risposto = false;

  function say(text) {
    const p = $('den-say');
    p.textContent = text;
    p.classList.remove('pop');
    void p.offsetWidth;
    p.classList.add('pop');
  }

  function score() {
    const imparate = OPERE.filter((o) => (progressi[o.id]?.livello || 0) >= IMPARATA).length;
    const viste = OPERE.filter((o) => progressi[o.id]).length;
    $('den-score').textContent = `Opere viste ${viste} · imparate ${imparate} · nel mazzo ${OPERE.length}`;
  }

  function idle() {
    $('card').hidden = true;
    $('card-next').hidden = true;
    $('choices').textContent = '';
    $('deck').hidden = false;
    score();
  }

  function open(chi) {
    box.dataset.host = chi;
    $('den-scene').src = chi === 'robot' ? 'assets/bisca/latta.webp' : banco.img;
    box.setAttribute('aria-hidden', 'false');
    $('tempo').hidden = $('buzz').hidden = chi !== 'robot';
    $('bisca').hidden = chi === 'robot';
    if (chi === 'robot') return tempo.open();
    idle();
    say(uno(banco.ciao));
  }

  function close() {
    box.setAttribute('aria-hidden', 'true');
    onClose();
  }

  function deal() {
    mano = pesca(progressi, 5);
    i = 0;
    giuste = 0;
    $('deck').hidden = true;
    show();
  }

  function show() {
    const o = mano[i];
    q = domanda(o);
    risposto = false;
    const card = $('card');
    $('card-img').src = `assets/opere/${o.id}.webp`;
    $('card-img').alt = 'L\u2019opera da riconoscere';
    $('card-title').textContent = o.titolo;
    $('card-meta').textContent = `${o.autore} · ${o.anno}\n${o.movimento} · ${o.museo}`;
    $('card-eye').textContent = o.occhio;
    card.hidden = false;
    card.classList.remove('flipped', 'deal');
    void card.offsetWidth;
    card.classList.add('deal');
    $('card-next').hidden = true;
    const box2 = $('choices');
    box2.textContent = '';
    for (const s of q.scelte) {
      const b = el('button', 'choice', s);
      b.type = 'button';
      b.addEventListener('click', () => pick(b, s));
      box2.append(b);
    }
    say(`${i + 1} di 5. ${q.testo}`);
  }

  function pick(button, scelta) {
    if (risposto) return;
    risposto = true;
    const o = mano[i];
    const ok = scelta === q.giusta;
    for (const b of $('choices').children) {
      b.disabled = true;
      if (b.textContent === q.giusta) b.classList.add('ok');
    }
    if (!ok) button.classList.add('no');
    let monete = 0;
    if (ok) {
      giuste += 1;
      monete += earn('carta', { ref: o.id, nota: o.titolo });
    }
    if (segna(progressi, o.id, ok).imparata) monete += earn('imparata', { ref: o.id, nota: o.titolo });
    save();
    $('card').classList.add('flipped');
    $('card-next').hidden = false;
    say(ok ? `${uno(banco.giusta)}${monete ? '' : ' (Oggi questa ha già pagato.)'}` : `${uno(banco.sbagliata)} Era: ${q.giusta}.`);
    if (navigator.vibrate) navigator.vibrate(ok ? 8 : [20, 40, 20]);
    score();
  }

  function next() {
    if (!risposto) return;
    i += 1;
    if (i < mano.length) return show();
    idle();
    if (giuste === mano.length) {
      earn('mano', { nota: 'Bisca' });
      say(banco.piena);
    } else say(banco.fine(giuste));
  }

  const tempo = createTempo({ $, el, earn, say });
  $('deck').addEventListener('click', deal);
  $('card-next').addEventListener('click', next);
  $('card').addEventListener('click', () => risposto && next());
  $('den-close').addEventListener('click', close);
  return { open, close };
}
