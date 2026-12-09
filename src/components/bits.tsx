import type { ReactNode } from 'react';

/** Dashed "TO ADD" note for missing content — visible in `npm run dev` only. */
export function Missing({ items }: { items?: string[] }) {
  if (process.env.NODE_ENV === 'production' || !items?.length) return null;
  return (
    <aside className="missing" aria-label="Content to add (development only)">
      <p className="hud">To add — src/content/site.ts</p>
      <ul>
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </aside>
  );
}

/** Linear architecture strip with signal packets travelling between stages. */
export function Pipeline({ steps, label }: { steps: string[]; label: string }) {
  return (
    <figure className="pipeline">
      <ol aria-label={label}>
        {steps.map((s, i) => (
          <li key={s} style={{ ['--i' as string]: i }}>
            <span className="hud pipeline-n">{String(i + 1).padStart(2, '0')}</span>
            <span className="pipeline-s">{s}</span>
          </li>
        ))}
      </ol>
      <figcaption className="hud">{label}</figcaption>
    </figure>
  );
}

/** Image box: shows the image when `src` is set, otherwise an empty slot naming the file to add. */
/**
 * An image with an optional caption. Without `src` it renders an empty slot naming the file
 * to add — in `npm run dev` only; production never shows unfinished boxes.
 */
export function MediaSlot({ src, alt, path, caption, ratio = '16 / 10' }: { src?: string; alt: string; path: string; caption?: string; ratio?: string }) {
  if (!src && process.env.NODE_ENV === 'production') return null;
  if (src)
    return (
      <figure className="media media-filled">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading="lazy" />
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
    );
  return (
    <figure className="media media-empty" style={{ aspectRatio: ratio }}>
      <figcaption className="hud">
        <span className="accent">Image slot</span>
        <span>{alt}</span>
        <code>{path}</code>
      </figcaption>
    </figure>
  );
}

export function Status({ value }: { value: string }) {
  const tone = /merged|published/i.test(value) ? 'solid' : /open|preprint|presented|forthcoming/i.test(value) ? 'line' : 'muted';
  return <span className={`status status-${tone} hud`}>{value}</span>;
}

export function SectionHead({ index, title, kicker, children }: { index: string; title: ReactNode; kicker: string; children?: ReactNode }) {
  return (
    <header className="sec-head" data-reveal>
      <p className="hud sec-kicker">
        <span>{index}</span> / {kicker}
      </p>
      <h2 className="sec-title">{title}</h2>
      {children && <div className="sec-lede">{children}</div>}
    </header>
  );
}

export function ExtLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const external = /^https?:/.test(href);
  return (
    <a href={href} className={className} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
