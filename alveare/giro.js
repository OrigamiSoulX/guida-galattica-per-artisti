// Il bar è un cubo che gira su sé stesso. Due muri sono del banco («a»), i due di fronte dei tavoli («b»); sul
// pavimento c'è solo l'arredo del lato che si guarda: passata la metà del giro, uno esce e l'altro entra.
// Si guarda sempre dalla stessa altezza (isometria), e i muri dalla parte di chi guarda si tolgono, come in una casa
// di bambola. Muri, pavimento e mobili sono piani dipinti messi al loro posto in pianta; personaggi e oggetti sono
// modelli 3D (figure3d.js) o, dove il 3D non c'è, figure dritte. Per ogni angolo qui si calcola dove cade tutto.
//
// Le cose del banco si misurano dal loro angolo, quelle dei tavoli dall'angolo opposto:
// X e Y lungo i due muri, Z in alto. Di fronte: x = X − Y, y = m·(X + Y) − Z.

export const LATI = ['a', 'd', 'b', 'c']; // un quarto di giro alla volta: ci si ferma solo su «a» (il banco) e «b» (i tavoli)
const RAD = Math.PI / 180;

export const angoloDi = (lato) => LATI.indexOf(lato) * 90;
export const latoDi = (gradi) => LATI[((Math.round(gradi / 90) % 4) + 4) % 4];
// quanto manca, dalla parte più corta, per arrivare a un angolo (a metà giro esatta si va avanti)
export const manca = (da, a) => {
  const d = ((((a - da) % 360) + 360) % 360);
  return d > 180 ? d - 360 : d;
};
// Dove si ferma il cubo quando si lascia il dito: sul lato più vicino, o sul prossimo se il gesto era deciso.
export function fermata(partenza, ora, velocita) {
  const corsa = ora - partenza;
  const spinta = ora + Math.max(-90, Math.min(90, velocita * 220)); // un colpo di dito vale al massimo mezzo lato in più
  const vicino = Math.round(spinta / 180) * 180;
  const base = Math.round(partenza / 180) * 180;
  if (vicino === base && Math.abs(corsa) > 24 && Math.sign(velocita || corsa) === Math.sign(corsa)) return base + Math.sign(corsa) * 180;
  return vicino;
}

// Un punto girato di «gradi» attorno al centro della sala, in unità della scena, rispetto a dove cade il centro.
// Le due metà sono una il mezzo giro dell'altra: per tutte e due il conto è lo stesso.
export function proietta(mondo, [X, Y, Z], gradi) {
  const c = Math.cos(gradi * RAD), s = Math.sin(gradi * RAD);
  const x = X - mondo.sala[0] / 2, y = Y - mondo.sala[1] / 2;
  const xx = x * c - y * s, yy = x * s + y * c;
  return [xx - yy, mondo.m * (xx + yy) - Z];
}

// Quanto si apre verso chi guarda un piano «x» o «y»: 1 di fronte, 0 di taglio, negativo se è di spalle.
const apre = (piano, gradi) => {
  const c = Math.cos(gradi * RAD), s = Math.sin(gradi * RAD);
  return piano === 'x' ? c + s : c - s;
};

// Quanto si vede un pezzo: quello che sta appoggiato a un muro sparisce insieme al suo muro.
export function presenza(pezzo, gradi) {
  if (pezzo.solo) {
    // l'arredo di un lato: c'è finché quel lato guarda chi guarda. I due pavimenti hanno le stesse piastrelle e si danno il cambio.
    const c = Math.cos(gradi * RAD);
    if (pezzo.t === 'z' && pezzo.n.endsWith('pavimento')) return Math.max(0, Math.min(1, (c + 0.2) / 0.4));
    return Math.max(0, Math.min(1, (c - 0.04) / 0.22));
  }
  if (!pezzo.muro) return 1;
  const a = apre(pezzo.muro, gradi);
  if (a < 0.02) return 0;
  return pezzo.netto ? 1 : Math.min(1, a / 0.35);
}

// Da che parte si vede una figura: 0 com'è dipinta di fronte, poi un quarto di giro alla volta. Chi ha «viste»
// ha un disegno per ognuna (davanti, di fianco, di schiena); «sp» vuol dire lo stesso disegno, specchiato.
export const vista = (gradi) => ((Math.round(gradi / 90) % 4) + 4) % 4;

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
  if (pezzo.via || !presenza(pezzo, gradi) || (pezzo.viste && !pezzo.viste[vista(gradi)])) return null;
  const [x, y] = proietta(mondo, pezzo.p, gradi);
  return [a, b, cc, d, x, y];
}

// Il riquadro di un pezzo nella pianta della sala, misurata tutta dall'angolo del bar.
export function pianta(mondo, pezzo) {
  const [x0, x1, y0, y1, z0, z1] = pezzo.b;
  const [W, L] = mondo.sala;
  return pezzo.s === 'a' ? [x0, x1, y0, y1, z0, z1] : [W - x1, W - x0, L - y1, L - y0, z0, z1];
}

// L'inquadratura: il centro del cubo resta fermo in mezzo allo schermo e la distanza è sempre la stessa.
// Su un telefono le due punte del pavimento escono un poco dai bordi: così gli oggetti restano grandi abbastanza.
export function inquadra(mondo, gradi, largo, alto) {
  const [W, L] = mondo.sala;
  const sopra = mondo.alto + 250, sotto = 90; // l'insegna sul tetto, i cavi sotto il pavimento
  return { x: mondo.w / 2, y: mondo.h / 2 + (sopra - sotto) / 2, s: Math.min(1, largo / ((W + L) * 0.84), alto / ((mondo.m * (W + L) + sopra + sotto) * 1.03)) };
}

// Chi copre chi, visto da un quarto del giro: due scatole separate su un asse hanno sempre lo stesso
// ordine finché non si cambia quarto, quindi gli ordini da sapere sono solo quattro.
// lato: di quale arredo si tratta ('a' o 'b'); l'altro in quel momento non c'è.
export function ordine(mondo, quarto, lato = 'aabb'[quarto]) {
  const gradi = quarto * 90 * RAD;
  const c = Math.cos(gradi), s = Math.sin(gradi);
  const sx = c + s > 0, sy = c - s > 0;
  const q = mondo.pezzi.map((p) => pianta(mondo, p));
  const e = 0.5;
  const dietro = (a, b) => a[5] <= b[4] + e || (sx ? a[1] <= b[0] + e : a[0] >= b[1] - e) || (sy ? a[3] <= b[2] + e : a[2] >= b[3] - e);
  const n = q.length;
  // i pezzi che da qui non si vedono (muri tolti, facce di spalle) non devono decidere l'ordine degli altri
  const c_e = mondo.pezzi.map((p) => (!p.solo || p.solo === lato) && !!posa(mondo, { ...p, solo: '' }, quarto * 90 - angoloDi(p.s)));
  const prima = Array.from({ length: n }, () => []);
  const conta = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (!c_e[i] || !c_e[j]) continue;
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
export function createGiro(scena, arte, mondo, tocchi) {
  mondo = { ...mondo, pezzi: mondo.pezzi.map((p) => ({ ...p })) }; // una copia: con le figure 3D alcuni pezzi cambiano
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
    const viste = [];
    (p.viste || [{ f: p.f, r: p.r }]).forEach((v, n) => {
      if (!v) return;
      const i = document.createElement('img');
      i.alt = '';
      i.src = `assets/sprite/${v.f}.webp`;
      figure.push(i);
      let qui = el;
      if (p.viste) {
        qui = document.createElement('span');
        qui.className = 'vista via';
        qui.style.left = `${((v.r[0] - x) / w) * 100}%`;
        qui.style.top = `${((v.r[1] - y) / h) * 100}%`;
        qui.style.width = `${(v.r[2] / w) * 100}%`;
        qui.style.height = `${(v.r[3] / h) * 100}%`;
        if (v.sp) qui.style.transform = 'scaleX(-1)';
        viste[n] = qui;
        el.append(qui);
      }
      qui.append(i);
      if (p.piu && v.f === p.f) for (const m of p.piu) qui.append(extra(m, p));
    });
    arte.append(el);
    return { p, el, giro: angoloDi(p.s), vista: true, quanto: 1, figure, viste, lato: -1 };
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
  let largo = 0, alto = 0;
  const ordini = {};

  // ---- le figure 3D (figure3d.js): prendono il posto dei disegni piatti, nello stesso punto della sala ----
  let tre = null; // il motore, quando è pronto
  let figure = []; // { nome, o (il pezzo che la ospita), tela }
  let gesto = () => ({});
  function monta(motore, FIGURE, gestoDi, { latoDi: latoTela, PIEDI }) {
    tre = motore;
    gesto = gestoDi;
    const di = (n) => parti.find((o) => o.p.n === n);
    for (const [nome, f] of Object.entries(FIGURE)) {
      const o = di(f.ospite);
      for (const n of f.via) di(n).p.via = true;
      const [x, y, w, h] = o.p.r;
      const R = latoTela(f);
      if (f.sposta) {
        // il modello poggia un poco più in là del disegno: si sposta il suo punto in pianta, alla stessa altezza
        const [sx, sy] = f.sposta, da = sy / mondo.m;
        const dX = (sx + da) / 2, dY = (da - sx) / 2;
        o.p.k = [o.p.k[0] + sx, o.p.k[1] + sy];
        o.p.p = [o.p.p[0] + dX, o.p.p[1] + dY, o.p.p[2]];
        o.p.b = [o.p.b[0] + dX, o.p.b[1] + dX, o.p.b[2] + dY, o.p.b[3] + dY, o.p.b[4], o.p.b[5]];
      }
      const tela = document.createElement('canvas');
      tela.className = 'tre';
      // il punto d'appoggio della tela cade sul punto della pianta dove poggiava il disegno
      tela.style.left = `${((o.p.k[0] - R / 2 - x) / w) * 100}%`;
      tela.style.top = `${((o.p.k[1] - R * (1 - (f.piedi || PIEDI)) - y) / h) * 100}%`;
      tela.style.width = `${(R / w) * 100}%`;
      tela.style.height = `${(R / h) * 100}%`;
      delete o.p.viste;
      o.el.querySelectorAll('.vista, .visore').forEach((v) => v.remove());
      o.el.classList.remove('posa');
      o.el.append(tela);
      figure.push({ nome, o, tela, R, fermo: !!f.fermo, visto: null });
    }
    for (const q of Object.keys(ordini)) delete ordini[q];
    quarto = -1;
    misura();
    disegna();
  }
  // Disegna le figure com'è la scena adesso. stato: quello del barista · t: secondi · ferma: senza gesti
  let ora = null; // l'ultimo gesto chiesto: quando la finestra cambia misura le tele si svuotano e si ridisegna quello
  function anima(stato, t, ferma) {
    if (!tre) return;
    ora = [stato, t, ferma];
    for (const f of figure) {
      if (!f.o.vista || (f.o.p.tocco === 'dog' && getComputedStyle(f.o.el).visibility === 'hidden')) continue;
      if (f.fermo && f.visto === angolo) continue; // un oggetto si ridisegna solo quando la sala gira
      f.visto = angolo;
      tre.disegna(f.nome, f.tela, angolo - f.o.giro, ferma ? {} : gesto(f.nome, stato, t));
    }
  }
  function misura() {
    k = scena.clientWidth / mondo.w;
    const fitto = Math.min(2, globalThis.devicePixelRatio || 1);
    for (const f of figure) {
      const px = Math.max(64, Math.min(640, Math.round(f.R * k * fitto)));
      if (f.tela.width !== px) {
        f.tela.width = f.tela.height = px;
        f.visto = null;
      }
    }
    largo = scena.parentElement.clientWidth / k;
    alto = scena.parentElement.clientHeight / k;
  }

  function disegna() {
    const nq = ((Math.round(angolo / 90) % 4) + 4) % 4;
    const q = `${nq}${Math.cos(angolo * RAD) > 0 ? 'a' : 'b'}`;
    if (q !== quarto) {
      quarto = q;
      const z = (ordini[q] = ordini[q] || ordine(mondo, nq, q[1]));
      parti.forEach((o, i) => { o.el.style.zIndex = z[i]; });
    }
    const v = inquadra(mondo, angolo, largo, alto);
    const scala = v.s > 0.9999 ? '' : `scale(${v.s.toFixed(4)})`;
    arte.style.transform = scala;
    if (tocchi) tocchi.style.transform = scala;
    for (const o of parti) {
      const g = angolo - o.giro;
      const t = posa(mondo, o.p, g);
      if (!t) {
        if (o.vista) { o.vista = false; o.el.style.display = 'none'; }
        continue;
      }
      if (!o.vista) { o.vista = true; o.el.style.display = ''; }
      if (o.p.viste) {
        const n = vista(g);
        if (n !== o.lato) { o.viste[o.lato]?.classList.add('via'); o.viste[n].classList.remove('via'); o.lato = n; }
      }
      let su = 0;
      if (o.p.muro || o.p.solo) {
        const q = presenza(o.p, g);
        if (o.p.solo && o.p.t !== 'z') su = (1 - q) * 46; // l'arredo che esce si solleva appena, quello che entra si posa
        if (q !== o.quanto) { o.quanto = q; o.el.style.opacity = q < 1 ? q.toFixed(3) : ''; }
      }
      const dx = t[4] + v.x - o.p.k[0], dy = t[5] + v.y - o.p.k[1] - su;
      const piatto = Math.abs(t[0] - 1) + Math.abs(t[1]) + Math.abs(t[2]) + Math.abs(t[3] - 1) < 1e-6;
      o.el.style.transform = piatto && Math.abs(dx) + Math.abs(dy) < 0.05 ? '' : `matrix(${t[0].toFixed(5)},${t[1].toFixed(5)},${t[2].toFixed(5)},${t[3].toFixed(5)},${(dx * k).toFixed(2)},${(dy * k).toFixed(2)})`;
    }
  }

  new ResizeObserver(() => {
    misura();
    disegna();
    if (ora) anima(...ora);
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
    monta,
    anima,
    get tre() { return !!tre && !tre.morto; },
    get angolo() { return angolo; },
  };
}
