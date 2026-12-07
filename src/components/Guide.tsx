'use client';

import { useEffect, useRef, useState } from 'react';
import { ask, intents, type Answer } from './guide-data';

export default function Guide() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<{ q: string; a: Answer }[]>([]);
  const [value, setValue] = useState('');
  // "Ask me anything…" in the work HUD opens the guide
  useEffect(() => {
    const openIt = () => setOpen(true);
    window.addEventListener('open-guide', openIt);
    return () => window.removeEventListener('open-guide', openIt);
  }, []);
  // appears after the opening view (like a HUD), but is always reachable by keyboard
  const [shown, setShown] = useState(false);
  useEffect(() => {
    // hidden on the opening view, inside the work gallery (it has its own "Ask me anything…")
    // and at the contact section, where it would cover the footer
    const onScroll = () => {
      const y = window.scrollY;
      const h = window.innerHeight;
      const work = document.getElementById('work-track')?.getBoundingClientRect();
      const inWork = !!work && work.top < h * 0.5 && work.bottom > h * 0.5;
      const atEnd = y + h > document.documentElement.scrollHeight - h * 0.9;
      setShown(y > h * 0.5 && !inWork && !atEnd);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const inputRef = useRef<HTMLInputElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // remember what opened the guide, and return focus there on close
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        opener.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // scroll only the panel's log, never the page
  useEffect(() => {
    const el = endRef.current?.parentElement;
    if (el && log.length) el.scrollTop = el.scrollHeight;
  }, [log]);

  const submit = (q: string) => {
    if (!q.trim()) return;
    setLog((l) => [...l, { q, a: ask(q) }]);
    setValue('');
  };

  return (
    <div className={`guide ${open ? 'is-open' : ''} ${shown || open ? 'is-shown' : ''}`}>
      <button
        ref={btnRef}
        className="guide-toggle hud"
        aria-expanded={open}
        aria-controls="guide-panel"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="guide-dot" aria-hidden="true" />
        {open ? (
          'Close guide'
        ) : (
          <>
            Ask<span className="guide-word"> the archive</span>
          </>
        )}
      </button>
      <div id="guide-panel" className="guide-panel" role="dialog" aria-label="Portfolio guide" hidden={!open}>
        <p className="hud guide-head">Ask me anything</p>
        <p className="guide-note">Answers come only from the verified content on this site.</p>
        <div className="guide-log" aria-live="polite">
          {log.length === 0 && (
            <ul className="guide-suggest">
              {intents.slice(0, 6).map((i) => (
                <li key={i.q}>
                  <button className="hud" onClick={() => submit(i.q)}>
                    → {i.q}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {log.map((m, k) => (
            <div key={k} className="guide-msg">
              <p className="guide-q hud">{m.q}</p>
              <p className="guide-a">{m.a.text}</p>
              <p className="guide-links">
                {m.a.links.map((l) => (
                  <a key={l.href + l.label} href={l.href} onClick={() => l.href.startsWith('/#') && setOpen(false)}>
                    {l.label} ↗
                  </a>
                ))}
              </p>
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <form
          className="guide-form"
          onSubmit={(e) => {
            e.preventDefault();
            submit(value);
          }}
        >
          <label htmlFor="guide-input" className="sr-only">
            Ask about Shivam’s work
          </label>
          <input
            ref={inputRef}
            id="guide-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. What has he contributed to Kubeflow?"
            autoComplete="off"
          />
          <button type="submit" className="hud">
            Ask
          </button>
        </form>
      </div>
    </div>
  );
}
