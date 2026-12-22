# Officina

Come è stata fatta la scena, in ordine. Gli script lavorano su cartelle di appoggio (`gen/`, `masch/`) che non stanno
nel repository: prima di rilanciarli vanno ricreate da `../sorgenti/` e vanno adattati i percorsi in cima ai file.

1. **Immagini intere** (`../sorgenti/banco.jpg`, `retro.jpg`): i due lati, dipinti da un modello di immagini (Nano Banana 3
   su Comfy Cloud) con la stessa richiesta di stile, uno come riferimento dell'altro.
2. **Stanze vuote** (`banco-vuoto`, `retro-vuoto`) e **arredate** (`-arredato`): stesse inquadrature senza personaggi e mobili,
   poi con le citazioni sui muri. Così lo sfondo si cambia senza toccare i personaggi.
3. `griglia.py`, `scacchi.py`: trovano il reticolo del pavimento e lo ridisegnano esatto.
4. `sam.py` e `taglia*.py`: ritagliano ogni personaggio e oggetto (SAM). La differenza tra stanza piena e vuota aiuta a pulire i bordi.
5. `esporta5.py`: salva i livelli in `assets/sprite/`, scrive `scena.css` (posizione e profondità) e le zone da toccare.
6. `composizione.py`: misura la disposizione (vedi `../COMPOSIZIONE.md`). `nuota.py` rifà solo i due fotogrammi del cane che nuota.

`piani.py` e `vuoto.py` servono solo per la sagoma esterna della stanza e per i primi tentativi di pulizia (LaMa).
