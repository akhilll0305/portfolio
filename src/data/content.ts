// Single source of truth for every word on the site.
// Edit here; pages and the 3D scene read from this file.

export type Link = { label: string; href: string }
export type Stat = { value: string; label: string }
export type Shot = { src: string; alt: string; wide?: boolean }

export type Mission = {
  slug: string
  code: string
  name: string
  tagline: string
  /** one plain-language sentence a non-specialist understands */
  summary: string
  /** short type label, e.g. 'Document AI · RAG' */
  category: string
  award?: string
  /** shorter award line for the home chapter */
  awardShort?: string
  links: Link[]
  team: string
  role?: string
  problem: string
  what: string
  rule?: string
  ruleTitle?: string
  how: string[]
  howTitle?: string
  stats: Stat[]
  results: string[]
  stack: string[]
  limits?: string
  shots: Shot[]
  kind: 'featured' | 'more'
}

export const person = {
  name: 'Rajgire Akhil Reddy',
  short: 'Akhil Reddy',
  first: 'AKHIL',
  last: 'REDDY',
  headline: 'I build AI systems that show their evidence.',
  intro:
    'AI engineer in my third year of Data Science and AI at IIIT Naya Raipur, open to AI Engineer, ML Engineer and Forward Deployed Engineer internships.',
  about: [
    "I'm a third-year B.Tech student in Data Science and AI at IIIT Naya Raipur. Most of what I build makes AI prove itself: answers that cite their source or refuse to answer, agents that must reproduce a bug before anyone trusts the report, and models compared against real baselines with confidence intervals.",
    "My recent work covers retrieval (ZeroGuess, DocuSense), agents (Prove It, Liver Buddy) and research on multi-agent systems (CausalLine, traffic-signal RL). I've presented papers at MMCITRE 2025 and at the NCA 2026 workshop in Italy, and my teams have placed at four hackathons.",
    "I care about the boring parts that make AI usable: evaluation sets, held-out tests, significance checks, CI gates and honest limitations. If a number is on this site, there's a script in the repo that produces it.",
  ],
  highlights: [
    { value: '1st', label: 'AI/ML Track, Hack-A-Sol 5.0' },
    { value: 'Top 20', label: 'of 702 submissions, Flip the Switch' },
    { value: '2', label: 'papers presented, MMCITRE 2025 and NCA 2026 in Italy' },
    { value: '2', label: 'products live, ZeroGuess and DocuSense' },
  ] as Stat[],
  avatar: '/media/akhil.webp',
  email: 'r.akhilreddy007@gmail.com',
  collegeEmail: 'rajgire24102@iiitnr.edu.in',
  linkedin: 'https://www.linkedin.com/in/r-akhil-reddy-728890319',
  github: 'https://github.com/akhilll0305',
  location: 'Hyderabad, India · studying in Naya Raipur · open to remote',
  resume: '/resume/Akhil-Reddy-AI-Engineer.pdf',
}

export const missions: Mission[] = [
  {
    slug: 'zeroguess',
    code: 'ZG-01',
    name: 'ZeroGuess',
    tagline: 'Verifiable document AI for insurance policies',
    summary: 'An AI assistant that answers questions about insurance and banking policies, and backs every sentence with the exact quote from the source PDF.',
    category: 'Document AI · RAG',
    award: '1st place, AI/ML Track (problem AIML-02), Hack-A-Sol 5.0',
    links: [
      { label: 'Live app', href: 'https://zeroguess-production.up.railway.app/' },
      { label: '4-min demo', href: 'https://drive.google.com/file/d/1cTMxMfCiDXX6Jdb44rEvyx9vmzfnlZAr/view' },
      { label: 'Code', href: 'https://github.com/Siddharthpandey20/ZeroGuessing' },
    ],
    team: 'Team of 4 (Team Pikachu, with Siddharth, Utkarsh Gupta and Shashank Verma)',
    role: 'Worked on the core pipeline (hybrid search, claim verification and the rule-in-force timeline) and built the React frontend, including the live answer trace.',
    problem:
      'Banks and insurers run on PDFs that amend each other. A master policy says the prepayment charge is 2%, a 2025 circular cuts it to 1%, and a 2026 circular makes it nil for individuals. Chatbots blend these, miss conflicts, and invent details when the documents are silent.',
    what:
      'ZeroGuess answers questions (in English or Hindi, as of any date) and proves every sentence against the source PDFs. If it can\'t find proof, it says "I don\'t have proof for this."',
    how: [
      'Hybrid search in PostgreSQL + pgvector (vectors and full-text, fused with RRF) returns 40 evidence sentences, each tagged as current, superseded or not yet in force.',
      'The model drafts short claims, and each claim must cite evidence IDs.',
      'Code verifies every claim: the IDs exist, the numbers appear in the quote, the clause is in force on that date, and a judge model agrees.',
      'A contradiction check flags documents that disagree, and the UI streams every step live.',
    ],
    stats: [
      { value: '95.7%', label: 'answers correct, 127 scored questions' },
      { value: '96.5%', label: 'citations contain the exact quote' },
      { value: '+5.3', label: 'points over GPT-6 Luna (high), same pipeline' },
      { value: '12 s', label: 'median to a verified answer' },
    ],
    results: [
      '95.7% of answers correct on 127 scored questions over 10 real Indian health-insurance policies',
      '96.5% of citations contain the exact quote',
      '5.3 points above GPT-6 Luna (high) run through the same pipeline; 3.5% false alarms vs 4.4% for Luna',
      'Both planted conflicts found, with both quotes; 12 s median to a verified answer; 175 tests',
    ],
    stack: ['React 19', 'TypeScript', 'Vite', 'FastAPI (SSE)', 'PostgreSQL 17 + pgvector', 'PyMuPDF', 'Gemini (swappable)', 'Docker', 'Railway'],
    shots: [
      { src: '/media/zeroguess/landing.webp', alt: 'ZeroGuess landing page: every answer arrives with its proof', wide: true },
      { src: '/media/zeroguess/timeline.webp', alt: 'Amendment timeline showing which clause is in force on a date', wide: true },
      { src: '/media/zeroguess/end-to-end.webp', alt: 'End-to-end pipeline diagram' },
      { src: '/media/zeroguess/claim-judged.webp', alt: 'How a single claim is judged' },
      { src: '/media/zeroguess/architecture.webp', alt: 'System architecture', wide: true },
    ],
    kind: 'featured',
  },
  {
    slug: 'prove-it',
    code: 'PI-02',
    name: 'Prove It',
    tagline: 'Agents make AI-written bug reports prove themselves',
    summary: 'A team of AI agents that checks security bug reports by actually reproducing the bug in a sandbox, before a human has to read them.',
    category: 'AI agents · Security',
    award:
      'Top 20 of 702 submissions (7,828 participants, 1,672 teams), Flip the Switch by WeMakeDevs × DevTools Academy with Switch (SandboxAQ). Featured in the official project gallery',
    awardShort: 'Top 20 of 702 submissions, Flip the Switch (WeMakeDevs × Switch). Featured in the project gallery',
    links: [
      { label: 'Code', href: 'https://github.com/akhilll0305/team-pikachu-switch-ai' },
      { label: 'Demo video', href: 'https://lnkd.in/d2jBiB2a' },
    ],
    team: 'Team of 4 (with Utkarsh Gupta and Siddarth Vaidya)',
    role: 'Worked on the core pipeline (the sandbox checks and the Reproducer and Skeptic agent flow) and the front end of the project.',
    problem:
      'AI can write a plausible vulnerability report in seconds, but a security engineer needs 30 to 60 minutes to check one. Projects like curl ended their bug bounties because of AI spam.',
    what: "Prove It doesn't try to detect AI. It requires proof. Code decides, agents argue, humans rule.",
    how: [
      'An intake agent (plain Python, no LLM) screens the report in a Switch room and demands a data-only proof.',
      'A Claude Code "Reproducer" agent runs the proof in a Docker sandbox on both the vulnerable and the patched build.',
      'An OpenAI Codex "Skeptic" agent reads the evidence itself and agrees or disputes with a reason code.',
      "The maintainer sees a fixed-field ticket with the verdict, never the reporter's prose.",
    ],
    stats: [
      { value: '2 / 2', label: 'real CVEs reproduced, 2 false reports rejected' },
      { value: '18 / 18', label: 'live sandbox runs agreed with their check' },
      { value: '75 s', label: 'fastest live verdict' },
      { value: '14×', label: "faster than an engineer's first pass, at least" },
    ],
    results: [
      'Reproduced 2 real CVEs (PyYAML CVE-2020-14343, sqlparse CVE-2023-30608) and rejected 2 false reports',
      '18/18 live sandbox runs agreed with their check; 35/35 live Switch checks passed',
      "Fastest live verdict 75 s; every verdict under 2 min 10 s, at least 14x faster than an engineer's first pass",
      '325 tests, CI green',
    ],
    stack: ['Python', 'Switch agent protocol', 'Switch Trust guardrails', 'Claude Code', 'OpenAI Codex', 'Docker', 'Mattermost', 'GitHub Actions'],
    shots: [],
    kind: 'featured',
  },
  {
    slug: 'liver-buddy',
    code: 'LB-03',
    name: 'Liver Buddy',
    tagline: 'A grounded clinical AI copilot for fatty liver disease',
    summary: 'A health assistant for fatty liver disease that reads lab reports, estimates risk with a trained model and answers from clinical guidelines with citations.',
    category: 'Health AI · ML + RAG',
    links: [{ label: 'Code', href: 'https://github.com/akhilll0305/liverbuddy' }],
    team: 'Solo. A full rebuild of my first-year hackathon project (v1 was a Streamlit app that sent form inputs straight to an LLM)',
    problem:
      "About 1 in 3 adults has fatty liver disease (MASLD). It's usually silent, patients get lab reports they can't read, and the guidelines are long PDFs for doctors. In health, a made-up answer is dangerous.",
    what:
      'Users enter checkup numbers, upload a lab-report PDF, describe a meal or list their medicines. They get risk scores, an ML risk estimate, liver-safety grades for drugs, a meal score and cited answers from clinical guidelines.',
    ruleTitle: 'Core rule',
    rule: 'The LLM never produces a number or a safety decision. It only picks tools, extracts structured data and explains. Formulas, a trained model and curated databases produce every number.',
    how: [
      '5 clinical scores (FIB-4, NFS, FLI, HSI, APRI) and the 2023 MASLD criteria, coded and unit-tested against published examples',
      "XGBoost models trained on 7,094 NHANES adults with FibroScan labels, with TreeSHAP explanations of what pushed each person's risk up or down",
      "Hybrid RAG over the AASLD 2023 and EASL 2024 guidelines plus NIH LiverTox; it refuses before calling the LLM when retrieval is weak, and code withholds any answer that cites a passage it wasn't given",
      'A 7-tool agent loop on a local Qwen2.5-7B (Ollama), with Gemini and a fake LLM for tests',
      'Drug checker over 1,175 LiverTox drugs, including Indian brand names; lab-report reader that converts Indian units ("2.1 lakhs/cumm")',
      'Rule-based safety guardrails that run before the LLM: emergencies, crisis messages (Tele-MANAS 14416) and dosing requests get fixed safe replies',
    ],
    stats: [
      { value: '0.839', label: 'fatty-liver AUROC (95% CI 0.817–0.860)' },
      { value: '93.8%', label: 'hybrid retrieval hit@3' },
      { value: '99.4%', label: 'drug lookup top-1, 0% false matches' },
      { value: '100%', label: 'emergency recall, enforced by CI' },
    ],
    results: [
      'Fatty-liver model AUROC 0.839 (95% CI 0.817–0.860), beating the Fatty Liver Index by 0.019 (CI +0.009 to +0.029)',
      'Liver-stiffness model AUROC 0.798 vs 0.693 for the NAFLD Fibrosis Score',
      'Hybrid retrieval hit@3 93.8% vs 84.4% for either method alone; 0 invented citations shown to users',
      'Drug lookup 99.4% top-1 accuracy over 909 queries, 0% false matches',
      'LLM re-ranking cut meal-calorie error 62% (174.6 → 66.7 kcal) on Nutrition5k',
      'Safety routing 90.9% on a blind held-out set; CI fails the build if emergency recall drops below 100%',
      'Agent task success 73.3% → 93.3% after an eval-driven fix (development set of 15 scenarios)',
      '90 tests, 3-job CI, Docker multi-stage build',
    ],
    stack: ['Python 3.12', 'FastAPI', 'SQLAlchemy', 'Pydantic', 'JWT', 'XGBoost', 'scikit-learn', 'TreeSHAP', 'nomic-embed-text', 'BM25', 'Ollama', 'Gemini', 'React 18', 'TypeScript', 'Tailwind', 'Framer Motion', 'Recharts', 'Docker'],
    limits: 'Not clinically validated; trained on one US cohort; the 93.3% agent number is from a development set.',
    shots: [],
    kind: 'featured',
  },
  {
    slug: 'docusense',
    code: 'DS-04',
    name: 'DocuSense',
    tagline: 'Research-paper RAG where every component earned its place',
    summary: 'A question-answering tool for research papers that cites its sources, where every part of the search pipeline was kept only if tests proved it helped.',
    category: 'RAG · Evaluation',
    links: [
      { label: 'Live app', href: 'https://akhilll0305--docusense-web.modal.run/static/index.html' },
      { label: 'Code', href: 'https://github.com/akhilll0305/DocuSense' },
    ],
    team: 'Solo',
    problem: '',
    what: 'Answers questions over research papers with hybrid retrieval, reranking, verified citations, and a check of every answer sentence against the retrieved text.',
    ruleTitle: 'The angle',
    rule: "Every component was measured on QASPER (80 papers, 1,048 chunks, 259 questions) with paired significance tests and 10,000-sample bootstrap intervals before it was kept. Five features that sounded helpful were measured and switched off, including LLM query rewriting (−18% MRR) and a fine-tuned reranker that didn't hold up on test.",
    how: [],
    stats: [
      { value: '+51%', label: 'MRR, 0.187 → 0.282' },
      { value: '26 ms', label: 'a query instead of 2.2 s, same quality' },
      { value: '326 MB', label: 'memory with ONNX, down from 758 MB' },
      { value: '84%', label: 'answer statements supported by a passage' },
    ],
    results: [
      'MRR 0.187 → 0.282 (+51%): hybrid search +20.2% (p = 0.0003), then cross-encoder rerank +25.8% (p = 0.0044)',
      'Fine-tuned embedder: +32% MRR for vector search and +26% for hybrid (p = 0.0002), matching the full rerank pipeline at 26 ms a query instead of 2.2 s',
      'ONNX Runtime instead of torch: identical metrics, 326 MB of memory instead of 758 MB',
      "Answer-F1 31.9 with a local 3B model, level with the QASPER paper's fine-tuned baseline",
      '84% of 260 answer statements supported by a retrieved passage; CI fails if retrieval quality drops',
    ],
    stack: ['FastAPI', 'JWT', 'Qdrant', 'SQLite', 'BM25', 'Cross-encoder', 'DeBERTa-v3 NLI', 'ONNX Runtime', 'Ollama', 'Docker', 'Modal'],
    shots: [
      { src: '/media/docusense/landing.webp', alt: 'DocuSense landing page', wide: true },
      { src: '/media/docusense/chat.webp', alt: 'Chat over a shelf of research papers' },
      { src: '/media/docusense/responses.webp', alt: 'Answers with verified citations' },
      { src: '/media/docusense/modal-logs.webp', alt: 'Deployment logs on Modal', wide: true },
    ],
    kind: 'featured',
  },
  {
    slug: 'lumen',
    code: 'LM-05',
    name: 'LUMEN',
    tagline: 'AI personal finance assistant',
    summary: 'A personal finance assistant that logs transactions from Gmail and SMS, answers spending questions in plain language and flags unusual payments.',
    category: 'Fintech · Hackathon',
    award: 'Overall 2nd place, Hack-A-Sol 4.0 (24-hour hackathon, Nov 2025)',
    links: [{ label: 'Code', href: 'https://github.com/akhilll0305/LUMEN-FINAL-PROJECT' }],
    team: 'Team of 4',
    role: 'Shashank Verma and I built the whole frontend (dashboards, auth, analytics pages, chat interface) and wired the full system together: API calls, real-time state and routing.',
    problem: '',
    what:
      'Captures transactions automatically from Gmail receipts and bank SMS (n8n webhooks into FastAPI), or by manual entry. Users ask questions like "Zomato orders above ₹500" in plain language, answered by semantic search over 1,000+ records (FAISS + Gemini). Isolation Forest plus 3σ/6σ rules flag unusual amounts, odd timings and bursts of transactions.',
    how: [],
    stats: [
      { value: '2nd', label: 'overall, Hack-A-Sol 4.0' },
      { value: '24 h', label: 'hackathon build' },
      { value: '1,000+', label: 'records searchable in plain language' },
    ],
    results: [],
    stack: ['React', 'TypeScript', 'Vite', 'FastAPI', 'Gemini', 'FAISS', 'Sentence Transformers', 'n8n', 'Isolation Forest'],
    shots: [
      { src: '/media/lumen/hero.webp', alt: 'LUMEN landing page', wide: true },
      { src: '/media/lumen/analytics.webp', alt: 'Spending analytics dashboard' },
      { src: '/media/lumen/login.webp', alt: 'Sign in screen' },
    ],
    kind: 'more',
  },
  {
    slug: 'studyai',
    code: 'SA-06',
    name: 'StudyAI',
    tagline: 'Multimodal study platform',
    summary: 'A study platform that turns PDFs, notes, videos and audio into flashcards, quizzes, mind maps and summaries.',
    category: 'EdTech · Multimodal',
    award: '2nd Runner-Up (3rd place), Open Track, APIhub.digital Hackathon',
    links: [{ label: 'Code', href: 'https://github.com/akhilll0305/Study_AI_Complete_Project' }],
    team: 'Team of 3 (with Siddharth and Utkarsh Gupta)',
    role: 'Worked on the core AI features (processing uploaded material and generating flashcards, quizzes and answers) and built the frontend.',
    problem: '',
    what:
      'Turns PDFs, notes, YouTube links, audio and images into flashcards, sticky notes, MCQs with explanations, mind maps, YouTube summaries and Q&A over your own material, with progress dashboards for study groups.',
    how: [],
    stats: [
      { value: '3rd', label: 'place, Open Track, APIhub.digital' },
      { value: '5', label: 'input types: PDFs, notes, YouTube, audio, images' },
    ],
    results: [],
    stack: ['FastAPI', 'Gemini', 'LangGraph', 'FAISS', 'Whisper', 'EasyOCR', 'pdfplumber'],
    shots: [
      { src: '/media/studyai/landing.webp', alt: 'StudyAI landing page', wide: true },
      { src: '/media/studyai/mindmap.webp', alt: 'Generated mind map' },
      { src: '/media/studyai/video-summary.webp', alt: 'YouTube video summary' },
      { src: '/media/studyai/group.webp', alt: 'Study group dashboard' },
    ],
    kind: 'more',
  },
]

export type Paper = {
  slug: string
  title: string
  short: string
  /** one plain-language sentence */
  summary: string
  venue: string
  status: string
  part: string
  links: Link[]
  problem?: string
  idea?: string
  how?: string
  what?: string
  results: string[]
  limits?: string
  shots: Shot[]
}

export const papers: Paper[] = [
  {
    slug: 'causalline',
    short: 'CausalLine',
    summary: 'How to recover a multi-agent AI system after an attack without throwing away work the attack never touched.',
    title: 'CausalLine: Selective Recovery for Compromised Multi-Agent LLM Systems',
    venue: '8-page paper',
    status: 'In preparation',
    part: 'Core recovery pipeline: trace recording, counterfactual influence tests, the recovery planner and evaluation',
    links: [{ label: 'Code', href: 'https://github.com/Siddharthpandey20/CausalLine' }],
    problem:
      'Multi-agent LLM systems can be attacked through prompt injection or poisoned tools and memory. Research mostly stops at detecting the attack. Current practice then throws away everything the compromised agent produced and everything downstream.',
    idea:
      "Exposure is not influence. A poisoned source being in an agent's context doesn't mean it changed that agent's output. CausalLine measures the difference, keeps work that was only exposed, and recomputes only work that was actually influenced.",
    how: 'Counterfactual leave-one-out tests over a recorded trace, contamination that spreads only along influence proven by evidence, a cost-minimising recovery planner that optimises exactly what the verifier checks, and redundant sources removed together as one unit.',
    results: [
      'Keeps 17 to 69 points more clean work than agent-level taint recovery',
      '0 unsafe recoveries across 24 attack scenarios × 30 runs and 4 detectors',
      'A real-LLM mode runs 56 agents, 50 of them on a local Ollama',
    ],
    limits: 'The headline numbers come from the scripted evaluation; the real-LLM evaluation is still limited.',
    shots: [],
  },
  {
    slug: 'traffic-rl',
    short: 'Traffic RL',
    summary: 'Reinforcement-learning agents that time traffic lights across a network of junctions, tested on real city traffic data.',
    title: 'Comparative Performance Evaluation of Fixed-Time and Hierarchical Traffic Signal Control Using Real-World Urban Traffic Data',
    venue: 'NCA 2026 workshop, Ortigia, Syracuse, Italy',
    status: 'Presented in person',
    part: 'Presenter; co-authored with Utkarsh Gupta and Siddharth',
    links: [
      { label: 'Paper', href: 'https://drive.google.com/file/d/1cO9z-j1rhokejBUGULMukMO7uQNwbwt7/view' },
      { label: 'Code', href: 'https://github.com/akhilll0305/RL-Based-Multi-Agent-Traffic-control-system' },
    ],
    what:
      'Double DQN agents control traffic signals in SUMO with PyTorch, scaling from 1 to 4 to 8 intersections, with transfer learning from a single-agent model and supervisor agents coordinating the network. An LSTM forecasts sensor readings to catch 5 kinds of sensor-spoofing attacks.',
    results: [
      '1 intersection: ties Webster timing, which is near-optimal there',
      '4 intersections: 2.7% less time per car than Webster (p < 0.001), 14% less waiting',
      '8 intersections: global supervisors cut time per car 4.6% vs Webster (p < 0.001) and waiting 16% vs plain DDQN',
      "Security: false alarms 13% → 0.1% vs a z-score detector, recovering 29% of the strongest attack's damage",
    ],
    shots: [
      { src: '/media/traffic/architecture.webp', alt: 'Hierarchical multi-agent architecture', wide: true },
      { src: '/media/traffic/wait-time.webp', alt: 'Average wait time on SCATS data' },
      { src: '/media/traffic/throughput.webp', alt: 'Throughput on SCATS data' },
      { src: '/media/traffic/avg-queue.webp', alt: 'Average queue length on SCATS data' },
    ],
  },
  {
    slug: 'floor-plan',
    short: 'Floor plans',
    summary: 'Generating house floor plans by solving constraints, with no training data and choices you can trace.',
    title: '2D Floor Plan Generation via Constraint Satisfaction Problem Modeling',
    venue: '5th MMCITRE 2025',
    status: 'Presented in person · Certificate of Appreciation',
    part: 'Second of four authors, presenter, built the core CP-SAT logic; guided by Prof. Dr. Avantika Singh',
    links: [
      { label: 'Paper', href: 'https://drive.google.com/file/d/1xSFQdHA4XFp2WJAJbjszyDuddDg73rrP/view' },
      { label: 'Code', href: 'https://github.com/akhilll0305/2D-Floor-Plan-Generation-Via-Constraint-Satisfaction-Problem-Modeling' },
    ],
    what:
      "Floor plan layout modelled as a constraint satisfaction problem and solved with Google OR-Tools CP-SAT. Rooms are placed on a grid with hard constraints (no overlap, boundaries, minimum sizes) and soft goals (adjacency, compactness). It needs no training data, and the solver's choices can be traced.",
    results: [
      '100% hard-constraint satisfaction (10 runs, 400 m², 5 rooms)',
      '85.82% space use, 90% compactness, 81.40% adjacency satisfaction',
      '89.38% layout quality index, under 8 s average solve time',
    ],
    shots: [
      { src: '/media/floorplan/pipeline.webp', alt: 'CP-SAT floor plan pipeline', wide: true },
      { src: '/media/floorplan/layout.webp', alt: 'A generated floor plan layout' },
    ],
  },
]

export const smallBuilds = [
  { name: 'resume-forge', text: 'A local-first tool that tailors your resume to each job description using a model running on your own machine, so nothing leaves your computer. It also tracks every application.', stack: 'Ollama · FastAPI · React' },
  { name: 'ai-call-agent', text: "An Android app with an AI agent that answers calls when you can't. It works out how urgent the call is, then either escalates it to you or takes a message.", stack: 'Kotlin' },
  { name: 'panda-eye-in-hand-grasping', text: 'A Franka Panda robot arm with a camera on its hand that finds and picks up objects in a PyBullet simulation.', stack: 'RGB-D · ICP · RANSAC · DBSCAN · YOLOv8' },
  { name: 'encore', text: 'A self-hosted, Spotify-style music player for Windows and Android that personalises what plays next from your listening.', stack: 'Windows · Android' },
  { name: 'Axon', text: 'An agent debugger that shows which piece of context caused each decision an agent made, not just which tools it called.', stack: 'In progress' },
  { name: 'Edith', text: 'A personal AI assistant.', stack: 'In progress' },
]

export const awards = [
  { result: '1st place, AI/ML Track', event: 'Hack-A-Sol 5.0', project: 'ZeroGuess', when: 'Nov 2026' },
  { result: 'Top 20 of 702', event: 'Flip the Switch (WeMakeDevs × DevTools Academy × Switch)', project: 'Prove It', when: 'Nov 2026' },
  { result: 'Overall 2nd place', event: 'Hack-A-Sol 4.0', project: 'LUMEN', when: 'Nov 2025' },
  { result: '2nd Runner-Up, Open Track', event: 'APIhub.digital Hackathon', project: 'StudyAI', when: '2025' },
  { result: 'Idea selected for state-level buildathon', event: 'NxtWave Buildathon × OpenAI Academy', project: 'Own project idea', when: '2025' },
  { result: 'Certificate of Appreciation', event: 'MMCITRE 2025 conference', project: 'Floor plan paper', when: '2025' },
]

export const experience = {
  role: 'AI/ML Training Program',
  org: 'InLighnX Global Pvt. Ltd.',
  when: 'Jul–Aug 2025 · 1 month',
  points: [
    'Pneumonia detection and traffic-sign recognition with CNNs, TensorFlow and OpenCV',
    'Fraud detection and churn prediction with XGBoost, gradient boosting and SMOTE',
    'Fake-news detection and sentiment analysis with BERT, LSTM and TF-IDF',
  ],
}

export const leadership = {
  role: 'Core Member, AI/ML Club',
  org: 'IIIT Naya Raipur',
  when: 'Aug 2025 – Jul 2026',
  points: ['Organised workshops and hackathons for 100+ students', 'Helped run the AI Impact Summit 2026 at the college for the state'],
}

export const education = {
  degree: 'B.Tech in Data Science and Artificial Intelligence',
  school: 'Dr. Shyama Prasad Mukherjee International Institute of Information Technology, Naya Raipur',
  when: '2024–2028',
}

export const courses = [
  { name: 'AI Engineer Core Track: LLM Engineering, RAG, QLoRA, Agents', by: 'Udemy, Ed Donner', href: 'https://www.udemy.com/certificate/UC-b59c400a-c201-486f-9cc0-4f5674607a44/' },
  { name: 'AI Engineer Agentic Track: The Complete Agent & MCP Course', by: 'Udemy', href: 'https://www.udemy.com/certificate/UC-0cc7b4a2-7554-4252-bd52-e8b55e5f68a3/' },
  { name: 'Claude Code in Action', by: 'Anthropic, Mar 2026' },
]

export const skills = [
  { area: 'LLM and agents', items: 'RAG (hybrid BM25 + vector, RRF, cross-encoder reranking), tool-calling agents, structured outputs, MCP, LLM evaluation, NLI answer checking, LangGraph, Ollama, Gemini, Claude Code, Codex', shown: 'ZeroGuess, DocuSense, Liver Buddy, Prove It, StudyAI' },
  { area: 'Machine learning', items: 'PyTorch, scikit-learn, XGBoost, TreeSHAP, embedding fine-tuning, LoRA/QLoRA, CNNs, LSTMs, BERT', shown: 'Liver Buddy, DocuSense, traffic RL, InLighnX' },
  { area: 'RL and optimisation', items: 'Double DQN, multi-agent RL, transfer learning, SUMO, OR-Tools CP-SAT', shown: 'Traffic RL paper, floor plan paper' },
  { area: 'Evaluation', items: 'Held-out sets, bootstrap confidence intervals, paired significance tests, ablations, AUROC, MRR, NDCG, CI quality gates', shown: 'DocuSense, Liver Buddy, ZeroGuess' },
  { area: 'Backend and deployment', items: 'Python, TypeScript, FastAPI, PostgreSQL + pgvector, Qdrant, FAISS, SQLite, Docker, GitHub Actions, ONNX Runtime, Modal, Railway', shown: 'All featured projects' },
  { area: 'Frontend', items: 'React, Vite, Tailwind CSS', shown: 'ZeroGuess, Liver Buddy, LUMEN' },
]

export const now = [
  'Writing up CausalLine as an 8-page paper',
  'Building Axon, an agent debugger that shows which piece of context caused each decision',
  'Looking for AI Engineer, ML Engineer and Forward Deployed Engineer internships',
]

/** Top navigation, in order. */
export const navItems = [
  { to: '/', label: 'Home' },
  { to: '/work', label: 'Work' },
  { to: '/research', label: 'Research' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
] as const

export const featured = missions.filter((m) => m.kind === 'featured')
export const getMission = (slug: string) => missions.find((m) => m.slug === slug)
export const getPaper = (slug: string) => papers.find((p) => p.slug === slug)
