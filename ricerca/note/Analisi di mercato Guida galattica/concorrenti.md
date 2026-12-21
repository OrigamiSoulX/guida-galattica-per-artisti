# Competitive landscape for "Guida galattica per artisti" (open-source, offline AI companion and toolkit for art students and artists), as of December 2026

Method note: research done on 2026-12-14. GitHub star counts were read from the public github.com repository pages on that date (the GitHub API was not reachable from this session). They are snapshots and will drift. Many price and user figures in this space come only from vendor pages or secondary "stats" blogs. Those are flagged where it matters.

## Q1. AI assistants built specifically for artists and creatives (career help, grant and open-call writing, portfolio, artist statements)

### Takeaway
Since mid-2026 a new class of artist-career apps has appeared that combine an open-call database, AI matching and AI-drafted applications and statements. The main ones are Callisto (Clio advisor) and Sketchar Artist Agent, plus smaller ones such as ArtOp, Monochronicle and mirrArt. All are cloud-based, closed-source subscriptions in USD. None I found is offline, open-source or Italian-first. The incumbent submission platforms (CaFÉ, Submittable) use AI mainly on the reviewer and organisation side, not to coach artists.

### Cited Findings
**Callisto, "Art Career Studio" (closest direct competitor)**
- Runs on iOS, Android and Telegram and is free to start. Its AI advisor, "Clio", reads the user's CV, saved calls and application tracker. It drafts statements and applications but never submits them for the user. — [callisto.ltd](https://callisto.ltd/)
- Claims 12,400+ live calls from 800+ institutions in 60+ countries, refreshed daily. — [callisto.ltd](https://callisto.ltd/)
- Says drafts are built from the user's CV, portfolio and the call brief, with each claim traced to its source ("Traceable 100% of claims linked to your CV, portfolio or the call brief"). Also has a calendar, reminders, an application tracker and an open Library of guides, including one on writing artist statements. — [callisto.ltd](https://callisto.ltd/)
- Pricing: free tier; Pro at $7.99/month or $59.99/year, varying by region and store. — [callisto.ltd](https://callisto.ltd/)
- CV and drafts are hosted in the EU. The site does not say whether the AI runs locally or in the cloud, so it is presumably cloud (inference). No user count, company location or launch date is given. — [callisto.ltd](https://callisto.ltd/); App Store listing: [apps.apple.com](https://apps.apple.com/us/app/callisto-art-career-studio/id6767651865)
- Target users are visual artists, photographers, sculptors, new media and digital artists, performance artists, filmmakers and curators. — [App Store listing](https://apps.apple.com/us/app/callisto-art-career-studio/id6767651865) (via search snippet)

**Sketchar Artist Agent**
- Launched on 4 July 2026. It aggregates open calls, grants, residencies and festivals "from major aggregators" and matches them to the artist's profile (medium, experience, location, eligibility). It drafts applications from the CV and profile, sends a morning email digest with drafts ready, and works in 10 languages. — [Sketchar blog](https://sketchar.io/blog/meet-sketchar-artist-agent-career-opportunities-matched-to-you-ready-to-apply-in-minutes)
- Costs $9.99/month with a 7-day free trial. The database has "2000+ opportunities". Sketchar as a whole claims a "15M+ community", which is the drawing-app community, not Artist Agent users. — [Sketchar blog](https://sketchar.io/blog/meet-sketchar-artist-agent-career-opportunities-matched-to-you-ready-to-apply-in-minutes)

**Other artist-career AI tools (thinner evidence)**
- ArtOp ("Career Infrastructure for Artists") ranks open calls for the user's practice and tracks applications and deadlines, per a search snippet. A direct fetch of the homepage returned no content, so this is unverified. — [artop.ai](https://artop.ai/)
- Monochronicle is a US public-art and RFQ platform run by GNV URBAN ART LLC (Florida). It says its AI "surfaces the most relevant parts of an artist's practice for each brief". Its AI applicant-summarisation system is subject to pending US patent applications, and consulting outputs are human-reviewed. Its membership includes an AI assistant trained on public-art policy and procurement material. — [Monochronicle terms](https://monochronicle.com/terms-and-conditions/); [Monochronicle for artists](https://monochronicle.com/for_artists/); [Art Intelligence](https://monochronicle.com/art-intelligence/)
- mirrArt describes itself as an AI-powered platform in beta that lists open calls worldwide. Only a Product Hunt listing was found; status is unverified. — [Product Hunt](https://www.producthunt.com/products/mirrart)
- See.me advertises AI-generated artwork descriptions and smart tagging for artist profiles. — [see.me](https://see.me/)
- There are many generic custom ChatGPT GPTs for this. "GrantGPT for Artists" and "Art Grant Assistant" (Arts Council-style, section by section) both require ChatGPT Plus. There are also free "artist statement generators" (e.g. WritingTools.ai). — [TAAFT GrantGPT](https://theresanaiforthat.com/gpt/grantgpt-for-artists/); [TAAFT Art Grant Assistant](https://theresanaiforthat.com/gpt/art-grant-assistant/); [WritingTools.ai](https://writingtools.ai/tools/artist-statement-generator)
- A grantcraft.art guide for visual artists recommends drafting with ChatGPT or Claude and pasting in a past statement so the model matches the artist's voice. This shows that general chatbots are the de facto competitor. — [grantcraft.art](https://grantcraft.art/ai-grant-writing-for-artists/)

**Incumbent submission platforms**
- Submittable: applicant-facing AI is limited to AI auto-fill (since early 2024) and a Form Autofill Chrome extension. "Chatbots to support applicants" are on the roadmap. Its AI mostly summarises applications and flags items for reviewers. The tools are opt-in, and customer data is not used for training. Submittable does not bar applicants from using AI. — [Submittable responsible AI blog](https://www.submittable.com/blog/responsible-ai-principles-blog); [submittable.com/ai](https://www.submittable.com/ai)
- CaFÉ (callforentry.org) markets itself as the leading online application and jurying system for calls for entry. The search found no artist-facing AI features. — [CaFÉ](https://www.callforentry.org/how-it-works/why-cafe/.)
- Artwork Archive: its pricing page returned HTTP 403 and the search found no documentation of AI features. Unverified. — [artworkarchive.com/pricing](https://www.artworkarchive.com/pricing) (fetch failed)

### Inferences
- The "career toolkit" part of the planned product (open calls, application writing, statements, agenda) already has funded, polished cloud competitors at about $8–10/month. Differentiation therefore has to come from: offline and private operation; Italian-language and Italian-bandi depth (MiC/DGCC, Italian Council, PAC, regional calls, Artribune roundups); being free and open source; the study, art-history and creative-diary functions these apps lack; and the companion character.
- Callisto's "traceable claims" feature is the same value proposition as the planned cited RAG, applied to the artist's own CV. It sets the quality bar.

### Gaps
- No user numbers, revenue or funding found for Callisto, ArtOp, mirrArt or Monochronicle.
- No Italian or EU-native AI career assistant for artists was found. I cannot rule out small Italian startups that are not indexed in English search.
- Artwork Archive's AI features and pricing could not be verified (403).

## Q2. Grant, open-call and residency aggregators for artists (Italy and Europe): do they use AI?

### Takeaway
The main European aggregators (On the Move, TransArtists, Res Artis) and the Italian sources (Artribune's "Lavorare nell'arte" column, the MiC DGCC "Portale Bandi") are human-curated databases or editorial roundups with no AI-assisted application features. ArtConnect showed no AI features either. AI matching and drafting appears only in the newer commercial apps from Q1 and in generic bandi platforms such as Zero Bandi.

### Cited Findings
- On the Move (OTM) is a cultural-mobility information network. It publishes funded calls and thematic Mobility Funding Guides; 2026 editions cover underrepresented groups, Eastern Europe and South Caucasus, and at-risk artists. It also publishes an annual Cultural Mobility Yearbook; the 2026 edition analyses calls published in 2025. Reported membership varies between sources: 84 member organisations from 33 countries vs 90 from 33 countries. — [OTM underrepresented-groups guide](https://on-the-move.org/resources/funding/cultural-mobility-funding-guide-encouraging-access-underrepresented-groups); [OTM Yearbook 2026](https://on-the-move.org/sites/default/files/2026-04/OTM_Yearbook_2026.pdf); [OTM Eastern Europe guide](https://on-the-move.org/index%2Ephp/resources/funding/mobility-funding-guide-eastern-europe-and-south-caucasus-region)
- TransArtists (hosted by DutchCulture) lists 1,500+ residency opportunities worldwide. Res Artis is a network of 600+ residency organisations. Both figures come from OTM material quoted in search results. — [OTM resources](https://on-the-move.org/sites/default/files/funding-guides/OTM_FG_Access_EN.pdf)
- OTM lists AI-themed residencies relevant to Italy, e.g. ARCHAIVE: Residency on AI and Cultural Memory 2027 (Germany, Italy, Netherlands, Portugal, Spain, remote), €5,000 per artist. — [On the Move](https://on-the-move.org/news/archaive-residency-ai-and-cultural-memory-2027-germany-italy-netherlands-portugal-spain-remote)
- ArtConnect is free to join, with subscription plans for premium opportunities and paid "Boosts" for organisations. Its 2021 relaunch focused on search. No AI features were found. — [ArtConnect artists](https://artconnect.com/artists); [ArtConnect relaunch](https://www.magazine.artconnect.com/editorial/relaunch); [ArtConnect for organizations](https://www.magazine.artconnect.com/organizations)
- Italy:
  - Artribune "Lavorare nell'arte" is a recurring editorial roundup of bandi, prizes and residencies, e.g. a mid-February 2026 edition with Comune di Venezia, Faber and Fondazione Giorgio Cini. — [Artribune Feb 2026](https://www.artribune.com/jobs/2026/02/lavorare-nellarte-bandi-opportunita-meta-febbraio/)
  - The Ministry of Culture's DGCC runs the official channel for state contemporary-art calls, e.g. PAC 2026 and Italian Council 15 (2026). — [PAC 2026 infographic](https://creativitacontemporanea.cultura.gov.it/wp-content/uploads/2026/03/Infografica-PAC2026.pdf); [Italian Council 15](https://creativitacontemporanea.cultura.gov.it/wp-content/uploads/2026/02/Italian-Council-15-2026-Infografica.pdf)
  - Recurring ministry residencies for Italian artists include Premio New York (22nd edition, 2026) and the Barcelona/Stockholm prizes. — [esteri.it Premio New York 2026](https://www.esteri.it/it/trasparenza_comunicazioni_legali/bandi-gara-contratti/atti-amministrazioni-aggiudicatrici/avvisi-bandi-ed-inviti/premio-new-york-ventiduesima-edizione-2026/)
  - "Zero Bandi" was described in search results as a platform that gathers bandi, concorsi and financing for cultural operators and itself selects the most relevant ones. It targets companies and freelancers rather than individual artists. Only a search snippet was found, so it is unverified. — (search snippet; no primary URL retrieved)
  - An Avvenire article covers the shift of art jobs away from word of mouth toward online platforms. — [Avvenire](https://www.avvenire.it/economia/lavoro/lavorare-nellarte-non-e-piu-questione-di-passaparola_114922)
- Italian calls on art and AI are common, e.g. Re:humanism / RUFA / NABA "Media Cartographies" (under-35s, supported by MiC and SIAE "Per Chi Crea") and the MIDJ "AIR – Artisti in Residenza" call. — [RUFA Media Cartographies PDF](https://www.unirufa.it/wp-content/uploads/2026/04/Open-Call-Media-Cartographies.pdf); [esteri.it AIR](https://www.esteri.it/en/page/30/?pag=1346)
- Monographica publishes an open-calls list (443 calls, 118 open for photographers and visual artists at time of indexing). — [Monographica](https://opencalls.monographica.com/online/)

### Inferences
- In Italy, opportunity information is scattered across editorial columns (Artribune, presumably Exibart), ministry PDFs, foundation sites and regional bulletins. A structured, Italian-language, offline-syncable open-call feed with eligibility filters (age under 30/35, residence, discipline) looks like a real gap that the global apps (Callisto, Sketchar) are unlikely to cover in depth.
- Data access is a design constraint. The OTM, TransArtists and Res Artis databases are curated by non-profits. Partnering with them, or linking to them rather than scraping, would fit an open-source and community ethos.

### Gaps
- No primary page was fetched for Zero Bandi, Exibart's opportunities section, or Italian portals such as GAI (Giovani Artisti Italiani). Their AI use is unknown.
- TransArtists and Res Artis current-year figures come second-hand via OTM documents.

## Q3. Document-grounded assistants: NotebookLM, Perplexity Spaces and open alternatives

### Takeaway
NotebookLM, renamed Gemini Notebook in July 2026, is the benchmark: 30M+ people, cloud-only, free tier with 50 sources per notebook. Perplexity Spaces is the search-plus-files variant ($20/month Pro). A mature open-source ecosystem now offers NotebookLM-like features with local models: Open Notebook, SurfSense, AnythingLLM, Kotaemon, Khoj, PrivateGPT and Open WebUI. All of them are desktop or server software; none is a phone-first offline app with a shared community library.

### Cited Findings
**Commercial**
- NotebookLM was renamed Gemini Notebook on 16 July 2026. Google says more than 30 million people and 600,000+ organisations use it (whether this is a monthly figure is not specified). The update gives each notebook a "secure cloud computer" for code execution grounded in sources, syncs notebooks with the Gemini app, and brings notebooks to AI Mode in Search. No offline mode is mentioned. — [Google blog](https://blog.google/innovation-and-ai/products/gemini-notebook/notebooklm-gemini-notebook/); [The Next Web](https://thenextweb.com/news/google-notebooklm-gemini-notebook-rebrand)
- NotebookLM / Gemini Notebook limits: free tier 50 sources per notebook and 100 notebooks; Google AI Pro ($19.99/month) 300 sources and 500 notebooks; AI Plus ($4.99) 100 sources. These are secondary sources and one outlier conflicts ($9.99 / $24.99), so check Google's plans page. — [notebooktools.com](https://www.notebooktools.com/blog/notebooklm-pricing-plans); [swapbiswas.com](https://swapbiswas.com/blog/notebooklm-pricing/); contradicted by [notebooklm-guide.com](https://notebooklm-guide.com/notebooklm-system-limits-benchmarks/)
- Eligible US college students reportedly get a free year of Google AI Pro, redeemable by 31 December 2026 (secondary source). — [swapbiswas.com](https://swapbiswas.com/blog/notebooklm-pricing/)
- Perplexity Spaces: Pro users can attach persistent files to a Space (up to 50 files per Space; paid uploads up to 50 MB per file per the help center, though third-party guides cite 25 MB or 40 MB) and share with up to 5 collaborators. Pro is $20/month. — [Perplexity Help Center](https://intercom.help/perplexity-ai/en/articles/10352961-what-are-spaces); [neuraplus pricing](https://neuraplus-ai.github.io/blog/perplexity-ai-free-vs-paid.html)

**Open-source alternatives** (GitHub stars as of 2026-12-14)

| Project | Stars | License | What it is | Local/offline | Source |
|---|---|---|---|---|---|
| Open WebUI | 161k | "Open WebUI License" (requires preserving Open WebUI branding; not a plain OSI license) | Self-hosted chat UI with RAG ("rag" topic) | README: "built to run entirely offline" | [GitHub](https://github.com/open-webui/open-webui) |
| AnythingLLM | 69.2k | MIT | Desktop app (Mac, Windows, Linux) + open-source Android app + Docker; chat with documents, with citations | "Runs locally by default"; built-in local LLM engine; outbound connections only for external providers | [GitHub](https://github.com/Mintplex-Labs/anything-llm) |
| PrivateGPT (Zylon) | 57.7k | Apache-2.0 | API plus workbench UI; ingestion, agentic RAG with citations | Needs a local OpenAI-compatible server (e.g. Ollama); "air-gapped" is marketed for the commercial Zylon product | [GitHub](https://github.com/zylon-ai/private-gpt) |
| Open Notebook | 42.8k | MIT | Explicit NotebookLM clone: cited answers, 1–4-speaker podcasts, REST API, 20+ providers | Ollama, LM Studio, vLLM; "100% local" possible | [GitHub](https://github.com/lfnovo/open-notebook) |
| Khoj | 38.4k | AGPL-3.0 | "AI second brain": docs (PDF, Markdown, Notion, Word, org), custom agents with personas, automations; clients for browser, Obsidian, Emacs, desktop, phone and WhatsApp; cloud at app.khoj.dev | Self-hostable with local models | [GitHub](https://github.com/khoj-ai/khoj) |
| Kotaemon | 26.0k | Apache-2.0 | RAG UI with hybrid retrieval and reranking, citations shown with in-browser PDF preview and relevance scores, GraphRAG options, multi-user | Ollama and llama-cpp GGUF | [GitHub](https://github.com/Cinnamon/kotaemon) |
| SurfSense | 17.5k | Apache-2.0 | "Open-source NotebookLM alternative that runs on your computer": desktop app, cited research, podcasts, mind maps, flashcards, quizzes | "Runs offline / air-gapped" | [GitHub](https://github.com/MODSetter/SurfSense) |

- Kotaemon's study-oriented features (multi-hop QA, figures and tables) and SurfSense's flashcards and quizzes overlap directly with the planned "study help for art history and theory". — [Kotaemon](https://github.com/Cinnamon/kotaemon); [SurfSense](https://github.com/MODSetter/SurfSense)

### Inferences
- The cited-RAG core is commoditised in open source (MIT and Apache options). The planned product can reuse components rather than build from scratch. Open WebUI's branding-preservation license makes it a poorer base for a rebranded consumer app than AnythingLLM (MIT) or Open Notebook (MIT).
- NotebookLM's 30M+ users and free tier mean art students in Italy may already use it. The planned app must justify itself on privacy and offline use, Italian art-specific curated sources, and the shared library, not on "chat with your PDFs" alone.

### Gaps
- Latest release versions and dates for these repos were not visible in the fetched pages.
- No independent data on NotebookLM's Italian or student user base.

## Q4. Local and offline LLM apps on phones and desktops

### Takeaway
Running Gemma-class models offline on phones is mainstream by late 2026. Google's open-source AI Edge Gallery (Apache-2.0, 25.7k stars) and PocketPal AI (MIT, 10.4k stars) are the reference open-source mobile apps. Gemma 4 E2B and E4B (Apache-2.0, April 2026) are designed for phones. On desktop, Ollama (190k stars) dominates, followed by GPT4All, Jan and the closed-source LM Studio. These are general-purpose runtimes and chat apps with no domain toolkit, community library or character.

### Cited Findings
**Model**
- Gemma 4 was released on 2 April 2026 in four sizes: E2B, E4B, 26B MoE and 31B Dense. It is under Apache 2.0, which is a change from earlier Gemma terms. E2B and E4B run offline on phones (developed with Pixel, Qualcomm and MediaTek), have a 128K context window and native audio input. — [Google blog: Gemma 4](https://blog.google/innovation-and-ai/technology/developers-tools/gemma-4/)
- Android AICore Developer Preview: E2B is about 3x faster than E4B; Google says the new models are up to 4x faster and use up to 60% less battery than previous versions; Gemma 4 is the foundation for Gemini Nano 4. — [Android Developers Blog, April 2026](https://android-developers.googleblog.com/2026/04/AI-Core-Developer-Preview.html?hl=en)

**Mobile apps**
- Google AI Edge Gallery: 25.7k stars, Apache-2.0, on Android 12+ (Play Store or APK), iOS 17+ (App Store) and macOS. Described as "fully offline" and an "experimental Beta". Demos include on-device semantic retrieval with EmbeddingGemma-2 (a "Biosafety Docs" RAG-like demo), and users can load custom models. — [GitHub](https://github.com/google-ai-edge/gallery)
- PocketPal AI: 10.4k stars, MIT, on iOS, iPadOS and Android. Runs GGUF models (Gemma, Qwen, Phi, Llama) with Metal, Adreno OpenCL and Hexagon NPU acceleration. Includes Whisper speech-to-text and TTS (Kokoro and others), and downloads models from Hugging Face. — [GitHub](https://github.com/a-ghorbani/pocketpal-ai). Play Store download count could not be retrieved.
- MLC LLM: 23.4k stars, Apache-2.0. Engine with iOS (Metal) and Android (OpenCL Adreno and Mali) targets. — [GitHub](https://github.com/mlc-ai/mlc-llm)
- Private LLM (closed source): one-time purchase, often $4.99, covering iPhone, iPad and Mac with Family Sharing; Siri and Shortcuts integration. Enclave (closed source): free local models, optional subscription for cloud models (about $9.99/month reported); voice and PDF attachments; reported iOS requirement conflicts between sources (iOS 26 vs 27). Layla (closed source): $19.99 one-time, iOS and Android, aimed at offline AI characters and roleplay, 8 GB+ RAM recommended. All from secondary comparison sites; check the stores. — [zemith.com](https://www.zemith.com/en/contents/best-offline-ai-apps); [get-castmates.com](https://get-castmates.com/best-offline-ai-apps-iphone/); [solairai.app](https://www.solairai.app/best-local-ai-iphone.html)

**Desktop**
- Ollama: 190.2k stars, MIT, on macOS, Windows, Linux and Docker. Supports `gemma4`. Mobile clients are third-party only. — [GitHub](https://github.com/ollama/ollama)
- GPT4All (Nomic): 77.3k stars, MIT, with the "LocalDocs" private chat-with-files feature. The release history on the repo page lists V3.0.0 (2 July 2024) as the most recent dated release shown, with 730 open issues. Maintenance momentum is unclear and should be verified on the Releases tab. — [GitHub](https://github.com/nomic-ai/gpt4all)
- Jan: 46.7k stars, Apache-2.0, on Windows, macOS, Linux, Microsoft Store and Flathub. Local server at localhost:1337, MCP support. — [GitHub](https://github.com/janhq/jan)
- LM Studio: free for personal use and, since July 2025, free for work. The app is not open source; its CLI and SDKs are MIT. The paid "Bionic" tier is Bionic+ at $20/month and Pro at $100/month (secondary source). — [LM Studio on X](https://x.com/lmstudio/status/1942628356924596567); [besk.tech](https://besk.tech/articles/lm-studio); [software-lifecycle.com](https://www.software-lifecycle.com/software/lm-studio)

### Inferences
- The planned stack (Gemma 4 E2B/E4B on device, Apache-2.0) is technically well supported. PocketPal (MIT) and AI Edge Gallery (Apache-2.0) are licence-compatible references or forks for the mobile runtime, including on-device embeddings for RAG.
- Layla shows that there is demand for offline characters on phones, but it targets roleplay, not study or career.

### Gaps
- Msty: no data gathered (pricing, licence).
- No download counts for PocketPal, Edge Gallery or Layla. The Play Store page did not render via fetch.
- Stars not retrieved for llama.cpp or LM Studio (closed source).

## Q5. Companion and character AI with emotional design (engagement drivers and criticisms)

### Takeaway
Companion AI drives very high engagement but carries severe regulatory, legal and financial risk in 2025–2026. Character.AI banned open-ended chat for under-18s, settled teen-death suits and filed for Chapter 11 in October 2026. Italy's Garante fined Replika's maker €5M. Moxie, the child companion robot, died when its maker shut down its cloud. Duolingo's mascot shows that guilt and emotion-based nudging works for retention but is widely criticised as manipulative. A student-facing empathic robot should avoid these patterns explicitly.

### Cited Findings
**Character.AI**
- Announced in October 2025 that open-ended chat would be removed for under-18 users, effective 25 November 2025, with in-house behavioural age assurance plus Persona. — [TechCrunch](https://techcrunch.com/2025/10/29/character-ai-is-killing-the-chatbot-experience-for-minors/?rand=23331); [Euronews](https://www.euronews.com/2025/10/30/characterai-bans-under-18s-from-interacting-with-chatbots-after-teen-suicide)
- Character.AI and Google agreed in January 2026 to mediate or settle wrongful-death and teen-harm suits. Kentucky (January 2026) and Pennsylvania (May 2026) sued. — [K-12 Dive](https://www.k12dive.com/news/characterai-google-agree-to-mediate-settlements-in-wrongful-teen-death-la/809411/); [softwareseni](https://www.softwareseni.com/character-ai-lawsuits-2026-what-happened-what-courts-are-examining-and-why-it-matters/) (secondary)
- Filed for Chapter 11 in Delaware (petition dated 12 October 2026), citing "significant legal, regulatory and operational headwinds" and high costs. Disney is the $20M stalking-horse bidder for a non-exclusive IP licence. 40 state attorneys general sought protections for user data in the sale. — [CNN](https://edition.cnn.com/2026/10/13/tech/character-ai-bankruptcy-filing); [CNBC](https://www.cnbc.com/2026/10/13/character-ai-chapter-11-disney-bid.html); [NBC News](https://www.nbcnews.com/tech/tech-news/characterai-files-bankruptcy-sell-assets-disney-20-million-rcna603174); [Forbes](https://www.forbes.com/sites/siladityaray/2026/10/13/characterai-files-for-bankruptcy-disney-bids-20-million-after-copyright-dispute/)
- User figures conflict: about 20M MAU per the CEO to the FT in 2025; a reported drop to about 12M by the October 2026 filing; a mid-2024 peak of about 28M. All via stats blogs. — [sqmagazine](https://sqmagazine.co.uk/character-ai-statistics/); [demandsage](https://www.demandsage.com/character-ai-statistics/) (secondary, unverified)

**Replika (Luka Inc.)**
- The Italian Garante fined Luka €5M (decision of 10 April 2025, announced 19 May 2025). Grounds: no legal basis for processing, inadequate privacy policy, and no age verification. A new investigation covers training across the system's lifecycle. Luka is appealing. — [Garante docweb 10132048](https://www.garanteprivacy.it/garante/doc.jsp?ID=10132048); [EDPB](https://www.edpb.europa.eu/news/ai-the-italian-supervisory-authority-fines-company-behind-chatbot-replika_en)
- The Garante had blocked Replika in Italy in February 2023. — [EDPB](https://www.edpb.europa.eu/news/ai-the-italian-supervisory-authority-fines-company-behind-chatbot-replika_en)
- The official site reports about 42.16M registered users (not active users). "Replika 2.0" (a full rebuild with proactive messages, memory and video calls) was reported in 2026 by secondary sources. — [replika.com llms.txt](https://replika.com/llms.txt); [aicompanionpick](https://aicompanionpick.com/replika-ai-current-status-2026) (secondary)

**Pi (Inflection)**
- In 2024 Inflection pivoted to enterprise after Microsoft hired its founders, and capped Pi usage. In 2026 it returned to consumers: Pi updates added a Daily Brief and check-ins (February 2026) and voice, memory and agentic reminders (July 2026). — [TechCrunch Aug 2024](https://techcrunch.com/2024/08/26/five-months-after-microsoft-hired-its-founders-inflection-adds-usage-caps-to-pi); [VentureBeat](https://venturebeat.com/ai/inflection-ai-returns-to-consumer-market-with-pi-journeys-after-microsoft-upheaval/); [borncity](https://borncity.com/news/inflection-ai-macht-chatbot-pi-zum-proaktiven-begleiter/)

**Moxie (Embodied)**
- The child companion robot (about $800) went dark when Embodied shut down in December 2024, because its "intelligence lives in the cloud". Children's distress was widely reported. Embodied released "OpenMoxie", a community-run local server, without support. — [Axios](https://www.axios.com/2024/12/10/moxie-kids-robot-shuts-down); [Popular Science](https://www.popsci.com/technology/moxie-robot-offline/); [AppleInsider](https://appleinsider.com/articles/24/12/20/moxie-robot-may-be-saved-by-a-last-minute-open-sourcing-effort); [OpenMoxie notice](https://docs.google.com/document/d/18hfHaWRlLjSBuVE8nXYUr58pxh35pt5-XvebN2WaJ2Y/mobilebasic)

**Duolingo mascot**
- Duolingo's own design writing describes Duo as persistent and emotional. Its head of design said the team deliberately showed Duo's emotional range, including anger. Critics label the guilt-based notifications manipulative or "dark patterns". — [design.duolingo.com](https://design.duolingo.com/writing/duo); [TU/e Cursor "Guilt-tripped by an owl"](https://cursor.tue.nl/en/opinion/alain-starke/guilt-tripped-by-an-owl); [The Decision Lab "Streak creep"](https://thedecisionlab.com/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification)
- In February 2025 the "Duo is dead" campaign showed the mascot as a viral marketing asset. — [Fortune](https://fortune.com/2025/02/12/duolingo-kills-duo-owl-mascot)

### Inferences
- What drives engagement: persistent memory, a proactive and personal voice, a consistent persona with an emotional range, and low-friction rituals (streaks, check-ins). What causes harm: open-ended intimacy with minors, guilt nudges, no age assurance, and cloud dependency (the Moxie failure mode).
- For the planned robot, an offline and open-source design directly removes the Moxie risk (no server to shut down) and much of the GDPR exposure that sank Replika in Italy. Since art students include minors (licei artistici), age-appropriate design and non-romantic, task-anchored empathy should be explicit design principles.
- I found no documented "Akinator-style guided questioning" mechanic in companion apps. It appears novel as an onboarding and interaction pattern in this context (inference, not verified).

### Gaps
- No primary data on engagement metrics (session length, retention) from companion apps. The "75 minutes/day" figure for Character.AI appears only on unverified stats blogs.
- The December 2026 outcome of the Character.AI asset sale is unconfirmed: a winning bidder was reported only by aggregator sites.

## Q6. Decentralised, P2P or community knowledge AI projects: do any target education or artists?

### Takeaway
Decentralised AI projects (Gaia/GaiaNet, Petals, Bittensor) focus on distributed inference or crypto-incentivised compute, not on a peer-to-peer shared document library for learners. Gaia comes closest, with "knowledge-base nodes" and a reported UC Berkeley teaching-assistant pilot, but it is crypto-tied. I found no project targeting artists. Existing local RAG tools sync at most a folder to a server, not peer to peer.

### Cited Findings
- Gaia (formerly GaiaNet) raised $10M in 2024 to build a decentralised network of nodes. Each node pairs a fine-tuned LLM with a domain knowledge base, grouped into "domains". It has rebranded as "a living knowledge system". — [CoinDesk press release](https://www.coindesk.com/press-release/2024/05/28/gaianet-secures-10m-to-build-a-decentralized-network-for-open-source-llm-and-ai-agent-challenging-centralized-ai-giants); [Gaia Medium](https://medium.com/@Gaianet.ai/gaias-rebrand-a-living-knowledge-system-63ff6ff049a7); [GaiaNet GitHub org](https://github.com/GaiaNet-AI)
- Gaia education claims: a UC Berkeley partnership for AI teaching assistants in CS and STEM courses (from promotional or press-style sources), plus a 13-lesson node course. — [MEXC article](https://www.mexc.com/learn/article/gaia-blockchain-artificial-intelligence-reshaping-the-new-landscape-of-decentralized-ai-ecosystems/1) (promotional); [Gaia Academy](https://academy.gaianet.ai/home)
- An independent paper studies verifying that Gaia nodes run the advertised model and knowledge base, which shows trust is an open problem in decentralised RAG. — [arXiv 2504.13443](https://arxiv.org/pdf/2504.13443)
- Petals (BigScience) shards large models across volunteer GPUs at about 1–2 tokens/s for a 176B model. Its 2026 public network health is unclear (the health widget was reported broken). — [Petals paper arXiv 2312.08361](https://arxiv.org/pdf/2312.08361); [sharedllm.org comparison](https://sharedllm.org/blog/sharedllm-vs-petals-vs-exo.html) (third party); [explainx](https://explainx.ai/blog/petals-distributed-llm-inference-revisited-july-2026)
- Bittensor's education activity is about learning to build subnets (Learn Bittensor hub; HackQuest ideathon, January 2026), not end-user education products. — [Chainwire](https://chainwire.org/2026/01/09/bittensor-teams-up-with-hackquest-to-launch-global-subnet-ideathon-and-learning-path/); [Learn Bittensor](https://guides.learnbittensor.org/subnets/understanding-subnets)
- Local RAG projects found in search (EdgeRAG, knowledge-rag, Langchain-Chatchat, Local_RAG_LLM) are single-machine. The nearest thing to "sync" is a script that mirrors a folder into an Open WebUI or AnythingLLM collection. None is peer-to-peer. — [EdgeRAG](https://github.com/mayursureshnair/EdgeRAG-Offline-AI); [Local_RAG_LLM](https://github.com/feranick/Local_RAG_LLM); [Langchain-Chatchat](https://ai-tldr.dev/tools/langchain-chatchat/)

### Inferences
- A non-crypto, local-first P2P library of documents and embeddings (for example on Hypercore, libp2p, IPFS or CRDT building blocks) aimed at a learning community appears unoccupied. This is an inference from search results, not exhaustive.
- Copyright is the main risk for P2P sharing of user-uploaded books and articles. Competing products avoid it by keeping uploads private (NotebookLM) or single-user (local RAG tools). Sharing open-licensed material, or only embeddings, notes and citations, would be safer. This is an inference; legal analysis is outside this research scope.

### Gaps
- No education- or arts-specific P2P knowledge projects were found. Terms such as "local-first", "Hypercore" or "libp2p" + RAG were not searched separately.
- Gaia's current node counts and the status of the Berkeley pilot are not verified by independent sources.

## Q7. Remaining gaps: does any product combine offline local LLM + shared community library + artist-specific tools + character interface?

### Takeaway
No product found combines all four. Each pillar has strong single-purpose competitors:
- Artist career and AI drafting: Callisto, Sketchar Artist Agent (cloud, paid)
- Cited document RAG: NotebookLM/Gemini Notebook (cloud, free/paid); Open Notebook, AnythingLLM, SurfSense (open source, desktop)
- Offline phone LLM: AI Edge Gallery, PocketPal (open source, generic)
- Companion character: Character.AI, Replika, Pi, Layla (cloud, except Layla; general purpose; regulatory baggage)

The combination, especially Italian-language, offline-first and with a community library, appears to be an open niche.

### Cited Findings
- Callisto and Sketchar provide artist-specific AI but are cloud subscriptions with no character, no offline mode and no study or RAG library. — [callisto.ltd](https://callisto.ltd/); [Sketchar blog](https://sketchar.io/blog/meet-sketchar-artist-agent-career-opportunities-matched-to-you-ready-to-apply-in-minutes)
- Open Notebook, SurfSense and AnythingLLM provide offline-capable cited RAG but are generic and desktop- or server-centred (AnythingLLM has an Android app). — [Open Notebook](https://github.com/lfnovo/open-notebook); [SurfSense](https://github.com/MODSetter/SurfSense); [AnythingLLM](https://github.com/Mintplex-Labs/anything-llm)
- AI Edge Gallery and PocketPal provide offline phone LLMs but no domain toolkit, character or shared library. — [Edge Gallery](https://github.com/google-ai-edge/gallery); [PocketPal](https://github.com/a-ghorbani/pocketpal-ai)
- Khoj offers custom agents with personas plus document search and phone or WhatsApp clients. It is the closest open-source "persona + RAG" product but is not artist-specific or phone-offline. — [Khoj](https://github.com/khoj-ai/khoj)
- Layla is the only offline mobile "character" app found, and it is roleplay-oriented and closed source. — [get-castmates.com](https://get-castmates.com/best-offline-ai-apps-iphone/)

### Inferences
- Strongest differentiation for the planned product, in order:
  1. Italian-first art context: Italian bandi sources, Accademie and licei curricula, art history in Italian.
  2. Offline and privacy-preserving by design. This is attractive after the Replika fine and the Character.AI collapse, and robust against Moxie-style shutdowns.
  3. A community library, provided copyright is handled.
  4. A non-manipulative, task-anchored character as onboarding and guide.
- Main competitive threats:
  - Callisto and Sketchar adding Italian coverage.
  - Gemini Notebook becoming the default study tool, given its 30M+ users and free access for students.
  - Users simply using ChatGPT or Claude for statements, which the grantcraft guide already recommends.
- Technical caveat: Gemma 4 E2B/E4B is a small model. Quality of long-form application writing and art-historical accuracy on device may lag cloud competitors. This is a likely weakness to test, not a verified finding.

### Gaps
- An exhaustive search of Italian app stores and Italian startups (e.g. "assistente AI per artisti", accademie di belle arti pilot projects) was not done. Small local competitors may exist.
- No market-size data (number of art students or artists in Italy) was gathered in this scope.
