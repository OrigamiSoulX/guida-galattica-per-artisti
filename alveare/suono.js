// Musica e suoni del Bar 3000. Non c'è nessun file audio: ogni suono è costruito al momento dal dispositivo.
// Due idee, tutte e due prese da archivi pubblici e rifatte a mano:
//  - lo spazio: la NASA ha reso udibili le onde radio attorno ai pianeti (fischi che scendono, «cori» che salgono,
//    il fruscio del vento solare). Qui gli stessi gesti sonori fanno da sfondo, rifatti con oscillatori.
//  - il ritmo: come nella «Infinite Drum Machine» di Google, dove i rumori di tutti i giorni diventano una batteria,
//    qui il tempo lo tengono le cose del bar: bicchieri, carte, monete, bolle, il bip del robot.
// Parte solo dopo un tocco (i browser non fanno suonare una pagina da sola) e si spegne dalle impostazioni.

const PENTA = [220, 261.63, 293.66, 329.63, 392, 440, 523.25]; // la minore pentatonica
const BPM = 76;
const PASSO = 60 / BPM / 4; // sedicesimi

// Il banco di suoni: ogni voce è una funzione (contesto, uscita, quando, forza).
function rumore(ctx, secondi) {
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * secondi), ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
function busta(ctx, a, t, picco, attacco, coda) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, picco), t + attacco);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attacco + coda);
  g.connect(a);
  return g;
}
function nota(ctx, a, t, freq, { tipo = 'sine', picco = 0.2, attacco = 0.005, coda = 0.3, fino = 0 } = {}) {
  const o = ctx.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(freq, t);
  if (fino) o.frequency.exponentialRampToValueAtTime(fino, t + attacco + coda);
  o.connect(busta(ctx, a, t, picco, attacco, coda));
  o.start(t);
  o.stop(t + attacco + coda + 0.05);
}
function soffio(ctx, a, t, buf, { tipo = 'bandpass', freq = 2000, q = 1, picco = 0.2, attacco = 0.002, coda = 0.08 } = {}) {
  const s = ctx.createBufferSource();
  s.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = tipo;
  f.frequency.value = freq;
  f.Q.value = q;
  s.connect(f);
  f.connect(busta(ctx, a, t, picco, attacco, coda));
  s.start(t, Math.random() * 0.5);
  s.stop(t + attacco + coda + 0.05);
}

export const VOCI = {
  bicchiere: (c, a, t, f = 1) => [2093, 3140, 4710].forEach((h, i) => nota(c, a, t, h * (1 + Math.random() * 0.01), { picco: (0.07 * f) / (i + 1), coda: 0.5 - i * 0.12 })),
  legno: (c, a, t, f = 1, n) => (nota(c, a, t, 150, { picco: 0.22 * f, coda: 0.09, fino: 70 }), soffio(c, a, t, n, { freq: 900, q: 0.8, picco: 0.08 * f, coda: 0.03 })),
  carta: (c, a, t, f = 1, n) => soffio(c, a, t, n, { tipo: 'highpass', freq: 3500, picco: 0.09 * f, coda: 0.045 }),
  moneta: (c, a, t, f = 1) => (nota(c, a, t, 1318.5, { tipo: 'triangle', picco: 0.08 * f, coda: 0.35 }), nota(c, a, t + 0.03, 1975.5, { tipo: 'triangle', picco: 0.06 * f, coda: 0.45 })),
  bolla: (c, a, t, f = 1) => nota(c, a, t, 380 + Math.random() * 200, { picco: 0.1 * f, coda: 0.09, fino: 900 + Math.random() * 300 }),
  bip: (c, a, t, f = 1) => nota(c, a, t, 880, { tipo: 'square', picco: 0.025 * f, coda: 0.05 }),
  pizzico: (c, a, t, f = 1, n, freq = 220) => nota(c, a, t, freq, { tipo: 'triangle', picco: 0.09 * f, attacco: 0.004, coda: 0.9 }),
  // lo spazio
  fischio: (c, a, t, f = 1) => nota(c, a, t, 3500 + Math.random() * 2500, { picco: 0.03 * f, attacco: 0.15, coda: 1.6 + Math.random() * 1.4, fino: 500 + Math.random() * 500 }),
  coro: (c, a, t, f = 1) => { for (let i = 0; i < 4; i++) nota(c, a, t + i * 0.11, 1100 + Math.random() * 900, { picco: 0.02 * f, attacco: 0.04, coda: 0.16, fino: 2400 + Math.random() * 1400 }); },
};

// Gli effetti: cosa suona quando succede qualcosa. [voce, ritardo, forza, frequenza]
export const EFFETTI = {
  tocco: [['legno', 0, 0.35]],
  apri: [['carta', 0, 0.7], ['bolla', 0.05, 0.5]],
  chiudi: [['carta', 0, 0.5]],
  moneta: [['moneta', 0, 1]],
  spesa: [['moneta', 0, 0.8], ['legno', 0.12, 0.7]],
  carta: [['carta', 0, 1], ['legno', 0.09, 0.5]],
  gira: [['carta', 0, 1.2], ['carta', 0.16, 0.8], ['legno', 0.3, 0.8]],
  giusta: [['pizzico', 0, 1, 329.63], ['pizzico', 0.1, 1, 440], ['bicchiere', 0.2, 0.6]],
  sbagliata: [['pizzico', 0, 1, 196], ['pizzico', 0.14, 1, 155.56]],
  gira_sala: [['carta', 0, 0.4]],
  delfino: [['bolla', 0, 1], ['bolla', 0.09, 0.8], ['bolla', 0.2, 0.6]],
  cane: [['legno', 0, 0.9], ['bolla', 0.1, 1]],
  robot: [['bip', 0, 1], ['bip', 0.12, 1]],
  tempo: [['bicchiere', 0, 1.3], ['bicchiere', 0.5, 1.1], ['bicchiere', 1, 1.3]],
  stampa: [['moneta', 0, 0.9], ['carta', 0.1, 0.5], ['carta', 0.2, 0.5], ['carta', 0.3, 0.5], ['carta', 0.4, 0.5], ['carta', 0.5, 0.5]], // il «cling» della cassa, poi la carta che esce
  strappo: [['carta', 0, 1.5], ['carta', 0.04, 1.3], ['carta', 0.09, 1.1], ['legno', 0.16, 0.4]],
};

// Un giro di sedici passi: chi suona e quando. Cambia un po' a ogni giro, così non stanca.
export const GIRO = {
  legno: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0.5, 0],
  carta: [0, 0, 0.6, 0, 0.8, 0, 0.5, 0, 0, 0, 0.6, 0, 0.8, 0, 0, 0.5],
  bicchiere: [0, 0, 0, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0, 0, 0, 0],
  bolla: [0, 0, 0, 0.5, 0, 0, 0, 0, 0, 0.4, 0, 0, 0, 0, 0, 0],
};

// Costruisce tutto dentro un contesto audio (vero, oppure «fuori linea» per le prove). Restituisce i comandi.
export function banda(ctx, { caso = Math.random } = {}) {
  const n = rumore(ctx, 1.2);
  const uscita = ctx.createGain();
  uscita.gain.value = 1.5;
  const limite = ctx.createDynamicsCompressor(); // nessun picco esce più forte del resto
  limite.threshold.value = -14;
  limite.ratio.value = 6;
  uscita.connect(limite);
  limite.connect(ctx.destination);

  // la stanza: una coda lunga, fatta di rumore che si spegne
  const eco = ctx.createConvolver();
  const coda = ctx.createBuffer(2, ctx.sampleRate * 2.6, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = coda.getChannelData(ch);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.6);
  }
  eco.buffer = coda;
  const ecoG = ctx.createGain();
  ecoG.gain.value = 0.5;
  eco.connect(ecoG);
  ecoG.connect(uscita);

  const musica = ctx.createGain(); // sfondo e ritmo
  musica.gain.value = 0;
  musica.connect(uscita);
  musica.connect(eco);
  const effetti = ctx.createGain(); // quello che fai tu
  effetti.gain.value = 0.8;
  effetti.connect(uscita);
  const lontano = ctx.createGain(); // i suoni dello spazio stanno soprattutto nell'eco
  lontano.gain.value = 0.6;
  lontano.connect(eco);
  lontano.connect(musica);

  // il fondo: due note basse che battono piano tra loro, e il fruscio del vento solare
  const bordone = ctx.createGain();
  bordone.gain.value = 0.022; // piano: sui telefoni le note basse si sentono poco e impastano
  const scuro = ctx.createBiquadFilter();
  scuro.type = 'lowpass';
  scuro.frequency.value = 700;
  bordone.connect(scuro);
  scuro.connect(musica);
  for (const [f, tipo] of [[110, 'sine'], [165.2, 'triangle'], [220.6, 'sine']]) {
    const o = ctx.createOscillator();
    o.type = tipo;
    o.frequency.value = f;
    o.connect(bordone);
    o.start();
  }
  const vento = ctx.createBufferSource();
  vento.buffer = n;
  vento.loop = true;
  const ventoF = ctx.createBiquadFilter();
  ventoF.type = 'bandpass';
  ventoF.frequency.value = 520;
  ventoF.Q.value = 0.6;
  const ventoG = ctx.createGain();
  ventoG.gain.value = 0.02;
  const onda = ctx.createOscillator(); // il fruscio va e viene, come un respiro lento
  onda.frequency.value = 0.07;
  const ondaG = ctx.createGain();
  ondaG.gain.value = 0.012;
  onda.connect(ondaG);
  ondaG.connect(ventoG.gain);
  vento.connect(ventoF);
  ventoF.connect(ventoG);
  ventoG.connect(musica);
  vento.start();
  onda.start();

  let passo = 0;
  let prossimo = 0;
  let grado = 0;
  let densita = 1; // 1 al bar, meno ai tavoli e al banco: lì si ascolta
  // Mette in coda i suoni fino a «fino» secondi. Chi la usa la richiama ogni tanto (o una volta sola, fuori linea).
  function programma(fino) {
    if (!prossimo) prossimo = ctx.currentTime + 0.1;
    while (prossimo < fino) {
      const i = passo % 16;
      const giro = Math.floor(passo / 16);
      for (const [voce, righe] of Object.entries(GIRO)) {
        const f = righe[i];
        if (f && caso() < (voce === 'legno' ? 1 : 0.8) * densita) VOCI[voce](ctx, musica, prossimo, f * 1.1, n);
      }
      // una melodia rada che cammina sulla scala, una nota ogni tanto
      if (i % 4 === 0 && caso() < 0.6 * densita) {
        grado = Math.max(0, Math.min(PENTA.length - 1, grado + Math.round(caso() * 4 - 2)));
        VOCI.pizzico(ctx, musica, prossimo, 1.5, n, PENTA[grado] / (giro % 4 === 3 ? 2 : 1));
      }
      if (i === 12 && giro % 2 === 1 && caso() < 0.5 * densita) VOCI.bip(ctx, musica, prossimo, 0.7);
      // lo spazio risponde ogni tanto, fuori tempo
      if (caso() < 0.035) VOCI.fischio(ctx, lontano, prossimo + caso() * PASSO, 1);
      if (caso() < 0.02) VOCI.coro(ctx, lontano, prossimo + caso() * PASSO, 1);
      prossimo += PASSO;
      passo += 1;
    }
  }

  return {
    programma,
    volume: (v, in_ = 1.5) => musica.gain.setTargetAtTime(v, ctx.currentTime, in_ / 3),
    luogo: (dove) => {
      densita = dove === 'bar' ? 1 : 0.45;
      scuro.frequency.setTargetAtTime(dove === 'bisca' ? 380 : 700, ctx.currentTime, 0.6);
    },
    effetto: (nome) => {
      for (const [voce, dopo, forza, freq] of EFFETTI[nome] || []) VOCI[voce](ctx, effetti, ctx.currentTime + 0.01 + dopo, forza, n, freq);
    },
  };
}

// Il suono della pagina: si accende al primo tocco, tace quando la pagina è nascosta.
export function createSuono() {
  let ctx = null;
  let b = null;
  let acceso = true;
  let timer = 0;
  let dove = 'bar';
  const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;

  function batti() {
    if (b && ctx.state === 'running') b.programma(ctx.currentTime + 0.6);
  }
  function sveglia() {
    if (!acceso || !Audio) return;
    try {
      if (!ctx) {
        ctx = new Audio();
        b = banda(ctx);
        b.luogo(dove);
        b.volume(0.75, 4); // la musica entra piano
        timer = setInterval(batti, 200);
      }
      if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
    } catch {
      acceso = false; // un dispositivo che non sa suonare: si va avanti in silenzio
    }
  }
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, sveglia, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else if (acceso) ctx.resume().catch(() => {});
  });

  return {
    fai: (nome) => {
      if (acceso && b && ctx.state === 'running') b.effetto(nome);
    },
    luogo: (d) => {
      dove = d;
      if (b) b.luogo(d);
    },
    accendi: (on) => {
      acceso = !!on;
      if (!ctx) return;
      if (acceso) ctx.resume().catch(() => {});
      else ctx.suspend().catch(() => {});
    },
    get suona() { return !!ctx && ctx.state === 'running'; },
    stop: () => clearInterval(timer),
  };
}
