import React, { useMemo } from 'react';
import generateCity from '../utils/proceduralCity';

export default function Minimap({ playerPos = { x: 0, z: 0 }, districts = [] }) {
  const size = 220;
  const scale = 1.7; // world to minimap scale
  const cityBlueprint = useMemo(() => generateCity(42), []);

  const mapX = (x) => x * scale + size / 2;
  const mapZ = (z) => z * scale + size / 2;

  return (
    <div className="minimap" style={{ position: 'absolute', right: 20, top: 20, width: size, height: size }}>
      <div className="minimap-title">Map</div>
      <svg viewBox={`0 0 ${size} ${size}`} width="100%" height="100%">
        {/* Background */}
        <rect x={0} y={0} width={size} height={size} rx={8} fill="#0c1624" opacity={0.95} />

        {/* Parks */}
        {cityBlueprint.parks.map((p, i) => (
          <rect
            key={`park-${i}`}
            x={mapX(p.x - p.w / 2)}
            y={mapZ(p.z - p.d / 2)}
            width={p.w * scale}
            height={p.d * scale}
            fill={p.color}
            opacity={0.7}
          />
        ))}

        {/* Water */}
        {cityBlueprint.water.map((w, i) => (
          <rect
            key={`water-${i}`}
            x={mapX(w.x - w.w / 2)}
            y={mapZ(w.z - w.d / 2)}
            width={w.w * scale}
            height={w.d * scale}
            fill={w.color}
            opacity={0.65}
          />
        ))}

        {/* Buildings */}
        {cityBlueprint.blocks.map((block) =>
          block.buildings.map((b, idx) => (
            <rect
              key={`${block.name}-${idx}`}
              x={mapX(b.x - b.w / 2)}
              y={mapZ(b.z - b.d / 2)}
              width={b.w * scale}
              height={b.d * scale}
              fill={b.color}
              stroke="#1a2635"
              strokeWidth={0.4}
              opacity={0.8}
            />
          ))
        )}

        {/* Districts */}
        {districts.map((d, i) => (
          <circle
            key={`district-${i}`}
            cx={mapX(d.x)}
            cy={mapZ(d.z)}
            r={4}
            fill={d.color}
            stroke="#f8fbff"
            strokeWidth={1.2}
          />
        ))}

        {/* Player */}
        <circle
          cx={mapX(playerPos.x)}
          cy={mapZ(playerPos.z)}
          r={6}
          fill="#ff5e7a"
          stroke="#fff"
          strokeWidth={1.5}
        />
        <circle cx={mapX(playerPos.x)} cy={mapZ(playerPos.z)} r={8} fill="none" stroke="#ff5e7a" strokeWidth={0.8} opacity={0.5} />
      </svg>
    </div>
  );
}
