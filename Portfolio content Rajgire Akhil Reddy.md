# Portfolio content: Rajgire Akhil Reddy

Everything about Rajgire Akhil Reddy that belongs on a portfolio site, ready to paste. Images, screenshots, videos and other media for each project are in the folder named `source`.

## About me

**Name:** Rajgire Akhil Reddy (R. Akhil Reddy)

**Headline:** I build AI systems that show their evidence.

**One-line intro:** AI engineer in my third year of Data Science and AI at IIIT Naya Raipur, open to AI Engineer, ML Engineer and Forward Deployed Engineer internships.

**Highlights:**

- 1st in the AI/ML Track at Hack-A-Sol 5.0
- Top 20 of 702 submissions at Flip the Switch (WeMakeDevs × Switch)
- 2 papers presented: MMCITRE 2025 and the NCA 2026 workshop in Ortigia, Italy
- 2 products live: ZeroGuess and DocuSense

**About (paste-ready):**

I'm a third-year B.Tech student in Data Science and AI at IIIT Naya Raipur. Most of what I build makes AI prove itself: answers that cite their source or refuse to answer, agents that must reproduce a bug before anyone trusts the report, and models compared against real baselines with confidence intervals.

My recent work covers retrieval (ZeroGuess, DocuSense), agents (Prove It, Liver Buddy) and research on multi-agent systems (CausalLine, traffic-signal RL). I've presented papers at MMCITRE 2025 and at the NCA 2026 workshop in Italy, and my teams have placed at four hackathons.

I care about the boring parts that make AI usable: evaluation sets, held-out tests, significance checks, CI gates and honest limitations. If a number is on this site, there's a script in the repo that produces it.

## Featured projects

### 1. ZeroGuess: verifiable document AI for insurance policies

**Award:** 1st place, AI/ML Track (problem AIML-02), Hack-A-Sol 5.0

**Links:** [live app](https://zeroguess-production.up.railway.app/) · [4-minute demo video](https://drive.google.com/file/d/1cTMxMfCiDXX6Jdb44rEvyx9vmzfnlZAr/view) · [code](https://github.com/Siddharthpandey20/ZeroGuessing)

**Team:** 4 (Team Pikachu, with Siddharth, Utkarsh Gupta and Shashank Verma). Your role: *worked on the core pipeline (hybrid search, claim verification and the rule-in-force timeline) and built the React frontend, including the live answer trace*.

**Problem:** Banks and insurers run on PDFs that amend each other. A master policy says the prepayment charge is 2%, a 2025 circular cuts it to 1%, and a 2026 circular makes it nil for individuals. Chatbots blend these, miss conflicts, and invent details when the documents are silent.

**What it does:** ZeroGuess answers questions (in English or Hindi, as of any date) and proves every sentence against the source PDFs. If it can't find proof, it says "I don't have proof for this."

**How it works:**

1. Hybrid search in PostgreSQL + pgvector (vectors and full-text, fused with RRF) returns 40 evidence sentences, each tagged as current, superseded or not yet in force.
2. The model drafts short claims, and each claim must cite evidence IDs.
3. Code verifies every claim: the IDs exist, the numbers appear in the quote, the clause is in force on that date, and a judge model agrees.
4. A contradiction check flags documents that disagree, and the UI streams every step live.

**Results:**

- 95.7% of answers correct on 127 scored questions over 10 real Indian health-insurance policies
- 96.5% of citations contain the exact quote
- 5.3 points above GPT-6 Luna (high) run through the same pipeline; 3.5% false alarms vs 4.4% for Luna
- Both planted conflicts found, with both quotes; 12 s median to a verified answer; 175 tests

**Stack:** React 19, TypeScript, Vite, FastAPI (server-sent events), PostgreSQL 17 + pgvector, PyMuPDF, Gemini (swappable), Docker, deployed on Railway

### 2. Prove It: agents make AI-written bug reports prove themselves

**Award:** Top 20 of 702 submissions (7,828 participants, 1,672 teams), Flip the Switch hackathon by WeMakeDevs × DevTools Academy with Switch (SandboxAQ); featured in the official project gallery

**Links:** [code](https://github.com/akhilll0305/team-pikachu-switch-ai) · demo video (lnkd.in/d2jBiB2a)

**Team:** 4 (with Utkarsh Gupta and Siddarth Vaidya). Your role: *worked on the core pipeline (the sandbox checks and the Reproducer and Skeptic agent flow) and the front end of the project*.

**Problem:** AI can write a plausible vulnerability report in seconds, but a security engineer needs 30 to 60 minutes to check one. Projects like curl ended their bug bounties because of AI spam.

**What it does:** Prove It doesn't try to detect AI. It requires proof. Code decides, agents argue, humans rule.

**How it works:**

1. An intake agent (plain Python, no LLM) screens the report in a Switch room and demands a data-only proof.
2. A Claude Code "Reproducer" agent runs the proof in a Docker sandbox on both the vulnerable and the patched build.
3. An OpenAI Codex "Skeptic" agent reads the evidence itself and agrees or disputes with a reason code.
4. The maintainer sees a fixed-field ticket with the verdict, never the reporter's prose.

**Results:**

- Reproduced 2 real CVEs (PyYAML CVE-2020-14343, sqlparse CVE-2023-30608) and rejected 2 false reports
- 18/18 live sandbox runs agreed with their check; 35/35 live Switch checks passed
- Fastest live verdict 75 s; every verdict under 2 min 10 s, at least 14x faster than an engineer's first pass
- 325 tests, CI green

**Stack:** Python, Switch agent protocol and Switch Trust guardrails, Claude Code, OpenAI Codex, Docker, Mattermost, GitHub Actions

### 3. Liver Buddy: a grounded clinical AI copilot for fatty liver disease

**Links:** [code](https://github.com/akhilll0305/liverbuddy)

**Team:** solo. A full rebuild of your first-year hackathon project (v1 was a Streamlit app that sent form inputs straight to an LLM).

**Problem:** About 1 in 3 adults has fatty liver disease (MASLD). It's usually silent, patients get lab reports they can't read, and the guidelines are long PDFs for doctors. In health, a made-up answer is dangerous.

**What it does:** Users enter checkup numbers, upload a lab-report PDF, describe a meal or list their medicines. They get risk scores, an ML risk estimate, liver-safety grades for drugs, a meal score and cited answers from clinical guidelines.

**Core rule:** the LLM never produces a number or a safety decision. It only picks tools, extracts structured data and explains. Formulas, a trained model and curated databases produce every number.

**How it works:**

- 5 clinical scores (FIB-4, NFS, FLI, HSI, APRI) and the 2023 MASLD criteria, coded and unit-tested against published examples
- XGBoost models trained on 7,094 NHANES adults with FibroScan labels, with TreeSHAP explanations of what pushed each person's risk up or down
- Hybrid RAG over the AASLD 2023 and EASL 2024 guidelines plus NIH LiverTox; it refuses before calling the LLM when retrieval is weak, and code withholds any answer that cites a passage it wasn't given
- A 7-tool agent loop on a local Qwen2.5-7B (Ollama), with Gemini and a fake LLM for tests
- Drug checker over 1,175 LiverTox drugs, including Indian brand names; lab-report reader that converts Indian units ("2.1 lakhs/cumm")
- Rule-based safety guardrails that run before the LLM: emergencies, crisis messages (Tele-MANAS 14416) and dosing requests get fixed safe replies

**Results:**

- Fatty-liver model AUROC 0.839 (95% CI 0.817–0.860), beating the Fatty Liver Index by 0.019 (CI +0.009 to +0.029)
- Liver-stiffness model AUROC 0.798 vs 0.693 for the NAFLD Fibrosis Score
- Hybrid retrieval hit@3 93.8% vs 84.4% for either method alone; 0 invented citations shown to users
- Drug lookup 99.4% top-1 accuracy over 909 queries, 0% false matches
- LLM re-ranking cut meal-calorie error 62% (174.6 → 66.7 kcal) on Nutrition5k
- Safety routing 90.9% on a blind held-out set; CI fails the build if emergency recall drops below 100%
- Agent task success 73.3% → 93.3% after an eval-driven fix (development set of 15 scenarios)
- 90 tests, 3-job CI, Docker multi-stage build

**Stack:** Python 3.12, FastAPI, SQLAlchemy, Pydantic, JWT, XGBoost, scikit-learn, TreeSHAP, nomic-embed-text, BM25, Ollama, Gemini, React 18, TypeScript, Tailwind, Framer Motion, Recharts, Docker

**Limits:** not clinically validated; trained on one US cohort; the 93.3% agent number is from a development set.

### 4. DocuSense: research-paper RAG where every component earned its place

**Links:** [live app](https://akhilll0305--docusense-web.modal.run/static/index.html) · [code](https://github.com/akhilll0305/DocuSense)

**Team:** solo

**What it does:** Answers questions over research papers with hybrid retrieval, reranking, verified citations, and a check of every answer sentence against the retrieved text.

**The angle:** every component was measured on QASPER (80 papers, 1,048 chunks, 259 questions) with paired significance tests and 10,000-sample bootstrap intervals before it was kept. Five features that sounded helpful were measured and switched off, including LLM query rewriting (−18% MRR) and a fine-tuned reranker that didn't hold up on test.

**Results:**

- MRR 0.187 → 0.282 (+51%): hybrid search +20.2% (p = 0.0003), then cross-encoder rerank +25.8% (p = 0.0044)
- Fine-tuned embedder: +32% MRR for vector search and +26% for hybrid (p = 0.0002), matching the full rerank pipeline at 26 ms a query instead of 2.2 s
- ONNX Runtime instead of torch: identical metrics, 326 MB of memory instead of 758 MB
- Answer-F1 31.9 with a local 3B model, level with the QASPER paper's fine-tuned baseline
- 84% of 260 answer statements supported by a retrieved passage; CI fails if retrieval quality drops

**Stack:** FastAPI, JWT, Qdrant, SQLite, BM25, cross-encoder, DeBERTa-v3 NLI, ONNX Runtime, Ollama, Docker, deployed on Modal

## Research

You have two presented papers and one in preparation. Each comes from a semester minor project with your 3-person group.

| Paper | Venue and status | Your part | Links |
| --- | --- | --- | --- |
| CausalLine: Selective Recovery for Compromised Multi-Agent LLM Systems | In preparation (8-page paper) | *Core recovery pipeline: trace recording, counterfactual influence tests, the recovery planner and evaluation* | [code](https://github.com/Siddharthpandey20/CausalLine) |
| Comparative Performance Evaluation of Fixed-Time and Hierarchical Traffic Signal Control Using Real-World Urban Traffic Data | NCA 2026 workshop, Ortigia, Syracuse, Italy. Presented in person | Presenter; co-authored with Utkarsh Gupta and Siddharth | [paper](https://drive.google.com/file/d/1cO9z-j1rhokejBUGULMukMO7uQNwbwt7/view) · [code](https://github.com/akhilll0305/RL-Based-Multi-Agent-Traffic-control-system) |
| 2D Floor Plan Generation via Constraint Satisfaction Problem Modeling | 5th MMCITRE 2025. Presented in person, Certificate of Appreciation | Second of four authors, presenter, built the core CP-SAT logic; guided by Prof. Dr. Avantika Singh | [paper](https://drive.google.com/file/d/1xSFQdHA4XFp2WJAJbjszyDuddDg73rrP/view) · [code](https://github.com/akhilll0305/2D-Floor-Plan-Generation-Via-Constraint-Satisfaction-Problem-Modeling) |

### CausalLine (in preparation)

**Problem:** Multi-agent LLM systems can be attacked through prompt injection or poisoned tools and memory. Research mostly stops at detecting the attack. Current practice then throws away everything the compromised agent produced and everything downstream.

**Core idea:** exposure is not influence. A poisoned source being in an agent's context doesn't mean it changed that agent's output. CausalLine measures the difference, keeps work that was only exposed, and recomputes only work that was actually influenced.

**How:** counterfactual leave-one-out tests over a recorded trace, contamination that spreads only along influence proven by evidence, a cost-minimising recovery planner that optimises exactly what the verifier checks, and redundant sources removed together as one unit.

**Results:** keeps 17 to 69 points more clean work than agent-level taint recovery, with 0 unsafe recoveries across 24 attack scenarios × 30 runs and 4 detectors. A real-LLM mode runs 56 agents, 50 of them on a local Ollama.

**Limits:** the headline numbers come from the scripted evaluation; the real-LLM evaluation is still limited.

### Hierarchical multi-agent RL for secure traffic control (NCA 2026)

**What:** Double DQN agents control traffic signals in SUMO with PyTorch, scaling from 1 to 4 to 8 intersections, with transfer learning from a single-agent model and supervisor agents coordinating the network. An LSTM forecasts sensor readings to catch 5 kinds of sensor-spoofing attacks.

**Results (corrected numbers from your report):**

- 1 intersection: ties Webster timing, which is near-optimal there
- 4 intersections: 2.7% less time per car than Webster (p < 0.001), 14% less waiting
- 8 intersections: global supervisors cut time per car 4.6% vs Webster (p < 0.001) and waiting 16% vs plain DDQN
- Security: false alarms 13% → 0.1% vs a z-score detector, recovering 29% of the strongest attack's damage

### 2D floor plan generation via constraint satisfaction (MMCITRE 2025)

**What:** Floor plan layout modelled as a constraint satisfaction problem and solved with Google OR-Tools CP-SAT. Rooms are placed on a grid with hard constraints (no overlap, boundaries, minimum sizes) and soft goals (adjacency, compactness). It needs no training data, and the solver's choices can be traced.

**Results (10 runs, 400 m², 5 rooms):** 100% hard-constraint satisfaction, 85.82% space use, 90% compactness, 81.40% adjacency satisfaction, 89.38% layout quality index, under 8 s average solve time.

## More projects

### LUMEN: AI personal finance assistant

**Award:** Overall 2nd place, Hack-A-Sol 4.0 (24-hour hackathon, Nov 2025)

**Links:** [code](https://github.com/akhilll0305/LUMEN-FINAL-PROJECT)

**Team:** 4. You and Shashank Verma built the whole frontend (dashboards, auth, analytics pages, chat interface) and wired the full system together: API calls, real-time state and routing.

**What it does:** Captures transactions automatically from Gmail receipts and bank SMS (n8n webhooks into FastAPI), or by manual entry. Users ask questions like "Zomato orders above ₹500" in plain language, answered by semantic search over 1,000+ records (FAISS + Gemini). Isolation Forest plus 3σ/6σ rules flag unusual amounts, odd timings and bursts of transactions.

**Stack:** React, TypeScript, Vite, FastAPI, Gemini, FAISS, Sentence Transformers, n8n, Isolation Forest

### StudyAI: multimodal study platform

**Award:** 2nd Runner-Up (3rd place), Open Track, APIhub.digital Hackathon

**Links:** [code](https://github.com/akhilll0305/Study_AI_Complete_Project)

**Team:** 3 (with Siddharth and Utkarsh Gupta). Your role: *worked on the core AI features (processing uploaded material and generating flashcards, quizzes and answers) and built the frontend*.

**What it does:** Turns PDFs, notes, YouTube links, audio and images into flashcards, sticky notes, MCQs with explanations, mind maps, YouTube summaries and Q&A over your own material, with progress dashboards for study groups.

**Stack:** FastAPI, Gemini, LangGraph, FAISS, Whisper, EasyOCR, pdfplumber

### Smaller builds (optional, private repos)

Private repos with no public demo yet:

- **resume-forge:** A local-first tool that tailors your resume to each job description using a model running on your own machine, so nothing leaves your computer. It also tracks every application. Built with Ollama, FastAPI and React.
- **ai-call-agent:** An Android app with an AI agent that answers calls when you can't. It works out how urgent the call is, then either escalates it to you or takes a message. Built in Kotlin.
- **panda-eye-in-hand-grasping:** A Franka Panda robot arm with a camera on its hand that finds and picks up objects in a PyBullet simulation. It uses RGB-D perception with ICP, RANSAC, DBSCAN and YOLOv8.
- **encore:** A self-hosted, Spotify-style music player for Windows and Android that personalises what plays next from your listening.
- **Axon:** An agent debugger that shows which piece of context caused each decision an agent made, not just which tools it called. In progress.
- **Edith:** A personal AI assistant. In progress.

## Awards, experience, leadership and education

### Hackathons and awards

| Result | Event | Project | When |
| --- | --- | --- | --- |
| 1st place, AI/ML Track | Hack-A-Sol 5.0 | ZeroGuess | Nov 2026 |
| Top 20 of 702 submissions, featured in project gallery | Flip the Switch (WeMakeDevs × DevTools Academy × Switch) | Prove It | Nov 2026 |
| Overall 2nd place | Hack-A-Sol 4.0 | LUMEN | Nov 2025 |
| 2nd Runner-Up, Open Track | APIhub.digital Hackathon | StudyAI | 2025 |
| Idea selected for the state-level buildathon | NxtWave Buildathon × OpenAI Academy | *Own project idea* | 2025 |
| Certificate of Appreciation | MMCITRE 2025 conference | Floor plan paper | 2025 |

### Experience

**AI/ML Training Program, InLighnX Global Pvt. Ltd.** (Jul–Aug 2025, 1 month)

- Pneumonia detection and traffic-sign recognition with CNNs, TensorFlow and OpenCV
- Fraud detection and churn prediction with XGBoost, gradient boosting and SMOTE
- Fake-news detection and sentiment analysis with BERT, LSTM and TF-IDF

### Leadership

**Core Member, AI/ML Club, IIIT Naya Raipur** (Aug 2025 – Jul 2026)

- Organised workshops and hackathons for 100+ students
- Helped run the AI Impact Summit 2026 at the college for the state

### Education

**B.Tech in Data Science and Artificial Intelligence**, Dr. Shyama Prasad Mukherjee International Institute of Information Technology, Naya Raipur (2024–2028)

### Courses

- [AI Engineer Core Track: LLM Engineering, RAG, QLoRA, Agents](https://www.udemy.com/certificate/UC-b59c400a-c201-486f-9cc0-4f5674607a44/) (Udemy, Ed Donner): eight-week program building eight LLM applications
- [AI Engineer Agentic Track: The Complete Agent & MCP Course](https://www.udemy.com/certificate/UC-0cc7b4a2-7554-4252-bd52-e8b55e5f68a3/) (Udemy)
- Claude Code in Action (Anthropic, Mar 2026)

## Skills

| Area | Skills | Shown in |
| --- | --- | --- |
| LLM and agents | RAG (hybrid BM25 + vector, RRF, cross-encoder reranking), tool-calling agents, structured outputs, MCP, LLM evaluation, NLI answer checking, LangGraph, Ollama, Gemini, Claude Code, Codex | ZeroGuess, DocuSense, Liver Buddy, Prove It, StudyAI |
| Machine learning | PyTorch, scikit-learn, XGBoost, TreeSHAP, embedding fine-tuning, LoRA/QLoRA, CNNs, LSTMs, BERT | Liver Buddy, DocuSense, traffic RL, InLighnX |
| Reinforcement learning and optimisation | Double DQN, multi-agent RL, transfer learning, SUMO, OR-Tools CP-SAT | Traffic RL paper, floor plan paper |
| Evaluation | Held-out sets, bootstrap confidence intervals, paired significance tests, ablations, AUROC, MRR, NDCG, CI quality gates | DocuSense, Liver Buddy, ZeroGuess |
| Backend and deployment | Python, TypeScript, FastAPI, PostgreSQL + pgvector, Qdrant, FAISS, SQLite, Docker, GitHub Actions, ONNX Runtime, Modal, Railway | All featured projects |
| Frontend | React, Vite, Tailwind CSS | ZeroGuess, Liver Buddy, LUMEN |

## Now

- Writing up CausalLine as an 8-page paper
- Building Axon, an agent debugger that shows which piece of context caused each decision
- Looking for AI Engineer, ML Engineer and Forward Deployed Engineer internships

## Contact

- Email: r.akhilreddy007@gmail.com (college: rajgire24102@iiitnr.edu.in)
- LinkedIn: [linkedin.com/in/r-akhil-reddy-728890319](https://www.linkedin.com/in/r-akhil-reddy-728890319)
- GitHub: [github.com/akhilll0305](https://github.com/akhilll0305)
- Location: Hyderabad, India; studying in Naya Raipur; open to remote
- Resumes: AI Engineer PDF and ML Engineer PDF

## Media

All images, screenshots, demo videos and other media for each project are in the folder named `source`. Where a project has no media there, its written description above is complete on its own, so use it as the full project entry.
