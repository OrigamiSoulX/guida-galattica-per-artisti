# Come si dispongono personaggi e oggetti

La stanza è un piccolo palcoscenico guardato dall'alto, quasi sempre su un telefono tenuto dritto. Queste sono le regole
usate per decidere dove va ogni cosa. Quelle con il segno ✔ sono controllate da sole da `test/unit.mjs`.

## Le regole

1. **Un protagonista per lato.** Davanti il barista, nel retro Zio Tris: vicino a un terzo dell'immagine, con la luce
   addosso. Gli altri personaggi sono più bassi o più di lato.
2. **Triangolo.** I tre punti che attirano l'occhio formano un triangolo, mai una fila.
   Banco: barista, delfino, gatto sul tappeto. Retro: Zio Tris, Prof. Latta, cane.
3. **Isole.** Ogni gruppo poggia su qualcosa che lo tiene insieme (un tappeto, un tavolo, una luce). Tra un'isola e l'altra
   resta almeno una piastrella libera. ✔ L'ampolla, il tavolino e il gatto stanno tutti sul tappeto.
4. **Sagome pulite.** Facce, mani e code non si coprono mai. Un oggetto davanti può coprire al massimo un decimo di un
   personaggio. ✔ Meglio coprire con decisione che sfiorarsi: due bordi che si toccano appena sembrano un errore.
5. **Basso davanti, alto dietro.** Quello che sta vicino a chi guarda è basso (tappeto, gatto, cane, globo).
6. **Peso.** Il baricentro degli oggetti sta tra 0,42 e 0,58 della larghezza: se un lato è pieno di mobili, dall'altro va
   qualcosa di grande e chiaro.
7. **Percorso dell'occhio.** Banco: insegna → barista → Guida → delfino → freccia. Retro: lampada → Tris → Latta → cane → freccia.
   La freccia per girare la stanza è sempre l'ultima tappa.
8. **Vuoto.** Un pezzo di pavimento resta libero apposta: fa respirare e fa risaltare il resto.
9. **Telefono.** Tutto quello che si tocca sta tra il 3,6% e il 96,4% della larghezza ed è grande almeno 44 punti. ✔
10. **A terra.** Ogni cosa ha un'ombra di contatto. Chi va e viene (il cane) se la porta dietro; chi sta sul tappeto fa ombra
    sul tappeto. Oggetti che poggiano uno sull'altro hanno quasi la stessa profondità, così non scivolano quando la
    stanza si muove. ✔

## Cosa è cambiato con queste regole

| | prima | dopo |
|---|---|---|
| ampolla del delfino coperta | 20% | 7% |
| tavolino coperto | 23% | 0% |
| banco, angolo davanti a sinistra | quasi vuoto (13%) | tappeto con delfino, tavolino e gatto (circa 75%) |
| retro, fascia davanti | vuota (0–4%) | globo e cane (circa un terzo del centro) |
| baricentro del banco (0,5 = centro) | 0,59 | 0,57 |

I numeri vengono da `officina/composizione.py`, che misura chi copre chi, dove cade il peso e quanto pavimento resta libero.

## Per aggiungere qualcosa

Prima si decide a quale isola appartiene, poi il punto a terra, poi la misura (in sgabelli, vedi `PERSONAGGI.md`).
Si rilancia `officina/composizione.py`: se copre una faccia o tocca il bordo del telefono, si sposta.
