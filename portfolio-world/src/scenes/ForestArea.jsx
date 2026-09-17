import React from 'react';

export default function ForestArea() {
  return null;
}
import React, { Suspense } from 'react';
import Lighting from '../world/environment/Lighting';

export default function ForestArea() {
  return (
    <Suspense fallback={null}>
      <Lighting />
      
      {/* Forest ground */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#2d5016" roughness={1} />
      </mesh>

      {/* Trees cluster */}
      {[...Array(25)].map((_, i) => {
        const angle = (i / 25) * Math.PI * 2;
        const radius = 20 + Math.random() * 15;
        const x = Math.cos(angle) * radius + (Math.random() - 0.5) * 8;
        const z = Math.sin(angle) * radius + (Math.random() - 0.5) * 8;
        const height = 2.5 + Math.random() * 1.5;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, height / 2, 0]} castShadow>
              <cylinderGeometry args={[0.15, 0.22, height, 6]} />
              <meshStandardMaterial color="#6b4a2b" roughness={1} />
            </mesh>
            <mesh position={[0, height + 0.8, 0]} castShadow>
              <sphereGeometry args={[0.8, 12, 12]} />
              <meshStandardMaterial color="#4faa4d" emissive="#4faa4d" emissiveIntensity={0.2} roughness={0.9} />
            </mesh>
          </group>
        );
      })}

      {/* Small stream */}
      <mesh position={[0, 0.02, 15]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 4]} />
        <meshStandardMaterial color="#4a9fd8" emissive="#3a8fc8" emissiveIntensity={0.2} roughness={0.3} metalness={0.1} />
      </mesh>

      {/* Rocks */}
      {[...Array(12)].map((_, i) => {
        const x = (Math.random() - 0.5) * 70;
        const z = (Math.random() - 0.5) * 70;
        const scale = 0.3 + Math.random() * 0.4;
        return (
          <mesh key={`rock-${i}`} position={[x, 0.2, z]} castShadow scale={scale}>
            <sphereGeometry args={[1, 10, 10]} />
            <meshStandardMaterial color="#7a7a7a" roughness={0.9} />
          </mesh>
        );
      })}
    </Suspense>
  );
}
