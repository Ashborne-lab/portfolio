const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/<>_-#=+';
const running = new WeakMap<HTMLElement, number>();

/** Decode-style text effect: characters cycle through glyphs and settle left to right. */
export function scramble(el: HTMLElement, text = el.dataset.text ?? el.textContent ?? '', ms = 650) {
  el.dataset.text = text;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = text;
    return;
  }
  if (!el.getAttribute('aria-label') && el.tagName !== 'A' && el.tagName !== 'BUTTON') el.setAttribute('aria-label', text);
  cancelAnimationFrame(running.get(el) ?? 0);
  const start = performance.now();
  const settle = [...text].map((_, i) => (i / text.length) * 0.6 + Math.random() * 0.4);
  const tick = (now: number) => {
    const p = (now - start) / ms;
    if (p >= 1) {
      el.textContent = text;
      running.delete(el);
      return;
    }
    el.textContent = [...text]
      .map((c, i) => (c === ' ' || p > settle[i] ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
      .join('');
    running.set(el, requestAnimationFrame(tick));
  };
  running.set(el, requestAnimationFrame(tick));
}
