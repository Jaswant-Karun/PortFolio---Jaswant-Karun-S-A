import React, { useRef, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import CityWorld from './CityWorld';
import Player from './Player';

export default function WorldSceneIslands({ onPlayerMove, discovered, onDiscover }) {
  const playerPosRef = useRef({ x: 0, z: 60 });
  const lastSent = useRef({ x: -9999, z: -9999 });

  // Throttle position updates so the HUD/minimap do not re-render every frame.
  const handlePosition = useCallback(
    (pos) => {
      const dx = pos.x - lastSent.current.x;
      const dz = pos.z - lastSent.current.z;
      if (dx * dx + dz * dz < 0.36) return;
      lastSent.current = pos;
      if (typeof onPlayerMove === 'function') onPlayerMove(pos);
    },
    [onPlayerMove]
  );

  return (
    <Canvas camera={{ position: [0, 12, 80], fov: 60 }} dpr={[1, 1.75]}>
      <color attach="background" args={['#8fc0e8']} />
      <fog attach="fog" args={['#8fc0e8', 150, 470]} />
      <Sky distance={4500} sunPosition={[100, 60, 100]} turbidity={6} rayleigh={2} />
      <hemisphereLight args={['#d8ecff', '#3a4a3a', 0.9]} />
      <directionalLight position={[120, 160, 60]} intensity={1.25} />
      <CityWorld discovered={discovered} onDiscover={onDiscover} playerPosRef={playerPosRef} />
      <Player playerPosRef={playerPosRef} onPositionChange={handlePosition} />
    </Canvas>
  );
}
