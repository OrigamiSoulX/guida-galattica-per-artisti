# Officina

Come è stata fatta la scena, in ordine. Gli script lavorano su cartelle di appoggio (`gen/`, `masch/`) che non stanno
nel repository: prima di rilanciarli vanno ricreate da `../sorgenti/` e vanno adattati i percorsi in cima ai file.

1. **Immagini intere** (`../sorgenti/banco.jpg`, `retro.jpg`): i due lati, dipinti da un modello di immagini (Nano Banana 3
   su Comfy Cloud) con la stessa richiesta di stile, uno come riferimento dell'altro.
2. **Stanze vuote** (`banco-vuoto`, `retro-vuoto`) e **arredate** (`-arredato`): stesse inquadrature senza personaggi e mobili,
   poi con le citazioni sui muri. Così lo sfondo si cambia senza toccare i personaggi.
3. `scacchi.py`: ridisegna il pavimento su un reticolo esatto.
4. `sam.py` e `taglia*.py`: ritagliano ogni personaggio e oggetto (SAM). La differenza tra stanza piena e vuota aiuta a pulire i bordi.
5. `esporta5.py`: salvava i livelli della stanza di prima; resta perché `nuota.py` ne usa un pezzo per rifare i due fotogrammi del cane che nuota.

## La sala che gira (`giro/`)

Questa parte si rilancia così com'è, da questa cartella, con Python (numpy, scipy, pillow, opencv) e Node:

```
python giro/stazione.py   # ritaglia i pezzi, scrive assets/sprite/ e mondo.js
python giro/tocchi.py     # calcola le sagome da toccare, scrive scena.css
```

- **Disegni di partenza** (`giro/*.webp`): banco e retro completati ai lati (`a`, `b`), gli stessi senza mobili (`Na`, `Nb`), il bancone intero,
  il foglio degli sgabelli, le figure intere del barista, di Tris e di Latta (`intere`), e due stanze vuote (`Npista`, `Nterrazza`) da cui vengono
  i tratti nuovi dei muri lunghi. `nave` e `ogg` (navetta, pompa, telescopio…) per ora non si usano: restano per un'altra idea. Dipinti con Nano Banana 3 partendo dalle stanze di prima.
- **Chi si volta** (`schiene-a`, `schiene-b`, `schiena-barista`): i fogli con gli stessi personaggi di fianco e di schiena, su fondo magenta. `stazione.py` li ritaglia, li porta all'altezza del disegno di fronte e li appoggia nello stesso punto a terra; in `mondo.js` ogni pezzo che si volta ha `viste`: quattro lati, un quarto di giro alla volta (`sp` = lo stesso disegno specchiato). `voltato.py` porta il barista di schiena sulle misure e sui colori di quello di fronte (testa, maniche, pantaloni).
- `sagome.py`: le maschere dei mobili (SAM), già pronte in `giro/m/`. `sprite-prima/` e `scena-prima.css`: personaggi e oggetti ritagliati prima, con la loro posizione.
- `monta.py`: gli attrezzi. Muri raddrizzati alla stessa altezza, scacchiera ridisegnata esatta, mobili divisi in facce, ombre a terra.

`piani.py` e `vuoto.py` servono solo per la sagoma esterna della stanza e per i primi tentativi di pulizia (LaMa).

## I personaggi in 3D

1. Viste dritte di ogni personaggio (`giro/viste-dritte.webp`: barista e delfino) → Tripo H3.5 a più viste → un `.glb`.
2. `node giro/modello.mjs entrata.glb ../../assets/figure nome facce`: alleggerisce e scrive `nome.json` (forma) e `nome.webp` (colori). Servono `@gltf-transform/core`, `extensions`, `functions`, `meshoptimizer`, `sharp`.
3. `python giro/vetro.py`: i due strati dell'ampolla vuota, davanti e dietro al delfino.
4. `node giro/figure.cjs && TRE=1 python giro/tocchi.py`: le sagome da toccare con le figure 3D (`scena3d.css`).

Misure, tinta, testa e gesti di ognuno stanno in cima a `figure3d.js`. Se si cambiano, rifare il punto 4.

Gli oggetti: `python giro/oggetti.py` costruisce quelli geometrici; quelli generati passano da `modello.mjs` come i personaggi.
`node giro/accorda.cjs foglio.png nome1,nome2` trova misura, verso e appoggio che somigliano di più al disegno, e fa un foglio di
confronto: i numeri vanno copiati in `OGGETTI`. Con le forme rotonde il verso trovato non conta, e i cartelli vanno guardati a occhio.
