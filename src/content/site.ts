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
  cgpa: '9.47 / 10',
  cgpaNote: 'through Semester 5',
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
  bibtex?: string;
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
    authors: null,
    authorNote: 'Shivam Kumar (first author)',
    venue: 'TIBS 2026 — International Conference on Technological Intelligence and Business Strategies',
    // source: tibsconf.com — "All presented TIBS 2026 papers are in publication process … Springer … LNNS"
    venueDetail:
      'The organiser lists Springer Lecture Notes in Networks and Systems (LNNS) as the proceedings series; indexing is not guaranteed by the organiser.',
    date: null,
    identifiers: [],
    abstract:
      'A schema-driven framework for domain-agnostic Knowledge Graph Retrieval-Augmented Generation. A declarative JSON schema describes each domain, so a new domain needs a new schema rather than new code. LLM-driven ingestion extracts entities and relationships, a validation cascade checks them before they enter the graph, and retrieval combines graph traversal with semantic search, with temporal capabilities for time-aware questions.',
    abstractSource: 'Summary written from the conference presentation and the public KG_RAG repository.',
    contribution: 'First author. Designed and implemented the framework (public repository Ashborne-lab/KG_RAG).',
    method: [
      'Declarative JSON schema per domain — medical, narrative and DAG schemas ship with the code',
      'Three-layer validation cascade: structural (L1), schema and rule checks (L2), LLM-based semantic validation with Llama 3 (L3)',
      'Hybrid retrieval: graph traversal combined with semantic scoring',
      'Temporal reasoning over time-stamped facts',
      'Evaluation on BC5CDR (biomedical relation extraction) and HotpotQA (multi-hop QA)',
    ],
    reportedResults: {
      verifiedAgainstPaper: false,
      source: 'LinkedIn presentation post (self-reported)',
      items: [
        '87.92% zero-shot F1 on BC5CDR',
        '100% precision on BC5CDR',
        '58% accuracy on HotpotQA multi-hop questions',
      ],
    },
    links: [
      { label: 'Source code', href: 'https://github.com/Ashborne-lab/KG_RAG' },
      {
        label: 'Presentation announcement',
        href: 'https://www.linkedin.com/posts/shivam-kumar4213_artificialintelligence-machinelearning-knowledgegraphs-activity-7476502561965936640-1dr-',
      },
      { label: 'Conference site', href: 'https://tibsconf.com/' },
    ],
    missing: [
      'Full author list in order (only first authorship is confirmed publicly)',
      'Presentation date',
      'Final Springer LNNS volume, chapter DOI and page range once published',
      'Check reported F1 / precision / accuracy against the camera-ready paper, then set reportedResults.verifiedAgainstPaper = true',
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
    links: [
      { label: 'Read on arXiv', href: 'https://arxiv.org/abs/2601.10745' },
      { label: 'PDF', href: 'https://arxiv.org/pdf/2601.10745' },
      { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=J8bn5ZQAAAAJ&hl=en' },
    ],
    bibtex: `@misc{kumar2026onion,
  title         = {An IoT-Based Controlled Environment Storage for Prevention of Spoilage of Onion (Allium Cepa) During Post-Harvest with UV-C Disinfection},
  author        = {Kumar, Shivam and Singh, Himanshu},
  year          = {2026},
  eprint        = {2601.10745},
  archivePrefix = {arXiv},
  primaryClass  = {eess.SP},
  doi           = {10.48550/arXiv.2601.10745}
}`,
    missing: [
      'Your specific contribution (e.g. hardware design, firmware, paper writing)',
      'Whether a prototype was built and tested; results, if any, beyond the stated design targets',
      'Citing work: Scholar shows one citation — confirm the citing paper before mentioning it',
    ],
  },
];

/* ── Open source ────────────────────────────────────────────────────── */

export type Contribution = {
  project: string;
  repo: string;
  kind: 'Pull request' | 'Issue';
  number: number;
  title: string;
  url: string;
  status: 'Merged' | 'Open' | 'Closed';
  opened: string;
  merged?: string;
  problem?: string;
  implementation?: string[];
  tests?: string[];
  review?: string;
  related?: Link[];
  featured?: boolean;
};

// source: gh pr view / gh search prs --author Ashborne-lab (7 Dec 2026).
// Add new upstream work at the top of this list.
export const contributions: Contribution[] = [
  {
    project: 'Kubeflow',
    repo: 'kubeflow/docs-agent',
    kind: 'Pull request',
    number: 294,
    title: 'fix(pipelines): stop shortcode stripping from deleting text between shortcodes',
    url: 'https://github.com/kubeflow/docs-agent/pull/294',
    status: 'Merged',
    opened: '14 Nov 2026',
    merged: '6 Dec 2026',
    featured: true,
    problem:
      'The docs agent strips Hugo shortcodes from Kubeflow documentation before chunking it for retrieval. The first alternative of HUGO_SHORTCODE_RE, \\{\\{.*?%\\}\\}, could begin at any “{{”, so an angle-bracket shortcode such as {{< figure >}} matched lazily up to the next “%}}” later in the page, and everything in between was deleted before indexing.',
    implementation: [
      'Anchored the first alternative to “{{%”: \\{\\{%.*?%\\}\\}|\\{\\{.*?\\}\\} — a one-character change to the pattern, plus a comment explaining why the anchor matters.',
      'Ran all 225 pages of kubeflow/website through parse_canonical_document() with the old and new pattern: text changed on 5 pages, all gains (970 characters), with no new leftover “{{”.',
      'Found that the Installing Kubeflow page regained its missing provider rows.',
    ],
    tests: [
      'New tests/test_canonical_rag_ingest.py with 5 unit tests (angle-then-percent, angle-then-angle, percent-then-percent, multi-paragraph, end-to-end parse).',
      '3 of the 5 fail on main and pass with the fix.',
      'Full suite: 165 passed, 69 skipped (previously 160 passed). ruff check and ruff format pass.',
    ],
    review:
      'A reviewer called it a minimal fix, confirmed the tests cover the failing case end to end, and noted that pages gain the restored text after the next re-ingestion. The PR was labelled lgtm and approved, then merged.',
    related: [{ label: 'Issue #293 (filed by me)', href: 'https://github.com/kubeflow/docs-agent/issues/293' }],
  },
  {
    project: 'Kubeflow',
    repo: 'kubeflow/docs-agent',
    kind: 'Pull request',
    number: 337,
    title: 'fix(pipelines): keep fenced code unchanged when stripping Hugo shortcodes',
    url: 'https://github.com/kubeflow/docs-agent/pull/337',
    status: 'Open',
    opened: '7 Dec 2026',
    problem:
      'Follow-up found while working on #294: shortcode stripping ran before fenced code was protected, so install commands lost their version values (export PIPELINE_VERSION=) and Go template arguments were emptied.',
    implementation: [
      'New _split_code_fences() splits text into code and prose segments using the parser’s own fence rules (indented, ~~~ and info-string fences; CommonMark closing rule).',
      'Shortcodes are stripped only from prose; code segments are returned unchanged and line structure is preserved.',
    ],
    tests: ['5 new tests in tests/test_canonical_rag_ingest.py.'],
    related: [{ label: 'Issue #336 (filed by me)', href: 'https://github.com/kubeflow/docs-agent/issues/336' }],
  },
  {
    project: 'Kubeflow',
    repo: 'kubeflow/mcp-apache-spark-history-server',
    kind: 'Pull request',
    number: 275,
    title: 'fix(discovery): report unreachable servers instead of "not found"',
    url: 'https://github.com/kubeflow/mcp-apache-spark-history-server/pull/275',
    status: 'Open',
    opened: '7 Dec 2026',
    problem:
      'When a Spark History Server was down, timing out or rejecting auth, application discovery treated every error as a 404, so AI agents were told the application ID did not exist.',
    implementation: [
      'Only NotFoundException now counts as “not on this server”; other errors are logged and collected per server.',
      'The final error lists the servers that could not be checked, formatted without leaking API headers such as cookies.',
    ],
    related: [{ label: 'Issue #274 (filed by me)', href: 'https://github.com/kubeflow/mcp-apache-spark-history-server/issues/274' }],
  },
];

/** Bug reports filed upstream (issues without a PR from me yet). */
export const upstreamIssues: Contribution[] = [
  { project: 'Mesa', repo: 'mesa/mesa-llm', kind: 'Issue', number: 380, title: 'generate_obs() leaves out agents in the observer’s own cell on grid spaces', url: 'https://github.com/mesa/mesa-llm/issues/380', status: 'Open', opened: '7 Dec 2026' },
  { project: 'Mesa', repo: 'mesa/mesa-llm', kind: 'Issue', number: 366, title: '@tool marks parameters with default values as required in the tool schema', url: 'https://github.com/mesa/mesa-llm/issues/366', status: 'Open', opened: '14 Nov 2026' },
  { project: 'Gemini CLI', repo: 'google-gemini/gemini-cli', kind: 'Issue', number: 30299, title: 'run_shell_command still strips double quotes on Windows without PowerShell 7', url: 'https://github.com/google-gemini/gemini-cli/issues/30299', status: 'Open', opened: '14 Nov 2026' },
  { project: 'OWASP Nest', repo: 'OWASP/Nest', kind: 'Issue', number: 5843, title: 'NestBot @mention answers only the first text fragment of the message', url: 'https://github.com/OWASP/Nest/issues/5843', status: 'Open', opened: '14 Nov 2026' },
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
      'Built the foundation as an 8-part stack of pull requests: monorepo scaffold and waitlist API, API contracts, matching engine, data model and weekly batch job, authentication, intro-cards API, WebSocket chat gateway and the web app screens',
      'Set up CI: ruff, mypy, pytest on real Postgres and Redis, ESLint, tsc, Vitest, dependency audits and Docker builds',
    ],
    decisions: [
      'Two-sided scoring: directional scores combined with a weighted harmonic mean, then a max-weight weekly assignment with caps and repeat-avoidance.',
      'A quality-first threshold chosen with a synthetic-city simulation with hidden ground truth, ablations and a threshold sweep — results are from simulation, not real users.',
      'Privacy by default: contact details encrypted and HMAC-hashed, under-18 sign-ups never stored, access tokens kept in memory only.',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL + pgvector', 'Redis', 'Next.js', 'WebSockets', 'Docker'],
    progress: 'Pre-launch. The foundation is built and in review.',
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
  /** Screenshots / figures for the case study, e.g. ['/work/revok/01.jpg']. Empty slots are shown as boxes to fill. */
  media?: string[];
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
    stack: ['TypeScript', 'Node.js 20', 'Llama 3.1 (Groq)', 'Graphology', 'JSON Schema'],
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
    results: ['Presented at TIBS 2026; Springer proceedings publication forthcoming.'],
    links: [{ label: 'Source code', href: 'https://github.com/Ashborne-lab/KG_RAG' }],
    researchId: 'kg-rag',
    missing: ['Evaluation results verified against the final paper', 'An architecture figure from the paper (optional)'],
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
    kicker: 'RAG ingestion · MCP · Upstream fixes',
    category: 'Open source',
    year: '2026',
    summary:
      'Fixes to the ingestion pipeline of Kubeflow’s documentation agent — the merged PR #294 restored documentation text that was being silently deleted before indexing — plus follow-up work on code-fence handling and Spark History Server discovery.',
    role: 'Contributor — issue reporter and PR author',
    stack: ['Python', 'Regex', 'pytest', 'ruff', 'MCP'],
    pipeline: ['kubeflow/website docs', 'Hugo shortcode stripping', 'Canonical parse', 'Chunking', 'Vector index', 'Docs agent'],
    problem:
      'A regular expression meant to remove Hugo shortcodes could match across shortcodes and delete real documentation text, so the agent could not retrieve it.',
    context: 'kubeflow/docs-agent powers the AI documentation assistant for the Kubeflow website.',
    implementation: [
      'Reported the bug (issue #293) with a minimal reproduction.',
      'Anchored the regex alternative so each shortcode only matches to its own closing delimiter.',
      'Measured the effect on all 225 pages of kubeflow/website: text gains on 5 pages, no regressions.',
    ],
    challenges: [
      'Proving a one-character change is safe across a real corpus, not just unit tests.',
      'Keeping scope tight: the code-fence problem found along the way became a separate issue (#336) and PR (#337).',
    ],
    results: [
      'PR #294 merged on 6 Dec 2026 (labels: lgtm, approved).',
      '5 new unit tests; full suite 165 passed.',
      'Follow-ups open: docs-agent #337 and mcp-apache-spark-history-server #275.',
    ],
    links: [
      { label: 'PR #294 (merged)', href: 'https://github.com/kubeflow/docs-agent/pull/294' },
      { label: 'PR #337 (open)', href: 'https://github.com/kubeflow/docs-agent/pull/337' },
      { label: 'PR #275 (open)', href: 'https://github.com/kubeflow/mcp-apache-spark-history-server/pull/275' },
    ],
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
export const dragonTextures: {
  scales: { color?: string; normal: string; roughness?: string } | null;
  membrane: { color?: string; normal: string; roughness?: string } | null;
} = {
  scales: null,
  membrane: null,
};
