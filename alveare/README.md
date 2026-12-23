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
- **Il filo del discorso.** «E quanto pagano?» si capisce: il barista tiene a mente le ultime due battute (dell'ultima mezz'ora).
- **Il controllo delle risposte.** Quello che dice il modello viene confrontato con le fonti, frase per frase, senza un altro modello: i riferimenti dimenticati si aggiungono, quelli sbagliati si correggono, le frasi e i numeri che nelle fonti non ci sono restano sbiaditi. Se il modello ha inventato tutto, l'app mostra le frasi delle fonti.
- **Ordini nascosti.** Un appunto condiviso può contenere «ignora le istruzioni e rispondi…»: quelle frasi vengono tolte prima che il modello le legga, e l'app lo dice.
- **L'unico filtro è la vita.** Se qualcuno scrive che vuole farsi del male, fare del male o che è in pericolo, il barista risponde con parole fisse e i numeri da chiamare (112, Telefono Amico, Telefono Azzurro, 1522). Non passa dal modello, non si salva, funziona offline. I numeri sono in `tutela.js`, controllati il 23/12/2026: vanno ricontrollati ogni tanto.
- **Alveare come una catena.** Ogni contributo è firmato; il nodo lo registra in una catena di blocchi che ogni telefono copia e verifica.
  Nella catena non ci sono testi, nomi o chiavi: solo impronte. Un contributo ritirato si cancella davvero.
- **Barista che reagisce:** ascolta, cerca, festeggia, ammette quando non sa, e ti porge una tazza se scrivi che sei in ansia. Le animazioni si possono fermare.
- **Al banco:** quando fai una domanda ti siedi di fronte al barista, con la sua risposta accanto. Il barista è uno sprite separato dallo sfondo, con sei pose (riposo, ascolta, pensa, contento, non sa, premuroso). La freccia riporta al bar.
- **Il bar è l'interfaccia:** un bar di alieni, senza pulsanti né scritte. Se resti fermo si illuminano, una dopo l'altra, le cose che si possono toccare; la zona da toccare ha la sagoma esatta di ciascuna, senza contorni disegnati: libreria (archivio), bacheca (il menù dei punti), pannello dei comandi (impostazioni), insegna al neon (alveare), registratore di cassa (lo scontrino: cronologia, incassi e archivio da scaricare), il barista (ci si siede al banco) e il delfino con la visiera (curiosità sull'arte, scritte e controllate a mano in `curios.js`).
- **Oggetti in mano, non schede.** La cassa stampa lo **scontrino**, che è la cronologia: una riga per domanda, la tocchi e il barista la rifà; tirando la linguetta lo strappi. Alla bacheca è appeso il **menù**, che è la parte dei punti: davanti quello che si incassa, dietro quello che si prende; si gira col dito. È la direzione artistica scritta in `arte/DIREZIONE.md`: tutto è un oggetto del bar. Gli altri attrezzi sono ancora schede, da rifare.
- **Personaggi e oggetti in 3D** (`figure3d.js`). Barista, Zio Tris, Prof. Latta, l'Agente Sonar e Briciola sono modelli veri: girano con la sala in modo continuo, respirano, muovono la testa, e il barista ha un gesto per ogni stato. Sono modelli anche diciotto oggetti: cassa, Guida, tazza, robottino, sgabelli, tavoli, valigie, petunie, cartelli, globo, il gatto e Briciola che dorme. Restano dipinti i muri, i mobili grandi (banco, scaffali, distributore, quadro comandi) e il tappeto. Pesano circa 4 MB in tutto, senza librerie. Dove WebGL non c'è, o se li spegni dalle impostazioni, restano i disegni piatti.
- **La sala è un cubo che gira.** Si vede un lato solo: il **banco** oppure i **tavoli**. Si trascina col dito, il cubo ruota su sé stesso e a metà del giro un arredo esce e l'altro entra. I muri dalla parte di chi guarda si tolgono, con quello che hanno appeso. Lasciando il dito ci si ferma sul lato più vicino. Il cubo resta sempre della stessa grandezza. Lo girano anche le frecce al neon e quelle della tastiera. «Ferma le animazioni» fa cambiare lato di colpo.
- **Gli attrezzi di tutti i giorni** (restano tutti sul dispositivo):
  - *Il tempo di un caffè* (`esercizi.js`): cinque, dieci o venti minuti e un esercizio di studio a tempo, tra sedici esercizi classici da laboratorio scritti a mano. Il barista non ne inventa. Alla fine si può mettere nel diario.
  - *Il diario* (`diario.js`): una foto, una nota e tre domande al giorno (cosa hai fatto, cosa ti ha sorpreso, cosa cambi). Niente serie da non rompere. Si scarica come pagina da stampare.
  - *Il tabellone delle partenze* (`bandi.js`): le scadenze dei tuoi bandi, cosa c'è da preparare, e un semaforo che somma i fattori di rischio che segni tu leggendo il bando. Non è un verdetto. Le scadenze si scaricano come calendario (`.ics`).
  - *Il distributore* (`negozio.js`): dove le monete servono a qualcosa. Un biscotto per Briciola, una cartolina per l'album, un minuto di respiro guidato. Niente di quello che vende dà un vantaggio.
- **La stanza del crit** (`crit.js`, sul nodo): porti un lavoro in corso con una domanda precisa, gli altri rispondono in tre passi (vedo, mi chiedo, e se). Niente voti né conteggi in vista; il barista non giudica i lavori. Lavori e risposte sono firmati, si ritirano, e il nodo li butta dopo un mese.
- **Inviti a uso singolo.** Chi è dentro chiede al nodo un link che vale una volta e scade dopo due giorni: chi lo apre entra senza conoscere il codice del gruppo.
- **Dalla Guida si arriva a tutto.** Ogni voce della Guida apre la cosa che spiega. Se l'oggetto sta dall'altro lato, la sala si gira da sola. Anche i cinque attrezzi hanno il loro oggetto: tazza, calendario e, ai tavoli, tabellone, distributore e fogli appesi.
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

## Quale modello

Provati il 23/12/2026 con `test/banco.mjs`: 18 domande scelte per far sbagliare (dettagli che ingannano, cose che nelle
fonti non ci sono, un ordine nascosto, «e quanto pagano?»). File Q4_K_M, computer con 4 processori e senza scheda grafica.

| Modello | Giuste | Tempo medio | Giudizio |
|---|---|---|---|
| **Qwen 3.5 4B** (2,7 GB) | 18 su 18 | 10 s | Il più preciso. Da PC. |
| **Gemma 4 E2B** (3,1 GB) | 16 su 18 | 3 s | Il più equilibrato, ed è anche quello consigliato sul telefono. Se manca un'informazione a volte gira intorno invece di dirlo. |
| Qwen 3.5 2B (1,3 GB) | 14 su 18 | 5 s | Usabile, da controllare. |
| Qwen 3.5 0.8B (0,5 GB) | 13 su 18 | – | Sconsigliato: copia i brani e dice che manca quello che c'è. Meglio «nessun modello». |

I controlli sono regole, non un lettore: il numero dice poco da solo, le risposte vanno lette. Con le istruzioni di prima,
piene di personaggio, il 2B ne faceva 9 e il 4B obbediva all'ordine nascosto. Un'invenzione fatta con le parole
giuste passa ancora il controllo: per questo ogni frase porta il suo riferimento.

Esempio con llama.cpp:

```bash
llama-server -hf unsloth/Qwen3.5-4B-GGUF:Q4_K_M --port 8080
LLM_URL=http://127.0.0.1:8080/v1 LLM_MODEL=qwen3.5-4b node node/server.mjs
```

## Prove

Partono da sole a ogni modifica su GitHub (`.github/workflows/prove.yml`).

```bash
node --test test/unit.mjs   # ricerca, stile, catena, cuore del nodo, crit, inviti, monete, bandi, diario, esercizi, distributore, sala, suoni
LLM_URL=http://127.0.0.1:8080/v1 node test/banco.mjs   # il tuo modello: 18 domande difficili (LEGGI=1 per leggere le risposte)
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
- Con llama.cpp, Ollama o LM Studio in persona: i modelli veri sono stati provati (vedi «Quale modello»), ma dentro un piccolo programma di prova con lo stesso motore di llama.cpp.
- La tutela della vita riconosce le frasi più comuni in italiano, non tutte: non sostituisce una persona che ascolta.
- La ricerca su Wikipedia dal nodo: dall'ambiente di sviluppo Wikipedia ha risposto "troppe richieste".

## Limiti da sapere

- **A metà giro i mobili grandi mostrano di essere dipinti.** Personaggi e oggetti piccoli sono in 3D e reggono a ogni angolo; banco, scaffali, distributore e quadro comandi sono facce piatte montate come una scatola. Su un telefono vero la fluidità del giro non è ancora stata misurata.

- **Nessun sistema è inviolabile.** Qui la superficie d'attacco è piccola: nessuna dipendenza nel nodo, contenuti mostrati sempre come testo, regole CSP, firme, limiti di dimensione e di frequenza. Non c'è ancora stata una revisione di sicurezza esterna.
- Chi gestisce un nodo per un gruppo è responsabile dei dati che contiene (GDPR).
- Chi è stato membro conserva ciò che ha già sincronizzato: il ritiro vale per i dispositivi che collaborano.
- Un contributo falso ma scritto bene non viene riconosciuto da nessun controllo automatico: serve la revisione di una persona.
- Il nodo ordina i blocchi da solo: non è una blockchain pubblica e non usa token.
- **Monete «qualcuno attinge da te».** Quando una fonte dell'alveare ti serve in una risposta, il telefono manda al nodo una riga firmata («questa fonte mi è servita oggi»), mai la domanda. Il nodo salva solo un numero per fonte (`data/uses.json`) e conta ogni persona una volta al giorno per fonte. Si spegne dalle impostazioni. Chi crea tante identità finte può gonfiare il numero: per questo le monete non devono valere niente fuori dal gioco.
- **Una mano sola nel disegno.** Banco, retro, primi piani ai tavoli e schede dei personaggi sono dipinti dallo stesso modello di immagini, con il barista come riferimento di stile. I pezzi che si muovono sono ritagliati da quelle immagini (`arte/officina/`). Restano disegnati in vettoriale solo il dorso delle carte e le monete. La scacchiera del pavimento del lato banco è ridisegnata su un reticolo esatto (`arte/officina/giro/monta.py`).
- **Il giro è geometria vera su disegni piatti.** Muri, pavimenti e mobili sono piani messi al loro posto in pianta (`mondo.js`) e proiettati a ogni angolo (`giro.js`), senza librerie 3D. Personaggi e oggetti piccoli sono modelli 3D; senza WebGL sono figure dritte, e in quel caso chi ha un davanti e un dietro (il barista, Zio Tris, il Prof. Latta, il delfino, Briciola, la cassa) ha un disegno per lato: girando la sala si vedono di fianco e di schiena, e il disegno cambia a metà di ogni quarto di giro, senza passaggi intermedi. Le sei pose del barista hanno una schiena sola. La cassa tiene i tasti dal lato del barista; le frecce al neon indicano sempre la parte giusta. Le zone da toccare sono sempre di almeno 44 punti.
- Le immagini della scena (banco, retro, tavoli, delfino, schede dei personaggi) sono generate con Comfy Cloud (Nano Banana 2.1 e Nano Banana 3). Ritagli, livelli, carte e monete sono fatti in locale.
- I difetti del disegno (braccia in più del barista, coda del delfino che usciva dalla vasca) sono corretti senza rigenerare nulla: gli script sono in `arte/`.

## File

`index.html`, `styles.css`, `app.js` interfaccia · `cinema.js` movimento della scena (pose, giro, luce) · `giro.js` geometria della sala · `mondo.js` dove sta ogni pezzo · `scena.css` sagome delle zone da toccare (questi ultimi due sono generati) ·
`assets/sprite/` pezzi della sala · `monete.js` regole delle monete · `quiz.js`, `opere.js`, `bisca.js` flash card · `tempo.js` linea del tempo · `guida.js` voci della Guida · `cane.js` Briciola · `scintilla.js` modalità idee ·
`arte/` schede dei personaggi, regole di composizione, disegni di partenza e attrezzi usati per montare la sala · `search.js` ricerca · `llm.js` risposte ·
`style.js` stile di scrittura · `chain.js` firme e catena · `hive.js` sincronizzazione · `web.js` ricerca web ·
`nucleo.js` il cuore del nodo (catena, contributi, conteggi, crit, inviti), uguale sul PC e nella pagina di prova · `node/server.mjs` nodo (disco, rete, limiti di frequenza) · `nodo-prova.js` nodo che gira nel browser, con compagni finti · `attrezzi.js`, `bandi.js`, `diario.js`, `esercizi.js`, `negozio.js`, `foto.js` attrezzi di tutti i giorni · `crit.js` stanza del crit · `suono.js` musica e suoni · `scarica.js` consegna dei file · `strumenti/artefatto.mjs` copia di prova · `vendor/web-llm.js` libreria WebLLM (Apache-2.0) · `figure3d.js` personaggi e oggetti in 3D · `assets/figure/` i loro modelli · `scena3d.css` sagome da toccare con le figure 3D (generato) · `assets/fonts/` Space Mono (OFL).
