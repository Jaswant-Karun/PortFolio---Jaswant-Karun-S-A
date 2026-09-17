import React, { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useQuest } from '../../core/QuestManager';

export default function GuideNPC({ name = 'City Guide', position = [0, 0, 0], path = [], color = '#ffb24f', accent = '#9de8ff', message, onTalk }) {
  const group = useRef();
  const pathIndex = useRef(0);
  const heading = useRef(new THREE.Vector3(1, 0, 0));
  const { awardXp } = useQuest();

  useEffect(() => {
    if (group.current) {
      group.current.position.set(position[0], position[1], position[2]);
    }
  }, [position]);

  useFrame((state, delta) => {
    if (!group.current || path.length < 2) {
      if (group.current) {
        group.current.rotation.y = Math.sin(state.clock.elapsedTime * 1.2) * 0.18;
      }
      return;
    }

    const target = new THREE.Vector3(...path[pathIndex.current]);
    const current = group.current.position;
    const direction = new THREE.Vector3().subVectors(target, current);
    const distance = direction.length();

    if (distance < 0.12) {
      pathIndex.current = (pathIndex.current + 1) % path.length;
      return;
    }

    direction.normalize();
    heading.current.copy(direction);
    const move = direction.multiplyScalar(delta * 1.1);
    group.current.position.add(move);
    group.current.rotation.y = Math.atan2(heading.current.x, heading.current.z);
  });

  function handleTalk() {
    awardXp(10);
    if (typeof onTalk === 'function') {
      onTalk({
        speaker: name,
        message: message || 'Welcome to the portfolio world. Explore districts, complete quests, and uncover hidden achievements.',
        detail: 'Talking to guides grants a small XP bonus and reveals the next landmark to visit.',
      });
    }
  }

  return (
    <group ref={group} position={position} onClick={handleTalk}>
      <mesh position={[0, 1.0, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.34, 1.2, 8]} />
        <meshStandardMaterial color={color} roughness={0.52} metalness={0.08} />
      </mesh>
      <mesh position={[0, 2.0, 0]} castShadow>
        <sphereGeometry args={[0.36, 12, 12]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.16} />
      </mesh>
      <mesh position={[0, 2.55, 0]}>
        <coneGeometry args={[0.42, 0.58, 8]} />
        <meshStandardMaterial color="#f8fbff" emissive="#f8fbff" emissiveIntensity={0.08} />
      </mesh>
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[0.6, 0.4, 0.42]} />
        <meshStandardMaterial color="#243246" roughness={0.8} />
      </mesh>
    </group>
  );
}
