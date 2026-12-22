// La scena del Bar 3000: una stazione dipinta, che gira a 360 gradi sotto il dito (la geometria è in giro.js).
// Qui c'è il movimento: le pose del barista e il giro della stanza.
import { createGiro, LATI, angoloDi, latoDi, manca, fermata } from './giro.js';
import { MONDO } from './mondo.js';

const POSES = ['idle', 'listen', 'think', 'happy', 'unsure', 'care'];

export function createCinema(el) {
  let state = 'sleep';
  let pulseTimer = 0;
  let sleepTimer = 0;

  function apply(s) {
    state = s;
    el.dataset.state = s;
    document.documentElement.dataset.barista = s; // la vista dal banco segue lo stesso stato
  }

  function scheduleSleep() {
    clearTimeout(sleepTimer);
    sleepTimer = setTimeout(() => state === 'idle' && apply('sleep'), 90000);
  }

  function set(s) {
    clearTimeout(pulseTimer);
    apply(s);
    scheduleSleep();
  }

  function pulse(s, ms = 1600, then = 'idle') {
    clearTimeout(pulseTimer);
    apply(s);
    pulseTimer = setTimeout(() => set(then), ms);
    scheduleSleep();
  }

  function wake() {
    if (state === 'sleep') set('idle');
    else scheduleSleep();
  }

  const calmo = globalThis.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  let fermo = false;
  const quieto = () => fermo || calmo.matches;

  function still(on) {
    fermo = !!on;
    el.classList.toggle('still', fermo);
  }

  // ---- la stazione gira: si trascina col dito e si ferma su una delle quattro viste ----
  const giro = createGiro(el.querySelector('.scene'), el.querySelector('.art'), MONDO);
  const nomi = JSON.parse(el.querySelector('.art').dataset.nomi);
  const tocchi = [...el.querySelectorAll('.tocchi')];
  let side = 'a';
  let turning = false;
  let corsa = 0; // il numero dell'animazione in corso: una nuova ferma la vecchia

  function guarda(g) {
    giro.vai(g);
    // il cielo resta lontano: scorre piano, e il pianeta passa una volta per giro
    const v = ((((g + 40) % 360) + 360) % 360) - 40;
    el.style.setProperty('--pianeta', `${(-v * 1.15).toFixed(2)}`);
    el.style.setProperty('--cielo', (Math.sin((g * Math.PI) / 180) * 4).toFixed(3));
  }

  function parte() {
    turning = true;
    for (const p of el.querySelectorAll('.acceso')) p.classList.remove('acceso');
    el.classList.add('turning');
    el.classList.remove('hints');
  }

  function arriva(g) {
    const tondo = ((g % 360) + 360) % 360;
    guarda(tondo);
    side = latoDi(tondo);
    el.dataset.side = side;
    el.querySelector('.art').setAttribute('aria-label', nomi[side]);
    for (const t of tocchi) t.hidden = t.dataset.lato !== side;
    turning = false;
    el.classList.remove('turning');
  }

  function scorri(a, ms) {
    const mio = ++corsa;
    const da = giro.angolo;
    parte();
    if (quieto() || document.hidden) {
      arriva(a);
      return Promise.resolve(true);
    }
    return new Promise((resolve) => {
      const t0 = performance.now();
      const passo = (now) => {
        if (mio !== corsa) return resolve(false);
        const t = Math.min(1, Math.max(0, (now - t0) / ms));
        const e = ms > 900 ? (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2) : 1 - (1 - t) ** 3;
        if (t < 1) {
          guarda(da + (a - da) * e);
          return requestAnimationFrame(passo);
        }
        arriva(a);
        resolve(true);
      };
      requestAnimationFrame(passo);
    });
  }

  // Va a un lato preciso (o, senza dirlo, dal banco ai tavoli e ritorno) per la strada più corta.
  function turn(to) {
    to = to || (side === 'b' ? 'a' : 'b');
    if (turning || to === side || !LATI.includes(to)) return Promise.resolve(false);
    const d = manca(giro.angolo, angoloDi(to));
    return scorri(giro.angolo + d, Math.abs(d) > 100 ? 1700 : 1000);
  }

  let giu = null;
  let zitto = 0;
  el.addEventListener('dragstart', (e) => e.preventDefault()); // col mouse il browser proverebbe a portarsi via il disegno
  el.addEventListener('pointerdown', (e) => {
    if (el.dataset.zoom || e.button || giu) return;
    giu = { id: e.pointerId, x: e.clientX, y: e.clientY, da: giro.angolo, gira: false, ux: e.clientX, ut: performance.now(), v: 0 };
  });
  el.addEventListener('pointermove', (e) => {
    if (!giu || e.pointerId !== giu.id) return;
    const dx = e.clientX - giu.x;
    if (!giu.gira) {
      if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(e.clientY - giu.y)) return;
      giu.gira = true;
      giu.x = e.clientX; // si parte da qui, senza scatto
      giu.da = giro.angolo;
      corsa++;
      parte();
      el.setPointerCapture(e.pointerId);
      return;
    }
    // il pezzo di stanza sotto il dito va dove va il dito
    const grado = 130 / Math.min(innerWidth, 760);
    const ora = performance.now();
    const v = (-(e.clientX - giu.ux) * grado) / Math.max(1, ora - giu.ut);
    giu.v = giu.v * 0.6 + v * 0.4;
    giu.ux = e.clientX;
    giu.ut = ora;
    guarda(giu.da - dx * grado);
  });
  const lascia = (e) => {
    if (!giu || e.pointerId !== giu.id) return;
    const { gira, da, v, ut } = giu;
    giu = null;
    if (!gira) return;
    zitto = performance.now() + 350; // il tocco che segue il trascinamento non deve aprire niente
    const meta = fermata(da, giro.angolo, performance.now() - ut > 90 ? 0 : v);
    scorri(meta, 380 + Math.min(420, Math.abs(meta - giro.angolo) * 7));
  };
  el.addEventListener('pointerup', lascia);
  el.addEventListener('pointercancel', lascia);
  el.addEventListener('click', (e) => {
    if (performance.now() < zitto) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);
  addEventListener('keydown', (e) => {
    if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || el.dataset.zoom || turning) return;
    if (e.target !== document.body && !el.contains(e.target)) return;
    scorri(giro.angolo + (e.key === 'ArrowRight' ? 90 : -90), 1000);
  });

  // La luce: si accende l'oggetto stesso, non un contorno. Col dito finché si preme, col mouse passandoci sopra.
  function accendi(nome, on) {
    for (const p of el.querySelectorAll(`.ly[data-tocco='${nome}']`)) p.classList.toggle('acceso', on);
  }
  for (const s of el.querySelectorAll('.spot')) {
    const nome = [...s.classList].find((c) => c.startsWith('spot-')).slice(5);
    const si = () => accendi(nome, true), no = () => accendi(nome, false);
    s.addEventListener('pointerenter', si);
    s.addEventListener('pointerleave', no);
    s.addEventListener('pointercancel', no);
    s.addEventListener('focus', () => s.matches(':focus-visible') && si());
    s.addEventListener('blur', no);
  }

  // Tocco sul barista: saluta.
  const who = el.querySelector('.spot-barista');
  if (who) {
    who.addEventListener('click', () => {
      if (state === 'sleep' || state === 'idle') pulse('happy', 1400);
      if (navigator.vibrate) navigator.vibrate(8);
    });
  }

  arriva(0);
  apply('sleep');
  setTimeout(() => set('idle'), 400);
  return { set, pulse, wake, still, turn, setCounts() {}, look() {}, get state() { return state; }, get side() { return side; }, get turning() { return turning; } };
}

export { POSES };
