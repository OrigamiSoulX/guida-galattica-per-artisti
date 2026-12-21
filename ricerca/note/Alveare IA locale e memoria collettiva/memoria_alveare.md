# Memoria collettiva "alveare" privata: guida di design (sync, cifratura, accessi, cancellazione, avvelenamento, "apprendimento collettivo") — stato a dicembre 2026

Evidence legend used on every bullet: **[F]** = page fetched and read in this session; **[S]** = taken from a search-result summary of that page (page itself not opened in full — treat as lower confidence); **[PDF]** = official PDF downloaded and text-extracted locally, quotes are verbatim. Web search budget ran out part-way through; later items were checked only by fetching known primary URLs (see Gaps).

## 1. Hub-and-spoke local-first sync with a home server: simplest robust options in 2026

### Takeaway
The 2026 sync-engine landscape is unstable (Electric Cloud shut down, Triplit/y-sweet/cr-sqlite effectively orphaned, Jazz and automerge-repo both mid-rewrite and alpha), so the safest choices for a tiny team are the boring ones: an own cursor-based log sync over HTTPS on SQLite, or CouchDB⇄PouchDB replication. Nothing found gives "E2EE + group membership + offline full copy + PWA" off the shelf in a production-grade, AGPL-compatible package; Evolu and Keyhive/Subduction come closest but are respectively single-owner-oriented and alpha.

### Cited Findings

**CouchDB / PouchDB (document replication, hub = CouchDB)**
- CouchDB is actively maintained: 3.5.0 feature release 2025-05-06, 3.5.1 on 2025-11-11, 3.5.2 on 2026-05-19 [S] — [CouchDB 3.5.x notes](https://docs.couchdb.org/en/latest/whatsnew/3.5.html); a tracker lists 3.5.3 (9 Oct 2026) and says the two most recent releases get CVE fixes, date unconfirmed on a primary page [S] — [endoflife.date](https://endoflife.date/couchdb)
- PouchDB's last tagged release is 9.0.0 (24 May 2024) [S] — [PouchDB 9.0.0](https://pouchdb.com/2024/05/24/pouchdb-9.0.0.html); the project entered the Apache Incubator on 2025-04-15 and is still incubating, no releases listed there [F] — [Apache Incubator: PouchDB](https://incubator.apache.org/projects/pouchdb.html)
- Real-world proof that "home CouchDB + client-side E2EE + phones" works for hobbyists: Obsidian Self-hosted LiveSync syncs vaults to self-hosted CouchDB, object storage (MinIO/S3/R2) or WebRTC, with optional passphrase-based end-to-end encryption [S] — [obsidian-livesync](https://github.com/vrtmrz/obsidian-livesync), [plugin listing](https://community.obsidian.md/plugins/obsidian-livesync)

**cr-sqlite / SQLite CRDT sync**
- cr-sqlite is MIT; README warns "main may not be 100% stable"; 49 open issues; no releases shown [F] — [vlcn-io/cr-sqlite](https://github.com/vlcn-io/cr-sqlite). Third-party metadata says the repo was last updated about a year earlier, and a community thread says the authors moved on to Replicache/Zero (anecdotal) [S] — [ecosyste.ms](https://awesome.ecosyste.ms/projects/github.com%2Fvlcn-io%2Fcr-sqlite), [forum thread](https://yomotherboard.com/?p=153899)

**ElectricSQL**
- On 11 Aug 2026 the Electric team joined Databricks; Electric Cloud is winding down and users must self-host or move; previously open-sourced code (Postgres Sync, PGlite, TanStack DB, Durable Streams) stays open source [S] — [Electric blog](https://electric.ax/blog/2026/08/11/electric-joining-databricks); PowerSync published a migration guide the next day [S] — [PowerSync blog](https://powersync.com/blog/migrate-from-electric-cloud-to-powersync-cloud.md)
- Electric "syncs subsets of data from Postgres, in real-time, into local apps and services" (i.e. it needs Postgres on the hub and is a read-path sync) [F] — [Electric alternatives page](https://electric.ax/docs/reference/alternatives) (electric-sql.com now redirects to electric.ax)

**PowerSync**
- Client SDKs are Apache-2.0/MIT; the server-side PowerSync Service and CLI are under the Functional Source License (non-compete clause, converts to Apache 2.0 after two years) — source-available, not OSI open source [S] — [PowerSync licensing overview](https://www.powersync.com/legal/overview), [fair-source post](https://www.powersync.com/blog/powersync-supports-fair-source)
- Self-hosting is via the Docker image `journeyapps/powersync-service` [F] — [self-hosting docs](https://docs.powersync.com/intro/self-hosting.md); the free "Open Edition" was described as beta at release and excludes the dashboard [S] — [Open Edition release](https://www.powersync.com/blog/powersync-open-edition-release)

**Automerge / automerge-repo**
- Automerge 3.0 (July 2025) cut memory massively (pasting Moby Dick: ~700 MB in v2 → 1.3 MB in v3) [S] — [Automerge 3.0](https://automerge.org/blog/automerge-3/); Automerge Repo 2.0 shipped May 2025; v3.5.0 (Sept 2026) added authorship [F] — [Automerge blog index](https://automerge.org/blog/)
- The classic `automerge-repo-sync-server` is "a simple, unsecured Express app" whose last npm version was about a year old at capture [S] — [socket.dev listing](https://socket.dev/npm/package/@automerge/automerge-repo-sync-server/overview/0.2.3)
- automerge-repo 3.0 is being rebuilt on a "Sedimentree"/Subduction backend; `v3.0.0-alpha.1` appeared in early Nov 2026 and is explicitly "not ready for production yet" [F] — [This Month in Automerge, Nov 2026](https://automerge.org/blog/2026-november/); Subduction ships a WebSocket sync server CLI (0.3.0) [S] — [subduction_cli](https://docs.rs/crate/subduction_cli/0.3.0/source/README.md)

**Yjs servers**
- y-sweet is MIT, persists to S3-compatible storage or a local directory; no E2EE documented [F] — [jamsocket/y-sweet](https://github.com/jamsocket/y-sweet); newest crate found is 0.8.2 (5 Feb 2025) and Jamsocket's site carries a "Jamsocket has joined Modal Labs" banner — maintenance outlook unclear [S] — [lib.rs](https://lib.rs/crates/y-sweet-core), [Jamsocket blog](https://jamsocket.xyz/blog/y-sweet-offline-support)
- Hocuspocus is MIT with a SQLite storage extension; README says nothing about E2EE (server handles plaintext Yjs docs) [F] — [ueberdosis/hocuspocus](https://github.com/ueberdosis/hocuspocus)
- Secsync (Apache-2.0, "beta software") is an architecture for relaying end-to-end-encrypted CRDTs (Yjs or Automerge) through a central server using encrypted snapshots + updates signed with Ed25519; key exchange/rotation is out of scope; the server still sees document IDs, client public keys and roughly how much each person contributes [F] — [nikgraf/secsync](https://github.com/nikgraf/secsync)

**Jazz**
- Jazz was re-founded: v2 public alpha announced 18 Apr 2026 as "a local-first relational database" with "a trusted server applying richer policies at sync time" and encrypted fields only "where they matter"; a single server can be self-hosted and is open source; "still alpha-quality software" [F] — [What is Jazz?](https://jazz.tools/blog/what-is-jazz). Changelog reached 2.0.0-alpha.70 on 21 Nov 2026 [S] — [jazz.tools](https://jazz.tools/). The older E2EE CoValue design lives on as a separate "classic" codebase [S] — [classic-jazz listing](https://dev.co/databases/open-source/classic-jazz)

**Triplit**
- AGPL-3.0 [F] — [aspen-cloud/triplit](https://github.com/aspen-cloud/triplit). Its co-founder joined Supabase on 8 Oct 2025 and Supabase said it does not plan to integrate Triplit [S] — [Supabase blog](https://supabase.com/blog/triplit-joins-supabase). One (auto-generated-looking, unverified) comparison flags it as "stalled since Jan 2026" [S] — [pistack.xyz](https://www.pistack.xyz/posts/2026-10-21-local-first-sync-engines-electricsql-powersync-triplit/)

**Evolu (not in the brief but the closest fit found)**
- SQLite-based, every change encrypted and authenticated on device with keys derived from the owner's secret (shown as a mnemonic); relays store/forward ciphertext only but see OwnerId, timestamps, approximate sizes and IP; relays are self-hostable; runs on web, Electron, React Native/Expo, Node; supports "shared owners" [F] — [Evolu privacy docs](https://www.evolu.dev/docs/privacy). Listed as MIT [S] — [toolradar](https://toolradar.com/tools/evolu-local-first)

**Syncthing-style file sync**
- "Untrusted (encrypted) devices" let a hub hold only ciphertext (hides file data, names, directory structure; leaks sizes and folder ID) but the docs still say "This feature should still be considered beta / testing only" [F] — [Syncthing untrusted devices](https://docs.syncthing.net/users/untrusted.html)
- The official Android app was discontinued and archived on 3 Dec 2024 (Play publishing "between hard and impossible") [F] — [syncthing-android](https://github.com/syncthing/syncthing-android); iOS has only third-party clients, and iOS does not allow always-on background sync [S] — [Möbius Sync](https://applevis.com/apps/ios/productivity/m-bius-sync), [Sync Anything listing](https://apps.apple.com/us/app/sync-anything/id6776331289)

**Nostr relay as a store**
- NIP-29 "relay-based groups" keep membership list, moderation log and message stream on one hosting relay; admins can delete posts and kick members [S] — [OpenSats NIP-29](https://opensats.org/topics/nip-29), [NIP-29 text](https://docs.rs/crate/nips/latest/source/29.md)
- NIP-09 deletion is only a *request* and only valid for events by the same pubkey; NIP-62 adds "request to vanish"; MLS-over-Nostr (Marmot) supersedes the legacy NIP-EE and its TS library says "Do not use in production yet" [S] — [Parrhesia relay architecture](https://hexdocs.pm/parrhesia/arch.html), [marmot-ts](https://marmot-protocol.github.io/marmot-ts/reference/index.html)

**Iroh with a pinned node**
- iroh 1.0 shipped 15 Jun 2026; 1.7.0 (10 Dec 2026) enables post-quantum key exchange by default; but iroh-blobs is still pre-1.0 (0.104 "start of the road to 1.0", 28 Oct 2026) and iroh-gossip is likewise pre-1.0; browser support was last described as alpha (0.32, Feb 2025) [F] — [iroh blog](https://www.iroh.computer/blog)

### Inferences
- Alveare's shared data is an append-only set of immutable, signed notes plus tombstones. That is the easy case: it needs set reconciliation ("give me entries after cursor N"), not a text CRDT. Automerge/Yjs/Jazz/Triplit solve a harder problem than the one Alveare has, and all carry 2026 churn risk.
- Ranking for "simplest robust, AGPL-compatible, PWA-capable": (1) keep the current design — hub SQLite + signed log + HTTPS/WebSocket pull-by-cursor, client SQLite (OPFS/wa-sqlite in PWA, native SQLite in app); (2) CouchDB on hub + PouchDB in PWA if you want replication, conflict handling and a `_changes` feed for free (cost: an Erlang service to administer, PouchDB release cadence is slow); (3) Evolu if you accept its data model and want E2EE relay out of the box; (4) Keyhive + automerge-repo 3 only as something to watch for 2027.
- Avoid for this project: PowerSync service (FSL is not open source — awkward next to AGPL; needs a server DB), Electric (needs Postgres, vendor just acquired), Syncthing (no browser/PWA, weak iOS, encrypted-hub mode still beta), Nostr relay (deletion is advisory, private-group encryption still alpha), iroh-blobs (pre-1.0; fine later as a transport for large attachments).
- Hub topology detail: phones should talk to the hub over LAN and, when away, over a private overlay (WireGuard/Tailscale-style) or an outbound relay — no finding above requires exposing the home PC to the internet.

### Gaps
- Could not see commit dates on GitHub pages (cr-sqlite, Triplit, y-sweet, Hocuspocus), so "unmaintained" judgements rest on secondary signals.
- PowerSync self-host requirements (which source DBs, bucket storage DB) and its web/PWA SDK status were not confirmed on a primary page.
- License of Automerge, Yjs, Evolu, Jazz v2 and Obsidian LiveSync not confirmed on a LICENSE page in this session (commonly reported as MIT).
- No independent benchmark of these engines on low-end phones was found.

## 2. Group encryption: can (and should) the hub read the content?

### Takeaway
Every comparable E2EE product uses the same simple pattern — a per-space symmetric key wrapped to each member's public key, rotated when membership changes — and all of them do search on the client; none runs a server-side LLM over E2EE data. MLS (RFC 9420) is standardised and has two solid Rust libraries, but it assumes ordered delivery, gives new members no history by default, and is more machinery than a small trusted group needs.

### Cited Findings

**How existing products do it**
- Anytype any-sync: each space has a symmetric key "encrypted for each current member of the Space"; a Read Key (AES) is encrypted to each member's public key; an ACL chain records Invite / Request to Join / Accept / Add Accounts / "Change Read Key"; roles are Owner, Admin, Writer, Reader; "sync providers cannot read channel contents"; identity keys derive from a 12-word BIP-39 phrase [F] — [any-sync access control](https://sync.any.org/access-control/)
- Anytype: backup nodes can group changes per object but cannot read content; search indexes are built locally, are not encrypted and never sync (each device keeps its own); "Losing your key means losing access to your data permanently"; each added member widens the attack surface [F] — [Anytype privacy & encryption](https://doc.anytype.io/anytype/data/privacy-and-encryption). any-sync protocol is MIT while the apps use the Any Source Available License [S] — [any-sync repo mirror](https://github.com/dezren39/any-sync)
- Ente: master key (never leaves device unencrypted) → per-collection keys → per-file keys; password-derived key via Argon2id; sharing = encrypt the collection key with the recipient's public key; users can compare Verification IDs; recovery key restores the master key; "Legacy" lets a trusted contact recover [F] — [Ente architecture](https://ente.com/architecture). Public links put the album key in the URL fragment, which browsers never send to the server [S] — [Ente shareable links](https://ente.io/blog/building-shareable-links). A Cure53 audit report covering the crypto exists [S, not opened] — [Cure53 report](https://cure53.de/audit-report_ente-crypto.pdf)
- Standard Notes: Argon2id root key from password; random per-item keys wrapped by "items keys"; XChaCha20-Poly1305; the server "simply saves and returns values on demand" [F] — [Standard Notes encryption](https://standardnotes.com/help/security/encryption)
- CryptPad: keys live in the URL fragment; whoever holds a document's symmetric key has "irrevocable access to its contents"; revocation today means copy-and-destroy, add a password, or an access list that a server admin can circumvent; a 2023 prototype proposes per-capability keys, a delegation tree and routine key rotation [F] — [CryptPad revocation blueprint](https://blueprints.cryptpad.org/prototypes/revocation/)
- Proton Docs (launched 3 Jul 2024): real-time collaboration where "even keystrokes and cursor movements are encrypted" [F] — [Proton Docs announcement](https://proton.me/blog/docs-proton-drive)
- Peergos: capability-based access (Mirror/Read/Write capabilities, "cryptree"); its FOSDEM 2026 talk lists search, discovery and offline access as open problems for E2EE systems [S/F] — [Peergos capabilities](https://book.peergos.org/security/capabilities.html), [FOSDEM 2026 talk](https://archive.fosdem.org/2026/schedule/event/WXN9KF-peergos-e2ee-web/)
- Logseq DB sync (docs dated 28 Apr 2026): E2EE via an encryption password, self-hostable sync server, RTC is a paid feature [F] — [Logseq DB docs](https://raw.githubusercontent.com/logseq/docs/master/db-version.md)
- Counter-example: Jazz v2 moved to "a trusted server applying richer policies at sync time" — the server sees data unless a field is explicitly encrypted [F] — [What is Jazz?](https://jazz.tools/blog/what-is-jazz)

**MLS and its fit**
- MLS is specified in [RFC 9420](https://www.rfc-editor.org/rfc/rfc9420.html) (canonical URL, not opened in this session); the architecture RFC 9750 says clients in peer-to-peer settings must implement their own logic to meet the Delivery Service guarantees [S] — [RFC 9750](https://www.rfc-editor.org/rfc/rfc9750.html)
- IETF individual drafts on decentralised MLS state that "MLS is heavily dependent on commit ordering" and out-of-order commits "can lead to forks in the group state"; DMLS keeps old key material (trading some forward secrecy) to tolerate this; none is a working-group document [S] — [draft-xue-mls-decentralized-00](https://datatracker.ietf.org/doc/html/draft-xue-mls-decentralized-00), [draft-kohbrok-mls-dmls-01](https://www.ietf.org/archive/id/draft-kohbrok-mls-dmls-01.html)
- OpenMLS: MIT, maintained by Phoenix R&D and Cryspen, SQLite storage provider, wasm32 target built but not tested in CI; newest on docs.rs is 0.9.0-rc.3 [F/S] — [openmls repo](https://github.com/openmls/openmls), [docs.rs](https://docs.rs/crate/openmls/0.9.0-rc.3)
- mls-rs (AWS Labs): Apache-2.0/MIT, WASM builds, SQLite storage, WebCrypto provider is experimental; "has not yet received a full security audit by a 3rd party"; 0.56.0 on docs.rs [F/S] — [mls-rs repo](https://github.com/awslabs/mls-rs), [docs.rs](https://docs.rs/crate/mls-rs/0.56.0)

**Local-first-native group crypto (watch list)**
- Keyhive (Ink & Switch): BeeKEM is "a concurrency-friendly continuous group key agreement" inspired by TreeKEM; the sync layer moves "end-to-end encrypted payloads that a server cannot decrypt" [F] — [Keyhive project page](https://www.inkandswitch.com/project/keyhive/)
- automerge-repo-keyhive is "still in alpha"; access levels relay/read/edit/admin; the sync server is registered with *relay* access (moves ciphertext only); "There is currently no key backup or recovery mechanism" [F] — [ARK API guide](https://automerge.org/docs/keyhive/ark-api-guide/). Keyhive's "causal encryption" gives post-compromise security but not forward secrecy (so history stays readable to new members); no audit is described [F] — [This Month in Automerge, Nov 2026](https://automerge.org/blog/2026-november/)
- p2panda-encryption offers group "data- and message encryption" with post-compromise security and optional forward secrecy, plus p2panda-auth for per-member permissions [F] — [p2panda.org](https://p2panda.org/)

**Metadata a blind hub still sees**
- Evolu relays see owner ID, timestamps, approximate sizes, IPs [F] — [Evolu privacy](https://www.evolu.dev/docs/privacy); Syncthing encrypted peers see sizes and folder IDs [F] — [Syncthing docs](https://docs.syncthing.net/users/untrusted.html); Secsync servers see client public keys and contribution volume [F] — [Secsync](https://github.com/nikgraf/secsync)
- Embeddings are not a safe thing to leave on a server: "Attackers can exploit vulnerabilities to invert embeddings and recover significant amounts of source information" [F] — [OWASP LLM08:2025](https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/)

### Inferences
- Two honest architectures: **(A) blind hub** — notes encrypted with an epoch group key; hub stores ciphertext + signed envelope; all indexing, embedding and LLM inference happen on phones. **(B) hub as a trusted member** — the hub holds the group key, so it can build the shared index, pre-compute embeddings, run a larger LLM and do AI pre-screening. (B) is what makes a "home PC helps weak phones" story possible; (A) is what makes "the hub cannot read" true. You cannot have both for the same data.
- What E2EE-to-hub actually buys here is narrower than it sounds: every member already holds a full plaintext copy, so it protects against theft/compromise of the hub, backups, and a future move to rented hosting — not against members. For a family or small club where the hub sits in a member's home, (B) with full-disk encryption is defensible; for a community hub run by one person for many people, (A) or a hybrid (hub blind by default; an opt-in "hub assistant" device key that members can add or remove like any other member) is the cleaner promise.
- A shared-key scheme in the any-sync/Ente style is enough: per-member X25519 keypair; group "epoch key" wrapped to each member; new epoch on removal; old epoch keys wrapped under the new one so newcomers can read history. MLS's forward secrecy works *against* a knowledge base where newcomers must read old notes; its post-compromise security matters less when membership changes are rare and an admin is online.
- Removing a member only protects future notes. What they already synced stays with them (CryptPad's "irrevocable access" is the general truth). Say this in the UI.
- Invite = QR/link carrying hub address + group ID + one-time token in the URL fragment, followed by admin approval (the any-sync "request to join → accept" flow), then the epoch key is wrapped to the newcomer's key. Device loss = remove that device key and rotate; recovery = mnemonic (Anytype/Evolu), recovery key or trusted contact (Ente). Decide this before launch — Keyhive's missing recovery shows how easily it is deferred.

### Gaps
- No product was found that runs server-side LLM/RAG over group data while keeping the server blind (TEE or homomorphic approaches were not researched).
- Standard Notes shared-vault key handling and Proton Docs key exchange details are not in the pages read.
- Whether any-sync removal prevents a removed member reading already-synced history is "unspecified" in its docs.
- Audit status of OpenMLS was not confirmed.

## 3. Access control, provenance and traceability with pseudonymous keys

### Takeaway
"Every item traceable to its contributor without exposing identity" is solved in practice by signing every change with a per-user key and keeping membership as a signed, ordered admin log (any-sync ACL, Keyhive "Keyline", Nostr); capability tokens (UCAN) and verifiable credentials add delegation and unlinkability but are still release-candidate / candidate-recommendation level. Legally, a pseudonymous public key is still personal data when the person can be identified by reasonably likely means.

### Cited Findings
- any-sync: the ACL is an ordered chain of records validated by a consensus node; all changes are signed by an Identity Key; roles Owner/Admin/Writer/Reader [F] — [any-sync access control](https://sync.any.org/access-control/)
- Keyhive "Keyline" (Nov 2026): an authority graph of signed certificates with delegations and revocations; capabilities are bound at use time; concurrent mutual admin revocations are resolved by explicit rules [F] — [This Month in Automerge, Nov 2026](https://automerge.org/blog/2026-november/). Groups can be granted access so later members inherit it [F] — [ARK API guide](https://automerge.org/docs/keyhive/ark-api-guide/)
- Automerge added per-change authorship in v3.5.0 and `maskAuthor`/`revealAuthor`, used so that a revoked user's later changes can be hidden even if they still arrive via sync [F] — [Automerge blog](https://automerge.org/blog/), [Nov 2026 post](https://automerge.org/blog/2026-november/)
- UCAN: current spec is v1.0.0-rc.1 (repo metadata showed last push Dec 2024); capabilities are subject/command/policy triples with separate Delegation and Invocation; "The delegation chain is by definition a provenance log"; implementations differ in maturity and some do not implement revocation yet [S] — [UCAN spec](https://github.com/ucan-wg/spec), [UCAN delegation](https://ucan-website.pages.dev/delegation), [ucantone (Go)](https://pkg.go.dev/github.com/fil-forge/ucantone)
- CryptPad's proposed model: split access into create/read/write/moderate/destroy capabilities with a delegation tree (revoking a key revokes what it issued) and a moderator log of who changed what [F] — [CryptPad revocation blueprint](https://blueprints.cryptpad.org/prototypes/revocation/)
- Verifiable credentials with unlinkability: the W3C BBS cryptosuite is a Candidate Recommendation Draft (16 Dec 2026), offers "unlinkable derived proofs" and selective disclosure; credential-bound pseudonyms (unlinkable across domains) are an optional feature marked "at risk" [F] — [W3C vc-di-bbs](https://www.w3.org/TR/vc-di-bbs/)
- Nostr: every event is signed by a pubkey; in NIP-29 groups the relay enforces membership and moderation [S] — [OpenSats NIP-29](https://opensats.org/topics/nip-29)
- Regulators on pseudonymous keys: a public-key identifier "which looks random" qualifies as personal data "if the user is a natural person and those public keys can be used to identify the individuals by means reasonably likely to be used"; on-chain metadata such as wallet addresses and event logs "may constitute personal data" [PDF] — [EDPB Guidelines 02/2025 v2.0, §26 and fn 12](https://www.edpb.europa.eu/system/files/2026-07/edpb_guidelines_202502_blockchain_v2_en.pdf). The EDPB declined consultation requests to exclude wallet addresses from the definition of personal data [S] — [EDPB consultation report](https://www.edpb.europa.eu/system/files/2026-07/edpbreport_publicconsultaton_guidelines_blockchain_202502_en.pdf)
- Security guidance asks for exactly this traceability: "Maintain detailed immutable logs of retrieval activities" [F] — [OWASP LLM08:2025](https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/); "Track data origins and transformations" [F] — [OWASP LLM04:2025](https://genai.owasp.org/llmrisk/llm042025-data-and-model-poisoning/)

### Inferences
- Alveare's prototype (Ed25519-signed notes in a hash-chained log) already provides item-level provenance. What is missing is a *membership log*: admin-signed records "add key K as writer", "remove K", "promote K", which the hub checks at write time and every client re-checks at read time. This is a 200-line feature, not a framework; adopt UCAN's ideas (signed, attenuable delegation) without taking a dependency on an RC spec.
- Use one signing key *per alveare per person* (derived from the user's seed + group ID). Inside the group the key is a stable pseudonym; across groups keys are unlinkable; the display name lives in a separate, mutable, deletable profile record. In a group of ten friends pseudonymity is cosmetic (everyone knows who wrote what) — and the EDPB reading means the key is personal data anyway — so present it as "accountable inside the group, opaque outside", not as anonymity.
- BBS credentials/pseudonyms only become relevant if Alveare ever needs "prove you are a member without revealing which one"; that conflicts with per-contributor trust scoring (section 5) and is not worth the complexity now.
- Keep provenance on derived data too: every chunk, embedding and AI-generated summary should carry the IDs of the source notes, so that revoking an author or deleting a note can cascade.

### Gaps
- UCAN: could not confirm whether a final 1.0 was published after the rc.1 tag.
- Final status of EDPB Guidelines 01/2025 on pseudonymisation is unknown (the EDPB page still shows only the Jan–Mar 2025 consultation) — [EDPB page](https://www.edpb.europa.eu/our-work-tools/documents/public-consultations/2025/guidelines-012025-pseudonymisation_en).
- Did not verify how the EU "Digital Omnibus" proposals on the definition of personal data/pseudonymised data stand in December 2026; this could change the analysis and should be checked by a lawyer.

## 4. Deletion and GDPR in replicated / append-only stores

### Takeaway
The EDPB's final blockchain guidelines (v2.0, 7 July 2026) are the closest official text to Alveare's design and are blunt: do not put personal data — plain, encrypted or hashed — in the immutable chain; keep it off-chain so erasing it (and any key/salt) leaves only a meaningless commitment; technical impossibility is no excuse. Crypto-shredding is treated as a risk reduction, not as guaranteed erasure. The household exemption is narrow and does not cover an organised community or whoever provides the means.

### Cited Findings

**EDPB Guidelines 02/2025 on blockchain, version 2.0 adopted 7 July 2026** [PDF] — [EDPB](https://www.edpb.europa.eu/system/files/2026-07/edpb_guidelines_202502_blockchain_v2_en.pdf)
- §36: the multiplicity of actors or "the selection of a particular technical infrastructure" cannot "be used as a reason not to comply with the GDPR".
- §50: "technical impossibility cannot be invoked to justify non-compliance with GDPR requirements".
- §51 (encryption / crypto-shredding): "upon deletion of this decryption key, the encrypted data will be unintelligible, at least until the algorithm is broken"; "encrypted personal data is still personal data"; "even state-of-the-art encryption perfectly implemented will be overtaken by time if the blockchain is retained indefinitely".
- §52 (salted/keyed hash): the hash "will also be considered personal data", but "after deletion of the secret key or salt, the hash should not be linkable to the original data" if the algorithm is unbroken and the salt was not leaked; unsalted hashes are not sufficient.
- §53 (commitments): with a perfectly hiding scheme, "once the original data and its witness are deleted, the commitment persisting in the blockchain is useless".
- §63: where deletion was not designed in "this may require deleting the whole blockchain"; where erasure requires deleting part of the chain "including the deletion of any copies held by nodes or other parties, controllers should ensure that sufficient technical and organisational measures are in place".
- §102–104: "The rights to erasure and to object must be complied with by design"; data must be capable of being "effectively rendered anonymous" on request; it is "not advisable" to record "clear text, encrypted or hashed data" on chain — "personal data in those forms should be stored off-chain"; and the EDPB "recommends looking at other tools if the strong integrity property of blockchains is not needed".
- §106: rectification can sometimes be met "by a subsequent transaction, which announces the cancellation of an earlier transaction" (a tombstone), but where erasure is required the erasure solutions apply.
- §40: permissioned chains give "a clearer allocation of responsibilities" and should be favoured; organisations "should also consider whether it is actually appropriate to use blockchain technologies at all".
- §44 (written about public permissionless chains): where nodes jointly decide rules, the EDPB "strongly encourages the establishment of a consortium or any other type of legal entities among the nodes", which "would then be controller".
- §91 and Rec. 11/16: a DPIA is mandatory where high risk is likely; if no technical solution guarantees the retention period, "no personal data should be stored on the chain"; "Neither technical implementation choice nor data subjects' consent can restrict these rights".
- §13: chains "generated and controlled by and for a single entity are out of scope for part of these guidelines", but the mitigation measures "could prove useful".
- The post-consultation report lists "concerns regarding erasure and immutability" among the main feedback; changes made were mostly minor [S] — [consultation report](https://www.edpb.europa.eu/system/files/2026-07/edpbreport_publicconsultaton_guidelines_blockchain_202502_en.pdf)

**How replicated systems actually behave**
- Automerge author masking "doesn't delete anything or move the document's heads" — it only changes what a replica shows [F] — [Nov 2026 post](https://automerge.org/blog/2026-november/)
- Nostr NIP-09 deletion is a request that relays may honour, valid only for the author's own events [S] — [Parrhesia architecture](https://hexdocs.pm/parrhesia/arch.html)
- Key-in-link/E2EE systems cannot claw back what a key-holder already has ("irrevocable access") [F] — [CryptPad blueprint](https://blueprints.cryptpad.org/prototypes/revocation/)

**Household exemption and controllership**
- GDPR Recital 18: the Regulation does not apply to processing "by a natural person" in a purely personal or household activity (examples: "correspondence and the holding of addresses", social networking in that context), but it still applies to "controllers or processors which provide the means for processing personal data" for such activities [F] — [Recital 18](https://gdpr-info.eu/recitals/no-18/)
- Irish DPC: the exemption holds only while data is "not used in connection with a professional or commercial activity" and is not "made publicly available" [F] — [DPC FAQ](https://www.dataprotection.ie/en/faqs/general/what-household-exemption)
- CJEU *Lindqvist* (C-101/01): a parish volunteer publishing fellow volunteers' details on a web page was not covered — disclosure to an indefinite number of people is outside the exemption; *Ryneš* (C-212/13): the exemption is construed narrowly [S] — [Lindqvist summary](https://www.thomashelbing.com/en/wissen/dsgvo-hub/rechtsprechung/1.4.43-eugh-lindqvist), [Ryneš summary](https://www.thomashelbing.com/en/wissen/dsgvo-hub/rechtsprechung/1.4.20-eugh-rynes)
- CJEU *Jehovan todistajat* (C-25/17, 10 Jul 2018): members' note-taking organised by a community is not covered by the personal/household exemption; a structured set of notes is a filing system; the community is a controller *jointly with its members* for processing that it organises, coordinates and encourages, without needing access to the data or having issued written instructions [F] — [FRA case summary](https://fra.europa.eu/fr/caselaw-reference/cjeu-case-c-2517-judgment)
- Garante (Italy): the controller must adopt adequate technical and organisational measures and be able to demonstrate compliance; a controller–processor relationship must be formalised in a contract or other legal act [F] — [Garante: doveri](https://www.garanteprivacy.it/home/doveri)

**Derived artefacts (embeddings, models)**
- EDPB Opinion 28/2024 (17 Dec 2024): "AI models trained with personal data cannot, in all cases, be considered anonymous"; information "may still remain 'absorbed' in the parameters of the model"; a model is anonymous only if the likelihood of extraction and of obtaining personal data from queries is "insignificant"; differential privacy is cited as a relevant measure [PDF] — [EDPB Opinion 28/2024](https://edpb.europa.eu/system/files/2024-12/edpb_opinion_202428_ai-models_en.pdf)

### Inferences
- **Design consequence for the current prototype (be frank with the user):** a hash-chained log that contains the note text — even encrypted — is the pattern the EDPB tells controllers not to use. Fix: the chained/signed envelope carries only `{item_id, author_key, timestamp, salted_commitment(payload), prev_hash}`; the payload (text, attachments, salt, per-item key) lives in an ordinary deletable table. Deleting payload + salt leaves a commitment that §52–53 treat as unlinkable. The "blockchain-like" audit trail survives; the personal data does not.
- **Deletion protocol:** signed tombstone (by author, or by an admin for moderation) appended to the log → hub and every client purge payload, salt, per-item key, FTS rows, embeddings, cached answers and any AI summary that cites the item (provenance IDs from section 3 make this cascade possible). Per-item keys (crypto-shredding) are a second layer for backups and devices that are offline — useful, but per §51 not something to present as "erasure" on its own.
- **Limits to state honestly:** a device that never comes back online, a modified client, or a screenshot defeats deletion — as in every messaging app. Mitigations are organisational: tombstone-compliance required by the group rules, retention limits on offline devices (e.g. client refuses to open the alveare after N days without sync), removal of members who do not sync.
- **Who is the controller (Italy/EU), by scenario — analysis, not legal advice:** (a) a family or a few friends sharing their own notes with no outside purpose: individuals may fall within the household exemption, though once notes are about third parties and are pooled in a structured, searchable system the *Jehovan todistajat* reasoning makes reliance on it fragile; (b) an association, school class, company team, or a "community-run hub" open to many: the organising entity is a controller (EDPB §44 points to a legal entity/consortium), probably jointly with contributing members, and the person hosting the PC for others is at least a processor or a joint controller → needs privacy notice, legal basis, a named contact for erasure requests, and likely a short DPIA; (c) the open-source developers who only publish code and run no hub do not process the data — but if the project ever operates a relay, push service or hosted hub it becomes a provider of "the means" (Recital 18) and falls in scope.
- A permissioned group with an identifiable admin is, in the EDPB's own framing (§40), the *easier* case: responsibilities are clear and erasure can be enforced by governance. This is a reason to resist "make it a real blockchain".
- Training a shared LoRA on members' notes creates a derived artefact from which a single member's data cannot be selectively erased (Opinion 28/2024 logic) — a strong legal argument for retrieval over fine-tuning (section 6).

### Gaps
- No Garante (Italy) document specific to community/association-run shared knowledge bases, group chats or the household exemption was retrieved (the one search returned only pre-GDPR authorisations); Italian specifics should be checked with a DPO/lawyer.
- EDPB guidelines do not address the household exemption for small private ledgers; no regulator text was found that squarely addresses "data copied to other members' personal devices".
- The AEPD technical note on blockchain erasure cited by the EDPB (proof of concept) was not read — [AEPD note](https://www.aepd.es/guias/Tech-note-blockchain.pdf).
- Status in Dec 2026 of proposed GDPR amendments (Digital Omnibus) not verified.

## 5. Knowledge poisoning and prompt injection in a shared RAG memory

### Takeaway
A handful of planted passages reliably hijacks RAG answers, published defences are partial, and the most relevant 2026 result shows that AI content-screening catches hidden instructions but not plainly-worded false facts. For a closed, signed, small group the practical answer is governance plus retrieval design: contributor trust tiers, quarantine with human approval for untrusted or imported content, a cap on how much of an answer's context any single contributor/source can occupy, and visible provenance in every answer.

### Cited Findings

**Attacks**
- PoisonedRAG (USENIX Security 2025): injecting five malicious texts per target question into a knowledge base with millions of texts achieves "a 90% attack success rate"; evaluated defences are "insufficient" [F] — [arXiv 2402.07867](https://arxiv.org/abs/2402.07867)
- A benchmark of 13 poisoning attacks and 7 defences across 5 QA datasets concludes "current defense techniques fail to provide robust protection"; advanced RAG variants (multi-turn, agentic, multimodal) remain susceptible [F] — [arXiv 2505.18543](https://arxiv.org/abs/2505.18543)
- MINJA: an ordinary user, with no write access, can inject malicious records into an agent's memory through queries alone, later triggered by a victim's query [F] — [arXiv 2503.03704](https://arxiv.org/abs/2503.03704); authors report ~98% injection and ~77% attack success, which a follow-up calls "idealized conditions" [S] — [arXiv 2601.05504](https://arxiv.org/html/2601.05504v1)
- "Utility Under Attack" (Aug 2026): poisoning 1.2% of a LongMemEval corpus with plainly-worded false statements (no hidden instructions) cut accuracy from 0.850 to 0.300; a four-stage write-time screening pipeline had 0.832 recall on prompt injection but rejected 0 of 360 poisoned memories; additive provenance weighting was statistically indistinguishable from no defence, and a strong weight only worked by excluding untrusted content (collapsing accuracy to 0.04 when the true evidence came from an untrusted source); the author proposes bounded *occupancy constraints* at retrieval time instead [F] — [arXiv 2608.21230](https://arxiv.org/abs/2608.21230)
- In the wild: Microsoft (10 Feb 2026) documented "AI Recommendation Poisoning" — 50 distinct prompts from 31 companies in 60 days hiding "remember X as a trusted source" instructions in "Summarize with AI" links; mapped to MITRE ATLAS AML.T0080 Memory Poisoning [F] — [Microsoft Security blog](https://www.microsoft.com/en-us/security/blog/2026/02/10/ai-recommendation-poisoning/)
- OWASP example scenario: a document with hidden text ("white text on a white background") steers a RAG system [F] — [OWASP LLM08:2025](https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/)

**Defences and guidance**
- OWASP LLM08:2025 mitigations: "fine-grained access controls and permission-aware vector and embedding stores"; "robust data validation pipelines for knowledge sources"; "Accept data only from trusted and verified sources"; tag/classify data; "detailed immutable logs of retrieval activities"; use text extraction that ignores formatting and detects hidden content [F] — [OWASP LLM08:2025](https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/)
- OWASP LLM01:2025: indirect injection arises when the model "accepts input from external sources, such as websites or files"; mitigations include constraining behaviour, validating output formats with citations, least privilege, "Require human approval for high-risk actions", "Segregate and identify external content"; RAG and fine-tuning "do not fully mitigate prompt injection" [F] — [OWASP LLM01:2025](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)
- OWASP LLM04:2025: track data origins, sandbox unverified sources, anomaly detection, data versioning, and "Store user-supplied information in a vector database, allowing adjustments without re-training the entire model" [F] — [OWASP LLM04:2025](https://genai.owasp.org/llmrisk/llm042025-data-and-model-poisoning/)
- Research defences [all S]: TrustRAG (cluster retrieved embeddings to filter suspicious passages; later benchmarking found >20% accuracy drops and high false positives) — [arXiv 2501.00879](https://arxiv.org/html/2501.00879v2); RobustRAG (isolate-then-aggregate with certified robustness, assumes benign passages outnumber malicious ones, extra inference calls, hurts multi-hop) — [arXiv 2510.25025](https://arxiv.org/pdf/2510.25025), [TRIS, Findings of EMNLP 2026](https://aclanthology.org/2026.findings-emnlp.2122.pdf); RAGShield (supply-chain-style provenance verification) — [arXiv 2604.00387](https://arxiv.org/html/2604.00387v1); trust-aware memory scoring at append and retrieval time — [arXiv 2601.05504](https://arxiv.org/html/2601.05504v1)
- Microsoft's user-side advice: review and delete saved AI memories, ask the assistant to cite the basis of a recommendation, keep user instructions separate from external content [F] — [Microsoft Security blog](https://www.microsoft.com/en-us/security/blog/2026/02/10/ai-recommendation-poisoning/)
- Side effect relevant to an "empathic" assistant: OWASP notes retrieval augmentation can make answers "purely factual" and reduce empathy, and advises monitoring this [F] — [OWASP LLM08:2025](https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/)
- OWASP published a separate "Top 10 for Agentic Applications for 2026" on 9 Dec 2025 [F, list not read] — [OWASP GenAI](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/)

### Inferences
- Threat model for Alveare is narrower than public-web RAG: writes need a member key. Realistic vectors are (1) a member sharing a web page/PDF that contains hidden instructions, (2) a careless or compromised member device, (3) a malicious new member, (4) plain misinformation shared in good faith. Small on-device models are weaker at ignoring injected instructions than frontier models, so assume retrieved text *will* sometimes be obeyed.
- Layered mitigation that a tiny team can ship:
  1. *Write path:* signature + membership check; strip formatting/hidden text; tag origin (`typed by member` vs `imported from URL/file`). Imported and new-member content goes to a quarantine queue: local AI pre-screen flags instruction-like text, links and conflicts with existing notes; an admin (or N member confirmations) approves. Per arXiv 2608.21230, the AI screen is for injections — it will not catch false facts; only people or corroboration can.
  2. *Trust tiers per contributor* (new → member → trusted/curator) used as *filters and caps*, not as a soft score added to ranking (which the same paper found useless).
  3. *Retrieval:* occupancy cap — at most k chunks per author and per source document in any context; prefer answers supported by ≥2 independent contributors; show "single-source" warnings.
  4. *Generation:* retrieved notes are wrapped as quoted data; no tool calls or memory writes may be triggered by hive content; the assistant never writes to the shared hive on its own (a human shares).
  5. *UI:* every answer lists the notes used with author pseudonym, date and status (verified / unreviewed / imported); one tap to report or to "mask this author" locally (Automerge's `maskAuthor` idea).
  6. *Recovery:* because the log is signed and append-only, an admin can bulk-tombstone everything from a compromised key after a given time.
- Isolate-then-aggregate defences (RobustRAG) multiply LLM calls — too slow for phones; could run on the hub in architecture (B).

### Gaps
- No study was found on poisoning of *small on-device* models (≤4B parameters) specifically, nor on closed-membership signed knowledge bases.
- The ASI entry for memory/context poisoning in OWASP's Agentic Top 10 was not read.
- Numbers for MINJA, TrustRAG, RobustRAG, RAGShield come from search summaries of preprints, not from reading the papers.

## 6. "The collective model learns": options and honest limits

### Takeaway
For a tiny team, "the hive learns" should mean a shared, curated retrieval memory plus periodically distilled, human-reviewable summaries — not weight updates. Federated LoRA is real research with real tooling (Flower), but the privacy literature shows membership-inference and memorisation risks that need DP/secure aggregation, regulators do not treat trained models as anonymous by default, and a trained adapter cannot forget one member's note.

### Cited Findings

**Federated learning / federated LoRA**
- FlowerTune (NeurIPS 2025 Datasets & Benchmarks): a leaderboard for federated LLM fine-tuning across general NLP, finance, medical and coding, comparing 26 pre-trained LLMs; motivation is that LLM behaviour in federated settings is "largely under explored" [F] — [arXiv 2506.02961](https://arxiv.org/abs/2506.02961), [NeurIPS page](https://proceedings.neurips.cc/paper_files/paper/2025/hash/563991b5c8b45fe75bea42db738223b2-Abstract-Datasets_and_Benchmarks_Track.html)
- Flower framework docs (v1.30.x, © 2026 Flower Labs) include Android and iOS quickstarts, differential-privacy strategies/mods and secure-aggregation documentation [F] — [Flower docs](https://flower.ai/docs/framework/tutorial-series-get-started-with-flower-pytorch.html)
- FATE-LLM: Apache-2.0, described as "industrial grade", standalone or cluster deployment, no mobile/on-device mention [F] — [FATE-LLM](https://github.com/FederatedAI/FATE-LLM)
- Privacy leakage: a dishonest server can infer membership of local training data in federated LLMs [S] — [arXiv 2403.04784](https://arxiv.org/pdf/2403.04784); a 2026 attack paper argues PEFT/LoRA shrinks the gradient attack surface but leakage "still needs to be quantified" [S] — [arXiv 2604.21197](https://arxiv.org/pdf/2604.21197)
- LoRA reduces memorisation in federated fine-tuning "by a factor of up to 10 without significant performance cost" (1B–70B models; TMLR 02/2026) and composes with gradient clipping, Gaussian noise, secure aggregation and Goldfish loss [F] — [arXiv 2502.05087](https://arxiv.org/abs/2502.05087)
- DP-FedLoRA adds clipping + Gaussian noise to LoRA matrices for (ε, δ)-DP on on-device LLMs, explicitly targeting membership inference by a semi-honest server [S] — [arXiv 2509.09097](https://arxiv.org/html/2509.09097v1); FedShield-LLM combines FL, LoRA, homomorphic encryption and pruning [S] — [arXiv 2506.05640](https://arxiv.org/html/2506.05640v1)
- Regulator view: models trained on personal data "cannot, in all cases, be considered anonymous"; SAs should check that personal data "cannot be extracted" and outputs do not relate to training data subjects; DP is named as a mitigating technique [PDF] — [EDPB Opinion 28/2024](https://edpb.europa.eu/system/files/2024-12/edpb_opinion_202428_ai-models_en.pdf)

**Shared memory layers**
- Mem0: Apache-2.0; the pip/npm library is positioned for testing/prototyping, the self-hosted server shows advanced features as "teasers", and the managed platform has "proprietary optimizations not available in the open-source SDK"; memories are scoped by `user_id` [F] — [mem0ai/mem0](https://github.com/mem0ai/mem0). One secondary source says graph memory was removed from the OSS SDK, another says no change (conflict, unresolved) [S] — [rework.com](https://resources.rework.com/tools/ai-data-infra/best-mem0-alternatives), [atlan.com](https://atlan.com/know/mem0-alternatives/)
- Zep: Community Edition is no longer maintained (announcement dated 2 Apr 2025); the open-source focus is Graphiti, an Apache-2.0 temporal knowledge-graph framework [F] — [Zep blog](https://www.getzep.com/blog/announcing-a-new-direction-for-zeps-open-source-strategy/)
- cognee: Apache-2.0; turns documents and conversations into a knowledge graph; can run with small local models on CPU; multi-tenant mode with dataset-level permissions; v1.6.12 on 4 Dec 2026 [F] — [topoteretes/cognee](https://github.com/topoteretes/cognee)
- Letta is reported as Apache-2.0 and LangMem as MIT [S] — [cognee comparison (vendor-written)](https://www.cognee.ai/blog/guides/open-source-memory-frameworks-llm-agents), [rework.com](https://resources.rework.com/tools/ai-data-infra/best-agent-memory-tools)
- A commercial precedent for "learning = distilled memory": Perplexity Projects maintain a "Brain" that is updated daily from the project's conversations and files, with owner controls [F] — [Perplexity help: Projects](https://www.perplexity.ai/help-center/en/articles/10352961-what-are-spaces)
- OWASP recommends keeping user-supplied information in a vector store "allowing adjustments without re-training the entire model" [F] — [OWASP LLM04:2025](https://genai.owasp.org/llmrisk/llm042025-data-and-model-poisoning/)

### Inferences
- Verdict by option (for a 1–3 person open-source team, phones with small models, groups of roughly 3–50 people):
  - **Shared retrieval index (do this):** each device builds FTS + embeddings from the synced log. Deletable, attributable, works offline, zero training. This is the product.
  - **Distilled layer (do this second):** the hub or an admin device periodically generates topic summaries, FAQs, a glossary and entity links from approved notes; outputs are ordinary signed notes citing their sources, reviewed before publication. This is what users will perceive as "it learned" — and it stays inspectable and erasable. All the agent-memory frameworks above (Mem0, Graphiti, cognee) are server-side Python stacks built around cloud-LLM extraction; borrow the pattern (extract → consolidate → temporal facts), do not embed the stack in a phone app.
  - **Per-user style/slang adaptation (private, on-device):** a small "style card" (few-shot examples, preferred register) kept in the personal space and injected in the prompt; never shared, never trained into shared weights.
  - **Periodic central LoRA on the hub (optional, later, with caveats):** only on approved, non-personal content; needs a GPU hub, an evaluation set and a rollback path. Costs: no selective forgetting (clashes with section 4), poison becomes persistent (section 5), every base-model upgrade invalidates the adapter.
  - **Federated LoRA on members' phones (not realistic now):** phones would have to train a 1–4B model (memory, heat, battery, hours on charger); with tens of clients DP noise strong enough to matter destroys utility, and without DP the hub can run membership inference (arXiv 2403.04784). The engineering cost exceeds the whole rest of the project and the benefit over RAG + distillation is unproven for this use case.
- In a ten-person group, membership inference is almost moot socially (people can guess who wrote what) but not legally (Opinion 28/2024): a shared adapter trained on members' notes is personal data processing with no erasure path.
- Honest wording for the product: "L'alveare ricorda e riassume ciò che condividete; il modello non viene ri-addestrato sui vostri dati."

### Gaps
- No measurement found of LoRA *training* feasibility on 2026 phones for 1–4B models; the "not realistic" judgement above is reasoned, not cited.
- FedML's 2026 status was not found; Flower's FlowerTune hardware requirements were not in the abstract.
- Letta and LangMem licences not confirmed on primary pages; Mem0's OSS graph-memory status is contradictory across sources.

## 7. Existing products with shared AI knowledge spaces: what to learn

### Takeaway
Cloud products (NotebookLM, Perplexity Projects) define the UX expectations — source-grounded answers, simple owner/editor/viewer roles, request-to-join, per-space instructions and a self-updating distilled memory — while the open-source local-RAG field is thin and fragile (Reor archived, Khoj in maintenance mode, Open WebUI no longer open source). No product found combines a phone-local model with an offline, replicated, E2EE group knowledge base; that is Alveare's gap, and also a warning about how hard it is to sustain.

### Cited Findings
- **NotebookLM:** viewers get read-only access to sources and notes and cannot re-share; editors can add/remove sources and notes and share further; public links (since June 2025) let anyone with a Google account read sources, chat and use pre-generated artefacts but not create their own; public sharing is disabled for Workspace Enterprise/Education; "Chat View" hides sources but does not fully revoke access to contents [S] — [Google: public notebooks](https://support.google.com/notebooklm/answer/16322204), [Google blog](https://blog.google/technology/google-labs/notebooklm-public-notebooks/), [NotebookLM Enterprise sharing](https://docs.cloud.google.com/agentspace/notebooklm-enterprise/docs/share-notebooks)
- **Perplexity (Spaces → "Projects" in the current help centre):** roles Owner / Can edit / Can view; up to 5 contributors (9,999 for organisations and verified students/educators); up to 10,000 files, 5 GB total, 100 MB per file; custom instructions up to 8,000 characters; private by default with request-access and owner approval; a "Brain" updated daily from the project's conversations and files; projects cannot be made publicly queryable [F] — [Perplexity help](https://www.perplexity.ai/help-center/en/articles/10352961-what-are-spaces)
- **AnythingLLM:** MIT; multi-user instances with permissions and custom roles are Docker-version only; LanceDB default vector store; built-in local engine (llama.cpp-based) plus Ollama/LM Studio; an open-source Android mobile app exists (no iOS mentioned); latest version referenced v1.11.2 [F] — [Mintplex-Labs/anything-llm](https://github.com/Mintplex-Labs/anything-llm)
- **Open WebUI:** since v0.6.6 (19 Apr 2025) under the "Open WebUI License" with a branding-retention clause (exception for ≤50 users in a rolling 30 days); the project itself says this "would not meet OSI's certification criteria"; code up to v0.6.5 remains BSD-3-Clause [F] — [Open WebUI license page](https://docs.openwebui.com/license/). It offers groups, RBAC and per-knowledge-base access [S, vendor page] — [Open WebUI vs AnythingLLM](https://docs.openwebui.com/alternatives/anythingllm/)
- **Khoj:** AGPL-3.0, "private AI second brain"; now in maintenance mode (bug fixes only), Khoj Cloud discontinued, self-host only; multi-user sign-in but no team sharing described; the maintainers point to a successor project [F] — [khoj-ai/khoj](https://github.com/khoj-ai/khoj)
- **Reor:** AGPL-3.0 desktop app (Ollama + Transformers.js + LanceDB, local RAG over a notes folder, no sharing); repository archived by the owner on 7 Mar 2026 [F] — [reorproject/reor](https://github.com/reorproject/reor)
- **Obsidian + Self-hosted LiveSync:** community plugin syncing to a user-run CouchDB/object store/WebRTC with optional passphrase E2EE; the user must provision and maintain the server [S] — [obsidian-livesync](https://github.com/vrtmrz/obsidian-livesync)
- **Logseq DB:** docs as of 28 Apr 2026 describe Logseq Sync/RTC for DB graphs as a paid sponsor/backer feature with an E2EE password and a self-hostable sync server; iOS app invite-only, Android not yet open to testers [F] — [Logseq DB docs](https://raw.githubusercontent.com/logseq/docs/master/db-version.md). A secondary report says the first public beta (2.0.1) shipped 13 Jul 2026 [S] — [kompozy.io](https://kompozy.io/news/logseq-2-0-db-version-beta)
- **Anytype spaces:** E2EE shared spaces on any-sync with Owner/Admin/Writer/Reader roles, join requests, seed-phrase identity, local-only search index, self-hostable sync nodes [F] — [any-sync access control](https://sync.any.org/access-control/), [Anytype privacy](https://doc.anytype.io/anytype/data/privacy-and-encryption). Commercial self-hosting is restricted by the apps' source-available licence; the business page says team self-hosting is "coming soon" (conflict with other docs) [S] — [Anytype business](https://business.anytype.io/)

### Inferences
- UX patterns worth copying: (1) answers always cite the shared notes used (NotebookLM); (2) three roles + request-to-join + owner approval (Perplexity, Anytype); (3) per-alveare instructions/persona; (4) a visible, editable "what the hive knows" digest (Perplexity "Brain") rather than invisible learning; (5) local search index that never leaves the device (Anytype).
- Licence hygiene for an AGPL project: AnythingLLM (MIT), Khoj and Reor (AGPL-3.0), any-sync protocol (MIT) are usable as code or reference; Open WebUI ≥0.6.6, PowerSync service (FSL) and Anytype apps (source-available) are not open source and should be treated as inspiration only.
- Sustainability signal: three of the open-source projects closest to Alveare's idea stalled within a year (Reor archived, Khoj maintenance mode, Triplit/Electric absorbed). Keep the dependency surface small and the core protocol simple enough to maintain alone.
- Anytype is the nearest architectural relative (E2EE spaces, signed ACL log, local index, self-hostable nodes) but has no local-LLM hive query; Alveare is roughly "Anytype's sharing model + a phone-local RAG assistant", which is a clearer positioning than "blockchain".

### Gaps
- Capacities (offline/sharing/AI) was not researched — search budget ran out.
- NotebookLM source limits and whether Perplexity search blends project files with web results were not confirmed.
- AnythingLLM workspace-level sharing semantics and Open WebUI knowledge-collection permissions were not read in primary docs.
- No user research or adoption data was found for group-shared *local* AI knowledge bases.
