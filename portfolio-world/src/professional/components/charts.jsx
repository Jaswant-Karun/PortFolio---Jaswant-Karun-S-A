// ---------------------------------------------------------------------------
// Dependency-free SVG charts for the coding / analytics pages.
// These render deterministic placeholder patterns when real data is absent so
// nothing is fabricated — pass real values in to drive them.
// ---------------------------------------------------------------------------

import { useMemo } from 'react';
import { DataValue, Placeholder } from './primitives';

// Deterministic pseudo-random generator so the placeholder heatmap is stable
// between renders (not real contribution data — purely decorative).
function seeded(seed) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

export function ContributionGraph({ weeks = 30, data = null, seed = 7 }) {
  const cells = useMemo(() => {
    const rand = seeded(seed);
    const total = weeks * 7;
    return Array.from({ length: total }, (_, i) => {
      if (data && data[i] != null) return data[i];
      const r = rand();
      return r > 0.72 ? 4 : r > 0.5 ? 3 : r > 0.32 ? 2 : r > 0.18 ? 1 : 0;
    });
  }, [weeks, data, seed]);

  const columns = [];
  for (let w = 0; w < weeks; w += 1) {
    const col = [];
    for (let d = 0; d < 7; d += 1) col.push(cells[w * 7 + d]);
    columns.push(col);
  }

  return (
    <div className="pp-contrib" role="img" aria-label="Contribution activity heatmap">
      <div className="pp-contrib-grid">
        {columns.map((col, ci) => (
          <div className="pp-contrib-col" key={ci}>
            {col.map((level, di) => (
              <span className={`pp-contrib-cell pp-level-${level}`} key={di} />
            ))}
          </div>
        ))}
      </div>
      <div className="pp-contrib-legend">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <span className={`pp-contrib-cell pp-level-${l}`} key={l} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}

export function DonutChart({ segments, size = 160, thickness = 18, centerLabel, centerValue }) {
  const total = segments.reduce((sum, s) => sum + (s.value || 0), 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="pp-donut" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={centerLabel}>
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--pp-track)"
            strokeWidth={thickness}
          />
          {total > 0 &&
            segments.map((seg) => {
              const len = (seg.value / total) * circumference;
              const dash = `${len} ${circumference - len}`;
              const el = (
                <circle
                  key={seg.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={thickness}
                  strokeDasharray={dash}
                  strokeDashoffset={-offset}
                  strokeLinecap="butt"
                />
              );
              offset += len;
              return el;
            })}
        </g>
      </svg>
      <div className="pp-donut-center">
        <strong>{centerValue ?? <Placeholder />}</strong>
        <span>{centerLabel}</span>
      </div>
    </div>
  );
}

export function BarChart({ data, max, unit = '' }) {
  const peak = max ?? Math.max(...data.map((d) => d.value || 0), 1);
  return (
    <div className="pp-bars">
      {data.map((d) => (
        <div className="pp-bar-row" key={d.label}>
          <span className="pp-bar-label">{d.label}</span>
          <span className="pp-bar-track">
            <span
              className="pp-bar-fill"
              style={{ width: `${((d.value || 0) / peak) * 100}%`, background: d.color }}
            />
          </span>
          <span className="pp-bar-value"><DataValue value={d.value} suffix={unit} /></span>
        </div>
      ))}
    </div>
  );
}

// Small sparkline used as a generic "activity" indicator.
export function ActivityChart({ points = [], height = 48, color = 'var(--pp-accent)' }) {
  if (!points.length) {
    return <div className="pp-empty-chart"><Placeholder>No activity data configured</Placeholder></div>;
  }
  const max = Math.max(...points, 1);
  const step = 100 / Math.max(points.length - 1, 1);
  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${i * step} ${height - (p / max) * height}`)
    .join(' ');
  return (
    <svg className="pp-sparkline" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true">
      <path d={path} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
