import React from 'react';

export default function SkyIsland() {
  return null;
}
import React, { Suspense } from 'react';
import Lighting from '../world/environment/Lighting';

export default function SkyIsland() {
  return (
    <Suspense fallback={null}>
      <Lighting />
      
      {/* Sky island floating platform */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[64, 64]} />
        <meshStandardMaterial color="#fffacd" emissive="#ffeb99" emissiveIntensity={0.3} roughness={0.8} />
      </mesh>

      {/* Cloud-like structures */}
      {[...Array(8)].map((_, i) => {
        const x = (Math.random() - 0.5) * 50;
        const z = (Math.random() - 0.5) * 50;
        const scale = 0.5 + Math.random() * 0.8;
        return (
          <mesh key={`cloud-${i}`} position={[x, 1.5 + Math.random() * 2, z]} castShadow scale={scale}>
            <sphereGeometry args={[2, 12, 12]} />
            <meshStandardMaterial color="#ffffff" emissive="#e0e0e0" emissiveIntensity={0.2} transparent opacity={0.8} />
          </mesh>
        );
      })}

      {/* Floating towers */}
      {[...Array(4)].map((_, i) => {
        const angle = (i / 4) * Math.PI * 2;
        const radius = 20;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        return (
          <mesh key={`tower-${i}`} position={[x, 3, z]} castShadow>
            <cylinderGeometry args={[1.5, 2, 6, 8]} />
            <meshStandardMaterial color="#ffd700" emissive="#ffed4e" emissiveIntensity={0.4} />
          </mesh>
        );
      })}
    </Suspense>
  );
}
