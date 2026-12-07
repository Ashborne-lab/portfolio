'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { scramble } from './scramble';
import { initMarble } from './marble';

/**
 * Adds .is-in to [data-reveal] elements as they enter the viewport (CSS does the motion),
 * and runs the decode effect on [data-scramble] headings.
 */
export default function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    document.documentElement.classList.add('js');
    initMarble();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('is-in');
          if (e.target instanceof HTMLElement && e.target.hasAttribute('data-scramble')) scramble(e.target, undefined, 900);
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    document.querySelectorAll('[data-reveal]:not(.is-in), [data-scramble]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);
  return null;
}
