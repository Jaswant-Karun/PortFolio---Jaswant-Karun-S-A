import React, { useState, useMemo } from 'react';
import { getCityLayout, CITY_BOUNDS, SPAN } from '../utils/citySystem';
import { landmarks } from '../data/portfolio';

const SIZE = 200;

function toPx(value) {
  return ((value - CITY_BOUNDS.min) / SPAN) * SIZE;
}

function polyPoints(polygon) {
  return polygon.map((p) => `${toPx(p.x).toFixed(1)},${toPx(p.z).toFixed(1)}`).join(' ');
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
              <div className="world-map-title">Island Chart</div>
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
            <svg className="world-map-svg" viewBox={`0 0 ${SIZE} ${SIZE}`} width="100%" height="100%" role="img" aria-label="Island chart">
              <rect x="0" y="0" width={SIZE} height={SIZE} fill="#16395c" />

              {/* islands: sand rim + green land */}
              {layout.islands.map((island) => (
                <g key={`isl-${island.id}`}>
                  <polygon points={polyPoints(island.shore)} fill="#c9b375" />
                  <polygon points={polyPoints(island.polygon)} fill="#3d5a3a" />
                </g>
              ))}

              {/* roads */}
              <g stroke="#6c7a89" strokeWidth={0.45} opacity={0.8}>
                {layout.roads.map((road, i) => {
                  const dirX = Math.cos(road.rot);
                  const dirZ = -Math.sin(road.rot);
                  const hx = (dirX * road.length) / 2;
                  const hz = (dirZ * road.length) / 2;
                  return (
                    <line
                      key={`r-${i}`}
                      x1={toPx(road.x - hx)}
                      y1={toPx(road.z - hz)}
                      x2={toPx(road.x + hx)}
                      y2={toPx(road.z + hz)}
                    />
                  );
                })}
              </g>

              {/* docks */}
              <g stroke="#a5743d" strokeWidth={1}>
                {layout.docks.map((dock, i) => (
                  <line key={`d-${i}`} x1={toPx(dock.x)} y1={toPx(dock.z)} x2={toPx(dock.endX)} y2={toPx(dock.endZ)} />
                ))}
              </g>

              {/* landmark markers */}
              {landmarks.map((landmark) => {
                const slot = layout.landmarkSlots[landmark.slot];
                if (!slot) return null;
                const found = discovered.includes(landmark.id);
                const isHint = hintRevealed && hintTargetId === landmark.id;
                return (
                  <g key={landmark.id}>
                    {isHint && (
                      <circle cx={toPx(slot.x)} cy={toPx(slot.z)} r={6} fill="none" stroke={landmark.color} strokeWidth={1.1} opacity={0.95}>
                        <animate attributeName="r" values="4.5;7;4.5" dur="1.6s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <circle
                      cx={toPx(slot.x)}
                      cy={toPx(slot.z)}
                      r={found ? 2.6 : 1.8}
                      fill={found ? landmark.color : '#8a94a0'}
                      stroke="#ffffff"
                      strokeWidth={0.5}
                      opacity={found ? 1 : 0.75}
                    />
                  </g>
                );
              })}

              {/* player */}
              <circle cx={px} cy={py} r={2.6} fill="#ff5e7a" stroke="#ffffff" strokeWidth={0.8} />
              <circle cx={px} cy={py} r={5} fill="none" stroke="#ff5e7a" strokeWidth={0.7} opacity={0.5}>
                <animate attributeName="r" values="3.5;6;3.5" dur="1.8s" repeatCount="indefinite" />
              </circle>
            </svg>
          </div>
        </section>
      </div>
      {isExpanded && <button type="button" className="world-map-backdrop" aria-label="Close island chart" onClick={() => setIsExpanded(false)} />}
    </>
  );
}
