# Officina

Gli attrezzi con cui sono stati fatti i livelli della scena, tenuti qui per sapere **come** è stato fatto ogni pezzo.
Lavorano su cartelle di lavoro (`spr/`, `su/`, `masch/`, `det/`, `modelli/`) che non stanno nel repository perché
pesano molto: prima di rilanciarli vanno ricreate e i percorsi in cima ai file vanno adattati.

Le immagini di partenza (in `../sorgenti/` e `../schede/`) vengono da un modello di immagini su Comfy Cloud, con la scena del banco e il barista come riferimento di stile. Tutto il resto gira in locale: Python (Pillow, NumPy, SciPy, PyTorch per LaMa e Real-ESRGAN) e
Node con Playwright per trasformare i disegni SVG in immagini.

| File | A cosa serve |
| --- | --- |
| `componi.py`, `vuoto.py` | tolgono personaggi e oggetti dalla stanza dipinta (LaMa) e ricostruiscono il pavimento |
| `ingrandisci_box.py` | raddoppia la risoluzione dei ritagli (Real-ESRGAN) |
| `piani.py` | separa la stanza in piani: cielo, stanza, banco |
| `retro.py` | costruisce il retro del bar: stessa stanza specchiata, muri e pavimento rifatti |
| `dettagli.mjs`, `retro.mjs`, `cose.mjs` | disegni vettoriali (ampolla, insegna, tavoli, Zio Tris, Prof. Latta, frecce…) in coordinate della stanza |
| `pittura.py` | dà ai disegni vettoriali la mano dipinta: linea che trema, pennellate, volume, luce calda e ombra viola |
| `sam.py`, `taglia2a.py`, `taglia2b.py`, `taglia3.py` | ritagliano personaggi e oggetti dalle immagini dipinte (SAM), aiutandosi con la differenza tra la stanza piena e la stanza vuota |
| `esporta3.py` | ritaglia tutti i livelli, li salva in `assets/sprite/`, scrive `scena.css` (posizione e profondità) e le zone da toccare |
