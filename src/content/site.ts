/**
 * ─────────────────────────────────────────────────────────────────────────
 *  CENTRAL CONTENT FILE — edit this file to update the whole website.
 * ─────────────────────────────────────────────────────────────────────────
 *
 *  Rules this file follows (keep following them):
 *  • Every fact here was verified on 7 Dec 2026 against a source noted in a
 *    `// source:` comment, or was supplied directly by Shivam in the brief.
 *  • Anything unknown is `null` / absent and listed in a `missing` array.
 *    `missing` items render as dashed "TO ADD" notes in `npm run dev` only;
 *    production builds hide them. Nothing is ever invented to fill a gap.
 *  • Research metrics stay hidden until `verifiedAgainstPaper` is true.
 */

export type Link = { label: string; href: string };

/* ── Identity & contact ─────────────────────────────────────────────── */

export const profile = {
  name: 'Shivam Kumar',
  initials: 'SK',
  role: 'Applied AI Engineer',
  positioning: ['Applied AI Engineer', 'Agentic Systems', 'AI Infrastructure', 'Research'],
  headline: 'Engineering intelligence into real-world systems.',
  intro:
    'I build agentic AI systems, knowledge-grounded applications and reliable software infrastructure. My work spans applied research, open-source engineering and products built for real users.',
  focus: [
    'Applied AI Engineering',
    'Agentic AI',
    'Knowledge Graphs & RAG',
    'AI Infrastructure',
    'Open Source',
    'Research',
  ],
  email: 'kumarshivam42712@gmail.com',
  // source: gh api users/Ashborne-lab (name "Shivam Kumar", company @Olbrain); authenticated gh session
  github: 'https://github.com/Ashborne-lab',
  // source: brief + LinkedIn post by this profile announcing "my first-authored research paper" (KG-RAG)
  linkedin: 'https://www.linkedin.com/in/shivam-kumar4213',
  // source: Scholar profile "Shivam Kumar — Undergraduate Student, Manipal University Jaipur" (verified muj.manipal.edu email)
  scholar: 'https://scholar.google.com/citations?user=J8bn5ZQAAAAJ&hl=en',
  /** Put your CV at /public/Shivam_Kumar_CV.pdf and set this to '/Shivam_Kumar_CV.pdf'. */
  cv: null as string | null,
  /** Canonical domain (canonical URLs, sitemap, robots, Open Graph). NEXT_PUBLIC_SITE_URL overrides it, e.g. for previews. */
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://shivam.codes',
  missing: [
    'CV PDF (profile.cv)',
    'Current city / time zone (optional, useful for remote roles)',
  ],
};

export const seeking = [
  'Applied AI / agentic AI engineering roles, including international and remote positions',
  'AI infrastructure and open-source engineering',
  'Fully funded master’s programmes in CS / AI',
  'Research collaborations',
];

export const education = {
  degree: 'B.Tech, Computer Science (IoT)',
  school: 'Manipal University Jaipur',
  period: '2023 – 2027', // source: previous portfolio; graduation 2027 per brief
  graduation: 2027,
  cgpa: '9.43 / 10',
  cgpaNote: 'currently in Semester 7',
  certifications: ['NPTEL Elite — Data Structures and Algorithms using Java'],
};

/* ── Research ───────────────────────────────────────────────────────── */

export type ResearchStatus =
  | 'Published'
  | 'Conference presented'
  | 'Accepted'
  | 'Proceedings forthcoming'
  | 'Preprint'
  | 'Under review'
  | 'In progress';

export type Research = {
  id: string;
  slug: string; // case-study slug
  title: string;
  statuses: ResearchStatus[];
  statusNote: string;
  authors: string[] | null; // null = full list not yet verified
  authorNote?: string;
  venue: string;
  venueDetail?: string;
  date: string | null;
  identifiers: Link[];
  abstract: string;
  abstractSource: string;
  contribution: string | null;
  method: string[];
  /** Results stay hidden on the site until checked against the final paper. */
  reportedResults?: { verifiedAgainstPaper: boolean; source: string; items: string[] };
  links: Link[];
  /** A figure from the paper, shown with the entry */
  figure?: { src: string; caption: string };
  missing: string[];
};

export const research: Research[] = [
  {
    id: 'kg-rag',
    slug: 'kg-rag',
    title:
      'Domain-Agnostic KG-RAG: A Lightweight Framework with LLM-Driven Ingestion and Temporal-Semantic Capabilities',
    statuses: ['Conference presented', 'Proceedings forthcoming'],
    statusNote:
      'Presented at TIBS 2026 — Springer proceedings publication forthcoming; final bibliographic details pending verification.',
    // source: the paper's own source file (430-TIBS 2026.tex), checked 9 Dec 2026
    authors: ['Shivam Kumar', 'Dinesh Kumar Saini'],
    venue: 'TIBS 2026 — International Conference on Technological Intelligence and Business Strategies',
    // source: tibsconf.com — "All presented TIBS 2026 papers are in publication process … Springer … LNNS"
    venueDetail:
      'The organiser lists Springer Lecture Notes in Networks and Systems (LNNS) as the proceedings series; indexing is not guaranteed by the organiser.',
    date: null,
    identifiers: [],
    abstract:
      'GenericKG is a domain-agnostic knowledge-graph framework for retrieval-augmented generation. A declarative JSON schema describes each domain, so a new domain needs a new schema rather than new code. LLM-driven ingestion extracts entities and relationships, a three-layer validation pipeline checks them before they enter the graph, and a hybrid retriever combines graph traversal with semantic embeddings, alongside temporal reasoning.',
    abstractSource: 'Summarised from the paper.',
    contribution: 'First author. Designed and implemented the framework (public repository Ashborne-lab/KG_RAG).',
    method: [
      'Declarative JSON schema per domain — medical, narrative and DAG schemas ship with the code',
      'Three-layer validation cascade: structural (L1), schema and rule checks (L2), LLM-based semantic validation with Llama 3 (L3)',
      'Hybrid retrieval: graph traversal combined with semantic scoring',
      'Temporal reasoning over time-stamped facts',
      'Evaluated on BC5CDR (biomedical), WebNLG (cross-domain) and HotpotQA (multi-hop QA), using Llama-3.1-8B via Groq and MiniLM sentence embeddings',
    ],
    reportedResults: {
      verifiedAgainstPaper: true,
      source: 'Results as reported in the paper',
      items: [
        'BC5CDR biomedical entities: 87.92% F1 with 100% precision (78.3% recall), zero-shot',
        'WebNLG cross-domain: 85.6% entity F1 (95.9% precision) across 15+ relation types',
        'HotpotQA multi-hop QA: 58.0% accuracy on 50 questions (71.4% comparison, 52.8% bridge)',
        'A raw-LLM baseline without schema guidance scores 0% on all three',
      ],
    },
    figure: { src: '/work/kg-rag/architecture.webp', caption: 'Fig. 1 from the paper — the declarative JSON schema drives the validation pipeline, which feeds the temporal, graph and retrieval modules.' },
    links: [
      { label: 'Source code', href: 'https://github.com/Ashborne-lab/KG_RAG' },
      {
        label: 'Presentation announcement',
        href: 'https://www.linkedin.com/posts/shivam-kumar4213_artificialintelligence-machinelearning-knowledgegraphs-activity-7476502561965936640-1dr-',
      },
      { label: 'Conference site', href: 'https://tibsconf.com/' },
    ],
    missing: [
      'Presentation date',
      'Final Springer LNNS volume, chapter DOI and page range once published',
      'Link to the paper PDF or author copy, if the publisher allows it',
    ],
  },
  {
    id: 'onion-storage',
    slug: 'onion-storage',
    // source: arXiv API id_list=2601.10745 (fetched 7 Dec 2026)
    title:
      'An IoT-Based Controlled Environment Storage for Prevention of Spoilage of Onion (Allium Cepa) During Post-Harvest with UV-C Disinfection',
    statuses: ['Preprint'],
    statusNote: 'arXiv preprint (eess.SP). No journal or conference publication is recorded.',
    authors: ['Shivam Kumar', 'Himanshu Singh'],
    venue: 'arXiv',
    venueDetail: 'Electrical Engineering and Systems Science — Signal Processing (eess.SP). 8 pages, 7 figures. Undergraduate research project.',
    date: '11 January 2026',
    identifiers: [
      { label: 'arXiv:2601.10745', href: 'https://arxiv.org/abs/2601.10745' },
      { label: 'DOI 10.48550/arXiv.2601.10745', href: 'https://doi.org/10.48550/arXiv.2601.10745' },
    ],
    abstract:
      'India is the second-largest producer of onions, yet roughly 30–40% of stored onions are lost to rotting, sprouting and weight loss. Traditional storage is cheap but ineffective; cold storage is effective but too expensive for small farmers. The paper presents a low-cost IoT storage system that monitors and automatically regulates temperature, humidity and spoilage gases using an ESP32 microcontroller, a DHT22 sensor, an MQ-135 gas sensor and UV-C disinfection. The design aims to reduce spoilage from 40–45% to 15–20% at an estimated cost of ₹60k–70k, and is intended to be energy-efficient, solar-powered and usable by small and marginal farmers.',
    abstractSource: 'Paraphrased from the arXiv abstract.',
    contribution: null,
    method: [
      'ESP32 microcontroller as the control unit',
      'DHT22 temperature and humidity sensing',
      'MQ-135 gas sensing to detect spoilage gases',
      'Automatic regulation of the storage environment',
      'UV-C disinfection',
      'Solar-powered, low-cost design for small farmers',
    ],
    figure: { src: '/work/onion-storage/architecture.webp', caption: 'System architecture from the paper: sensing, processing, action and communication layers.' },
    links: [
      { label: 'Read on arXiv', href: 'https://arxiv.org/abs/2601.10745' },
      { label: 'PDF', href: 'https://arxiv.org/pdf/2601.10745' },
      { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=J8bn5ZQAAAAJ&hl=en' },
    ],
    missing: [
      'Your specific contribution (e.g. hardware design, firmware, paper writing)',
      'Whether a prototype was built and tested; results, if any, beyond the stated design targets',
      'Citing work: Scholar shows one citation — confirm the citing paper before mentioning it',
    ],
  },
];

/* ── Open source ────────────────────────────────────────────────────── */

export type OpenSourceWork = {
  project: string;
  what: string;
  role: string;
  status: string;
  summary: string;
  impact: string[];
  link: Link;
};

// source: GitHub (verified 7 Dec 2026). Written for readers, not reviewers: no PR numbers or code.
export const openSource: OpenSourceWork[] = [
  {
    project: 'Kubeflow',
    what: 'Docs Agent — the AI assistant that answers questions from the Kubeflow documentation',
    role: 'Open-source contributor',
    status: 'Fix merged upstream · Dec 2026',
    summary:
      'I found and fixed a bug in how the assistant prepares Kubeflow’s documentation: a clean-up step was silently deleting parts of pages before they were indexed, so the assistant could not answer questions about that content.',
    impact: [
      'Restored documentation content that was missing from the assistant’s knowledge base',
      'Checked the fix against every page of the Kubeflow documentation before it was merged',
      'Now working on further improvements to the assistant’s ingestion pipeline and to Kubeflow’s Spark tooling for AI agents',
    ],
    link: { label: 'Kubeflow on GitHub', href: 'https://github.com/kubeflow' },
  },
];

/* ── Experience ─────────────────────────────────────────────────────── */

export const experience = [
  {
    org: 'Olbrain',
    role: 'Agentic AI Software Development Intern',
    type: 'Internship',
    period: null as string | null,
    location: null as string | null,
    summary:
      'Engineering work on agentic AI systems — how agents remember, retrieve context and act reliably — alongside the backend services they run on.',
    areas: [
      { title: 'Agentic AI systems', text: 'Building and improving components of agent-based applications.' },
      { title: 'Memory architecture', text: 'Work on how agents store and recall information across interactions.' },
      { title: 'Retrieval & context', text: 'Retrieval of relevant, contextual information for agents at run time.' },
      { title: 'Backend engineering', text: 'Application and service engineering, testing and CI for production-oriented systems.' },
    ],
    note: 'Described at a level that keeps company, client and implementation details confidential.',
    missing: [
      'Start date (and end date, if finished)',
      'Location / remote',
      'Any publicly shareable outcomes or technologies Olbrain approves you naming',
    ],
  },
  {
    // source: previous version of this portfolio (git 4782dea, ExperienceApp.tsx); confirmed for inclusion by Shivam
    org: 'FrugalX',
    role: 'AI Engineer Intern',
    type: 'Internship',
    period: 'From Jan 2026' as string | null,
    location: 'Remote' as string | null,
    summary: 'Hired to architect and build a domain-agnostic Knowledge Graph RAG framework from the ground up.',
    areas: [
      { title: 'Data integration', text: 'An integration pipeline for heterogeneous data sources, for precise context retrieval by LLMs.' },
      { title: 'Graph architecture', text: 'A scalable knowledge-graph structure for domain-agnostic applications.' },
      { title: 'Applied research', text: 'Supporting research for engineering choices and graph-traversal optimisation.' },
      { title: 'Stack', text: 'TypeScript, knowledge graphs, retrieval-augmented generation and LLMs.' },
    ],
    note: '',
    missing: ['End date, if the internship has finished'],
  },
];

/* ── Ventures (founder experience — not employment) ─────────────────── */

export type Venture = {
  id: string;
  index: string;
  name: string | null;
  category: string;
  role: string;
  tagline: string | null;
  problem: string | null;
  product: string[];
  responsibilities: string[];
  decisions: string[];
  stack: string[];
  progress: string | null;
  url: string | null;
  missing: string[];
};

export const ventures: Venture[] = [
  {
    // source: private repo Revok-site/Revok (README) + 14 PRs authored by Ashborne-lab; www.revok.site (200, 7 Dec 2026)
    id: 'revok',
    index: 'V.01',
    name: 'Revok',
    category: 'AI / Software / Automation',
    role: 'Co-founder',
    tagline: 'Developer-first compliance for India’s DPDP Act.',
    problem:
      'India’s Digital Personal Data Protection Act requires clear consent notices, withdrawal as easy as consent, grievance handling and erasure. Revok was built ahead of the May 2027 enforcement deadline so teams can check and fix their sites quickly.',
    product: [
      'Live gap scanner: any domain gets a 0–100 readiness score from six checks, mapped to statutory penalty ceilings',
      'Zero-dependency consent SDK rendering a Rule 3 notice in English, Hindi, Kannada and Tamil',
      'Append-only, hash-chained consent ledger with audit exports that can be verified independently',
      'Hosted Privacy Center for withdrawal, erasure, access and grievance requests',
      'Signed cascading-erasure webhooks to customer systems',
    ],
    responsibilities: [
      'Hash-chained consent receipts per project',
      'Subscription billing with Razorpay and plan gating across dashboard, API and public endpoints',
      'Separate admin and customer sign-in',
      'Test runner, penalty tests and CI',
      'Keeping website claims in line with shipped features, with penalty figures framed as statutory ceilings',
    ],
    decisions: [
      'Every receipt stores the previous receipt’s hash; appends take a per-project Postgres advisory lock and the sequence is unique, so the chain cannot fork.',
      'Notice versions are hashed over canonical JSON, so an export can be checked without trusting Revok.',
      'Webhooks are HMAC-signed, and customer URLs are checked against private, loopback and metadata ranges.',
      'The SDK posts receipts as text/plain, so customer sites need no CORS preflight.',
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Node.js', 'Express 5', 'PostgreSQL', 'Drizzle ORM', 'OpenAPI'],
    progress: 'Live at www.revok.site.',
    url: 'https://www.revok.site',
    missing: ['Screenshots (optional)'],
  },
  {
    // source: private repo sparklinkk/SparkLink_backend — PRs #1–#8 authored by Ashborne-lab (all open, 2 Dec 2026)
    id: 'sparklink',
    index: 'V.02',
    name: 'SparkLink',
    category: 'Dating / Social Discovery',
    role: 'Co-founder',
    tagline: 'Curated weekly introductions instead of endless swiping.',
    problem: null,
    product: [
      'A reciprocal matching engine that runs as a weekly batch and produces a small set of introductions',
      'Intro cards showing shareable interests and goals; a mutual accept opens a conversation',
      'Real-time chat with delivery states, typing, “Seen”, and reconnect with catch-up',
      'Phone sign-in with one-time codes and rotating refresh tokens',
    ],
    responsibilities: [
      'Built the platform foundation end to end: waitlist, the matching engine and its weekly batch, phone sign-in, intro cards, real-time chat and the web app',
      'Set up automated testing and checks across the backend and the web app',
    ],
    decisions: [
      'Two-sided scoring: directional scores combined with a weighted harmonic mean, then a max-weight weekly assignment with caps and repeat-avoidance.',
      'A quality-first threshold chosen with a synthetic-city simulation with hidden ground truth, ablations and a threshold sweep — results are from simulation, not real users.',
      'Privacy by default: contact details encrypted and HMAC-hashed, under-18 sign-ups never stored, access tokens kept in memory only.',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL + pgvector', 'Redis', 'Next.js', 'WebSockets', 'Docker'],
    progress: 'Pre-launch. The platform foundation is built.',
    url: null,
    missing: ['The problem in your own words', 'Public website or waitlist link, when there is one', 'Screenshots (optional)'],
  },
];

/* ── Selected work (each has a case study at /work/[slug]) ──────────── */

export type WorkCategory = 'Research' | 'Open source' | 'Engineering' | 'Venture';

export type Project = {
  slug: string;
  title: string;
  kicker: string;
  category: WorkCategory;
  year: string;
  summary: string;
  role: string;
  stack: string[];
  /** Linear system pipeline, rendered as an architecture strip. */
  pipeline?: string[];
  problem?: string;
  context?: string;
  decisions?: string[];
  implementation?: string[];
  challenges?: string[];
  results?: string[];
  links: Link[];
  researchId?: string;
  /** Cover image for the 3D gallery screen, e.g. '/work/revok/cover.jpg' (put files in /public). Empty → a cover slot is shown. */
  cover?: string;
  /** Screenshots / figures for the case study (files in /public). Empty slots are shown as boxes to fill. */
  media?: { src: string; caption: string }[];
  missing: string[];
};

export const projects: Project[] = [
  {
    slug: 'kg-rag',
    title: 'Domain-Agnostic KG-RAG',
    kicker: 'Knowledge graphs · Retrieval · LLM ingestion',
    category: 'Research',
    year: '2026',
    summary:
      'A lightweight framework that turns raw text into a schema-validated knowledge graph and answers questions with hybrid graph-plus-semantic retrieval — new domains need a schema file, not new code.',
    role: 'First author; designed and built the framework',
    // source: github.com/Ashborne-lab/KG_RAG README
    stack: ['TypeScript', 'Node.js', 'Llama 3.1 8B (Groq)', 'MiniLM embeddings', 'Graphology', 'JSON Schema'],
    pipeline: ['Raw text', 'Entity extraction', 'Relationship extraction', 'L1–L3 validation', 'Knowledge graph', 'Hybrid retrieval', 'Answer'],
    problem:
      'Knowledge-graph RAG pipelines are usually rebuilt for each domain: new extractors, new validation code, new retrieval logic. That makes them slow to adapt and easy to break.',
    context:
      'Research work presented at TIBS 2026, with an open-source implementation. The goal was a framework light enough to run without a graph database server, an orchestration library or paid APIs.',
    decisions: [
      'Make the domain declarative: a JSON schema defines entity and relation types, so adding a domain means adding a schema file.',
      'Validate before writing to the graph: a fail-fast cascade (structural → schema/rule → LLM semantic check) keeps bad triples out.',
      'Combine graph traversal with semantic scoring at query time instead of relying on vector similarity alone.',
      'Keep dependencies minimal: Graphology in-process rather than a Neo4j server; no LangChain.',
    ],
    implementation: [
      'Specialised agents: EntityExtractor, RelationshipExtractor, KGPopulator, QueryAgent.',
      'SemanticValidator implementing the three validation layers.',
      'HybridRetriever combining graph traversal and semantic scoring.',
      'Example schemas for medical, story and DAG domains.',
    ],
    challenges: [
      'LLM extraction produces malformed or off-schema triples; the validation cascade rejects them early rather than letting them reach retrieval.',
      'Supporting very different domains without per-domain code paths.',
    ],
    results: [
      'BC5CDR: 87.92% entity F1 with 100% precision, zero-shot — within about 2 points of fine-tuned BioBERT',
      'WebNLG: 85.6% entity F1 across 15+ relation types with only a schema change',
      'HotpotQA: 58.0% multi-hop accuracy; a raw-LLM baseline scores 0%',
      'Presented at TIBS 2026; Springer proceedings publication forthcoming.',
    ],
    links: [{ label: 'Source code', href: 'https://github.com/Ashborne-lab/KG_RAG' }],
    researchId: 'kg-rag',
    cover: '/work/kg-rag/graph.webp',
    media: [
      { src: '/work/kg-rag/architecture.webp', caption: 'System architecture (Fig. 1 of the paper)' },
      { src: '/work/kg-rag/graph.webp', caption: 'A retrieved neighbourhood in the knowledge graph built from Wikipedia passages (HotpotQA)' },
    ],
    missing: [],
  },
  {
    slug: 'onion-storage',
    title: 'IoT Onion Storage',
    kicker: 'IoT · Embedded sensing · Agritech',
    category: 'Research',
    year: '2026',
    summary:
      'A low-cost controlled-environment storage design that senses temperature, humidity and spoilage gases and regulates conditions, with UV-C disinfection, aimed at small and marginal farmers.',
    role: 'First author (arXiv preprint, with Himanshu Singh)',
    stack: ['ESP32', 'DHT22', 'MQ-135', 'UV-C', 'Solar power'],
    pipeline: ['DHT22 + MQ-135 sensing', 'ESP32 control loop', 'Environment regulation', 'UV-C disinfection', 'Monitored storage'],
    problem:
      'Roughly 30–40% of stored onions in India are lost to rotting, sprouting and weight loss. Traditional storage is cheap but ineffective; cold storage works but is too expensive for small farmers.',
    context: 'Undergraduate research project, published as an arXiv preprint (8 pages, 7 figures).',
    decisions: [
      'Low-cost commodity hardware (ESP32, DHT22, MQ-135) to keep the system affordable.',
      'Monitor spoilage gases, not just temperature and humidity.',
      'UV-C disinfection to address microbial spoilage.',
      'Solar power for farms with unreliable grid access.',
    ],
    results: [
      'Design target stated in the paper: reduce spoilage from 40–45% to 15–20%.',
      'Estimated system cost stated in the paper: ₹60k–70k.',
    ],
    links: [
      { label: 'arXiv:2601.10745', href: 'https://arxiv.org/abs/2601.10745' },
      { label: 'PDF', href: 'https://arxiv.org/pdf/2601.10745' },
    ],
    researchId: 'onion-storage',
    cover: '/work/onion-storage/fans.webp',
    media: [
      { src: '/work/onion-storage/architecture.webp', caption: 'System architecture: sensing, processing, action and communication layers' },
      { src: '/work/onion-storage/fans.webp', caption: 'Simulation: fans switch on once the temperature passes 30 °C' },
      { src: '/work/onion-storage/uvc.webp', caption: 'Simulation: the UV-C lamp activates when humidity exceeds its threshold' },
    ],
    missing: ['Your specific contribution', 'Prototype photos or measured results, if any'],
  },
  {
    slug: 'olbrain',
    title: 'Agentic AI Engineering at Olbrain',
    kicker: 'Agents · Memory · Retrieval · Backend',
    category: 'Engineering',
    year: 'Present',
    summary:
      'Internship engineering on agentic AI systems: agent memory architecture, retrieval of contextual information, and the backend services, tests and CI behind them.',
    role: 'Agentic AI Software Development Intern',
    stack: ['Python', 'Agentic AI', 'Retrieval', 'CI / testing'],
    pipeline: ['User / task', 'Agent', 'Memory', 'Retrieval & context', 'Tools & services', 'Response'],
    problem:
      'Agents that act over many interactions need to remember the right things, retrieve the right context and run on dependable services.',
    context: 'Professional internship. Details are kept at a level that protects company, client and implementation information.',
    implementation: [
      'Work on agentic AI components and agent memory architecture.',
      'Retrieval and contextual information for agents.',
      'Backend and application engineering, including test and CI reliability work.',
    ],
    links: [],
    missing: ['Approved public description of outcomes', 'Dates', 'Technologies you may name publicly'],
  },
  {
    slug: 'kubeflow',
    title: 'Kubeflow Open Source',
    kicker: 'Open source · AI documentation assistant',
    category: 'Open source',
    year: '2026',
    summary:
      'Contributing to Kubeflow’s AI documentation assistant: I found and fixed a bug that was silently deleting documentation content before it reached the assistant, and the fix was merged upstream.',
    role: 'Open-source contributor',
    stack: ['Python', 'RAG pipelines', 'Automated testing', 'MCP'],
    pipeline: ['Kubeflow docs', 'Clean-up step (fixed)', 'Split into passages', 'Search index', 'AI docs assistant'],
    problem:
      'Kubeflow’s Docs Agent answers questions from the project’s documentation. The clean-up step that prepares each page was removing more than it should — whole passages between certain formatting tags — so that content never reached the assistant.',
    context: 'Kubeflow is the open-source machine-learning platform for Kubernetes; the Docs Agent is its AI assistant for the documentation.',
    implementation: [
      'Traced missing answers back to the clean-up step and reported the bug with a minimal example',
      'Made a small, targeted fix so the clean-up removes only formatting, never content',
      'Added automated tests and checked the result against every documentation page',
    ],
    challenges: [
      'Showing that a very small change is safe across the whole documentation set, not just in tests',
      'Keeping the change focused: a related problem found along the way was handled separately',
    ],
    results: ['Fix reviewed and merged upstream in December 2026', 'Documentation content restored to the assistant', 'Further improvements in progress'],
    links: [{ label: 'Kubeflow on GitHub', href: 'https://github.com/kubeflow' }],
    missing: [],
  },
  {
    slug: 'train-buddy',
    title: 'Train Buddy',
    kicker: 'Full-stack · Booking algorithms',
    category: 'Engineering',
    year: '—',
    summary:
      'A train booking prototype that models seat availability per route segment and, when no direct seat exists, searches for alternatives: boarding from an earlier station, or splitting the journey across seats.',
    role: 'Designed and built frontend, backend and booking logic',
    // source: private repo Ashborne-lab/travel-buddy (package.json, prisma/schema.prisma, booking.service.ts)
    stack: ['React', 'Vite', 'NestJS', 'TypeScript', 'Prisma', 'SQLite'],
    pipeline: ['Journey request', 'Segment lookup', 'DIRECT', 'EARLIER_STATION', 'SPLIT', 'Booking options'],
    problem:
      'Passengers often cannot get a confirmed ticket for their exact journey even though seats are free on parts of the route.',
    context: 'Personal full-stack project with a React + Vite frontend and a NestJS API.',
    decisions: [
      'Model inventory per segment: a seat can be booked on segment Sᵢ → Sᵢ₊₁ only if no booking exists for that seat, segment and date.',
      'Search strategies in order: DIRECT seat across all segments; otherwise EARLIER_STATION (closest earlier boarding point with a full-journey seat) and SPLIT (at most one change of seat).',
      'Return explained options (with warnings, e.g. the ticket showing an earlier boarding station) rather than a bare yes/no.',
    ],
    implementation: [
      'Prisma schema for stations, trains, routes, route stops, segments, coaches, seats and per-date seat-segment status.',
      'NestJS modules for stations, trains, availability and booking.',
      'React pages for search, availability and booking.',
    ],
    links: [],
    missing: ['Public repository or demo link (the repository is private)', 'Year built', 'Screenshots'],
  },
  {
    slug: 'revok',
    title: 'Revok',
    kicker: 'Co-founder · DPDP compliance SaaS',
    category: 'Venture',
    year: '2026',
    summary:
      'Developer-first compliance for India’s DPDP Act: a live website gap scanner, a multilingual consent SDK, a hash-chained consent ledger, a hosted Privacy Center and signed erasure webhooks.',
    role: 'Co-founder — product engineering',
    stack: ['React', 'TypeScript', 'Node.js', 'Express 5', 'PostgreSQL', 'Drizzle ORM', 'OpenAPI', 'Vercel / Render / Neon'],
    pipeline: ['Website scan', 'Readiness score', 'Consent SDK', 'Hash-chained ledger', 'Privacy Center', 'Signed webhooks'],
    links: [{ label: 'www.revok.site', href: 'https://www.revok.site' }],
    cover: '/work/revok/home.webp',
    media: [
      { src: '/work/revok/home.webp', caption: 'Landing page: “DPDP compliance is engineering, not a PDF”' },
      { src: '/work/revok/consent-notice.webp', caption: 'The consent SDK’s multilingual notice on a demo checkout' },
      { src: '/work/revok/sign-in.webp', caption: 'Workspace sign-in' },
    ],
    missing: [],
  },
  {
    slug: 'sparklink',
    title: 'SparkLink',
    kicker: 'Co-founder · Social discovery',
    category: 'Venture',
    year: '2026',
    summary:
      'A social discovery platform built around curated weekly introductions: a reciprocal matching engine, intro cards, and real-time chat once both people accept.',
    role: 'Co-founder — built the platform foundation',
    stack: ['Python', 'FastAPI', 'PostgreSQL + pgvector', 'Redis', 'Next.js', 'WebSockets', 'Docker'],
    pipeline: ['Profiles & vectors', 'Reciprocal scoring', 'Weekly assignment', 'Intro cards', 'Mutual accept', 'Real-time chat'],
    links: [],
    cover: '/work/sparklink/intros.webp',
    media: [
      { src: '/work/sparklink/intros.webp', caption: 'Weekly intro cards built around shared interests (demo profiles)' },
      { src: '/work/sparklink/chat.webp', caption: 'Real-time chat once both people accept (demo profiles)' },
    ],
    missing: [],
  },
];

export const sections = [
  { id: 'home', label: 'Home' },
  { id: 'work', label: 'Work' },
  { id: 'research', label: 'Research' },
  { id: 'open-source', label: 'Open Source' },
  { id: 'experience', label: 'Experience' },
  { id: 'ventures', label: 'Ventures' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const;

/** Items shown in the floating nav (brief: Home, Work, Research, Open Source, Ventures, About, Contact). */
export const navItems = sections.filter((s) => s.id !== 'experience');

/* ── Dragon textures (optional uploads) ─────────────────────────────
   The dragon ships with procedural scale and membrane maps. To use real texture files,
   put them in /public/textures/dragon/ and list them here, e.g.
     scales: { color: '/textures/dragon/scales_color.jpg', normal: '/textures/dragon/scales_normal.jpg', roughness: '/textures/dragon/scales_roughness.jpg' }
   Maps must tile seamlessly; normal maps in OpenGL (+Y) convention. Only listed files are loaded. */
// scales: "Dragon Scales 001" by 3dtextures.me (CC0), colour map recoloured midnight blue-violet
export const dragonTextures: {
  scales: { color?: string; normal: string; roughness?: string; emission?: string } | null;
  membrane: { color?: string; normal: string; roughness?: string } | null;
} = {
  scales: {
    color: '/textures/dragon/scales_color.jpg',
    normal: '/textures/dragon/scales_normal.jpg',
    roughness: '/textures/dragon/scales_roughness.jpg',
    emission: '/textures/dragon/scales_emission.jpg',
  },
  membrane: null,
};
