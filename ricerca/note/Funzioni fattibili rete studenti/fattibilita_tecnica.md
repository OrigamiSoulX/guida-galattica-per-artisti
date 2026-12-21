# Fattibilità tecnica delle funzioni di "Guida galattica per artisti" (LLM on-device + rete P2P local-first)

Note di ricerca, stato al 14 dicembre 2026. Le fonti sono indicate accanto a ogni affermazione. Quando un'informazione è più vecchia (2023-2024) è segnata come tale. Il GitHub API non è stato usato: ho letto solo pagine pubbliche. Le stime di sforzo (mesi-persona) **non hanno fonte**: sono mie deduzioni e stanno nelle sezioni "Inferences".

---

## 1. Cosa sa fare un LLM on-device su telefono nel 2026 (Gemma 4 E2B/E4B, runtime, velocità, RAM, qualità per i compiti)

### Takeaway
Gemma 4 E2B gira bene su un telefono di fascia alta via GPU: circa 52 tok/s in generazione e 0,3 s al primo token su S26 Ultra. E4B è circa 2-3 volte più lento (22 tok/s su GPU). Su Raspberry Pi 5 la CPU arriva solo a 8 tok/s (E2B) e 3 tok/s (E4B), quindi **il "nodo" Pi 5 non è adatto a modelli più grandi di E2B**. Testo, immagini e audio sono supportati in modo nativo. Ci sono però limiti concreti: l'audio è di massimo 30 s per input e il function calling di E2B è debole (Tau2 24,5%). I numeri pubblicati sono tutti di Google e misurati su un solo telefono flagship. Per la fascia media non ho trovato benchmark indipendenti.

### Cited Findings
**Benchmark ufficiali LiteRT-LM (Google), Gemma 4**: [LiteRT-LM – Gemma 4](https://developers.google.com/edge/litert-lm/models/gemma-4)
- Dimensione dei file: **Gemma-4-E2B 2,58 GB**, **E4B 3,65 GB**. Licenza Apache-2.0. LiteRT-LM supporta oggi E2B ed E4B; i modelli più grandi sono "coming soon".
- E2B, S26 Ultra: CPU 557 tok/s prefill, **47 tok/s decode**, TTFT 1,8 s, picco RAM 1733 MB; GPU 3808 prefill, **52 decode**, TTFT 0,3 s, 676 MB.
- E2B, iPhone 17 Pro: CPU 25 tok/s decode (607 MB); GPU **56 tok/s** (1450 MB).
- E2B, **Raspberry Pi 5 16GB (CPU)**: 133 tok/s prefill, **8 tok/s decode**, TTFT 7,8 s, 1546 MB.
- E2B, Windows Intel Lunar Lake: GPU 48 tok/s; MacBook Pro M4: GPU 160 tok/s.
- E4B, S26 Ultra: CPU **18 tok/s** (TTFT 5,3 s, 3283 MB); GPU **22 tok/s** (TTFT 0,8 s, 710 MB).
- E4B, iPhone 17 Pro: CPU 10 tok/s; GPU 25 tok/s (3380 MB).
- E4B, **Raspberry Pi 5 16GB: 3 tok/s decode, TTFT 20,5 s**, 3069 MB.
- E4B, MacBook Pro M4 Max: GPU 101 tok/s; Lunar Lake GPU 25 tok/s (7147 MB).
- Multi-Token Prediction (MTP): fino a **2,2x** di velocità in decode su GPU mobile e fino a 1,5x su CPU mobile. Secondo Google non degrada la qualità ("zero quality degradation", dichiarazione del vendor). Su E2B-CPU conviene per riassunti e riscritture, ma può rallentare la generazione libera.
- Il blog di lancio conferma 52 tok/s in decode su GPU Android (OpenCL) per E2B senza MTP: [Google Developers Blog – LiteRT-LM](https://developers.googleblog.com/en/blazing-fast-on-device-genai-with-litert-lm/)

**Model card Gemma 4 E4B (Hugging Face)**: [google/gemma-4-E4B-it](https://huggingface.co/google/gemma-4-E4B-it)
- Contesto **128K token** per i modelli small (12B e superiori: 256K). Report tecnico arXiv 2607.02770, luglio 2026.
- Modalità: testo + immagine + **audio nativo**; il video è trattato come sequenza di frame. **Audio massimo 30 secondi**, video massimo 60 s a 1 fps.
- Immagini: budget di token visivi configurabile (70/140/280/560/1120). I budget alti servono per OCR, parsing di documenti e testo piccolo.
- Lingue: 35+ supportate "out of the box", 140+ in pre-training. **Nessun benchmark specifico per l'italiano.**
- Parametri E4B: 4,5B effettivi, 8B con gli embedding; encoder visivo ~150M, encoder audio ~300M.
- Benchmark E4B / E2B: MMLU-Pro 69,4% / 60,0%; **MMMLU (multilingue) 76,6% / 67,4%**; MMMU-Pro (visione) 52,6% / 44,2%; CoVoST 35,54 / 33,47; FLEURS (WER, più basso è meglio) 0,08 / 0,09; **Tau2 (agentico/tool use) 42,2% / 24,5%**.
- Function calling: "native support for structured tool use". Non è pubblicato nessun BFCL.

**Speech-to-text su telefono (Whisper)**
- whisper.cpp small.en Q5_1: 244 MB, **RTF ~0,4 "su un telefono recente"** (solo inglese, fonte blog secondaria): [jvoltci – Whisper.cpp on-device](https://jvoltci.github.io/mosaic/edge-ai/multimodal/whisper-cpp)
- Whisper-tiny su Motorola Razr 2020 (Adreno 620): RTF ~0,53, quindi più veloce del tempo reale: [HF discussion whisper-tiny](https://huggingface.co/openai/whisper-tiny/discussions/48)
- Un tutorial che punta a RTF < 0,3 su Android di fascia media ha la tabella dei benchmark vuota. Va considerato una promessa, non una misura: [DEV – whisper.cpp + AudioRecord](https://dev.to/software_mvp-factory/wiring-whispercpp-to-androids-audiorecord-api-hjo)
- Esistono build Whisper small/base/medium int8 pronte per Android (ExecuTorch / LiteRT) nel portale Arm: [Arm AI Portal – whisper-small int8](https://developer.arm.com/ai/models/hugging-face/Arm/whisper-small-int8-xnnpack-executorch/whisper-small-int8-pte)
- Qualcomm pubblica Whisper-Small quantizzato per NPU Snapdragon: [qualcomm/Whisper-Small-Quantized](https://huggingface.co/qualcomm/Whisper-Small-Quantized)

**App open source di riferimento per l'LLM locale**
- PocketPal AI: licenza **MIT**. Esegue modelli GGUF (Gemma, Qwen, Phi, Llama) completamente offline su telefono: [GitHub a-ghorbani/pocketpal-ai](https://github.com/a-ghorbani/pocketpal-ai)

### Inferences
- **Riassumere PDF / dispense: FATTIBILE con E2B.** Il prefill su GPU (~3800 tok/s su flagship) consente di elaborare 4-8K token in pochi secondi; 128K di contesto bastano per capitoli interi. Su un telefono medio mi aspetto un prefill 3-5 volte più lento (non verificato), per cui conviene una pipeline map-reduce per capitoli con RAG, non l'intero libro nel prompt.
- **Quiz e flashcard: FATTIBILE.** Sono compiti brevi e strutturati. Conviene un output JSON con validazione e retry, perché E2B ha un punteggio basso su Tau2 (24,5%), indice di scarsa affidabilità nei formati strutturati e agentici.
- **Descrizione e critica di un'opera fotografata: FATTIBILE ma "superficiale" con E2B/E4B.** MMMU-Pro al 44-53% indica una comprensione visiva discreta. Per una critica d'arte competente (stile, periodo, composizione) conviene il modello grande su PC o mini-PC, con E4B come ripiego. L'app deve presentarlo come uno "spunto di discussione", non come un giudizio.
- **Trascrizione delle lezioni: FATTIBILE solo a pezzi.** Gemma accetta al massimo 30 s di audio per input, quindi una lezione di 90 minuti va segmentata (VAD + chunk da 30 s), con un costo di batteria e calore elevato. Whisper small (whisper.cpp o Arm/Qualcomm int8) è probabilmente più maturo per la trascrizione lunga in background, mentre Gemma va riservata a riassumere il testo trascritto. La qualità sull'italiano va misurata in proprio.
- **Qualità dell'italiano:** MMMLU 76,6% (E4B) suggerisce un livello multilingue discreto, ma manca un benchmark italiano. Serve un piccolo set di valutazione interno (ad esempio 50 domande di storia dell'arte e tecniche in italiano).
- **Function calling per le azioni dell'app:** limitarlo a 3-6 tool semplici, con schema JSON vincolato e conferma dell'utente. Su E2B non va usato per flussi agentici a più passi.
- **Raspberry Pi 5:** con E4B a 3 tok/s e TTFT di 20 s non è utilizzabile come "server LLM" per una classe; a 8 tok/s E2B basta per un solo utente. Per Gemma 4 più grandi serve un mini-PC con GPU o iGPU recente (Lunar Lake: E2B 48 tok/s su GPU) oppure un Mac.
- **RAM:** E4B su CPU Android ha un picco di 3,3 GB, il che esclude di fatto i telefoni con 6 GB di RAM o meno. Su quella fascia conviene E2B su GPU (676 MB di picco CPU, ma la memoria GPU non è riportata).

### Gaps
- Nessun benchmark indipendente o di fascia media (es. Snapdragon 7 Gen 3, Dimensity 7300, Pixel 8a/9a) per Gemma 4. Tutti i numeri sono di Google, su S26 Ultra e iPhone 17 Pro.
- Nessun dato sul **consumo di batteria** e sul thermal throttling per sessioni lunghe.
- Non ho verificato i numeri di **Qwen3.5 small**, **MLC-LLM**, **MediaPipe LLM Inference** né quelli di llama.cpp per Gemma 4 (non cercati per il limite di chiamate).
- Nessun dato sulla WER di Whisper in italiano su telefono.
- EmbeddingGemma: velocità e qualità degli embedding in italiano non verificate in questa sessione.

---

## 2. Stack di collaborazione local-first (CRDT, sync engine, messaggistica E2E): maturità, funzioni pronte, licenze

### Takeaway
Nessuno stack fornisce "chat di gruppo + bacheca + calendario + file" pronti e compatibili con AGPL in una sola libreria P2P. La via più rapida verso funzioni di gruppo complete è **Delta Chat con le mini-app webxdc** (calendario, sondaggi, checklist, editor e disegno esistono già, anche se le app citate sono del 2023). In alternativa si può costruire su **Iroh 1.0** (stabile da giugno 2026) più un CRDT (Automerge, Yjs o Loro). In quel caso gruppi, cifratura e permessi vanno costruiti in casa, oppure si attende p2panda, che è ancora pre-1.0. Anytype non va forkato: le app hanno una licenza source-available non OSI.

### Cited Findings
**Iroh**
- Iroh 1.0 è uscito il **15 giugno 2026**, primo rilascio stabile: [iroh.computer/blog/v1](https://iroh.computer/blog/v1); [TechTimes](https://www.techtimes.com/articles/318490/20260616/peer-peer-library-iroh-10-ships-dial-devices-key-not-ip-address.htm)
- Binding ufficiali via FFI: Python, Node.js, **Swift e Kotlin** (per app iOS/Android). Compila anche in WASM per il browser. Relay pubblici di n0 con traffico limitato ("limits can change at any time"); i binari dei relay sono open source. Il 95% dei dati passa direttamente tra i dispositivi; oltre 200 milioni di endpoint creati sui relay pubblici in 30 giorni: [iroh.computer/blog/v1](https://iroh.computer/blog/v1)
- I protocolli (iroh-blobs, iroh-gossip, iroh-docs) sono crate separati con versioni proprie. Nel 2025 il team scriveva che **iroh-docs "is not yet ready for a 1.0"**, mentre iroh-gossip sarebbe rimasto sostanzialmente invariato: [The road to iroh 1.0](https://iroh.computer/blog/the-road-to-iroh-1-0); [roadmap](https://iroh.computer/roadmap)
- Il supporto dei relay pubblici per la serie 0.35 dura fino al 31/12/2026: [iroh v1 blog](https://iroh.computer/blog/v1)

**p2panda**
- È ancora pre-1.0: "APIs are not yet stable, and breaking changes may occur before the v1.0.0 release". La 0.7.0 aggiunge gestione multi-device dei gruppi con revoca e cifratura di gruppo con forward secrecy: [docs.rs p2panda 0.7.0](https://docs.rs/crate/p2panda/0.7.0); [docs.rs p2panda 0.6.0 README](https://docs.rs/crate/p2panda/0.6.0/source/README.md)
- p2panda-encryption offre "decentralised data- and message encryption for groups with post-compromise security and optional forward secrecy"; il layer di integrazione di alto livello (auth + encryption) è ancora in lavorazione: [docs.rs p2panda-encryption 0.5.1](https://docs.rs/crate/p2panda-encryption/0.5.1)
- Finanziamento NLnet per i gruppi (2023-10 → 2025-07): [NLnet P2Panda groups](https://nlnet.nl/project/P2Panda-groups/)

**CRDT**
- Loro 1.0 è del 23/10/2024 (storage 10 volte più veloce in caricamento); pacchetto npm con licenza **MIT**: [loro.dev/blog/v1.0](https://loro.dev/blog/v1.0); [npm loro-crdt](https://npmjs.com/package/loro-crdt)
- Secondo un confronto del 2026 (fonte secondaria, non verificata sul primario), Automerge 3 è uscito nell'autunno 2025 con documenti circa 10 volte più piccoli e un sync protocol tramite automerge-repo; Loro sarebbe il più veloce ma il meno maturo come ecosistema; Yjs resta lo standard de facto negli editor: [youngju.dev – CRDT engines 2026](https://www.youngju.dev/blog/culture/2026-05-15-crdt-local-first-engines-2026-yjs-automerge-loro-replicache-liveblocks-deep-dive.en); [pkgpulse](https://www.pkgpulse.com/guides/yjs-vs-automerge-vs-loro-crdt-libraries-2026)
- I benchmark Yjs vs Loro sono corretti solo disattivando il GC di Yjs, perché Loro e Automerge conservano tutta la storia: [discuss.yjs.dev](https://discuss.yjs.dev/t/yjs-vs-loro-new-crdt-lib/2567/4)

**Willow / Earthstar / Jazz**
- Earthstar è con licenza **LGPL**; la nuova specifica si basa sul data model Willow, su Meadowcap (capability) e sul Willow General Purpose Sync. La specifica è ancora una "proposal" (pagina non datata): [NLnet Earthstar interview](https://nlnet.nl/project/Earthstar/interview.html); [Open Collective Earthstar](https://opencollective.com/earthstar/updates/willow-and-earthstars-sping)
- Implementazione Rust finanziata da NLnet (2023-10 → 2025-09); Willow è stato presentato al FOSDEM 2026: [NLnet WillowSync](https://nlnet.nl/project/WillowSync/); [FOSDEM 2026 Willow](https://fosdem.org/2026/schedule/event/CVGZAV-willow)
- Jazz al FOSDEM 2026, talk "CRDTs, E2EE, permissions": [slide FOSDEM 2026 Jazz](https://fosdem.org/2026/events/attachments/87PQXJ-jazz-crdts-cryptographic-permissions-e2ee/slides/267232/crdts_e2e_35jmlrr.pdf)

**Anytype / any-sync**
- Le app Anytype usano la "Any Source Available License 1.0", **non OSI**; l'uso commerciale è limitato alle reti autorizzate da Any. Il protocollo any-sync è indicato come MIT da fonti secondarie: [blog Anytype – Our Open Philosophy](https://blog.anytype.io/our-open-philosophy/); [isitreallyfoss.com – Anytype](https://isitreallyfoss.com/projects/anytype); [community Anytype](https://community.anytype.io/t/which-license-would-anytype-choose-to-open-source-your-code/8517)

**Holepunch / Keet**
- Il runtime Pear di Holepunch è **Apache-2.0**: [github.com/holepunchto](https://github.com/holepunchto). Secondo una recensione del 2024 il codice dell'app Keet non era pubblico: [FLOSS Weekly 781 / Hackaday](https://hackaday.com/2024/05/01/floss-weekly-episode-781-resistant-to-the-wrath-of-god)

**Delta Chat + webxdc**
- Esiste un'app calendario webxdc per gruppi che importa .ics ("non può sostituire del tutto i calendari nativi ma è una soluzione leggera per i gruppi"), più un'app Draw; nel 2023 il calendario non era stato testato su tutte le piattaforme (fonte del 2023): [webxdc docs](https://webxdc.org/docs/print.html); [AlternativeTo 2023](https://alternativeto.net/news/2023/8/delta-chat-releases-new-update-with-xstore-for-platform-independent-apps-and-serverless-editor-app)
- Lo xstore offre calendari, sondaggi, checklist ed editor serverless, offline-first e cifrati end-to-end (2023): [AlternativeTo 2023](https://alternativeto.net/news/2023/8/delta-chat-releases-new-update-with-xstore-for-platform-independent-apps-and-serverless-editor-app)
- Changelog iOS 2026: v2.35.0 (gennaio 2026) con file calendario disponibili come allegato, voce "About Apps" e lista dei relay chatmail aggiornata; v2.49.0 (aprile 2026) con fix agli aggiornamenti webxdc: [Delta Chat iOS changelog](https://deltachat.github.io/deltachat-ios/CHANGELOG)
- Le app webxdc girano senza modifiche anche su Cheogram (XMPP): [webxdc docs](https://webxdc.org/docs/print.html)
- FOSDEM 2025: "Delta Chat, from e-mail messaging to peer-to-peer realtime networking" (canale realtime P2P per webxdc, basato su Iroh secondo il titolo e l'abstract): [FOSDEM 2025](https://fosdem.org/schedule/event/fosdem-2025-5853-delta-chat-from-e-mail-messaging-to-peer-to-peer-realtime-networking)

### Inferences
- **Chat di gruppo E2E**: costruirla da zero (MLS + P2P + multi-device + revoca) è il pezzo più rischioso. Ci sono due vie realistiche: (a) integrare o rimandare a Delta Chat, con il core chatmail e le webxdc; (b) usare p2panda-encryption e accettare le breaking change pre-1.0.
- **Bacheche e note condivise**: Automerge o Yjs sopra iroh-gossip/iroh-blobs sono fattibili per un team piccolo, perché i CRDT sono maturi. La parte difficile sono **permessi e chiavi di gruppo**, che i CRDT non gestiscono.
- **Calendario condiviso**: il modo più economico è una webxdc. In un'app propria basta un documento CRDT con eventi ed export .ics.
- **File sharing**: iroh-blobs (hash BLAKE3, trasferimenti verificati) è la scelta naturale. Per i libri resta da considerare il problema del copyright (vedi sezione 4).
- **Licenze e AGPL-3.0**: MIT, Apache-2.0 e LGPL sono compatibili in ingresso con AGPL-3.0 (Apache-2.0 è compatibile con (A)GPLv3). Anytype (source-available) **non** è compatibile come base da forkare.

### Gaps
- Licenze verificate solo per Loro (MIT), Pear (Apache-2.0), Earthstar (LGPL) e Anytype. **Da verificare sui repository**: Iroh (atteso MIT/Apache-2.0), Automerge (atteso MIT), Yjs (atteso MIT), Delta Chat core (atteso MPL-2.0), Jazz, DXOS, p2panda (atteso MIT/Apache-2.0). Non le ho confermate in questa sessione.
- Lo stato di DXOS nel 2026 e la versione e la licenza di Jazz non sono emersi dalle ricerche.
- Lo stato attuale di iroh-docs dopo l'uscita di Iroh 1.0 non è confermato.
- MLS (OpenMLS), Matrix, Briar e lo stato di Keet nel 2026 non sono stati approfonditi.

---

## 3. Scoperta dei peer (vicini, LAN, QR, accademia, relay) e limiti in background di iOS/Android

### Takeaway
Su iOS qualsiasi scoperta LAN (Bonjour/mDNS, Multipeer) richiede un permesso esplicito di "rete locale", e **nessuna API di rete funziona quando l'app è sospesa in background**. La sincronizzazione P2P va quindi progettata "quando l'app è aperta", appoggiandosi a un nodo sempre acceso (il Pi o mini-PC dell'accademia, oppure un relay) per fare store-and-forward. Inviti via QR e relay Iroh sono le soluzioni robuste.

### Cited Findings
- La privacy di rete locale di iOS si applica a tutte le API Bonjour (dns_sd, Network framework, NSNetService, Multipeer). Servono `NSLocalNetworkUsageDescription` e `NSBonjourServices` in Info.plist; finché il permesso non è concesso, tutta la comunicazione locale è bloccata; l'MDM non può preconfigurarlo: [Apple TN3179](https://developer.apple.com/documentation/technotes/tn3179-understanding-local-network-privacy.md); [Local Network Privacy FAQ](https://developer.apple.com/forums/thread/663874)
- Su iOS 18 non esiste un'API per sapere se il permesso è stato negato e il comportamento è incoerente: [Apple forum 791300](https://developer.apple.com/forums/thread/791300); [Apple forum 789461](https://developer.apple.com/forums/thread/789461?answerId=898930022)
- Risposta Apple sul forum: "Multipeer Connectivity was never meant to be used in the background"; anche le altre API di rete non funzionano con l'app sospesa. Il thread riporta inoltre che **Multipeer sarebbe deprecato in Xcode 27 beta** (post del forum, non verificato su documentazione ufficiale): [Apple forum 836124](https://developer.apple.com/forums/thread/836124)
- Iroh: le configurazioni local-first possono trovare e connettere dispositivi locali senza internet; esistono trasporti di terze parti iroh-ble-transport e iroh-tor-transport: [iroh v1 blog](https://iroh.computer/blog/v1)
- SSB/Manyverse aveva costruito replica via Bluetooth e "room servers" per superare NAT e scoperta (2024): [Manyverse – My last update](https://www.manyver.se/blog/2024-04-05)

### Inferences
- **QR invite** (chiave pubblica + ticket di gruppo) con **relay Iroh**: è la soluzione da costruire per prima, perché funziona ovunque e richiede poco lavoro.
- **Scoperta in LAN (mDNS)**: è utile in aula o nel laboratorio, ma su iOS fa comparire il prompt di permesso e funziona solo in primo piano.
- **Bluetooth / mesh offline**: da rimandare. È costoso, va gestito per piattaforma e i limiti in background lo rendono inaffidabile.
- **Gruppi a livello di accademia**: serve un nodo sempre acceso (mini-PC dell'accademia o dell'associazione studentesca) che faccia da peer di sincronizzazione, relay e "inbox". Senza questo nodo i messaggi arrivano solo quando entrambi i telefoni sono aperti nello stesso momento.
- Le notifiche push affidabili su iOS richiedono APNs, cioè un server. Va dichiarato apertamente: il "100% senza server" non è realistico per la messaggistica.

### Gaps
- Le regole di Android (Nearby Connections, foreground service per la sincronizzazione, permessi `NEARBY_WIFI_DEVICES`) non sono state verificate in questa sessione.
- Non ho trovato una misura indipendente del tasso di successo del hole punching di Iroh su reti mobili e universitarie (eduroam).

---

## 4. Moderazione e abusi in reti P2P (blocklist, segnalazioni firmate, chiavi admin, revoca); lezioni da Bluesky, Nostr, SSB

### Takeaway
Il modello più maturo e copiabile è quello "stackable" di Bluesky: moderazione di base più labeler sottoscrivibili, con segnalazioni inviate al labeler e strumenti open source (Ozone). Per un'app di studenti si traduce così: ogni gruppo ha chiavi admin, un feed firmato di etichette e blocchi a cui i membri si iscrivono, e la revoca dei membri a livello di crittografia di gruppo. SSB insegna che i log append-only (niente cancellazione) e l'onboarding "su invito" sono problemi seri. Per contenuti di studenti, a volte minorenni o vulnerabili, la mancanza di cancellazione è inaccettabile.

### Cited Findings
- Bluesky: moderazione interna come base, più labeler aggiuntivi a cui gli utenti si iscrivono; fino a 10 labeler, di cui uno fisso di Bluesky; le segnalazioni via `com.atproto.moderation.createReport` si possono inviare a qualsiasi labeler sottoscritto: [Bluesky moderation architecture](https://docs.bsky.app/blog/blueskys-moderation-architecture); [Labels and moderation](https://www.docs.bsky.app/docs/advanced-guides/moderation); [Stackable moderation 2024](https://bsky.social/about/blog/03-12-2024-stackable-moderation)
- Ozone: servizio di labeling open source e self-hostable, con UI Next.js per triage, escalation e azioni: [github.com/bluesky-social/ozone](https://github.com/bluesky-social/ozone/). Nel maggio 2026 ha introdotto un flusso centrato sulle segnalazioni, con code, assegnazioni e log per singola segnalazione: [atproto.com – Report-Based Moderation](https://atproto.com/blog/report-based-moderation)
- SSB: "append-only means you cannot delete an existing message, or change your history": [secure-scuttlebutt docs](https://cdn.jsdelivr.net/npm/secure-scuttlebutt@18.6.0/index.md). La cancellazione è stata chiesta più volte e mai consegnata (post di community): [ctrl.blog comments](https://comment.ctrl.blog/discussion/append-only-social)
- Onboarding SSB descritto come "esistenziale": i nuovi utenti devono essere presentati da qualcuno, con workaround tramite invite code dei pub (talk ICN 2019): [Tschudin ICN 2019](https://conferences2.sigcomm.org/acm-icn/2019/proceedings/slides/tschudin-icn2019-20190925.pdf); [IETF ICNRG 2018](https://datatracker.ietf.org/meeting/interim-2018-icnrg-03/materials/slides-interim-2018-icnrg-03-sessa-secure-scuttlebut-00)
- I log append-only di alcuni sistemi P2P non tollerano partecipanti malevoli (fork del log): [arXiv 2307.08381](https://arxiv.org/pdf/2307.08381)
- Manyverse: il fondatore André Staltz lascia nell'aprile 2024 per un cambio di interessi e per bisogno di reddito stabile dopo 7 anni finanziati a donazioni ("I wouldn't describe this as burnout"), citando Mastodon, Nostr e Bluesky come alternative fiorenti; il progetto passa a Jacob (Powersource) e al nuovo protocollo PPPPP/PZP: [Manyverse – My last update](https://www.manyver.se/blog/2024-04-05); [Open Collective Manyverse updates](https://opencollective.com/manyverse/updates)
- Utenti segnalano che Manyverse era molto pesante in risorse (aneddoto): [chirp.cooleysekula.net](https://chirp.cooleysekula.net/conversation/218213)
- p2panda 0.7 include gestione dei gruppi con **revoca**: [docs.rs p2panda 0.7.0](https://docs.rs/crate/p2panda/0.7.0)

### Inferences
- Design minimo consigliato:
  1. gruppi solo su invito, con un ruolo admin legato a una chiave;
  2. blocco e silenziamento locali immediati;
  3. segnalazioni firmate inviate agli admin del gruppo;
  4. un "feed di moderazione" firmato dagli admin (tombstone ed etichette) che i client applicano;
  5. rotazione della chiave di gruppo alla rimozione di un membro (revoca);
  6. CRDT con tombstone e compattazione, così la cancellazione è reale sul dispositivo. Non usare log append-only immutabili.
- La lezione di SSB e Manyverse riguarda la sostenibilità più che la tecnologia: un progetto P2P tenuto in piedi da 1-2 persone a donazioni si ferma quando quelle persone se ne vanno. Serve un'istituzione di riferimento (accademia o associazione) e una governance esplicita.
- Una moderazione automatica con LLM locale (classificatore on-device) è possibile, ma deve restare un **suggerimento**, non un'azione automatica.

### Gaps
- Nostr NIP-56 (report) e la moderazione dei relay Nostr non sono emersi dalle ricerche e non sono stati verificati.
- Non ho trovato un post-mortem formale di SSB su crescita e moderazione, né sul caso di Beaker Browser (non cercato).
- Non ho approfondito le norme sulla protezione dei minori (DSA/UE, segnalazione di CSAM) applicate ad app P2P: andrebbe fatto un controllo legale.

---

## 5. Progetti open source da forkare o studiare; vincoli di App Store e Play (download di modelli, P2P); stime di sforzo

### Takeaway
Per l'LLM la base più vicina è PocketPal AI (MIT). Per la collaborazione: Delta Chat/webxdc per le funzioni di gruppo e Iroh per il trasporto. Su Google Play un "AI pack" ha un limite di **1,5 GB compressi**, mentre il file Gemma 4 E2B pesa **2,58 GB**: va diviso in più pack o scaricato al primo avvio da un server o mirror proprio (Hugging Face o la rete P2P stessa). Le stime di sforzo qui sotto sono mie, senza fonte.

### Cited Findings
- **Play for On-device AI (beta)**: singolo AI pack fino a **1,5 GB** (dimensione compressa); dimensione cumulativa massima dell'app **4 GB**; modalità install-time, fast-follow e on-demand; targeting per modello di dispositivo e RAM: [developer.android.com – Play for On-device AI](https://developer.android.com/google/play/on-device-ai)
- Un caso reale: un modello Gemma 3 da **584 MB** distribuito tramite Play. Rischio segnalato: l'utente può aprire l'app prima che il modello sia scaricato: [ProAndroidDev](https://proandroiddev.com/shipping-a-584-mb-gemma-model-through-google-play-b4df1825c6b8)
- Limiti generali di Play: download massimo compresso 34 GB; avviso su rete mobile sopra i 200 MB: [Play Console Help](https://support.google.com/googleplay/android-developer/answer/9859372)
- Dimensioni dei modelli: E2B 2,58 GB, E4B 3,65 GB: [LiteRT-LM Gemma 4](https://developers.google.com/edge/litert-lm/models/gemma-4)
- PocketPal AI (MIT, GGUF, offline): [github.com/a-ghorbani/pocketpal-ai](https://github.com/a-ghorbani/pocketpal-ai)
- Esempio di "Willow" (nome omonimo, non il protocollo): uno stack AI local-first in cui il telefono legge la knowledge base del desktop via LAN, senza relay cloud. Utile come idea per il "nodo PC" che serve il RAG ai telefoni: [DEV – Willow local-first AI stack](https://dev.to/sean_campbell_840bd62bf7e/willow-local-first-ai-stack-phone-reads-desktop-kb-over-lan-no-cloud-relay-189c)
- Manyverse in 7 anni ha costruito un database nuovo (5 volte più veloce), replica Bluetooth e room server, con un team minuscolo finanziato da donazioni e NLnet: [Manyverse – My last update](https://www.manyver.se/blog/2024-04-05); [NLnet Manyverse](https://nlnet.nl/project/Manyverse/)

### Inferences
- **Download dei modelli**: la soluzione più semplice e portabile tra iOS e Android è il download al primo avvio, con checksum, ripresa, avviso Wi-Fi e scelta E2B/E4B in base alla RAM. In aggiunta si può prevedere la **condivisione P2P del modello tra studenti** via iroh-blobs, con hash verificato; questo riduce la dipendenza da server, ma va gestito il consenso ai dati mobili. Su iOS non ho verificato vincoli specifici: le On-Demand Resources di Apple hanno limiti propri, da controllare.
- **Stime di sforzo indicative** (mie, per 1-2 sviluppatori esperti, non verificate):
  - chat LLM on-device con E2B: 1-2 mesi-persona;
  - RAG su PDF (parsing, chunking, EmbeddingGemma, sqlite-vec, citazioni): 2-3 mesi-persona;
  - quiz e flashcard con ripetizione spaziata: 1 mese-persona;
  - visione per descrivere opere: 0,5-1 mese-persona;
  - trascrizione delle lezioni: 1-2 mesi-persona;
  - robot Rive con stati emotivi: 1 mese-persona, più il lavoro di un animatore;
  - inviti QR + Iroh + sincronizzazione di una bacheca CRDT tra 2-30 persone: 3-4 mesi-persona;
  - chat di gruppo E2E propria con revoca e multi-device: 6+ mesi-persona, ad alto rischio;
  - integrazione o bridge con Delta Chat/webxdc al posto della chat propria: 1-2 mesi-persona;
  - moderazione minima (blocchi, segnalazioni, feed admin): 1-2 mesi-persona;
  - nodo mini-PC (server LLM e peer di sincronizzazione): 2 mesi-persona.

### Gaps
- Le policy di App Review di Apple su download di modelli grandi e su app P2P non sono state verificate in questa sessione.
- Non ho trovato dati pubblici su team piccoli che abbiano rilasciato app P2P con LLM locale, con tempi documentati.
- Non ho verificato licenza e stato di Jan, AnythingLLM, AFFiNE, Logseq e Google AI Edge Gallery (la ricerca non ha restituito risultati utili su quest'ultima).

---

## 6. Matrice di fattibilità e funzioni da evitare o rimandare

### Takeaway
Conviene partire con le funzioni AI personali offline (riassunti, quiz, flashcard, RAG, robot Rive) e una collaborazione semplice (inviti QR, bacheca e calendario condivisi su CRDT o webxdc, file via blob). Vanno rimandate la chat E2E proprietaria, la mesh Bluetooth, il social feed aperto stile SSB e la critica d'arte "autorevole".

### Cited Findings
- Le fonti di ogni riga sono nelle sezioni 1-5. Le principali: [LiteRT-LM Gemma 4](https://developers.google.com/edge/litert-lm/models/gemma-4), [Gemma 4 E4B card](https://huggingface.co/google/gemma-4-E4B-it), [Iroh 1.0](https://iroh.computer/blog/v1), [p2panda](https://docs.rs/crate/p2panda/0.7.0), [webxdc](https://webxdc.org/docs/print.html), [Apple TN3179](https://developer.apple.com/documentation/technotes/tn3179-understanding-local-network-privacy.md), [Bluesky moderation](https://docs.bsky.app/blog/blueskys-moderation-architecture), [Play on-device AI](https://developer.android.com/google/play/on-device-ai)

### Inferences

**Matrice di fattibilità.** Difficoltà: B = bassa, M = media, A = alta. I tempi su telefono sono quelli di Google su flagship; sulla fascia media aspettarsi valori inferiori.

| Funzione | Difficoltà | Base esistente | Offline? | Server? | Prestazioni note | Rischi |
|---|---|---|---|---|---|---|
| Chat tutor LLM (italiano) | B-M | LiteRT-LM, llama.cpp, PocketPal (MIT) | Sì | No | E2B: 47-52 tok/s, E4B: 18-22 tok/s (S26 Ultra) | Qualità dell'italiano non misurata; RAM di E4B 3,3 GB su CPU |
| Riassunto PDF / dispense | M | LiteRT-LM + RAG SQLite | Sì | No | Prefill su GPU ~3800 tok/s (E2B) | Parsing dei PDF scansionati (OCR); allucinazioni |
| RAG su libri e appunti | M | EmbeddingGemma + sqlite-vec | Sì | No | n.d. | Copyright se i libri vengono condivisi; spazio disco |
| Quiz e flashcard | B | prompt + JSON + SRS (es. algoritmo FSRS) | Sì | No | Output brevi | JSON non valido con E2B: serve validazione |
| Descrizione e critica di un'opera (foto) | M | Gemma 4 vision (budget token 280-1120) | Sì | No (opz. nodo PC) | MMMU-Pro 44-53% | Giudizi superficiali o errati: presentarli come spunti |
| Trascrizione delle lezioni | M-A | whisper.cpp / Arm int8; Gemma audio (max 30 s) | Sì | No | Whisper small.en RTF ~0,4 su telefono recente | Batteria e calore; WER italiana ignota; consenso dei docenti |
| Azioni dell'app via function calling | M | tool use nativo Gemma 4 | Sì | No | Tau2: E2B 24,5%, E4B 42,2% | Errori di invocazione: richiedere conferma |
| Robot empatico Rive | B-M | Rive runtime + stato emotivo dall'LLM | Sì | No | n.d. | Antropomorfizzazione; tono "terapeutico" da evitare |
| Nodo PC / mini-PC LLM | M | LiteRT-LM / llama.cpp; Iroh | Sì (LAN) | Sì (proprio) | Pi 5: E2B 8 tok/s, E4B 3 tok/s; Lunar Lake GPU E2B 48 | Pi 5 troppo lento per una classe |
| Inviti QR + rete studenti | M | Iroh 1.0 (Swift/Kotlin) | Parziale | Relay (n0 o proprio) | 95% del traffico diretto | Limiti di rate dei relay pubblici |
| Bacheca / moodboard condivisa | M | Automerge, Yjs, Loro + iroh-gossip/blobs | Sì (sync differito) | Opz. nodo sempre acceso | n.d. | Permessi e chiavi di gruppo da costruire |
| Calendario di gruppo | B-M | webxdc calendar (2023) o CRDT + .ics | Sì | Opz. | n.d. | Maturità dell'app webxdc non verificata |
| Condivisione file / immagini | M | iroh-blobs | Sì (LAN) | Opz. | n.d. | Contenuti illeciti o con copyright |
| Chat di gruppo E2E | A | Delta Chat/chatmail, p2panda-encryption (pre-1.0), MLS | Parziale | Sì (relay o push) | n.d. | Multi-device, revoca, push su iOS |
| Scoperta di peer vicini (LAN) | M | mDNS / Bonjour, Iroh locale | Sì | No | n.d. | Permesso iOS; solo in primo piano |
| Moderazione (blocchi, report, feed admin) | M | modello Bluesky/Ozone; revoca p2panda | Sì | Opz. | n.d. | Responsabilità legale; tutela dei minori |

**Da evitare o rimandare:**
1. **Chat E2E di gruppo proprietaria** (MLS fatto in casa): alta complessità e rischio di sicurezza. Meglio integrare o affiancare Delta Chat o attendere p2panda 1.0.
2. **Mesh Bluetooth / sincronizzazione in background su iOS**: Apple non la supporta in background e Multipeer sarebbe in deprecazione (dato da verificare).
3. **Social feed aperto e pubblico stile SSB/Nostr**: richiede moderazione pubblica, crea un problema di cancellazione e porta il rischio di sostenibilità visto con Manyverse. Restare su gruppi chiusi su invito.
4. **Log append-only immutabili**: impossibile cancellare contenuti, il che contrasta con privacy e GDPR.
5. **Gemma 4 grandi su Raspberry Pi 5**: E4B arriva già solo a 3 tok/s.
6. **Trascrizione continua di lezioni intere solo con Gemma audio**: il limite è 30 s per input. Usare Whisper o una segmentazione.
7. **Condivisione P2P di libri e PDF interi tra studenti**: rischio di copyright. Condividere solo appunti propri ed embedding o estratti.
8. **Fork di Anytype**: licenza non OSI, incompatibile con AGPL.
9. **Critica d'arte "autorevole" del modello piccolo**: va presentata come spunto, con l'opzione di affidarla al nodo PC.

### Gaps
- Tutti i numeri di prestazione su telefono vengono da Google e da un singolo flagship: serve un benchmark interno su 2-3 telefoni di fascia media che gli studenti usano davvero.
- Le stime di sforzo non hanno fonte e sono indicative.
