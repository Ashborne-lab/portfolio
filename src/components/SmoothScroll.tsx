'use client';

import { useEffect } from 'react';
import { onFrame } from './ticker';

/**
 * Inertial wheel scrolling: the wheel sets a target and the page eases towards it with a
 * frame-rate-independent exponential (same feel at 60, 120 or 144 Hz). It drives the
 * native scroll position on the shared ticker, before the scene renders, so the scrollbar,
 * keyboard, anchors, find-in-page and screen readers keep working.
 * Off for touch devices and reduced motion.
 */
const LAMBDA = 7.5; // higher = snappier; ~0.12 per 60 Hz frame

export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('(pointer: coarse)').matches) return;
    let target = window.scrollY;
    let cur = target;
    let moving = false;
    const max = () => document.documentElement.scrollHeight - window.innerHeight;
    const go = (y: number) => window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });

    // use real elapsed time (the shared ticker caps dt at 50 ms for the 3D scene; on a slow
    // machine that would make the scroll converge late)
    let lastNow = performance.now();
    const off = onFrame((_dt, now) => {
      const dt = Math.min(0.25, (now - lastNow) / 1000);
      lastNow = now;
      if (!moving) return;
      cur += (target - cur) * (1 - Math.exp(-LAMBDA * dt));
      if (Math.abs(target - cur) < 0.3) {
        cur = target;
        moving = false;
      }
      go(cur);
    }, 0);

    // let inner scrollers (guide log, code blocks) keep their own wheel
    const innerScroller = (el: EventTarget | null) => {
      for (let n = el as HTMLElement | null; n && n !== document.body; n = n.parentElement) {
        const oy = getComputedStyle(n).overflowY;
        if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight) return true;
      }
      return false;
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY) || innerScroller(e.target)) return;
      if (document.body.style.overflow === 'hidden') return;
      e.preventDefault();
      if (!moving) target = cur = window.scrollY;
      const d = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      target = Math.max(0, Math.min(max(), target + d));
      moving = true;
    };
    // keyboard, scrollbar and anchor jumps move the page directly: follow them
    const onScroll = () => {
      if (!moving) target = cur = window.scrollY;
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      off();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
  return null;
}
