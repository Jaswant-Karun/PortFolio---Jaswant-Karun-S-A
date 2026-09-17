export default function Apartments({ position = [0, 0, 0], height = 10, width = 4.2, color = '#d9e6f5' }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, width]} />
        <meshStandardMaterial color={color} roughness={0.62} metalness={0.08} />
      </mesh>
      {Array.from({ length: 4 }).map((_, index) => (
        <mesh key={index} position={[0, 1.4 + index * 2.1, width * 0.54]} castShadow>
          <boxGeometry args={[width * 0.84, 0.35, 0.34]} />
          <meshStandardMaterial color="#7b8c9f" />
        </mesh>
      ))}
      <mesh position={[0, height + 0.35, 0]}>
        <boxGeometry args={[width * 0.92, 0.35, width * 0.92]} />
        <meshStandardMaterial color="#ffffff" emissive="#aacfff" emissiveIntensity={0.28} />
      </mesh>
    </group>
  );
}
