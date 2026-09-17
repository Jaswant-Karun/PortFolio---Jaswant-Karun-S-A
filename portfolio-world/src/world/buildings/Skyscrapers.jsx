export default function Skyscrapers({ position = [0, 0, 0], height = 20, width = 5.2, color = '#b4c9df' }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[width * 0.48, width * 0.62, height, 8]} />
        <meshStandardMaterial color={color} roughness={0.48} metalness={0.14} />
      </mesh>
      <mesh position={[0, height + 0.65, 0]}>
        <coneGeometry args={[width * 0.22, 1.2, 8]} />
        <meshStandardMaterial color="#ffffff" emissive="#dcefff" emissiveIntensity={0.18} />
      </mesh>
      <mesh position={[0, height * 0.53, width * 0.28]}>
        <boxGeometry args={[width * 0.72, height * 0.8, 0.2]} />
        <meshStandardMaterial color="#8ab6e8" emissive="#8ab6e8" emissiveIntensity={0.1} />
      </mesh>
    </group>
  );
}
