import { projects } from '../../data/portfolio';

export default function ProjectMuseum({ position = [0, 0, 0], color = '#dfe7ef' }) {
  return (
    <group position={position}>
      <mesh position={[0, 2.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.2, 4.8, 5.4]} />
        <meshStandardMaterial color={color} roughness={0.48} metalness={0.1} />
      </mesh>
      <mesh position={[0, 4.9, 0.1]}>
        <cylinderGeometry args={[1.8, 1.8, 1.0, 20]} />
        <meshStandardMaterial color="#9ed8ff" emissive="#9ed8ff" emissiveIntensity={0.16} />
      </mesh>
      <mesh position={[0, 0.95, 2.75]}>
        <boxGeometry args={[4.6, 1.6, 0.22]} />
        <meshStandardMaterial color="#65778d" />
      </mesh>
      <mesh position={[0, 2.5, 2.76]}>
        <boxGeometry args={[5.1, 0.22, 0.22]} />
        <meshStandardMaterial color="#ffb24f" emissive="#ffb24f" emissiveIntensity={0.35} />
      </mesh>
      {projects.slice(0, 3).map((project, index) => (
        <group key={project.id} position={[-2.1 + index * 2.1, 1.15, 2.78]}>
          <mesh castShadow>
            <boxGeometry args={[1.28, 0.85, 0.18]} />
            <meshStandardMaterial color={index % 2 === 0 ? '#8fc9ff' : '#ffd27a'} roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.62, 0.03]}>
            <planeGeometry args={[1.0, 0.42]} />
            <meshStandardMaterial color="#102030" opacity={0.55} transparent />
          </mesh>
        </group>
      ))}
    </group>
  );
}
