import type { MouseEvent } from 'react';

type Router = { push: (href: string) => void };

/**
 * Opening a project: the clicked card grows into the case study's header while the home page
 * dives away behind it (View Transitions API; styles in globals.css). Falls back to a plain
 * navigation where the API is missing, under reduced motion, or for modified clicks.
 */
export function openCard(e: MouseEvent<HTMLElement>, href: string, router: Router) {
  if (
    !document.startViewTransition ||
    e.button !== 0 ||
    e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return;
  e.preventDefault();
  const card = e.currentTarget;
  const name = (el: HTMLElement | null, n: string) => el?.style.setProperty('view-transition-name', n);
  name(card, 'card-open');
  name(document.getElementById('main'), 'page-out');
  const vt = document.startViewTransition(
    () =>
      new Promise<void>((done) => {
        router.push(href);
        // wait for the case study to render (rendering is paused here, so poll with timers)
        const t0 = performance.now();
        const check = () => {
          const hero = document.querySelector<HTMLElement>('.cs-hero');
          if (!hero && performance.now() - t0 < 2000) return void setTimeout(check, 16);
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); // header at the top before capture
          name(hero, 'card-open');
          name(document.getElementById('main'), 'page-in');
          done();
        };
        check();
      }),
  );
  vt.finished.finally(() => {
    document.querySelector<HTMLElement>('.cs-hero')?.style.removeProperty('view-transition-name');
    document.getElementById('main')?.style.removeProperty('view-transition-name');
  });
}
