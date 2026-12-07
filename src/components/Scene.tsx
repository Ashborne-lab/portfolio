'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { projects } from '@/content/site';
import type { FieldHandle } from './field';

/**
 * Fixed background canvas. three.js loads only after the page is idle, and only
 * with hardware WebGL — the CSS atmosphere is the fallback. The field is created
 * once; each page re-binds its sections (data-formation="0..3", data-dim="0..1",
 * data-place="x,y") and, on the home page, the project gallery.
 */
export default function Scene() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle, setHandle] = useState<FieldHandle | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    // data-gl is set before first paint by the probe in layout.tsx: hardware WebGL only
    // (software renderers would burn CPU) — otherwise the CSS atmosphere is the fallback.
    if (!document.documentElement.dataset.gl) return;

    let h: FieldHandle | null = null;
    let cancelled = false;
    const start = async () => {
      const { createField } = await import('./field');
      if (cancelled) return;
      h = createField(canvas, { reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches });
      if (!h) {
        delete document.documentElement.dataset.gl; // fall back to the flat layout
        return;
      }
      document.documentElement.dataset.webgl = 'on';
      setHandle(h);
    };
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    if (idle) idle(() => void start());
    else setTimeout(() => void start(), 200);
    return () => {
      cancelled = true;
      h?.dispose();
      delete document.documentElement.dataset.webgl;
    };
  }, []);

  useEffect(() => {
    if (!handle) return;
    let cancelled = false;
    let removeGallery: (() => void) | null = null;
    // sections drive the scene by scroll position (see field.ts: setSections)
    handle.setSections([...document.querySelectorAll<HTMLElement>('[data-formation]')]);

    // the hero mark: a shadow dragon coiled around the knowledge orb (home page only)
    let removeDragon: (() => void) | null = null;
    if (document.getElementById('home')) {
      // start drawing once the intro has lifted (or right away on return visits)
      const introDelay = document.documentElement.dataset.intro === 'skip' ? 200 : 2600;
      import('./dragon').then(({ createDragon }) => {
        if (!cancelled) removeDragon = handle.addLayer((ctx) => createDragon(ctx, { introDelay, projects: projects.length }));
      });
    }

    if (document.getElementById('work-track')) {
      (async () => {
        const font = getComputedStyle(document.documentElement).getPropertyValue('--f-display').trim();
        await document.fonts.load(`500 40px ${font}`).catch(() => undefined);
        const { createGallery } = await import('./gallery');
        if (!cancelled) removeGallery = handle.addLayer((ctx) => createGallery(ctx, projects));
      })();
    }
    return () => {
      cancelled = true;
      handle.setSections([]);
      removeGallery?.();
      removeDragon?.();
    };
  }, [handle, pathname]);

  return <canvas ref={ref} className="scene" aria-hidden="true" />;
}
