// La stazione gira davvero: è un solido con quattro spazi attorno a uno spigolo centrale, visto sempre
// dalla stessa altezza (isometria). I disegni restano quelli dipinti: ogni pezzo sta su un piano
// (muro, fianco, pavimento) oppure è una figura che guarda chi la guarda, e per ogni angolo qui si
// calcola dove cade sullo schermo. Con la stanza ferma al suo posto la trasformazione è nulla: il
// disegno si vede esattamente com'è stato fatto.
//
// Coordinate di uno spazio: X corre lungo il muro di destra, Y lungo quello di sinistra, Z in alto.
// Sullo schermo, di fronte: x = X − Y, y = m·(X + Y) − Z.

export const LATI = ['a', 'd', 'b', 'c']; // l'ordine in cui si incontrano girando: banco, pista, bisca, terrazza
const RAD = Math.PI / 180;
const LARGA = 3120; // la stazione vista a 45 gradi, da un capo all'altro, in unità della scena

export const angoloDi = (lato) => LATI.indexOf(lato) * 90;
export const latoDi = (gradi) => LATI[((Math.round(gradi / 90) % 4) + 4) % 4];
// quanto manca, dalla parte più corta, per arrivare a un angolo (a metà giro esatta si va avanti)
export const manca = (da, a) => {
  const d = ((((a - da) % 360) + 360) % 360);
  return d > 180 ? d - 360 : d;
};
// Dove si ferma la stanza quando si lascia il dito: il lato più vicino, o il prossimo se il gesto era deciso.
export function fermata(partenza, ora, velocita) {
  const corsa = ora - partenza;
  const spinta = ora + Math.max(-60, Math.min(60, velocita * 160)); // un colpo di dito vale al massimo una stanza in più
  const vicino = Math.round(spinta / 90) * 90;
  const base = Math.round(partenza / 90) * 90;
  if (vicino === base && Math.abs(corsa) > 16 && Math.sign(velocita || corsa) === Math.sign(corsa)) return base + Math.sign(corsa) * 90;
  return vicino;
}

// Un punto dello spazio, girato di «gradi» attorno allo spigolo centrale, in unità della scena.
export function proietta(mondo, stanza, [X, Y, Z], gradi) {
  const c = Math.cos(gradi * RAD), s = Math.sin(gradi * RAD);
  const t = mondo.muro / 2;
  const x = X + t, y = Y + t;
  const xx = x * c - y * s, yy = x * s + y * c;
  return [xx - yy, mondo.m * (xx + yy) - Z - mondo.m * mondo.muro];
}

// La trasformazione di un pezzo a un certo angolo, o null se da lì non si vede.
export function posa(mondo, pezzo, gradi) {
  const c = Math.cos(gradi * RAD), s = Math.sin(gradi * RAD), m = mondo.m;
  let a = 1, b = 0, cc = 0, d = 1;
  if (pezzo.t === 'x') { a = c + s; b = m * (1 - c + s); }
  else if (pezzo.t === 'y') { a = c - s; b = m * (c + s - 1); }
  else if (pezzo.t === 'z') { a = c; b = m * s; cc = -s / m; d = c; }
  if (pezzo.t === 'x' || pezzo.t === 'y') {
    if (pezzo.retro ? a > -0.02 : a < 0.02) return null; // di taglio, o girato dall'altra parte
  }
  const [x, y] = proietta(mondo, pezzo.s, pezzo.p, gradi);
  return [a, b, cc, d, x, y];
}

// Il riquadro di un pezzo nella pianta comune (il quarto «a» è dritto, gli altri sono girati).
export function pianta(mondo, pezzo) {
  const t = mondo.muro / 2;
  const [x0, x1, y0, y1, z0, z1] = pezzo.b;
  const g = LATI.indexOf(pezzo.s);
  const X = [x0 + t, x1 + t], Y = [y0 + t, y1 + t];
  if (g === 0) return [X[0], X[1], Y[0], Y[1], z0, z1];
  if (g === 1) return [Y[0], Y[1], -X[1], -X[0], z0, z1];
  if (g === 2) return [-X[1], -X[0], -Y[1], -Y[0], z0, z1];
  return [-Y[1], -Y[0], X[0], X[1], z0, z1];
}

// Chi copre chi, visto da un quarto del giro: due scatole separate su un asse hanno sempre lo stesso
// ordine finché non si cambia quarto, quindi gli ordini da sapere sono solo quattro.
export function ordine(mondo, quarto) {
  const gradi = quarto * 90 * RAD;
  const c = Math.cos(gradi), s = Math.sin(gradi);
  const sx = c + s > 0, sy = c - s > 0;
  const q = mondo.pezzi.map((p) => pianta(mondo, p));
  const e = 0.5;
  const dietro = (a, b) => a[5] <= b[4] + e || (sx ? a[1] <= b[0] + e : a[0] >= b[1] - e) || (sy ? a[3] <= b[2] + e : a[2] >= b[3] - e);
  const n = q.length;
  const prima = Array.from({ length: n }, () => []);
  const conta = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const ij = dietro(q[i], q[j]), ji = dietro(q[j], q[i]);
    const primo = ij === ji ? (ij ? 0 : -1) : ij ? -1 : 1; // tutti e due i sensi: non si coprono. Nessuno: vale l'ordine scritto
    if (primo < 0) { prima[i].push(j); conta[j]++; }
    else if (primo > 0) { prima[j].push(i); conta[i]++; }
  }
  const z = new Array(n).fill(-1);
  for (let k = 0; k < n; k++) {
    let scelto = -1;
    for (let i = 0; i < n; i++) if (z[i] < 0 && (scelto < 0 || conta[i] < conta[scelto])) scelto = i;
    z[scelto] = k + 1;
    for (const j of prima[scelto]) conta[j]--;
  }
  return z;
}

// ---- la parte che sta nella pagina --------------------------------------------------
export function createGiro(scena, arte, mondo) {
  const parti = mondo.pezzi.map((p) => {
    const el = document.createElement('div');
    el.className = `ly ${p.c || ''}`;
    if (p.posa) el.dataset.pose = p.posa;
    if (p.tocco) el.dataset.tocco = p.tocco;
    const figure = [];
    const [x, y, w, h] = p.r;
    el.style.left = `${(x / mondo.w) * 100}%`;
    el.style.top = `${(y / mondo.h) * 100}%`;
    el.style.width = `${(w / mondo.w) * 100}%`;
    el.style.height = `${(h / mondo.h) * 100}%`;
    el.style.transformOrigin = `${((p.k[0] - x) / w) * 100}% ${((p.k[1] - y) / h) * 100}%`;
    for (const f of [].concat(p.f)) {
      const i = document.createElement('img');
      i.alt = '';
      i.src = `assets/sprite/${f}.webp`;
      figure.push(i);
      el.append(i);
    }
    if (p.piu) for (const n of p.piu) el.append(extra(n, p));
    arte.append(el);
    return { p, el, giro: angoloDi(p.s), vista: true, faccia: 0, figure };
  });

  function extra(n, p) {
    if (n === 'pancia') {
      const i = document.createElement('img');
      i.alt = '';
      i.className = 'pancia';
      i.src = `assets/sprite/${p.f}.webp`;
      return i;
    }
    const s = document.createElement('span');
    s.className = n;
    if (n === 'zzz') s.append(...[0, 1, 2].map(() => document.createElement('i')));
    return s;
  }

  let angolo = 0;
  let quarto = -1;
  let k = 1;
  let passo = 0.42;
  const ordini = [];
  function misura() {
    k = scena.clientWidth / mondo.w;
    // vista di taglio la stazione è larga più di due stanze: lo schermo stretto deve arretrare di più
    passo = 1 - Math.min(0.58, scena.parentElement.clientWidth / (k * LARGA));
  }

  function disegna() {
    const q = ((Math.round(angolo / 90) % 4) + 4) % 4;
    if (q !== quarto) {
      quarto = q;
      const z = (ordini[q] = ordini[q] || ordine(mondo, q));
      parti.forEach((o, i) => { o.el.style.zIndex = z[i]; });
    }
    // lo spigolo resta il perno; ogni stanza però ha il suo punto giusto sullo schermo
    let px = 0, py = 0;
    for (const l of LATI) {
      const v = Math.max(0, Math.cos((angolo - angoloDi(l)) * RAD)) ** 2;
      px += v * mondo.perno[l][0];
      py += v * mondo.perno[l][1];
    }
    // a metà strada si fa un passo indietro, così si vede tutta la stazione
    const s = 1 - passo * Math.sin(angolo * 2 * RAD) ** 2;
    arte.style.transform = s > 0.9999 ? '' : `scale(${s.toFixed(4)})`;
    for (const o of parti) {
      const g = angolo - o.giro;
      // uno spazio girato di spalle è coperto dai muri: non si disegna
      const nascosto = o.p.sempre ? false : Math.cos(g * RAD) < -0.35;
      const t = nascosto ? null : posa(mondo, o.p, g);
      if (!t) {
        if (o.vista) { o.vista = false; o.el.style.display = 'none'; }
        continue;
      }
      if (!o.vista) { o.vista = true; o.el.style.display = ''; }
      const dx = t[4] + px - o.p.k[0], dy = t[5] + py - o.p.k[1];
      const piatto = Math.abs(t[0] - 1) + Math.abs(t[1]) + Math.abs(t[2]) + Math.abs(t[3] - 1) < 1e-6;
      o.el.style.transform = piatto && Math.abs(dx) + Math.abs(dy) < 0.05 ? '' : `matrix(${t[0].toFixed(5)},${t[1].toFixed(5)},${t[2].toFixed(5)},${t[3].toFixed(5)},${(dx * k).toFixed(2)},${(dy * k).toFixed(2)})`;
      if (Array.isArray(o.p.f)) {
        const d = manca(0, g);
        const f = d > 22.5 ? 0 : d < -22.5 ? 2 : 1;
        if (f !== o.faccia || !o.el.dataset.vista) { o.faccia = f; o.el.dataset.vista = f; }
      }
    }
  }

  new ResizeObserver(() => {
    misura();
    disegna();
  }).observe(scena);
  misura();
  disegna();
  // I pezzi delle altre stanze si preparano subito: la prima volta che si gira non devono mancare per un attimo.
  function prepara() {
    return Promise.all(parti.flatMap((o) => o.figure.map((i) => i.decode().catch(() => {}))));
  }
  return {
    pronto: prepara(),
    prepara,
    vai(g) { angolo = g; disegna(); },
    get angolo() { return angolo; },
  };
}
