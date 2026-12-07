import { contributions, education, experience, profile, projects, research, seeking } from '@/content/site';

/**
 * Deterministic portfolio guide: keyword intents whose answers are assembled
 * from site.ts at build time. It cannot say anything the site doesn't.
 */
export type Answer = { text: string; links: { label: string; href: string }[] };
type Intent = { q: string; keywords: string[]; answer: Answer };

const merged = contributions.filter((c) => c.status === 'Merged');
const open = contributions.filter((c) => c.status === 'Open');

export const intents: Intent[] = [
  {
    q: 'What AI systems has Shivam built?',
    keywords: ['built', 'build', 'ai', 'systems', 'projects', 'project', 'software', 'made', 'work'],
    answer: {
      text: `Selected work: ${projects
        .filter((p) => p.category !== 'Venture')
        .map((p) => p.title)
        .join('; ')}. The KG-RAG framework turns raw text into a schema-validated knowledge graph and answers questions with hybrid graph and semantic retrieval.`,
      links: [{ label: 'All work', href: '/#work' }, { label: 'KG-RAG case study', href: '/work/kg-rag' }],
    },
  },
  {
    q: 'Show me his research.',
    keywords: ['research', 'paper', 'papers', 'publication', 'publications', 'arxiv', 'tibs', 'springer', 'kg-rag', 'onion', 'published'],
    answer: {
      text: research.map((r) => `“${r.title}” — ${r.statuses.join(', ')}.`).join(' '),
      links: [{ label: 'Research archive', href: '/#research' }, ...research.map((r) => ({ label: r.identifiers[0]?.label ?? 'KG-RAG case study', href: r.identifiers[0]?.href ?? `/work/${r.slug}` }))],
    },
  },
  {
    q: 'What has he contributed to Kubeflow?',
    keywords: ['kubeflow', 'open', 'source', 'opensource', 'pr', 'pull', 'contribution', 'contributions', 'github', 'merged', 'upstream'],
    answer: {
      text: `${merged.map((c) => `Merged: ${c.repo} #${c.number} — ${c.title} (merged ${c.merged}).`).join(' ')} ${open.length} more pull request${open.length === 1 ? ' is' : 's are'} open: ${open.map((c) => `${c.repo} #${c.number}`).join(', ')}.`,
      links: [{ label: 'Open-source timeline', href: '/#open-source' }, ...merged.map((c) => ({ label: `PR #${c.number}`, href: c.url }))],
    },
  },
  {
    q: 'Tell me about his agentic AI experience.',
    keywords: ['olbrain', 'experience', 'intern', 'internship', 'job', 'agentic', 'agent', 'agents', 'memory', 'employment', 'work experience'],
    answer: {
      text: `${experience[0].role} at ${experience[0].org}. ${experience[0].summary} Areas: ${experience[0].areas.map((a) => a.title.toLowerCase()).join(', ')}.`,
      links: [{ label: 'Experience', href: '/#experience' }],
    },
  },
  {
    q: 'What is his education?',
    keywords: ['education', 'university', 'degree', 'cgpa', 'gpa', 'college', 'manipal', 'graduate', 'graduation', 'student', 'nptel'],
    answer: {
      text: `${education.degree}, ${education.school}, graduating ${education.graduation}. CGPA ${education.cgpa} (${education.cgpaNote}). ${education.certifications.join('. ')}.`,
      links: [{ label: 'About', href: '/#about' }],
    },
  },
  {
    q: 'What opportunities is he interested in?',
    keywords: ['opportunities', 'hire', 'hiring', 'role', 'roles', 'looking', 'masters', 'master', 'remote', 'relocate', 'available', 'interested', 'collaboration'],
    answer: { text: `${seeking.join('. ')}.`, links: [{ label: 'Contact', href: '/#contact' }] },
  },
  {
    q: 'Does he have startup experience?',
    keywords: ['startup', 'startups', 'venture', 'ventures', 'founder', 'cofounder', 'co-founder', 'entrepreneur', 'dating', 'automation'],
    answer: {
      text: 'He is co-founder of two ventures: one in AI / software / automation and one in dating and social discovery. This is founder experience, separate from his employment.',
      links: [{ label: 'Ventures', href: '/#ventures' }],
    },
  },
  {
    q: 'How can I contact him?',
    keywords: ['contact', 'email', 'reach', 'linkedin', 'mail', 'talk', 'connect', 'cv', 'resume'],
    answer: {
      text: `Email ${profile.email}. He is also on LinkedIn and GitHub.`,
      links: [
        { label: 'Email', href: `mailto:${profile.email}` },
        { label: 'LinkedIn', href: profile.linkedin },
        { label: 'GitHub', href: profile.github },
      ],
    },
  },
];

const fallback: Answer = {
  text: 'I only answer from what is published on this site, and I could not match that question. Try one of the suggestions, or ask Shivam directly.',
  links: [{ label: 'Email Shivam', href: `mailto:${profile.email}` }],
};

export function ask(input: string): Answer {
  const words = input.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(Boolean);
  let best: Intent | null = null;
  let bestScore = 0;
  for (const intent of intents) {
    const score = words.reduce((s, w) => s + (intent.keywords.includes(w) ? (w === 'ai' || w === 'work' ? 0.5 : 1) : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      best = intent;
    }
  }
  return best ? best.answer : fallback;
}
