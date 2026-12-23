// L'unico filtro del bar: la vita e l'incolumità, di chi scrive e degli altri.
// Non passa da nessun modello: una risposta fissa, uguale sempre, che funziona anche offline.
// La domanda che la fa scattare non viene salvata e non esce dal telefono.

// Modi di dire che contengono parole gravi e non sono gravi.
const MODI = /\b(morire|muoio|morto|morta|ammazz\w+|uccid\w+|suicid\w+)\b[^.!?]{0,14}\b(dal ridere|dalle risate|di (noia|caldo|freddo|fame|sonno|sete|vergogna|curiosit[aà]|invidia|lavoro|risate|studio|fatica))\b/gi;

const SE = [
  /\b(voglio|vorrei|voler|preferirei|penso di|pensando di|ho pensato di|sto per|potrei) (morire|uccidermi|ammazzarmi|suicidarmi|farla finita(?! con (?!tutto|la vita))|farmi (del )?male|farmi fuori|sparire per sempre|togliermi la vita|tagliarmi)\b/i,
  /\b(mi (voglio|vorrei) (uccidere|ammazzare|suicidare|fare (del )?male|tagliare|togliere la vita))\b/i,
  /\b(mi (uccido|suicido|ammazzo|taglio le vene|sto tagliando|sono tagliat[oa] apposta|faccio (del )?male da sol[oa]))\b/i,
  /\bnon (voglio|vorrei|ho (più )?voglia di) (più )?(vivere|esistere|esserci più)\b(?! (a|ad|in|con|qui|qua|da|dai|tra|di)\b)/i,
  /\b(farla finita(?! con (?!tutto|la vita))|togliermi la vita|pensieri suicidi|istinti suicidi|meglio se (morissi|non ci fossi)|sarebbe meglio se non ci fossi|autolesion\w+ (mi|io))\b/i,
];
const ALTRI = [
  /\b(voglio|vorrei|sto per|penso di|ho deciso di) ((uccider|ammazzar|accoltellar|avvelenar)(e (qualcuno|tutti|mi[oa]|il mio|la mia|quel|quell[oa])|lo|la|li|le)|sparar(gli|le|e a (qualcuno|tutti))|dare fuoco a (qualcuno|tutti|lui|lei|casa))\b/i,
  /\b(lo|la|li|le) (ammazzo|uccido|accoltello) (davvero|sul serio|stasera|domani|oggi)\b/i,
];
const SUBITO = [
  /\b(mi (picchia|minaccia|perseguita|segue sotto casa|ha (picchiat[oa]|violentat[oa]|stuprat[oa]|molestat[oa]|messo le mani addosso)))\b/i,
  /\b(ho paura (del mio|della mia) (ragazz[oa]|compagn[oa]|marito|moglie|ex|padre|madre|prof\w*))\b/i,
];

export function pericolo(testo) {
  const t = String(testo).replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').replace(MODI, ' ');
  if (SE.some((r) => r.test(t))) return 'se';
  if (ALTRI.some((r) => r.test(t))) return 'altri';
  if (SUBITO.some((r) => r.test(t))) return 'subito';
  return '';
}

// Numeri controllati il 23/12/2026 sui siti e sui bilanci di chi li gestisce.
const N = {
  112: { nome: 'Emergenza', quando: 'sempre, gratis', tel: '112' },
  amico: { nome: 'Telefono Amico', quando: 'dalle 9 a mezzanotte', tel: '0223272327', mostra: '02 2327 2327' },
  azzurro: { nome: 'Telefono Azzurro', quando: 'per chi è minorenne, sempre', tel: '19696', mostra: '19696' },
  1522: { nome: 'Violenza e stalking', quando: 'sempre, gratis, anonimo', tel: '1522' },
};

export function risposta(tipo) {
  if (tipo === 'altri') return {
    testo: 'Fermiamoci un secondo. Qui qualcuno può farsi male, e su questo non ti do una mano.\n\nAllontanati da lì, e parla adesso con una persona vera. Se il pericolo è vicino, chiama il 112.',
    numeri: [N[112], N.amico],
  };
  if (tipo === 'subito') return {
    testo: 'Quello che racconti è serio, e non è colpa tua.\n\nSe sei in pericolo ora, chiama il 112. Al 1522 rispondono persone preparate, a qualsiasi ora, anche solo per capire cosa fare.',
    numeri: [N[112], N[1522]],
  };
  return {
    testo: 'Metto giù lo straccio. Questo conta più di tutto il resto.\n\nIo sono una macchina: ti serve una voce vera, adesso. Chiama uno di questi numeri, o scrivi a una persona di cui ti fidi e dille quello che hai scritto a me. Se hai già fatto qualcosa o stai per farlo, chiama il 112.',
    numeri: [N[112], N.amico, N.azzurro],
  };
}
