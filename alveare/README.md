# Alveare

Un bar di notte, visto dall'alto, dove il barista risponde alle tue domande. Risponde dalle **tue fonti** e da quelle che
gli altri hanno **condiviso nell'alveare**, e dice sempre da dove l'ha saputo. Prototipo, non ancora per utenti veri.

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
- **Il bar è l'interfaccia:** un bar di alieni, senza pulsanti né scritte. Se resti fermo si accendono i contorni di ciò che si può toccare: libreria (archivio), bacheca (cronologia), pannello dei comandi (impostazioni), insegna al neon (alveare), registratore di cassa (scarica l'archivio), il barista (ci si siede al banco) e il delfino (curiosità sull'arte, scritte e controllate a mano in `curios.js`).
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

Amministrazione, con `Authorization: Bearer <ADMIN_TOKEN>`: `GET /api/admin/pending`, `POST /api/admin/approve`, `/reject`, `/remove` con `{"id": "…"}`.

## Prove

Partono da sole a ogni modifica su GitHub (`.github/workflows/prove.yml`).

```bash
node --test test/unit.mjs   # ricerca, stile, catena
node test/e2e.mjs           # app intera nel browser, due persone e un nodo (serve Playwright)
```

## Cosa non è stato provato

- Il modello sul telefono (WebGPU) non è mai stato acceso su un telefono vero.
- Con un modello vero sul PC (qui è stato usato un modello finto per le prove).
- La ricerca su Wikipedia dal nodo: dall'ambiente di sviluppo Wikipedia ha risposto "troppe richieste".

## Limiti da sapere

- **Nessun sistema è inviolabile.** Qui la superficie d'attacco è piccola: nessuna dipendenza nel nodo, contenuti mostrati sempre come testo, regole CSP, firme, limiti di dimensione e di frequenza. Non c'è ancora stata una revisione di sicurezza esterna.
- Chi gestisce un nodo per un gruppo è responsabile dei dati che contiene (GDPR).
- Chi è stato membro conserva ciò che ha già sincronizzato: il ritiro vale per i dispositivi che collaborano.
- Un contributo falso ma scritto bene non viene riconosciuto da nessun controllo automatico: serve la revisione di una persona.
- Il nodo ordina i blocchi da solo: non è una blockchain pubblica e non usa token.
- Le immagini della scena «cinema» (cartella `assets`) sono generate con Comfy Cloud (Nano Banana 2.1).
- I difetti del disegno (braccia in più del barista, coda del delfino che usciva dalla vasca) sono corretti senza rigenerare nulla: gli script sono in `arte/`.

## File

`index.html`, `styles.css`, `app.js` interfaccia · `cinema.js` e `assets/` scena illustrata · `search.js` ricerca · `llm.js` risposte ·
`style.js` stile di scrittura · `chain.js` firme e catena · `hive.js` sincronizzazione · `web.js` ricerca web ·
`node/server.mjs` nodo · `vendor/web-llm.js` libreria WebLLM (Apache-2.0).
