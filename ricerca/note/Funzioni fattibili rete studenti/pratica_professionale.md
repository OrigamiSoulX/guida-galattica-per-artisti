# Pratica professionale: funzioni per passare dallo studio alla professione (studenti ABA e giovani artisti in Italia)

Research date: 14 December 2026. Budget-limited pass (about 17 search/fetch calls). Items marked "OLDER" date from before 2024. Unless a URL is given, a statement is an inference, not a finding.

## 1. Where Italian art students find bandi, open calls, prizes and residencies, and whether the sources can be aggregated

### Takeaway
The information is scattered across magazine columns (Artribune "Lavorare nell'arte", Exibart-hosted PDFs), institutional sites (MUR/AFAM, MiC Creatività Contemporanea, GAI), and EU or international portals (Culture Moves Europe, On the Move, TransArtists). Artribune has a working RSS 2.0 feed but no reuse licence. I found no public API for TransArtists, ResArtis or Exibart. The legally safest design is a "link + metadata + personal deadline" model: store the title, deadline, URL and user notes, and never copy full texts. A community-curated, CC-licensed shared list over P2P would sit on top of that.

### Cited Findings
**Italian press and aggregators**
- Artribune publishes a recurring column, "Lavorare nell'arte", that rounds up bandi, open calls, residencies, jobs and prizes (for example under-30/35/40 calls, Premio Berlendis, ExtrArtis residency). Editions continue through 2026 (Feb 2026, Apr 2026, end-Dec 2025). — [Artribune feb 2026](https://www.artribune.com/jobs/2026/02/lavorare-nellarte-bandi-opportunita-meta-febbraio/); [Artribune apr 2026](https://www.artribune.com/jobs/2026/04/lavorare-arte-cultura-opportunita-fine-aprile-2026/); [Artribune dic 2025](https://www.artribune.com/?p=1203418)
- Artribune also runs a Facebook group, "Artribune Jobs", for sharing bandi and opportunities. This shows that community sharing already happens on closed platforms. — [Artribune](https://www.artribune.com/?p=1170248)
- Artribune exposes a valid RSS 2.0 feed at /feed/ with categories per item. The feed has no `<copyright>` or licence element and no Creative Commons markup, each item says it first appeared on "Artribune®", and images are hotlinked from artribune.com. — [artribune.com/feed](https://www.artribune.com/feed/)
- Exibart hosts open-call PDFs (e.g. Share Prize XIV, ARP Art Residency Project 11) on service.exibart.com, uploaded through a form plugin ("formidable"). That implies a paid or submitted listings service, not an open dataset. I found no feed or API. — [Exibart Share Prize PDF](https://service.exibart.com/wp-content/uploads/formidable/7/SHARE-PRIZE-XIV-OPEN-CALL-FOR-ARTISTS-COMUNICATO.pdf); [Exibart ARP PDF](https://service.exibart.com/wp-content/uploads/formidable/7/call-volantino-ITA-ARP11-.pdf)

**Institutional and public sources (primary data, usually public-sector documents)**
- MUR, Premio Nazionale delle Arti (PNA), XX edition: Bando Arti visive e design, D.D. n. 25649 of 15-12-2025, published 16-01-2026, open to AFAM students enrolled in a.a. 2025/26. Sections: arti visive, performative, digitali/scenografia, restauro; design. A corrigendum is D.D. 1537 of 16-01-2026. The design section is tied to the ANIMA MUNDI event at ISIA Faenza, 20-21 Nov 2026. — [MUR PNA page](https://www.mur.gov.it/it/aree-tematiche/afam/premi-giovani-artisti/premio-nazionale-delle-arti); [D.D. 25649](https://www.mur.gov.it/it/atti-e-normativa/decreto-dirigenziale-n-25649-del-15-12-2025); [PNA XX ed.](https://www.mur.gov.it/it/aree-tematiche/afam/premi-giovani-artisti/premio-nazionale-delle-arti/premio-nazionale-delle-arti-20-ed); [ISIA Faenza decree 78/2026](https://www.isiafaenza.it/wp-content/uploads/2026/08/Decreto-n.-78-del-24-08-2026-sezione-Design-la-Giuria-Nazionale-del-Premio.pdf)
- MUR also runs other national competitions for AFAM students, e.g. "AFAM, la Giustizia ispira l'Arte" (news of 16 Oct 2026, works due by 30 Oct 2026). — [MUR news](https://www.mur.gov.it/it/news/venerdi-16102026/afam-la-giustizia-ispira-larte-un-concorso-nazionale-promuovere-i-giovani)
- MiC, Direzione Creatività Contemporanea: Italian Council 15 (2026) public call, published in IT and EN with FAQ. — [IC15 Avviso](https://creativitacontemporanea.cultura.gov.it/wp-content/uploads/2026/02/Italian-Council-15-2026-Avviso-pubblico.pdf); [IC15 FAQ](https://creativitacontemporanea.cultura.gov.it/wp-content/uploads/2026/03/IC15_FAQ.pdf)
- GAI (Associazione per il Circuito dei Giovani Artisti Italiani, based in Turin) is a non-profit network of local administrations. It co-runs Movin'Up (since 1999, with the Ministry since 2003), a mobility grant for Italian artists aged 18–35. A 2026 bando PDF is on giovaniartisti.it, and Artribune listed a deadline of 29 April 2026. The 2025/26 session selected 31 artists. — [Bando MovinUp 26](https://www.giovaniartisti.it/sites/default/files/2026-03/Bando_MovinUp_26_v3.pdf); [Artribune apr 2026](https://www.artribune.com/jobs/2026/04/lavorare-arte-cultura-inizio-aprile-2026/); [Verbale selezione 2025/26](https://www.giovaniartisti.it/sites/default/files/2026-06/MOVINUP%20IN%2020252026%20_VERBALE%20COMMISSIONE%20SELEZIONE.pdf); [Scheda GAI dic 2025](https://www.giovaniartisti.it/sites/default/files/page/allegati/schedaGAI_dicembre2025.pdf)
- Regional youth portals also host call PDFs, e.g. Flashgiovani (Emilia-Romagna, GA/ER) for SELVA art prize 2026. — [Flashgiovani PDF](https://flashgiovani.it/sites/default/files/2026-06/Bando-SELVAartprize-2026.pdf)

**EU and international mobility**
- Culture Moves Europe (Creative Europe, run by the Goethe-Institut). The individual mobility call 2026–2027 is open from 1 Oct 2026 to 30 Apr 2027, with rolling monthly evaluation. It is open to legal residents aged 18+ of the 41 Creative Europe countries, in sectors including visual arts, design/fashion and cultural heritage. Individuals or groups of up to 5 may apply, and each person can receive one grant between Oct 2025 and Jul 2028. The earlier round's figures were €85 per day plus €400 travel for trips under 5,000 km; these need re-checking for 2026–27. The previous round drew a record 7,831 applications. — [On the Move news](https://on-the-move.org/index.php/news/culture-moves-europe-call-individual-mobility-2026-2027); [Goethe CME](https://www.goethe.de/culturemoveseurope); [EC Culture page](https://culture.ec.europa.eu/node/4057)
- On the Move publishes a "Mobility Funding Guide – Focus on Italy", 2026 edition (researched with Liv.in.g). It lists outgoing and incoming funding from public and private funders, as a PDF. — [OTM Italy guide](https://on-the-move.org/resources/funding/mobility-funding-guide-italy); [PDF](https://on-the-move.org/sites/default/files/funding-guides/OTM_MFG_Italy_EN.pdf)
- The European Youth Portal has an Italian-language page on mobility opportunities for artists. — [youth.europa.eu](https://youth.europa.eu/go-abroad/working/mobility-opportunities-artists_it)
- TransArtists (DutchCulture) has a curated residency database searchable by country and discipline. Residencies cannot list or update themselves, submission is free, and publication can take up to 8 weeks. Deadline listings are generated automatically from profiles, and "open calls" are short articles. It points to ResArtis for global coverage. — [TransArtists FAQ](https://transartists.org/frequently-asked-questions-ta); [TransArtists DB](https://transartists.org/node/168962)
- Alliance of Artists Communities (US) has a residency directory and open-calls list. — [artistcommunities.org open calls](https://artistcommunities.org/index.php/directory/open-calls)

### Inferences
- **Feature A: "Radar bandi", a personal deadline tracker.** The user saves a call by URL (share sheet or paste). The app stores minimal metadata: title, organiser, deadline, fee yes/no, age limits, discipline, and the source URL. It gives local reminders and a calendar export (.ics). This works offline. Internet is needed only to open the source.
  - Licensing: storing only facts plus the link is low-risk. Copying the full text of an Artribune or Exibart article is not, because the feed has no licence.
- **Feature B: optional RSS ingestion on the always-on node.** The Pi or mini PC polls public RSS feeds (Artribune /feed/, filtered on the "jobs" and "bandi" categories). The local Gemma model extracts the structured fields (deadline, fee, age limit). The node shares only headline + link + extracted fields with peers.
  - Respect robots.txt. I did not check robots.txt or the ToS of Artribune or Exibart; see Gaps.
  - Ask publishers for permission before doing this. A partnership with GAI or a regional youth portal is more promising than scraping.
- **Feature C: primary-source watchlists** (MUR AFAM premi pages, MiC Creatività Contemporanea, giovaniartisti.it, Goethe CME, On the Move). Public-sector pages are the best seeds.
  - Italian public administration content is often reusable under open-data defaults. This needs verifying for each site.
- **Feature D: a community-curated, CC0/CC-BY shared list.** Students add and verify calls and share them P2P. Moderation comes from "verified by N peers" signals. This avoids the licensing problem entirely, because the community writes its own summaries.
- The current problem (scattered info, columns that mix jobs with calls, Facebook groups) supports the "one place, my deadlines" value proposition. I found no Italian survey that quantifies it; see Gaps.

### Gaps
- I did not fetch robots.txt or the terms of use of Artribune, Exibart, Arte.go, bandiperartisti or giovaniartisti.it. Their licensing for aggregation is unconfirmed.
- I found no data on Arte.go or "Bandi per artisti" (bandiperartisti.it) feeds or terms. I could not verify whether these sites are still active in Dec 2026.
- ResArtis: no information found on an API or data licence.
- Whether the 2026–27 CME per-diem and travel amounts changed: unverified.
- I found no Italian survey quantifying how students search for calls, or their complaints about scattered information.

## 2. Portfolio tools, and where a local LLM can help responsibly

### Takeaway
The searches turned up no Italian or AFAM-specific evidence on which portfolio tools students use or what they struggle with. Draft feature ideas below are inferences from good-practice resources and the constraints. A local LLM fits well with drafting from the user's own notes (statement, bio, CV formatting), adapting a text to a call's character limits, IT→EN translation, and checklists. It should not invent achievements, and it should keep the user's voice.

### Cited Findings
- Call documents typically demand a portfolio, CV, statement and project texts in both IT and EN. Italian Council 15 publishes parallel IT and EN calls. — [IC15 IT](https://creativitacontemporanea.cultura.gov.it/wp-content/uploads/2026/02/Italian-Council-15-2026-Avviso-pubblico.pdf); [IC15 EN](https://creativitacontemporanea.cultura.gov.it/wp-content/uploads/2026/02/Italian-Council-15-2026-Public-Call.pdf)
- EU mobility (Culture Moves Europe) requires an online application through the Goethe portal. Applicants define their own project and choose a partner in another country, so a project description in English is needed. — [On the Move](https://on-the-move.org/index.php/news/culture-moves-europe-call-individual-mobility-2026-2027)
- Format (a commercial portfolio platform) publishes Italian-language content on art contests. This shows portfolio-platform vendors also act as call aggregators. (OLDER: 2018/19.) — [Format magazine](https://www.format.com/it/magazine/resources/art/best-fine-art-contest-prizes-2016/)
- Pixpa (a portfolio builder) publishes an Italian blog post listing art contests. — [Pixpa](https://www.pixpa.com/it/blog/art-contests)

### Inferences
- **Feature E: local portfolio builder.** Works are stored locally (images, title, year, technique, dimensions, photo credit). It exports a PDF portfolio and a static site (HTML) that the user can host anywhere. Everything runs offline, and privacy is strong.
- **Feature F: "Statement assistant" on Gemma.**
  - It drafts from the student's own diary or notes, with explicit provenance: it shows which note each sentence came from.
  - It produces variants: 50, 150 and 300 words, and IT and EN versions.
  - It runs a "jargon check" (International Art English).
  - Guardrails: no invented exhibitions, prizes or quotes. CV entries are only formatted from structured data the user entered.
- **Feature G: per-call application checklist.** The LLM extracts the requirements (formats, max MB, number of images, deadline time zone, age limit, fee) from a pasted call text into a checklist.
  - This mirrors the existing user skill "candidature-bandi-arte" listed in this environment, which may be reusable.
- **Feature H: documentation-photo guide.** Static guide content on lighting, a neutral background, a colour card and file naming. No AI is needed.

### Gaps
- No sourced data on which portfolio platforms Italian ABA students use (Behance, Cargo, Format, Squarespace, Are.na, Instagram, PDF), or on their pricing and terms as of Dec 2026.
- No surveys found on students' difficulties with statements, CVs or documentation.
- Gemma 4 quality for Italian→English art writing is not assessed here.

## 3. Exhibitions, student shows and collectives

### Takeaway
Italy has a lively artist-run and independent-space scene, and academic studies frame these spaces as "incubators" for artistic careers. There are mapping efforts for Milan, Sicily and Venice. I found no specific evidence or tools for organising student self-run shows inside academies.

### Cited Findings
- A 2024 study of 14 Italian independent and artist-run organisations examines how they act as incubators for artistic careers. — [UniTo manuscript](https://iris.unito.it/retrieve/56f02fdc-f758-4479-909e-5b231400aaae/Manuscript_APFMApdf.pdf)
- Milano Re-Mapped (Università Bicocca, 2025) is a report mapping Milan's independent spaces. It proposes mapping processes, not only actors. — [UniMiB report](https://www.unimib.it/sites/default/files/2025-02/Milano%20Re-Mapped%20Report%20Laboratorio%26Osservatorio.pdf)
- Venice: Artribune describes a living network of collectives, studios and spaces (Joystick, Spazio Punch, the "Come Come" network). — [Artribune Venezia](https://www.artribune.com/?p=1177804)
- Sicily: there is a map of independent spaces for contemporary art, including the artist-run Parentesitonde in Palermo. — [Artribune Sicilia](https://www.artribune.com/?p=831071)
- An Artribune feature looks at the future of artist-run spaces. — [Artribune artist-run](https://www.artribune.com/?p=672213)
- The Ticino canton (CH, Italian-speaking) published a 2026 study of independent cultural spaces. — [ti.ch 2026](https://www3.ti.ch/COMUNICAZIONI/258019/2026_spazi-cultura-indipendente_short.pdf)

### Inferences
- **Feature I: group-show planner (P2P).** It provides:
  - a shared checklist (venue, dates, insurance, transport, set-up, press, accessibility);
  - a task board and shared budget;
  - a works list with loan forms;
  - an exhibition text editor;
  - a calendar that syncs among participants via CRDTs (local-first).
  
  The always-on node can host a static event page.
- **Feature J: local map of artist-run spaces and student shows.** It is community-edited (CC-BY/ODbL; OpenStreetMap tags possible). The seed list comes from published mappings, as facts only.
- **Feature K: shared academy calendar** (open studios, final diploma shows, peer exhibitions), exportable as .ics.

### Gaps
- No examples were found of Italian student-run galleries or academy collectives with documented tools. Examples need dedicated searches, e.g. on specific Accademie (Brera, Bologna, Roma, Napoli, Venezia).
- No data on how student group shows are currently organised (WhatsApp, Instagram, etc.).

## 4. Collaboration matching across disciplines

### Takeaway
I found no sourced evidence specific to matching platforms for Italian art students. Indirect evidence is that EU mobility (Culture Moves Europe allows groups of up to 5, with a partner the applicant chooses) and the PNA's multi-section structure reward interdisciplinary and cross-border partnerships. A matching feature is plausible but unvalidated.

### Cited Findings
- Culture Moves Europe allows group applications of up to 5 people and requires a self-chosen host or partner in another Creative Europe country, so finding partners is a precondition. — [On the Move](https://on-the-move.org/index.php/news/culture-moves-europe-call-individual-mobility-2026-2027)
- PNA covers visual arts, performing arts, digital/scenography, restoration and design, mirroring the disciplinary spread of AFAM. — [MUR PNA](https://www.mur.gov.it/it/aree-tematiche/afam/premi-giovani-artisti/premio-nazionale-delle-arti)
- Movin'Up 2025/26 covered music, theatre, dance and contemporary circus (performing-arts strand). This shows that funded strands are sector-specific. — [Bando MovinUp](https://www.giovaniartisti.it/sites/default/files/2026-03/Bando_MovinUp_26_v3.pdf)
- 88% of Italian contemporary art workers in the AWI/ACTA survey were not members of any union or association, which points to weak professional networks. — [Finestre sull'Arte](https://www.finestresullarte.info/attualita/arte-contemporanea-lavoratori-tanti-ma-guadagnano-poco)

### Inferences
- **Feature L: "Cerco/Offro" skill board.** It runs P2P within an academy or city, with a skills taxonomy (pittura, scultura, scenografia, fashion, new media, restauro, grafica, plus practical skills like photo documentation, video editing, translation, carpentry). Users post opt-in profiles with granular privacy (visible to my academy only, my city, everyone).
- **Feature M: "Partner per un bando".** When a call allows groups or needs a partner, the user can open a "looking for a team" post linked to that call.
- Moderation and abuse prevention are needed (reporting, blocking, no contact data until mutual opt-in).

### Gaps
- No studies were found on the effectiveness of interdisciplinary matching among art students, and no Italian precedents (e.g. inter-academy platforms).

## 5. Career-admin needs: fiscal basics, rights, and income and employment data

### Takeaway
Early-career Italian art workers earn little and juggle several jobs. In the AWI/ACTA survey, nearly half earned under €10k a year (2019 data), and about 80% had more than one job. The fiscal basics (prestazione occasionale, 20% ritenuta, the €5,000 INPS threshold, the forfettario regime, diritto di seguito) are well documented by public sources. They can be offered as dated, sourced "guide" content with a "consult a commercialista or CAF" disclaimer, not as personalised advice. The AFAM-specific employment data is old: AlmaLaurea's dedicated AFAM survey dates from 2016.

### Cited Findings
**Income and employment data**
- AWI (Art Workers Italia) with ACTA surveyed 440 contemporary art workers, mostly born in the 1980s and 1990s and mostly women. Results (2019 incomes):
  - almost half earned under €10,000 a year, about 24% earned €10–20k, and only 8.4% earned over €30k;
  - 81% held more than one job (Imagomundi reports 79%);
  - 88% were not in any union or association.
  
  — [Finestre sull'Arte](https://www.finestresullarte.info/attualita/arte-contemporanea-lavoratori-tanti-ma-guadagnano-poco); [EN version](https://www.finestresullarte.info/en/news/in-contemporary-art-many-skilled-workers-especially-women-but-earn-little-survey); [Fondazione Imago Mundi](https://fondazioneimagomundi.org/approfondimento/qual-e-il-tuo-vero-lavoro)
- Press headline (Fanpage): "L'artista in Italia… uno su due con meno di 5mila euro l'anno". The page returned HTTP 403, so the underlying source and date were not verified. — [Fanpage](https://www.fanpage.it/cultura/l-artista-in-italia-fra-stipendi-da-fame-e-precariato-uno-su-due-con-meno-di-5mila-euro-l-anno/)
- Other Italian culture-worker surveys found, not read in full:
  - "8 lavoratori della cultura su 10 guadagnano meno di 15mila euro l'anno" — [Finestre sull'Arte](https://www.finestresullarte.info/attualita/iperqualificati-sfruttati-malpagati-inchiesta-lavoro-cultura)
  - "la metà guadagna meno di 8 euro l'ora" — [Finestre sull'Arte](https://www.finestresullarte.info/attualita/cultura-professionisti-meta-guadagna-meno-di-8-euro-l-ora)
  - The Mi Riconosci? survey on precarious contracts — [Artribune](https://www.artribune.com/?p=853279)
- Symbola / Unioncamere "Io sono cultura" 2026 (16th edition, July 2026, 2025 data): about 1.54 million employed in the cultural and creative chain (5.7% of Italian employment) and €115.8bn value added. — [Il Sole 24 Ore EN](https://en.ilsole24ore.com/art/culture-matters-in-italia-has-generated-1158-billion-euros-and-provided-employment-for-almost-154-million-people-AJhG0GM?refresh_ce=1); [Deloitte page](https://www.deloitte.com/it/it/services/deloitte-private/research/io-sono-cultura-2026.html)
- Self-employment share in the sector: one Symbola-related source gives 35.4% of the sector's employed overall, rising to 48.2% in "Core Cultura", versus 21.5% in the Italian economy. Artribune reports about half of culture workers are independent. Edition naming is inconsistent across outlets; verify against the Symbola report. — [Artribune](https://www.artribune.com/?p=1245875); [Symbola CS 2025](https://symbola.net/wp-content/uploads/2025/11/ComunicatoStampa2025-IoSonoCultura-.pdf)
- AlmaLaurea AFAM (OLDER, 2016): a dedicated survey of over 2,800 AFAM diplomas (2013–2014 graduates) from 16 institutions, mostly conservatories with only 2 academies. A provisional reading for the 2014 cohort, one year after diploma, gives about 44.1% working. Coverage of Belle Arti was minimal (RUFA only in the profile survey). — [AlmaLaurea report occupazione AFAM 2016](https://www.almalaurea.it/sites/almalaurea.it/files/docs/universita/altro/afam-occupazione-2016/report_occupazione_afam_finale.pdf); [sintesi](https://www.almalaurea.it/sites/almalaurea.it/files/docs/universita/altro/afam-occupazione-2016/sintesi_report_afam.pdf)
- Women leaving art work: Artribune 2026 piece. — [Artribune](https://www.artribune.com/?p=1239053)

**Fiscal and legal basics**
- Prestazione occasionale:
  - A 20% ritenuta d'acconto (art. 25 DPR 600/1973) applies when the client is a sostituto d'imposta. It depends on the client's status, not on the amount.
  - The €5,000 threshold is an INPS contribution threshold, not a tax exemption. Above it, the worker registers with the Gestione Separata and pays contributions on the excess.
  - A client in the regime forfettario does not withhold the ritenuta.
  - The forfettario regime has a 15% substitute tax (5% for the first 5 years for new activities).
  
  These come from secondary professional sources; the official Agenzia delle Entrate and INPS pages were not fetched. — [Fiscozen](https://www.fiscozen.it/guide/ritenuta-d-acconto-cosa-succede-se-supero-5000-euro/); [Fiscozen threshold](https://www.fiscozen.it/guide/superamento-5000-euro/); [Altroconsumo](https://www.altroconsumo.it/soldi/lavoro-pensione/news/lavoro-occasionale-ritenuta); [Il Commercialista Online](https://www.ilcommercialistaonline.it/prestazione-occasionale-2022/); [Partitaiva.it](https://www.partitaiva.it/prestazione-occasionale/)
- Artistic performances have specific contribution treatment: the ex-ENPALS fund is now within INPS. Secondary sources cite older rates; verify on INPS. — [Fiscomania](https://fiscomania.com/prestazioni-artistiche-profili-fiscali)
- Diritto di seguito (resale right), L. 633/1941 arts. 144 ff.:
  - It is owed on resales after the first sale by the author, when a market professional is involved and the price net of VAT is at least €3,000.
  - The total is capped at €12,500, and SIAE collects it.
  - It cannot be waived; galleries have 90 days to declare and pay.
  - SIAE's commission is reported at 17%.
  - Sums for authors who cannot be traced stay with SIAE until claimed.
  
  — [Brocardi art.144](https://brocardi.it/legge-diritto-autore/titolo-iii/capo-ii/sezione-vi/art144.html); [Artribune vademecum](https://www.artribune.com/?p=611567); [FIRSTonline](https://www.firstonline.info/?p=36595); [Artribune non reperiti](https://www.artribune.com/?p=494509); [MiC DM SIAE 2025](https://biblioteche.cultura.gov.it/it/documenti/Direzione_generale/DMSIAEdiritto_di_seguito_del_03042025.pdf)
- One search result mentioned a €10,000 threshold in another context (WIPO text). This conflicts with the €3,000 figure and needs checking against the official text. — [WIPO](https://www.wipo.int/wipolex/zh/text/477622)

**Good-practice models abroad (fees and pay)**
- W.A.G.E. Certification (US) is a voluntary programme certifying non-profits that pay artist fees at or above minimum standards:
  - 14 fee categories, scaled in tiers by the institution's total annual operating expenses (TAOE);
  - fees must be separate from production costs;
  - an online fee calculator.
  
  — [W.A.G.E. certification](https://wageforwork.com/certification); [Hyperallergic](https://hyperallergic.com/how-much-will-artists-be-paid-under-the-new-w-a-g-e-certification-program)
- a-n The Artists Information Company (UK) ran the Paying Artists Campaign (2014) after 2013 income research, and published the Exhibition Payment Guide (2016, with AIR). — [a-n artists' fees](https://a-n.co.uk/tag/artists-fees); [a-n](https://a-n.co.uk/?p=5039729)

### Inferences
- **Feature N: "Fisco base per artisti" guide cards.**
  - Topics: prestazione occasionale vs partita IVA forfettaria, the ritenuta d'acconto, the €5,000 INPS threshold, receipt template, diritto di seguito, SIAE basics, a simple contract template for sales, commissions and exhibition loans.
  - Each card has a date, primary-source links (Agenzia delle Entrate, INPS, Normattiva) and a disclaimer.
  - Review yearly; the content is static and fully offline. It is safe if framed as general information with "verifica con CAF/commercialista".
  - Avoid calculators that output a personal tax decision. A neutral simulator ("what changes if…") with assumptions shown is acceptable.
- **Feature O: income and work log.** Track receipts, ritenute and the client type, with an alert when cumulative occasional income approaches €5,000. Local only, export to CSV for the accountant. Strong privacy, since the data never leaves the device.
- **Feature P: pricing helper.** It uses the user's own costs, hours and comparable past sales, with W.A.G.E. and a-n as reference models for exhibition fees. Present these as foreign benchmarks; Italy has no equivalent standard (see Gaps).
- **Feature Q: contract and loan checklist.** It covers who pays transport and insurance, commission %, payment terms, image rights and the diritto di seguito clause. The LLM can explain clauses in a contract the user pastes, with a strong "not legal advice" disclaimer.
- The low income and multiple-job data (AWI/ACTA) is the strongest "user need" evidence for admin and pricing features.

### Gaps
- No recent (2023–2026) AlmaLaurea or MUR employment data specific to Accademie di Belle Arti was found. AlmaLaurea's general reports do not isolate ABA. AFAM is now in AlmaLaurea for some institutions, but this was not verified.
- ISTAT data on artists' income: not searched.
- The official Agenzia delle Entrate and INPS pages on prestazione occasionale were not fetched, and 2026 figures (forfettario thresholds, INPS rates) were not verified.
- No Italian equivalent of W.A.G.E. or a-n fee standards was found. AWI has proposed fair-pay guidelines, but this was not verified in this pass.
- I could not verify the source of Fanpage's "1 su 2 sotto 5mila euro" (HTTP 403).

## 6. Pitfalls: vanity galleries, pay-to-play and scam calls, and how an app can flag them

### Takeaway
Pay-to-play practices are well described internationally: vanity galleries live on artists' fees, not on sales. Entry fees are common in Italian prizes, typically €40–60 per work in documented cases. An app can flag risk factors transparently (fee required, costs charged to the artist, no artist fee, pressure tactics) without labelling specific organisations as "scams", which carries defamation risk.

### Cited Findings
- A vanity gallery's revenue comes from the artist rather than from sales. Forms include a lump sum for a show, or membership fees with a promised exhibition. — [ArtWeb blog](https://blog.artweb.com/how-to/what-is-a-vanity-gallery/); [Wikipedia](https://en.wikipedia.org/wiki/Vanity_gallery); [Art Business Info](https://artbusinessinfo.com/vanity-gallery.html)
- Red flags cited:
  - the artist pays for advertising, invitations, catalogue and framing;
  - the artist pays shipping both ways and also a commission;
  - pressure to decide quickly.
  
  Co-op galleries, rental spaces and artist-run spaces are legitimate and should not be confused with vanity galleries. — [Scambusters](https://scambusters.org/vanitygalleries.html); [Naturalist Gallery](https://naturalist.gallery/blogs/faq/how-to-avoid-pay-to-play-and-vanity-gallery-traps); [Professional Artist](https://professionalartistmag.com/?p=5416)
- The Art Newspaper (2022, OLDER) says pay-to-play galleries are "on the rise" and discusses the ethics. — [The Art Newspaper](https://theartnewspaper.com/2022/10/26/pay-to-play-galleries-are-on-the-risebut-how-ethical-are-they)
- Italian prize entry fees (OLDER examples):
  - Premio Celeste: about €50 per work (Artribune 2013, headline asks whether paying is worth it if quality is high);
  - Premio LYNX 2017: €60 for a first work;
  - Premio Bonatto Minella: €40 per work for over-30s.
  
  — [Artribune 2013](https://www.artribune.com/tribnews/2013/07/il-volto-internazionale-del-premio-celeste-ancora-pochi-giorni-per-iscriversi-bastano-cinquanta-euro-a-opera-concorsi-a-pagamento-se-la-qualita-e-alta-vale-la-pena-pagare/); [Premio LYNX PDF](https://www.abamc.it/images/archivio_allegati/2017/03/Premio-LYNX-2017-bando-italiano.pdf); [Balarm](https://www.balarm.it/news/informagiovani/arte-performance-videomaking-il-premio-biennale-carlo-bonatto-minella-18881)
- Contrast: public calls such as Culture Moves Europe, Movin'Up, the PNA and Italian Council are free to apply and fund the artist. — [On the Move CME](https://on-the-move.org/index.php/news/culture-moves-europe-call-individual-mobility-2026-2027); [MUR PNA](https://www.mur.gov.it/it/aree-tematiche/afam/premi-giovani-artisti/premio-nazionale-delle-arti)
- The W.A.G.E. principle that artist fees must not be reduced to cover production costs gives a normative yardstick. — [W.A.G.E.](https://wageforwork.com/certification)
- Recent artist protest: artists withdrew over the Biennale 2026 "Leoni dei Visitatori" rules. This shows artists collectively contesting unfair conditions. — [Artribune](https://www.artribune.com/?p=1237653); [Finestre sull'Arte](https://www.finestresullarte.info/attualita/biennale-comunicate-regole-leone-visitatori-ma-decine-di-artisti-si-ritirano)

### Inferences
- **Feature R: "Semaforo bando", a rule-based checklist.** When a call is saved, the local LLM and regex extraction check:
  - entry fee (amount per work);
  - costs charged to the artist (catalogue, rent, framing, transport);
  - whether there is an artist fee or production budget;
  - the copyright and image-rights clause (whether rights are transferred);
  - the organiser's identity (VAT number or registered office present);
  - deadline pressure;
  - who pays insurance.
  
  The app shows the flags with explanations and never a verdict such as "truffa".
- **Feature S: peer reviews of calls.** Users post "I applied / exhibited, experience was…" with structured fields (paid on time? catalogue delivered?). These are signed P2P posts, and a moderation policy is needed to avoid defamation. Aggregates should be shown only above N reports.
- **Feature T: learning content** on co-op galleries vs vanity galleries vs artist-run spaces, so legitimate self-organisation isn't stigmatised.

### Gaps
- No Italian data on how prevalent pay-to-play is, or on documented scam calls targeting students.
- No Italian legal guidance was found on flagging named organisations; legal review is advised.
- No recent (2024–2026) Italian article specifically on paid entry fees was retrieved.
