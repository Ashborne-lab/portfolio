import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExtLink, MediaSlot, Missing, Pipeline, Status } from '@/components/bits';
import { contributions, experience, profile, projects, research, ventures } from '@/content/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: `${p.title} — ${profile.name}`, description: p.summary, url: `/work/${p.slug}`, type: 'article' },
  };
}

function Block({ title, items, text }: { title: string; items?: string[]; text?: string | null }) {
  if (!text && !items?.length) return null;
  return (
    <section className="cs-block" data-reveal>
      <h2 className="hud">{title}</h2>
      {text && <p>{text}</p>}
      {items && items.length > 0 && (
        <ul>
          {items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const i = projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  const paper = research.find((r) => r.id === p.researchId);
  const venture = ventures.find((v) => v.id === p.slug);
  const exp = p.slug === 'olbrain' ? experience[0] : null;
  const prs = p.slug === 'kubeflow' ? contributions : [];
  const missing = [...p.missing.filter((m) => !m.startsWith('Everything listed')), ...(venture?.missing ?? []), ...(exp?.missing ?? [])];

  const ld = paper?.identifiers.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'ScholarlyArticle',
        headline: paper.title,
        author: (paper.authors ?? [profile.name]).map((name) => ({ '@type': 'Person', name })),
        datePublished: '2026-01-11',
        url: paper.identifiers[0].href,
        sameAs: paper.identifiers.map((x) => x.href),
      }
    : null;

  return (
    <main id="main" tabIndex={-1} className="cs">
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />}
      <section className="cs-hero" data-formation={p.category === "Venture" ? 1 : 2} data-dim="0.4" data-place="3.3,0">
        <p className="hud cs-crumbs">
          <Link href="/#work">← All work</Link> <span aria-hidden="true">/</span> {String(i + 1).padStart(2, '0')} · {p.category}
        </p>
        <h1 className="cs-title rgb">{p.title}</h1>
        <p className="hud cs-kicker">{p.kicker}</p>
        <p className="cs-summary">{p.summary}</p>
      </section>

      <div className="cs-grid" data-formation="1" data-dim="0.22" data-place="0,0">
        <aside className="cs-aside" aria-label="Project facts">
          <dl className="meta">
            <div>
              <dt className="hud">Role</dt>
              <dd>{p.role}</dd>
            </div>
            <div>
              <dt className="hud">Category</dt>
              <dd>{p.category}</dd>
            </div>
            {p.year !== '—' && (
              <div>
                <dt className="hud">Year</dt>
                <dd>{p.year}</dd>
              </div>
            )}
            {paper && (
              <div>
                <dt className="hud">Status</dt>
                <dd className="stack">
                  {paper.statuses.map((s) => (
                    <Status key={s} value={s} />
                  ))}
                </dd>
              </div>
            )}
            {p.stack.length > 0 && (
              <div>
                <dt className="hud">Stack</dt>
                <dd>
                  <ul className="tags mono">
                    {p.stack.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
            {p.links.length > 0 && (
              <div>
                <dt className="hud">Evidence</dt>
                <dd>
                  <ul className="plain">
                    {p.links.map((l) => (
                      <li key={l.href}>
                        <ExtLink href={l.href}>{l.label} ↗</ExtLink>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
        </aside>

        <article className="cs-body">
          <div className="media-grid" data-reveal>
            {[0, 1, 2].map((k) => (
              <MediaSlot
                key={k}
                src={(p.media ?? [])[k]}
                alt={k === 0 ? `${p.title} — main screenshot` : `${p.title} — screenshot ${k + 1}`}
                path={`/public/work/${p.slug}/0${k + 1}.jpg`}
              />
            ))}
          </div>
          {p.pipeline && <Pipeline steps={p.pipeline} label={`${p.title} — system overview`} />}
          <Block title="Problem" text={p.problem} />
          <Block title="Context" text={p.context} />
          {exp && <Block title="Areas of work" items={exp.areas.map((a) => `${a.title} — ${a.text}`)} />}
          <Block title="Technical decisions" items={p.decisions} />
          <Block title="Implementation" items={p.implementation} />
          <Block title="Challenges" items={p.challenges} />
          <Block title="Results & evidence" items={p.results} />

          {paper && (
            <section className="cs-block" data-reveal>
              <h2 className="hud">Publication</h2>
              <p className="paper-note">{paper.statusNote}</p>
              <dl className="meta">
                <div>
                  <dt className="hud">Title</dt>
                  <dd>{paper.title}</dd>
                </div>
                <div>
                  <dt className="hud">Authors</dt>
                  <dd>{paper.authors ? paper.authors.join(', ') : paper.authorNote}</dd>
                </div>
                <div>
                  <dt className="hud">Venue</dt>
                  <dd>
                    {paper.venue}
                    {paper.venueDetail && <span className="muted"> — {paper.venueDetail}</span>}
                  </dd>
                </div>
                {paper.date && (
                  <div>
                    <dt className="hud">Date</dt>
                    <dd>{paper.date}</dd>
                  </div>
                )}
                {paper.identifiers.map((id) => (
                  <div key={id.href}>
                    <dt className="hud">Identifier</dt>
                    <dd>
                      <ExtLink href={id.href}>{id.label}</ExtLink>
                    </dd>
                  </div>
                ))}
              </dl>
              <h3 className="hud cs-sub">Abstract</h3>
              <p>{paper.abstract}</p>
              <p className="muted small">{paper.abstractSource}</p>
              <h3 className="hud cs-sub">Methodology</h3>
              <ul>
                {paper.method.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
              {paper.contribution && (
                <>
                  <h3 className="hud cs-sub">My contribution</h3>
                  <p>{paper.contribution}</p>
                </>
              )}
              {paper.reportedResults?.verifiedAgainstPaper && (
                <>
                  <h3 className="hud cs-sub">Key results</h3>
                  <ul>
                    {paper.reportedResults.items.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </>
              )}
              {paper.bibtex && (
                <details className="bib">
                  <summary className="hud">Cite (BibTeX)</summary>
                  <pre>
                    <code>{paper.bibtex}</code>
                  </pre>
                </details>
              )}
              <Missing items={paper.missing} />
            </section>
          )}

          {prs.length > 0 && (
            <section className="cs-block" data-reveal>
              <h2 className="hud">Pull requests</h2>
              <ul className="pr-list">
                {prs.map((c) => (
                  <li key={c.url}>
                    <ExtLink href={c.url}>
                      <span className="hud">
                        {c.repo} #{c.number}
                      </span>{' '}
                      {c.title}
                    </ExtLink>{' '}
                    <Status value={c.status} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {venture && (
            <>
              <Block title="Problem" text={venture.problem} />
              <Block title="Product" items={venture.product} />
              <Block title="My responsibilities" items={venture.responsibilities} />
              <Block title="Engineering decisions" items={venture.decisions} />
              <Block title="Progress" text={`${venture.progress ?? ''} This is founder experience, separate from employment.`} />
            </>
          )}

          <Missing items={missing} />
        </article>
      </div>

      <nav className="cs-next" aria-label="Next case study">
        <Link href={`/work/${next.slug}`}>
          <span className="hud">Next — {next.category}</span>
          <span className="cs-next-title">{next.title} →</span>
        </Link>
      </nav>
    </main>
  );
}
