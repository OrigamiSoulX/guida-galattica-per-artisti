# Direzione artistica del Bar 3000

Scritta il 22 dicembre 2026 seguendo il metodo della restituzione estetica: idea, emozione, cinque riferimenti,
scheda di stile, prototipo povero. La tavola con colori, carattere e prototipi è un artefatto di design a parte.

## In una riga

**Tutto è un oggetto del bar.** Niente finestre, niente moduli: quello che l'app deve dirti te lo dà una cosa del
bar, e la maneggi con le dita.

- **Idea:** un bar di sosta nello spazio dove studiare arte è una faccenda da banco: chiedi, peschi, firmi, incassi.
- **Emozione:** complicità. Sei cliente fisso di un posto poco raccomandabile, dove ti vogliono bene.
- **Forma nota e scarto:** la forma nota è il bar con le sue carte (scontrino, menù, biglietto, gettone, timbro).
  Lo scarto è uno solo: è nello spazio, e serve conoscenza.

## Il difetto da cui si parte

Bandi, diario, esercizi, distributore e crit sono nati come schede che salgono dal basso, con campi e pulsanti:
un'app normale dentro la scenografia di un gioco. Funzionano, ma non sono il Bar 3000. Vanno rifatti uno alla
volta come oggetti. La prima cosa da togliere è proprio la scheda.

## Scheda di stile

| | |
|---|---|
| Materiale | Carta termica e cartoncino, su legno scuro e metallo rivettato. La carta è l'interfaccia, il resto è la stanza. |
| Carattere | Space Mono (licenza OFL, in `assets/fonts/`). È il carattere di una cassa: scontrini, menù, biglietti, targhette. |
| Colori | Indaco notte `#171430` (lo spazio fuori, il buio attorno). Carta `#EFE6D0` (tutto quello che si legge). Ambra `#FFB347` (la lampada: quello che puoi toccare). Magenta e ciano dei neon restano nella scenografia. |
| Luce d'ambiente | Penombra indaco. Quando prendi un oggetto, la sala quasi si spegne. |
| Luce d'accento | Un cono ambra sull'oggetto che hai in mano. Se lo spengo non resta niente da guardare: è giusto così. |
| Scintillio | Il neon che sfarfalla, il bordo delle monete, la spia della cassa. Mai più di tre lampi al secondo. |
| Suono | Il «cling» della cassa e la carta che si strappa. |
| Gesto | Tirare verso di te: le cose del bar vengono a te. |

Regola: se si aggiunge un elemento, se ne toglie uno.

## Cinque riferimenti, una cosa sola da ognuno

1. **Papers, Please** (Lucas Pope, 2013). I documenti si trascinano sul banco e si timbrano. Prendo il timbro: una
   decisione è un gesto, con un rumore definitivo.
2. **The Room** (Fireproof Games, 2012). Nessun comando finto sullo schermo: si tocca la cosa, e la cosa ha un peso.
3. **Inscryption** (Daniel Mullins Games, 2021). Una partita a carte a un tavolo, davanti a una figura in ombra.
   Prendo la luce: buio attorno, un cono solo sul tavolo.
4. **Coffee Talk** (Toge Productions, 2020). Prendo il ritmo: servire è il modo di ascoltare.
5. **Il tabellone a palette** di stazioni e aeroporti. Prendo le righe che frullano, per le scadenze dei bandi.

Dove rischiamo di somigliare troppo. Il braccio in ombra della bisca è vicino a Inscryption: noi teniamo il colore
pieno, niente orrore, e le carte sono opere d'arte. Il barista alieno è vicino a Coffee Talk e a VA-11 Hall-A: noi
abbiamo una sala che gira, e si serve conoscenza, non da bere.

## Ogni funzione, un oggetto e un verbo

| Funzione | Oggetto | Cosa fai con le dita | Stato |
|---|---|---|---|
| Cronologia | Lo scontrino della cassa | Lo tiri fuori, tocchi una riga per rifare la domanda, lo strappi per buttarlo | fatto |
| Punti | Il menù appeso alla bacheca | Davanti si incassa, dietro si prende: lo giri | fatto |
| Flash card | La carta sul tavolo di Zio Tris | La prendi in mano, la ingrandisci con due dita, la passi via | fatto |
| Esercizio a tempo | La tazza | Tieni premuto per riempirla: più caffè, più minuti. Il tempo è il caffè che cala | da fare |
| Diario | Il foglio del calendario | Strappi il giorno, ci scrivi, attacchi la foto con lo scotch | da fare |
| Bandi | Il biglietto d'imbarco | Lo compili, e i rischi non si spuntano: si timbrano. Il tabellone frulla | da fare |
| Monete | Il distributore | Infili la moneta nella fessura, il prodotto cade nel vano | da fare |
| Crit | La parete dei lavori | Rispondi attaccando tre foglietti accanto al lavoro | da fare |
| Impostazioni | Il quadro comandi | Leve e interruttori veri, che si spostano | da fare |

## L'alternativa

**Tutto sul banco.** Sei seduto al banco e gli oggetti stanno davanti a te; la sala resta sullo sfondo. Sul
telefono le cose sono più grandi e si fa prima. Si perde la sala che gira, che finora è la cosa più riconoscibile.

## I personaggi in 3D

Decisione del 22 dicembre 2026, dopo una prova con Zio Tris: i cinque personaggi sono modelli 3D dentro la sala dipinta.
Vengono dai nostri disegni (davanti, fianco, schiena) passati a un generatore immagine-3D (Tripo H3.5 a più viste).
Il generatore perde tre cose, che l'app rimette: il contorno a inchiostro (una copia nera più gonfia), la testa grande
(ingrandita sul collo) e il contrasto. Si guardano da più in basso della sala, come erano disegnati.
Come si rifanno: `arte/officina/LEGGIMI.md`.

## La sala a cubo e gli oggetti in 3D

Decisione del 22 dicembre 2026: si vede solo il lato che si guarda, e girando il cubo compare l'altro. Prima la sala era lunga il
doppio e di lato, sul telefono, diventava minuscola. Nello stesso giorno sono diventati modelli anche gli oggetti.
Quelli irregolari (gatto, Briciola che dorme, cassa, valigie, Guida, petunie) vengono dal generatore, partendo dai nostri disegni.
Quelli geometrici (sgabelli, tavoli, tazza, robottino, cartelli, globo) sono costruiti a mano in `giro/oggetti.py`, con le ombre a
bande piatte dei disegni. Tutti sono messi a registro sul disegno che sostituiscono (`giro/accorda.cjs`).

## Dove cercare materiali liberi

Verificare sempre la licenza sulla pagina del singolo pacchetto prima di usarlo.

- **Kenney** (kenney.nl): tutto CC0, anche interfacce, suoni e pezzi 3D a pochi poligoni.
- **Quaternius** (quaternius.com): modelli 3D CC0, in GLB.
- **OpenGameArt** (opengameart.org): licenze miste, da controllare una per una.
- **Poly Pizza** (poly.pizza): quasi tutto CC-BY, quindi va citato l'autore.
- **itch.io**: cercare con l'etichetta CC0 e rileggere la licenza sulla pagina.

Per ora nel Bar 3000 non c'è nessun materiale preso da fuori: disegni e modello vengono dai nostri personaggi.

## Fonti

- Papers, Please, il banco e il timbro: https://www.gamedeveloper.com/design/designing-the-bleak-genius-of-i-papers-please-i-
- The Room, i comandi a tocco: https://www.pocketgamer.com/the-room/behind-the-touchscreen-the-room/ e https://www.gamedeveloper.com/game-platforms/designing-better-controls-for-the-touchscreen-experience
- Interfacce dentro il mondo del gioco: https://gamedeveloper.com/design/diegesis-and-designing-for-immersion
- Coffee Talk: https://hardcoregaming101.net/coffee-talk/
- Licenze dei materiali liberi: https://kenney.nl/support e https://app.cinevva.com/guides/game-asset-licenses.html
- Metodo (le nove lenti, i tre livelli di luce di Richard Kelly, la familiarità con uno scarto): skill «restituzione estetica».
