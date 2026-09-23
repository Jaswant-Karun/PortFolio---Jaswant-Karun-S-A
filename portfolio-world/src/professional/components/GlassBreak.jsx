// ---------------------------------------------------------------------------
// GlassBreak — a one-shot "massive glass" intro overlay for the FIRST page of
// the Professional Portfolio (Dashboard). The frosted pane sits over the
// scrollable content area and shatters into shards the moment the user scrolls.
//
// • Purely visual: pointer-events are disabled so it never blocks scrolling or
//   clicking, and it is skipped entirely for reduced-motion users.
// • Isolated to the professional bundle — the Game Portfolio is untouched.
// ---------------------------------------------------------------------------

import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { usePrefersReducedMotion } from '../runtime';

// Small deterministic PRNG so the shard pattern is stable across renders.
function mulberry32(seed) {
  let a = seed;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COLS = 6;
const ROWS = 4;
const IMPACT = [50, 42]; // crack origin (in % of the pane)
const SCROLL_THRESHOLD = 26; // px of scroll before the glass shatters

// Triangulate a jittered grid into glass shards. Border points stay on the
// edges (they only slide along them) so the shards tile the full pane.
function buildShards() {
  const rand = mulberry32(20260923);
  const pts = [];
  for (let j = 0; j <= ROWS; j++) {
    const row = [];
    for (let i = 0; i <= COLS; i++) {
      let x = (i / COLS) * 100;
      let y = (j / ROWS) * 100;
      if (i > 0 && i < COLS) x += (rand() - 0.5) * (100 / COLS) * 0.72;
      if (j > 0 && j < ROWS) y += (rand() - 0.5) * (100 / ROWS) * 0.72;
      row.push([x, y]);
    }
    pts.push(row);
  }

  const makeTri = (p, q, r) => {
    const cx = (p[0] + q[0] + r[0]) / 3;
    const cy = (p[1] + q[1] + r[1]) / 3;
    const dx = cx - IMPACT[0];
    const dy = cy - IMPACT[1];
    const dist = Math.hypot(dx, dy) || 1;
    const nx = dx / dist;
    const ny = dy / dist;
    const force = 9 + rand() * 24;
    return {
      points: `${p[0]}% ${p[1]}%, ${q[0]}% ${q[1]}%, ${r[0]}% ${r[1]}%`,
      ox: cx,
      oy: cy,
      tx: nx * force + (rand() - 0.5) * 6,
      ty: ny * force + 12 + rand() * 34, // downward (gravity) bias
      rot: (rand() - 0.5) * 95,
      delay: (dist / 72) * 0.26 + rand() * 0.06, // propagate from impact point
    };
  };

  const shards = [];
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const A = pts[j][i];
      const B = pts[j][i + 1];
      const C = pts[j + 1][i + 1];
      const D = pts[j + 1][i];
      shards.push(makeTri(A, B, C));
      shards.push(makeTri(A, C, D));
    }
  }
  return shards;
}

export default function GlassBreak({ active }) {
  const reduced = usePrefersReducedMotion();
  const shards = useMemo(buildShards, []);
  const [rect, setRect] = useState(null);
  const [broken, setBroken] = useState(false);
  const [gone, setGone] = useState(false);

  // Keep the overlay pinned exactly over the scrollable content area.
  useLayoutEffect(() => {
    if (!active) return undefined;
    const main = document.getElementById('pp-main');
    if (!main) return undefined;
    const measure = () => {
      const r = main.getBoundingClientRect();
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
    };
    measure();
    const settle = window.setTimeout(measure, 320);
    window.addEventListener('resize', measure);
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener('resize', measure);
    };
  }, [active]);

  // Shatter once the user scrolls the page.
  useEffect(() => {
    if (!active || broken || reduced) return undefined;
    const main = document.getElementById('pp-main');
    if (!main) return undefined;
    if (main.scrollTop > SCROLL_THRESHOLD) {
      setBroken(true);
      return undefined;
    }
    const onScroll = () => {
      if (main.scrollTop > SCROLL_THRESHOLD) {
        setBroken(true);
        main.removeEventListener('scroll', onScroll);
      }
    };
    main.addEventListener('scroll', onScroll, { passive: true });
    return () => main.removeEventListener('scroll', onScroll);
  }, [active, broken, reduced]);

  // Drop the overlay from the DOM once the shatter animation has finished.
  useEffect(() => {
    if (!broken) return undefined;
    const id = window.setTimeout(() => setGone(true), reduced ? 0 : 1600);
    return () => window.clearTimeout(id);
  }, [broken, reduced]);

  if (!active || reduced || gone) return null;

  return (
    <div
      className={`pp-glass${broken ? ' pp-glass--broken' : ''}`}
      style={
        rect
          ? { top: rect.top, left: rect.left, width: rect.width, height: rect.height }
          : { opacity: 0 }
      }
      aria-hidden="true"
    >
      <div className="pp-glass-pane" />
      <div className="pp-glass-shards">
        {shards.map((s, i) => (
          <span
            key={i}
            className="pp-shard"
            style={{
              clipPath: `polygon(${s.points})`,
              transformOrigin: `${s.ox}% ${s.oy}%`,
              '--tx': `${s.tx}%`,
              '--ty': `${s.ty}%`,
              '--rot': `${s.rot}deg`,
              '--delay': `${s.delay}s`,
            }}
          />
        ))}
      </div>
      {!broken ? (
        <div className="pp-glass-hint">
          <span>Scroll to explore</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>
      ) : null}
    </div>
  );
}
