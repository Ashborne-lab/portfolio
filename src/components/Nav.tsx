'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { navItems, profile } from '@/content/site';
import { scramble } from './scramble';

export default function Nav() {
  const pathname = usePathname();
  const onHome = pathname === '/';
  const [active, setActive] = useState('home');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!onHome) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    document.querySelectorAll('main section[id]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [onHome]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const href = (id: string) => (id === 'home' ? (onHome ? '#top' : '/') : `${onHome ? '' : '/'}#${id}`);
  const current = navItems.find((n) => n.id === active)?.label ?? 'Home';
  const hover = (e: React.PointerEvent<HTMLElement>) => scramble(e.currentTarget.querySelector('span') ?? e.currentTarget, undefined, 420);

  return (
    <header className="nav">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Link href={onHome ? '#top' : '/'} className="nav-id hud" aria-label={`${profile.name} — home`}>
        <span className="nav-mark" aria-hidden="true">
          {profile.initials}
        </span>
        <span className="nav-name" aria-hidden="true">
          {profile.name}
          <small>{profile.role}</small>
        </span>
      </Link>
      <nav className="nav-pill" aria-label="Primary">
        <ul className="nav-list">
          {navItems.slice(1).map((n, i) => (
            <li key={n.id}>
              {i > 0 && <i aria-hidden="true" className="nav-sep" />}
              <a
                href={href(n.id)}
                className="hud"
                aria-current={onHome && active === n.id ? 'true' : undefined}
                onPointerEnter={hover}
              >
                <span>{n.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <span className="nav-current hud" aria-hidden="true">
          {onHome ? current : 'Case study'}
        </span>
        <button className="nav-toggle hud" aria-expanded={open} aria-controls="nav-sheet" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <span className="nav-rain" aria-hidden="true" />
      </nav>
      <div id="nav-sheet" className="nav-sheet" hidden={!open}>
        <ol>
          {navItems.map((n, i) => (
            <li key={n.id}>
              <a href={href(n.id)} onClick={() => setOpen(false)}>
                <span className="hud">{String(i).padStart(2, '0')}</span>
                {n.label}
              </a>
            </li>
          ))}
        </ol>
        <button
          className="hud nav-sheet-ask"
          onClick={() => {
            setOpen(false);
            window.dispatchEvent(new Event('open-guide'));
          }}
        >
          → Ask the archive
        </button>
        <p className="hud nav-sheet-foot">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </p>
      </div>
    </header>
  );
}
