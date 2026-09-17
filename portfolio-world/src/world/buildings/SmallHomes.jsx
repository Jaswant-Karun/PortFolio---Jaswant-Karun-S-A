export default function SmallHomes({ position = [0, 0, 0], count = 4, color = '#d7c39b' }) {
  return (
    <group position={position}>
      {Array.from({ length: count }).map((_, index) => (
        <group key={index} position={[index * 3.2, 0, (index % 2) * 0.35]}>
          <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.6, 2.4, 2.4]} />
            <meshStandardMaterial color={color} roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.8, 0]}>
            <coneGeometry args={[1.95, 1.25, 4]} />
            <meshStandardMaterial color="#6c4f35" />
          </mesh>
          <mesh position={[0, 0.95, 1.27]}>
            <boxGeometry args={[1.0, 1.0, 0.18]} />
            <meshStandardMaterial color="#4b6f85" emissive="#4b6f85" emissiveIntensity={0.08} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
