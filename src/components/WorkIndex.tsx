'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { openCard } from './open-card';
import { useRef, useState } from 'react';
import type { Project, WorkCategory } from '@/content/site';

const filters: ('All' | WorkCategory)[] = ['All', 'Research', 'Open source', 'Engineering', 'Venture'];

/** Editorial project index: filter chips + a cursor-following system preview on hover. */
export default function WorkIndex({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const [hover, setHover] = useState<Project | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const move = (e: React.PointerEvent) => {
    const el = previewRef.current;
    if (el) el.style.transform = `translate3d(${e.clientX + 28}px, ${e.clientY - 80}px, 0)`;
  };

  return (
    <div className="work">
      <div className="work-filters" role="group" aria-label="Filter work by category">
        <span className="hud work-filters-label">What are you looking for?</span>
        {filters.map((f) => (
          <button key={f} className="hud chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            → {f}
          </button>
        ))}
      </div>
      <ol className="work-list" onPointerMove={move} onPointerLeave={() => setHover(null)}>
        {projects.map((p, i) => {
          const shown = filter === 'All' || p.category === filter;
          return (
            <li key={p.slug} className={`work-row ${shown ? '' : 'is-hidden'}`} hidden={!shown} data-reveal>
              <Link
                href={`/work/${p.slug}`}
                onClick={(e) => openCard(e, `/work/${p.slug}`, router)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(p)}
                onFocus={() => setHover(null)}
              >
                <span className="hud work-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="work-title">{p.title.replace(/-/g, '‑')}</span>
                <span className="work-kicker">{p.kicker}</span>
                <span className="hud work-cat">{p.category}</span>
                <span className="hud work-year">{p.year}</span>
                <span className="work-arrow" aria-hidden="true">
                  ↗
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <div ref={previewRef} className={`work-preview ${hover ? 'is-on' : ''}`} aria-hidden="true">
        {hover && (
          <>
            <p className="hud work-preview-k">{hover.category} / system</p>
            <ol>
              {(hover.pipeline ?? [hover.role]).map((s, i) => (
                <li key={s} style={{ ['--i' as string]: i }}>
                  {s}
                </li>
              ))}
            </ol>
            <p className="work-preview-s">{hover.summary}</p>
          </>
        )}
      </div>
    </div>
  );
}
