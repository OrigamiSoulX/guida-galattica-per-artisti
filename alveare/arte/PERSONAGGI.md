# I personaggi del Bar 3000

Il Bar 3000 è uno **shuttlegrill**: una stazione di sosta sulla rotta, come un autogrill ma nello spazio.
Ci si ferma a fare il pieno, a mangiare qualcosa dal distributore e a farsi dire le cose da chi le sa.
Chi ci lavora o ci vive è sempre lo stesso: questa scheda serve a disegnarlo e a farlo parlare sempre uguale.

I nomi sono proposte: se ne cambia uno, si cambia qui e nei testi (`bisca.js`, `llm.js`, `index.html`).

## Come si tiene coerente un personaggio

1. **Un disegno maestro solo.** Ogni personaggio ha un file di partenza (qui sotto). Pose, tagli e
   ingrandimenti si ricavano da quello, non si ridisegnano da zero.
2. **Tre segni che non cambiano mai**: una sagoma che si riconosce in nero, due o tre colori suoi, un oggetto.
3. **Misure in teste**, sempre confrontate con lo sgabello del banco (alto 1 sgabello = 100 punti nella stanza
   da 768×1376). Così nessuno cresce o si restringe da una scena all'altra.
4. **Una voce**: come apre la frase, come chiama chi ha davanti, cosa non direbbe mai.
5. **Controllo prima di pubblicare**: braccia e mani contate, niente che attraversa un mobile, niente oggetti
   doppi sul tavolo, stessa altezza rispetto allo sgabello.

La tavola con tutti alla stessa scala è `personaggi.jpg`. Ogni personaggio ha la sua **scheda** in `schede/`:
tre viste (fronte, tre quarti, retro), quattro espressioni, la tavolozza e il suo oggetto. Le schede sono dipinte
dallo stesso modello di immagini che ha fatto il barista (Nano Banana 3 su Comfy Cloud), con il barista come
riferimento di stile: quando serve una posa nuova si parte dalla scheda, non da una descrizione a parole.

## Quattro — il barista

- **Chi è**: tiene il banco da quando la stazione aveva un altro nome. Ex contrabbandiere, forse. Conosce tutti.
- **Carattere**: calmo, asciutto, scaltro. Amichevole, ma nessuno alza la voce al suo banco.
- **Voce**: va subito al punto, massimo una battuta secca. Dice da chi ha saputo le cose. Non inventa, e se
  gli chiedi un'idea ti risponde che non è creativo e ti dà un metodo.
- **Segni fissi**: pelle grigio-azzurra, due corna piegate all'indietro, occhi gialli a mezz'asta, gilet di
  pelle, strofinaccio bianco sulla spalla. **Quattro braccia, sempre quattro.**
- **Misure**: alto e magro, circa 7 teste; in piedi 3,3 sgabelli.
- **Nell'app**: risponde dalle fonti (vista dal banco), tiene la cassa delle monete.
- **File**: `schede/quattro.jpg` (scheda), `pov-*.webp` (banco), `sorgenti/posa-*.jpg` e `assets/sprite/barista-*.webp` (stanza), `quattro_braccia.py`.

## Agente Sonar — il delfino

- **Chi è**: ex pattuglia delle rotte, in congedo. Vive nell'ampolla accanto al tavolino e non la lascia mai.
- **Carattere**: saccente e orgoglioso, ma generoso: le curiosità le regala.
- **Voce**: come un verbale. «Risulta che…», «Agli atti: …». Mai una domanda, solo fatti.
- **Segni fissi**: visiera a striscia rossa con la luce che scorre, sorriso largo, cocktail con l'ombrellino.
- **Misure**: 2 teste e mezza fuori dall'acqua; l'ampolla è larga 2,5 sgabelli e la coda ci sta tutta.
- **Nell'app**: una curiosità d'arte a ogni tocco.
- **File**: `schede/agente-sonar.jpg` (scheda), `sorgenti/ampolla.jpg` (lui nella stanza).

## Zio Tris — il losco della bisca

- **Chi è**: tiene il tavolo verde nel retro. Tris come tre carte uguali, e come i suoi occhi.
- **Carattere**: baro onesto. Bara sul prezzo, mai sulle opere. Ti prende in giro, poi ti insegna.
- **Voce**: sussurra. Apre con «Psst», ti chiama «nipote», chiude con «non dire chi te l'ha detto».
- **Segni fissi**: mantello oliva col cappuccio chiuso da un fermaglio d'ottone, pelle verde da rettile, tre occhi
  gialli (quello in mezzo non si chiude mai), denti a sega, ventaglio di carte dal dorso viola sempre in mano.
- **Misure**: 3 teste, seduto; testa grande, spalle strette. Seduto dietro il tavolo arriva a 2 sgabelli e mezzo.
- **Nell'app**: flash card delle opere. Si vince solo sapere: niente soldi, niente azzardo.
- **File**: `schede/zio-tris.jpg` (scheda), `sorgenti/tavolo-tris.jpg` (al suo tavolo), `sorgenti/retro.jpg` (nella stanza).

## Prof. Latta — il robot della linea del tempo

- **Chi è**: ex audioguida di museo. Licenziato perché correggeva i visitatori ad alta voce.
- **Carattere**: pedante, preciso, in fondo tenero. Dichiara le emozioni che simula.
- **Voce**: a rapporti. «Corretto. Elaboro stupore.», «Risultato: 3 su 5.» Niente giri di parole.
- **Segni fissi**: latta grigia pulita con i ribattini, faccia a schermo con occhi gialli tondi e bocca a griglia,
  antenna rossa, cuffie da audioguida, **papillon rosso**, targa d'ottone con il punto di domanda, una cartolina in mano.
  È il fratello grande del robottino delle mance sul banco.
- **Misure**: 3 teste e mezza; in piedi 2,6 sgabelli con l'antenna. Più basso del barista.
- **Nell'app**: linea del tempo. Cinque opere da mettere in ordine; poi le spiega una per una.
- **File**: `schede/prof-latta.jpg` (scheda), `sorgenti/tavolo-latta.jpg` (al suo leggio), `sorgenti/retro.jpg` (nella stanza).

## Briciola — il cane

- **Chi è**: il cugino alieno di Crumb, il cane della serie per bambini. Arrivato inseguendo una pallina, mai ripartito.
- **Carattere**: iperattivo, affettuoso, educato finché non vede qualcosa che rotola. O corre o dorme, niente in mezzo.
- **Voce**: non parla. Parlano le sopracciglia, le orecchie e la coda.
- **Segni fissi** (gli stessi di Crumb): orecchie alte, maschera scura, sopracciglia chiare, zampe fulve, collare di corda.
  Da alieno: dorso blu notte con le stelle, due antenne e punta della coda che fanno luce. Fuori mette il casco a bolla.
  **Quattro zampe, una coda, due antenne.**
- **Misure**: seduto è alto 1 sgabello e mezzo.
- **Nell'app**: sta nel retro. Lo tocchi e gli lanci la pallina: salta fuori, nuota nello spazio dietro la stazione e torna
  con la pallina in bocca. Dopo due uscite crolla acciambellato. È uno solo: quando è fuori, nella stanza non c'è.
- **File**: `schede/briciola.jpg` (scheda), `sorgenti/cane-*.webp` (seduto, dorme, nuota), `assets/sprite/b-cane*.webp`, `cane.js`.

## Comparse

- **Il tappeto**: un tappeto volante fuori servizio. Dorme sdraiato a terra sotto l'ampolla e il tavolino, arrotolato a cuscino, e russa. Non ha faccia:
  si capisce che dorme da come sta. Prugna e arancio, bordo e nappe d'oro, un sole al centro.
- **Neutrino**, il gatto: dorme sul tappeto. Nessuno l'ha mai visto sveglio.
- **La Guida**: il libro elettronico sul banco, con scritto «Niente panico». È l'aiuto dell'app.
- **Spiccio**, il robottino delle mance: sta sul banco, saluta quando entra una moneta.
- **La Scintilla**: il globo nel retro. Non è un personaggio e non ha idee: fa partire un metodo per trovarle.

Dove mettere personaggi e oggetti, e perché: `COMPOSIZIONE.md`.

## Influenze

Guida galattica per autostoppisti (il tono: asciutto, assurdo, gentile; e le citazioni nella scenografia: 42, balena e
petunie, topi bianchi, asciugamani, «Niente panico»), Futurama (scenografia e dettagli:
neon, tubi, distributori, cartelli), gli autogrill veri (tabellone, pittogrammi, distributore).
Nessun personaggio o marchio è copiato.
