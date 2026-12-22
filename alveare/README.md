# Bar 3000 (rete Alveare)

Il Bar 3000 è uno **shuttlegrill**: una stazione di sosta nello spazio, come un autogrill ma per navette. Dietro il banco
c'è un barista alieno che risponde alle tue domande dalle **tue fonti** e da quelle che gli altri hanno **condiviso
nell'alveare**, e dice sempre da dove l'ha saputo. Prototipo, non ancora per utenti veri.

## Cosa fa oggi

- **Risposte con riferimenti.** Ogni frase porta il numero della fonte; toccandolo si apre il brano.
- **Tre posti dove cerca:** le tue fonti (libri sulla libreria), l'alveare (bottiglie dietro il banco), il web (spento finché non lo accendi).
- **Tre modi di rispondere:**
  - *PC di casa*: un modello grande che gira sul tuo computer (llama.cpp, Ollama, LM Studio). È il modo consigliato.
  - *Sul telefono*: un modello piccolo nel browser (WebGPU), anche offline. Funziona su Android con Chrome; su iPhone il browser non regge i modelli.
  - *Nessun modello*: mostra le frasi delle fonti che rispondono alla domanda. Funziona ovunque.
- **Niente giri di parole.** Il barista va al punto e impara registro e parole da come scrivi (si può spegnere). Lo stile resta sul telefono.
- **Alveare come una catena.** Ogni contributo è firmato; il nodo lo registra in una catena di blocchi che ogni telefono copia e verifica.
  Nella catena non ci sono testi, nomi o chiavi: solo impronte. Un contributo ritirato si cancella davvero.
- **Barista che reagisce:** ascolta, cerca, festeggia, ammette quando non sa, e ti porge una tazza se scrivi che sei in ansia. Le animazioni si possono fermare.
- **Al banco:** quando fai una domanda ti siedi di fronte al barista, con la sua risposta accanto. Il barista è uno sprite separato dallo sfondo, con sei pose (riposo, ascolta, pensa, contento, non sa, premuroso). La freccia riporta al bar.
- **Il bar è l'interfaccia:** un bar di alieni, senza pulsanti né scritte. Se resti fermo si illuminano, una dopo l'altra, le cose che si possono toccare; la zona da toccare ha la sagoma esatta di ciascuna, senza contorni disegnati: libreria (archivio), bacheca (il menù dei punti), pannello dei comandi (impostazioni), insegna al neon (alveare), registratore di cassa (lo scontrino: cronologia, incassi e archivio da scaricare), il barista (ci si siede al banco) e il delfino con la visiera (curiosità sull'arte, scritte e controllate a mano in `curios.js`).
- **Oggetti in mano, non schede.** La cassa stampa lo **scontrino**, che è la cronologia: una riga per domanda, la tocchi e il barista la rifà; tirando la linguetta lo strappi. Alla bacheca è appeso il **menù**, che è la parte dei punti: davanti quello che si incassa, dietro quello che si prende; si gira col dito. È la direzione artistica scritta in `arte/DIREZIONE.md`: tutto è un oggetto del bar. Gli altri attrezzi sono ancora schede, da rifare.
- **Personaggi in 3D** (`figure3d.js`). Barista, Zio Tris, Prof. Latta, l'Agente Sonar e Briciola sono modelli veri: girano con la sala in modo continuo, respirano, muovono la testa, e il barista ha un gesto per ogni stato (ascolta, pensa, annuisce, scuote la testa). La sala attorno resta quella dipinta. Pesano 1,7 MB in tutto, senza librerie. Dove WebGL non c'è, o se li spegni dalle impostazioni, restano i disegni piatti.
- **Girando, ognuno si volta.** Dal banco vedi il barista in faccia e Zio Tris di schiena; dai tavoli il contrario. Di lato li vedi di profilo.
- **La sala gira a 360 gradi.** Il bar è una sala sola: il **banco** da una parte, i **tavoli** di fronte. Si trascina col dito e l'altra parte viene fuori girando; i muri dalla parte di chi guarda si tolgono, con quello che hanno appeso, così si vede sempre dentro. Lasciando il dito ci si ferma su una di quattro viste: dal banco, dai tavoli e le due di lato, dove si vede tutto insieme e tutto si tocca. Girano la sala anche le frecce al neon e le frecce della tastiera. «Ferma le animazioni» fa cambiare vista di colpo, senza movimento.
- **Gli attrezzi di tutti i giorni** (restano tutti sul dispositivo):
  - *Il tempo di un caffè* (`esercizi.js`): cinque, dieci o venti minuti e un esercizio di studio a tempo, tra sedici esercizi classici da laboratorio scritti a mano. Il barista non ne inventa. Alla fine si può mettere nel diario.
  - *Il diario* (`diario.js`): una foto, una nota e tre domande al giorno (cosa hai fatto, cosa ti ha sorpreso, cosa cambi). Niente serie da non rompere. Si scarica come pagina da stampare.
  - *Il tabellone delle partenze* (`bandi.js`): le scadenze dei tuoi bandi, cosa c'è da preparare, e un semaforo che somma i fattori di rischio che segni tu leggendo il bando. Non è un verdetto. Le scadenze si scaricano come calendario (`.ics`).
  - *Il distributore* (`negozio.js`): dove le monete servono a qualcosa. Un biscotto per Briciola, una cartolina per l'album, un minuto di respiro guidato. Niente di quello che vende dà un vantaggio.
- **La stanza del crit** (`crit.js`, sul nodo): porti un lavoro in corso con una domanda precisa, gli altri rispondono in tre passi (vedo, mi chiedo, e se). Niente voti né conteggi in vista; il barista non giudica i lavori. Lavori e risposte sono firmati, si ritirano, e il nodo li butta dopo un mese.
- **Inviti a uso singolo.** Chi è dentro chiede al nodo un link che vale una volta e scade dopo due giorni: chi lo apre entra senza conoscere il codice del gruppo.
- **Dalla Guida si arriva a tutto.** Ogni voce della Guida apre la cosa che spiega. Per ora è l'unica strada verso i cinque attrezzi nuovi, che nella sala non hanno ancora il loro oggetto.
- **Musica e suoni** (`suono.js`). Nessun file audio: i suoni li costruisce il dispositivo. Lo sfondo rifà i fischi e i cori delle onde radio dello spazio rese udibili dalla NASA; il ritmo lo tengono rumori del bar (bicchieri, carte, monete, bolle), sull'idea della Infinite Drum Machine di Google. Parte al primo tocco e si spegne dalle impostazioni.
- **La bisca di Zio Tris.** Flash card di 51 opere famose (immagini in pubblico dominio, dati controllati su Wikidata): guardi l'opera e dici chi l'ha fatta o come si chiama, a volte movimento, museo o secolo. Il tavolo si gioca con le dita: la carta sta stesa di sbieco sul tavolo, un tocco e la prendi in mano, con due dita la ingrandisci; quando rispondi, il braccio di Zio Tris esce dall'ombra e la gira, e ti dice titolo, autore, anno, movimento, museo e cosa guardare. Strisciandola la passi via, oppure tocchi il mazzo. Le carte sbagliate tornano presto, quelle che sai sempre più di rado. Non si gioca a soldi.
- **La linea del tempo del Prof. Latta.** Cinque opere da mettere in fila, dalla più antica alla più recente, e si conferma col pulsante rosso del robot (`tempo.js`). Allena a riconoscere un'epoca a occhio. Le opere di una mano distano sempre almeno 12 anni, così un «circa» non rende falsa la risposta. Dopo, ogni opera si tocca e il robot la spiega.
- **Briciola, il cane.** Sta vicino ai tavoli: toccalo e gli lanci la pallina. Esce a nuotare nello spazio dietro la stazione, torna, e quando è stanco dorme (`cane.js`). Con le animazioni ferme resta nella stanza.
- **La Guida.** Il libro elettronico sul banco («Niente panico») spiega a cosa serve ogni oggetto del bar (`guida.js`).
- **Citazioni.** La scenografia omaggia la *Guida galattica per autostoppisti*: il 42 in bacheca, la balena e il vaso di petunie fuori dall'oblò, i topi bianchi, gli asciugamani, l'avviso per la strada che passa attraverso il pianeta, la Terra «cancellata» sul tabellone. Sono disegni originali.
- **Il globo delle idee.** Il barista dichiara che **non è creativo** (rimescola quello che conosce) e non consegna idee: sceglie un metodo (binomio fantastico, vincolo, SCAMPER, rovesciamento, sei cappelli…), fa le domande una alla volta e alla fine ti restituisce le tue parole. Non passa dal modello e funziona offline. Parte anche scrivendo «mi serve un'idea».
- **Monete.** Si guadagnano facendo cose: una ogni quarto d'ora al bar, domande, curiosità, opere riconosciute, opere messe al posto giusto nel tempo, un metodo creativo finito, una conoscenza caricata o condivisa, e ogni volta che **qualcuno attinge da una tua fonte condivisa**. Ci sono tetti al giorno e le stesse cose non pagano due volte (`monete.js`). Non si comprano, non valgono soldi, restano sul dispositivo. Si spendono solo al distributore.
- **Personaggi con nome e carattere:** Quattro (il barista), l'Agente Sonar (il delfino), Zio Tris, il Prof. Latta. Scheda e tavola delle proporzioni in `arte/PERSONAGGI.md`.
- **Se qualcosa si rompe**, l'app lo dice a schermo; niente viene spedito fuori dal telefono.

## Provarlo

Serve Node.js 20 o più recente. Nessuna dipendenza da installare.

```bash
cd alveare
node node/server.mjs
```

Poi apri `http://localhost:8787` sul computer.

### Dal telefono (consigliato: Tailscale)

Il nodo ascolta solo sul computer. Per usarlo dal telefono in modo sicuro e con `https` (serve per firmare i contributi e per il modello sul telefono):

1. installa Tailscale sul computer e sul telefono, con lo stesso account;
2. sul computer: `tailscale serve 8787`;
3. apri sul telefono l'indirizzo `https://…ts.net` che Tailscale mostra.

Non aprire mai la porta del nodo su internet.

### Opzioni del nodo

| Variabile | A cosa serve |
|---|---|
| `HIVE_KEY` | Codice invito: senza, chi raggiunge il nodo legge e scrive. Impostalo sempre. |
| `LLM_URL`, `LLM_MODEL` | Modello sul PC, API in stile OpenAI. Esempio: `LLM_URL=http://127.0.0.1:8080/v1` |
| `SEARXNG_URL` | Ricerca web tramite il tuo SearXNG. Senza, usa Wikipedia. |
| `ADMIN_TOKEN` + `REVIEW=1` | I contributi aspettano l'approvazione di un amministratore. |
| `ALLOW_ORIGIN` | Permette a un'app ospitata altrove di usare questo nodo. |
| `PORT`, `HOST`, `DATA_DIR` | Porta (8787), interfaccia (127.0.0.1), cartella dei dati. |

Amministrazione, con `Authorization: Bearer <ADMIN_TOKEN>`: `GET /api/admin/pending`, `POST /api/admin/approve`, `/reject`, `/remove` con `{"id": "…"}`. Per la stanza del crit: `GET /api/admin/crit` (i lavori segnalati) e `POST /api/admin/crit-remove`.

## Prove

Partono da sole a ogni modifica su GitHub (`.github/workflows/prove.yml`).

```bash
node --test test/unit.mjs   # ricerca, stile, catena, cuore del nodo, crit, inviti, monete, bandi, diario, esercizi, distributore, sala, suoni
node test/e2e.mjs           # app intera nel browser, due persone e un nodo (serve Playwright)
```

## Cosa non è stato provato

- Lo scontrino e il menù sono provati nel browser, non su un telefono vero: lo strappo e il giro vanno sentiti col dito.
- I personaggi 3D sono stati visti in un browser senza scheda grafica: su un telefono vero va controllato che la sala giri fluida.
- **I suoni non li ha ascoltati nessuno.** Sono stati misurati (non tacciono, non saturano, e sui telefoni la parte udibile c'è), ma se sono belli lo decide un orecchio.
- I gesti a due dita della bisca sono provati con dita finte, non su un telefono vero.
- La stanza del crit e gli inviti sono provati con due persone finte e un nodo, non con un gruppo vero.
- La pagina di prova (`strumenti/artefatto.mjs`) è stata aperta in una cornice chiusa simile a quella che la ospita, non dentro Claude.

- Il modello sul telefono (WebGPU) non è mai stato acceso su un telefono vero.
- Con un modello vero sul PC (qui è stato usato un modello finto per le prove).
- La ricerca su Wikipedia dal nodo: dall'ambiente di sviluppo Wikipedia ha risposto "troppe richieste".

## Limiti da sapere

- **A metà giro, su un telefono, la sala si vede male.** È lunga il doppio di quanto è larga: di lato deve rimpicciolirsi per starci tutta, i muri davanti spariscono e i pezzi piatti mostrano di essere piatti. È un limite del metodo (disegni piatti montati come un teatrino). I personaggi ora sono in 3D e reggono a ogni angolo; per il resto serve una sala più raccolta, che è il prossimo passo.

- **Nessun sistema è inviolabile.** Qui la superficie d'attacco è piccola: nessuna dipendenza nel nodo, contenuti mostrati sempre come testo, regole CSP, firme, limiti di dimensione e di frequenza. Non c'è ancora stata una revisione di sicurezza esterna.
- Chi gestisce un nodo per un gruppo è responsabile dei dati che contiene (GDPR).
- Chi è stato membro conserva ciò che ha già sincronizzato: il ritiro vale per i dispositivi che collaborano.
- Un contributo falso ma scritto bene non viene riconosciuto da nessun controllo automatico: serve la revisione di una persona.
- Il nodo ordina i blocchi da solo: non è una blockchain pubblica e non usa token.
- **Monete «qualcuno attinge da te».** Quando una fonte dell'alveare ti serve in una risposta, il telefono manda al nodo una riga firmata («questa fonte mi è servita oggi»), mai la domanda. Il nodo salva solo un numero per fonte (`data/uses.json`) e conta ogni persona una volta al giorno per fonte. Si spegne dalle impostazioni. Chi crea tante identità finte può gonfiare il numero: per questo le monete non devono valere niente fuori dal gioco.
- **Una mano sola nel disegno.** Banco, retro, primi piani ai tavoli e schede dei personaggi sono dipinti dallo stesso modello di immagini, con il barista come riferimento di stile. I pezzi che si muovono sono ritagliati da quelle immagini (`arte/officina/`). Restano disegnati in vettoriale solo il dorso delle carte e le monete. La scacchiera del pavimento del lato banco è ridisegnata su un reticolo esatto (`arte/officina/giro/monta.py`).
- **Il giro è geometria vera su disegni piatti.** Muri, pavimenti e mobili sono piani messi al loro posto in pianta (`mondo.js`) e proiettati a ogni angolo (`giro.js`), senza librerie 3D. Personaggi e oggetti piccoli sono figure dritte. Chi ha un davanti e un dietro (il barista, Zio Tris, il Prof. Latta, il delfino, Briciola, la cassa) ha un disegno per lato: girando la sala si vedono di fianco e di schiena, e il disegno cambia a metà di ogni quarto di giro, senza passaggi intermedi. Le sei pose del barista hanno una schiena sola. La cassa tiene i tasti dal lato del barista; le frecce al neon indicano sempre la parte giusta. Di lato, su un telefono, gli oggetti sono piccoli: le zone da toccare scendono fino a circa 26 punti, contro i 44 delle due viste principali.
- Le immagini della scena (banco, retro, tavoli, delfino, schede dei personaggi) sono generate con Comfy Cloud (Nano Banana 2.1 e Nano Banana 3). Ritagli, livelli, carte e monete sono fatti in locale.
- I difetti del disegno (braccia in più del barista, coda del delfino che usciva dalla vasca) sono corretti senza rigenerare nulla: gli script sono in `arte/`.

## File

`index.html`, `styles.css`, `app.js` interfaccia · `cinema.js` movimento della scena (pose, giro, luce) · `giro.js` geometria della sala · `mondo.js` dove sta ogni pezzo · `scena.css` sagome delle zone da toccare (questi ultimi due sono generati) ·
`assets/sprite/` pezzi della sala · `monete.js` regole delle monete · `quiz.js`, `opere.js`, `bisca.js` flash card · `tempo.js` linea del tempo · `guida.js` voci della Guida · `cane.js` Briciola · `scintilla.js` modalità idee ·
`arte/` schede dei personaggi, regole di composizione, disegni di partenza e attrezzi usati per montare la sala · `search.js` ricerca · `llm.js` risposte ·
`style.js` stile di scrittura · `chain.js` firme e catena · `hive.js` sincronizzazione · `web.js` ricerca web ·
`nucleo.js` il cuore del nodo (catena, contributi, conteggi, crit, inviti), uguale sul PC e nella pagina di prova · `node/server.mjs` nodo (disco, rete, limiti di frequenza) · `nodo-prova.js` nodo che gira nel browser, con compagni finti · `attrezzi.js`, `bandi.js`, `diario.js`, `esercizi.js`, `negozio.js`, `foto.js` attrezzi di tutti i giorni · `crit.js` stanza del crit · `suono.js` musica e suoni · `scarica.js` consegna dei file · `strumenti/artefatto.mjs` copia di prova · `vendor/web-llm.js` libreria WebLLM (Apache-2.0) · `figure3d.js` personaggi in 3D · `assets/figure/` i loro modelli · `scena3d.css` sagome da toccare con le figure 3D (generato) · `assets/fonts/` Space Mono (OFL).
