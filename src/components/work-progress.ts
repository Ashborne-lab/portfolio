/** Scroll progress (0–1) through the pinned work gallery track, shared by the 3D layer and the HUD. */
export function workProgress(): number | null {
  const el = document.getElementById('work-track');
  if (!el || el.offsetParent === null) return null;
  const r = el.getBoundingClientRect();
  const total = r.height - window.innerHeight;
  if (total <= 0) return 0;
  return Math.min(1, Math.max(0, -r.top / total));
}

/** How visible the gallery stage is: 0 off-screen, 1 while pinned. */
export function workPresence(): number {
  const el = document.getElementById('work-track');
  if (!el || el.offsetParent === null) return 0;
  const r = el.getBoundingClientRect();
  const h = window.innerHeight;
  const enter = Math.min(1, Math.max(0, (h - r.top) / (h * 0.6)));
  const exit = Math.min(1, Math.max(0, r.bottom / (h * 0.6)));
  return Math.min(enter, exit);
}

export function scrollToProject(index: number, count: number) {
  const el = document.getElementById('work-track');
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY;
  const total = el.offsetHeight - window.innerHeight;
  window.scrollTo({ top: top + (total * index) / Math.max(1, count - 1), behavior: 'smooth' });
}
