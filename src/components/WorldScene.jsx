import { Canvas, useThree } from '@react-three/fiber';
import { Float, Grid, Text } from '@react-three/drei';
import * as THREE from 'three';
import { districts } from '../data/portfolio';
import PlayerController from '../player/PlayerController';

function Building({ position, color, height = 4, width = 2.5, label }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, width]} />
        <meshStandardMaterial color={color} metalness={0.15} roughness={0.7} />
      </mesh>
      <mesh position={[0, height + 0.35, 0]}>
        <boxGeometry args={[width * 0.9, 0.35, width * 0.9]} />
        <meshStandardMaterial color="#ffffff" emissive={color} emissiveIntensity={0.35} />
      </mesh>
      <Text position={[0, height + 1.3, 0]} fontSize={0.55} color="#f8fbff" anchorX="center" anchorY="middle">
        {label}
      </Text>
    </group>
  );
}

function QuestNode({ district, onSelect }) {
  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.8}>
      <mesh position={[district.x, 1.2, district.z]} onClick={() => onSelect(district.name)}>
        <octahedronGeometry args={[1]} />
        <meshStandardMaterial color={district.color} emissive={district.color} emissiveIntensity={0.6} />
      </mesh>
      <Text position={[district.x, 2.8, district.z]} fontSize={0.42} color="#ffffff" anchorX="center">
        {district.name}
      </Text>
    </Float>
  );
}

function Scene({ onSelectDistrict }) {
  const { camera } = useThree();

  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[8, 14, 6]} intensity={2.2} castShadow />
      <fog attach="fog" args={['#6ea1d8', 22, 90]} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color="#1d3347" />
      </mesh>

      <Grid
        position={[0, 0.02, 0]}
        args={[140, 140]}
        cellSize={4}
        cellThickness={0.7}
        cellColor="#2b4968"
        sectionSize={20}
        sectionThickness={1}
        sectionColor="#7fc9ff"
        fadeDistance={60}
        fadeStrength={1}
        infiniteGrid
      />

      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[11.5, 12.7, 48]} />
        <meshBasicMaterial color="#ff9d2f" transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>

      {districts.map((district, index) => (
        <group key={district.name} position={[district.x * 1.7, 0, district.z * 1.7]}>
          <Building position={[-4, 0, -4]} color={district.color} height={4 + index} label={district.name} />
          <Building position={[2.8, 0, 2.2]} color="#dce9ff" height={2.5 + index * 0.6} width={1.8} label="" />
          <Building position={[4.2, 0, -2.8]} color="#5d7c99" height={3.2 + index * 0.5} width={1.5} label="" />
          <QuestNode district={district} onSelect={onSelectDistrict} />
        </group>
      ))}

      <Float speed={1.5} rotationIntensity={0.7} floatIntensity={1.2}>
        <mesh position={[0, 7, -12]}>
          <sphereGeometry args={[2.6, 32, 32]} />
          <meshStandardMaterial color="#c8f2ff" emissive="#9de8ff" emissiveIntensity={0.45} roughness={0.25} />
        </mesh>
      </Float>

      <PlayerController camera={camera} />
    </>
  );
}

export default function WorldScene({ onSelectDistrict }) {
  return (
    <Canvas shadows camera={{ position: [18, 20, 18], fov: 42 }}>
      <Scene onSelectDistrict={onSelectDistrict} />
    </Canvas>
  );
}