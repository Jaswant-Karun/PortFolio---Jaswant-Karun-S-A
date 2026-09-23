// ---------------------------------------------------------------------------
// BootSequence — the short "INITIALIZING PROFESSIONAL PORTFOLIO…" loading
// sequence shown once when the Professional Portfolio opens (spec §3).
// Purely presentational; kept short so it never feels slow, and it fast-forwards
// for reduced-motion users. Scoped to the professional bundle only.
// ---------------------------------------------------------------------------

import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../runtime';

const LINES = [
  'INITIALIZING PROFESSIONAL PORTFOLIO...',
  'LOADING PROFILE...',
  'LOADING PROJECTS...',
  'LOADING EXPERIENCE...',
  'LOADING ACHIEVEMENTS...',
  'SYSTEM READY',
];

export default function BootSequence({ onDone }) {
  const reduced = usePrefersReducedMotion();
  const [count, setCount] = useState(reduced ? LINES.length : 0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (reduced) {
      const id = window.setTimeout(() => onDone?.(), 180);
      return () => window.clearTimeout(id);
    }
    let timer;
    let i = 0;
    const step = () => {
      i += 1;
      setCount(i);
      if (i < LINES.length) timer = window.setTimeout(step, 185);
      else timer = window.setTimeout(() => setLeaving(true), 360);
    };
    timer = window.setTimeout(step, 200);
    return () => window.clearTimeout(timer);
  }, [reduced, onDone]);

  useEffect(() => {
    if (!leaving) return undefined;
    const id = window.setTimeout(() => onDone?.(), 420);
    return () => window.clearTimeout(id);
  }, [leaving, onDone]);

  const progress = (count / LINES.length) * 100;

  return (
    <div className={`pp-boot${leaving ? ' pp-boot--out' : ''}`} role="status" aria-live="polite">
      <div className="pp-boot-grid" aria-hidden="true" />
      <div className="pp-boot-inner">
        <div className="pp-boot-logo" aria-hidden="true">JK</div>
        <div className="pp-boot-name">Jaswant Karun S A</div>
        <div className="pp-boot-lines">
          {LINES.slice(0, count).map((line) => (
            <div
              key={line}
              className={`pp-boot-line${line === 'SYSTEM READY' ? ' pp-boot-line--done' : ''}`}
            >
              <span className="pp-boot-caret" aria-hidden="true">&gt;</span> {line}
            </div>
          ))}
        </div>
        <div className="pp-boot-bar" aria-hidden="true">
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
}
