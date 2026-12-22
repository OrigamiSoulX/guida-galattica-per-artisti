// I tavoli del retro: la bisca delle flash card (Zio Tris). La linea del tempo del Prof. Latta sta in tempo.js.
// Non si gioca a soldi: si vince solo sapere. Le monete le decide monete.js, il mazzo quiz.js.
// Il tavolo si gioca con le dita, come un tavolo vero: la carta sta stesa in prospettiva e la gira lui;
// tu la tocchi per prenderla in mano, con due dita la ingrandisci, e strisciando la passi via.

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
// suono: { fai(nome) } per i rumori del tavolo (può mancare)
export function createDen({ $, el, earn, progressi, save, onClose, suono = { fai() {} } }) {
  const box = $('den');
  const banco = BANCHI.losco;
  let mano = [];
  let i = 0;
  let giuste = 0;
  let q = null;
  let risposto = false;
  let spiegato = false; // i gesti si spiegano una volta sola
  // la carta: stesa sul tavolo, oppure in mano (dritta e grande, da guardare bene)
  let inMano = false;
  let zoom = 1;
  let sposta = [0, 0];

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
    mano = [];
    $('card').hidden = true;
    $('choices').textContent = '';
    $('deck').classList.remove('lato', 'tocca');
    $('deck').setAttribute('aria-label', 'Pesca cinque carte');
    score();
  }

  // Posa o prende la carta. In mano si guarda da vicino: con due dita si ingrandisce e si sposta.
  function tieni(su) {
    inMano = su;
    zoom = 1;
    sposta = [0, 0];
    const c = $('card');
    c.classList.toggle('in-mano', su);
    c.setAttribute('aria-pressed', String(su));
    c.style.removeProperty('--zoom');
    c.style.removeProperty('--px');
    c.style.removeProperty('--py');
    suono.fai('carta');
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
    $('deck').classList.add('lato');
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
    card.classList.remove('flipped', 'deal', 'via', 'in-mano');
    card.style.cssText = '';
    inMano = false;
    void card.offsetWidth;
    card.classList.add('deal');
    $('deck').classList.remove('tocca');
    $('deck').setAttribute('aria-label', 'Il mazzo: prima rispondi, poi peschi la prossima');
    suono.fai('carta');
    const box2 = $('choices');
    box2.textContent = '';
    for (const s of q.scelte) {
      const b = el('button', 'choice', s);
      b.type = 'button';
      b.addEventListener('click', () => pick(b, s));
      box2.append(b);
    }
    say(`${i + 1} di 5. ${q.testo}${spiegato ? '' : ' Tocca la carta per prenderla in mano; con due dita la ingrandisci.'}`);
    spiegato = true;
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
    // la carta torna sul tavolo e la gira lui: il braccio esce dall'ombra, la volta, e rientra
    if (inMano) tieni(false);
    box.classList.remove('gira');
    void box.offsetWidth;
    box.classList.add('gira');
    suono.fai('gira');
    setTimeout(() => $('card').classList.add('flipped'), 300);
    setTimeout(() => suono.fai(ok ? 'giusta' : 'sbagliata'), 620);
    $('deck').classList.add('tocca');
    $('deck').setAttribute('aria-label', i + 1 < mano.length ? 'Pesca la prossima carta' : 'Chiudi la mano');
    say(`${ok ? `${uno(banco.giusta)}${monete ? '' : ' (Oggi questa ha già pagato.)'}` : `${uno(banco.sbagliata)} Era: ${q.giusta}.`}${i === 0 ? ' Passala via col dito, o tocca il mazzo.' : ''}`);
    if (navigator.vibrate) navigator.vibrate(ok ? 8 : [20, 40, 20]);
    score();
  }

  function next() {
    if (!risposto) return;
    i += 1;
    if (i < mano.length) return show();
    const piena = giuste === mano.length;
    idle();
    if (piena) {
      earn('mano', { nota: 'Bisca' });
      say(banco.piena);
    } else say(banco.fine(giuste));
  }

  const tempo = createTempo({ $, el, earn, say });

  // Il mazzo: apre la mano, e dopo ogni risposta dà la carta seguente.
  $('deck').addEventListener('click', () => {
    if (!mano.length) return deal();
    if (risposto) return next();
    say('Prima dimmi cos\u2019è, nipote. Poi peschi.');
  });

  // ---- i gesti sulla carta: tocco, strisciata, due dita ------------------------
  const card = $('card');
  const punte = new Map();
  let inizio = [0, 0];
  let mosso = 0;
  let base = null;
  const dist = () => {
    const [a, c] = [...punte.values()];
    return Math.hypot(a[0] - c[0], a[1] - c[1]) || 1;
  };
  const mezzo = () => {
    const [a, c] = [...punte.values()];
    return [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
  };
  const metti = () => {
    card.style.setProperty('--zoom', zoom.toFixed(3));
    card.style.setProperty('--px', `${sposta[0].toFixed(1)}px`);
    card.style.setProperty('--py', `${sposta[1].toFixed(1)}px`);
  };
  // Passata via: la carta scivola fuori dal tavolo nella direzione del dito, e arriva la prossima.
  function butta(dx, dy) {
    const k = 520 / (Math.hypot(dx, dy) || 1);
    card.style.setProperty('--vx', `${(dx * k).toFixed(0)}px`);
    card.style.setProperty('--vy', `${(dy * k).toFixed(0)}px`);
    card.classList.add('via');
    suono.fai('carta');
    setTimeout(next, 260);
  }
  card.addEventListener('pointerdown', (e) => {
    try {
      card.setPointerCapture(e.pointerId); // il dito resta suo anche se esce dalla carta
    } catch {}
    punte.set(e.pointerId, [e.clientX, e.clientY]);
    if (punte.size === 1) {
      inizio = [e.clientX, e.clientY];
      mosso = 0;
      base = { sposta: [...sposta] };
    } else if (punte.size === 2) {
      base = { d: dist(), zoom, m: mezzo(), sposta: [...sposta] };
      mosso = 99; // due dita non sono un tocco
    }
  });
  card.addEventListener('pointermove', (e) => {
    if (!punte.has(e.pointerId)) return;
    punte.set(e.pointerId, [e.clientX, e.clientY]);
    const dx = e.clientX - inizio[0], dy = e.clientY - inizio[1];
    if (punte.size === 2 && inMano && base.d) {
      zoom = Math.max(1, Math.min(3.2, (base.zoom * dist()) / base.d));
      const m = mezzo();
      sposta = [base.sposta[0] + m[0] - base.m[0], base.sposta[1] + m[1] - base.m[1]];
      return metti();
    }
    if (punte.size !== 1) return;
    mosso = Math.max(mosso, Math.hypot(dx, dy));
    if (inMano && zoom > 1.05) {
      sposta = [base.sposta[0] + dx, base.sposta[1] + dy]; // ingrandita, un dito la sposta
      metti();
    } else if (!inMano && risposto && mosso > 8) {
      card.style.setProperty('--tx', `${dx.toFixed(0)}px`); // la carta segue il dito sul tavolo
      card.style.setProperty('--ty', `${dy.toFixed(0)}px`);
    }
  });
  const lascia = (e) => {
    if (!punte.has(e.pointerId)) return;
    const [x, y] = punte.get(e.pointerId);
    punte.delete(e.pointerId);
    if (punte.size) return;
    const dx = x - inizio[0], dy = y - inizio[1];
    if (e.type === 'pointerup' && mosso < 10) return tieni(!inMano);
    if (e.type === 'pointerup' && !inMano && risposto && mosso > 70) return butta(dx, dy);
    card.style.removeProperty('--tx');
    card.style.removeProperty('--ty');
    if (inMano && zoom <= 1.05) {
      sposta = [0, 0];
      metti();
    }
  };
  card.addEventListener('pointerup', lascia);
  card.addEventListener('pointercancel', lascia);
  card.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    tieni(!inMano);
  });
  $('den-close').addEventListener('click', close);
  return { open, close };
}
