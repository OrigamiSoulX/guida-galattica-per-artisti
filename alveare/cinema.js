// La scena del Bar 3000: una stanza dipinta a livelli (2.5D) con due lati.
// Qui c'è il movimento: le pose del barista, la profondità che segue lo sguardo e il giro della stanza.

const POSES = ['idle', 'listen', 'think', 'happy', 'unsure', 'care'];
const GIRO = 900; // millisecondi per girare la stanza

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

  // ---- profondità: i livelli vicini si spostano più di quelli lontani -------------
  const calmo = globalThis.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  let fermo = false;
  let tx = 0, ty = 0; // dove guarda il dito o il mouse, da -1 a 1
  let px = 0, py = 0; // dove sta guardando la scena adesso
  let giro = 0; // spinta in più mentre la stanza gira
  let detto = '';
  const quieto = () => fermo || calmo.matches;

  addEventListener('pointermove', (e) => {
    tx = (e.clientX / innerWidth - 0.5) * 2;
    ty = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  function frame(now) {
    requestAnimationFrame(frame);
    const q = quieto();
    // anche senza toccare nulla, lo sguardo si muove appena: la stanza non sembra una foto
    const gx = q ? 0 : tx + Math.sin(now / 5200) * 0.35;
    const gy = q ? 0 : ty * 0.7 + Math.cos(now / 6700) * 0.25;
    px += (gx - px) * 0.06;
    py += (gy - py) * 0.06;
    const v = `${(-px * 7 + giro).toFixed(1)},${(-py * 4).toFixed(1)}`;
    if (v === detto) return;
    detto = v;
    const [x, y] = v.split(',');
    el.style.setProperty('--px', x);
    el.style.setProperty('--py', y);
  }
  requestAnimationFrame(frame);

  function still(on) {
    fermo = !!on;
    el.classList.toggle('still', fermo);
  }

  // ---- la stanza gira: davanti il banco, dietro i tavoli ---------------------------
  const sides = { a: el.querySelector('.side-a'), b: el.querySelector('.side-b') };
  let side = 'a';
  let turning = false;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

  function turn(to) {
    to = to || (side === 'a' ? 'b' : 'a');
    if (turning || to === side || !sides[to]) return Promise.resolve(false);
    const from = sides[side];
    const next = sides[to];
    const dir = to === 'b' ? 1 : -1;
    const done = () => {
      from.hidden = true;
      next.hidden = false;
      from.style.transform = next.style.transform = '';
      from.style.opacity = next.style.opacity = '';
      giro = 0;
      side = to;
      el.dataset.side = to;
      turning = false;
      el.classList.remove('turning');
    };
    turning = true;
    el.classList.add('turning');
    el.classList.remove('hints');
    if (quieto()) {
      done();
      return Promise.resolve(true);
    }
    return new Promise((resolve) => {
      const t0 = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - t0) / GIRO);
        if (t < 0.5) {
          // primo mezzo giro: il lato che c'era si mette di taglio
          const e = ease(t * 2);
          from.style.transform = `rotateY(${(-88 * dir * e).toFixed(2)}deg) scale(${(1 - 0.1 * e).toFixed(3)})`;
          from.style.opacity = String(1 - e * e * 0.7);
          giro = -dir * 46 * e;
        } else {
          // secondo mezzo giro: arriva l'altro lato
          const e = ease((t - 0.5) * 2);
          if (next.hidden) {
            from.hidden = true;
            next.hidden = false;
          }
          next.style.transform = `rotateY(${(88 * dir * (1 - e)).toFixed(2)}deg) scale(${(0.9 + 0.1 * e).toFixed(3)})`;
          next.style.opacity = String(0.3 + 0.7 * e);
          giro = dir * 46 * (1 - e);
        }
        if (t < 1) return requestAnimationFrame(step);
        done();
        resolve(true);
      };
      requestAnimationFrame(step);
    });
  }

  // Si gira anche trascinando di lato, come si fa con un oggetto che si tiene in mano.
  let giu = null;
  let zitto = 0;
  el.addEventListener('pointerdown', (e) => {
    giu = { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  el.addEventListener('pointerup', (e) => {
    if (!giu) return;
    const dx = e.clientX - giu.x;
    const dy = e.clientY - giu.y;
    const svelto = performance.now() - giu.t < 700;
    giu = null;
    if (!svelto || Math.abs(dx) < 56 || Math.abs(dy) > Math.abs(dx) * 0.6 || el.dataset.zoom) return;
    zitto = performance.now() + 350; // il tocco che segue il trascinamento non deve aprire niente
    turn();
  });
  el.addEventListener('click', (e) => {
    if (performance.now() < zitto) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);

  // Tocco sul barista: saluta.
  const who = el.querySelector('.spot-barista');
  if (who) {
    who.addEventListener('click', () => {
      if (state === 'sleep' || state === 'idle') pulse('happy', 1400);
      if (navigator.vibrate) navigator.vibrate(8);
    });
  }

  apply('sleep');
  setTimeout(() => set('idle'), 400);
  return { set, pulse, wake, still, turn, setCounts() {}, look() {}, get state() { return state; }, get side() { return side; }, get turning() { return turning; } };
}

export { POSES };
