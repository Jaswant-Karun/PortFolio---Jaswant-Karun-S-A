export default function Shops({ position = [0, 0, 0], color = '#f0c16d' }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 3.2, 4.4]} />
        <meshStandardMaterial color={color} roughness={0.84} />
      </mesh>
      <mesh position={[0, 3.55, 0.05]}>
        <boxGeometry args={[6.5, 0.9, 4.65]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffe3aa" emissiveIntensity={0.22} />
      </mesh>
      <mesh position={[0, 0.6, 2.25]}>
        <boxGeometry args={[5.3, 0.55, 0.18]} />
        <meshStandardMaterial color="#2d394a" />
      </mesh>
      <mesh position={[0, 2.0, 2.25]}>
        <boxGeometry args={[5.5, 0.22, 0.18]} />
        <meshStandardMaterial color="#ff7e5f" emissive="#ff7e5f" emissiveIntensity={0.45} />
      </mesh>
      <mesh position={[0, 1.05, 2.35]}>
        <boxGeometry args={[4.6, 1.15, 0.18]} />
        <meshStandardMaterial color="#9ceaff" emissive="#7ad9ff" emissiveIntensity={0.16} />
      </mesh>
    </group>
  );
}
