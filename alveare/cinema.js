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
  const giro = createGiro(el.querySelector('.scene'), el.querySelector('.art'), MONDO, el.querySelector('.tocchi'));
  const nomi = JSON.parse(el.querySelector('.art').dataset.nomi);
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
  // Un quarto di giro in un verso o nell'altro (le frecce della tastiera, in app.js).
  function passo(verso) {
    if (turning || el.dataset.zoom) return Promise.resolve(false);
    return scorri(giro.angolo + 90 * Math.sign(verso), 1000);
  }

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

  // ---- le figure 3D: si caricano dopo, con calma. Finché non ci sono (o se il dispositivo non può) restano i disegni ----
  let ultima = 0; // l'ultima volta che si sono mosse
  let visto = '';
  function vive(now) {
    requestAnimationFrame(vive);
    if (document.hidden) return;
    // girando seguono il dito a ogni fotogramma; da ferme bastano venti al secondo, e niente se la sala è coperta
    const chiave = `${giro.angolo}|${state}|${el.dataset.dog}`;
    const coperta = document.querySelector('.app.talking, .app.at-den');
    if (!turning && (coperta || (quieto() && chiave === visto) || now - ultima < 50)) return;
    ultima = now;
    visto = quieto() ? chiave : '';
    giro.anima(state, now / 1000, quieto());
  }
  async function tre() {
    try {
      const m = await import('./figure3d.js');
      const motore = await m.createFigure();
      if (!motore) return false;
      giro.monta(motore, m.FIGURE, m.gestoDi, m);
      giro.anima(state, performance.now() / 1000, quieto());
      el.classList.add('tre');
      requestAnimationFrame(vive);
      return true;
    } catch (e) {
      console.warn('Figure 3D non disponibili, restano i disegni:', e.message);
      return false;
    }
  }

  arriva(0);
  apply('sleep');
  setTimeout(() => set('idle'), 400);
  return { set, pulse, wake, still, turn, passo, tre, setCounts() {}, look() {}, get state() { return state; }, get side() { return side; }, get turning() { return turning; } };
}

export { POSES };
