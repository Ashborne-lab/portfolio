'use client';

import { useEffect } from 'react';

/**
 * Inertial wheel scrolling: the wheel sets a target and the page eases towards it.
 * It drives the native scroll position, so the scrollbar, keyboard, anchors, find-in-page
 * and screen readers keep working. Off for touch devices and reduced motion.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('(pointer: coarse)').matches) return;
    let target = window.scrollY;
    let cur = target;
    let raf = 0;
    let running = false;
    const max = () => document.documentElement.scrollHeight - window.innerHeight;
    const go = (y: number) => window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });

    const loop = () => {
      cur += (target - cur) * 0.085;
      if (Math.abs(target - cur) < 0.5) {
        cur = target;
        running = false;
        go(cur);
        return;
      }
      go(cur);
      raf = requestAnimationFrame(loop);
    };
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
      if (!running) target = cur = window.scrollY;
      const d = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      target = Math.max(0, Math.min(max(), target + d));
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };
    // keyboard, scrollbar and anchor jumps move the page directly: follow them
    const onScroll = () => {
      if (!running) target = cur = window.scrollY;
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
  return null;
}
