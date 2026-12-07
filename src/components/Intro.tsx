'use client';

import { useEffect, useRef, useState } from 'react';
import { profile } from '@/content/site';

/**
 * Opening sequence (≈2.4 s): a dome of glyphs fills like a gauge while a counter
 * runs, then bursts into a ring of rays and the overlay lifts.
 * Server-rendered so it covers the first paint; an inline script in <head> hides
 * it before paint for return visits and reduced motion, <noscript> without JS.
 */
const GLYPHS = '0123456789ABCDEF';

export default function Intro() {
  const [done, setDone] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const finished = useRef(false);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    try {
      sessionStorage.setItem('intro-seen', '1');
    } catch {}
    document.documentElement.dataset.intro = 'done';
    setTimeout(() => setDone(true), 1000);
  };

  useEffect(() => {
    if (document.documentElement.dataset.intro === 'skip') {
      setDone(true);
      return;
    }
    skipRef.current?.focus({ preventScroll: true });
    const c = canvasRef.current!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 360;
    const H = 360;
    c.width = W * dpr;
    c.height = H * dpr;
    const g = c.getContext('2d')!;
    g.scale(dpr, dpr);
    const font = getComputedStyle(document.documentElement).getPropertyValue('--f-display').trim() || 'monospace';
    const cell = 11;
    const R = 92;
    const cx = W / 2;
    const cy = H / 2 + 16;
    // cells inside the upper half-disc, ordered by angle (a gauge sweep from left to right)
    const cells: { x: number; y: number; ang: number; seed: number }[] = [];
    for (let y = cy - R; y <= cy; y += cell)
      for (let x = cx - R; x <= cx + R; x += cell * 0.82) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= R * R) cells.push({ x, y, ang: Math.atan2(-dy, -dx), seed: Math.random() });
      }
    const FILL = 1700;
    const BURST = 650;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = now - t0;
      const p = Math.min(1, t / FILL);
      const eased = 1 - Math.pow(1 - p, 2.2);
      if (countRef.current) countRef.current.textContent = `/${String(Math.round(eased * 100)).padStart(2, '0')}`;
      g.clearRect(0, 0, W, H);
      g.font = `500 11px ${font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      if (t < FILL + 120) {
        for (const k of cells) {
          const on = k.ang / Math.PI <= eased;
          const flicker = Math.random() < 0.04;
          g.fillStyle = on ? `rgba(120, 236, 222, ${0.5 + k.seed * 0.5})` : 'rgba(120, 236, 222, 0.12)';
          g.fillText(flicker ? GLYPHS[(Math.random() * 16) | 0] : on ? '/' : '.', k.x, k.y);
        }
      } else {
        // burst: rays and arcs expanding from the centre
        const b = Math.min(1, (t - FILL - 120) / BURST);
        const rad = 40 + b * 150;
        g.strokeStyle = `rgba(140, 240, 228, ${1 - b})`;
        g.lineWidth = 1.5;
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2;
          g.beginPath();
          g.moveTo(cx + Math.cos(a) * rad, cy - 16 + Math.sin(a) * rad);
          g.lineTo(cx + Math.cos(a) * (rad + 14 + 18 * b), cy - 16 + Math.sin(a) * (rad + 14 + 18 * b));
          g.stroke();
        }
        g.beginPath();
        g.arc(cx, cy - 16, rad * 0.55, 0, Math.PI * 2);
        g.stroke();
        if (b >= 1) {
          finish();
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (done) return null;
  return (
    <div className="intro" role="presentation">
      <div className="intro-inner" aria-hidden="true">
        <canvas ref={canvasRef} className="intro-dome" />
        <span ref={countRef} className="intro-count hud">
          /00
        </span>
      </div>
      <p className="intro-name hud">{profile.name}</p>
      <button ref={skipRef} className="intro-skip hud" onClick={finish}>
        Skip intro →
      </button>
    </div>
  );
}
