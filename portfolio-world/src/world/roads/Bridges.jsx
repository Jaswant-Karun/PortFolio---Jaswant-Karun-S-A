import * as THREE from 'three';

function RailPosts({ span = 60, height = 5, count = 12, color = '#c7cdd7' }) {
  const items = [];
  for (let index = 0; index <= count; index += 1) {
    const x = -span / 2 + (span / count) * index;
    items.push(
      <mesh key={index} position={[x, height, 0]}>
        <boxGeometry args={[0.12, height, 0.18]} />
        <meshStandardMaterial color={color} metalness={0.75} roughness={0.28} />
      </mesh>,
    );
  }
  return <group>{items}</group>;
}

export function ArchBridge({ position = [0, 0, 0], span = 34, deckWidth = 6, color = '#71523c' }) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-span / 2, 0, 0),
    new THREE.Vector3(-span / 4, 4.8, 0),
    new THREE.Vector3(0, 6.2, 0),
    new THREE.Vector3(span / 4, 4.8, 0),
    new THREE.Vector3(span / 2, 0, 0),
  ]);

  return (
    <group position={position}>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[span + 2, 0.34, deckWidth]} />
        <meshStandardMaterial color="#303947" roughness={0.72} metalness={0.12} />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <tubeGeometry args={[curve, 48, 0.28, 10, false]} />
        <meshStandardMaterial color={color} roughness={0.76} metalness={0.06} />
      </mesh>
      <mesh position={[-span / 2, 0.9, 0]}>
        <boxGeometry args={[0.8, 1.8, deckWidth + 0.3]} />
        <meshStandardMaterial color="#4a4f59" roughness={0.8} />
      </mesh>
      <mesh position={[span / 2, 0.9, 0]}>
        <boxGeometry args={[0.8, 1.8, deckWidth + 0.3]} />
        <meshStandardMaterial color="#4a4f59" roughness={0.8} />
      </mesh>
      <RailPosts span={span * 0.95} height={1.5} count={12} />
      <mesh position={[0, 1.55, deckWidth * 0.26]}>
        <boxGeometry args={[span * 0.95, 0.12, 0.14]} />
        <meshStandardMaterial color="#c7cdd7" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, 1.55, -deckWidth * 0.26]}>
        <boxGeometry args={[span * 0.95, 0.12, 0.14]} />
        <meshStandardMaterial color="#c7cdd7" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function SuspensionBridge({ position = [0, 0, 0], span = 60, height = 12, deckWidth = 6 }) {
  const leftTowerHeight = height + 4;
  const rightTowerHeight = height + 4;

  return (
    <group position={position}>
      <mesh position={[-span / 2, leftTowerHeight / 2 - 1.4, 0]}>
        <boxGeometry args={[2.1, leftTowerHeight, 2.1]} />
        <meshStandardMaterial color="#5b6470" metalness={0.52} roughness={0.35} />
      </mesh>
      <mesh position={[span / 2, rightTowerHeight / 2 - 1.4, 0]}>
        <boxGeometry args={[2.1, rightTowerHeight, 2.1]} />
        <meshStandardMaterial color="#5b6470" metalness={0.52} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.18, 0]}>
        <boxGeometry args={[span * 0.98, 0.42, deckWidth]} />
        <meshStandardMaterial color="#262d36" roughness={0.76} />
      </mesh>
      <mesh position={[0, height + 1.0, 0]}>
        <tubeGeometry args={[new THREE.CatmullRomCurve3([
          new THREE.Vector3(-span / 2, 0, 0),
          new THREE.Vector3(0, -3.5, 0),
          new THREE.Vector3(span / 2, 0, 0),
        ]), 64, 0.18, 8, false]} />
        <meshStandardMaterial color="#d5dbe3" metalness={0.92} roughness={0.22} />
      </mesh>
      <mesh position={[0, height + 0.45, 0]}> 
        <boxGeometry args={[span * 0.98, 0.1, 0.12]} />
        <meshStandardMaterial color="#c7cdd7" metalness={0.8} roughness={0.22} />
      </mesh>
      <RailPosts span={span * 0.95} height={1.6} count={18} color="#e3e7ee" />
    </group>
  );
}

export default function Bridges() {
  return null;
}
