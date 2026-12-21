// La scena "cinema": il bar generato come immagine, con il barista che cambia posa.
// Le pose sono ritagli sovrapposti alla scena e si alternano in dissolvenza.
// Stessa interfaccia della scena in pixel art (bar.js), così l'app può usare l'una o l'altra.

const POSES = ['listen', 'think', 'happy', 'unsure', 'care'];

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

  function still(on) {
    el.classList.toggle('still', !!on);
  }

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
  return { set, pulse, wake, still, setCounts() {}, look() {}, get state() { return state; } };
}

export { POSES };
