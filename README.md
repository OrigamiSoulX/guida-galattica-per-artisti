# Guida galattica per artisti

Un assistente open source per chi studia e fa arte: risponde dalle tue fonti e da quelle che la comunità
condivide, dice sempre da dove l'ha saputo, e gira sul tuo telefono e sul tuo computer.

Il progetto è in fase di prototipo. Non è ancora pronto per utenti veri.

## Cosa c'è qui

| Cartella | Contenuto |
|---|---|
| [`alveare/`](alveare/) | Il prototipo: il Bar 3000, uno shuttlegrill illustrato dove il barista risponde alle domande, con flash card, linea del tempo, monete e un metodo per trovare idee. App per il telefono più nodo per il PC di casa. Si avvia con `node alveare/node/server.mjs`; i dettagli sono nel suo README. |
| [`ricerca/rapporti/`](ricerca/rapporti/) | I tre rapporti di ricerca: analisi di mercato, funzioni fattibili per la rete tra studenti, e come costruire Alveare. |
| [`ricerca/note/`](ricerca/note/) | Le note con le fonti dietro ogni rapporto. |

## In breve

- **Privato:** fonti, domande e stile di scrittura restano sul dispositivo. Esce solo ciò che scegli di condividere.
- **Memoria ad alveare:** i contributi condivisi sono firmati e registrati in una catena che ogni dispositivo copia e verifica. Nella catena ci sono solo impronte: un contributo ritirato si cancella davvero.
- **Modello locale:** il modello grande gira sul PC di casa, uno piccolo può girare sul telefono, e senza modello l'app mostra le frasi delle fonti.
- **Barista:** va al punto, impara il tuo registro, e dichiara di essere un'intelligenza artificiale.

## Stato e limiti

Cosa è stato provato e cosa no è scritto nel [README del prototipo](alveare/README.md).
Le immagini della scena in `alveare/assets` e le schede dei personaggi in `alveare/arte/schede` sono generate con un modello di immagini (Nano Banana su Comfy Cloud); ritagli e livelli sono fatti in locale.
Le 51 opere delle flash card sono in pubblico dominio e vengono da Wikimedia Commons (elenco e dati in `alveare/opere.js`).
La libreria `alveare/vendor/web-llm.js` è di terzi, con licenza Apache-2.0.
Anche `alveare/vendor/tre.js` (three.js, licenza MIT) e il carattere Space Mono in `alveare/assets/fonts` (licenza OFL) sono di terzi.
Il modello 3D in `alveare/assets/modelli` è generato dai disegni dei personaggi con Tripo, su Comfy Cloud.
La licenza del progetto non è ancora stata scelta: finché non c'è un file `LICENSE`, il codice non è riutilizzabile da altri.
