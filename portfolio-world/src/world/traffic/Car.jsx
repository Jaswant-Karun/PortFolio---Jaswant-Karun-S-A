import React from 'react';

export default function Car({ bodyColor = '#ff6b6b', cabinColor = '#f7fbff' }) {
  return (
    <group>
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[2.6, 0.55, 1.2]} />
        <meshStandardMaterial color={bodyColor} metalness={0.35} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.98, -0.05]} castShadow>
        <boxGeometry args={[1.35, 0.72, 1.0]} />
        <meshStandardMaterial color={cabinColor} transparent opacity={0.88} metalness={0.12} roughness={0.18} />
      </mesh>
      <mesh position={[-0.95, 0.16, 0.58]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.34, 0.12, 10, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.9} />
      </mesh>
      <mesh position={[0.95, 0.16, 0.58]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.34, 0.12, 10, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.9} />
      </mesh>
      <mesh position={[-0.95, 0.16, -0.58]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.34, 0.12, 10, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.9} />
      </mesh>
      <mesh position={[0.95, 0.16, -0.58]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.34, 0.12, 10, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.9} />
      </mesh>
      <mesh position={[1.22, 0.44, 0.45]} castShadow>
        <boxGeometry args={[0.28, 0.2, 0.18]} />
        <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[1.22, 0.44, -0.45]} castShadow>
        <boxGeometry args={[0.28, 0.2, 0.18]} />
        <meshStandardMaterial color="#ffd86b" emissive="#ffd86b" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}
