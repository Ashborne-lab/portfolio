'use client';

/** Opens the portfolio guide (the guide listens for the 'open-guide' event). */
export default function AskButton({ label = '→ Ask the archive' }: { label?: string }) {
  return (
    <button className="hud ask-btn" onClick={() => window.dispatchEvent(new Event('open-guide'))}>
      {label}
    </button>
  );
}
