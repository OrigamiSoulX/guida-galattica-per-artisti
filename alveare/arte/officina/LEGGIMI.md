# Officina

Gli attrezzi con cui sono stati fatti i livelli della scena, tenuti qui per sapere **come** è stato fatto ogni pezzo.
Lavorano su cartelle di lavoro (`spr/`, `su/`, `masch/`, `det/`, `modelli/`) che non stanno nel repository perché
pesano molto: prima di rilanciarli vanno ricreate e i percorsi in cima ai file vanno adattati.

Tutto gira in locale e senza servizi a pagamento: Python (Pillow, NumPy, SciPy, PyTorch per LaMa e Real-ESRGAN) e
Node con Playwright per trasformare i disegni SVG in immagini.

| File | A cosa serve |
| --- | --- |
| `componi.py`, `vuoto.py` | tolgono personaggi e oggetti dalla stanza dipinta (LaMa) e ricostruiscono il pavimento |
| `ingrandisci_box.py` | raddoppia la risoluzione dei ritagli (Real-ESRGAN) |
| `piani.py` | separa la stanza in piani: cielo, stanza, banco |
| `retro.py` | costruisce il retro del bar: stessa stanza specchiata, muri e pavimento rifatti |
| `dettagli.mjs`, `retro.mjs`, `cose.mjs` | disegni vettoriali (ampolla, insegna, tavoli, Zio Tris, Prof. Latta, frecce…) in coordinate della stanza |
| `pittura.py` | dà ai disegni vettoriali la mano dipinta: linea che trema, pennellate, volume, luce calda e ombra viola |
| `esporta2.py` | ritaglia tutti i livelli, li salva in `assets/sprite/` e scrive `scena.css` (posizione e profondità) |
