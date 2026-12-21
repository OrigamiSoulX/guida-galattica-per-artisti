# Open-source building blocks for "Guida galattica per artisti" (state as of mid-December 2026)

Method note: research done 14 Dec 2026 through web search and fetches of primary pages (Hugging Face model cards, gemma.ai model card, official docs, GitHub issue/PR pages surfaced by search). **The GitHub API and github.com were blocked in this session (HTTP 403 from the session proxy), so live star counts and "latest release" dates could NOT be collected for any repository.** Where a release date or version is given below it comes from a cited page, not from GitHub directly. Every number has a source; anything without a source is in "Gaps".

## 1. On-device LLM inference runtimes (Android, iOS, browser, desktop): which run Gemma 4 / Qwen3.5, and how fast?

### Takeaway
For Gemma 4 E2B/E4B, Google's **LiteRT-LM** is the best-documented runtime in Dec 2026. It covers Android, iOS, Web (WebGPU via LiteRT-LM.js), Windows/macOS/Linux and Raspberry Pi with one `.litertlm` file family, and Google publishes reproducible benchmark tables. **llama.cpp** (GGUF) is the universal fallback and the only runtime clearly running *both* Gemma 4 and Qwen3.5 everywhere. Browser support for Gemma 4 exists in WebLLM and LiteRT-LM.js. WebLLM's Qwen3.5 support is in flux. Flagship phones decode E2B at ~50 tok/s; mid-range phones reach ~5–11 tok/s.

### Cited Findings
**LiteRT-LM (Google AI Edge), Gemma 4 E2B official benchmark table** (1024 prefill / 256 decode tokens, 2048 context; TTFT excludes load time) — [litert-community/gemma-4-E2B-it-litert-lm](https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm):
| Device | Backend | Prefill tok/s | Decode tok/s | TTFT s | Memory MB | File MB |
|---|---|---|---|---|---|---|
| Galaxy S26 Ultra | CPU | 557 | 46.9 | 1.8 | 1733 | 2583 |
| Galaxy S26 Ultra | GPU | 3,808 | 52.1 | 0.3 | 676 (CPU RAM) | 2583 |
| iPhone 17 Pro | CPU | 532 | 25.0 | 1.9 | 607 | 2583 |
| iPhone 17 Pro | GPU | 2,878 | 56.5 | 0.3 | 1450 | 2583 |
| MacBook Pro M4 Max | WebGPU (browser) | 4,853 | 73 | 1.09 | ~1800 (GPU) | 2341 |
| Intel Lunar Lake (Windows) | CPU / GPU | 435 / 3,751 | 29.8 / 48.4 | 2.39 / 0.29 | ~3505–3540 | 2583 |
| Raspberry Pi 5 16GB | CPU | 133 | 7.6 | 7.8 | 1546 | 2583 |
| Jetson Orin Nano | GPU | 1,142 | 24.2 | 0.9 | 2739 | 2583 |
| Qualcomm Dragonwing IQ8 | NPU | 3,747 | 31.7 | 0.3 | 1869 | 2967 |
- With speculative decoding (MTP), S26 Ultra GPU decode for E2B rises from 51.5 tok/s baseline to 66.5–91.7 tok/s, depending on task — [same card](https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm)
- The card lists platforms Android, iOS, Web (WebGPU via LiteRT-LM.js), Windows/Linux/macOS and IoT (Raspberry Pi, Jetson, Qualcomm). It recommends Android AICore (Gemini Nano) for production on supported devices. Repo license metadata is apache-2.0. Qualcomm SDK libraries are under separate terms — [same card](https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm)
- Google's blog reports E2B at 52 tok/s on Android GPU (OpenCL), 56 tok/s on iOS (Metal) and up to 76 tok/s in a MacBook Pro browser via WebGPU — [Google Developers Blog, "Blazing fast on-device GenAI with LiteRT-LM"](https://developers.googleblog.com/blazing-fast-on-device-genai-with-litert-lm/)
- Gemma 4 **E4B** on S26 Ultra: CPU 195 prefill / 17.7 decode tok/s, GPU 1,293 / 22.1 tok/s — [litert-community/gemma-4-E4B-it-litert-lm](https://huggingface.co/litert-community/gemma-4-E4B-it-litert-lm). Speculative decoding reportedly raises the E4B GPU figure to up to 49 tok/s — [AlphaSignal](https://alphasignal.ai/model/google-s-gemma-4-e4b-doubles-mobile-ai-speed-to-49-tokens-per-second) (secondary source)
- **Independent check, lower than Google's numbers:** one third-party measurement on S26 Ultra GPU got 1,632 prefill / 37 decode tok/s, against Google's 3,808 / 52 — reported in search results around the [LiteRT-LM cards](https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm) (exact original source not isolated; treat as indicative)
- **Mid-range phones (Gemma 4 E2B):** Loci app measurements give Pixel 9a (Tensor G4) at ~11 tok/s, Pixel 8 at ~11, Pixel 10 Pro XL at ~16 and moto g power at ~4.9 tok/s — [askloci.ai speed table](https://askloci.ai/speed/models/gemma-4-e2b/) (app's own runtime, not llama.cpp). A user ran E2B in llama.cpp/Termux on a Poco M6 Pro at ~5–6 tok/s — reported via [taku.ai guide](https://taku.ai/blog/run-llm-on-android) / search snippets (anecdotal)
- **llama.cpp**: added Gemma 4 E2B/E4B MTP ("assistant") speculative-decoding support. A Galaxy S26+ test reported 14.04 tok/s generation with that setup — [AI Weekly](https://aiweekly.co/alerts/llamacpp-adds-gemma-4-e2be4b-mtp-assistant-support). Qwen3.5 quantized versions run in llama.cpp, Ollama and LM Studio per the official model card — [Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B)
- **WebLLM (MLC, browser/WebGPU)**: release PR "WebLLM 0.2.86 with Gemma 4 E2B" adds q4f16_1 / q4f32_1 records — [mlc-ai/web-llm PR #870](https://github.com/mlc-ai/web-llm/pull/870). The long-running Gemma 4 request is [issue #810](https://github.com/mlc-ai/web-llm/issues/810). Qwen3.5 (Gated DeltaNet hybrid architecture) needed TVM compiler work and is tracked in [issue #778](https://github.com/mlc-ai/web-llm/issues/778). One third-party project reports garbled output with 0.2.86 — [note.com post](https://note.com/ezark_company/n/ndcf46d26d510?hl=en). **Conflicting reports on which WebLLM version works**
- LiteRT-LM.js is an alternative for Gemma 4 in the browser. Google has published Gemma 4 models in `-web.litertlm` format (E2B, E4B, 12B, 26B A4B, 31B) — [NearForm, "Web AI runtimes: five ways…"](https://nearform.com/digital-community/web-ai-runtimes-five-ways-to-run-a-language-model-in-the-browser/)
- **ExecuTorch (PyTorch)**: v1.3.1 release notes list Qwen3.5 MoE and Gemma 4 31B among new models, via MLX and CUDA backends. The README lists Gemma 4 as a multimodal runner. Accelerators are XNNPACK/Core ML/MLX on iOS and Vulkan/Qualcomm/MediaTek/Exynos on Android — [pytorch/executorch releases](https://github.com/pytorch/executorch/releases); [pytorch/executorch](https://github.com/pytorch/executorch)
- ONNX Runtime has a mobile package with Android/iOS execution providers — [awesome-mobile-llm](https://github.com/stevelaskaridis/awesome-mobile-llm). The claim that ORT Mobile supports Qwen3.5 and Gemma comes from a vendor blog only — [ztabs](https://ztabs.co/blog/on-device-llms-mobile-2026) (unverified)
- Ready-made reference apps: Google AI Edge Gallery is the LiteRT-LM showcase, and the E2B card mentions downloads in that ecosystem — [litert-community card](https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm)

### Inferences
- LiteRT-LM is the most practical "one model file, all platforms" path for Gemma 4, Pi included. llama.cpp is the portable fallback and the only route that cleanly covers Qwen3.5/SmolLM3 too.
- Budget about 2.6 GB of storage and 0.7–1.8 GB of RAM for E2B on phones (LiteRT). E4B roughly halves decode speed on flagships, so on mid-range phones it would likely fall into the low single digits. E2B should be the mobile default, with E4B for PC/Mac and the home node.
- Google's published speeds are flagship and best-case. Independent tests run 30–40% lower, and mid-range devices ~5x lower (~5–11 tok/s). The UX must stream tokens and keep answers short.

### Gaps
- GitHub stars and latest release dates for llama.cpp, MLC LLM, WebLLM, LiteRT-LM, MediaPipe, ExecuTorch, ONNX Runtime GenAI and Ollama could not be collected (GitHub blocked in this session).
- Not verified this session (background knowledge only, to verify): llama.cpp = MIT; MLC LLM / WebLLM = Apache-2.0; LiteRT-LM / MediaPipe = Apache-2.0; ExecuTorch = BSD-3-Clause; ONNX Runtime (GenAI) = MIT; Ollama = MIT. MediaPipe LLM Inference API is reportedly being superseded by LiteRT-LM (unconfirmed this session).
- No source found confirming Gemma 4 or Qwen3.5 support in **MLC LLM native (Android/iOS)** or **ONNX Runtime GenAI**.
- No controlled llama.cpp benchmark of Gemma 4 E2B / Qwen3.5-2B on a Snapdragon 7-series or Pixel "a" phone.

## 2. Gemma 4 and Qwen3.5 small models: license, sizes, multimodality, Italian, quantized sizes

### Takeaway
Both families are **Apache 2.0**, which is compatible with an AGPL-3.0 app. Gemma 4 E2B/E4B are the only small candidates with **native audio input** (≤30 s) plus image/video. Qwen3.5 small (0.8B/2B/4B/9B) offers image+video, very long context and 201 languages, but no audio. Neither model card explicitly names Italian. Multilingual MMMLU scores: Gemma 4 E2B 67.4, E4B 76.6, Qwen3.5-4B 76.1.

### Cited Findings
- **Gemma 4 official model card**:
  - Sizes: E2B = 2.3B effective (5.1B with embeddings); E4B = 4.5B effective (8B with embeddings); 12B "Unified" = 11.95B; 26B A4B MoE = 25.2B total / 3.8B active; 31B dense = 30.7B.
  - Context is 128K for E2B/E4B and 256K for larger models.
  - Modalities: E2B, E4B and 12B accept text, image, audio and video; 26B/31B accept text, image and video. Audio max 30 s; video max 60 s at 1 fps.
  - Languages: "out-of-the-box support for 35+ languages, pre-trained on 140+".
  - License: Apache 2.0.
  - MMMLU: E2B 67.4%, E4B 76.6%.
  - Technical report arXiv 2607.02770.
  - Source: [gemma.ai Gemma 4 model card](https://gemma.ai/models/gemma-4/model-card/) (redirected from ai.google.dev/gemma/docs/core/model_card_4)
- Google's launch post describes E2B/E4B native audio input for speech recognition and a commercially permissive license — [Google blog, Gemma 4](https://blog.google/innovation-and-ai/technology/developers-tools/gemma-4/)
- **Conflict:** some third-party pages list only E2B/E4B/26B/31B, while the official card includes a 12B Unified — [unsloth/gemma-4-E2B](https://huggingface.co/unsloth/gemma-4-E2B) vs. [official card](https://gemma.ai/models/gemma-4/model-card/). The official card is authoritative.
- Gemma 4 E2B LiteRT-LM file (4-bit-class mobile build) = 2,583 MB, Web-optimized file = 2,341 MB — [litert-community card](https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm)
- **Qwen3.5 small** (official HF card, 4B):
  - License: Apache-2.0. Parameters: 4B (Safetensors metadata 5B incl. vision encoder).
  - Architecture: hybrid Gated DeltaNet + Gated Attention.
  - Context: 262,144 native, extensible to ~1.01M.
  - Modalities: image-text-to-text plus video; no audio mentioned.
  - Languages: 201 languages and dialects; Italian not named explicitly.
  - Multilingual scores (4B): MMMLU 76.1, MMLU-ProX 71.5, INCLUDE 71.0, WMT24++ 66.6.
  - Source: [Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B)
- The small family (0.8B, 2B, 4B, 9B, base and instruct) was released 2 March 2026 under Apache 2.0 — [The Rundown](https://www.therundown.ai/tools/qwen3-5-small); [aihola](https://aihola.com/article/qwen35-small-models-release). **Conflict:** one table claims 32K context for 0.8B–4B, while the official card says 262K for 4B.
- WebLLM community builds list Qwen3.5 0.8B/2B/4B/9B in q4f16/q4f32 — [mlc-ai/web-llm issue #778](https://github.com/mlc-ai/web-llm/issues/778) (third-party claim, merge status unclear)

### Inferences
- Gemma 4 E2B is the best fit for an empathic, voice-capable mobile robot (ASR built in, so no separate Whisper model is needed). Qwen3.5-2B/4B is a strong text+vision alternative with good multilingual scores.
- Italian is probably decent in both (high MMMLU, broad language coverage), but neither vendor certifies it, so an Italian eval set on art-history and technique questions is mandatory before choosing.

### Gaps
- Official per-quantization memory tables (BF16/Q8/Q4 GB) for Gemma 4 were not on the model card. GGUF Q4_K_M sizes for E2B/E4B/Qwen3.5-2B/4B were not collected.
- No Italian-specific benchmark (e.g. ITA-Bench, Evalita-LLM) found for either family.
- SmolLM3 (HF, 3B) was not verified this session (license and Italian support unconfirmed).

## 3. Local RAG: embeddings, vector stores, document parsing, frameworks

### Takeaway
**EmbeddingGemma (308M, 100+ languages, ~200–300 MB RAM)** is the reference on-device multilingual embedder. On mobile, the established pattern is SQLite (+FTS5) with flat or sqlite-vec vector search, which is practical up to tens of thousands of chunks. Python RAG frameworks (LlamaIndex, Haystack, LangChain-Python) are for desktop/node use. On phones, RAG has to be hand-rolled or use plugin-bundled RAG (e.g. flutter_edge_ai_rag).

### Cited Findings
- EmbeddingGemma was released Sept 2025: 308M parameters (~100M transformer + ~200M embedding), designed for on-device retrieval — [Google Developers Blog, Introducing EmbeddingGemma](https://developers.googleblog.com/en/introducing-embeddinggemma/). It covers 100+ languages and can run in as little as ~300 MB RAM per Google — [Stark Insider](https://www.starkinsider.com/2025/09/google-embeddinggemma-on-device-rag-search.html). Another source says <200 MB — [sanenotes issue #41](https://github.com/swiftsaneai/sanenotes/issues/41) (RAM figure unsettled)
- A planned native Apple/Android notes app uses EmbeddingGemma + **sqlite-vec** with Matryoshka truncation to 256 dims (design plan, not a benchmark) — [sanenotes issue #41](https://github.com/swiftsaneai/sanenotes/issues/41)
- An on-device RAG paper (Snapdragon X Elite NPU) uses SQLite + FTS5 for chunks/metadata and 1,024-dim vectors from a ~300M embedder. It finds flat exact search practical at thousands to tens of thousands of chunks — [arXiv 2606.11257](https://arxiv.org/pdf/2606.11257)
- A GDE guide covers on-device RAG on Android/iOS and recommends chunks of ≤512 tokens. It mentions an "EmbeddingGemma 2" that could not be confirmed elsewhere — [Medium, GDE](https://medium.com/google-developer-experts/on-device-rag-for-app-developers-embeddings-vector-search-and-beyond-47127e954c24)
- LlamaIndex ships a ready EmbeddingGemma integration via its HuggingFace embedding class — [LlamaIndex on X](https://x.com/llama_index/status/1976346965379260916)
- Gemma cookbook includes a RAG-with-EmbeddingGemma recipe — [DeepWiki gemma-cookbook](https://deepwiki.com/google-gemini/gemma-cookbook/4.4.1-rag-with-embeddinggemma)
- flutter_gemma (now "Flutter Edge AI") 2.0 moves on-device RAG into the `flutter_edge_ai_rag` package — [flutteredge.ai](https://flutteredge.ai/)

### Inferences
- A per-user library of a few hundred art books (~10k–50k chunks) fits flat search in SQLite on a phone. An ANN index is unnecessary at first.
- Citations (book, page, paragraph) are easiest if every chunk row carries source ID, page and license in SQLite. That also serves the provenance/takedown requirement (section 4).

### Gaps
- Not verified this session (to check): sqlite-vec license (MIT/Apache dual, by Alex Garcia) and its mobile builds; LanceDB (Apache-2.0, Rust/Python/JS, no official mobile SDK); Orama (Apache-2.0, pure JS, browser-friendly); Voy (WASM, appears unmaintained); multilingual-e5-small (MIT) and bge-m3 (MIT, 568M, heavy for phones).
- PDF/EPUB parsing was not researched with sources. Candidates to verify: pdf.js (Apache-2.0, browser), PDFium (BSD-style, used on Android), MuPDF/PyMuPDF (**AGPL-3.0 or commercial**, license-compatible with an AGPL app), epub.js (BSD-2), Readium toolkits (BSD-3).
- Whether LangChain.js / LlamaIndex.TS run fully offline inside React Native was not verified.

## 4. P2P content sharing with provenance and takedown

### Takeaway
No P2P stack can *force* deletion on non-cooperating peers. What is achievable is **propagated, signed deletion/denylist signals honoured by well-behaved clients**, plus storage-level removal on your own nodes. Mature options for an app plus an always-on Pi node: **Iroh 1.0** (Rust, stable since June 2026, bindings for Swift/Kotlin/Node/Python/WASM), **Holepunch Hypercore/Autobase on Bare** (embeddable on iOS/Android/React Native/Flutter, native block clearing), and **IPFS (Kubo + NOpfs denylists)** with the standard Compact Denylist format, which is the most explicit takedown tooling. Willow/Earthstar has the best deletion semantics on paper (prefix pruning) but is less mature.

### Cited Findings
- **Iroh 1.0**:
  - Released 15 June 2026 ("Dial keys, not IPs"), with guaranteed stability of wire format and APIs.
  - Official bindings for Rust, Python, Node.js, Swift and Kotlin; compiles to WASM for browsers.
  - Hole-punching, with n0 claiming ~95% of traffic flows directly.
  - Relays for pre-1.0 versions sunset 30 Sept 2026.
  - Sources: [heise](https://www.heise.de/en/news/Iroh-1-0-turns-the-internet-into-a-secure-localhost-11337046.html); [byteiota](https://byteiota.com/iroh-1-0-peer-to-peer-networking/); [iroh on X](https://x.com/iroh_n0/status/2066534955421708692)
  - GitHub releases list v1.0.3 (2026-07-20), with tags up to v1.2.0 seen — [n0-computer/iroh releases](https://github.com/n0-computer/iroh/releases) (via search snippet)
- **IPFS takedown tooling**:
  - Content blocking (NOpfs) arrived for Kubo. Previously, denylisted content was blocked only at gateways and was still available via Bitswap — [IPFS blog, content blocking](https://blog.ipfs.tech/2023-content-blocking-for-the-ipfs-stack/)
  - The NOpfs Kubo plugin loads `.deny` files from standard config folders and never downloads blocked content — [ipfs-shipyard/nopfs](https://github.com/ipfs-shipyard/nopfs); [pkg.go.dev nopfs-kubo-plugin](https://pkg.go.dev/github.com/ipfs-shipyard/nopfs/nopfs-kubo-plugin)
  - Compact Denylist Format spec, where entries can carry tags/reasons — [specs.ipfs.tech](https://specs.ipfs.tech/compact-denylist-format/)
  - Bad Bits list (legacy format, superseded by the compact format) — [badbits.dwebops.pub](https://badbits.dwebops.pub/)
  - Denylist server — [denyli.st](https://denyli.st/)
  - IPFS/libp2p core developers now operate as the independent Interplanetary Shipyard — [IPFS blog](https://blog.ipfs.tech/shipyard-hello-world/)
- **Hypercore/Holepunch**:
  - `core.clear(start,end)` deletes local blocks and gossips to connected peers that the blocks are gone.
  - Mark-and-sweep (`startMarking()`/`sweep()`) is available for selective retention.
  - `purge()` deletes a whole core.
  - Sources: [Pears docs, Hypercore](https://docs.pears.com/p2p/reference/building-blocks/hypercore/); [holepunchto/hypercore](https://github.com/holepunchto/hypercore)
  - Autobase provides multi-writer structures; writers can be removed, except the last indexer — [holepunchto/autobase](https://github.com/hypercore-protocol/autobase)
- **Bare on mobile**:
  - Bare Kit runs isolated Bare "worklets" with IPC inside native iOS/Android apps — [Pears docs, bare-kit](https://docs.pears.com/reference/bare/bare-kit/)
  - `react-native-bare-kit` (React Native/Expo): from 0.17.0 the app supplies Bare Kit via bare-kit-swift / bare-kit-kotlin — [npm react-native-bare-kit](https://npmjs.com/package/react-native-bare-kit)
  - Flutter binding `bare_flutter`: Android API 31+, iOS 15+ — [pub.dev bare_flutter](https://pub.dev/packages/bare_flutter)
  - A Tauri plugin exists — [tauri-plugin-bare-kit](https://docs.rs/crate/tauri-plugin-bare-kit/0.2.1)
  - P2P OTA updates for React Native via pear-mobile — [Pears docs, embed Bare in React Native](https://docs.pears.com/how-to/run-on-native/embed-bare-in-react-native/)
- **Willow/Earthstar**:
  - Willow's "prefix pruning": writing a new entry at a path prefix actually removes older data under it. It is not a tombstone — [Willow data model spec](https://willowprotocol.org/specs/data-model/index.html)
  - Willow's own comparison notes you cannot force deletion on peers who refuse — [Willow compared](https://willowprotocol.org/more/willow_compared/index.html)
  - Earthstar's next version builds on Willow and plans prefix deletion; whether it has shipped is unconfirmed — [Earthstar "What's next"](https://earthstar-project.org/docs/future); [LWN on Earthstar](https://lwn.net/Articles/1005639/)
  - TypeScript implementation: [willow-js](https://github.com/earthstar-project/willow-js)

### Inferences
- Recommended takedown design, stack-agnostic:
  1. Each library item is a signed manifest (content hash, source, license, uploader key).
  2. A signed append-only **revocation/denylist feed** (Hypercore/Autobase or Iroh-docs or Compact-Denylist file) is published by curator keys.
  3. Clients and Pi nodes poll that feed when online, then delete local blocks (Hypercore `clear`, or Kubo + NOpfs) and stop re-serving.
  4. The UI shows "withdrawn" for revoked items.
  This gives a "propagates to honest peers" guarantee, which should be stated honestly in the takedown policy.
- Iroh (Rust core, Swift/Kotlin bindings) fits a Flutter/Tauri/native app. Holepunch (JS on Bare) fits React Native/Expo best. IPFS/Kubo is a good fit for the Pi node and for interoperability with public gateways, and has the most mature denylist ecosystem.

### Gaps
- Mobile background limits not researched with sources: iOS generally suspends networking in background apps, so P2P on iOS is effectively foreground-only plus BGTask windows; Android needs a foreground service for continuous seeding. Verify against Apple/Android docs. This is the main reason an always-on Pi node is needed.
- Nostr NIP-09 (kind-5 deletion request, honoured voluntarily by relays) is unverified from a primary source this session. Check [nostr-protocol/nips](https://github.com/nostr-protocol/nips).
- OrbitDB and js-libp2p/Helia mobile maturity, and Helia denylist support, were not found. No source on whether Helia enforces denylists.
- Stars and release dates for Kubo, Helia, Pear, Autobase, Hyperbee and OrbitDB could not be collected.

## 5. Character animation for the empathic robot

### Takeaway
**Rive** is the strongest fit for an interactive, emotion-driven mascot. Its runtimes are MIT-licensed with no royalties, its state machines are native and mature (inputs such as "mood", "talking" and "listening"), and it has runtimes for Flutter, React Native, web, iOS and Android. **Lottie/dotLottie** is a simpler, also MIT alternative. dotLottie only added state machines in 2025 and lacks rigging and physics.

### Cited Findings
- Rive runtimes are MIT-licensed with no royalties or runtime fees, with runtimes for web, Flutter, React Native, iOS, Android and more — [Rive runtimes](https://rive.app/runtimes); [Rive blog, Rive vs Lottie](https://rive.app/blog/rive-as-a-lottie-alternative) (vendor source)
- Both the `rive` and `lottie` Flutter packages are MIT. Rive's API is scene-graph-like (load file → artboard → drive state machine), while Lottie is timeline-based — [Redlinesoft, Lottie vs Rive in Flutter](https://blog.redlinesoft.net/posts/flutter-lottie-rive-animations/)
- dotLottie supports state machines (click/hover interactions) "since late 2025" but has no skeletal rigging, layout system or physics, and needs a dotLottie-capable player — [ExodeUI comparison](https://www.exodeui.com/compare/rive-vs-lottie/) (competitor source); [hireriveanimator](https://hireriveanimator.com/rive-vs-lottie/) (Rive-affiliated)

### Inferences
- The Rive *editor* is a proprietary SaaS; only the runtimes are MIT. For a fully open toolchain, the `.riv` source files should be committed to the repo and the dependency on the closed editor acknowledged. Lottie can be authored with open tools (e.g. Glaxnimate) but is less interactive.
- Lip-sync and mood can be driven by mapping LLM output (sentiment tag or TTS viseme/amplitude) to Rive state-machine number/boolean inputs.

### Gaps
- No primary source checked for the Rive editor's pricing/terms in Dec 2026, or for open-source Rive-authored mascot examples (e.g. Duolingo-style characters) with code.
- lottie-web / dotlottie-web stars and releases were not collected.

## 6. Cross-platform app frameworks with working on-device LLM plugins

### Takeaway
**Flutter** has the most turnkey Gemma-4-on-device plugin (flutter_gemma, now "Flutter Edge AI": Gemma 4 E2B/E4B with vision, audio, function calling and RAG, on Android, iOS, web and desktop via `.litertlm`), but has reports of instability. **React Native** has llama.cpp bindings (llama.rn) and the best Holepunch/Bare integration. **Tauri 2** can embed llama.cpp in Rust and has a bare-kit plugin. **PWA/Capacitor** can use WebLLM or LiteRT-LM.js in WebView/browser, with WebGPU availability as the limit.

### Cited Findings
- flutter_gemma supports Gemma 4 and Gemma 3n with multimodal vision and audio. Desktop (macOS/Windows/Linux) requires the `.litertlm` format. Gemma 4 E2B/E4B are listed with function calling, thinking mode and vision — [PurpleSoftSrl/flutter_gemma](https://github.com/PurpleSoftSrl/flutter_gemma); [fluttergemma.dev models](https://fluttergemma.dev/docs/models)
- The plugin is renamed **Flutter Edge AI**; 2.0 moves RAG into `flutter_edge_ai_rag` — [flutteredge.ai](https://flutteredge.ai/)
- v0.15.0 reportedly added Gemma 4 multimodal + audio + function calling + RAG — [Medium 2026 Flutter on-device guide](https://thejenildgohel.medium.com/flutter-on-device-ai-running-small-llms-without-a-cloud-backend-2026-edition-4fbd568b585f) (third-party)
- Production write-ups report instability (crashes, occasional device reboot) and advise calling native APIs directly — [Redlinesoft, Gemma 4 multi-agent Flutter](https://blog.redlinesoft.net/posts/gemma-4-on-device-multi-agent-flutter-app/); [memexlab](https://www.memexlab.ai/blog/gemma4-on-device)
- Bare/Holepunch has bindings for React Native (`react-native-bare-kit`), Flutter (`bare_flutter`) and Tauri (`tauri-plugin-bare-kit`) — see section 4 sources

### Inferences
- With one small team, two viable stacks emerge:
  - **(A) Flutter** + flutter_gemma/LiteRT-LM + Iroh (via FFI/Kotlin/Swift) or bare_flutter + Rive.
  - **(B) React Native/Expo** + llama.rn (or a native LiteRT-LM module) + react-native-bare-kit (Hypercore) + rive-react-native, plus a separate web/PWA build using WebLLM/LiteRT-LM.js.
- Tauri 2 is attractive for desktop and Pi-node UI but has the thinnest mobile LLM plugin ecosystem (unverified).

### Gaps
- Search returned nothing verifiable on **llama.rn** Gemma 4/Qwen3.5 support, **Capacitor** LLM plugins, or **Tauri mobile llama.cpp plugins**. These need direct repo checks, which were blocked here.
- WebGPU availability on iOS Safari and Android Chrome in Dec 2026 was not checked with sources. It is critical for the PWA path.

## 7. Fine-tuning small models with LoRA on one GPU (persona/style)

### Takeaway
Persona/style LoRA on Gemma 4 E4B (or E2B) is feasible on one consumer GPU with **Unsloth**. Officially E4B needs ~10 GB VRAM for QLoRA-style training and ~17 GB for 16-bit LoRA. Third-party guides report QLoRA on 8 GB cards with short sequences.

### Cited Findings
- The official Unsloth Gemma 4 guide states E4B requires 10 GB VRAM (training) and E4B LoRA 17 GB. It advises batch size 1 or shorter max sequence length if OOM — [Unsloth Gemma 4 fine-tuning guide](https://unsloth.ai/docs/models/gemma-4/train)
- Third-party estimates: ~4.9 GB for 4-bit QLoRA and ~10 GB for 16-bit LoRA (2,048-token sequence, batch 1, gradient checkpointing, rank 16) — [id8.co.in E4B guide](https://id8.co.in/tools/run/gemma-4-e4b/). QLoRA fits an RTX 4060 8 GB, but LoRA is claimed to need 24 GB — [Botmonster](https://botmonster.com/ai/gemma-4-fine-tuning-unsloth-domain-specific-single-gpu/). **These conflict with the official 17 GB figure.**

### Inferences
- A 16–24 GB GPU (e.g. RTX 4090/3090, or a rented cloud GPU for a few hours) is enough for E4B 16-bit LoRA. A 12 GB card is enough for QLoRA on E2B/E4B.
- The LoRA must be merged and re-exported to `.litertlm` (for LiteRT-LM) and GGUF (for llama.cpp). Check that the LiteRT conversion path supports fine-tuned Gemma 4 with audio/vision towers intact.
- For persona, a system prompt plus RAG may suffice. Fine-tuning is worth it mainly for a consistent Italian voice and tone.

### Gaps
- Axolotl and HF PEFT requirements for Gemma 4 / Qwen3.5 were not researched (licenses to verify: Unsloth Apache-2.0, Axolotl Apache-2.0, PEFT Apache-2.0).
- No source checked on the official LiteRT-LM conversion of fine-tuned Gemma 4 checkpoints.

## 8. Mid-size models on Raspberry Pi 5 or mini PC (always-on node)

### Takeaway
A Pi 5 (8–16 GB) runs Gemma 4 E2B at **~7.6–9 tok/s with LiteRT-LM** (up to ~13 with MTP tuning) and ~4–7 tok/s with llama.cpp. 4B-class models (Qwen3.5-4B) run at ~3–5 tok/s. That is enough for an asynchronous library/indexing node, but slow for interactive chat. A mini PC or Jetson-class device is 2–5x faster.

### Cited Findings
- Official LiteRT-LM, Raspberry Pi 5 16GB CPU, Gemma 4 E2B: 133 prefill / 7.6 decode tok/s, TTFT 7.8 s, 1,546 MB RAM. Jetson Orin Nano GPU: 24.2 decode tok/s — [litert-community card](https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm)
- A roundup of a Raspberry Pi / Google test (Aug 2026, 8 GB, 4 threads) reports ~9 tok/s with LiteRT-LM (E2B, QAT) versus ~4 tok/s with llama.cpp Q4_0 (7 in an appendix) — [Yuki Furuta blog](https://blog.yukifuruta.com/running-edge-llms-on-a-raspberry-pi) / [toolhalla 2026 guide](https://toolhalla.ai/blog/run-llms-raspberry-pi-setup-guide-2026) (secondary)
- With MTP, vision and sound tuning, ~13 tok/s against a 9.03 tok/s baseline — [Marcelo Rovai, SLMs on Raspberry Pi 5 with MTP](https://mjrovai.com/articles/slm-on-raspberry-pi-mtp/)
- Qwen3.5-4B on Pi 5: 3.12 tok/s baseline, 4.83 tok/s with MTP — [Marcelo Rovai](https://mjrovai.com/articles/slm-on-raspberry-pi-mtp/)
- Qwen3 1.7B Q8_0 in llama.cpp: 5.9 tok/s on Pi 5 CPU; Gemma 3 1B ~10 tok/s; qwen3:0.6b 23 tok/s (Ollama, reasoning off) — [kunalganglani Gemma 3 on Pi 5](https://www.kunalganglani.com/blog/gemma-3-raspberry-pi-5-benchmark); [Local AI Scout](https://localaiscout.com/raspberry-pi-llm/); [meshworld](https://meshworld.in/blog/ai/running-small-language-models-raspberry-pi-5/) (third-party, varied setups)
- LiteRT-LM on an Intel Lunar Lake laptop/mini-PC-class chip: 29.8 (CPU) / 48.4 (GPU) tok/s for E2B. Generic Linux Arm CPU (2.3/2.8 GHz): 35 tok/s — [litert-community card](https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm)

### Inferences
- Pi 5 roles: seeding/pinning the library, running embeddings/indexing overnight, applying denylists, and answering low-priority queries. For a "home assistant" with interactive chat on E4B or Qwen3.5-4B/9B, prefer an x86 mini PC with a modern iGPU (Lunar Lake/Ryzen AI class).

### Gaps
- No controlled side-by-side llama.cpp benchmark of Gemma 4 vs Qwen3.5 on the same Pi 5 configuration. No source on Pi 5 + AI HAT+ (Hailo) running LLMs.
- No sourced mini-PC (e.g. Ryzen 7 8845HS / N100) llama.cpp numbers for Gemma 4 E4B or Qwen3.5-9B.

## 9. Synthesis: recommended stack per layer and main technical risks

### Takeaway
Recommended default: **Gemma 4 E2B (mobile) / E4B (desktop, mini PC) on LiteRT-LM**, with llama.cpp + GGUF as the fallback and the path for Qwen3.5; **EmbeddingGemma + SQLite (FTS5 + sqlite-vec)** for RAG with page-level citations; **Iroh 1.0 or Hypercore/Autobase on Bare** for P2P with a signed revocation feed (plus Kubo + NOpfs on the Pi if IPFS interop is wanted); **Rive** for the robot; **Flutter** (turnkey Gemma plugin) or **React Native** (best Bare integration) as the single codebase; **Unsloth** for persona LoRA. The biggest risks are mid-range phone performance, iOS background P2P limits, non-enforceable deletion, and fast-moving runtimes.

### Cited Findings
- All model and runtime facts are cited in sections 1–8 above: [LiteRT-LM E2B card](https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm), [Gemma 4 model card](https://gemma.ai/models/gemma-4/model-card/), [Qwen3.5-4B card](https://huggingface.co/Qwen/Qwen3.5-4B), [Iroh 1.0 / heise](https://www.heise.de/en/news/Iroh-1-0-turns-the-internet-into-a-secure-localhost-11337046.html), [NOpfs](https://github.com/ipfs-shipyard/nopfs), [Hypercore docs](https://docs.pears.com/p2p/reference/building-blocks/hypercore/), [Rive runtimes](https://rive.app/runtimes), [flutter_gemma](https://github.com/PurpleSoftSrl/flutter_gemma), [Unsloth Gemma 4](https://unsloth.ai/docs/models/gemma-4/train)

### Inferences
**Recommended stack per layer**
| Layer | Primary choice | Fallback / alternative | Why |
|---|---|---|---|
| LLM model | Gemma 4 E2B (phone), E4B (PC/mini PC) | Qwen3.5-2B/4B; SmolLM3 (unverified) | Apache 2.0; audio+image; MMMLU 67–77 |
| Inference runtime | LiteRT-LM (Android/iOS/desktop/Pi) + LiteRT-LM.js (web) | llama.cpp/GGUF (all), WebLLM (browser) | Single file family; published benchmarks |
| Embeddings | EmbeddingGemma 308M (256-dim Matryoshka) | multilingual-e5-small (unverified) | 100+ languages; ≤300 MB RAM |
| Vector store | SQLite + FTS5 + sqlite-vec (flat search) | Orama (web), LanceDB (desktop/Pi) | Works on mobile; citations/provenance in the same DB |
| Doc parsing | PDFium/pdf.js + epub.js/Readium (to verify) | MuPDF (AGPL, compatible) | Licenses must be checked |
| P2P | Iroh 1.0 (Rust; Swift/Kotlin bindings) or Hypercore+Autobase on Bare | Kubo+NOpfs on Pi node for IPFS interop | Stability guarantees; deletion primitives |
| Takedown | Signed revocation feed + local block clearing + Compact Denylist format | Willow prefix pruning (future) | Only honest-peer propagation is achievable |
| Always-on node | Pi 5 8–16 GB (seeding, indexing, slow LLM ~8 tok/s) | x86 mini PC with iGPU for interactive chat | Sourced Pi figures 7.6–13 tok/s for E2B |
| Character | Rive (MIT runtimes, state machines) | dotLottie | Emotion states driven by LLM output |
| App framework | Flutter (flutter_gemma/Flutter Edge AI) | React Native/Expo (llama.rn, react-native-bare-kit); Tauri for desktop | Plugin maturity vs P2P bindings |
| Fine-tuning | Unsloth LoRA/QLoRA, 12–24 GB GPU | PEFT, Axolotl | Official 10/17 GB figures for E4B |

**Main technical risks**
1. **Mid-range phone performance and RAM.** Flagship benchmarks (~50 tok/s) do not transfer: mid-range devices manage ~5–11 tok/s, and E2B needs ~2.6 GB storage plus 0.7–1.8 GB RAM. Low-RAM phones (4 GB) may fail. Mitigations: E2B only on mobile, a smaller fallback (Qwen3.5-0.8B), and offloading to the home node.
2. **Runtime churn.** WebLLM had conflicting Gemma 4 releases and garbled-output reports, flutter_gemma was renamed and restructured with stability complaints, and Qwen3.5's new architecture needed compiler work. Pin versions and keep llama.cpp as an abstraction-layer fallback.
3. **Deletion is not enforceable in P2P.** Hypercore `clear`, Willow pruning and IPFS denylists only bind cooperating peers. The takedown policy and legal posture (Italian/EU copyright, DSA notice-and-action) must reflect "best-effort propagation".
4. **Mobile background networking.** iOS (and Android without a foreground service) will not keep seeding in the background (unverified this session). The library will depend on Pi/mini-PC nodes being online.
5. **Italian quality is unverified.** Neither vendor certifies Italian. An Italian art-domain eval set is needed before choosing the model.
6. **License hygiene in an AGPL app.** Apache-2.0 models and MIT/Apache runtimes are compatible. Watch MuPDF (AGPL, fine) versus any proprietary SDKs: Qualcomm NPU libraries under separate terms, the Rive editor being proprietary, and Android AICore/Gemini Nano being a closed system service.
7. **Benchmark reliability.** Most speed figures are vendor or community numbers; one independent S26 Ultra test came in 30–40% below Google's. Run your own benchmark on 3–4 target phones early.

### Gaps
- GitHub stars and last-release dates for every project (GitHub access blocked in this session). The report writer should mark activity metrics as "not collected" or obtain them separately.
- WebGPU availability on iOS/Android browsers, iOS/Android background networking rules, NIP-09 text, llama.rn/Capacitor/Tauri LLM plugins, PDF/EPUB library licenses, and SmolLM3 details all remain to be verified from primary sources.
