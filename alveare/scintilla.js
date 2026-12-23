// La modalità creativa. Il barista non inventa: propone un metodo e fa domande, le idee le mette la persona.
// Funziona senza modello e senza rete. Le parole a caso servono solo a spostare lo sguardo.

export const ONESTO = 'Patti chiari: non sono creativo. Rimescolo quello che conosco e a volte sembra un\u2019idea. Quella vera la metti tu, io ti do un metodo e ti faccio le domande.';

const PAROLE = ('ombrello cenere ascensore lievito vetro nonna semaforo corallo ruggine tenda sussurro bilancia pozzanghera guanto eco lucertola cassetto nebbia forchetta altare ' +
  'elastico sale finestra cerotto treno muffa specchio chiodo marea pigiama scala fischio terra bottone temporale valigia osso lampione respiro cartolina').split(' ');
const VINCOLI = [
  'Usa un colore solo, più il bianco del foglio.',
  'Niente figura umana: si deve capire che qualcuno è appena passato.',
  'Solo materiali che hai già in casa, a meno di un metro da te.',
  'Deve stare tutto in una scatola di scarpe.',
  'Si deve poter fare in un\u2019ora esatta.',
  'Chi guarda deve poterla toccare, o romperla.',
  'Togli l\u2019elemento a cui tieni di più.',
];

const uno = (list, rnd) => list[Math.floor(rnd() * list.length)];
function due(list, rnd) {
  const a = uno(list, rnd);
  let b = uno(list, rnd);
  while (b === a) b = uno(list, rnd);
  return [a, b];
}

// Ogni metodo: per: parole che lo richiamano · passi: domande, una alla volta. {tema} è quello che ha scritto la persona.
export const METODI = [
  {
    id: 'binomio',
    nome: 'Binomio fantastico',
    da: 'Lo raccontava Gianni Rodari',
    per: /titol|raccont|stori|testo|scriv|narra|fumett|illustra/i,
    passi: (rnd) => {
      const [a, b] = due(PAROLE, rnd);
      return [
        `Due parole che non c\u2019entrano niente: **${a}** e **${b}**. Mettile nella stessa stanza. Cosa succede?`,
        `Chi se ne accorge per primo? E cosa vuole?`,
        'Adesso infilaci il tuo lavoro ({tema}). Quale pezzo di questa scena gli somiglia di più?',
      ];
    },
  },
  {
    id: 'vincolo',
    nome: 'Il vincolo',
    da: 'Meno scelte, più invenzioni',
    per: /troppe|confus|scegl|decid|compos|disegn|quadro|pittur|tela/i,
    passi: (rnd) => {
      const [a, b] = due(VINCOLI, rnd);
      return [`Regola, non si discute: ${a} Come cambia il tuo lavoro ({tema})?`, `Bene. Ora aggiungi questa: ${b} Cosa resta in piedi?`, 'Quale delle due regole ti dà più fastidio? Di solito è quella buona. Perché ti dà fastidio?'];
    },
  },
  {
    id: 'scamper',
    nome: 'SCAMPER',
    da: 'Sette verbi di Bob Eberle, qui te ne do quattro',
    per: /progett|install|scultur|oggett|design|scenograf|mostra|performance|video/i,
    passi: () => [
      'Prendi il tuo lavoro ({tema}). **Sostituisci**: se il materiale principale sparisse, con cosa lo rifaresti?',
      '**Ingrandisci o rimpicciolisci**: grande come una casa o come un\u2019unghia. Quale dei due funziona, e cosa cambia?',
      '**Togli**: via metà. Cosa era decorazione?',
      '**Capovolgi**: chi guarda diventa chi viene guardato. Cosa vede?',
    ],
  },
  {
    id: 'rovescio',
    nome: 'Al rovescio',
    da: 'Si parte dal disastro',
    per: /brutt|banal|funzion|pubblic|social|port ?folio|present/i,
    passi: () => ['Dimmi tre modi sicuri per rovinare questo lavoro ({tema}).', 'Prendi il peggiore dei tre. Qual è il suo contrario esatto?', 'E se invece lo facessi sul serio, quel disastro, apposta? Cosa direbbe?'],
  },
  {
    id: 'getto',
    nome: 'A getto',
    da: 'La mano corre, la testa dopo',
    per: /blocc|inizi|cominci|foglio bianco|vuot|non so|niente idee|non ho idee/i,
    passi: () => [
      'Tre minuti d\u2019orologio. Scrivi qui tutto quello che ti passa per la testa su {tema}, senza fermarti e senza correggere. Le schifezze valgono.',
      'Rileggi. Quale parola non ti aspettavi?',
      'Tieni solo quella. Che forma, che colore, che rumore ha?',
    ],
  },
  {
    id: 'sguardo',
    nome: 'Lo sguardo lento',
    da: 'Prima guardare, poi pensare',
    per: /osserv|ritratt|natura|dal vero|foto|luce|colore|paesagg/i,
    passi: () => [
      'Prendi la cosa più noiosa che hai davanti. Guardala per un minuto intero, poi scrivimi cinque cose che non avevi notato.',
      'Disegnala senza guardare il foglio. Fatto? Dove ha sbagliato la mano?',
      'Quell\u2019errore è tuo e di nessun altro. Dove lo metteresti in {tema}?',
    ],
  },
  {
    id: 'cappelli',
    nome: 'Sei teste',
    da: 'Il gioco dei cappelli di Edward de Bono, in versione corta',
    per: /dubb|gius|valut|critic|esame|tesi|concept|concett/i,
    passi: () => [
      'Parla solo la **pancia**, vietato spiegare: cosa provi davanti a {tema}?',
      'Ora parla il **criticone**: qual è il punto più debole?',
      'Ora l\u2019**entusiasta**: perché vale la pena lo stesso?',
      'Ultimo, il **matto**: la proposta che non diresti mai al professore?',
    ],
  },
];

const VOGLIA = /\b(non ho (più )?idee|senza idee|a corto di idee|blocco (creativo|dell['\u2019]artista)|sono bloccat[oa]|foglio bianco|(dammi|mi dai|mi serve|mi servono|cerco|trovami|fammi venire|hai) (un['\u2019 ]?\s?idea|qualche idea|delle idee|idee|uno spunto|spunti|ispirazione)|aiutami a (creare|inventare|trovare (un['\u2019 ]?\s?idea|idee))|inventami|modalit[aà] creativa|brainstorming)\b/i;
export const vuoleIdee = (t) => VOGLIA.test(t);
export const chiedeSeCreativo = (t) => /\b(sei|ti (senti|ritieni)|puoi essere) (davvero |veramente )?(creativ[oa]|un artista|originale)\b/i.test(t);
export const chiedeSePersona = (t) => /\b(sei|parlo con|sto parlando con) (davvero |veramente |proprio )?(un[ao'\u2019]? ?)?(persona|uman[oa]|essere umano|robot|bot|macchina|ia|ai|intelligenza artificiale|chatbot|ver[oa])\b[^.!]*\?/i.test(t);
export const PERSONA = 'No, sono un\u2019intelligenza artificiale: un programma che cerca nelle fonti e te le riassume. Posso sbagliare, per questo ti dico sempre da dove l\u2019ho preso.';
export const basta = (t) => /^\s*(basta|stop|esci|fermati|fine|lascia perdere)\s*[.!]*\s*$/i.test(t);
export const altro = (t) => /^\s*(altro|cambia|un altro|altro metodo|cambia metodo)\s*[.!]*\s*$/i.test(t);

export function scegli(tema, evita = '', rnd = Math.random) {
  const adatti = METODI.filter((m) => m.id !== evita && m.per.test(tema));
  return uno(adatti.length ? adatti : METODI.filter((m) => m.id !== evita), rnd);
}

// Una seduta: prima il tema, poi le domande del metodo, alla fine le parole della persona rimesse in fila.
export function nuovaSeduta(rnd = Math.random) {
  return { fase: 'tema', tema: '', metodo: null, passi: [], i: 0, risposte: [], rnd };
}

const CORTO = (t) => (t.length > 60 ? t.slice(0, 57).trimEnd() + '…' : t);

function parti(s, evita) {
  const m = scegli(s.tema, evita, s.rnd);
  Object.assign(s, { fase: 'passi', metodo: m.id, passi: m.passi(s.rnd), i: 0, risposte: [] });
  return `${m.nome}. ${m.da}.\n\n${passo(s)}`;
}
const passo = (s) => s.passi[s.i].replace('{tema}', `«${CORTO(s.tema)}»`);

// Restituisce { testo, finita }.
export function rispondi(s, testo) {
  const t = testo.trim();
  if (basta(t)) return { testo: 'Va bene. Quando vuoi, il globo sta sempre lì, dall\u2019altra parte del bar.', finita: false, chiusa: true };
  if (s.fase === 'tema') {
    s.tema = t;
    return { testo: `${parti(s)}\n\nSe il metodo non ti va, scrivi «altro». Per smettere, «basta».`, finita: false };
  }
  if (altro(t)) return { testo: parti(s, s.metodo), finita: false };
  s.risposte.push(t);
  s.i += 1;
  if (s.i < s.passi.length) return { testo: passo(s), finita: false };
  const righe = s.risposte.map((r) => `— ${r.length > 160 ? r.slice(0, 157).trimEnd() + '…' : r}`).join('\n');
  return { testo: `Ecco cosa hai tirato fuori tu, parola per parola:\n\n${righe}\n\nScegline una sola e fanne una prova piccola e brutta, oggi. Io ho fatto solo le domande.`, finita: true, chiusa: true };
}
