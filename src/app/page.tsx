import Image from 'next/image';
import Link from 'next/link';
import Intro from '@/components/Intro';
import WorkIndex from '@/components/WorkIndex';
import WorkGallery from '@/components/WorkGallery';
import CopyEmail from '@/components/CopyEmail';
import { ExtLink, MediaSlot, Missing, SectionHead, Status } from '@/components/bits';
import {
  contributions,
  education,
  experience,
  profile,
  projects,
  research,
  seeking,
  upstreamIssues,
  ventures,
} from '@/content/site';

const merged = contributions.filter((c) => c.status === 'Merged');

export default function Home() {
  const cvHref = profile.cv ?? `mailto:${profile.email}?subject=CV%20request`;
  return (
    <>
      <Intro />
      <main id="main" tabIndex={-1}>
        {/* ── Hero: the object + scroll cue ─────────────────── */}
        <section id="home" className="hero" data-formation="3" data-dim="0.85" data-place="0,-0.3" aria-label="Introduction">
          <span id="top" />
          <p className="hud hero-scroll" aria-hidden="true">
            Scroll down
          </p>
          <div className="hero-corner hero-corner-l">
            <p className="hud">{profile.positioning.join(' — ')}</p>
            <p className="hud muted hint-desk">Move your cursor — the graph responds like a query</p>
          </div>
          <div className="hero-corner hero-corner-r">
            <p className="hud">
              {education.school} · Class of {education.graduation}
            </p>
          </div>
        </section>

        {/* ── Statement ─────────────────────────────────────── */}
        <section id="intro" className="statement" data-formation="0" data-dim="0.6" data-place="0.4,0" aria-labelledby="hero-title">
          <h1 id="hero-title" className="statement-title rgb" data-reveal>
            <span className="line">Engineering</span> <span className="line">intelligence</span> <span className="line">into real&#8209;world</span>{' '}
            <span className="line">systems.</span>
          </h1>
          <div className="statement-copy" data-reveal>
            <p className="hud accent">{profile.name}</p>
            <p className="hud-p">{profile.intro}</p>
            <ul className="hud-list" aria-label="Focus areas">
              {profile.focus.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <div className="hero-cta">
              <a className="btn btn-primary hud" href="#work">
                Explore my work ↓
              </a>
              <a className="btn hud" href={cvHref} {...(profile.cv ? { download: true } : {})}>
                {profile.cv ? 'Download CV' : 'Request CV'}
              </a>
              <ExtLink className="btn-text hud" href={profile.github}>
                GitHub ↗
              </ExtLink>
              <ExtLink className="btn-text hud" href={profile.linkedin}>
                LinkedIn ↗
              </ExtLink>
            </div>
          </div>
          <dl className="hero-index" data-reveal>
            <div>
              <dt className="hud">Now</dt>
              <dd>Agentic AI intern at {experience[0].org}</dd>
            </div>
            <div>
              <dt className="hud">Open source</dt>
              <dd>
                Kubeflow — {merged.length} merged PR, {contributions.length - merged.length} open
              </dd>
            </div>
            <div>
              <dt className="hud">Research</dt>
              <dd>1 conference paper (TIBS 2026) · 1 arXiv preprint</dd>
            </div>
            <div>
              <dt className="hud">Education</dt>
              <dd>
                MUJ · CGPA {education.cgpa.split(' ')[0]} · Class of {education.graduation}
              </dd>
            </div>
          </dl>
        </section>

        {/* ── Work: pinned 3D gallery (WebGL) or editorial index (fallback) ── */}
        <section id="work" className="work-sec" data-formation="2" data-dim="0.55" data-place="0,0" aria-labelledby="work-title">
          <h2 id="work-title" className="sr-only">
            Selected work
          </h2>
          <div className="work-3d">
            <WorkGallery projects={projects} />
          </div>
          <div className="work-flat section">
            <SectionHead index="01" kicker="Selected work" title={<span data-scramble>Systems, papers &amp; products</span>}>
              <p>Seven pieces of work, each with a case study: the problem, my role, the decisions and the evidence.</p>
            </SectionHead>
            <WorkIndex projects={projects} />
          </div>
        </section>

        {/* ── Research ─────────────────────────────────────── */}
        <section id="research" className="section" data-formation="2" data-dim="0.35" data-place="3.4,0" aria-labelledby="research-title">
          <SectionHead index="02" kicker="Research archive" title={<span id="research-title" data-scramble>Research</span>}>
            <p>Each entry states its exact publication status. Metrics and bibliographic details appear only once verified.</p>
          </SectionHead>
          <div className="papers">
            {research.map((r, i) => (
              <article key={r.id} className="paper glass" data-reveal aria-labelledby={`paper-${r.id}`}>
                <div className="paper-rail">
                  <p className="hud paper-n">R.{String(i + 1).padStart(2, '0')}</p>
                  <div className="paper-status">
                    {r.statuses.map((s) => (
                      <Status key={s} value={s} />
                    ))}
                  </div>
                </div>
                <div className="paper-body">
                  <h3 id={`paper-${r.id}`} className="paper-title">
                    {r.title}
                  </h3>
                  <p className="paper-note">{r.statusNote}</p>
                  <dl className="meta">
                    <div>
                      <dt className="hud">Authors</dt>
                      <dd>{r.authors ? r.authors.join(', ') : r.authorNote}</dd>
                    </div>
                    <div>
                      <dt className="hud">Venue</dt>
                      <dd>{r.venue}</dd>
                    </div>
                    {r.date && (
                      <div>
                        <dt className="hud">Date</dt>
                        <dd>{r.date}</dd>
                      </div>
                    )}
                    {r.identifiers.length > 0 && (
                      <div>
                        <dt className="hud">Identifier</dt>
                        <dd>
                          {r.identifiers.map((id) => (
                            <ExtLink key={id.href} href={id.href} className="ident">
                              {id.label}
                            </ExtLink>
                          ))}
                        </dd>
                      </div>
                    )}
                  </dl>
                  <p className="paper-abstract">{r.abstract}</p>
                  <div className="paper-links">
                    <Link className="btn hud" href={`/work/${r.slug}`}>
                      Method &amp; details →
                    </Link>
                    {r.links.slice(0, 2).map((l) => (
                      <ExtLink key={l.href} className="btn-text hud" href={l.href}>
                        {l.label} ↗
                      </ExtLink>
                    ))}
                  </div>
                  {r.bibtex && (
                    <details className="bib">
                      <summary className="hud">Cite (BibTeX)</summary>
                      <pre>
                        <code>{r.bibtex}</code>
                      </pre>
                    </details>
                  )}
                  <Missing items={r.missing} />
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── Open source ──────────────────────────────────── */}
        <section id="open-source" className="section" data-formation="2" data-dim="0.35" data-place="3.4,0" aria-labelledby="oss-title">
          <SectionHead index="03" kicker="Open source" title={<span id="oss-title" data-scramble>Upstream, in the open</span>}>
            <p>Contributions to Kubeflow, the open-source ML platform on Kubernetes. Statuses come from GitHub; the timeline grows from one data file.</p>
          </SectionHead>
          <ol className="timeline">
            {contributions.map((c) => (
              <li key={c.url} className={`tl ${c.featured ? 'tl-featured' : ''}`} data-reveal>
                <span className="tl-node" aria-hidden="true" />
                <div className="tl-head">
                  <p className="hud tl-meta">
                    {c.repo} · #{c.number} · opened {c.opened}
                    {c.merged && ` · merged ${c.merged}`}
                  </p>
                  <Status value={c.status} />
                </div>
                <h3 className="tl-title">
                  <ExtLink href={c.url}>{c.title}</ExtLink>
                </h3>
                {c.problem && <p className="tl-problem">{c.problem}</p>}
                {c.featured && (
                  <div className="tl-detail glass">
                    {c.implementation && (
                      <div>
                        <h4 className="hud">→ Implementation</h4>
                        <ul>
                          {c.implementation.map((x) => (
                            <li key={x}>{x}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {c.tests && (
                      <div>
                        <h4 className="hud">→ Tests</h4>
                        <ul>
                          {c.tests.map((x) => (
                            <li key={x}>{x}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {c.review && (
                      <div>
                        <h4 className="hud">→ Review</h4>
                        <p>{c.review}</p>
                      </div>
                    )}
                  </div>
                )}
                {c.related && (
                  <p className="tl-related hud">
                    {c.related.map((l) => (
                      <ExtLink key={l.href} href={l.href}>
                        {l.label} ↗
                      </ExtLink>
                    ))}
                  </p>
                )}
              </li>
            ))}
          </ol>
          <div className="issues" data-reveal>
            <h3 className="hud issues-title">Bugs reported upstream</h3>
            <ul>
              {upstreamIssues.map((c) => (
                <li key={c.url}>
                  <ExtLink href={c.url}>
                    <span className="hud">
                      {c.repo} #{c.number}
                    </span>
                    <span>{c.title}</span>
                    <Status value={c.status} />
                  </ExtLink>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Experience ───────────────────────────────────── */}
        <section id="experience" className="section" data-formation="1" data-dim="0.3" data-place="0,0" aria-labelledby="exp-title">
          <SectionHead index="04" kicker="Experience" title={<span id="exp-title" data-scramble>Professional experience</span>} />
          <div className="exps">
            {experience.map((e) => (
              <article key={e.org} className="exp glass" data-reveal>
                <div className="exp-head">
                  <p className="exp-org rgb">{e.org}</p>
                  <div>
                    <h3 className="exp-role">{e.role}</h3>
                    <p className="hud exp-meta">{[e.type, e.period, e.location].filter(Boolean).join(' · ')}</p>
                  </div>
                </div>
                <p className="exp-summary">{e.summary}</p>
                <ul className="exp-areas">
                  {e.areas.map((a, i) => (
                    <li key={a.title}>
                      <span className="hud accent">{String(i + 1).padStart(2, '0')}</span>
                      <h4>{a.title}</h4>
                      <p>{a.text}</p>
                    </li>
                  ))}
                </ul>
                {e.note && <p className="hud exp-note">{e.note}</p>}
                <Missing items={e.missing} />
              </article>
            ))}
          </div>
        </section>

        {/* ── Ventures ─────────────────────────────────────── */}
        <section id="ventures" className="section" data-formation="1" data-dim="0.3" data-place="0,0" aria-labelledby="ventures-title">
          <SectionHead index="05" kicker="Ventures" title={<span id="ventures-title" data-scramble>Building as a founder</span>}>
            <p>Founder experience, separate from employment: products I co-founded and engineer.</p>
          </SectionHead>
          <div className="ventures">
            {ventures.map((v) => (
              <article key={v.id} className="venture glass" data-reveal>
                <MediaSlot
                  src={projects.find((x) => x.slug === v.id)?.cover}
                  alt={`${v.name ?? v.category} — product screenshot`}
                  path={`/public/work/${v.id}/cover.jpg`}
                />
                <p className="hud venture-n">
                  <span className="accent">{v.index}</span> · {v.category} · {v.role}
                </p>
                <h3 className="venture-name rgb">{v.name ?? v.category}</h3>
                {v.tagline && <p className="venture-tag">{v.tagline}</p>}
                <ul className="hud-list venture-list">
                  {v.product.slice(0, 3).map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                {v.stack.length > 0 && (
                  <ul className="tags hud" aria-label="Stack">
                    {v.stack.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                )}
                {v.progress && <p className="hud venture-progress">{v.progress}</p>}
                <p className="venture-links">
                  <Link className="btn hud" href={`/work/${v.id}`}>
                    Case study →
                  </Link>
                  {v.url && (
                    <ExtLink className="btn-text hud" href={v.url}>
                      Visit {v.name} ↗
                    </ExtLink>
                  )}
                </p>
                <Missing items={v.missing} />
              </article>
            ))}
          </div>
        </section>

        {/* ── About ────────────────────────────────────────── */}
        <section id="about" className="section about" data-formation="0" data-dim="0.35" data-place="2.6,0" aria-labelledby="about-title">
          <SectionHead index="06" kicker="About" title={<span id="about-title" data-scramble>Useful, reliable, scalable.</span>} />
          <div className="about-grid">
            <figure className="portrait" data-reveal>
              <Image src="/shivam-kumar.webp" alt="Portrait of Shivam Kumar, smiling, outdoors on a hilltop" width={800} height={986} sizes="(max-width: 900px) 80vw, 360px" />
            </figure>
            <div className="about-copy" data-reveal>
              <p className="about-lead">I’m interested in building intelligent systems that are useful, reliable and scalable.</p>
              <p>
                My work sits where applied AI meets engineering: agentic systems, knowledge representation with graphs and retrieval, the software
                infrastructure underneath, and the open-source projects that make it shareable. I learn through research and by building products
                as a founder.
              </p>
              <dl className="meta about-meta">
                <div>
                  <dt className="hud">Education</dt>
                  <dd>
                    {education.degree}, {education.school} ({education.period})
                  </dd>
                </div>
                <div>
                  <dt className="hud">CGPA</dt>
                  <dd>
                    {education.cgpa} <span className="muted">({education.cgpaNote})</span>
                  </dd>
                </div>
                <div>
                  <dt className="hud">Certification</dt>
                  <dd>{education.certifications.join(', ')}</dd>
                </div>
                <div>
                  <dt className="hud">Looking for</dt>
                  <dd>
                    <ul className="hud-list">
                      {seeking.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* ── Contact ──────────────────────────────────────── */}
        <section id="contact" className="contact" data-formation="3" data-dim="0.55" data-place="2.7,0" aria-labelledby="contact-title">
          <p className="hud sec-kicker">
            <span>07</span> / Contact
          </p>
          <h2 id="contact-title" className="contact-title rgb" data-reveal>
            Let’s build something that thinks.
          </h2>
          <p className="hud-p contact-lede" data-reveal>
            For recruiters, founders, researchers and open-source maintainers — email is fastest.
          </p>
          <div className="contact-mail" data-reveal>
            <a href={`mailto:${profile.email}`} className="mail">
              {profile.email}
            </a>
            <CopyEmail email={profile.email} />
          </div>
          <ul className="contact-links hud" data-reveal>
            <li>
              <ExtLink href={profile.linkedin}>→ LinkedIn</ExtLink>
            </li>
            <li>
              <ExtLink href={profile.github}>→ GitHub</ExtLink>
            </li>
            <li>
              <ExtLink href={profile.scholar}>→ Google Scholar</ExtLink>
            </li>
            <li>
              <ExtLink href="https://arxiv.org/abs/2601.10745">→ arXiv</ExtLink>
            </li>
            <li>
              <a href={cvHref} {...(profile.cv ? { download: true } : {})}>
                {profile.cv ? '→ Download CV' : '→ Request CV'}
              </a>
            </li>
          </ul>
          <Missing items={profile.missing} />
          <footer className="footer hud">
            <span>
              © {new Date().getFullYear()} {profile.name}
            </span>
            <span>Built with Next.js &amp; three.js · no trackers</span>
            <a href="#top">Back to top ↑</a>
          </footer>
        </section>
      </main>
    </>
  );
}
