import React from 'react';

export default function PlayerAvatar({ color = '#ffb04a', shirt = '#1f6fb9', scale = 1 }) {
  return (
    <group scale={[scale, scale, scale]}>
      {/* simple low-poly avatar: body, head, legs */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.34, 1.2, 8]} />
        <meshStandardMaterial color={shirt} roughness={0.6} metalness={0.05} />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow>
        <sphereGeometry args={[0.28, 12, 12]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      <mesh position={[0.14, 0.35, 0]} castShadow>
        <boxGeometry args={[0.18, 0.6, 0.12]} />
        <meshStandardMaterial color="#3b3b3b" />
      </mesh>
      <mesh position={[-0.14, 0.35, 0]} castShadow>
        <boxGeometry args={[0.18, 0.6, 0.12]} />
        <meshStandardMaterial color="#3b3b3b" />
      </mesh>
    </group>
  );
}
