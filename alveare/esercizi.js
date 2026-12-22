// «Il tempo di un caffè»: esercizi di studio a tempo. Sono esercizi classici da laboratorio, scritti a mano:
// il barista non ne inventa. Ognuno dice cosa allena, così dal concetto si passa alla mano.
// minuti: le durate in cui ha senso · serve: cosa tenere davanti · allena: il concetto

export const DURATE = [5, 10, 20];

export const ESERCIZI = [
  { id: 'riscaldo', nome: 'Venti linee, venti cerchi', minuti: [5], serve: 'Matita e un foglio grande', cosa: 'Venti linee dritte e venti cerchi a mano libera. Muovi il braccio dalla spalla, non dal polso. Non correggere: fanne un altro accanto.', allena: 'Il segno: scioltezza e controllo' },
  { id: 'gesto', nome: 'Gesti da trenta secondi', minuti: [5, 10], serve: 'Matita morbida, fogli da sprecare, persone o oggetti da guardare', cosa: 'Una posa o un oggetto ogni trenta secondi. Una linea sola per il movimento dell\u2019insieme: niente contorni, niente dettagli. Poi si cambia.', allena: 'Il gesto: l\u2019insieme prima dei particolari' },
  { id: 'cieco', nome: 'Contorno alla cieca', minuti: [5, 10], serve: 'Penna, un oggetto con un bordo complicato (la tua mano va benissimo)', cosa: 'Guarda l\u2019oggetto, mai il foglio. Segui il bordo con l\u2019occhio e muovi la penna alla stessa velocità, senza staccarla. Il risultato sarà storto: va bene così.', allena: 'Guardare davvero, invece di disegnare quello che credi di sapere' },
  { id: 'continua', nome: 'Linea continua', minuti: [5], serve: 'Penna', cosa: 'Un viso, una scarpa o la stanza: senza mai staccare la penna dal foglio. Se devi tornare indietro, ripassa sulla linea.', allena: 'Decidere il percorso: collegare le parti' },
  { id: 'altra', nome: 'L\u2019altra mano', minuti: [5], serve: 'Matita', cosa: 'Disegna un oggetto semplice con la mano che non usi. Piano.', allena: 'L\u2019attenzione: un segno meno automatico' },
  { id: 'memoria', nome: 'Disegno a memoria', minuti: [5, 10], serve: 'Un oggetto, matita', cosa: 'Guardalo per un minuto senza disegnare. Poi giralo dall\u2019altra parte e disegnalo. Alla fine confronta: cosa avevi dimenticato?', allena: 'La memoria visiva' },
  { id: 'vuoti', nome: 'Solo gli spazi vuoti', minuti: [10, 20], serve: 'Una sedia o una pianta', cosa: 'Non disegnare l\u2019oggetto: disegna le forme dei vuoti tra le sue parti e tra lui e il bordo del foglio. L\u2019oggetto comparirà da solo.', allena: 'Lo spazio negativo e le proporzioni' },
  { id: 'trevalori', nome: 'Tre valori', minuti: [10, 20], serve: 'Matita o pennarelli grigi, un soggetto con una luce decisa', cosa: 'Riduci quello che vedi a tre toni: chiaro, medio, scuro. Niente sfumature. Strizza gli occhi per decidere dove passa il confine.', allena: 'Il chiaroscuro: la struttura di luce e ombra' },
  { id: 'scala', nome: 'Scala di grigi in sette passi', minuti: [10], serve: 'Matita o tempera bianca e nera', cosa: 'Sette caselle in fila, dal bianco al nero, con salti tutti uguali. Parti dai due estremi, poi il grigio di mezzo, poi gli altri.', allena: 'Il controllo del valore' },
  { id: 'ombre', nome: 'Solo le ombre', minuti: [10], serve: 'Una lampada di lato, due o tre oggetti', cosa: 'Disegna soltanto le forme delle ombre: quelle sull\u2019oggetto e quelle che l\u2019oggetto getta. Niente contorni.', allena: 'Ombra propria e ombra portata' },
  { id: 'sezioni', nome: 'Linee che girano attorno', minuti: [10], serve: 'Un frutto o una bottiglia, penna', cosa: 'Costruisci il volume solo con linee che gli girano attorno, come le curve di livello di una mappa. Più sono vicine, più la forma gira.', allena: 'Il volume' },
  { id: 'miniature', nome: 'Sei miniature di composizione', minuti: [10, 20], serve: 'Matita, un soggetto o una foto tua', cosa: 'Sei rettangoli grandi come un francobollo. Stesso soggetto, sei inquadrature diverse: sposta l\u2019orizzonte, taglia, avvicinati. Novanta secondi l\u2019una. Poi scegline una e di\u2019 perché.', allena: 'La composizione' },
  { id: 'capovolta', nome: 'Copia capovolta', minuti: [20], serve: 'Un disegno o una foto da copiare, matita', cosa: 'Gira l\u2019immagine sottosopra e copiala così. Segui linee, angoli e spazi: non «il naso» o «la mano». Giralo solo alla fine.', allena: 'Vedere forme invece di nomi' },
  { id: 'accorda', nome: 'Accorda il colore', minuti: [10, 20], serve: 'Colori (tempere, acrilici o olio), tre oggetti colorati davanti a te', cosa: 'Scegli un punto di colore su ogni oggetto. Mescola finché la tua macchia, messa accanto, quasi sparisce. Per ogni tentativo chiediti: è troppo chiara o scura, troppo calda o fredda, troppo accesa o spenta?', allena: 'Il colore: valore, temperatura, saturazione' },
  { id: 'trecolori', nome: 'Tre colori e il bianco', minuti: [20], serve: 'Un giallo, un rosso, un blu e il bianco', cosa: 'Un soggetto semplice dipinto solo con quei quattro tubetti. Tutto il resto lo ottieni mescolando.', allena: 'Le mescolanze e l\u2019armonia: pochi colori legano tutto' },
  { id: 'maestro', nome: 'Dieci minuti da un maestro', minuti: [10, 20], serve: 'Matita morbida o carboncino', cosa: 'Guarda l\u2019opera qui sotto e copia soltanto le grandi masse di chiaro e di scuro: quattro o cinque forme in tutto. Niente dettagli, niente visi.', allena: 'Come è costruita un\u2019immagine', opera: true },
];

// Un esercizio per la durata scelta, diverso dagli ultimi fatti. rnd è il caso (0..1), che nelle prove si fissa.
export function proponi(minuti, recenti = [], rnd = Math.random) {
  const adatti = ESERCIZI.filter((e) => e.minuti.includes(minuti));
  const nuovi = adatti.filter((e) => !recenti.slice(0, 4).includes(e.id));
  const tra = nuovi.length ? nuovi : adatti;
  return tra[Math.min(tra.length - 1, Math.floor(rnd() * tra.length))];
}

export function orologio(secondi) {
  const s = Math.max(0, Math.ceil(secondi));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
