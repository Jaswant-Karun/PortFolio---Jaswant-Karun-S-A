import React from 'react';

export default function Hover({ hullColor = '#7df2a4', glowColor = '#8fc9ff' }) {
  return (
    <group>
      <mesh position={[0, 0.45, 0]} castShadow>
        <capsuleGeometry args={[0.42, 1.5, 6, 12]} />
        <meshStandardMaterial color={hullColor} metalness={0.22} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <boxGeometry args={[0.95, 0.45, 0.58]} />
        <meshStandardMaterial color="#f5fbff" transparent opacity={0.78} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.9, 1.0, 0.12, 18]} />
        <meshStandardMaterial color={glowColor} emissive={glowColor} emissiveIntensity={0.7} transparent opacity={0.82} />
      </mesh>
      <mesh position={[-0.52, 0.18, 0.45]} castShadow>
        <boxGeometry args={[0.18, 0.18, 0.18]} />
        <meshStandardMaterial color="#ffcf4d" emissive="#ffcf4d" emissiveIntensity={0.45} />
      </mesh>
      <mesh position={[0.52, 0.18, -0.45]} castShadow>
        <boxGeometry args={[0.18, 0.18, 0.18]} />
        <meshStandardMaterial color="#ffcf4d" emissive="#ffcf4d" emissiveIntensity={0.45} />
      </mesh>
    </group>
  );
}
