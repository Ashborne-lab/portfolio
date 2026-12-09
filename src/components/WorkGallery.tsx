'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { openCard } from './open-card';
import { useEffect, useRef, useState } from 'react';
import type { Project, WorkCategory } from '@/content/site';
import { scramble } from './scramble';
import { scrollToProject, workProgress } from './work-progress';

const filters: WorkCategory[] = ['Research', 'Open source', 'Engineering', 'Venture'];

/**
 * HUD over the pinned 3D gallery (#work-track). The screens themselves are drawn by
 * gallery.ts; this layer carries all the text, links and controls, so the gallery is
 * fully usable by keyboard and screen readers.
 */
export default function WorkGallery({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const [active, setActive] = useState(0);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const n = projects.length;

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const p = workProgress();
        if (p !== null) setActive(Math.round(p * (n - 1)));
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [n]);

  useEffect(() => {
    if (titleRef.current) scramble(titleRef.current, projects[active].title.toUpperCase(), 550);
  }, [active, projects]);

  const p = projects[active];
  return (
    <div id="work-track" className="work-track" style={{ height: `${n * 85 + 60}vh` }}>
      <div className="work-stage">
        <p className="hud work-label">
          <span className="accent">01</span> / Selected work
        </p>

        <div className="work-hud-left">
          <p className="hud work-ask-label">What are you looking for?</p>
          <ul className="work-filters" aria-label="Jump to a category">
            {filters.map((f) => (
              <li key={f}>
                <button
                  className="hud"
                  aria-current={p.category === f ? 'true' : undefined}
                  onClick={() => scrollToProject(projects.findIndex((x) => x.category === f), n)}
                >
                  → {f}
                </button>
              </li>
            ))}
          </ul>
          <button className="hud work-ask" onClick={() => window.dispatchEvent(new Event('open-guide'))}>
            Ask me anything…
          </button>
        </div>

        <ol className="work-index" aria-label="Projects">
          {projects.map((x, i) => (
            <li key={x.slug}>
              <Link href={`/work/${x.slug}`} className="hud" aria-current={i === active ? 'true' : undefined} onFocus={() => scrollToProject(i, n)}>
                <span>{String(i + 1).padStart(2, '0')}</span> {x.title}
              </Link>
            </li>
          ))}
        </ol>

        {/* the centre screen is clickable */}
        <Link href={`/work/${p.slug}`} className="work-hit" tabIndex={-1} aria-hidden="true" onClick={(e) => openCard(e, `/work/${p.slug}`, router)} />

        <div className="work-detail" aria-live="polite">
          <p className="hud work-meta">
            <span className="accent">
              {String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
            </span>{' '}
            · {p.category} · {p.year}
          </p>
          {/* text is written by the scramble effect only (React must not own this node's text) */}
          <p ref={titleRef} className="work-title-big" aria-label={p.title} />
          <p className="work-sum">{p.summary}</p>
          <Link href={`/work/${p.slug}`} className="hud work-open" onClick={(e) => openCard(e, `/work/${p.slug}`, router)}>
            View case study →
          </Link>
        </div>

        <p className="hud work-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${(active + 1) / n})` }} />
        </p>
      </div>
    </div>
  );
}
