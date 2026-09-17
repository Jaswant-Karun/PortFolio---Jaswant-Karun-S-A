import React from 'react';

export default function Bike({ color = '#2b9dff', seatColor = '#ffda6b' }) {
  return (
    <group>
      <mesh position={[0, 0.25, 0]} castShadow>
        <boxGeometry args={[1.7, 0.18, 0.36]} />
        <meshStandardMaterial color={color} metalness={0.4} roughness={0.28} />
      </mesh>
      <mesh position={[-0.65, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.42, 0.08, 10, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.85} />
      </mesh>
      <mesh position={[0.7, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.42, 0.08, 10, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.85} />
      </mesh>
      <mesh position={[0.05, 0.55, 0]} castShadow>
        <boxGeometry args={[0.28, 0.38, 0.28]} />
        <meshStandardMaterial color={seatColor} roughness={0.4} />
      </mesh>
      <mesh position={[-0.05, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.07, 0.72, 6]} />
        <meshStandardMaterial color="#e5e7eb" metalness={0.2} roughness={0.45} />
      </mesh>
      <mesh position={[0.2, 0.92, 0.12]} rotation={[0, 0, -0.6]} castShadow>
        <boxGeometry args={[0.56, 0.06, 0.1]} />
        <meshStandardMaterial color="#e5e7eb" metalness={0.2} roughness={0.45} />
      </mesh>
      <mesh position={[-0.24, 0.92, -0.08]} rotation={[0, 0, 0.55]} castShadow>
        <boxGeometry args={[0.56, 0.06, 0.1]} />
        <meshStandardMaterial color="#e5e7eb" metalness={0.2} roughness={0.45} />
      </mesh>
      <mesh position={[0.72, 0.35, 0]} castShadow>
        <boxGeometry args={[0.42, 0.12, 0.12]} />
        <meshStandardMaterial color={seatColor} roughness={0.4} />
      </mesh>
    </group>
  );
}
