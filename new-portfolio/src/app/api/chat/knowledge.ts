/*
 * What Ask Pavan knows about each project, including how it works.
 * Every fact here comes from Pavan's resumes or the project's own README (read Dec 20, 2026).
 * Keep it that way: if a fact isn't in one of those, it doesn't go in.
 */
export const KNOWLEDGE = `
PROJECTS. The first six are the ones on the site's project cards, in order. Each has a short summary, then HOW IT WORKS.

1. gpuops (Dec 2026, public: github.com/pavansaipendry/gpuops)
Summary: a remote MCP server that lets an AI agent run the whole loop of an ML training job: launch it, watch it, catch it going wrong, explain why, and recover it from a good checkpoint, without spending money it wasn't allowed to spend.
HOW IT WORKS:
- Built on the MCP spec (revision 2026-07-28) with the official Python SDK; uses MCP tools, resources, prompts and the tasks extension.
- An agent launches a run through MCP. detect_anomalies watches the metrics; diagnose_run names the failure class, the step it started, evidence quoted from the run's own numbers, and one recovery action; rollback_run starts a child run from the last healthy checkpoint. Example from the tests: an injected learning-rate spike at step 80 is caught, step 75 is named as the last healthy checkpoint, and the child run resumes at step 76 and finishes with lower loss.
- Spending: every run gets a cost estimate (from model size and steps, times the machine price) and a time cap of twice the estimate plus 5 minutes. Spending needs a single-use approval from a budget ledger. Keycloak OAuth scopes control who can do what.
- The diagnostician: a rank-16 QLoRA fine-tune of Llama 3.2 3B Instruct, trained data-parallel on 4 x L4 GPUs on Modal in 18.7 minutes (3.7x faster than one GPU), exported to GGUF and served by Ollama. Trained on 298 simulated runs with 6 injected fault types plus healthy, split by run. It falls back to hand-written rules if the model is down, returns invalid JSON, or cites a number that isn't in the run.
- Results (after fixing a label leak on Dec 18): accuracy 0.83 on test vs 0.42 for the untuned model and 0.37 for the rules; 0.61 vs 0.36 vs 0.22 on a harder held-out set, where it also pins the step the fault started 95% of the time. The leak: run names like "ds-lr_spike-006" gave away the fault, which had inflated the fine-tune to 0.977. I renamed runs neutrally, added a test that no input names a fault, and re-scored every model. 8-bit quantization in Ollama cost nothing measurable.
- Retrained through its own retrain_diagnoser tool on 4 x L4 for about $1.54, with the cost estimate, approval and time cap in the path.
- Ops: two-replica deploy behind a load balancer, OpenTelemetry traces, a Grafana dashboard, 40 agent scenarios (39 of 40 pass, zero unapproved spend), 200+ tests in CI.
- Not done yet: the vLLM serving benchmark, the model-driven agent run and a demo video.

2. coalmine (Jul 2026, public: github.com/pavansaipendry/coalmine)
Summary: an automated canary control plane for LLM configs (prompts, model versions, sampling settings). It shadow-tests a challenger against live traffic, then promotes it or rolls it back using sequential statistics instead of someone eyeballing a dashboard.
HOW IT WORKS:
- The loop: shadow test, then a gated canary ramp from 1% to 100%, then promote or auto-rollback.
- Shadowing: shadow calls fire as tasks the user path never waits on. With 100% of traffic shadowed to a challenger 50% slower, p99 user latency moved 0.2 ms.
- Judging: an LLM judge compares champion and challenger responses with randomized order (always showing the champion first was shown to skew the win rate). Checked against 709 human-labeled MT-Bench pairs: 69.4% agreement. Majority-of-3 or 5 judging lifts effective accuracy from 0.80 to 0.89 or 0.94 and cuts detection time 27% to 52%.
- Decisions: why sequential tests: re-running a t-test every 100 verdicts gave 43.7% false alarms at a claimed 5%; a CUSUM with its threshold calibrated by simulation held 5.9%. SPRT matches Wald's theory curves.
- End to end: a regression injected mid-ramp was auto-rolled back 1,065 requests in, with no human.
- Storage: event-sourced, append-only log behind one interface with SQLite and Postgres backends. Appends are idempotent on (run_id, seq), so at-least-once delivery gives exactly-once storage. Killing every judge worker mid-run on the Redis Streams fleet at about 2,700 events/s still ended in byte-identical state.
- API held 330 req/s at 72 ms p99. 135 tests in CI against real Postgres and Redis. Python, FastAPI, Redis Streams, PostgreSQL, Docker, Grafana.

3. Reasoning SLM (Jun 2026, public: github.com/pavansaipendry/reasoning-slm)
Summary: a 118M-parameter math-reasoning language model trained end to end on a stack I built: data pipeline, pretraining, SFT, and GRPO reinforcement learning written from scratch, on one A100.
HOW IT WORKS:
- Data: 500k web documents streamed, filtered and MinHash-deduped to 431k docs, 841M tokens, BPE tokenized and packed.
- Pretraining: decoder-only transformer with a selectable attention block (vanilla, gated, or NSA from nsa-mini). Gated attention won the ablation (val loss 5.95 vs 6.00). Main run: val loss 10.5 to 4.40 in 3,200 steps at about 145k tokens/s, about 33% MFU.
- SFT on chain-of-thought for addition problems. Finding: standard BPE fuses multi-digit numbers so the model can't even copy operands; rendering numbers digit by digit took SFT from about 5% to 35.7%.
- GRPO from scratch: group-relative advantages, PPO-style clipping, KL penalty to a reference model, rewards that check the numeric answer and format. Took held-out accuracy (300 problems, greedy) from 35.7% to 91.0%.
- Finding: on a harder 3-digit task SFT only reached about 8%, so almost no rollout earned reward and GRPO couldn't get going. It's the RL cold-start problem, and why DeepSeek-R1 needed an SFT stage first.
- Served through an OpenAI-compatible endpoint at about 60 to 214 tokens/s on an A100. It's a demonstration of the full method, not a general model.

4. Two-tower recommender (Dec 2026, private repo, no public link)
Summary: a movie recommender built the way production recommenders are: retrieve candidates fast, then re-rank them carefully.
HOW IT WORKS:
- A two-tower model (a user tower and an item tower) on MovieLens-1M; item embeddings are searched with FAISS, then a LambdaMART re-ranker orders candidates pulled from 3 sources.
- Beat the strongest tuned baseline (EASE) by 26% on Recall@10 and 6.7% on Recall@50, held across 3 seeds.
- A 15-run sweep found logQ correction doubled validation Recall@50 (0.069 to 0.144). User history features doubled catalog coverage at 10 vs EASE.
- Search: HNSW kept 99.8% of exact results; at 1M items IVF ran 28x faster than brute force. PyTorch, FAISS, LightGBM.

5. Banyan (Jun 2026, public: github.com/pavansaipendry/banyan)
Summary: a source-grounded research assistant in the spirit of NotebookLM. You add PDFs, URLs and notes; every answer cites the exact passage and it refuses to invent anything that isn't in your sources.
HOW IT WORKS:
- Ingest: extract text, chunk with overlap, embed locally with MiniLM (zero API cost), store with SQLite full-text search (FTS5).
- Ask: rewrite the question (typos, acronyms), then hybrid search (vectors plus BM25 keywords, fused with reciprocal rank fusion), then a cross-encoder reranker, then multi-hop "self-ask" for bridge facts. Claude answers only from the retrieved excerpts, with [n] citations, streamed to the UI.
- Results: hybrid search took top-result accuracy from 90% to 100%. Typo queries were failing because keyword search matched junk tokens; query rewriting fixed all of them. On 100 HotpotQA multi-hop questions, judged by a different model family: Haiku 82%, Sonnet 79%, Opus 84%, so I shipped Haiku at about one-sixth of Opus's cost and half the time to first token.
- Multi-user setup: SHA-256-hashed API keys, scrypt-hashed passwords, server-checked sessions, every query scoped to its owner; a public REST API. Next.js and TypeScript (my resume lists Supabase and PostgreSQL for the multi-user version).

6. chem-extract (Jun 2026, public: github.com/pavansaipendry/chem-extract)
Summary: pulls structured quantities out of handwritten and scanned chemistry documents without ever guessing. A lab note that says "heated to 85" gets 85 with no unit, flagged, never silently turned into 85 °C.
HOW IT WORKS:
- Every value is extracted verbatim with its source quote. Inferences (like a probable unit) live in a separate labeled layer with a confidence and a reason, and never overwrite what the page says.
- Self-consistency: each page is read more than once by a vision model; values that don't reproduce get flagged.
- Deterministic validation (no LLM): unit whitelists and plausible ranges for 25+ quantity types catch missing units, unknown units and misreads.
- Hand-drawn structures are converged on an InChIKey three ways; calculations on the page are re-derived with plain functions and flagged if they don't match; real tables are read back as rows and columns; cited RAG over ChromaDB.
- Eval on 200 synthetic lab-note images (1,082 fields): 99.6% field detection, 100% accuracy on matched fields, 99.8% flag recall (406 of 407), 100% accuracy on unflagged fields (610 of 610). About $0.16 per page; 67 deterministic unit tests.

OTHER PROJECTS (not on the cards; talk about them if asked):

- BabyJay (the KU work, live at babyjay.bot; repo github.com/pavansaipendry/BabyJay). HOW IT WORKS: a question goes through a preprocessor (fuzzy matching, typo fixes, synonyms), an embedding-based intent classifier, and a router to a specialized retriever. Fast path: pre-indexed JSON lookups for courses, faculty and campus services answer in 5 to 50 ms. Fallback: vector search in ChromaDB (500 to 1000 ms) when the fast path finds nothing. Live lookups scrape classes.ku.edu for seat availability, behind a two-layer cache. That fast-path-first design is where the 35x latency cut comes from. Covers 7,300+ courses, 2,200+ faculty profiles across 72 departments, 14 campus service areas, 9,500+ documents. Also: Supabase auth and chat history, JWT, per-minute/hour/day rate limits with budget tracking, thumbs up/down feedback and an admin analytics dashboard. AGENTIC REBUILD (Dec 2026, done after the KU role, in the public repo; the live babyjay.bot still runs the original pipeline): the tabular data (courses, faculty, tuition and fees, housing, academic calendar) now sits in SQLite with full-text indexes, behind exact-lookup tools: lookup_course (with the whole prerequisite chain), find_faculty (keyword and vector search merged by reciprocal rank fusion), get_tuition, get_housing, get_academic_dates, plus search_knowledge_base, which wraps the existing hybrid BM25 + vector retrieval and cross-encoder reranker. On LangGraph, Haiku picks the tools, several at once for a multi-part question, run in parallel, and re-plans only when a call comes back empty; Sonnet writes the answer. Evaluated in LangSmith, 3 runs per target, every score moved 0.02 or less between runs. On the original 46 questions: correctness 0.65 (old pipeline) vs 0.78 (agentic), recall@5 0.89 vs 1.00, MRR 0.78 vs 0.94. On a new 30-question held-out set written afterwards and never tuned on (4 of them have no answer in the data): correctness 0.55 vs 0.84, recall@5 0.50 vs 0.88; both versions said they did not have the answer on all 4 unanswerable questions. The gain is bigger on the held-out set than on the 46, so it is not from tuning on the 46. He also fixed the groundedness judge, which only read the first 1,500 characters of context; groundedness scores moved because of that fix, not because the model got better. A 10-question smoke eval is set up to run in CI on every pull request but is waiting on repository secrets, so it does not gate anything yet. Not measured yet: how often the LLM judge agrees with human grades.
- NSA-mini (Jan 2026, public: github.com/pavansaipendry/nsa-mini). DeepSeek's Native Sparse Attention (ACL 2025 best paper) rebuilt: a plain PyTorch reference, then Triton GPU kernels checked against it. NSA gives each token three attention branches: compressed summaries of blocks, the raw tokens of the most important blocks (selection), and a sliding window. On an A100 at 64K tokens the window kernel takes 1.30 ms vs 28.5 ms for full attention (22x); selection scales linearly (10.1 ms). Training on enwik8 matched full attention (2.164 vs 2.163 bits per char). Fixed 5 bugs on the first GPU run. Still to do: a kernel for the compression branch and a fused selection backward.
- UDITO (Nov 2026, public beta: github.com/pavansaipendry/udito). A macOS app that live-transcribes meetings: your mic and the meeting audio (routed through BlackHole) stream to speech-to-text and show in a floating HUD, with a Claude copilot. Built to survive long meetings: keep-alive frames, auto-reconnect with backoff, about 2 minutes of audio buffered on device and replayed on reconnect, watchdogs that restart stalled capture. It lost zero words across 23 Wi-Fi drops in one 3h38m session, 474 ms from speech to screen. Swift, JavaScript, Cloudflare Workers. This site's visual style is borrowed from UDITO's site.
- Market Data Service (Sep 2025, public: github.com/pavansaipendry/Market-Data-Service). FastAPI service: /prices/latest returns a quote from Redis (cached 30 s) or fetches it from Finnhub; every price is published to a Kafka topic; a consumer computes 5-point moving averages into PostgreSQL; scheduled polling jobs are stored and re-scheduled on startup with APScheduler. Docker Compose, pytest.
- AIcity (since Feb 2026, public: github.com/pavansaipendry/aicity). An autonomous AI city: 10 founding LLM agents with roles (builder, police, thief, gang leader and more), each born with 1,000 tokens and paying 100 a day to live. They earn, trade, steal, message each other, form gangs, blackmail, get arrested and stand trial; running out of tokens means death. A city vault taxes 10%; newborns learn from a teacher. Private vector memory per agent (Qdrant), Redis inboxes, PostgreSQL, FastAPI plus WebSocket dashboard with a Phaser 3 city canvas. Agents run on Claude Sonnet 4.6 and Haiku 4.5.
- minidist (public: github.com/pavansaipendry/minidist). Data parallelism, ZeRO-1/2 and Megatron-style tensor parallelism built from raw torch.distributed collectives, no DDP or FSDP in the core. 28 correctness tests (ZeRO-1 must match DP bit for bit). Measured on 4 x L4: on a tiny model communication dominates, tensor parallelism is slower than one GPU over PCIe (0.73x), and ZeRO-2 is the fastest mode.
- RxPilot (public: github.com/pavansaipendry/rxpilot). An agentic pharmacy copilot over 1,170 synthetic FHIR patients: a hand-written ~110-line agent loop with 8 tools, deterministic drug-interaction checks, and a human approval gate before any refill is submitted. 17 of 17 scenario evals pass.
- RxGuard (public: github.com/pavansaipendry/RxGuard). A safety proxy that sits in front of any medical chatbot (OpenAI-compatible): deterministic input and output guards (emergencies, prompt injection, scope, dosage ranges, drug interactions) plus LLM judges. On a 180-case red-team set it caught 100% in full mode with 0% false positives on 50 benign cases; the emergency path uses no LLM at all.
- highway-rl (public: github.com/pavansaipendry/highway-rl). A PPO agent (Stable-Baselines3) that drives in simulated highway traffic from a table of nearby cars, no cameras. Entropy regularization fixed early convergence: about 80 km/h with a 0% collision rate.
- ml-algorithms-from-scratch (public). Linear regression, logistic regression and KNN in NumPy only, each upgraded past the textbook (cross-validated tuning, p-values, a KD-tree), checked against scikit-learn.
- JobTracker (Feb 2026). Scheduled ETL that pulls job listings from 9 sources (1,000+ Greenhouse boards) 5 times a day, with archive-aware dedup. Found 233 listings fetched but zero stored (a threshold dropping every row) and fixed it.
- Earlier builds: mini-vLLM (inference engine with PagedAttention and continuous batching), Ghost (an on-device macOS meeting assistant), PiqJob, AttentionFM, FinDocAgent, QuickDrop.
- This site: Next.js 16, this chat, scroll effects in UDITO's style.

RESEARCH:
- DishKit (Springer LNNS, ICT4SD 2024): diet planning and ingredient delivery; I trained and deployed the 491K-parameter TensorFlow BiLSTM for next-word prediction; the paper also covers nutrient calculation and sentiment analysis of feedback.
- SweepSpot (IEEE i-PACT 2023): a mobile waste-management platform used by 500+ people across 10 municipalities, with geolocation, Haversine route optimization at 90% accuracy, 1,000+ geo-tagged reports, and dashboards for municipal authorities.

HACKATHONS: HackKU 2025, most innovative use of AI among 60+ teams. Hack K-State 2025, a real-time collaborative dashboard with AI task routing.
`;
