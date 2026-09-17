import React, { useMemo, useState } from 'react';
import { getCityLayout, CITY_BOUNDS } from '../utils/citySystem';
import { landmarks } from '../data/portfolio';

const SIZE = 200;
const SPAN = CITY_BOUNDS.max - CITY_BOUNDS.min;

function toPx(value) {
  return ((value - CITY_BOUNDS.min) / SPAN) * SIZE;
}

export default function MinimapIslands({ playerPos = { x: 0, z: 60 }, discovered = [], hintTargetId = null, hintRevealed = false }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const layout = useMemo(() => getCityLayout(), []);

  const px = toPx(playerPos.x);
  const py = toPx(playerPos.z);

  return (
    <>
      <div className={`world-map world-map--${isExpanded ? 'expanded' : 'compact'}`}>
        <section className={`world-map-card ${isExpanded ? 'is-expanded' : 'is-compact'}`}>
          <header className="world-map-header">
            <div>
              <div className="world-map-title">City Map</div>
              <div className="world-map-subtitle">
                {discovered.length}/{landmarks.length} landmarks found
              </div>
            </div>
            <div className="world-map-actions">
              {isExpanded ? (
                <button type="button" className="world-map-close" onClick={() => setIsExpanded(false)}>
                  Close Map
                </button>
              ) : (
                <button type="button" className="world-map-expand" onClick={() => setIsExpanded(true)}>
                  Expand Map
                </button>
              )}
            </div>
          </header>
          <div className="world-map-canvas">
            <svg className="world-map-svg" viewBox={`0 0 ${SIZE} ${SIZE}`} width="100%" height="100%" role="img" aria-label="City map">
              <rect x="0" y="0" width={SIZE} height={SIZE} fill="#243024" />

              {/* parks */}
              {layout.parks.map((park, i) => (
                <rect key={`p-${i}`} x={toPx(park.x - park.size / 2)} y={toPx(park.z - park.size / 2)} width={(park.size / SPAN) * SIZE} height={(park.size / SPAN) * SIZE} fill="#3f7a3d" />
              ))}

              {/* river + lake */}
              <rect x="0" y={toPx(layout.water.river.z - layout.water.river.width / 2)} width={SIZE} height={(layout.water.river.width / SPAN) * SIZE} fill="#2a7fbf" />
              <rect x={toPx(layout.water.lake.x - layout.water.lake.w / 2)} y={toPx(layout.water.lake.z - layout.water.lake.d / 2)} width={(layout.water.lake.w / SPAN) * SIZE} height={(layout.water.lake.d / SPAN) * SIZE} fill="#2a7fbf" />

              {/* roads */}
              {layout.roads.map((road, i) =>
                road.rotation === 0 ? (
                  <line key={`r-${i}`} x1={toPx(road.x - road.length / 2)} y1={toPx(road.z)} x2={toPx(road.x + road.length / 2)} y2={toPx(road.z)} stroke="#5a6673" strokeWidth={1.2} />
                ) : (
                  <line key={`r-${i}`} x1={toPx(road.x)} y1={toPx(road.z - road.length / 2)} x2={toPx(road.x)} y2={toPx(road.z + road.length / 2)} stroke="#5a6673" strokeWidth={1.2} />
                )
              )}

              {/* landmark markers */}
              {landmarks.map((landmark) => {
                const slot = layout.landmarkSlots[landmark.slot];
                if (!slot) return null;
                const found = discovered.includes(landmark.id);
                const isHint = hintRevealed && hintTargetId === landmark.id;
                return (
                  <g key={landmark.id}>
                    {isHint && <circle cx={toPx(slot.x)} cy={toPx(slot.z)} r={7} fill="none" stroke={landmark.color} strokeWidth={1.4} opacity={0.9} />}
                    <circle cx={toPx(slot.x)} cy={toPx(slot.z)} r={found ? 3.4 : 2.4} fill={found ? landmark.color : '#8a94a0'} stroke="#ffffff" strokeWidth={0.6} opacity={found ? 1 : 0.7} />
                  </g>
                );
              })}

              {/* player */}
              <circle cx={px} cy={py} r={3.2} fill="#ff5e7a" stroke="#ffffff" strokeWidth={1} />
              <circle cx={px} cy={py} r={6} fill="none" stroke="#ff5e7a" strokeWidth={0.8} opacity={0.5} />
            </svg>
          </div>
        </section>
      </div>
      {isExpanded && <button type="button" className="world-map-backdrop" aria-label="Close city map" onClick={() => setIsExpanded(false)} />}
    </>
  );
}
