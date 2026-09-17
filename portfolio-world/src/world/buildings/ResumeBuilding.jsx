import { resume } from '../../data/portfolio';

export default function ResumeBuilding({ position = [0, 0, 0], height = 14, color = '#c9d6e6' }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.6, height, 3.6]} />
        <meshStandardMaterial color={color} roughness={0.5} metalness={0.12} />
      </mesh>
      <mesh position={[0, height + 0.55, 0]}>
        <boxGeometry args={[3.2, 0.8, 3.2]} />
        <meshStandardMaterial color="#ffffff" emissive="#9de8ff" emissiveIntensity={0.22} />
      </mesh>
      <mesh position={[0, height * 0.52, 1.92]}>
        <boxGeometry args={[2.6, height * 0.86, 0.18]} />
        <meshStandardMaterial color="#7b94ae" emissive="#7b94ae" emissiveIntensity={0.08} />
      </mesh>
      <mesh position={[0, height * 0.88, 1.9]}>
        <boxGeometry args={[2.0, 0.72, 0.18]} />
        <meshStandardMaterial color="#eaf7ff" emissive="#9de8ff" emissiveIntensity={0.22} />
      </mesh>
      <mesh position={[0, height * 0.16, 1.9]}>
        <boxGeometry args={[2.0, 0.5, 0.18]} />
        <meshStandardMaterial color="#d9e6f5" />
      </mesh>
      <mesh position={[0, -0.1, 1.9]}>
        <boxGeometry args={[2.1, 0.18, 0.22]} />
        <meshStandardMaterial color="#ffb24f" emissive="#ffb24f" emissiveIntensity={0.2} />
      </mesh>
      <group position={[0, height + 1.3, 0]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2.8, 0.22, 0.22]} />
          <meshStandardMaterial color="#ffffff" emissive="#9de8ff" emissiveIntensity={0.32} />
        </mesh>
        <mesh position={[0, -0.46, 0]}>
          <boxGeometry args={[2.1, 0.14, 0.14]} />
          <meshStandardMaterial color="#c4d3e1" />
        </mesh>
          {resume.sections.map((section, index) => (
            <mesh key={section.id} position={[-1.3 + index * 1.3, height * 0.36, 1.95]}>
              <boxGeometry args={[0.42, 0.42, 0.08]} />
              <meshStandardMaterial color={index % 2 === 0 ? '#8fc9ff' : '#ffb24f'} emissive="#ffffff" emissiveIntensity={0.08} />
            </mesh>
          ))}
      </group>
    </group>
  );
}
