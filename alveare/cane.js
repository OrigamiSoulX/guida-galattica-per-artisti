// Briciola, il cane alieno. Non sta mai fermo: esce a nuotare nello spazio dietro a una pallina,
// torna nel retro, e quando è stanco crolla acciambellato. È uno solo: se è fuori, nella stanza non c'è.

const SEDUTO = [14000, 24000]; // quanto resiste seduto prima di ripartire da solo
const SONNO = [38000, 60000];
export const FUORI = 17000; // durata della nuotata, la stessa di «giro» in styles.css
const SALTO = 620;
const GIRI = 2; // dopo tante uscite si addormenta

const tra = ([a, b], rnd) => a + (b - a) * rnd();

// Le regole, senza pagina: da uno stato all'altro e per quanto tempo.
export function prossimo(stato, giri, rnd = Math.random) {
  if (stato === 'siede') return { stato: 'fuori', giri: giri + 1, dura: FUORI };
  if (stato === 'fuori') return giri >= GIRI ? { stato: 'dorme', giri: 0, dura: tra(SONNO, rnd) } : { stato: 'siede', giri, dura: tra(SEDUTO, rnd) };
  return { stato: 'siede', giri: 0, dura: tra(SEDUTO, rnd) };
}

export function createDog(stage) {
  let ora = { stato: 'siede', giri: 0, dura: 9000 }; // la prima uscita arriva presto, così lo si nota
  let timer = 0;
  let fermo = false;
  const calmo = globalThis.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const spot = stage.querySelector('.spot-dog');

  function mostra() {
    stage.dataset.dog = ora.stato;
    spot.disabled = ora.stato === 'fuori';
    spot.setAttribute('aria-label', ora.stato === 'dorme' ? 'Briciola, il cane, sta dormendo: sveglialo' : 'Lancia la pallina a Briciola, il cane');
  }

  function programma(ms) {
    clearTimeout(timer);
    // con le animazioni ferme non parte da solo
    if (!fermo && !calmo.matches) timer = setTimeout(avanti, ms);
  }

  function entra() {
    ora = prossimo(ora.stato, ora.giri);
    mostra();
    programma(ora.dura);
  }

  function avanti() {
    // a pagina nascosta non ha senso correre: riprova più tardi
    if (document.hidden) return programma(5000);
    if (ora.stato !== 'siede') return entra();
    stage.classList.add('dog-leap'); // prima il salto, poi sparisce dalla stanza
    clearTimeout(timer);
    timer = setTimeout(() => {
      stage.classList.remove('dog-leap');
      entra();
    }, SALTO);
  }

  // Un tocco: se è sveglio gli lanci la pallina, se dorme si sveglia.
  function tocca() {
    if (ora.stato === 'fuori' || stage.classList.contains('dog-leap')) return;
    if (navigator.vibrate) navigator.vibrate(8);
    if (fermo || calmo.matches) {
      ora = { stato: ora.stato === 'dorme' ? 'siede' : 'dorme', giri: 0, dura: 0 };
      return mostra();
    }
    avanti();
  }

  // Un biscotto dal distributore: fa festa per un paio di secondi (se dorme, mastica senza svegliarsi).
  function festa() {
    stage.classList.remove('dog-festa');
    void stage.offsetWidth; // fa ripartire l'animazione
    stage.classList.add('dog-festa');
    setTimeout(() => stage.classList.remove('dog-festa'), 2600);
  }

  mostra();
  programma(ora.dura);
  return {
    tocca,
    festa,
    still(on) {
      fermo = !!on;
      clearTimeout(timer);
      stage.classList.remove('dog-leap');
      if (fermo && ora.stato === 'fuori') ora = { stato: 'siede', giri: 0, dura: 0 };
      mostra();
      if (!fermo) programma(tra(SEDUTO, Math.random));
    },
    get stato() { return ora.stato; },
  };
}
