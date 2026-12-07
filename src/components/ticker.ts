/**
 * One requestAnimationFrame loop for the whole site, with ordered subscribers:
 * the smooth scroll runs first (it moves the page), then the scene renders from the
 * scroll position of *that same frame* — the DOM and the WebGL layer never drift apart.
 */
type Fn = (dt: number, now: number) => void;
const subs: { p: number; fn: Fn }[] = [];
let raf = 0;
let last = 0;

function loop(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  for (const s of subs) s.fn(dt, now);
  raf = subs.length ? requestAnimationFrame(loop) : 0;
}

/** priority: lower runs first (scroll = 0, scene = 10). Returns an unsubscribe function. */
export function onFrame(fn: Fn, priority = 0) {
  const entry = { p: priority, fn };
  subs.push(entry);
  subs.sort((a, b) => a.p - b.p);
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }
  return () => {
    const i = subs.indexOf(entry);
    if (i >= 0) subs.splice(i, 1);
    if (!subs.length && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}
