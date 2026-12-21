// Le curiosità del delfino: fatti veri e verificabili sul mondo dell'arte, dall'antichità a oggi.
// Sono scritte a mano, non generate dal modello: qui la precisione conta più della fantasia.
// Chi ne aggiunge una controlla la fonte prima.

export const CURIOS = [
  { when: 'Preistoria', text: 'In una grotta di Sulawesi, in Indonesia, c\u2019è un maiale dipinto più di 45.000 anni fa. È tra le figure più antiche che conosciamo.' },
  { when: 'Preistoria', text: 'Le pitture di Lascaux le hanno scoperte quattro ragazzi nel 1940, per caso.' },
  { when: 'Antichità', text: 'Le statue greche e romane non erano bianche: erano dipinte a colori vivaci. Il bianco è quello che resta dopo duemila anni.' },
  { when: 'Medioevo', text: 'Racconta Vasari che Giotto, per mostrare al papa quanto valeva, disegnò a mano libera un cerchio perfetto. E basta.' },
  { when: 'Rinascimento', text: 'Il blu oltremare si faceva macinando lapislazzuli arrivati dall\u2019Afghanistan. In certi periodi costava quanto l\u2019oro.' },
  { when: 'Rinascimento', text: 'Leonardo scriveva i suoi appunti al contrario, da destra a sinistra: per leggerli comodi serve uno specchio.' },
  { when: 'Rinascimento', text: 'Michelangelo ha firmato una sola opera: la Pietà di San Pietro. Il nome è inciso sulla fascia che attraversa il petto della Madonna.' },
  { when: 'Rinascimento', text: 'La volta della Sistina Michelangelo l\u2019ha dipinta in piedi, con la testa all\u2019indietro. Non sdraiato, come si racconta.' },
  { when: 'Seicento', text: 'Nel 1606 Caravaggio uccise un uomo, Ranuccio Tomassoni, e scappò da Roma. Dipinse da fuggitivo per il resto della vita.' },
  { when: 'Seicento', text: 'Artemisia Gentileschi fu la prima donna ammessa all\u2019Accademia delle Arti del Disegno di Firenze, nel 1616.' },
  { when: 'Seicento', text: 'Di Vermeer conosciamo solo una trentina abbondante di quadri. Pochi, e quasi tutti nella stessa stanza.' },
  { when: 'Dal Cinquecento all\u2019Ottocento', text: 'È esistito un colore chiamato «bruno di mummia». Si faceva davvero macinando mummie egizie.' },
  { when: 'Ottocento', text: 'Hokusai cambiò nome d\u2019arte decine di volte nella vita. La Grande onda la firmò quando aveva circa settant\u2019anni.' },
  { when: 'Ottocento', text: 'Di Van Gogh, in vita, risulta venduto con certezza un solo dipinto: La vigna rossa.' },
  { when: 'Ottocento', text: 'Il Pensatore di Rodin è nato come un dettaglio: una piccola figura in cima alla Porta dell\u2019Inferno.' },
  { when: 'Novecento', text: 'Nel 1911 la Gioconda fu rubata dal Louvre da Vincenzo Peruggia. Tra i sospettati la polizia interrogò anche Picasso.' },
  { when: 'Novecento', text: 'Dal 1912 al 1948 alle Olimpiadi si davano medaglie anche per pittura, scultura, architettura, musica e letteratura.' },
  { when: 'Novecento', text: 'Nel 1917 Duchamp presentò a una mostra un orinatoio firmato «R. Mutt». Fu rifiutato. L\u2019originale è andato perduto.' },
  { when: 'Novecento', text: 'Monet fu operato di cataratta nel 1923. Prima dell\u2019operazione i suoi colori erano diventati più rossi e torbidi.' },
  { when: 'Novecento', text: 'Il falsario Han van Meegeren vendette un finto Vermeer a Göring. Per dimostrare che era un falso, ne dipinse un altro davanti ai giudici.' },
  { when: 'Novecento', text: 'Picasso non volle che Guernica andasse in Spagna finché non fosse tornata la democrazia. Ci arrivò nel 1981.' },
  { when: 'Novecento', text: 'Yves Klein fece registrare la formula del suo blu nel 1960. Si chiama International Klein Blue.' },
  { when: 'Novecento', text: 'Nel 1961 Piero Manzoni mise in vendita 90 barattoli di «Merda d\u2019artista», 30 grammi l\u2019uno, al prezzo dell\u2019oro a peso.' },
  { when: 'Novecento', text: 'Nel 1961 al MoMA un Matisse, Le Bateau, restò appeso a testa in giù per 47 giorni prima che qualcuno se ne accorgesse.' },
  { when: 'Novecento', text: 'Il logo dei Chupa Chups lo ha disegnato Salvador Dalí, nel 1969.' },
  { when: 'Novecento', text: 'L\u2019Urlo di Munch è stato rubato due volte: nel 1994 una versione, nel 2004 un\u2019altra. Entrambe ritrovate.' },
  { when: 'Novecento', text: 'Nel 1995 Christo e Jeanne-Claude impacchettarono il Reichstag di Berlino con centomila metri quadrati di tessuto.' },
  { when: 'Oggi', text: 'Nel 2017 il Salvator Mundi attribuito a Leonardo è stato venduto per 450 milioni di dollari. Nessun quadro è mai costato di più.' },
  { when: 'Oggi', text: 'Nel 2018 un Banksy si è tagliato a strisce da solo, un attimo dopo essere stato venduto all\u2019asta. Oggi si chiama Love is in the Bin.' },
  { when: 'Oggi', text: 'Nel 2019 Cattelan ha attaccato una banana al muro con il nastro adesivo. Venduta per 120.000 dollari; un altro artista se l\u2019è mangiata.' },
];

// Una curiosità diversa dall'ultima mostrata.
export function nextCurio(lastIndex = -1) {
  let i = Math.floor(Math.random() * CURIOS.length);
  if (i === lastIndex) i = (i + 1) % CURIOS.length;
  return { index: i, ...CURIOS[i] };
}
