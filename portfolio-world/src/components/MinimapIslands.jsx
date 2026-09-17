import React, { useMemo, useState } from 'react';
import { districts as fallbackDistricts } from '../data/portfolio';
import { getIslandsList } from '../utils/islandSystem';

function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function randomFactory(seedValue) {
  let seed = seedValue >>> 0;
  return function random() {
    seed += 0x6d2b79f5;
    let value = Math.imul(seed ^ (seed >>> 15), seed | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function pointString(point) {
  return `${point.x},${point.y}`;
}

function buildIslandPath(cx, cy, radiusX, radiusY, seed, style = 'organic') {
  const points = style === 'jagged' ? 18 : 16;
  const wobble = style === 'long' ? 0.16 : style === 'jagged' ? 0.28 : 0.22;
  const path = [];

  for (let index = 0; index <= points; index += 1) {
    const angle = (index / points) * Math.PI * 2;
    const stretchA = 1 + Math.sin(angle * 3 + seed) * wobble + Math.cos(angle * 2.15 + seed * 0.37) * wobble * 0.45;
    const stretchB = 1 + Math.cos(angle * 4 - seed * 0.6) * wobble * 0.35;
    const x = cx + Math.cos(angle) * radiusX * stretchA;
    const y = cy + Math.sin(angle) * radiusY * stretchB * (0.88 + Math.sin(angle * 2 + seed) * wobble * 0.18);
    path.push({ x, y });
  }

  return `M ${pointString(path[0])} ${path.slice(1).map((point) => `L ${pointString(point)}`).join(' ')} Z`;
}

function project(value, worldSize, mapSize, offset = 0) {
  return (value / worldSize) * mapSize + offset;
}

function MapShell({ expanded, onExpand, onClose, title, subtitle, children }) {
  return (
    <section className={`world-map-card ${expanded ? 'is-expanded' : 'is-compact'}`}>
      <header className="world-map-header">
        <div>
          <div className="world-map-title">{title}</div>
          <div className="world-map-subtitle">{subtitle}</div>
        </div>
        <div className="world-map-actions">
          {expanded ? (
            <button type="button" className="world-map-close" onClick={onClose}>Close Map</button>
          ) : (
            <button type="button" className="world-map-expand" onClick={onExpand}>Expand Map</button>
          )}
        </div>
      </header>
      {children}
      {!expanded && <button type="button" className="world-map-hotspot" aria-label="Expand world map" onClick={onExpand} />}
    </section>
  );
}

function layoutAnchors(islands, mapSize, expanded) {
  const margins = mapSize * (expanded ? 0.1 : 0.08);
  const width = mapSize - margins * 2;
  const height = mapSize - margins * 2;
  const clusters = {
    'tech-city': { x: 0.52, y: 0.47 },
    tech: { x: 0.52, y: 0.47 },
    city: { x: 0.64, y: 0.38 },
    nature: { x: 0.24, y: 0.28 },
    water: { x: 0.30, y: 0.72 },
    lava: { x: 0.74, y: 0.76 },
    sky: { x: 0.26, y: 0.18 },
    underground: { x: 0.70, y: 0.18 },
    tower: { x: 0.18, y: 0.74 },
  };

  return islands
    .slice()
    .sort((left, right) => right.radius - left.radius)
    .map((island, index) => {
      const random = randomFactory(hashString(`${island.id}-${index}`));
      const cluster = clusters[island.type] || { x: 0.5 + random() * 0.14 - 0.07, y: 0.5 + random() * 0.14 - 0.07 };
      const baseX = margins + width * cluster.x;
      const baseY = margins + height * cluster.y;
      const spread = mapSize * (expanded ? 0.12 : 0.09);
      const jitterX = (random() - 0.5) * spread;
      const jitterY = (random() - 0.5) * spread;
      const dominant = island.radius * (island.type === 'city' || island.type === 'tech-city' ? 1.35 : island.type === 'nature' ? 1.18 : island.type === 'tower' ? 0.98 : 1.08);

      return {
        ...island,
        mapX: clamp(baseX + jitterX, margins, mapSize - margins),
        mapY: clamp(baseY + jitterY, margins, mapSize - margins),
        mapRadius: dominant,
        shapeSeed: hashString(island.id) * 0.001 + index,
        shapeStyle: island.type === 'water' ? 'long' : island.type === 'lava' ? 'jagged' : island.type === 'sky' ? 'ring' : 'organic',
      };
    });
}

export default function MinimapIslands({ playerPos = { x: 0, z: 0 }, districts: districtList = fallbackDistricts }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const islands = useMemo(() => getIslandsList(), []);
  const worldSize = 220;
  const mapSize = isExpanded ? 920 : 300;
  const visualSize = isExpanded ? 920 : 300;
  const scale = visualSize / 300;

  const palette = {
    city: ['#2f4b78', '#6c9cff'],
    'tech-city': ['#1e73c8', '#4ae0ff'],
    tech: ['#1e73c8', '#4ae0ff'],
    nature: ['#2e7c3f', '#7be26d'],
    water: ['#1f66aa', '#66d8ff'],
    lava: ['#8b3023', '#ff8a4d'],
    sky: ['#b88d1b', '#ffe27d'],
    underground: ['#5b4aa4', '#b895ff'],
    tower: ['#9d6a35', '#ffbd7c'],
  };

  const layout = useMemo(() => layoutAnchors(islands, mapSize, isExpanded), [islands, mapSize, isExpanded]);
  const mainIsland = layout.find((island) => island.id === 'main-world') ?? layout[0];

  const routes = layout.map((island) => ({
    x1: mainIsland?.mapX ?? mapSize / 2,
    y1: mainIsland?.mapY ?? mapSize / 2,
    x2: island.mapX,
    y2: island.mapY,
  }));

  const districtMarkers = districtList.map((district, index) => {
    const random = randomFactory(hashString(`${district.id || district.name}-${index}`));
    const angle = (index / Math.max(1, districtList.length)) * Math.PI * 2 + random() * 0.55;
    const radius = (mainIsland?.mapRadius ?? 28) * (0.52 + random() * 0.16);
    const x = (mainIsland?.mapX ?? mapSize / 2) + Math.cos(angle) * radius;
    const y = (mainIsland?.mapY ?? mapSize / 2) + Math.sin(angle) * radius;
    return { ...district, mapX: x, mapY: y };
  });

  function renderSvg(viewSize) {
    const viewScale = viewSize / 300;
    const half = viewSize / 2;
    const zoomScale = isExpanded ? clamp(zoom, 0.7, 2.2) : 1;
    const zoomedViewSize = viewSize / zoomScale;
    const zoomOffset = (viewSize - zoomedViewSize) / 2;
    const viewBox = isExpanded ? `${zoomOffset} ${zoomOffset} ${zoomedViewSize} ${zoomedViewSize}` : `0 0 ${viewSize} ${viewSize}`;

    return (
      <svg className="world-map-svg" viewBox={viewBox} width="100%" height="100%" role="img" aria-label="World map">
        <defs>
          <linearGradient id={`wm-ocean-${viewSize}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#08131f" />
            <stop offset="55%" stopColor="#14324d" />
            <stop offset="100%" stopColor="#08111a" />
          </linearGradient>
          <radialGradient id={`wm-glow-${viewSize}`} cx="50%" cy="45%" r="68%">
            <stop offset="0%" stopColor="#59d8ff" stopOpacity="0.2" />
            <stop offset="45%" stopColor="#2a9ed3" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#07121c" stopOpacity="0" />
          </radialGradient>
          <pattern id={`wm-grid-${viewSize}`} width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          </pattern>
          <filter id={`wm-shadow-${viewSize}`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#000" floodOpacity="0.35" />
          </filter>
        </defs>

        <rect x="0" y="0" width={viewSize} height={viewSize} rx={24 * viewScale} fill={`url(#wm-ocean-${viewSize})`} />
        <rect x="0" y="0" width={viewSize} height={viewSize} rx={24 * viewScale} fill={`url(#wm-glow-${viewSize})`} />
        <rect x="0" y="0" width={viewSize} height={viewSize} rx={24 * viewScale} fill={`url(#wm-grid-${viewSize})`} opacity="0.3" />

        <path d={buildIslandPath(half * 0.45, half * 0.42, half * 0.42, half * 0.2, 1.1, 'continent')} fill="#184c34" opacity="0.2" />
        <path d={buildIslandPath(half * 1.56, half * 0.82, half * 0.3, half * 0.16, 2.7, 'continent')} fill="#173d57" opacity="0.14" />
        <path d={buildIslandPath(half * 0.22, half * 1.52, half * 0.26, half * 0.14, 3.6, 'continent')} fill="#3f2f67" opacity="0.16" />

        {routes.map((route, index) => (
          <line
            key={`route-${index}`}
            x1={route.x1}
            y1={route.y1}
            x2={route.x2}
            y2={route.y2}
            stroke="#ffb18d"
            strokeWidth={isExpanded ? 3.2 : 2.1}
            strokeOpacity="0.2"
            strokeDasharray="10 8"
          />
        ))}

        {layout.map((island, index) => {
          const colors = palette[island.type] || [island.color, '#ffffff'];
          const random = randomFactory(hashString(`${island.id}-${index}-shape`));
          const rx = clamp(island.mapRadius * (0.72 + random() * 0.35), 10, mapSize * 0.26);
          const ry = clamp(island.mapRadius * (0.54 + random() * 0.26), 7, mapSize * 0.2);
          const outline = buildIslandPath(island.mapX, island.mapY, rx, ry, island.shapeSeed, island.shapeStyle);
          const shoreline = buildIslandPath(island.mapX, island.mapY, rx * 0.82, ry * 0.82, island.shapeSeed + 0.9, island.shapeStyle);
          const ridge = buildIslandPath(island.mapX, island.mapY, rx * 1.03, ry * 1.03, island.shapeSeed + 1.7, island.shapeStyle);
          const groveCount = island.type === 'nature' ? 8 : island.type === 'city' ? 4 : 2;

          return (
            <g key={island.id} filter={`url(#wm-shadow-${viewSize})`}>
              <path d={outline} fill={colors[0]} opacity="0.95" stroke={colors[1]} strokeWidth={isExpanded ? 3 : 2} />
              <path d={shoreline} fill={colors[1]} opacity="0.2" />
              <path d={ridge} fill="none" stroke="#ffffff" strokeOpacity="0.12" strokeWidth={isExpanded ? 2 : 1.2} />

              <g opacity="0.7">
                {Array.from({ length: groveCount }).map((_, roadIndex) => {
                  const offset = ((roadIndex - (groveCount - 1) / 2) * ry) / (groveCount + 1.25);
                  return <line key={`road-h-${island.id}-${roadIndex}`} x1={island.mapX - rx * 0.72} y1={island.mapY + offset} x2={island.mapX + rx * 0.72} y2={island.mapY + offset} stroke="#eef6ff" strokeWidth={isExpanded ? 1.8 : 1.1} strokeOpacity="0.18" />;
                })}
                {Array.from({ length: Math.max(2, Math.floor(groveCount / 2)) }).map((_, roadIndex) => {
                  const offset = ((roadIndex - 0.5) * rx) / (Math.max(2, Math.floor(groveCount / 2)) + 0.8);
                  return <line key={`road-v-${island.id}-${roadIndex}`} x1={island.mapX + offset} y1={island.mapY - ry * 0.68} x2={island.mapX + offset} y2={island.mapY + ry * 0.68} stroke="#eef6ff" strokeWidth={isExpanded ? 1.8 : 1.1} strokeOpacity="0.16" />;
                })}
              </g>

              {Array.from({ length: island.type === 'water' ? 5 : island.type === 'nature' ? 7 : 3 }).map((_, dotIndex) => {
                const randomDot = randomFactory(hashString(`${island.id}-${dotIndex}-dot`));
                const angle = randomDot() * Math.PI * 2;
                const radius = Math.min(rx, ry) * (0.18 + randomDot() * 0.4);
                const x = island.mapX + Math.cos(angle) * radius;
                const y = island.mapY + Math.sin(angle) * radius * 0.75;
                return <circle key={`dot-${island.id}-${dotIndex}`} cx={x} cy={y} r={isExpanded ? 3 : 2} fill="#ffffff" opacity="0.28" />;
              })}

              <text x={island.mapX} y={island.mapY - ry - (isExpanded ? 14 : 8)} textAnchor="middle" fontSize={isExpanded ? 16 : 11} fill="#f8fbff" fontWeight="700">
                {island.name}
              </text>

              <circle cx={island.mapX} cy={island.mapY} r={Math.min(rx, ry) * 0.16} fill="#ffffff" opacity="0.08" />
            </g>
          );
        })}

        {districtMarkers.map((district, index) => (
          <g key={`${district.id || district.title || district.name}-${index}`}>
            <circle cx={district.mapX} cy={district.mapY} r={isExpanded ? 6 : 4} fill={district.color} stroke="#ffffff" strokeWidth={1.1} />
            {isExpanded && (
              <text x={district.mapX + 8} y={district.mapY + 4} fontSize="10" fill="#eef6ff">
                {district.title || district.name}
              </text>
            )}
          </g>
        ))}

        <circle cx={project(playerPos.x, worldSize, mapSize, mapSize / 2)} cy={project(playerPos.z, worldSize, mapSize, mapSize / 2)} r={isExpanded ? 8 : 6} fill="#ff5e7a" stroke="#ffffff" strokeWidth={isExpanded ? 2 : 1.5} />
        <circle cx={project(playerPos.x, worldSize, mapSize, mapSize / 2)} cy={project(playerPos.z, worldSize, mapSize, mapSize / 2)} r={isExpanded ? 16 : 10} fill="none" stroke="#ff5e7a" strokeWidth={isExpanded ? 1.6 : 1} opacity="0.55" />

      </svg>
    );
  }

  return (
    <>
      <div className={`world-map world-map--${isExpanded ? 'expanded' : 'compact'}`}>
        <MapShell
          expanded={isExpanded}
          onExpand={() => setIsExpanded(true)}
          onClose={() => {
            setIsExpanded(false);
            setZoom(1);
          }}
          title="World Map"
          subtitle={isExpanded ? 'Expanded world map. Close it to return to the corner view.' : 'Compact map. Click to expand.'}
        >
          <div className="world-map-canvas">
            {renderSvg(visualSize)}
            {isExpanded && (
              <div className="world-map-zoom-controls">
                <button type="button" className="world-map-zoom-button" onClick={() => setZoom((value) => clamp(Number((value + 0.2).toFixed(2)), 0.7, 2.2))}>+</button>
                <button type="button" className="world-map-zoom-button" onClick={() => setZoom((value) => clamp(Number((value - 0.2).toFixed(2)), 0.7, 2.2))}>−</button>
                <button type="button" className="world-map-zoom-button" onClick={() => setZoom(1)}>Fit</button>
              </div>
            )}
          </div>
        </MapShell>
      </div>
      {isExpanded && <button type="button" className="world-map-backdrop" aria-label="Close world map" onClick={() => setIsExpanded(false)} />}
    </>
  );
}