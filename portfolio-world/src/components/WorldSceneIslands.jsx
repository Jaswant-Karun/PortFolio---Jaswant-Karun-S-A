import React, { useRef, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import CityWorld from './CityWorld';
import Player from './Player';

export default function WorldSceneIslands({ onPlayerMove, discovered, onDiscover, currentTargetId, cameraMode, onSetCameraMode, mounted }) {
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
    <Canvas camera={{ position: [0, 14, 90], fov: 60, far: 4000 }} dpr={[1, 1.75]}>
      <color attach="background" args={['#8fc0e8']} />
      <fog attach="fog" args={['#9cc7ea', 400, 1500]} />
      <Sky distance={4500} sunPosition={[100, 60, 100]} turbidity={6} rayleigh={2} />
      <hemisphereLight args={['#d8ecff', '#3a4a3a', 0.9]} />
      <directionalLight position={[180, 240, 90]} intensity={1.25} />
      <CityWorld discovered={discovered} onDiscover={onDiscover} playerPosRef={playerPosRef} currentTargetId={currentTargetId} />
      <Player
        playerPosRef={playerPosRef}
        onPositionChange={handlePosition}
        cameraMode={cameraMode}
        onCameraModeChange={onSetCameraMode}
        mounted={mounted}
      />
    </Canvas>
  );
}
