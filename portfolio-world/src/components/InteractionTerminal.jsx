import React from 'react';
import { useQuest } from '../core/QuestManager';

export default function InteractionTerminal({ questId, position = [0, 0, 0], onInteract }) {
  const { complete, isCompleted } = useQuest();

  function handleClick() {
    if (questId) complete(questId);
    if (typeof onInteract === 'function') onInteract(questId);
  }

  return (
    <group position={position}>
      <mesh onClick={handleClick} castShadow>
        <boxGeometry args={[0.9, 1.2, 0.4]} />
        <meshStandardMaterial color={isCompleted(questId) ? '#7be29a' : '#ffd86b'} metalness={0.2} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <coneGeometry args={[0.16, 0.3, 8]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}
