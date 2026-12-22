// Il diario di processo: una foto, una nota e tre domande, giorno per giorno. Resta sul dispositivo.
// Le domande seguono lo schema «cosa, e quindi, e adesso»: riflettere su quello che si è fatto, non solo registrarlo.
// Niente serie da non rompere e niente rimproveri: si conta solo quello che c'è.

export const DOMANDE = {
  cosa: ['Cosa hai fatto oggi, in una frase?', 'Cosa c\u2019è sul foglio che ieri non c\u2019era?', 'Quale parte ti ha preso più tempo?'],
  come: ['Cosa ti ha sorpreso?', 'Dove ti sei bloccato, e cosa hai provato?', 'Cosa ha funzionato meglio di come pensavi?'],
  poi: ['Cosa cambi la prossima volta?', 'Qual è il prossimo passo, piccolo?', 'Cosa vuoi chiedere a qualcuno?'],
};

const numero = (giorno) => [...giorno].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

// Le tre domande di un giorno: una per gruppo, le stesse per tutto il giorno, diverse il giorno dopo.
export function domandeDi(giorno) {
  const n = numero(giorno);
  return [DOMANDE.cosa[n % 3], DOMANDE.come[Math.floor(n / 3) % 3], DOMANDE.poi[Math.floor(n / 9) % 3]];
}

const pulisci = (v, max) => String(v ?? '').trim().slice(0, max);

// Una pagina nuova. Vuota non si scrive: serve almeno una foto, una nota o una risposta.
export function nuovaVoce({ nota = '', risposte = [], foto = false, esercizio = '' }, adesso = Date.now()) {
  const r = risposte.map(([q, a]) => [pulisci(q, 200), pulisci(a, 600)]).filter(([, a]) => a);
  const n = pulisci(nota, 2000);
  if (!n && !r.length && !foto) return { errore: 'Scrivi almeno una riga, o aggiungi una foto.' };
  return { voce: { id: `d${adesso.toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`, quando: adesso, nota: n, risposte: r, foto: !!foto, esercizio: pulisci(esercizio, 120) } };
}

export function conto(voci) {
  const giorni = new Set(voci.map((v) => new Date(v.quando).toDateString()));
  return { pagine: voci.length, giorni: giorni.size };
}

export const dataDi = (t) => new Date(t).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

// Il diario come pagina da stampare o tenere: tutto il testo è scritto come testo, mai come codice.
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const FOTO = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;
export function pagina(voci, foto = {}) {
  const corpo = [...voci].sort((a, b) => a.quando - b.quando).map((v) => {
    const img = v.foto && FOTO.test(foto[v.id] || '') ? `<img src="${foto[v.id]}" alt="">` : '';
    const es = v.esercizio ? `<p class="es">Esercizio: ${esc(v.esercizio)}</p>` : '';
    const nota = v.nota ? `<p>${esc(v.nota).replace(/\n/g, '<br>')}</p>` : '';
    const dom = v.risposte.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join('');
    return `<article><h2>${esc(dataDi(v.quando))}</h2>${img}${es}${nota}${dom ? `<dl>${dom}</dl>` : ''}</article>`;
  });
  return `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Diario di processo</title><style>body{font:16px/1.5 Georgia,serif;max-width:42rem;margin:2rem auto;padding:0 1rem;color:#222}h1{font-size:1.6rem}h2{font-size:1rem;text-transform:capitalize;border-top:1px solid #bbb;padding-top:1rem;margin-top:2rem}img{max-width:100%;height:auto;display:block;margin:.5rem 0}dt{font-style:italic;color:#555;margin-top:.5rem}dd{margin:0}.es{color:#555}@media print{article{break-inside:avoid}}</style></head><body><h1>Diario di processo</h1><p>${voci.length} ${voci.length === 1 ? 'pagina' : 'pagine'}. Scritto al Bar 3000, rimasto sul mio dispositivo.</p>${corpo.join('')}</body></html>`;
}
