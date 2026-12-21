// Impara come scrive la persona (registro, slang, abbreviazioni) dai suoi messaggi.
// Tutto resta sul dispositivo e non finisce mai nell'alveare.

const SLANG = new Set(
  ('cmq nn xke xche xk perke ke tvb qlc qlcs qnd tt tnt grz pls thx ok okay raga rega bro fra zio zi frate bella figo fico figata top ' +
    'boh mah vabbe vabbuo vabbuon dai daje ao uagliu uaglio guaglio jamme ja mo mannaggia uffa oh eh ehi yo lol ahah ahahah ' +
    'cringe flexare flex chill chillare vibe mood sbatti sbatta scialla tranqui tranqi easy ez gg wtf omg nice cool ' +
    'tipo praticamente cioe insomma minimo massimo assurdo pazzesco spacca bomba pesante peso noia')
    .split(' ')
);

const FORMAL = /\b(lei|la prego|gentilmente|cortesemente|potrebbe|vorrebbe|saprebbe|buongiorno|buonasera|distinti|cordiali)\b/i;
const INFORMAL = /\b(tu|ti|tuo|tua|puoi|sai|fammi|dimmi|spiegami|dammi|ciao|hey|ehi)\b/i;
const EMOJI = /\p{Extended_Pictographic}/gu;

const STRESS = /\b(ansia|ansios[oa]|panico|paura|stress|stressat[oa]|non ce la faccio|non capisco niente|sono in ritardo|aiuto|disperat[oa]|esausto|esausta|stanc[oa]|bocciat[oa]|ho sbagliato tutto|mi sento stupid[oa]|scoraggiat[oa]|triste|deluso|delusa)\b/i;
const JOY = /\b(ce l'ho fatta|ho passato|promoss[oa]|trenta|30 e lode|evviva|grande|finalmente|felice|content[oa]|ho vinto|selezionat[oa])\b/i;

function words(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9']+/)
    .filter(Boolean);
}

// Umore del messaggio: serve alla faccia e a una sola frase di vicinanza, non di più.
export function detectMood(text) {
  if (STRESS.test(text)) return 'stress';
  if (JOY.test(text)) return 'joy';
  return 'neutral';
}

// messages: array di stringhe scritte dalla persona (le più recenti in fondo).
export function learnStyle(messages) {
  const msgs = messages.filter((m) => m && m.trim()).slice(-200);
  const profile = { samples: msgs.length, ready: msgs.length >= 4 };
  if (!msgs.length) return profile;

  let formal = 0;
  let informal = 0;
  let lower = 0;
  let noEndDot = 0;
  let emoji = 0;
  let wordCount = 0;
  const slang = new Map();
  for (const m of msgs) {
    if (FORMAL.test(m)) formal++;
    if (INFORMAL.test(m)) informal++;
    const first = m.trim()[0];
    if (first && first === first.toLowerCase() && first !== first.toUpperCase()) lower++;
    if (!/[.!?]$/.test(m.trim())) noEndDot++;
    emoji += (m.match(EMOJI) || []).length;
    const ws = words(m);
    wordCount += ws.length;
    for (const w of ws) {
      const stretched = /(.)\1{2,}/.test(w); // "bellooo"
      if (SLANG.has(w) || stretched) slang.set(w, (slang.get(w) || 0) + 1);
    }
  }
  const n = msgs.length;
  profile.register = formal > informal ? 'formale' : 'informale';
  profile.lowercase = lower / n > 0.7;
  profile.noPunctuation = noEndDot / n > 0.7;
  profile.emoji = emoji / n >= 0.5 ? 'spesso' : emoji > 0 ? 'ogni tanto' : 'mai';
  profile.avgWords = Math.round(wordCount / n);
  profile.slang = [...slang.entries()]
    .sort((a, z) => z[1] - a[1])
    .slice(0, 8)
    .map(([w]) => w);
  profile.examples = msgs.slice(-3).map((m) => m.slice(0, 120));
  return profile;
}

// Istruzione da aggiungere al prompt del modello.
// opts.slang: usa anche le parole della persona. opts.examples: allega tre suoi messaggi
// (mai quando la risposta la scrive il nodo: i messaggi restano sul telefono).
export function styleInstruction(profile, opts = {}) {
  if (!profile || !profile.ready) return '';
  const parts = [];
  parts.push(profile.register === 'formale' ? 'Registro formale, dai del lei.' : 'Registro informale, dai del tu.');
  parts.push(profile.avgWords <= 8 ? 'La persona scrive corto: frasi brevissime.' : 'Frasi brevi.');
  if (profile.lowercase) parts.push('Scrive in minuscolo: fallo anche tu.');
  if (profile.noPunctuation) parts.push('Punteggiatura minima.');
  if (profile.emoji === 'mai') parts.push('Niente emoji.');
  else if (profile.emoji === 'spesso') parts.push('Puoi usare una emoji ogni tanto.');
  if (opts.slang && profile.slang.length) parts.push(`Parole sue, da usare solo se vengono naturali: ${profile.slang.join(', ')}.`);
  if (opts.examples && profile.examples.length) parts.push(`Esempi di come scrive: ${profile.examples.map((e) => `"${e}"`).join(' | ')}.`);
  parts.push('Parla come lei, senza farne la caricatura e senza dialetto se non lo usa lei.');
  return parts.join(' ');
}

// Descrizione leggibile per la schermata Impostazioni.
export function describeStyle(profile) {
  if (!profile || !profile.samples) return 'Non ho ancora letto nessun tuo messaggio.';
  if (!profile.ready) return `Ho letto ${profile.samples} messaggi: me ne servono almeno 4.`;
  const bits = [`registro ${profile.register}`, `circa ${profile.avgWords} parole a messaggio`];
  if (profile.lowercase) bits.push('scrivi in minuscolo');
  if (profile.noPunctuation) bits.push('poca punteggiatura');
  bits.push(`emoji: ${profile.emoji}`);
  if (profile.slang.length) bits.push(`parole tue: ${profile.slang.join(', ')}`);
  return `Da ${profile.samples} messaggi: ${bits.join(' · ')}.`;
}

// Toglie le formule di apertura che il modello a volte aggiunge comunque.
const FILLER = /^\s*(certo|certamente|assolutamente|ottima domanda|bella domanda|buona domanda|ecco(?: a te| qui)?|va bene|d'accordo|capisco|sicuro|volentieri|con piacere|grazie per la domanda)\s*[!.,:;-]+\s*/i;

export function stripFiller(text) {
  let out = text;
  for (let i = 0; i < 3; i++) {
    const next = out.replace(FILLER, '');
    if (next === out) break;
    out = next;
  }
  return out;
}
